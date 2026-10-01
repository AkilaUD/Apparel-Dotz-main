using System.ComponentModel.DataAnnotations;

namespace ApparelDotz.Api.Configuration;

/// <summary>
/// Strongly typed JWT configuration. The signing key is never committed: it is supplied through
/// user-secrets in development or the <c>Jwt__Key</c> environment variable in production.
/// </summary>
public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    /// <summary>Symmetric signing key. Must decode to at least 32 bytes of key material.</summary>
    [Required(AllowEmptyStrings = false, ErrorMessage = "Jwt:Key is required. Supply it via user-secrets or the Jwt__Key environment variable.")]
    public string Key { get; set; } = string.Empty;

    [Required(AllowEmptyStrings = false, ErrorMessage = "Jwt:Issuer is required.")]
    public string Issuer { get; set; } = string.Empty;

    [Required(AllowEmptyStrings = false, ErrorMessage = "Jwt:Audience is required.")]
    public string Audience { get; set; } = string.Empty;

    [Range(1, 1440, ErrorMessage = "Jwt:AccessTokenMinutes must be between 1 and 1440.")]
    public int AccessTokenMinutes { get; set; } = 30;

    [Range(1, 365, ErrorMessage = "Jwt:RefreshTokenDays must be between 1 and 365.")]
    public int RefreshTokenDays { get; set; } = 7;

    public TimeSpan AccessTokenLifetime => TimeSpan.FromMinutes(AccessTokenMinutes);

    public TimeSpan RefreshTokenLifetime => TimeSpan.FromDays(RefreshTokenDays);
}
