using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.AspNetCore.Identity;

namespace ApparelDotz.Api.Models;

/// <summary>Role names used by the authorization policies. Kept in one place to avoid string drift.</summary>
public static class AppUserRole
{
    public const string Admin = "Admin";
    public const string User = "User";

    public static readonly string[] All = [Admin, User];
}

public enum OrderStatus
{
    Pending = 0,
    Paid = 1,
    Shipped = 2,
    Delivered = 3,
    Cancelled = 4,
    Refunded = 5
}

public enum ApplicationStatus
{
    Submitted = 0,
    Reviewing = 1,
    Accepted = 2,
    Rejected = 3
}

// ---------------------------------------------------------------------------------------------
// Identity and sessions
// ---------------------------------------------------------------------------------------------

public class AppUser : IdentityUser
{
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>Set to false to disable an account without deleting its history.</summary>
    public bool IsActive { get; set; } = true;

    public string? DisplayName { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public DateTime? LastLoginAt { get; set; }

    public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
    public ICollection<SavedProduct> SavedProducts { get; set; } = [];
    public ICollection<SavedJob> SavedJobs { get; set; } = [];
    public ICollection<JobApplication> JobApplications { get; set; } = [];
    public ICollection<ContactMessage> ContactMessages { get; set; } = [];
    public ICollection<TalentApplication> TalentApplications { get; set; } = [];
    public ICollection<CartItem> CartItems { get; set; } = [];
    public ICollection<Order> Orders { get; set; } = [];
    public ICollection<Address> Addresses { get; set; } = [];

    [NotMapped]
    public string FullName => !string.IsNullOrWhiteSpace(DisplayName)
        ? DisplayName
        : string.Join(" ", new[] { FirstName, LastName }.Where(p => !string.IsNullOrWhiteSpace(p))).Trim() is { Length: > 0 } composed
            ? composed
            : Email ?? UserName ?? string.Empty;
}

/// <summary>
/// A refresh token. Only the SHA-256 hash is persisted, so a database leak does not yield usable
/// tokens. Rotation is enforced through <see cref="ReplacedByTokenHash"/> and <see cref="FamilyId"/>,
/// which together allow reuse detection: presenting an already-rotated token revokes the whole family.
/// </summary>
public class RefreshToken
{
    public int Id { get; set; }

    /// <summary>Lowercase hex SHA-256 of the opaque token. Unique.</summary>
    [MaxLength(64)]
    public string TokenHash { get; set; } = string.Empty;

    public string UserId { get; set; } = string.Empty;
    public AppUser User { get; set; } = null!;

    /// <summary>Groups every token descended from one login so reuse can revoke the whole chain.</summary>
    [MaxLength(64)]
    public string FamilyId { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; }

    public DateTime? RevokedAt { get; set; }
    public string? RevokedReason { get; set; }

    [MaxLength(64)]
    public string? ReplacedByTokenHash { get; set; }

    public string? CreatedByIp { get; set; }

    [NotMapped]
    public bool IsActive => RevokedAt is null && ExpiresAt > DateTime.UtcNow;
}

// ---------------------------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------------------------

public class Collection
{
    public int Id { get; set; }

    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(160)]
    public string Slug { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DeletedAt { get; set; }

    public ICollection<Product> Products { get; set; } = [];
}

public class Product
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(220)]
    public string Slug { get; set; } = string.Empty;

    [MaxLength(4000)]
    public string Description { get; set; } = string.Empty;

    /// <summary>Base price. A variant may override it; see <see cref="ProductVariant.PriceOverride"/>.</summary>
    public decimal Price { get; set; }

    /// <summary>Optional strike-through price used to display a discount.</summary>
    public decimal? CompareAtPrice { get; set; }

    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Category { get; set; } = string.Empty;

    public int CollectionId { get; set; }
    public Collection? Collection { get; set; }

    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DeletedAt { get; set; }

    /// <summary>Optimistic concurrency token, incremented on every update.</summary>
    [Timestamp]
    public byte[] RowVersion { get; set; } = [];

    public ICollection<ProductVariant> Variants { get; set; } = [];
    public ICollection<SavedProduct> SavedBy { get; set; } = [];
    public ICollection<CartItem> CartItems { get; set; } = [];
    public ICollection<OrderItem> OrderItems { get; set; } = [];

    /// <summary>Sum of active variant stock, or <c>null</c> when the product has no variants.</summary>
    [NotMapped]
    public int? TotalStock => Variants.Count == 0
        ? null
        : Variants.Where(v => v.IsActive).Sum(v => v.StockQuantity);
}

/// <summary>A purchasable option such as a size/colour combination, with its own stock.</summary>
public class ProductVariant
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public Product? Product { get; set; }

    /// <summary>Human readable label, for example "Medium / Black".</summary>
    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(60)]
    public string Sku { get; set; } = string.Empty;

    /// <summary>When set, replaces <see cref="Product.Price"/> for cart and order lines.</summary>
    public decimal? PriceOverride { get; set; }

    public int StockQuantity { get; set; }
    public bool IsActive { get; set; } = true;

    /// <summary>
    /// Optimistic concurrency token. Two shoppers checking out the last unit at the same time would
    /// otherwise both succeed; the second save fails here and is reported as a stock conflict.
    /// </summary>
    [Timestamp]
    public byte[] RowVersion { get; set; } = [];

    public ICollection<CartItem> CartItems { get; set; } = [];
    public ICollection<OrderItem> OrderItems { get; set; } = [];

    [NotMapped]
    public decimal EffectivePrice => PriceOverride ?? Product?.Price ?? 0m;
}

// ---------------------------------------------------------------------------------------------
// Saved items
// ---------------------------------------------------------------------------------------------

