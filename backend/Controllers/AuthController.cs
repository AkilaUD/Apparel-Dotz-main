using System.Net;
using ApparelDotz.Api.Models;
using ApparelDotz.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace ApparelDotz.Api.Controllers;

[Route("api/auth")]
public sealed class AuthController(
    UserManager<AppUser> users,
    SignInManager<AppUser> signIn,
    TokenService tokens,
    ILogger<AuthController> logger) : ApiControllerBase
{
    /// <summary>Creates a self-service account and signs the user in with the User role.</summary>
    [HttpPost("register")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Register(RegisterDto dto, CancellationToken cancellationToken)
    {
        var email = dto.Email.Trim().ToLowerInvariant();

        if (await users.FindByEmailAsync(email) is not null)
            return Problem(
                detail: "An account with this email already exists.",
                statusCode: StatusCodes.Status409Conflict,
                title: "Email already registered");

        var user = new AppUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = false,
            DisplayName = dto.DisplayName?.Trim(),
            FirstName = dto.FirstName?.Trim(),
            LastName = dto.LastName?.Trim()
        };

        var created = await users.CreateAsync(user, dto.Password);
        if (!created.Succeeded)
            return IdentityFailure(created, "Registration failed.");

        var roleResult = await users.AddToRoleAsync(user, AppUserRole.User);
        if (!roleResult.Succeeded)
        {
            // Never leave a half-provisioned account behind: a user without the User role cannot
            // authorise any protected endpoint.
            await users.DeleteAsync(user);
            return IdentityFailure(roleResult, "Registration failed.");
        }

        // A fresh account is not locked out, so clear the counter to keep the audit trail honest.
        await users.ResetAccessFailedCountAsync(user);

        logger.LogInformation("Registered new account {UserId}", user.Id);

        return Ok(await tokens.CreateAsync(user, ClientIp, familyId: null, cancellationToken));
    }

    /// <summary>Authenticates with email and password, honouring Identity lockout policy.</summary>
    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status423Locked)]
    public async Task<IActionResult> Login(LoginDto dto, CancellationToken cancellationToken)
    {
        var email = dto.Email.Trim().ToLowerInvariant();

        var user = await users.FindByEmailAsync(email);
        if (user is null)
        {
            // Same response shape as a wrong password so the endpoint cannot enumerate accounts.
            return InvalidCredentials();
        }

        var result = await signIn.CheckPasswordSignInAsync(user, dto.Password, lockoutOnFailure: true);

        if (result.IsLockedOut)
        {
            logger.LogWarning("Lockout triggered for {UserId}", user.Id);

            return Problem(
                detail: "This account is temporarily locked after too many failed attempts. Try again later.",
                statusCode: StatusCodes.Status423Locked,
                title: "Account locked");
        }

        if (!result.Succeeded)
            return InvalidCredentials();

        if (!user.IsActive)
            return Problem(
                detail: "This account has been disabled.",
                statusCode: StatusCodes.Status403Forbidden,
                title: "Account disabled");

        await users.ResetAccessFailedCountAsync(user);
        await users.SetLockoutEndDateAsync(user, null);
        await users.UpdateSecurityStampAsync(user);

        return Ok(await tokens.CreateAsync(user, ClientIp, familyId: null, cancellationToken));
    }

    /// <summary>
    /// Exchanges a refresh token for a new pair. The presented token is rotated, and replaying an
    /// already-used token revokes the whole token family.
    /// </summary>
    [HttpPost("refresh")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Refresh(RefreshDto dto, CancellationToken cancellationToken)
    {
        var response = await tokens.RefreshAsync(dto.RefreshToken, ClientIp, cancellationToken);

        if (response is null)
            return Problem(
                detail: "The refresh token is invalid, expired or has been revoked.",
                statusCode: StatusCodes.Status401Unauthorized,
                title: "Refresh rejected");

        return Ok(response);
    }

    /// <summary>
    /// Revokes the supplied refresh token. Always returns 204 so the endpoint cannot be used to probe
    /// whether a token exists.
    /// </summary>
    [HttpPost("logout")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Logout(LogoutDto? dto, CancellationToken cancellationToken)
    {
        await tokens.RevokeAsync(dto?.RefreshToken);
        return NoContent();
    }

    /// <summary>Returns the profile of the currently authenticated user.</summary>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(CurrentUserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Me()
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var user = await users.FindByIdAsync(userId);
        if (user is null)
            return Unauthorized();

        return Ok(new CurrentUserDto(
            user.Id,
            user.Email ?? string.Empty,
            user.DisplayName,
            user.FirstName,
            user.LastName,
            user.PhoneNumber,
            user.EmailConfirmed,
            user.CreatedAt,
            (await users.GetRolesAsync(user)).OrderBy(r => r, StringComparer.Ordinal).ToArray()));
    }

    /// <summary>Updates the caller's own editable profile fields.</summary>
    [HttpPut("me")]
    [Authorize]
    [ProducesResponseType(typeof(CurrentUserDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdateProfile(UpdateProfileDto dto, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var user = await users.FindByIdAsync(userId);
        if (user is null)
            return Unauthorized();

        user.DisplayName = BlankToNull(dto.DisplayName);
        user.FirstName = BlankToNull(dto.FirstName);
        user.LastName = BlankToNull(dto.LastName);
        user.PhoneNumber = BlankToNull(dto.PhoneNumber);

        var result = await users.UpdateAsync(user);
        if (!result.Succeeded)
            return IdentityFailure(result, "Profile update failed.");

        return Ok(new CurrentUserDto(
            user.Id,
            user.Email ?? string.Empty,
            user.DisplayName,
            user.FirstName,
            user.LastName,
            user.PhoneNumber,
            user.EmailConfirmed,
            user.CreatedAt,
            (await users.GetRolesAsync(user)).OrderBy(r => r, StringComparer.Ordinal).ToArray()));
    }

    /// <summary>
    /// Changes the caller's password. Every other session is revoked, because the security stamp
    /// change that accompanies a password reset must invalidate outstanding refresh tokens.
    /// </summary>
    [HttpPost("change-password")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> ChangePassword(ChangePasswordDto dto, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var user = await users.FindByIdAsync(userId);
        if (user is null)
            return Unauthorized();

        var result = await users.ChangePasswordAsync(user, dto.CurrentPassword, dto.NewPassword);
        if (!result.Succeeded)
            return IdentityFailure(result, "Password change failed.");

        await tokens.RevokeAllForUserAsync(userId);

        return NoContent();
    }

    private IActionResult InvalidCredentials() =>
        Problem(
            detail: "Invalid email or password.",
            statusCode: (int)HttpStatusCode.Unauthorized,
            title: "Authentication failed");

    private IActionResult IdentityFailure(IdentityResult result, string title)
    {
        var errors = new Dictionary<string, string[]>(StringComparer.Ordinal);

        foreach (var error in result.Errors)
        {
            var key = string.IsNullOrEmpty(error.Code) ? "identity" : error.Code;
            errors[key] = [.. errors.GetValueOrDefault(key) ?? [], error.Description];
        }

        // Password-strength codes are the caller's fault; a duplicate email is a conflict.
        var status = result.Errors.Any(e => e.Code is "DuplicateEmail" or "DuplicateUserName")
            ? StatusCodes.Status409Conflict
            : StatusCodes.Status400BadRequest;

        return new ObjectResult(new ValidationProblemDetails(errors) { Status = status, Title = title })
        {
            StatusCode = status
        };
    }

    private string? ClientIp => HttpContext.Connection.RemoteIpAddress?.ToString();

    private static string? BlankToNull(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
