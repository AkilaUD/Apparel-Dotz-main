using ApparelDotz.Api.Data;
using ApparelDotz.Api.Models;
using ApparelDotz.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ApparelDotz.Api.Controllers;

[Route("api/catalog")]
public sealed class CatalogController(
    AppDbContext db,
    SlugService slugs,
    ILogger<CatalogController> logger) : ApiControllerBase
{
    // ---------------------------------------------------------------------------------------
    // Public reads
    // ---------------------------------------------------------------------------------------

    /// <summary>Paged, filterable product listing. Inactive and soft-deleted rows are filtered out.</summary>
    [HttpGet("products")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(PagedResult<ProductDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListProducts(
        [FromQuery] PageQuery query,
        [FromQuery] string? category = null,
        [FromQuery] int? collectionId = null,
        [FromQuery] decimal? minPrice = null,
        [FromQuery] decimal? maxPrice = null,
        [FromQuery] bool featuredOnly = false,
        [FromQuery] string? search = null,
        CancellationToken cancellationToken = default)
    {
        var products = db.Products
            .Include(x => x.Collection)
            .Include(x => x.Variants)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(category))
            products = products.Where(x => x.Category == category);

        if (collectionId.HasValue)
            products = products.Where(x => x.CollectionId == collectionId.Value);

        if (minPrice.HasValue)
            products = products.Where(x => x.Price >= minPrice.Value);

        if (maxPrice.HasValue)
            products = products.Where(x => x.Price <= maxPrice.Value);

        if (featuredOnly)
            products = products.Where(x => x.IsFeatured);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            products = products.Where(x =>
                EF.Functions.Like(x.Name, $"%{term}%")
                || EF.Functions.Like(x.Description, $"%{term}%"));
        }

        var total = await products.CountAsync(cancellationToken);

        var page = await products
            .OrderBy(x => x.Name)
            .ThenBy(x => x.Id)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        var savedIds = await CurrentSavedProductIdsAsync(page.Select(p => p.Id), cancellationToken);

        var items = page
            .Select(p => p.ToDto(savedIds.Contains(p.Id)))
            .ToArray();

        return Ok(PagedResult<ProductDto>.Create(items, query.Page, query.PageSize, total));
    }

    /// <summary>Fetches one product by id.</summary>
    [HttpGet("products/{id:int}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetProduct(int id, CancellationToken cancellationToken)
    {
        var product = await db.Products
            .Include(x => x.Collection)
            .Include(x => x.Variants)
            .AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (product is null)
            return NotFoundProblem("Product not found.");

        var saved = await IsProductSavedAsync(product.Id, cancellationToken);
        return Ok(product.ToDto(saved));
    }

    /// <summary>Fetches one product by its URL slug.</summary>
    [HttpGet("products/by-slug/{slug}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetProductBySlug(string slug, CancellationToken cancellationToken)
    {
        var product = await db.Products
            .Include(x => x.Collection)
            .Include(x => x.Variants)
            .AsNoTracking()
            .SingleOrDefaultAsync(x => x.Slug == slug, cancellationToken);

        if (product is null)
            return NotFoundProblem("Product not found.");

        var saved = await IsProductSavedAsync(product.Id, cancellationToken);
        return Ok(product.ToDto(saved));
    }

    /// <summary>Lists collections, optionally including their products.</summary>
    [HttpGet("collections")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IReadOnlyList<CollectionDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListCollections(
        [FromQuery] bool includeProducts = false,
        CancellationToken cancellationToken = default)
    {
        var collections = db.Collections
            .AsNoTracking()
            // Collection -> Products -> Variants only. Do not also walk Products -> Collection:
            // the root is already the collection, so that path is a cycle that EF rejects on
            // no-tracking queries and it contributes nothing to the projection.
            .Include(x => x.Products)
                .ThenInclude(p => p.Variants)
            .OrderBy(x => x.DisplayOrder)
            .ThenBy(x => x.Name);

        var result = (await collections.ToListAsync(cancellationToken))
            .Select(c => c.ToDto(includeProducts))
            .ToArray();

        return Ok(result);
    }

    /// <summary>Returns the categories, collections and price range available for filtering.</summary>
    [HttpGet("facets")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(CatalogFacetsDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetFacets(CancellationToken cancellationToken)
    {
        var categories = await db.Products
            .AsNoTracking()
            .Select(x => x.Category)
            .Distinct()
            .OrderBy(x => x)
            .ToListAsync(cancellationToken);

        var collections = await db.Collections
            .AsNoTracking()
            .OrderBy(x => x.DisplayOrder)
            .ThenBy(x => x.Name)
            .ToListAsync(cancellationToken);

        var bounds = await db.Products
            .AsNoTracking()
            .GroupBy(_ => 1)
            .Select(g => new { Min = g.Min(x => x.Price), Max = g.Max(x => x.Price) })
            .SingleOrDefaultAsync(cancellationToken);

        return Ok(new CatalogFacetsDto(
            categories,
            collections.Select(c => c.ToDto(includeProducts: false)).ToArray(),
            bounds?.Min ?? 0m,
            bounds?.Max ?? 0m));
    }

    // ---------------------------------------------------------------------------------------
    // Admin: collections
    // ---------------------------------------------------------------------------------------

    [HttpPost("collections")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(CollectionDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> CreateCollection(CreateCollectionDto dto, CancellationToken cancellationToken)
    {
        var slug = await slugs.ForCollectionAsync(dto.Name, cancellationToken);

        var collection = new Collection
        {
            Name = dto.Name.Trim(),
            Slug = slug,
            Description = dto.Description?.Trim() ?? string.Empty,
            ImageUrl = dto.ImageUrl?.Trim() ?? string.Empty,
            DisplayOrder = dto.DisplayOrder,
            IsActive = true
        };

        db.Collections.Add(collection);
        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Created collection {CollectionId} ({Slug})", collection.Id, collection.Slug);

        return CreatedAtAction(nameof(GetCollection), new { id = collection.Id }, collection.ToDto());
    }

    [HttpPut("collections/{id:int}")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(CollectionDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateCollection(int id, UpdateCollectionDto dto, CancellationToken cancellationToken)
    {
        var collection = await db.Collections
            .IgnoreQueryFilters()
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (collection is null)
            return NotFoundProblem("Collection not found.");

        collection.Name = dto.Name.Trim();
        collection.Description = dto.Description?.Trim() ?? string.Empty;
        collection.ImageUrl = dto.ImageUrl?.Trim() ?? string.Empty;
        collection.DisplayOrder = dto.DisplayOrder;
        collection.IsActive = dto.IsActive;

        await db.SaveChangesAsync(cancellationToken);
        return Ok(collection.ToDto());
    }

    [HttpDelete("collections/{id:int}")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DeleteCollection(int id, CancellationToken cancellationToken)
    {
        var collection = await db.Collections
            .IgnoreQueryFilters()
            .Include(x => x.Products)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (collection is null)
            return NotFoundProblem("Collection not found.");

        if (collection.Products.Count > 0)
            return Conflict("This collection still has products. Reassign or remove them first.");

        collection.DeletedAt = DateTime.UtcNow;
        collection.IsActive = false;

        await db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    [HttpGet("collections/{id:int}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(CollectionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetCollection(int id, CancellationToken cancellationToken)
    {
        var collection = await db.Collections
            .AsNoTracking()
            .Include(x => x.Products)
                .ThenInclude(p => p.Variants)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        return collection is null ? NotFoundProblem("Collection not found.") : Ok(collection.ToDto(true));
    }

    // ---------------------------------------------------------------------------------------
    // Admin: products
    // ---------------------------------------------------------------------------------------

    [HttpPost("products")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> CreateProduct(CreateProductDto dto, CancellationToken cancellationToken)
    {
        if (!await db.Collections.AnyAsync(x => x.Id == dto.CollectionId, cancellationToken))
            return Conflict("The referenced collection does not exist.");

        var slug = await slugs.ForProductAsync(dto.Name, cancellationToken);

        var product = new Product
        {
            Name = dto.Name.Trim(),
            Slug = slug,
            Description = dto.Description?.Trim() ?? string.Empty,
            Price = dto.Price,
            CompareAtPrice = dto.CompareAtPrice,
            ImageUrl = dto.ImageUrl?.Trim() ?? string.Empty,
            Category = dto.Category.Trim(),
            CollectionId = dto.CollectionId,
            IsActive = dto.IsActive,
            IsFeatured = dto.IsFeatured
        };

        foreach (var variant in dto.Variants ?? [])
        {
            if (await db.ProductVariants.AnyAsync(x => x.Sku == variant.Sku, cancellationToken))
                return Conflict($"SKU '{variant.Sku}' is already in use.");

            product.Variants.Add(new ProductVariant
            {
                Name = variant.Name.Trim(),
                Sku = variant.Sku.Trim(),
                PriceOverride = variant.PriceOverride,
                StockQuantity = variant.StockQuantity,
                IsActive = variant.IsActive
            });
        }

        db.Products.Add(product);
        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Created product {ProductId} ({Slug})", product.Id, product.Slug);

        return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product.ToDto());
    }

    [HttpPut("products/{id:int}")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateProduct(int id, UpdateProductDto dto, CancellationToken cancellationToken)
    {
        var product = await db.Products
            .IgnoreQueryFilters()
            .Include(x => x.Variants)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (product is null)
            return NotFoundProblem("Product not found.");

        if (!await db.Collections.AnyAsync(x => x.Id == dto.CollectionId, cancellationToken))
            return Conflict("The referenced collection does not exist.");

        product.Name = dto.Name.Trim();
        product.Slug = await slugs.ForProductAsync(product.Name, cancellationToken);
        product.Description = dto.Description?.Trim() ?? string.Empty;
        product.Price = dto.Price;
        product.CompareAtPrice = dto.CompareAtPrice;
        product.ImageUrl = dto.ImageUrl?.Trim() ?? string.Empty;
        product.Category = dto.Category.Trim();
        product.CollectionId = dto.CollectionId;
        product.IsActive = dto.IsActive;
        product.IsFeatured = dto.IsFeatured;

        await db.SaveChangesAsync(cancellationToken);

        return Ok(product.ToDto());
    }

    /// <summary>Soft deletes a product. Order history keeps its denormalised snapshot.</summary>
    [HttpDelete("products/{id:int}")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DeleteProduct(int id, CancellationToken cancellationToken)
    {
        var product = await db.Products
            .IgnoreQueryFilters()
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (product is null)
            return NotFoundProblem("Product not found.");

        product.DeletedAt = DateTime.UtcNow;
        product.IsActive = false;

        // Anything still sitting in a cart must not survive the product disappearing.
        await db.CartItems.Where(x => x.ProductId == id).ExecuteDeleteAsync(cancellationToken);

        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Soft deleted product {ProductId}", id);
        return NoContent();
    }

    // ---------------------------------------------------------------------------------------
    // Admin: variants
    // ---------------------------------------------------------------------------------------

    [HttpPost("products/{productId:int}/variants")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(ProductVariantDto), StatusCodes.Status201Created)]
    public async Task<IActionResult> AddVariant(int productId, CreateProductVariantDto dto, CancellationToken cancellationToken)
    {
        var product = await db.Products
            .IgnoreQueryFilters()
            .Include(x => x.Variants)
            .SingleOrDefaultAsync(x => x.Id == productId, cancellationToken);

        if (product is null)
            return NotFoundProblem("Product not found.");

        var sku = dto.Sku.Trim();
        if (await db.ProductVariants.IgnoreQueryFilters().AnyAsync(x => x.Sku == sku, cancellationToken))
            return Conflict($"SKU '{sku}' is already in use.");

        var variant = new ProductVariant
        {
            ProductId = productId,
            Name = dto.Name.Trim(),
            Sku = sku,
            PriceOverride = dto.PriceOverride,
            StockQuantity = dto.StockQuantity,
            IsActive = dto.IsActive
        };

        db.ProductVariants.Add(variant);
        await db.SaveChangesAsync(cancellationToken);

        return StatusCode(StatusCodes.Status201Created, variant.ToDto());
    }

    [HttpPut("variants/{variantId:int}")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(typeof(ProductVariantDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateVariant(int variantId, UpdateProductVariantDto dto, CancellationToken cancellationToken)
    {
        var variant = await db.ProductVariants
            .IgnoreQueryFilters()
            .SingleOrDefaultAsync(x => x.Id == variantId, cancellationToken);

        if (variant is null)
            return NotFoundProblem("Variant not found.");

        var sku = dto.Sku.Trim();
        if (await db.ProductVariants.IgnoreQueryFilters()
                .AnyAsync(x => x.Sku == sku && x.Id != variantId, cancellationToken))
            return Conflict($"SKU '{sku}' is already in use.");

        variant.Name = dto.Name.Trim();
        variant.Sku = sku;
        variant.PriceOverride = dto.PriceOverride;
        variant.StockQuantity = dto.StockQuantity;
        variant.IsActive = dto.IsActive;

        await db.SaveChangesAsync(cancellationToken);

        return Ok(variant.ToDto());
    }

    [HttpDelete("variants/{variantId:int}")]
    [Authorize(Roles = AppUserRole.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> DeleteVariant(int variantId, CancellationToken cancellationToken)
    {
        var variant = await db.ProductVariants
            .IgnoreQueryFilters()
            .SingleOrDefaultAsync(x => x.Id == variantId, cancellationToken);

        if (variant is null)
            return NotFoundProblem("Variant not found.");

        if (await db.OrderItems.IgnoreQueryFilters().AnyAsync(x => x.ProductVariantId == variantId, cancellationToken))
            return Conflict("This variant appears on past orders and cannot be removed.");

        variant.IsActive = false;
        await db.CartItems.Where(x => x.ProductVariantId == variantId).ExecuteDeleteAsync(cancellationToken);
        await db.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    // ---------------------------------------------------------------------------------------

    private async Task<HashSet<int>> CurrentSavedProductIdsAsync(IEnumerable<int> productIds, CancellationToken cancellationToken)
    {
        if (User.Identity?.IsAuthenticated != true || !TryGetUserId(out var userId))
            return [];

        var ids = productIds.ToList();
        if (ids.Count == 0)
            return [];

        var saved = await db.SavedProducts
            .AsNoTracking()
            .Where(x => x.UserId == userId && ids.Contains(x.ProductId))
            .Select(x => x.ProductId)
            .ToListAsync(cancellationToken);

        return [.. saved];
    }

    private async Task<bool> IsProductSavedAsync(int productId, CancellationToken cancellationToken)
    {
        if (User.Identity?.IsAuthenticated != true || !TryGetUserId(out var userId))
            return false;

        return await db.SavedProducts
            .AsNoTracking()
            .AnyAsync(x => x.UserId == userId && x.ProductId == productId, cancellationToken);
    }

    private IActionResult NotFoundProblem(string detail) =>
        Problem(detail: detail, statusCode: StatusCodes.Status404NotFound, title: "Not found");

    private IActionResult Conflict(string detail) =>
        Problem(detail: detail, statusCode: StatusCodes.Status409Conflict, title: "Conflict");
}
