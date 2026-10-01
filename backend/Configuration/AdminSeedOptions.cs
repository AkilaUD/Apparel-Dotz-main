using System.ComponentModel.DataAnnotations;

namespace ApparelDotz.Api.Configuration;

/// <summary>
/// Bootstrap administrator used to seed the first Admin account.
/// The password is a secret and is only ever read from user-secrets or the environment.
/// </summary>
public sealed class AdminSeedOptions
{
    public const string SectionName = "Admin";

    [Required(AllowEmptyStrings = false, ErrorMessage = "Admin:Email is required to seed the bootstrap administrator.")]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required(AllowEmptyStrings = false, ErrorMessage = "Admin:Password is required to seed the bootstrap administrator.")]
    [MinLength(8, ErrorMessage = "Admin:Password must be at least 8 characters.")]
    public string Password { get; set; } = string.Empty;
}
