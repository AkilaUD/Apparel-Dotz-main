using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using ApparelDotz.Api.Configuration;
using ApparelDotz.Api.Data;
using ApparelDotz.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace ApparelDotz.Api.Services;

/// <summary>
/// Issues and rotates JWTs.
///
/// Refresh tokens are opaque random strings. Only their SHA-256 hash is persisted, so a dump of the
/// database does not hand an attacker usable sessions. Every refresh rotates the token and records
/// the replacement; presenting an already-rotated token is treated as theft and revokes the entire
/// token family, forcing a fresh login.
/// </summary>
public sealed class TokenService(
    IOptions<JwtOptions> jwtOptions,
    UserManager<AppUser> users,
    AppDbContext db)
{
    private const int RefreshTokenBytes = 64;
    private const string ReuseDetected = "ReuseDetected";
    private const string Rotated = "Rotated";
    private const string UserLogout = "UserLogout";
    private const string PasswordChanged = "PasswordChanged";

    private readonly JwtOptions _jwt = jwtOptions.Value;

    /// <summary>Creates a brand new session, starting a fresh token family.</summary>
    public async Task<AuthResponse> CreateAsync(
        AppUser user,
        string? ipAddress = null,
        string? familyId = null,
        CancellationToken cancellationToken = default)
    {
        var refreshToken = GenerateOpaqueToken();
        var hash = HashToken(refreshToken);
        var now = DateTime.UtcNow;

        db.RefreshTokens.Add(new RefreshToken
        {
            TokenHash = hash,
            UserId = user.Id,
            FamilyId = familyId ?? Guid.NewGuid().ToString("N"),
            CreatedAt = now,
            ExpiresAt = now.Add(_jwt.RefreshTokenLifetime),
            CreatedByIp = Truncate(ipAddress, 45)
        });

        user.LastLoginAt = now;
        await db.SaveChangesAsync(cancellationToken);

        return await BuildResponseAsync(user, refreshToken);
    }

    /// <summary>
    /// Exchanges a refresh token for a new pair, rotating the old one.
    /// Returns <c>null</c> when the token is unknown, expired, or has been revoked.
    /// </summary>
    public async Task<AuthResponse?> RefreshAsync(
        string presentedToken,
        string? ipAddress = null,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(presentedToken))
            return null;

        var hash = HashToken(presentedToken);
        var stored = await db.RefreshTokens
            .Include(x => x.User)
            .SingleOrDefaultAsync(x => x.TokenHash == hash, cancellationToken);

        if (stored is null)
            return null;

        // Already used or revoked: this is the classic refresh-token replay signal. Assume the
        // token leaked and kill every session descended from the same login.
        if (stored.RevokedAt is not null)
        {
            await RevokeFamilyAsync(stored.FamilyId, ReuseDetected, cancellationToken);
            return null;
        }

        if (stored.ExpiresAt <= DateTime.UtcNow)
            return null;

        // A locked-out or disabled account must not be able to keep refreshing.
        if (await users.IsLockedOutAsync(stored.User) || !stored.User.IsActive)
        {
            await RevokeFamilyAsync(stored.FamilyId, "AccountUnavailable", cancellationToken);
            return null;
        }

        var replacement = GenerateOpaqueToken();

        stored.RevokedAt = DateTime.UtcNow;
        stored.RevokedReason = Rotated;
        stored.ReplacedByTokenHash = HashToken(replacement);

        db.RefreshTokens.Add(new RefreshToken
        {
            TokenHash = stored.ReplacedByTokenHash,
            UserId = stored.UserId,
            FamilyId = stored.FamilyId,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = stored.ExpiresAt,
            CreatedByIp = Truncate(ipAddress, 45)
        });

        await db.SaveChangesAsync(cancellationToken);

        return await BuildResponseAsync(stored.User, replacement);
    }

    /// <summary>Revokes a single refresh token, for example on logout. Unknown tokens are ignored.</summary>
    public async Task RevokeAsync(
        string? presentedToken,
        string reason = UserLogout,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(presentedToken))
            return;

        var hash = HashToken(presentedToken);
        var stored = await db.RefreshTokens
            .SingleOrDefaultAsync(x => x.TokenHash == hash, cancellationToken);

        // Never reveal whether the token existed; logout is idempotent from the caller's view.
        if (stored is null || stored.RevokedAt is not null)
            return;

        stored.RevokedAt = DateTime.UtcNow;
        stored.RevokedReason = reason;
        await db.SaveChangesAsync(cancellationToken);
    }

    /// <summary>Revokes every session for a user, for example after a password change.</summary>
    public async Task RevokeAllForUserAsync(
        string userId,
        string reason = UserLogout,
        CancellationToken cancellationToken = default)
    {
        var active = await db.RefreshTokens
            .Where(x => x.UserId == userId && x.RevokedAt == null)
            .ToListAsync(cancellationToken);

        if (active.Count == 0)
            return;

        var now = DateTime.UtcNow;
        foreach (var token in active)
        {
            token.RevokedAt = now;
            token.RevokedReason = reason;
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private async Task RevokeFamilyAsync(string familyId, string reason, CancellationToken cancellationToken)
    {
        var family = await db.RefreshTokens
            .Where(x => x.FamilyId == familyId && x.RevokedAt == null)
            .ToListAsync(cancellationToken);

        if (family.Count == 0)
            return;

        var now = DateTime.UtcNow;
        foreach (var token in family)
        {
            token.RevokedAt = now;
            token.RevokedReason = reason;
        }

        await db.SaveChangesAsync(cancellationToken);
    }

    private async Task<AuthResponse> BuildResponseAsync(AppUser user, string refreshToken)
    {
        var roles = await users.GetRolesAsync(user);
        var expiresAt = DateTime.UtcNow.Add(_jwt.AccessTokenLifetime);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Name, user.UserName ?? user.Email ?? user.Id),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString("N"))
        };

        if (!string.IsNullOrWhiteSpace(user.Email))
            claims.Add(new Claim(JwtRegisteredClaimNames.Email, user.Email));

        claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Key));
        var token = new JwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: expiresAt,
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

        return new AuthResponse(
            new JwtSecurityTokenHandler().WriteToken(token),
            refreshToken,
            expiresAt,
            user.Id,
            user.Email ?? string.Empty,
            user.FullName,
            roles.OrderBy(r => r, StringComparer.Ordinal).ToArray());
    }

    private static string GenerateOpaqueToken() =>
        Base64UrlEncoder.Encode(RandomNumberGenerator.GetBytes(RefreshTokenBytes));

    private static string HashToken(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token))).ToLowerInvariant();

    private static string? Truncate(string? value, int max) =>
        value is null ? null : value.Length <= max ? value : value[..max];
}
