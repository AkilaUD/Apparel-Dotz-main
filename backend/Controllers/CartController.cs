using ApparelDotz.Api.Models;
using ApparelDotz.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ApparelDotz.Api.Controllers;

[Route("api/cart")]
[Authorize]
public sealed class CartController(CartService cart) : ApiControllerBase
{
    /// <summary>Returns the caller's cart with recomputed totals.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(CartDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        return Ok(cart.Project(await cart.LoadItemsAsync(userId, cancellationToken)));
    }

    /// <summary>Adds a product, merging with an existing line for the same product and variant.</summary>
    [HttpPost("items")]
    [ProducesResponseType(typeof(CartDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> AddItem(AddToCartDto dto, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var items = await cart.AddAsync(userId, dto, cancellationToken);
        return Ok(cart.Project(items));
    }

    /// <summary>Replaces a line quantity. A quantity of zero removes the line.</summary>
    [HttpPut("items/{itemId:int}")]
    [ProducesResponseType(typeof(CartDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateItem(int itemId, UpdateCartItemDto dto, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var items = await cart.SetQuantityAsync(userId, itemId, dto.Quantity, cancellationToken);
        return Ok(cart.Project(items));
    }

    [HttpDelete("items/{itemId:int}")]
    [ProducesResponseType(typeof(CartDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> RemoveItem(int itemId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var items = await cart.RemoveAsync(userId, itemId, cancellationToken);
        return Ok(cart.Project(items));
    }

    [HttpDelete]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Clear(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        await cart.ClearAsync(userId, cancellationToken);
        return NoContent();
    }
}
