using Microsoft.EntityFrameworkCore;
using Apperaldotz.Data;

namespace Apperaldotz.Services;

public class DatabaseInitializationService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<DatabaseInitializationService> _logger;

    public DatabaseInitializationService(
        IServiceProvider serviceProvider,
        ILogger<DatabaseInitializationService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    public async Task InitializeDatabaseAsync()
    {
        try
        {
            using var scope = _serviceProvider.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            _logger.LogInformation("Starting database initialization...");

            // Check if database exists and create if it doesn't
            var created = await context.Database.EnsureCreatedAsync();
            
            if (created)
            {
                _logger.LogInformation("Database created successfully.");
            }
            else
            {
                _logger.LogInformation("Database already exists.");
                
                // Apply pending migrations
                var pendingMigrations = await context.Database.GetPendingMigrationsAsync();
                if (pendingMigrations.Any())
                {
                    _logger.LogInformation($"Applying {pendingMigrations.Count()} pending migration(s)...");
                    await context.Database.MigrateAsync();
                    _logger.LogInformation("Migrations applied successfully.");
                }
            }

            // Verify connection
            var canConnect = await context.Database.CanConnectAsync();
            if (canConnect)
            {
                _logger.LogInformation("Database connection verified successfully.");
                
                // Log statistics
                var stats = await GetDatabaseStatisticsAsync(context);
                _logger.LogInformation($"Database Statistics: {stats}");
            }
            else
            {
                _logger.LogError("Failed to connect to database.");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while initializing the database.");
            throw;
        }
    }

    private async Task<string> GetDatabaseStatisticsAsync(ApplicationDbContext context)
    {
        var collectionCount = await context.Collections.CountAsync();
        var productCount = await context.Products.CountAsync();
        var messageCount = await context.ContactMessages.CountAsync();
        var jobCount = await context.JobPostings.CountAsync();
        var talentCount = await context.TalentApplications.CountAsync();

        return $"Collections: {collectionCount}, Products: {productCount}, " +
               $"Messages: {messageCount}, Jobs: {jobCount}, Applications: {talentCount}";
    }
}

public static class DatabaseInitializationExtensions
{
    public static async Task InitializeDatabaseAsync(this IServiceProvider services)
    {
        var initializer = services.GetRequiredService<DatabaseInitializationService>();
        await initializer.InitializeDatabaseAsync();
    }
}
