import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useAuth } from '../auth';
import {
  Notice,
  ProductImage,
  Status,
  formatMoney,
  useAsyncAction,
} from '../components';

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const [variantId, setVariantId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => api.product(productId),
    enabled: Number.isFinite(productId),
  });

  const addToCart = useAsyncAction(async () => {
    await api.addToCart({ productId, variantId, quantity });
    queryClient.invalidateQueries({ queryKey: ['cart'] });
    queryClient.invalidateQueries({ queryKey: ['product', productId] });
  });

  const saveToggle = useAsyncAction(async () => {
    if (!product) return;
    if (product.isSaved) await api.unsaveProduct(productId);
    else await api.saveProduct(productId);

    // The saved flag appears on list and detail views alike.
    queryClient.invalidateQueries({ queryKey: ['product', productId] });
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['saved-products'] });
  });

  if (!Number.isFinite(productId)) {
    return (
      <section className="detail">
        <h1>Product not found</h1>
        <p>That product reference is not valid.</p>
        <Link className="button" to="/products">
          Back to products
        </Link>
      </section>
    );
  }

  const activeVariants = product?.variants.filter(variant => variant.isActive) ?? [];
  const needsVariant = activeVariants.length > 0;
  const selected = activeVariants.find(variant => variant.id === variantId) ?? null;

  // Unit price and stock both depend on the chosen variant; a product with no variants has
  // unbounded stock, which the API represents as a null total.
  const unitPrice =
    selected?.priceOverride ?? product?.price ?? 0;
  const availableStock = selected
    ? selected.stockQuantity
    : product && product.variants.length === 0
      ? null
      : needsVariant
        ? null
        : product?.totalStock ?? null;

  const variantMissing = needsVariant && variantId === null;
  const outOfStock = availableStock !== null && availableStock <= 0;

  function requireLogin(): boolean {
    if (isAuthenticated) return false;
    navigate('/login', { state: { from: `/products/${productId}` } });
    return true;
  }

  async function handleAddToCart() {
    if (requireLogin()) return;
    if (variantMissing) return;
    setAdded(false);
    if (await addToCart.run()) setAdded(true);
  }

  return (
    <section>
      <Status
        isLoading={isLoading}
        error={error ? String((error as Error).message) : undefined}
        isEmpty={!isLoading && !product}
        emptyText="That product is no longer available."
      >
        {product && (
          <article className="detail">
            <ProductImage src={product.imageUrl} alt={product.name} />

            <p className="muted">
              {product.collectionName} · {product.category}
            </p>
            <h1>{product.name}</h1>

            <p className="price">
              {formatMoney(unitPrice)}
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <s className="muted"> {formatMoney(product.compareAtPrice)}</s>
              )}
            </p>

            {product.description && <p>{product.description}</p>}

            {needsVariant && (
              <fieldset className="variants">
                <legend>Choose an option</legend>
                {activeVariants.map(variant => (
                  <label key={variant.id} className="variant">
                    <input
                      type="radio"
                      name="variant"
                      value={variant.id}
                      checked={variantId === variant.id}
                      disabled={variant.stockQuantity <= 0}
                      onChange={() => setVariantId(variant.id)}
                    />
                    <span>
                      {variant.name} — {formatMoney(variant.priceOverride ?? product.price)}
                      {variant.stockQuantity <= 0 ? ' (out of stock)' : ''}
                    </span>
                  </label>
                ))}
                {variantMissing && (
                  <span className="field-error" role="alert">
                    Select an option to continue.
                  </span>
                )}
              </fieldset>
            )}

            <p className="muted">
              {availableStock === null
                ? 'Availability: made to order'
                : outOfStock
                  ? 'Out of stock'
                  : `${availableStock} in stock`}
            </p>

            <div className="field">
              <label htmlFor="quantity">Quantity</label>
              <input
                id="quantity"
                type="number"
                min={1}
                max={availableStock ?? 100}
                value={quantity}
                onChange={event => setQuantity(Math.max(1, Number(event.target.value) || 1))}
              />
            </div>

            <Notice kind="error">{addToCart.error}</Notice>
            <Notice kind="success">{added ? 'Added to cart.' : ''}</Notice>

            <div className="actions">
              <button type="button" onClick={handleAddToCart} disabled={addToCart.isPending || outOfStock}>
                {outOfStock ? 'Out of stock' : 'Add to cart'}
              </button>

              <button
                type="button"
                className="button secondary"
                onClick={async () => {
                  if (requireLogin()) return;
                  await saveToggle.run();
                }}
                disabled={saveToggle.isPending}
              >
                {product.isSaved ? 'Remove from saved' : 'Save for later'}
              </button>

              <Link className="button secondary" to="/cart">
                View cart
              </Link>
            </div>

            <Notice kind="error">{saveToggle.error}</Notice>
          </article>
        )}
      </Status>
    </section>
  );
}
