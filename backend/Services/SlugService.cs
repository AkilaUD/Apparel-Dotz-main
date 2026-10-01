using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using ApparelDotz.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace ApparelDotz.Api.Services;

/// <summary>Generates URL-safe slugs and guarantees uniqueness within a table.</summary>
public sealed class SlugService(AppDbContext db)
{
    /// <summary>
    /// Builds a slug from <paramref name="source"/>, appending -2, -3, ... until it no longer collides
    /// with an existing row.
    /// </summary>
    /// <param name="maxLength">Column limit for the target slug column.</param>
    public async Task<string> EnsureUniqueAsync(
        string source,
        Func<string, Task<bool>> existsAsync,
        int maxLength,
        CancellationToken cancellationToken = default)
    {
        var baseSlug = Slugify(source);
        if (string.IsNullOrEmpty(baseSlug))
            baseSlug = "item";

        var candidate = Truncate(baseSlug, maxLength);
        var suffix = 2;

        while (await existsAsync(candidate))
        {
            var tail = $"-{suffix++}";
            var head = baseSlug[..Math.Min(baseSlug.Length, maxLength - tail.Length)].TrimEnd('-');
            candidate = head + tail;
        }

        return candidate;
    }

    /// <summary>
    /// Returns the slug to store. An explicitly supplied slug is honoured when it is already valid
    /// and not taken by a *different* row; otherwise a unique slug is derived from the name.
    /// </summary>
    public async Task<string> ResolveAsync(
        string? requestedSlug,
        string name,
        Func<string, Task<bool>> existsAsync,
        Func<string, Task<bool>> isOwnedByRequesterAsync,
        int maxLength,
        CancellationToken cancellationToken = default)
    {
        if (!string.IsNullOrWhiteSpace(requestedSlug))
        {
            var normalised = Slugify(requestedSlug);
            if (normalised.Length > 0 && !await existsAsync(normalised))
                return Truncate(normalised, maxLength);

            if (await isOwnedByRequesterAsync(normalised))
                return Truncate(normalised, maxLength);
        }

        return await EnsureUniqueAsync(name, existsAsync, maxLength, cancellationToken);
    }

    public Task<string> ForProductAsync(string name, CancellationToken cancellationToken = default) =>
        EnsureUniqueAsync(
            name,
            slug => db.Products.IgnoreQueryFilters().AnyAsync(x => x.Slug == slug, cancellationToken),
            220,
            cancellationToken);

    public Task<string> ForCollectionAsync(string name, CancellationToken cancellationToken = default) =>
        EnsureUniqueAsync(
            name,
            slug => db.Collections.IgnoreQueryFilters().AnyAsync(x => x.Slug == slug, cancellationToken),
            160,
            cancellationToken);

    public Task<string> ForJobAsync(string title, CancellationToken cancellationToken = default) =>
        EnsureUniqueAsync(
            title,
            slug => db.JobPostings.IgnoreQueryFilters().AnyAsync(x => x.Slug == slug, cancellationToken),
            220,
            cancellationToken);

    /// <summary>Lowercase, hyphen-separated, ASCII transliterated, trimmed of leading/trailing hyphens.</summary>
    public static string Slugify(string source)
    {
        if (string.IsNullOrWhiteSpace(source))
            return string.Empty;

        var normalized = source.Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(normalized.Length);
        var lastWasHyphen = false;

        foreach (var ch in normalized)
        {
            // Strip combining marks so "Café" becomes "cafe" rather than "caf".
            if (CharUnicodeInfo.GetUnicodeCategory(ch) == UnicodeCategory.NonSpacingMark)
                continue;

            if (ch is >= 'a' and <= 'z')
            {
                builder.Append(ch);
                lastWasHyphen = false;
            }
            else if (ch is >= 'A' and <= 'Z')
            {
                builder.Append(char.ToLowerInvariant(ch));
                lastWasHyphen = false;
            }
            else if (ch is >= '0' and <= '9')
            {
                builder.Append(ch);
                lastWasHyphen = false;
            }
            else if (char.IsWhiteSpace(ch) || ch == '-' || ch == '_')
            {
                if (builder.Length > 0 && !lastWasHyphen)
                {
                    builder.Append('-');
                    lastWasHyphen = true;
                }
            }
        }

        return builder.ToString().Trim('-');
    }

    /// <summary>Builds a human-readable, collision-resistant order number such as ADZ-20260930-7F3A91.</summary>
    public static string NewOrderNumber() =>
        $"ADZ-{DateTime.UtcNow:yyyyMMdd}-{Convert.ToHexString(RandomNumberGenerator.GetBytes(3))}";

    private static string Truncate(string value, int maxLength) =>
        value.Length <= maxLength ? value : value[..maxLength].TrimEnd('-');
}
