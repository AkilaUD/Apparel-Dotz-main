import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { Pager, ProductImage, Status, formatMoney } from '../components';
import type { ProductFilters } from '../types';

const PAGE_SIZE = 12;

export default function Products() {
  const [params, setParams] = useSearchParams();

  // The URL is the source of truth so filters survive a refresh and can be shared as a link.
  const filters: ProductFilters = {
    search: params.get('search') ?? undefined,
    category: params.get('category') ?? undefined,
    collectionId: params.get('collectionId') ? Number(params.get('collectionId')) : undefined,
    minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
    maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
    featuredOnly: params.get('featuredOnly') === 'true',
    page: params.get('page') ? Number(params.get('page')) : 1,
    pageSize: PAGE_SIZE,
  };

  const [searchDraft, setSearchDraft] = useState(filters.search ?? '');

  // Keep the box in step when the URL changes from elsewhere (e.g. a collection link).
  useEffect(() => setSearchDraft(filters.search ?? ''), [filters.search]);

  const { data: facets } = useQuery({
    queryKey: ['facets'],
    queryFn: api.facets,
    staleTime: 60_000,
  });

  const { data, isLoading, error, isFetching } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => api.products(filters),
  });

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    // Any filter change invalidates the current page number.
    if (!('page' in changes)) next.delete('page');
    setParams(next, { replace: true });
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    update({ search: searchDraft.trim() || null });
  }

  const hasFilters = Boolean(
    filters.search || filters.category || filters.collectionId || filters.minPrice || filters.maxPrice || filters.featuredOnly,
  );

  return (
    <section>
      <h1>Products</h1>

      <form className="filters" onSubmit={submitSearch} role="search">
        <div className="field">
          <label htmlFor="product-search">Search</label>
          <input
            id="product-search"
            value={searchDraft}
            onChange={event => setSearchDraft(event.target.value)}
            placeholder="Search products"
          />
        </div>

        <div className="field">
          <label htmlFor="product-category">Category</label>
          <select
            id="product-category"
            value={filters.category ?? ''}
            onChange={event => update({ category: event.target.value || null })}
          >
            <option value="">All categories</option>
            {facets?.categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="product-collection">Collection</label>
          <select
            id="product-collection"
            value={filters.collectionId ?? ''}
            onChange={event => update({ collectionId: event.target.value || null })}
          >
            <option value="">All collections</option>
            {facets?.collections.map(collection => (
              <option key={collection.id} value={collection.id}>
                {collection.name}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="product-min-price">Min price</label>
          <input
            id="product-min-price"
            type="number"
            min={0}
            step="1"
            value={filters.minPrice ?? ''}
            onChange={event => update({ minPrice: event.target.value || null })}
          />
        </div>

        <div className="field">
          <label htmlFor="product-max-price">Max price</label>
          <input
            id="product-max-price"
            type="number"
            min={0}
            step="1"
            value={filters.maxPrice ?? ''}
            onChange={event => update({ maxPrice: event.target.value || null })}
          />
        </div>

        <div className="field field-inline">
          <input
            id="product-featured"
            type="checkbox"
            checked={Boolean(filters.featuredOnly)}
            onChange={event => update({ featuredOnly: event.target.checked ? 'true' : null })}
          />
          <label htmlFor="product-featured">Featured only</label>
        </div>

        <div className="filter-actions">
          <button type="submit">Search</button>
          {hasFilters && (
            <button type="button" className="button secondary" onClick={() => setParams({}, { replace: true })}>
              Clear
            </button>
          )}
        </div>
      </form>

      <Status
        isLoading={isLoading}
        error={error ? String((error as Error).message) : undefined}
        isEmpty={!isLoading && !data?.items.length}
        emptyText="No products match these filters."
      >
        <>
          {isFetching && !isLoading && <p className="status">Updating…</p>}
          <p className="muted" role="status">
            {data?.totalCount ?? 0} product{(data?.totalCount ?? 0) === 1 ? '' : 's'} found
          </p>
          <div className="grid">
            {data?.items.map(product => (
              <article className="card" key={product.id}>
                <ProductImage src={product.imageUrl} alt={product.name} />
                <h2>{product.name}</h2>
                <p className="muted">
                  {product.collectionName} · {product.category}
                </p>
                <p className="price">
                  {formatMoney(product.price)}
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <s className="muted"> {formatMoney(product.compareAtPrice)}</s>
                  )}
                </p>
                {product.isSaved && <span className="badge">Saved</span>}
                <Link to={`/products/${product.id}`}>View details</Link>
              </article>
            ))}
          </div>
          <Pager
            page={data?.page ?? 1}
            totalPages={data?.totalPages ?? 1}
            onChange={page => update({ page: String(page) })}
          />
        </>
      </Status>
    </section>
  );
}
