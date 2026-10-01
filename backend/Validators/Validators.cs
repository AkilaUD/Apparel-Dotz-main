using ApparelDotz.Api.Models;
using FluentValidation;

namespace ApparelDotz.Api.Validators;

// ---------------------------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------------------------

public sealed class LoginValidator : AbstractValidator<LoginDto>
{
    public LoginValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Password).NotEmpty();
    }
}

public sealed class RegisterValidator : AbstractValidator<RegisterDto>
{
    public RegisterValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Password).NotEmpty().MinimumLength(8).MaximumLength(128);
        RuleFor(x => x.DisplayName).MaximumLength(120);
        RuleFor(x => x.FirstName).MaximumLength(80);
        RuleFor(x => x.LastName).MaximumLength(80);
    }
}

public sealed class RefreshValidator : AbstractValidator<RefreshDto>
{
    public RefreshValidator() => RuleFor(x => x.RefreshToken).NotEmpty();
}

public sealed class ChangePasswordValidator : AbstractValidator<ChangePasswordDto>
{
    public ChangePasswordValidator()
    {
        RuleFor(x => x.CurrentPassword).NotEmpty();
        RuleFor(x => x.NewPassword).NotEmpty().MinimumLength(8).MaximumLength(128);
    }
}

public sealed class UpdateProfileValidator : AbstractValidator<UpdateProfileDto>
{
    public UpdateProfileValidator()
    {
        RuleFor(x => x.DisplayName).MaximumLength(120);
        RuleFor(x => x.FirstName).MaximumLength(80);
        RuleFor(x => x.LastName).MaximumLength(80);
        RuleFor(x => x.PhoneNumber).MaximumLength(40);
    }
}

// ---------------------------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------------------------

public sealed class CreateProductValidator : AbstractValidator<CreateProductDto>
{
    public CreateProductValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).MaximumLength(220).Matches(SlugPattern)
            .WithMessage("Slug may contain only lowercase letters, digits and hyphens.")
            .When(x => !string.IsNullOrWhiteSpace(x.Slug));
        RuleFor(x => x.Description).MaximumLength(4000);
        RuleFor(x => x.Price).GreaterThanOrEqualTo(0).LessThan(10_000_000);
        RuleFor(x => x.ImageUrl).MaximumLength(500);
        RuleFor(x => x.Category).NotEmpty().MaximumLength(100);

        RuleFor(x => x.CompareAtPrice)
            .GreaterThan(x => x.Price)
            .WithMessage("CompareAtPrice must be greater than Price to represent a discount.")
            .When(x => x.CompareAtPrice.HasValue);

        RuleForEach(x => x.Variants).SetValidator(new CreateProductVariantValidator());
    }

    internal const string SlugPattern = "^[a-z0-9]+(?:-[a-z0-9]+)*$";
}

public sealed class UpdateProductValidator : AbstractValidator<UpdateProductDto>
{
    public UpdateProductValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).MaximumLength(220).Matches(CreateProductValidator.SlugPattern)
            .WithMessage("Slug may contain only lowercase letters, digits and hyphens.")
            .When(x => !string.IsNullOrWhiteSpace(x.Slug));
        RuleFor(x => x.Description).MaximumLength(4000);
        RuleFor(x => x.Price).GreaterThanOrEqualTo(0).LessThan(10_000_000);
        RuleFor(x => x.ImageUrl).MaximumLength(500);
        RuleFor(x => x.Category).NotEmpty().MaximumLength(100);
        RuleFor(x => x.CompareAtPrice)
            .GreaterThan(x => x.Price)
            .WithMessage("CompareAtPrice must be greater than Price to represent a discount.")
            .When(x => x.CompareAtPrice.HasValue);
    }
}

public sealed class CreateProductVariantValidator : AbstractValidator<CreateProductVariantDto>
{
    public CreateProductVariantValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Sku).NotEmpty().MaximumLength(60);
        RuleFor(x => x.PriceOverride).GreaterThanOrEqualTo(0).When(x => x.PriceOverride.HasValue);
        RuleFor(x => x.StockQuantity).GreaterThanOrEqualTo(0);
    }
}