public class SavedProduct
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public AppUser? User { get; set; }
    public int ProductId { get; set; }
    public Product? Product { get; set; }
    public DateTime SavedAt { get; set; } = DateTime.UtcNow;
}

public class SavedJob
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public AppUser? User { get; set; }
    public int JobPostingId { get; set; }
    public JobPosting? JobPosting { get; set; }
    public DateTime SavedAt { get; set; } = DateTime.UtcNow;
}

// ---------------------------------------------------------------------------------------------
// Careers and enquiries
// ---------------------------------------------------------------------------------------------

public class JobPosting
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(220)]
    public string Slug { get; set; } = string.Empty;

    [MaxLength(8000)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(150)]
    public string Location { get; set; } = string.Empty;

    [MaxLength(60)]
    public string JobType { get; set; } = string.Empty;

    [MaxLength(4000)]
    public string Requirements { get; set; } = string.Empty;

    public decimal? SalaryMin { get; set; }
    public decimal? SalaryMax { get; set; }

    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ClosingDate { get; set; }

    public ICollection<JobApplication> Applications { get; set; } = [];
    public ICollection<SavedJob> SavedBy { get; set; } = [];
}

public class JobApplication
{
    public int Id { get; set; }
    public int JobPostingId { get; set; }
    public JobPosting? JobPosting { get; set; }

    /// <summary>Null for guest applications that were not signed in.</summary>
    public string? UserId { get; set; }
    public AppUser? User { get; set; }

    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(40)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(4000)]
    public string CoverLetter { get; set; } = string.Empty;

    [MaxLength(500)]
    public string ResumeUrl { get; set; } = string.Empty;

    public ApplicationStatus Status { get; set; } = ApplicationStatus.Submitted;
    public DateTime AppliedAt { get; set; } = DateTime.UtcNow;
}

public class ContactMessage
{
    public int Id { get; set; }

    /// <summary>Null when an anonymous visitor sent the enquiry.</summary>
    public string? UserId { get; set; }
    public AppUser? User { get; set; }

    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(40)]
    public string Phone { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Subject { get; set; } = string.Empty;

    [Required, MaxLength(4000)]
    public string Message { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsRead { get; set; }
}

public class TalentApplication
{
    public int Id { get; set; }

    /// <summary>Null when an anonymous visitor applied.</summary>
    public string? UserId { get; set; }
    public AppUser? User { get; set; }

    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(40)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Portfolio { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string Skills { get; set; } = string.Empty;

    [MaxLength(4000)]
    public string Experience { get; set; } = string.Empty;

    [MaxLength(500)]
    public string ResumeUrl { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsReviewed { get; set; }
    public string? ReviewNotes { get; set; }
}

// ---------------------------------------------------------------------------------------------
// Commerce
// ---------------------------------------------------------------------------------------------

/// <summary>A shipping address saved against a user account.</summary>
public class Address
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public AppUser? User { get; set; }

    [MaxLength(60)]
    public string Label { get; set; } = string.Empty;

    [Required, MaxLength(120)]
    public string RecipientName { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Line1 { get; set; } = string.Empty;

    [MaxLength(200)]
    public string Line2 { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string City { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string PostalCode { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Country { get; set; } = string.Empty;

    public bool IsDefault { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class CartItem
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public AppUser? User { get; set; }

    public int ProductId { get; set; }
    public Product? Product { get; set; }

    /// <summary>Null when the product has no variants and the base price applies.</summary>
    public int? ProductVariantId { get; set; }
    public ProductVariant? ProductVariant { get; set; }

    [Range(1, 100)]
    public int Quantity { get; set; } = 1;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class Order
{
    public int Id { get; set; }

    /// <summary>Human readable identifier shown to the customer, for example ADZ-2026-000123.</summary>
    [Required, MaxLength(32)]
    public string OrderNumber { get; set; } = string.Empty;

    public string UserId { get; set; } = string.Empty;
    public AppUser? User { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.Pending;

    public decimal Subtotal { get; set; }
    public decimal DiscountTotal { get; set; }
    public decimal ShippingTotal { get; set; }
    public decimal GrandTotal { get; set; }

    [MaxLength(3)]
    public string Currency { get; set; } = "USD";

    [MaxLength(120)]
    public string ShippingName { get; set; } = string.Empty;

    [MaxLength(200)]
    public string ShippingLine1 { get; set; } = string.Empty;

    [MaxLength(200)]
    public string ShippingLine2 { get; set; } = string.Empty;

    [MaxLength(100)]
    public string ShippingCity { get; set; } = string.Empty;

    [MaxLength(20)]
    public string ShippingPostalCode { get; set; } = string.Empty;

    [MaxLength(100)]
    public string ShippingCountry { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string Notes { get; set; } = string.Empty;

    [MaxLength(60)]
    public string? PaymentReference { get; set; }

    public DateTime PlacedAt { get; set; } = DateTime.UtcNow;

    public ICollection<OrderItem> Items { get; set; } = [];
}

public class OrderItem
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public Order? Order { get; set; }

    public int ProductId { get; set; }
    public Product? Product { get; set; }

    public int? ProductVariantId { get; set; }
    public ProductVariant? ProductVariant { get; set; }

    // Denormalised snapshots so order history survives catalog edits and deletions.
    [MaxLength(200)]
    public string ProductName { get; set; } = string.Empty;

    [MaxLength(120)]
    public string VariantName { get; set; } = string.Empty;

    [MaxLength(60)]
    public string Sku { get; set; } = string.Empty;

    public decimal UnitPrice { get; set; }

    [Range(1, 100)]
    public int Quantity { get; set; } = 1;

    [NotMapped]
    public decimal LineTotal => UnitPrice * Quantity;
}
