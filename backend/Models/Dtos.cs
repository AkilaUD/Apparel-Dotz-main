namespace ApparelDotz.Api.Models;

// ---------------------------------------------------------------------------------------------
// Shared envelope types
// ---------------------------------------------------------------------------------------------

/// <summary>
/// A single page of results. Clamps <see cref="Page"/> and <see cref="PageSize"/> to safe values so a
/// hostile or buggy client cannot request an unbounded page.
/// </summary>
public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages)
{
    public bool HasPrevious => Page > 1;
    public bool HasNext => Page < TotalPages;

    public static PagedResult<T> Create(IReadOnlyList<T> items, int page, int pageSize, int totalCount)
    {
        var totalPages = pageSize <= 0 ? 0 : (int)Math.Ceiling(totalCount / (double)pageSize);
        return new PagedResult<T>(items, page, pageSize, totalCount, totalPages);
    }
}

/// <summary>Shared paging and sorting query parameters, normalised on construction.</summary>
public class PageQuery
{
    public const int DefaultPageSize = 12;
    public const int MaxPageSize = 100;

    private int _page = 1;
    private int _pageSize = DefaultPageSize;

    public int Page
    {
        get => _page;
        set => _page = Math.Clamp(value, 1, int.MaxValue);
    }

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = Math.Clamp(value, 1, MaxPageSize);
    }

    public int Skip => (Page - 1) * PageSize;
}

// ---------------------------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------------------------

public record LoginDto(string Email, string Password);

public record RegisterDto(string Email, string Password, string? DisplayName, string? FirstName, string? LastName);

public record RefreshDto(string RefreshToken);

public record LogoutDto(string? RefreshToken);

public record ChangePasswordDto(string CurrentPassword, string NewPassword);

public record UpdateProfileDto(string? DisplayName, string? FirstName, string? LastName, string? PhoneNumber);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTime AccessTokenExpiresAt,
    string UserId,
    string Email,
    string DisplayName,
    IReadOnlyList<string> Roles);

public record CurrentUserDto(
    string Id,
    string Email,
    string? DisplayName,
    string? FirstName,
    string? LastName,
    string? PhoneNumber,
    bool EmailConfirmed,
    DateTime CreatedAt,
    IReadOnlyList<string> Roles);

public record MessageDto(string Message);

// ---------------------------------------------------------------------------------------------
// Catalog reads
// ---------------------------------------------------------------------------------------------

public record ProductVariantDto(
    int Id,
    string Name,
    string Sku,
    decimal? PriceOverride,
    int StockQuantity,
    bool IsActive);

public record ProductDto(
    int Id,
    string Name,
    string Slug,
    string Description,
    decimal Price,
    decimal? CompareAtPrice,
    string ImageUrl,
    string Category,
    int CollectionId,
    string? CollectionName,
    bool IsActive,
    bool IsFeatured,
    IReadOnlyList<ProductVariantDto> Variants,
    int? TotalStock,
    bool IsSaved = false);

public record CollectionDto(
    int Id,
    string Name,
    string Slug,
    string Description,
    string ImageUrl,
    bool IsActive,
    int DisplayOrder,
    IReadOnlyList<ProductDto> Products);

public record CatalogFacetsDto(
    IReadOnlyList<string> Categories,
    IReadOnlyList<CollectionDto> Collections,
    decimal MinPrice,
    decimal MaxPrice);

// ---------------------------------------------------------------------------------------------
// Catalog writes (never bind straight onto entities)
// ---------------------------------------------------------------------------------------------

public record CreateProductVariantDto(string Name, string Sku, decimal? PriceOverride, int StockQuantity, bool IsActive = true);

public record UpdateProductVariantDto(string Name, string Sku, decimal? PriceOverride, int StockQuantity, bool IsActive);

public record CreateProductDto(
    string Name,
    string? Slug,
    string? Description,
    decimal Price,
    decimal? CompareAtPrice,
    string? ImageUrl,
    string Category,
    int CollectionId,
    bool IsActive = true,
    bool IsFeatured = false,
    IReadOnlyList<CreateProductVariantDto>? Variants = null);

public record UpdateProductDto(
    string Name,
    string? Slug,
    string? Description,
    decimal Price,
    decimal? CompareAtPrice,
    string? ImageUrl,
    string Category,
    int CollectionId,
    bool IsActive,
    bool IsFeatured);

public record CreateCollectionDto(string Name, string? Slug, string? Description, string? ImageUrl, int DisplayOrder = 0);

public record UpdateCollectionDto(
    string Name,
    string? Slug,
    string? Description,
    string? ImageUrl,
    bool IsActive,
    int DisplayOrder);

// ---------------------------------------------------------------------------------------------
// Careers and enquiries
// ---------------------------------------------------------------------------------------------

