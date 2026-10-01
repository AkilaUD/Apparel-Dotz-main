namespace ApparelDotz.Api.Services;

/// <summary>
/// Offline/manual payment. Orders are recorded as pending and settled out of band, which is the
/// correct behaviour for bank transfer or cash-on-delivery flows.
///
/// A caller-supplied reference is accepted as proof of payment; without one the order simply stays
/// pending for an administrator to reconcile.
/// </summary>
public sealed class ManualPaymentProvider : IPaymentProvider
{
    public string Name => "manual";

    public Task<PaymentResult> ChargeAsync(
        decimal amount,
        string currency,
        string? paymentReference,
        CancellationToken cancellationToken = default)
    {
        if (amount < 0)
            return Task.FromResult(PaymentResult.Declined("Amount cannot be negative."));

        // Not a failure: the order is created as Pending and awaited manual settlement.
        var reference = string.IsNullOrWhiteSpace(paymentReference)
            ? null
            : paymentReference.Trim();

        return Task.FromResult(PaymentResult.Approved(reference));
    }
}