public sealed class UpdateProductVariantValidator : AbstractValidator<UpdateProductVariantDto>
{
    public UpdateProductVariantValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Sku).NotEmpty().MaximumLength(60);
        RuleFor(x => x.PriceOverride).GreaterThanOrEqualTo(0).When(x => x.PriceOverride.HasValue);
        RuleFor(x => x.StockQuantity).GreaterThanOrEqualTo(0);
    }
}

public sealed class CreateCollectionValidator : AbstractValidator<CreateCollectionDto>
{
    public CreateCollectionValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Slug).MaximumLength(160).Matches(CreateProductValidator.SlugPattern)
            .WithMessage("Slug may contain only lowercase letters, digits and hyphens.")
            .When(x => !string.IsNullOrWhiteSpace(x.Slug));
        RuleFor(x => x.Description).MaximumLength(2000);
        RuleFor(x => x.ImageUrl).MaximumLength(500);
        RuleFor(x => x.DisplayOrder).GreaterThanOrEqualTo(0);
    }
}

public sealed class UpdateCollectionValidator : AbstractValidator<UpdateCollectionDto>
{
    public UpdateCollectionValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Slug).MaximumLength(160).Matches(CreateProductValidator.SlugPattern)
            .WithMessage("Slug may contain only lowercase letters, digits and hyphens.")
            .When(x => !string.IsNullOrWhiteSpace(x.Slug));
        RuleFor(x => x.Description).MaximumLength(2000);
        RuleFor(x => x.ImageUrl).MaximumLength(500);
        RuleFor(x => x.DisplayOrder).GreaterThanOrEqualTo(0);
    }
}

// ---------------------------------------------------------------------------------------------
// Careers and enquiries
// ---------------------------------------------------------------------------------------------

public sealed class ContactValidator : AbstractValidator<ContactCreateDto>
{
    public ContactValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Phone).MaximumLength(40);
        RuleFor(x => x.Subject).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Message).NotEmpty().MaximumLength(4000);
    }
}

public sealed class TalentValidator : AbstractValidator<TalentCreateDto>
{
    public TalentValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Phone).MaximumLength(40);
        RuleFor(x => x.Portfolio).MaximumLength(500);
        RuleFor(x => x.Skills).NotEmpty().MaximumLength(1000);
        RuleFor(x => x.Experience).MaximumLength(4000);
        RuleFor(x => x.ResumeUrl).MaximumLength(500);
    }
}

public sealed class ApplyToJobValidator : AbstractValidator<ApplyToJobDto>
{
    public ApplyToJobValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Phone).MaximumLength(40);
        RuleFor(x => x.CoverLetter).MaximumLength(4000);
        RuleFor(x => x.ResumeUrl).MaximumLength(500);
    }
}

public sealed class CreateJobValidator : AbstractValidator<CreateJobDto>
{
    public CreateJobValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).MaximumLength(220).Matches(CreateProductValidator.SlugPattern)
            .WithMessage("Slug may contain only lowercase letters, digits and hyphens.")
            .When(x => !string.IsNullOrWhiteSpace(x.Slug));
        RuleFor(x => x.Description).NotEmpty().MaximumLength(8000);
        RuleFor(x => x.Location).NotEmpty().MaximumLength(150);
        RuleFor(x => x.JobType).NotEmpty().MaximumLength(60);
        RuleFor(x => x.Requirements).MaximumLength(4000);

        RuleFor(x => x.SalaryMax)
            .GreaterThanOrEqualTo(x => x.SalaryMin)
            .WithMessage("SalaryMax must be greater than or equal to SalaryMin.")
            .When(x => x.SalaryMin.HasValue && x.SalaryMax.HasValue);

        RuleFor(x => x.ClosingDate)
            .Must(d => d is null || d.Value.Date >= DateTime.UtcNow.Date.AddDays(-1))
            .WithMessage("ClosingDate cannot be in the past.")
            .When(x => x.ClosingDate.HasValue);
    }
}

