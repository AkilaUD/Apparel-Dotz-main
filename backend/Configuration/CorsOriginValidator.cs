using Microsoft.Extensions.Options;

namespace ApparelDotz.Api.Configuration;

/// <summary>
/// Validates the browser origin allow-list. Outside Production the shipped localhost defaults are
/// acceptable; in Production the list must be explicit and every entry must be an absolute https URI.
/// </summary>
public sealed class CorsOriginValidator : IValidateOptions<CommerceOptions>
{
    private readonly IHostEnvironment _environment;
    private readonly IConfiguration _configuration;

    public CorsOriginValidator(IHostEnvironment environment, IConfiguration configuration)
    {
        _environment = environment;
        _configuration = configuration;
    }

    public ValidateOptionsResult Validate(string? name, CommerceOptions options)
    {
        if (!_environment.IsProduction())
            return ValidateOptionsResult.Success;

        var origins = _configuration.GetSection("Cors:Origins").Get<string[]>() ?? [];
        var failures = new List<string>();

        if (origins.Length == 0)
        {
            failures.Add(
                "Cors:Origins must list at least one allowed browser origin in Production. " +
                "Set it via Cors__Origins__0, Cors__Origins__1, ... in the environment.");
            return ValidateOptionsResult.Fail(failures);
        }

        foreach (var origin in origins)
        {
            if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri))
            {
                failures.Add($"Cors:Origins contains an invalid absolute URI: '{origin}'.");
                continue;
            }

            if (!string.Equals(uri.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase))
                failures.Add($"Cors:Origins entry '{origin}' must use https in Production.");
        }

        return failures.Count == 0
            ? ValidateOptionsResult.Success
            : ValidateOptionsResult.Fail(failures);
    }
}
