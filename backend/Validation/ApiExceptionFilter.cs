using ApparelDotz.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.EntityFrameworkCore;

namespace ApparelDotz.Api.Validation;

/// <summary>
/// Translates the domain exceptions that controllers deliberately throw into their intended HTTP
/// status codes. Without this, a <see cref="CommerceException"/> that carries a 404 or 409 escapes
/// to the terminal 500 handler and a "not found" or "out of stock" condition is reported to clients
/// as a server fault.
/// </summary>
public sealed class ApiExceptionFilter : IAsyncExceptionFilter
{
    private readonly ILogger<ApiExceptionFilter> logger;

    public ApiExceptionFilter(ILogger<ApiExceptionFilter> logger) => this.logger = logger;

    public Task OnExceptionAsync(ExceptionContext context)
    {
        switch (context.Exception)
        {
            case CommerceException commerce:
                logger.LogInformation(
                    "Commerce rule rejected {Method} {Path}: {Message}",
                    context.HttpContext.Request.Method,
                    context.HttpContext.Request.Path,
                    commerce.Message);

                context.Result = new ObjectResult(new ProblemDetails
                {
                    Status = commerce.StatusCode,
                    Title = Reason(commerce.StatusCode),
                    Detail = commerce.Message,
                    Instance = context.HttpContext.Request.Path,
                })
                {
                    StatusCode = commerce.StatusCode,
                    ContentTypes = { "application/problem+json" },
                };
                break;

            case DbUpdateConcurrencyException:
                logger.LogWarning(
                    context.Exception,
                    "Concurrency conflict on {Method} {Path}",
                    context.HttpContext.Request.Method,
                    context.HttpContext.Request.Path);

                context.Result = new ObjectResult(new ProblemDetails
                {
                    Status = StatusCodes.Status409Conflict,
                    Title = "Conflict",
                    Detail = "The resource changed while this request was being processed. Please retry.",
                    Instance = context.HttpContext.Request.Path,
                })
                {
                    StatusCode = StatusCodes.Status409Conflict,
                    ContentTypes = { "application/problem+json" },
                };
                break;

            case UnauthorizedAccessException:
                context.Result = new ObjectResult(new ProblemDetails
                {
                    Status = StatusCodes.Status401Unauthorized,
                    Title = "Unauthorized",
                    Detail = context.Exception.Message,
                    Instance = context.HttpContext.Request.Path,
                })
                {
                    StatusCode = StatusCodes.Status401Unauthorized,
                    ContentTypes = { "application/problem+json" },
                };
                break;

            default:
                // Not handled here; the terminal exception handler owns unexpected faults so that
                // details never leak to the client and the failure is logged with full context.
                return Task.CompletedTask;
        }

        context.ExceptionHandled = true;
        return Task.CompletedTask;
    }

    private static string Reason(int statusCode) => statusCode switch
    {
        StatusCodes.Status400BadRequest => "Bad request",
        StatusCodes.Status401Unauthorized => "Unauthorized",
        StatusCodes.Status403Forbidden => "Forbidden",
        StatusCodes.Status404NotFound => "Not found",
        StatusCodes.Status409Conflict => "Conflict",
        _ => "Request failed",
    };
}

/// <summary>Registers <see cref="ApiExceptionFilter"/> globally.</summary>
public static class ApiExceptionFilterExtensions
{
    public static IMvcBuilder AddApiExceptionHandling(this IMvcBuilder builder)
    {
        builder.AddMvcOptions(options => options.Filters.Add<ApiExceptionFilter>());
        return builder;
    }
}
