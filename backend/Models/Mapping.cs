namespace ApparelDotz.Api.Models;

/// <summary>
/// Explicit entity to DTO projections. Controllers never return an entity instance directly, which
/// keeps internal columns (row versions, token hashes, deleted-at markers) off the wire by construction.
/// </summary>
public static class Mapping
{
    public static ProductVariantDto ToDto(this ProductVariant variant) => new(
        variant.Id,
        variant.Name,
        variant.Sku,
        variant.PriceOverride,
        variant.StockQuantity,
        variant.IsActive);

    public static ProductDto ToDto(this Product product, bool isSaved = false)
    {
        // Variants may not be loaded; treat a missing collection as "no variants offered".
        var variants = product.Variants is null || !product.Variants.Any()
            ? Array.Empty<ProductVariant>()
            : product.Variants.Where(v => v.IsActive).OrderBy(v => v.Id).ToArray();

        var totalStock = variants.Length == 0
            ? (int?)null
            : variants.Sum(v => v.StockQuantity);

        return new ProductDto(
            product.Id,
            product.Name,
            product.Slug,
            product.Description,
            product.Price,
            product.CompareAtPrice,
            product.ImageUrl,
            product.Category,
            product.CollectionId,
            product.Collection?.Name,
            product.IsActive,
            product.IsFeatured,
            variants.Select(v => v.ToDto()).ToArray(),
            totalStock,
            isSaved);
    }

    public static CollectionDto ToDto(this Collection collection, bool includeProducts = true)
    {
        var products = includeProducts && collection.Products is not null
            ? collection.Products.OrderBy(p => p.Id).Select(p => p.ToDto()).ToArray()
            : Array.Empty<ProductDto>();

        return new CollectionDto(
            collection.Id,
            collection.Name,
            collection.Slug,
            collection.Description,
            collection.ImageUrl,
            collection.IsActive,
            collection.DisplayOrder,
            products);
    }

    public static JobDto ToDto(this JobPosting job, bool isSaved = false) => new(
        job.Id,
        job.Title,
        job.Slug,
        job.Description,
        job.Location,
        job.JobType,
        job.Requirements,
        job.SalaryMin,
        job.SalaryMax,
        job.IsActive,
        job.CreatedAt,
        job.ClosingDate,
        job.ClosingDate is { } closing && closing.Date <= DateTime.UtcNow.Date.AddDays(14),
        job.Applications?.Count ?? 0,
        isSaved);

    public static JobApplicationDto ToDto(this JobApplication application) => new(
        application.Id,
        application.JobPostingId,
        application.JobPosting?.Title ?? string.Empty,
        application.Name,
        application.Email,
        application.Phone,
        application.CoverLetter,
        application.ResumeUrl,
        application.Status,
        application.AppliedAt);

    public static ContactMessageDto ToDto(this ContactMessage message) => new(
        message.Id,
        message.Name,
        message.Email,
        message.Phone,
        message.Subject,
        message.Message,
        message.CreatedAt,
        message.IsRead);

    public static TalentApplicationDto ToDto(this TalentApplication application) => new(
        application.Id,
        application.Name,
        application.Email,
        application.Phone,
        application.Portfolio,
        application.Skills,
        application.Experience,
        application.ResumeUrl,
        application.CreatedAt,
        application.IsReviewed);

    public static SavedProductDto ToDto(this SavedProduct saved) => new(
        saved.ProductId,
        saved.Product?.Name ?? string.Empty,
        saved.Product?.Slug ?? string.Empty,
        saved.Product?.Price ?? 0m,
        saved.Product?.ImageUrl ?? string.Empty,
        saved.SavedAt);

    public static SavedJobDto ToDto(this SavedJob saved) => new(
        saved.JobPostingId,
        saved.JobPosting?.Title ?? string.Empty,
        saved.JobPosting?.Slug ?? string.Empty,
        saved.JobPosting?.Location ?? string.Empty,
        saved.JobPosting?.JobType ?? string.Empty,
        saved.SavedAt);

    public static AddressDto ToDto(this Address address) => new(
        address.Id,
        address.Label,
        address.RecipientName,
        address.Line1,
        address.Line2,
        address.City,
        address.PostalCode,
        address.Country,
        address.IsDefault);

    public static OrderItemDto ToDto(this OrderItem item) => new(
        item.Id,
        item.ProductId,
        item.ProductName,
        item.VariantName,
        item.Sku,
        item.UnitPrice,
        item.Quantity,
        item.LineTotal);

    public static OrderDto ToDto(this Order order) => new(
        order.Id,
        order.OrderNumber,
        order.Status,
        order.Subtotal,
        order.DiscountTotal,
        order.ShippingTotal,
        order.GrandTotal,
        order.Currency,
        order.ShippingName,
        order.ShippingLine1,
        order.ShippingLine2,
        order.ShippingCity,
        order.ShippingPostalCode,
        order.ShippingCountry,
        order.Notes,
        order.PaymentReference,
        order.PlacedAt,
        (order.Items ?? new List<OrderItem>()).Select(i => i.ToDto()).ToArray());

    public static OrderSummaryDto ToSummaryDto(this Order order) => new(
        order.Id,
        order.OrderNumber,
        order.Status,
        order.GrandTotal,
        order.Currency,
        order.PlacedAt,
        (order.Items ?? new List<OrderItem>()).Sum(i => i.Quantity));
}
