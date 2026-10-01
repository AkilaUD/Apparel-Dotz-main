namespace ApparelDotz.Api.Services;

/// <summary>Outcome of a payment attempt. Never carries raw card data.</summary>
public sealed record PaymentResult(bool Succeeded, string? Reference, string? FailureReason)
{
    public static PaymentResult Approved(string? reference) => new(true, reference, null);

    public static PaymentResult Declined(string reason) => new(false, null, reason);
}

/// <summary>
/// Abstraction over a payment processor so a real gateway can be introduced without touching the
/// checkout pipeline. The manual provider is the default because no live credentials exist.
/// </summary>
public interface IPaymentProvider
{
    /// <summary>Stable identifier recorded on the order, for example "manual".</summary>
    string Name { get; }

    /// <summary>
    /// Attempts to charge <paramref name="amount"/> in <paramref name="currency"/>.
    /// <paramref name="paymentReference"/> carries an optional caller-supplied reference (bank transfer id).
    /// </summary>
    Task<PaymentResult> ChargeAsync(decimal amount, string currency, string? paymentReference, CancellationToken cancellationToken = default);
}
