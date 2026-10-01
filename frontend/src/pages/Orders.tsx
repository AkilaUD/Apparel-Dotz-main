import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { Notice, Pager, Status, formatDateTime, formatMoney, useAsyncAction } from '../components';

const PAGE_SIZE = 10;

// Cancellation is only meaningful before fulfilment, and the API decides what is allowed. Mirror
// that here so the button is not offered where it would certainly fail.
const CANCELLABLE = new Set(['Pending', 'Paid']);

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const queryClient = useQueryClient();

  const selectedId = params.get('id') ? Number(params.get('id')) : null;
  const placedId = params.get('placed') ? Number(params.get('placed')) : null;
  const page = Math.max(1, Number(params.get('page')) || 1);

  const { data: list, isLoading, error } = useQuery({
    queryKey: ['orders', { page }],
    queryFn: () => api.orders(page, PAGE_SIZE),
  });

  // The confirmation banner and the detail panel can both point at one order.
  const detailId = selectedId ?? placedId;

  const { data: detail } = useQuery({
    queryKey: ['order', detailId],
    queryFn: () => (detailId ? api.order(detailId) : null),
    enabled: detailId !== null,
  });

  const cancel = useAsyncAction(async (orderId: number) => {
    await api.cancelOrder(orderId);
    queryClient.invalidateQueries({ queryKey: ['orders'] });
    queryClient.invalidateQueries({ queryKey: ['order', orderId] });
  });

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    if (!('page' in changes)) next.delete('page');
    setParams(next, { replace: true });
  }

  return (
    <section>
      <h1>Orders</h1>

      {placedId && !selectedId && (
        <article className="success-banner">
          <h2>Order confirmed</h2>
          <p>
            Thanks! We have placed your order. Reference {detail?.orderNumber ?? `#${placedId}`}.
          </p>
          <button type="button" className="button secondary" onClick={() => update({ placed: null })}>
            Dismiss
          </button>
        </article>
      )}

      {selectedId && (
        <article className="detail">
          <div className="actions">
            <button type="button" className="button secondary" onClick={() => update({ id: null })}>
              Back to orders
            </button>
          </div>

          <Status isLoading={!detail} isEmpty={!detail && !isLoading} emptyText="Order not found.">
            {detail && (
              <>
                <h2>{detail.orderNumber}</h2>
                <p className="muted">
                  Placed {formatDateTime(detail.placedAt)} · {detail.status}
                </p>

                <dl className="totals">
                  <div>
                    <dt>Ship to</dt>
                    <dd>
                      {detail.shippingName}, {detail.line1}
                      {detail.line2 ? `, ${detail.line2}` : ''}, {detail.city} {detail.postalCode},{' '}
                      {detail.country}
                    </dd>
                  </div>
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{formatMoney(detail.subtotal, detail.currency)}</dd>
                  </div>
                  <div>
                    <dt>Discount</dt>
                    <dd>{formatMoney(detail.discountTotal, detail.currency)}</dd>
                  </div>
                  <div>
                    <dt>Shipping</dt>
                    <dd>{formatMoney(detail.shippingTotal, detail.currency)}</dd>
                  </div>
                  <div className="total-row">
                    <dt>Total</dt>
                    <dd>{formatMoney(detail.grandTotal, detail.currency)}</dd>
                  </div>
                  {detail.paymentReference && (
                    <div>
                      <dt>Payment reference</dt>
                      <dd>{detail.paymentReference}</dd>
                    </div>
                  )}
                  {detail.notes && (
                    <div>
                      <dt>Notes</dt>
                      <dd>{detail.notes}</dd>
                    </div>
                  )}
                </dl>

                <table className="table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Unit price</th>
                      <th>Qty</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.items.map(item => (
                      <tr key={item.id}>
                        <td>
                          {item.productName}
                          {item.variantName ? ` — ${item.variantName}` : ''}
                        </td>
                        <td>{formatMoney(item.unitPrice, detail.currency)}</td>
                        <td>{item.quantity}</td>
                        <td>{formatMoney(item.lineTotal, detail.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {CANCELLABLE.has(detail.status) && (
                  <div className="actions">
                    <button
                      type="button"
                      className="button danger"
                      onClick={() => cancel.run(detail.id)}
                      disabled={cancel.isPending}
                    >
                      {cancel.isPending ? 'Cancelling…' : 'Cancel order'}
                    </button>
                    <span className="muted">Cancelling restocks the items immediately.</span>
                  </div>
                )}

                <Notice kind="error">{cancel.error}</Notice>
              </>
            )}
          </Status>
        </article>
      )}

      {!selectedId && (
        <>
          <Status
            isLoading={isLoading}
            error={error ? String((error as Error).message) : undefined}
            isEmpty={!isLoading && !list?.items.length}
            emptyText="You have not placed any orders yet."
          >
            <table className="table">
              <caption className="sr-only">Your orders</caption>
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Status</th>
                  <th scope="col">Total</th>
                  <th scope="col">Placed</th>
                  <th scope="col">Items</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {list?.items.map(order => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>{order.status}</td>
                    <td>{formatMoney(order.grandTotal, order.currency)}</td>
                    <td>{formatDateTime(order.placedAt)}</td>
                    <td>{order.itemCount}</td>
                    <td>
                      <button
                        type="button"
                        className="button secondary"
                        onClick={() => update({ id: String(order.id) })}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <Pager
              page={list?.page ?? 1}
              totalPages={list?.totalPages ?? 1}
              onChange={next => update({ page: String(next) })}
            />
          </Status>

          {!list?.items.length && (
            <p>
              <Link className="button" to="/products">
                Start shopping
              </Link>
            </p>
          )}
        </>
      )}
    </section>
  );
}
