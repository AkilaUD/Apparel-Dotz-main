using Microsoft.Extensions.Options;

namespace ApparelDotz.Api.Configuration;

/// <summary>
/// The bootstrap administrator is seeded outside Production only, so its credentials are required
/// during development but irrelevant in production where the seeder never runs.
/// </summary>
public sealed class AdminSeedValidator : IValidateOptions<AdminSeedOptions>
{
    private readonly IHostEnvironment _environment;

    public AdminSeedValidator(IHostEnvironment environment) => _environment = environment;

    public ValidateOptionsResult Validate(string? name, AdminSeedOptions options)
    {
        if (_environment.IsProduction())
            return ValidateOptionsResult.Success;

        var failures = new List<string>();

        if (string.IsNullOrWhiteSpace(options.Email))
            failures.Add("Admin:Email must be set outside Production so a bootstrap administrator can be seeded.");

        if (string.IsNullOrWhiteSpace(options.Password))
            failures.Add("Admin:Password must be set outside Production so a bootstrap administrator can be seeded.");

        return failures.Count == 0
            ? ValidateOptionsResult.Success
            : ValidateOptionsResult.Fail(failures);
    }
}
