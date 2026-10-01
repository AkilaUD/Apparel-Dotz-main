using ApparelDotz.Api.Configuration;
using ApparelDotz.Api.Data;
using ApparelDotz.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace ApparelDotz.Api.Services;

/// <summary>Raised when a cart or checkout operation cannot be completed.</summary>
public sealed class CommerceException(string message, int statusCode = StatusCodes.Status400BadRequest)
    : Exception(message)
{
    public int StatusCode { get; } = statusCode;
}

/// <summary>
/// Single source of truth for cart reads and pricing. The cart endpoint and the checkout pipeline
/// both go through here so a displayed total can never disagree with a charged total.
/// </summary>
public sealed class CartService(AppDbContext db, IOptions<CommerceOptions> options)
{
    private readonly CommerceOptions _options = options.Value;

    /// <summary>Loads the cart with every navigation needed to price it.</summary>
    public Task<List<CartItem>> LoadItemsAsync(string userId, CancellationToken cancellationToken = default) =>
        db.CartItems
            .Include(x => x.Product!)
                .ThenInclude(x => x.Variants)
            .Include(x => x.ProductVariant)
            .Where(x => x.UserId == userId)
            .OrderBy(x => x.CreatedAt)
            .ToListAsync(cancellationToken);

    /// <summary>
    /// Adds a product to the cart, merging with an existing line that has the same product and variant.
    /// Quantity is capped so a cart line can never exceed the variant's stock.
    /// </summary>
    public async Task<List<CartItem>> AddAsync(string userId, AddToCartDto request, CancellationToken cancellationToken = default)
    {
        var product = await db.Products
            .Include(x => x.Variants)
            .SingleOrDefaultAsync(x => x.Id == request.ProductId, cancellationToken)
            ?? throw new CommerceException("Product not found.", StatusCodes.Status404NotFound);

        ProductVariant? variant = null;

        if (request.VariantId.HasValue)
        {
            variant = product.Variants
                .SingleOrDefault(x => x.Id == request.VariantId.Value && x.IsActive)
                ?? throw new CommerceException("Variant not found for this product.", StatusCodes.Status404NotFound);
        }
        else if (product.Variants.Any(v => v.IsActive))
        {
            throw new CommerceException("This product requires a variant selection.");
        }

        var available = variant?.StockQuantity ?? (product.Variants.Any() ? 0 : int.MaxValue);
        if (available <= 0)
            throw new CommerceException("This item is out of stock.");

        var existing = await db.CartItems
            .SingleOrDefaultAsync(
                x => x.UserId == userId
                     && x.ProductId == request.ProductId
                     && x.ProductVariantId == request.VariantId,
                cancellationToken);

        var desired = (existing?.Quantity ?? 0) + request.Quantity;

        if (desired > available)
        {
            throw new CommerceException(
                available == int.MaxValue
                    ? $"Only {request.Quantity} unit(s) may be added at a time."
                    : $"Only {available} unit(s) remain in stock.");
        }

        if (existing is not null)
        {
            existing.Quantity = desired;
            existing.UpdatedAt = DateTime.UtcNow;
        }
        else
        {
            db.CartItems.Add(new CartItem
            {
                UserId = userId,
                ProductId = request.ProductId,
                ProductVariantId = request.VariantId,
                Quantity = request.Quantity
            });
        }

        await db.SaveChangesAsync(cancellationToken);
        return await LoadItemsAsync(userId, cancellationToken);
    }

    /// <summary>Replaces a line quantity. A quantity of zero removes the line.</summary>
    public async Task<List<CartItem>> SetQuantityAsync(string userId, int cartItemId, int quantity, CancellationToken cancellationToken = default)
    {
        var item = await db.CartItems
            .Include(x => x.ProductVariant)
            .SingleOrDefaultAsync(x => x.Id == cartItemId && x.UserId == userId, cancellationToken)
            ?? throw new CommerceException("Cart item not found.", StatusCodes.Status404NotFound);

        if (quantity <= 0)
        {
            db.CartItems.Remove(item);
            await db.SaveChangesAsync(cancellationToken);
            return await LoadItemsAsync(userId, cancellationToken);
        }

        if (item.ProductVariant is not null && quantity > item.ProductVariant.StockQuantity)
            throw new CommerceException($"Only {item.ProductVariant.StockQuantity} unit(s) remain in stock.");

        item.Quantity = quantity;
        item.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        return await LoadItemsAsync(userId, cancellationToken);
    }

    public async Task<List<CartItem>> RemoveAsync(string userId, int cartItemId, CancellationToken cancellationToken = default)
    {
        var item = await db.CartItems
            .SingleOrDefaultAsync(x => x.Id == cartItemId && x.UserId == userId, cancellationToken)
            ?? throw new CommerceException("Cart item not found.", StatusCodes.Status404NotFound);

        db.CartItems.Remove(item);
        await db.SaveChangesAsync(cancellationToken);
        return await LoadItemsAsync(userId, cancellationToken);
    }

    public async Task ClearAsync(string userId, CancellationToken cancellationToken = default)
    {
        await db.CartItems.Where(x => x.UserId == userId).ExecuteDeleteAsync(cancellationToken);
    }

    /// <summary>
    /// Projects cart rows into the wire shape and computes money values.
    /// Prices come from the database at read time, never from the client.
    /// </summary>
    public CartDto Project(IReadOnlyList<CartItem> items)
    {
        var projected = items.Select(item =>
        {
            var product = item.Product!;
            var variant = item.ProductVariant;
            var unitPrice = variant?.PriceOverride ?? product.Price;
            var stock = product.Variants.Any(v => v.IsActive)
                ? variant?.StockQuantity ?? 0
                : (int?)null;

            return new CartItemDto(
                item.Id,
                product.Id,
                product.Name,
                product.Slug,
                product.ImageUrl,
                variant?.Id,
                variant?.Name,
                variant?.Sku,
                unitPrice,
                item.Quantity,
                unitPrice * item.Quantity,
                stock);
        }).ToList();

        var subtotal = projected.Sum(x => x.LineTotal);
        var shipping = CalculateShipping(subtotal);
        var threshold = _options.FreeShippingThreshold;

        var qualifies = subtotal >= threshold && subtotal > 0;
        var toFree = qualifies || subtotal == 0 ? (decimal?)null : threshold - subtotal;

        return new CartDto(
            projected,
            projected.Sum(x => x.Quantity),
            subtotal,
            shipping,
            subtotal + shipping,
            qualifies,
            toFree,
            _options.Currency);
    }

    /// <summary>Flat rate shipping, waived once the subtotal reaches the free-shipping threshold.</summary>
    public decimal CalculateShipping(decimal subtotal)
    {
        if (subtotal <= 0)
            return 0m;

        return subtotal >= _options.FreeShippingThreshold ? 0m : _options.FlatShippingRate;
    }

    public string Currency => _options.Currency;
}
