using ApparelDotz.Api.Models; using FluentValidation;
namespace ApparelDotz.Api.Validators;
public class ContactValidator:AbstractValidator<ContactCreateDto>{public ContactValidator(){RuleFor(x=>x.Name).NotEmpty().MaximumLength(100);RuleFor(x=>x.Email).NotEmpty().EmailAddress();RuleFor(x=>x.Subject).NotEmpty().MaximumLength(200);RuleFor(x=>x.Message).NotEmpty().MaximumLength(4000);}}
public class TalentValidator:AbstractValidator<TalentCreateDto>{public TalentValidator(){RuleFor(x=>x.Name).NotEmpty();RuleFor(x=>x.Email).NotEmpty().EmailAddress();RuleFor(x=>x.Skills).NotEmpty();}}
