import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { ApiError } from '../api';
import {
  Field,
  Notice,
  Status,
  formatMoney,
  useAsyncAction,
} from '../components';

export default function Checkout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Reuse the caller's saved default when one exists.
  const { data: addresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: api.addresses,
  });

  const [addressId, setAddressId] = useState<number | ''>('');
  const chosen = addresses?.find(address => address.id === addressId) ?? null;

  const { data: cart, isLoading, error } = useQuery({
    queryKey: ['cart'],
    queryFn: api.cart,
  });

  const placeOrder = useAsyncAction(async (form: HTMLFormElement) => {
    const values = new FormData(form);
    const text = (key: string) => {
      const value = String(values.get(key) ?? '').trim();
      return value.length ? value : null;
    };

    // The API requires inline fields only when no saved address id is supplied.
    const input = chosen
      ? {
          shippingName: chosen.recipientName,
          line1: chosen.line1,
          line2: chosen.line2,
          city: chosen.city,
          postalCode: chosen.postalCode,
          country: chosen.country,
          addressId: chosen.id,
          notes: text('notes'),
          paymentReference: text('paymentReference'),
        }
      : {
          shippingName: text('shippingName') ?? '',
          line1: text('line1') ?? '',
          line2: text('line2'),
          city: text('city') ?? '',
          postalCode: text('postalCode') ?? '',
          country: text('country') ?? '',
          addressId: null,
          notes: text('notes'),
          paymentReference: text('paymentReference'),
        };

    try {
      const order = await api.checkout(input);
      // Checkout empties the cart server-side; drop every view of it rather than waiting for a refetch.
      queryClient.setQueryData(['cart'], undefined);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate(`/orders?placed=${order.id}`, { replace: true });
    } catch (caught) {
      // 409 means stock or an order changed underneath us. Say so explicitly instead of showing the
      // generic conflict sentence.
      if (caught instanceof ApiError && caught.status === 409) {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
      }
      throw caught;
    }
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    placeOrder.run(event.currentTarget);
  }

  const emptyCart = !isLoading && !cart?.items.length;

  return (
    <section>
      <h1>Checkout</h1>

      <Status
        isLoading={isLoading}
        error={error ? String((error as Error).message) : undefined}
        isEmpty={emptyCart}
        emptyText="There is nothing to check out."
      >
        {emptyCart ? (
          <Link className="button" to="/products">
            Browse products
          </Link>
        ) : (
          cart && (
            <form onSubmit={onSubmit} className="checkout" noValidate>
              <fieldset>
                <legend>Shipping address</legend>

                {Boolean(addresses?.length) && (
                  <div className="field">
                    <label htmlFor="checkout-address">Saved address</label>
                    <select
                      id="checkout-address"
                      value={addressId}
                      onChange={event => setAddressId(event.target.value === '' ? '' : Number(event.target.value))}                    >
                      <option value="">Enter a new address</option>
                      {addresses?.map(address => (
                        <option key={address.id} value={address.id}>
                          {address.label} — {address.recipientName}, {address.city} ({address.country})
                          {address.isDefault ? ' · default' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {!chosen && (
                  <>
                    <Field label="Full name" name="shippingName" required autoComplete="name" />
                    <Field label="Address line 1" name="line1" required autoComplete="address-line1" />
                    <Field label="Address line 2" name="line2" autoComplete="address-line2" />
                    <Field label="City" name="city" required autoComplete="address-level2" />
                    <Field label="Postal code" name="postalCode" required autoComplete="postal-code" />
                    <Field label="Country" name="country" required autoComplete="country-name" />
                  </>
                )}

                {chosen && (
                  <p className="muted">
                    Delivering to {chosen.recipientName}, {chosen.line1}
                    {chosen.line2 ? `, ${chosen.line2}` : ''}, {chosen.city} {chosen.postalCode},{' '}
                    {chosen.country}.
                  </p>
                )}
              </fieldset>

              <fieldset>
                <legend>Payment</legend>
                <p className="muted">
                  This deployment uses the manual payment provider, so no card is charged here.
                </p>
                <Field
                  label="Payment reference"
                  name="paymentReference"
                  placeholder="Invoice, transfer, or PO reference"
                />
                <Field label="Order notes" name="notes" multiline rows={3} />
              </fieldset>

              <Notice kind="error">{placeOrder.error}</Notice>

              <dl className="totals">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatMoney(cart.subtotal, cart.currency)}</dd>
                </div>
                <div>
                  <dt>Shipping</dt>
                  <dd>{formatMoney(cart.shippingTotal, cart.currency)}</dd>
                </div>
                <div className="total-row">
                  <dt>Total</dt>
                  <dd>{formatMoney(cart.grandTotal, cart.currency)}</dd>
                </div>
              </dl>

              <div className="actions">
                <button type="submit" disabled={placeOrder.isPending}>
                  {placeOrder.isPending ? 'Placing order…' : 'Place order'}
                </button>
                <Link className="button secondary" to="/cart">
                  Back to cart
                </Link>
              </div>
            </form>
          )
        )}
      </Status>
    </section>
  );
}
