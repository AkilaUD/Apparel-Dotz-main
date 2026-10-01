using ApparelDotz.Api.Data;
using ApparelDotz.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ApparelDotz.Api.Services;

/// <summary>
/// Applies pending EF Core migrations and, outside Production, seeds demo catalog data plus the
/// bootstrap administrator. Demo data is never written to a production database.
/// </summary>
public static class DatabaseSeeder
{
    private static readonly string[] Roles = [nameof(AppUserRole.Admin), nameof(AppUserRole.User)];

    /// <summary>Brings the schema up to date. Safe to call in every environment.</summary>
    public static async Task MigrateAsync(IServiceProvider services, CancellationToken cancellationToken = default)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.MigrateAsync(cancellationToken);
    }

    /// <summary>
    /// Seeds roles, the bootstrap administrator, and demo catalog rows.
    /// Must only be invoked when the environment is not Production.
    /// </summary>
    public static async Task SeedDemoDataAsync(
        IServiceProvider services,
        IConfiguration configuration,
        ILoggerFactory loggerFactory,
        CancellationToken cancellationToken = default)
    {
        using var scope = services.CreateScope();
        var provider = scope.ServiceProvider;

        var db = provider.GetRequiredService<AppDbContext>();
        var roles = provider.GetRequiredService<RoleManager<IdentityRole>>();
        var users = provider.GetRequiredService<UserManager<AppUser>>();
        var slugs = provider.GetRequiredService<SlugService>();

        foreach (var role in Roles)
        {
            if (!await roles.RoleExistsAsync(role))
                await roles.CreateAsync(new IdentityRole(role));
        }

        await SeedCatalogAsync(db, slugs, cancellationToken);
        await SeedAdminAsync(users, configuration, loggerFactory.CreateLogger(typeof(DatabaseSeeder)), cancellationToken);
    }

    private static async Task SeedCatalogAsync(AppDbContext db, SlugService slugs, CancellationToken cancellationToken)
    {
        if (await db.Collections.IgnoreQueryFilters().AnyAsync(cancellationToken))
            return;

        // Slugs are required and uniquely indexed, so they must be generated rather than defaulted.
        var summer = new Collection
        {
            Name = "Summer Collection",
            Slug = await slugs.ForCollectionAsync("Summer Collection", cancellationToken),
            Description = "Fresh summer styles",
            ImageUrl = "/images/collections/summer.jpg",
            DisplayOrder = 1,
            IsActive = true
        };
        var winter = new Collection
        {
            Name = "Winter Collection",
            Slug = await slugs.ForCollectionAsync("Winter Collection", cancellationToken),
            Description = "Cozy winter wear",
            ImageUrl = "/images/collections/winter.jpg",
            DisplayOrder = 2,
            IsActive = true
        };

        db.Collections.AddRange(summer, winter);

        var seeds = new (string Name, string Description, decimal Price, decimal? CompareAt, string Category, string Image, Collection Collection)[]
        {
            ("Classic T-Shirt", "Comfortable cotton t-shirt", 29.99m, 39.99m, "Tops", "/images/products/tshirt.jpg", summer),
            ("Denim Jeans", "Stylish denim jeans", 79.99m, null, "Bottoms", "/images/products/jeans.jpg", summer),
            ("Winter Jacket", "Warm winter jacket", 149.99m, 189.99m, "Outerwear", "/images/products/jacket.jpg", winter)
        };

        foreach (var seed in seeds)
        {
            db.Products.Add(new Product
            {
                Name = seed.Name,
                Slug = await slugs.ForProductAsync(seed.Name, cancellationToken),
                Description = seed.Description,
                Price = seed.Price,
                CompareAtPrice = seed.CompareAt,
                ImageUrl = seed.Image,
                Category = seed.Category,
                Collection = seed.Collection,
                IsActive = true,
                IsFeatured = seed.Name == "Winter Jacket"
            });
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private static async Task SeedAdminAsync(
        UserManager<AppUser> users,
        IConfiguration configuration,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        var email = configuration["Admin:Email"]?.Trim();
        var password = configuration["Admin:Password"];

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            return;

        var admin = await users.FindByEmailAsync(email);
        if (admin is not null)
        {
            // Deliberately do not reset an existing administrator's password on every boot: that
            // would silently undo a real password change. Say so instead, so a developer who just
            // changed Admin:Password understands why the new value had no effect.
            logger.LogWarning(
                "Bootstrap administrator {Email} already exists; Admin:Password was not applied. " +
                "Use the change-password endpoint to rotate it.",
                email);

            return;
        }

        var candidate = new AppUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            DisplayName = "Administrator"
        };

        var result = await users.CreateAsync(candidate, password);
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Failed to seed bootstrap administrator: {errors}");
        }

        await users.AddToRoleAsync(candidate, nameof(AppUserRole.Admin));
    }
}
