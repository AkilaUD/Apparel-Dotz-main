using System.ComponentModel.DataAnnotations;

namespace ApparelDotz.Api.Configuration;

/// <summary>Cart and order pricing rules used by the checkout pipeline.</summary>
public sealed class CommerceOptions
{
    public const string SectionName = "Commerce";

    [Range(0, 1_000_000, ErrorMessage = "Commerce:FreeShippingThreshold must be zero or greater.")]
    public decimal FreeShippingThreshold { get; set; } = 150m;

    [Range(0, 10_000, ErrorMessage = "Commerce:FlatShippingRate must be zero or greater.")]
    public decimal FlatShippingRate { get; set; } = 12.50m;

    [Required(AllowEmptyStrings = false, ErrorMessage = "Commerce:Currency is required.")]
    public string Currency { get; set; } = "USD";
}
