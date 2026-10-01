using ApparelDotz.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace ApparelDotz.Api.Services;

/// <summary>Verifies the API can actually reach SQL Server, so the probe is not a vacuous pass.</summary>
public sealed class DatabaseHealthCheck(IServiceScopeFactory scopeFactory) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            using var scope = scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            var reachable = await db.Database.CanConnectAsync(cancellationToken);

            // A reachable socket is not enough: confirm pending migrations have been applied.
            var pending = (await db.Database.GetPendingMigrationsAsync(cancellationToken)).ToList();

            if (pending.Count > 0)
                return HealthCheckResult.Unhealthy(
                    $"{pending.Count} migration(s) are pending. Run 'dotnet ef database update'.");

            return reachable
                ? HealthCheckResult.Healthy("Database reachable and schema up to date.")
                : HealthCheckResult.Unhealthy("Database reported unreachable.");
        }
        catch (Exception ex)
        {
            return HealthCheckResult.Unhealthy("Database check failed.", ex);
        }
    }
}
