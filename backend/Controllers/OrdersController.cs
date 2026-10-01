using ApparelDotz.Api.Data;
using ApparelDotz.Api.Models;
using ApparelDotz.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ApparelDotz.Api.Controllers;

[Route("api/orders")]
[Authorize]
public sealed class OrdersController(
    AppDbContext db,
    CartService cart,
    IPaymentProvider paymentProvider,
    ILogger<OrdersController> logger) : ApiControllerBase
{
    /// <summary>
    /// Converts the caller's cart into an order. Prices, discounts and shipping are recomputed from
    /// the database; anything the client sent is ignored. Stock is decremented and the cart emptied in
    /// the same transaction so a failure cannot leave a cart that silently disappears.
    /// </summary>
    [HttpPost("checkout")]
    [ProducesResponseType(typeof(OrderDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> Checkout(CheckoutDto dto, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var items = await cart.LoadItemsAsync(userId, cancellationToken);
        if (items.Count == 0)
            return Problem(
                detail: "Your cart is empty.",
                statusCode: StatusCodes.Status400BadRequest,
                title: "Nothing to check out");

        var shipping = await ResolveShippingAsync(userId, dto, cancellationToken);
        var projected = cart.Project(items);

        foreach (var line in projected.Items)
        {
            if (line.AvailableStock is { } stock && line.Quantity > stock)
            {
                return Problem(
                    detail: $"'{line.ProductName}' only has {stock} unit(s) left. Adjust your cart and try again.",
                    statusCode: StatusCodes.Status409Conflict,
                    title: "Insufficient stock");
            }
        }

        var payment = await paymentProvider.ChargeAsync(
            projected.GrandTotal,
            cart.Currency,
            dto.PaymentReference,
            cancellationToken);

        if (!payment.Succeeded)
        {
            return Problem(
                detail: payment.FailureReason ?? "Payment was declined.",
                statusCode: StatusCodes.Status402PaymentRequired,
                title: "Payment failed");
        }

        // Load the variants as tracked entities so stock decrements join the same unit of work.
        var variantIds = items
            .Where(i => i.ProductVariantId.HasValue)
            .Select(i => i.ProductVariantId!.Value)
            .ToList();

        var variants = variantIds.Count == 0
            ? new Dictionary<int, ProductVariant>()
            : await db.ProductVariants
                .Where(v => variantIds.Contains(v.Id))
                .ToDictionaryAsync(v => v.Id, cancellationToken);

        foreach (var line in projected.Items)
        {
            if (line.AvailableStock is { } stock && line.Quantity > stock)
            {
                return Problem(
                    detail: $"'{line.ProductName}' only has {stock} unit(s) left. Adjust your cart and try again.",
                    statusCode: StatusCodes.Status409Conflict,
                    title: "Insufficient stock");
            }
        }

        var order = new Order
        {
            OrderNumber = await NewOrderNumberAsync(cancellationToken),
            UserId = userId,
            Status = payment.Reference is null ? OrderStatus.Pending : OrderStatus.Paid,
            Subtotal = projected.Subtotal,
            DiscountTotal = 0m,
            ShippingTotal = projected.ShippingTotal,
            GrandTotal = projected.GrandTotal,
            Currency = cart.Currency,
            ShippingName = shipping.RecipientName,
            ShippingLine1 = shipping.Line1,
            ShippingLine2 = shipping.Line2 ?? string.Empty,
            ShippingCity = shipping.City,
            ShippingPostalCode = shipping.PostalCode,
            ShippingCountry = shipping.Country,
            Notes = dto.Notes?.Trim() ?? string.Empty,
            PaymentReference = payment.Reference
        };

        foreach (var item in items)
        {
            var unitPrice = item.ProductVariant?.PriceOverride ?? item.Product?.Price ?? 0m;

            order.Items.Add(new OrderItem
            {
                ProductId = item.ProductId,
                ProductVariantId = item.ProductVariantId,
                ProductName = item.Product?.Name ?? string.Empty,
                VariantName = item.ProductVariant?.Name ?? string.Empty,
                Sku = item.ProductVariant?.Sku ?? string.Empty,
                UnitPrice = unitPrice,
                Quantity = item.Quantity
            });

            if (item.ProductVariantId is { } variantId && variants.TryGetValue(variantId, out var variant))
                variant.StockQuantity -= item.Quantity;
        }

        db.Orders.Add(order);

        // Removing the cart lines through the change tracker keeps them inside the implicit
        // transaction that SaveChanges already opens, so the order and the emptied cart commit or
        // roll back together. An explicit transaction cannot be used here: the SQL Server retrying
        // execution strategy rejects user-initiated transactions.
        db.CartItems.RemoveRange(items);

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            return Problem(
                detail: "Stock levels changed while you were checking out. Please review your cart.",
                statusCode: StatusCodes.Status409Conflict,
                title: "Stock conflict");
        }

        logger.LogInformation(
            "Order {OrderNumber} placed by {UserId} for {Total} {Currency}",
            order.OrderNumber, userId, order.GrandTotal, order.Currency);

        var created = await db.Orders
            .IgnoreQueryFilters()
            .AsNoTracking()
            .Include(x => x.Items)
            .SingleAsync(x => x.Id == order.Id, cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created.ToDto());
    }

    /// <summary>Paged order history for the caller, newest first.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<OrderSummaryDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> List([FromQuery] PageQuery query, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var orders = db.Orders
            .AsNoTracking()
            .Include(x => x.Items)
            .Where(x => x.UserId == userId);

        var total = await orders.CountAsync(cancellationToken);

        var page = await orders
            .OrderByDescending(x => x.PlacedAt)
            .ThenByDescending(x => x.Id)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return Ok(PagedResult<OrderSummaryDto>.Create(
            page.Select(o => o.ToSummaryDto()).ToArray(),
            query.Page,
            query.PageSize,
            total));
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(OrderDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var order = await db.Orders
            .AsNoTracking()
            .Include(x => x.Items)
            .SingleOrDefaultAsync(x => x.Id == id && x.UserId == userId, cancellationToken);

        return order is null ? NotFoundProblem("Order not found.") : Ok(order.ToDto());
    }

    /// <summary>Cancels an order that has not shipped yet and returns its stock to inventory.</summary>
    [HttpPost("{id:int}/cancel")]
    [ProducesResponseType(typeof(OrderDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> Cancel(int id, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var order = await db.Orders
            .Include(x => x.Items)
            .SingleOrDefaultAsync(x => x.Id == id && x.UserId == userId, cancellationToken);

        if (order is null)
            return NotFoundProblem("Order not found.");

        if (order.Status is OrderStatus.Shipped or OrderStatus.Delivered or OrderStatus.Cancelled)
        {
            return Problem(
                detail: $"An order with status '{order.Status}' cannot be cancelled.",
                statusCode: StatusCodes.Status409Conflict,
                title: "Not cancellable");
        }

        // Return stock for every line that was variant-backed. Single SaveChanges, so the status
        // change and the restock commit together (see Checkout for why there is no explicit
        // transaction).
        foreach (var line in order.Items.Where(i => i.ProductVariantId.HasValue))
        {
            var variant = await db.ProductVariants
                .SingleOrDefaultAsync(x => x.Id == line.ProductVariantId!.Value, cancellationToken);

            if (variant is not null)
                variant.StockQuantity += line.Quantity;
        }

        order.Status = OrderStatus.Cancelled;

        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            return Problem(
                detail: "Inventory changed while this order was being cancelled. Please try again.",
                statusCode: StatusCodes.Status409Conflict,
                title: "Stock conflict");
        }

        logger.LogInformation("Order {OrderNumber} cancelled by {UserId}", order.OrderNumber, userId);

        return Ok(order.ToDto());
    }

    /// <summary>
    /// Resolves the shipping address: either a saved address owned by the caller, or the inline
    /// details supplied on the request.
    /// </summary>
    private async Task<CreateAddressDto> ResolveShippingAsync(string userId, CheckoutDto dto, CancellationToken cancellationToken)
    {
        if (dto.AddressId is { } addressId)
        {
            var address = await db.Addresses
                .AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == addressId && x.UserId == userId, cancellationToken);

            if (address is null)
                throw new CommerceException("The selected address does not exist.", StatusCodes.Status404NotFound);

            return new CreateAddressDto(
                address.Label,
                address.RecipientName,
                address.Line1,
                address.Line2 ?? string.Empty,
                address.City,
                address.PostalCode,
                address.Country,
                address.IsDefault);
        }

        return new CreateAddressDto(
            string.Empty,
            dto.ShippingName.Trim(),
            dto.Line1.Trim(),
            dto.Line2?.Trim(),
            dto.City.Trim(),
            dto.PostalCode.Trim(),
            dto.Country.Trim());
    }

    /// <summary>Generates a unique order number, retrying on the astronomically unlikely collision.</summary>
    private async Task<string> NewOrderNumberAsync(CancellationToken cancellationToken)
    {
        for (var attempt = 0; attempt < 5; attempt++)
        {
            var candidate = SlugService.NewOrderNumber();
            if (!await db.Orders.IgnoreQueryFilters().AnyAsync(x => x.OrderNumber == candidate, cancellationToken))
                return candidate;
        }

        // Fall back to something guaranteed unique rather than looping forever.
        return $"ADZ-{DateTime.UtcNow:yyyyMMddHHmmssfff}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";
    }

    private IActionResult NotFoundProblem(string detail) =>
        Problem(detail: detail, statusCode: StatusCodes.Status404NotFound, title: "Not found");
}
