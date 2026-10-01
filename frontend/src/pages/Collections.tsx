import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { ProductImage, Status, formatMoney } from '../components';

export default function Collections() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['collections'],
    queryFn: () => api.collections(true),
    staleTime: 60_000,
  });

  return (
    <section>
      <h1>Collections</h1>
      <Status
        isLoading={isLoading}
        error={error ? String((error as Error).message) : undefined}
        isEmpty={!isLoading && !data?.length}
      >
        <div className="grid">
          {data?.map(collection => (
            <article className="card" key={collection.id}>
              <ProductImage src={collection.imageUrl} alt={collection.name} />
              <h2>{collection.name}</h2>
              {collection.description && <p>{collection.description}</p>}
              <p className="muted">
                {collection.products.length} product{collection.products.length === 1 ? '' : 's'}
              </p>
              <div className="card-links">
                <Link to={`/products?collectionId=${collection.id}`}>Browse collection</Link>
                {collection.products.slice(0, 3).map(product => (
                  <Link key={product.id} to={`/products/${product.id}`}>
                    {product.name} · {formatMoney(product.price)}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Status>
    </section>
  );
}
