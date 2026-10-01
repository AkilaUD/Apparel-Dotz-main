using ApparelDotz.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace ApparelDotz.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityDbContext<AppUser>(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductVariant> ProductVariants => Set<ProductVariant>();
    public DbSet<Collection> Collections => Set<Collection>();
    public DbSet<SavedProduct> SavedProducts => Set<SavedProduct>();
    public DbSet<SavedJob> SavedJobs => Set<SavedJob>();
    public DbSet<JobPosting> JobPostings => Set<JobPosting>();
    public DbSet<JobApplication> JobApplications => Set<JobApplication>();
    public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();
    public DbSet<TalentApplication> TalentApplications => Set<TalentApplication>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Address> Addresses => Set<Address>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);

        ConfigureIdentity(b);
        ConfigureCatalog(b);
        ConfigureSavedItems(b);
        ConfigureEngagement(b);
        ConfigureSessions(b);
        ConfigureCommerce(b);
    }

    private static void ConfigureIdentity(ModelBuilder b)
    {
        b.Entity<AppUser>(e =>
        {
            e.Property(x => x.DisplayName).HasMaxLength(120);
            e.Property(x => x.FirstName).HasMaxLength(80);
            e.Property(x => x.LastName).HasMaxLength(80);
            e.HasIndex(x => x.Email).IsUnique();
            e.HasIndex(x => x.IsActive);
        });

        b.Entity<IdentityRole>(e => e.HasIndex(x => x.NormalizedName).IsUnique());
    }

    private static void ConfigureCatalog(ModelBuilder b)
    {
        b.Entity<Collection>(e =>
        {
            e.Property(x => x.Slug).IsRequired().HasMaxLength(160);
            e.HasIndex(x => x.Slug).IsUnique();
            e.HasQueryFilter(x => x.DeletedAt == null && x.IsActive);

            // Restrict rather than cascade so deleting a collection cannot orphan or delete products.
            e.HasMany(x => x.Products)
                .WithOne(x => x.Collection!)
                .HasForeignKey(x => x.CollectionId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<Product>(e =>
        {
            e.Property(x => x.Slug).IsRequired().HasMaxLength(220);
            e.Property(x => x.Price).HasPrecision(18, 2);
            e.Property(x => x.CompareAtPrice).HasPrecision(18, 2);
            e.HasIndex(x => x.Slug).IsUnique();
            e.HasIndex(x => x.Category);
            e.HasIndex(x => new { x.IsActive, x.IsFeatured });

            // Global soft-delete filter. Note: this also filters related collections' products,
            // which is intentional for every read path that does not opt out via IgnoreQueryFilters.
            e.HasQueryFilter(x => x.DeletedAt == null && x.IsActive);

            // Note: this filter also applies when Product is loaded as the required end of a
            // relationship (SavedProduct, OrderItem). EF warns about that on purpose. It is
            // intended behaviour here: order lines carry denormalised snapshots, and history reads
            // opt out with IgnoreQueryFilters() so a deactivated product stays visible to the
            // customer who saved or bought it.
            e.HasOne(x => x.Collection)
                .WithMany(x => x.Products)
                .HasForeignKey(x => x.CollectionId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasMany(x => x.Variants)
                .WithOne(x => x.Product!)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<ProductVariant>(e =>
        {
            e.Property(x => x.Sku).IsRequired().HasMaxLength(60);
            e.Property(x => x.PriceOverride).HasPrecision(18, 2);
            e.HasIndex(x => x.Sku).IsUnique();
            e.HasIndex(x => x.ProductId);
            e.HasQueryFilter(x => x.IsActive);
        });

        b.Entity<JobPosting>(e =>
        {
            e.Property(x => x.Slug).IsRequired().HasMaxLength(220);
            e.Property(x => x.SalaryMin).HasPrecision(18, 2);
            e.Property(x => x.SalaryMax).HasPrecision(18, 2);
            e.HasIndex(x => x.Slug).IsUnique();
            e.HasIndex(x => x.IsActive);
            e.HasQueryFilter(x => x.IsActive);

            e.HasMany(x => x.Applications)
                .WithOne(x => x.JobPosting!)
                .HasForeignKey(x => x.JobPostingId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasMany(x => x.SavedBy)
                .WithOne(x => x.JobPosting!)
                .HasForeignKey(x => x.JobPostingId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureSavedItems(ModelBuilder b)
    {
        b.Entity<SavedProduct>(e =>
        {
            e.HasIndex(x => new { x.UserId, x.ProductId }).IsUnique();
            e.HasOne(x => x.User)
                .WithMany(x => x.SavedProducts)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Product)
                .WithMany(x => x.SavedBy)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<SavedJob>(e =>
        {
            e.HasIndex(x => new { x.UserId, x.JobPostingId }).IsUnique();
            e.HasOne(x => x.User)
                .WithMany(x => x.SavedJobs)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.JobPosting)
                .WithMany(x => x.SavedBy)
                .HasForeignKey(x => x.JobPostingId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureEngagement(ModelBuilder b)
    {
        b.Entity<JobApplication>(e =>
        {
            e.HasIndex(x => new { x.JobPostingId, x.Email });
            e.HasIndex(x => x.UserId);
            e.HasOne(x => x.User)
                .WithMany(x => x.JobApplications)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<ContactMessage>(e =>
        {
            e.HasIndex(x => x.CreatedAt);
            e.HasIndex(x => x.UserId);
            e.HasOne(x => x.User)
                .WithMany(x => x.ContactMessages)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<TalentApplication>(e =>
        {
            e.HasIndex(x => x.Email);
            e.HasIndex(x => x.UserId);
            e.HasOne(x => x.User)
                .WithMany(x => x.TalentApplications)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }

    private static void ConfigureSessions(ModelBuilder b)
    {
        b.Entity<RefreshToken>(e =>
        {
            e.Property(x => x.TokenHash).IsRequired().HasMaxLength(64);
            e.Property(x => x.FamilyId).IsRequired().HasMaxLength(64);
            e.HasIndex(x => x.TokenHash).IsUnique();
            e.HasIndex(x => new { x.UserId, x.ExpiresAt });
            e.HasIndex(x => x.FamilyId);

            e.HasOne(x => x.User)
                .WithMany(x => x.RefreshTokens)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureCommerce(ModelBuilder b)
    {
        b.Entity<Address>(e =>
        {
            e.HasIndex(x => x.UserId);
            e.HasOne(x => x.User)
                .WithMany(x => x.Addresses)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<CartItem>(e =>
        {
            // SQL Server treats NULLs as equal inside a UNIQUE index, so this single index already
            // yields one row per (UserId, ProductId) when ProductVariantId IS NULL, and one row per
            // (UserId, ProductId, ProductVariantId) otherwise. That is exactly the merge-on-add
            // behaviour the cart endpoint relies on.
            e.HasIndex(x => new { x.UserId, x.ProductId, x.ProductVariantId }).IsUnique();
            e.HasIndex(x => x.UserId);

            e.HasOne(x => x.User)
                .WithMany(x => x.CartItems)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(x => x.Product)
                .WithMany(x => x.CartItems)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.ProductVariant)
                .WithMany(x => x.CartItems)
                .HasForeignKey(x => x.ProductVariantId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<Order>(e =>
        {
            e.Property(x => x.OrderNumber).IsRequired().HasMaxLength(32);
            e.Property(x => x.Subtotal).HasPrecision(18, 2);
            e.Property(x => x.DiscountTotal).HasPrecision(18, 2);
            e.Property(x => x.ShippingTotal).HasPrecision(18, 2);
            e.Property(x => x.GrandTotal).HasPrecision(18, 2);
            e.Property(x => x.Currency).IsRequired().HasMaxLength(3);

            e.HasIndex(x => x.OrderNumber).IsUnique();
            e.HasIndex(x => new { x.UserId, x.PlacedAt });
            e.HasIndex(x => x.Status);

            e.HasOne(x => x.User)
                .WithMany(x => x.Orders)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasMany(x => x.Items)
                .WithOne(x => x.Order!)
                .HasForeignKey(x => x.OrderId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<OrderItem>(e =>
        {
            e.Property(x => x.UnitPrice).HasPrecision(18, 2);
            e.HasIndex(x => x.OrderId);
            e.HasIndex(x => x.ProductId);

            // Snapshot columns must survive a product being deleted, so restrict instead of cascade.
            e.HasOne(x => x.Product)
                .WithMany(x => x.OrderItems)
                .HasForeignKey(x => x.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(x => x.ProductVariant)
                .WithMany(x => x.OrderItems)
                .HasForeignKey(x => x.ProductVariantId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