public record JobDto(
    int Id,
    string Title,
    string Slug,
    string Description,
    string Location,
    string JobType,
    string Requirements,
    decimal? SalaryMin,
    decimal? SalaryMax,
    bool IsActive,
    DateTime CreatedAt,
    DateTime? ClosingDate,
    bool IsClosingSoon,
    int ApplicationCount,
    bool IsSaved = false);

public record JobApplicationDto(
    int Id,
    int JobPostingId,
    string JobTitle,
    string Name,
    string Email,
    string Phone,
    string CoverLetter,
    string ResumeUrl,
    ApplicationStatus Status,
    DateTime AppliedAt);

public record ApplyToJobDto(string Name, string Email, string? Phone, string? CoverLetter, string? ResumeUrl);

/// <summary>Distinct job types and locations available for filtering.</summary>
public record JobFacetsDto(IReadOnlyList<string> JobTypes, IReadOnlyList<string> Locations);

// Optional fields are declared nullable on purpose. Under [ApiController] a non-nullable
// reference-type property is implicitly [Required], which would force clients to send values the
// validators treat as optional (phone, image, portfolio and so on).
public record ContactCreateDto(string Name, string Email, string? Phone, string Subject, string Message);

public record ContactMessageDto(
    int Id,
    string Name,
    string Email,
    string Phone,
    string Subject,
    string Message,
    DateTime CreatedAt,
    bool IsRead);

public record TalentCreateDto(
    string Name,
    string Email,
    string? Phone,
    string? Portfolio,
    string Skills,
    string? Experience,
    string? ResumeUrl);

public record TalentApplicationDto(
    int Id,
    string Name,
    string Email,
    string Phone,
    string Portfolio,
    string Skills,
    string Experience,
    string ResumeUrl,
    DateTime CreatedAt,
    bool IsReviewed);

// Admin writes
public record CreateJobDto(
    string Title,
    string? Slug,
    string Description,
    string Location,
    string JobType,
    string? Requirements,
    decimal? SalaryMin,
    decimal? SalaryMax,
    DateTime? ClosingDate);

public record UpdateJobDto(
    string Title,
    string? Slug,
    string Description,
    string Location,
    string JobType,
    string? Requirements,
    decimal? SalaryMin,
    decimal? SalaryMax,
    bool IsActive,
    DateTime? ClosingDate);

public record UpdateApplicationStatusDto(ApplicationStatus Status);

// ---------------------------------------------------------------------------------------------
// Saved items and account
// ---------------------------------------------------------------------------------------------

public record SavedProductDto(int ProductId, string Name, string Slug, decimal Price, string ImageUrl, DateTime SavedAt);

public record SavedJobDto(int JobPostingId, string Title, string Slug, string Location, string JobType, DateTime SavedAt);

public record AddressDto(
    int Id,
    string Label,
    string RecipientName,
    string Line1,
    string? Line2,
    string City,
    string PostalCode,
    string Country,
    bool IsDefault);

public record CreateAddressDto(
    string Label,
    string RecipientName,
    string Line1,
    string? Line2,
    string City,
    string PostalCode,
    string Country,
    bool IsDefault = false);

// ---------------------------------------------------------------------------------------------
// Commerce
// ---------------------------------------------------------------------------------------------

public record CartItemDto(
    int Id,
    int ProductId,
    string ProductName,
    string Slug,
    string ImageUrl,
    int? VariantId,
    string? VariantName,
    string? Sku,
    decimal UnitPrice,
    int Quantity,
    decimal LineTotal,
    int? AvailableStock);

public record CartDto(
    IReadOnlyList<CartItemDto> Items,
    int ItemCount,
    decimal Subtotal,
    decimal ShippingTotal,
    decimal GrandTotal,
    bool QualifiesForFreeShipping,
    decimal? AmountToFreeShipping,
    string Currency);

public record AddToCartDto(int ProductId, int? VariantId, int Quantity = 1);

public record UpdateCartItemDto(int Quantity);

public record CheckoutDto(
    string ShippingName,
    string Line1,
    string? Line2,
    string City,
    string PostalCode,
    string Country,
    int? AddressId,
    string? Notes,
    string? PaymentReference);

public record OrderItemDto(
    int Id,
    int ProductId,
    string ProductName,
    string? VariantName,
    string? Sku,
    decimal UnitPrice,
    int Quantity,
    decimal LineTotal);

public record OrderDto(
    int Id,
    string OrderNumber,
    OrderStatus Status,
    decimal Subtotal,
    decimal DiscountTotal,
    decimal ShippingTotal,
    decimal GrandTotal,
    string Currency,
    string ShippingName,
    string Line1,
    string? Line2,
    string City,
    string PostalCode,
    string Country,
    string? Notes,
    string? PaymentReference,
    DateTime PlacedAt,
    IReadOnlyList<OrderItemDto> Items);

public record OrderSummaryDto(
    int Id,
    string OrderNumber,
    OrderStatus Status,
    decimal GrandTotal,
    string Currency,
    DateTime PlacedAt,
    int ItemCount);
