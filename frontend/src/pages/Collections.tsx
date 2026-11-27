import { useQuery } from '@tanstack/react-query';
import { api } from '../api';

export default function Collections() {
  const { data } = useQuery({
    queryKey: ['collections'],
    queryFn: () => api.collections(true),
    staleTime: 60_000,
  });

  return (
    <section className="container-medium py-12 lg:py-16">
      <header className="mb-12">
        <h1 className="font-display font-medium tracking-tight text-[var(--color-charcoal)] text-[var(--text-headline)] mb-4">
          Collections
        </h1>
        <p className="text-[var(--text-body)] text-[var(--color-mid-gray)] max-w-2xl">
          Curated selections of apparel organized by season, style, and occasion.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" role="list">
        {data?.map(collection => (
          <article key={collection.id} className="bg-white border border-[var(--color-pearl-dark)] rounded-[var(--radius-lg)] overflow-hidden hover:shadow-[var(--shadow-card)] transition-shadow duration-300 flex flex-col h-full">
            <div className="aspect-[4/3] bg-[var(--color-pearl)] overflow-hidden relative">
              {collection.imageUrl ? (
                <img
                  src={collection.imageUrl}
                  alt={collection.name}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[var(--color-pearl)] text-[var(--color-warm-gray)] font-display text-4xl">
                  {collection.name.slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <div className="p-6 flex flex-col flex-1">
              <h3 className="font-display font-medium text-[var(--text-title)] text-[var(--color-charcoal)] mb-2">
                {collection.name}
              </h3>
              {collection.description && (
                <p className="text-[var(--text-body)] text-[var(--color-mid-gray)] mb-3 line-clamp-3">
                  {collection.description}
                </p>
              )}
              <p className="text-[var(--text-caption)] text-[var(--color-mid-gray)] mb-4">
                {collection.products.length} product{collection.products.length === 1 ? '' : 's'}
              </p>
              <div className="flex flex-col gap-2 mt-auto pt-4 border-t border-[var(--color-pearl)]">
                <a
                  href={`/products?collectionId=${collection.id}`}
                  className="text-[var(--text-caption)] font-medium text-[var(--color-accents)] hover:text-[var(--color-accents-hover)] transition-colors group inline-flex items-center gap-1"
                >
                  Browse collection
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </a>
                {collection.products.slice(0, 3).map(product => (
                  <a
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="text-[var(--text-caption-sm)] text-[var(--color-mid-gray)] hover:text-[var(--color-charcoal)] transition-colors flex items-center gap-1"
                  >
                    {product.name} · {product.price !== undefined ? `${product.price}` : ''}
                  </a>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}