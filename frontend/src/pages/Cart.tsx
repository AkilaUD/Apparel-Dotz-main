import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import {
  Notice,
  ProductImage,
  Status,
  formatMoney,
  useAsyncAction,
} from '../components';

export default function Cart() {
  const queryClient = useQueryClient();

  const { data: cart, isLoading, error } = useQuery({
    queryKey: ['cart'],
    queryFn: api.cart,
  });

  /** Every mutation returns the fresh cart, so replace the cached value instead of patching it. */
  function apply(updated: Awaited<ReturnType<typeof api.addToCart>>) {
    queryClient.setQueryData(['cart'], updated);
  }

  const setQuantity = useAsyncAction(async (itemId: number, quantity: number) => {
    if (quantity < 1) {
      const removed = await api.removeCartItem(itemId);
      apply(removed);
      return;
    }
    apply(await api.setCartItemQuantity(itemId, quantity));
  });

  const remove = useAsyncAction(async (itemId: number) => {
    apply(await api.removeCartItem(itemId));
  });

  const clear = useAsyncAction(async () => {
    apply(await api.clearCart());
  });

  return (
    <section>
      <h1>Cart</h1>

      <Status
        isLoading={isLoading}
        error={error ? String((error as Error).message) : undefined}
        isEmpty={!isLoading && !cart?.items.length}
        emptyText="Your cart is empty."
      >
        {cart && (
          <>
            <table className="table">
              <caption className="sr-only">Items in your cart</caption>
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Unit price</th>
                  <th scope="col">Quantity</th>
                  <th scope="col">Line total</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {cart.items.map(item => {
                  // The server recomputes availableStock on read; a line can go over the limit if
                  // stock was taken by another shopper after it was added.
                  const overStock =
                    item.availableStock !== null && item.quantity > item.availableStock;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="cart-item">
                          <ProductImage src={item.imageUrl} alt={item.productName} />
                          <div>
                            <Link to={`/products/${item.productId}`}>{item.productName}</Link>
                            {item.variantName && <p className="muted">{item.variantName}</p>}
                            {item.sku && <p className="muted">SKU {item.sku}</p>}
                            {overStock && (
                              <p className="status error" role="alert">
                                Only {item.availableStock} left. Reduce the quantity to continue.
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{formatMoney(item.unitPrice, cart.currency)}</td>
                      <td>
                        <input
                          type="number"
                          min={0}
                          max={item.availableStock ?? 99}
                          aria-label={`Quantity for ${item.productName}`}
                          defaultValue={item.quantity}
                          onBlur={event => {
                            const next = Number(event.target.value) || 0;
                            if (next !== item.quantity) setQuantity.run(item.id, next);
                          }}
                        />
                      </td>
                      <td>{formatMoney(item.lineTotal, cart.currency)}</td>
                      <td>
                        <button
                          type="button"
                          className="button secondary"
                          onClick={() => remove.run(item.id)}
                          disabled={remove.isPending}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <Notice kind="error">{setQuantity.error || remove.error || clear.error}</Notice>

            <dl className="totals">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatMoney(cart.subtotal, cart.currency)}</dd>
              </div>
              <div>
                <dt>Shipping</dt>
                <dd>
                  {cart.shippingTotal === 0 && !cart.qualifiesForFreeShipping
                    ? 'Calculated at checkout'
                    : formatMoney(cart.shippingTotal, cart.currency)}
                </dd>
              </div>
              {cart.qualifiesForFreeShipping && (
                <div>
                  <dt>Free shipping</dt>
                  <dd>Applied</dd>
                </div>
              )}
              <div className="total-row">
                <dt>Total</dt>
                <dd>{formatMoney(cart.grandTotal, cart.currency)}</dd>
              </div>
            </dl>

            {cart.amountToFreeShipping !== null && cart.amountToFreeShipping > 0 && (
              <p className="status">
                Spend {formatMoney(cart.amountToFreeShipping, cart.currency)} more for free shipping.
              </p>
            )}

            <div className="actions">
              <Link className="button" to="/checkout">
                Proceed to checkout
              </Link>
              <button
                type="button"
                className="button secondary"
                onClick={() => clear.run()}
                disabled={clear.isPending}
              >
                Clear cart
              </button>
              <Link className="button secondary" to="/products">
                Continue shopping
              </Link>
            </div>
          </>
        )}
      </Status>
    </section>
  );
}
