import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { formatMoney } from '../components';

export default function Home() {
  // Facets give the hero real numbers from the catalog instead of hard-coded marketing copy.
  const { data: facets } = useQuery({
    queryKey: ['facets'],
    queryFn: api.facets,
    staleTime: 60_000,
  });

  const { data: featured } = useQuery({
    queryKey: ['products', { featuredOnly: true, pageSize: 4 }],
    queryFn: () => api.products({ featuredOnly: true, pageSize: 4 }),
    staleTime: 60_000,
  });

  const { data: jobs } = useQuery({
    queryKey: ['jobs', { pageSize: 3 }],
    queryFn: () => api.jobs({ pageSize: 3 }),
    staleTime: 60_000,
  });

  return (
    <>
      <section className="hero">
        <p>Premium fashion network</p>
        <h1>Apparel Dotz connects products, suppliers, jobs, and talent.</h1>
        <p>
          {facets
            ? `${facets.collections.length} collections and ${facets.categories.length} categories, priced from ${formatMoney(facets.minPrice)}.`
            : 'Browse the live catalog, hiring board, and talent network.'}
        </p>
        <div className="actions">
          <Link className="button" to="/products">
            Browse products
          </Link>
          <Link className="button secondary" to="/jobs">
            Explore jobs
          </Link>
        </div>
      </section>

      {featured?.items.length ? (
        <section>
          <h2>Featured</h2>
          <div className="grid">
            {featured.items.map(product => (
              <article className="card" key={product.id}>
                <h3>{product.name}</h3>
                <p className="muted">{product.category}</p>
                <p className="price">{formatMoney(product.price)}</p>
                <Link to={`/products/${product.id}`}>View details</Link>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {jobs?.items.length ? (
        <section>
          <h2>Open roles</h2>
          <div className="grid">
            {jobs.items.map(job => (
              <article className="card" key={job.id}>
                <h3>{job.title}</h3>
                <p className="muted">
                  {job.location} · {job.jobType}
                </p>
                <Link to={`/jobs/${job.id}`}>View role</Link>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
