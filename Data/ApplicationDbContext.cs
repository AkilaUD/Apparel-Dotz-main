using Microsoft.EntityFrameworkCore;
using Apperaldotz.Models;

namespace Apperaldotz.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products { get; set; }
    public DbSet<Collection> Collections { get; set; }
    public DbSet<ContactMessage> ContactMessages { get; set; }
    public DbSet<JobPosting> JobPostings { get; set; }
    public DbSet<TalentApplication> TalentApplications { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure Product entity
        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Price).HasColumnType("decimal(18,2)");
            entity.HasOne(e => e.Collection)
                .WithMany(c => c.Products)
                .HasForeignKey(e => e.CollectionId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure Collection entity
        modelBuilder.Entity<Collection>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
        });

        // Configure ContactMessage entity
        modelBuilder.Entity<ContactMessage>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
        });

        // Configure JobPosting entity
        modelBuilder.Entity<JobPosting>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
        });

        // Configure TalentApplication entity
        modelBuilder.Entity<TalentApplication>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
        });

        // Seed initial data
        modelBuilder.Entity<Collection>().HasData(
            new Collection { Id = 1, Name = "Summer Collection", Description = "Fresh summer styles", ImageUrl = "/images/collections/summer.jpg", IsActive = true },
            new Collection { Id = 2, Name = "Winter Collection", Description = "Cozy winter wear", ImageUrl = "/images/collections/winter.jpg", IsActive = true }
        );

        modelBuilder.Entity<Product>().HasData(
            new Product { Id = 1, Name = "Classic T-Shirt", Description = "Comfortable cotton t-shirt", Price = 29.99m, ImageUrl = "/images/products/tshirt.jpg", Category = "Tops", CollectionId = 1, IsActive = true },
            new Product { Id = 2, Name = "Denim Jeans", Description = "Stylish denim jeans", Price = 79.99m, ImageUrl = "/images/products/jeans.jpg", Category = "Bottoms", CollectionId = 1, IsActive = true },
            new Product { Id = 3, Name = "Winter Jacket", Description = "Warm winter jacket", Price = 149.99m, ImageUrl = "/images/products/jacket.jpg", Category = "Outerwear", CollectionId = 2, IsActive = true }
        );
    }
}
