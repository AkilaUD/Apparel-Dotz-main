using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace ApparelDotz.Api.Controllers;

/// <summary>
/// Shared plumbing for API controllers: consistent JSON content type and a single place to resolve
/// the authenticated user id from the validated token.
/// </summary>
[ApiController]
[Produces("application/json")]
public abstract class ApiControllerBase : ControllerBase
{
    /// <summary>
    /// Returns the authenticated user's id. The value comes from the validated JWT, never from the
    /// request body or query string.
    /// </summary>
    protected bool TryGetUserId(out string userId)
    {
        var value = User.FindFirstValue(ClaimTypes.NameIdentifier)
                 ?? User.FindFirstValue("sub");

        userId = value ?? string.Empty;
        return !string.IsNullOrEmpty(userId);
    }

    /// <summary>
    /// Returns the authenticated user's id or throws <see cref="UnauthorizedAccessException"/> so a
    /// missing subject cannot be mistaken for an anonymous request further down the pipeline.
    /// </summary>
    protected string RequireUserId()
    {
        if (TryGetUserId(out var userId))
            return userId;

        throw new UnauthorizedAccessException("The access token does not carry a subject claim.");
    }
}
