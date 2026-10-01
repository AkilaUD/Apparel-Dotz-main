using System.ComponentModel.DataAnnotations;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.Options;

namespace ApparelDotz.Api.Validation;

/// <summary>
/// Runs FluentValidation validators over action arguments and short-circuits with an RFC 7807
/// <see cref="ValidationProblemDetails"/> response.
///
/// This replaces FluentValidation's removed <c>AddFluentValidationAutoValidation</c> and keeps the
/// wire format identical for DataAnnotations and FluentValidation failures.
/// </summary>
public sealed class ValidationActionFilter : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var errors = new Dictionary<string, string[]>(StringComparer.Ordinal);

        foreach (var (name, value) in context.ActionArguments)
        {
            if (value is null)
                continue;

            // Model binding already surfaced DataAnnotations failures through [ApiController].
            if (value is not IValidatableObject)
            {
                foreach (var error in EnumerateDataAnnotations(value))
                {
                    Add(errors, name, error);
                }
            }

            var validatorType = typeof(IValidator<>).MakeGenericType(value.GetType());
            var validators = ResolveValidators(context.HttpContext.RequestServices, validatorType);

            if (validators.Count == 0)
                continue;

            var validationContext = new ValidationContext<object>(value);
            var results = await Task.WhenAll(validators.Select(v => v.ValidateAsync(validationContext, context.HttpContext.RequestAborted)));

            foreach (var result in results)
            {
                foreach (var failure in result.Errors)
                    Add(errors, failure.PropertyName, failure.ErrorMessage);
            }
        }

        if (errors.Count > 0)
        {
            context.Result = new BadRequestObjectResult(new ValidationProblemDetails(errors)
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "One or more validation errors occurred."
            });
            return;
        }

        await next();
    }

    /// <summary>
    /// FluentValidation registers a single <c>IValidator&lt;T&gt;</c> per type, and that interface
    /// derives from <c>IValidator</c> -- not from <c>IEnumerable&lt;IValidator&gt;</c>. A direct cast
    /// therefore yields null and every validator is skipped. Handle both shapes.
    /// </summary>
    private static IReadOnlyList<IValidator> ResolveValidators(IServiceProvider services, Type validatorType)
    {
        var resolved = services.GetService(validatorType);

        return resolved switch
        {
            null => Array.Empty<IValidator>(),
            IEnumerable<IValidator> many => many.ToArray(),
            IValidator single => [single],
            _ => Array.Empty<IValidator>(),
        };
    }

    private static IEnumerable<string> EnumerateDataAnnotations(object value)
    {
        // DataAnnotations on complex types are already enforced by [ApiController]'s model validation
        // filter, which runs earlier. Only scalar arguments need covering here.
        if (IsScalar(value.GetType()))
        {
            var results = new List<ValidationResult>();
            var context = new ValidationContext(value);
            if (Validator.TryValidateObject(value, context, results, validateAllProperties: true))
                return Array.Empty<string>();

            return results.SelectMany(r => r.MemberNames.DefaultIfEmpty(string.Empty)
                    .Select(m => string.IsNullOrEmpty(m) ? r.ErrorMessage! : $"{m}: {r.ErrorMessage}"))
                .ToArray();
        }

        return Array.Empty<string>();
    }

    private static bool IsScalar(Type type) =>
        type.IsPrimitive
        || type.IsEnum
        || type == typeof(string)
        || type == typeof(decimal)
        || type == typeof(DateTime)
        || type == typeof(DateOnly)
        || type == typeof(TimeOnly)
        || type == typeof(Guid)
        || Nullable.GetUnderlyingType(type) is not null;

    private static void Add(IDictionary<string, string[]> errors, string key, string message)
    {
        var property = string.IsNullOrWhiteSpace(key) ? "request" : key;

        if (errors.TryGetValue(property, out var existing))
            errors[property] = [.. existing, message];
        else
            errors[property] = [message];
    }
}

/// <summary>Registers the validation filter globally.</summary>
public static class ValidationFilterExtensions
{
    public static IMvcBuilder AddApiValidation(this IMvcBuilder builder)
    {
        builder.Services.Configure<ApiBehaviorOptions>(options =>
            options.SuppressModelStateInvalidFilter = false);

        builder.AddMvcOptions(options => options.Filters.Add<ValidationActionFilter>());

        return builder;
    }
}