public sealed class UpdateJobValidator : AbstractValidator<UpdateJobDto>
{
    public UpdateJobValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).MaximumLength(220).Matches(CreateProductValidator.SlugPattern)
            .WithMessage("Slug may contain only lowercase letters, digits and hyphens.")
            .When(x => !string.IsNullOrWhiteSpace(x.Slug));
        RuleFor(x => x.Description).NotEmpty().MaximumLength(8000);
        RuleFor(x => x.Location).NotEmpty().MaximumLength(150);
        RuleFor(x => x.JobType).NotEmpty().MaximumLength(60);
        RuleFor(x => x.Requirements).MaximumLength(4000);

        RuleFor(x => x.SalaryMax)
            .GreaterThanOrEqualTo(x => x.SalaryMin)
            .WithMessage("SalaryMax must be greater than or equal to SalaryMin.")
            .When(x => x.SalaryMin.HasValue && x.SalaryMax.HasValue);
    }
}

// ---------------------------------------------------------------------------------------------
// Saved items and addresses
// ---------------------------------------------------------------------------------------------

public sealed class CreateAddressValidator : AbstractValidator<CreateAddressDto>
{
    public CreateAddressValidator()
    {
        RuleFor(x => x.Label).MaximumLength(60);
        RuleFor(x => x.RecipientName).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Line1).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Line2).MaximumLength(200);
        RuleFor(x => x.City).NotEmpty().MaximumLength(100);
        RuleFor(x => x.PostalCode).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Country).NotEmpty().MaximumLength(100);
    }
}

// ---------------------------------------------------------------------------------------------
// Commerce
// ---------------------------------------------------------------------------------------------

public sealed class AddToCartValidator : AbstractValidator<AddToCartDto>
{
    public AddToCartValidator()
    {
        RuleFor(x => x.ProductId).GreaterThan(0);
        RuleFor(x => x.VariantId).GreaterThan(0).When(x => x.VariantId.HasValue);
        RuleFor(x => x.Quantity).InclusiveBetween(1, 100);
    }
}

public sealed class UpdateCartItemValidator : AbstractValidator<UpdateCartItemDto>
{
    public UpdateCartItemValidator() => RuleFor(x => x.Quantity).InclusiveBetween(1, 100);
}

public sealed class CheckoutValidator : AbstractValidator<CheckoutDto>
{
    public CheckoutValidator()
    {
        // Supply either a saved address id or a complete inline address. When AddressId is present
        // the controller resolves the address from the user's address book, so the inline fields are
        // ignored and must not be validated as required.
        When(x => !x.AddressId.HasValue, () =>
        {
            RuleFor(x => x.ShippingName).NotEmpty().MaximumLength(120);
            RuleFor(x => x.Line1).NotEmpty().MaximumLength(200);
            RuleFor(x => x.City).NotEmpty().MaximumLength(100);
            RuleFor(x => x.PostalCode).NotEmpty().MaximumLength(20);
            RuleFor(x => x.Country).NotEmpty().MaximumLength(100);
        });

        // Length limits always apply, including when the values arrive as an inline address.
        RuleFor(x => x.ShippingName).MaximumLength(120);
        RuleFor(x => x.Line1).MaximumLength(200);
        RuleFor(x => x.Line2).MaximumLength(200);
        RuleFor(x => x.City).MaximumLength(100);
        RuleFor(x => x.PostalCode).MaximumLength(20);
        RuleFor(x => x.Country).MaximumLength(100);
        RuleFor(x => x.Notes).MaximumLength(1000);
        RuleFor(x => x.PaymentReference).MaximumLength(60);

        RuleFor(x => x.AddressId)
            .GreaterThan(0)
            .When(x => x.AddressId.HasValue);
    }
}
