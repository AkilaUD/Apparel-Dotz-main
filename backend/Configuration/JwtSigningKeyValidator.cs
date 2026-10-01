using System.Text;
using Microsoft.Extensions.Options;

namespace ApparelDotz.Api.Configuration;

/// <summary>
/// Rejects JWT signing keys that are too weak to be safe. Data annotations cannot express the
/// byte-length requirement, so it is enforced here as an extra options validator.
/// </summary>
public sealed class JwtSigningKeyValidator : IValidateOptions<JwtOptions>
{
    /// <summary>HS256 requires a key of at least 256 bits. We demand headroom above that.</summary>
    public const int MinimumKeyBytes = 32;

    public ValidateOptionsResult Validate(string? name, JwtOptions options)
    {
        var failures = new List<string>();

        if (string.IsNullOrWhiteSpace(options.Key))
        {
            failures.Add("Jwt:Key is missing. It must never be committed to source control.");
        }
        else
        {
            var bytes = Encoding.UTF8.GetByteCount(options.Key);
            if (bytes < MinimumKeyBytes)
                failures.Add($"Jwt:Key must be at least {MinimumKeyBytes} bytes; found {bytes}.");
        }

        return failures.Count == 0
            ? ValidateOptionsResult.Success
            : ValidateOptionsResult.Fail(failures);
    }
}
