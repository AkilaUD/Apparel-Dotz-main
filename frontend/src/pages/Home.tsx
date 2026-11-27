import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { formatMoney } from '../components';
import { Section, Container, Grid, StaggerContainer, Display, Body, Headline, Reveal } from '../ui';

export default function Home() {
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
      {/* Hero Section */}
      <Section variant="wide" padding="xl" id="hero">
        <Container size="medium">
          <StaggerContainer stagger={0.1} delay={0.1}>
            <Display level={1} weight="semibold" className="text-balance">
              Apparel Dotz connects products, suppliers, jobs, and talent.
            </Display>
            <Body size="lg" muted lead className="mt-6 max-w-2xl text-pretty">
              {facets
                ? `${facets.collections.length} collections and ${facets.categories.length} categories, priced from ${formatMoney(facets.minPrice)}.`
                : 'Browse the live catalog, hiring board, and talent network.'}
            </Body>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="inline-flex items-center justify-center font-medium rounded-[var(--radius-md)] transition-colors duration-[var(--duration-fast)] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--color-accents)] focus-visible:outline-offset-2 bg-[var(--color-ink)] text-[var(--color-cream)] border-[var(--color-ink)] hover:bg-[var(--color-charcoal-soft)] hover:border-[var(--color-charcoal-soft)] px-8 py-3 text-lg gap-2"
              >
                Browse products
              </Link>
              <Link
                to="/jobs"
                className="inline-flex items-center justify-center font-medium rounded-[var(--radius-md)] transition-colors duration-[var(--duration-fast)] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--color-accents)] focus-visible:outline-offset-2 bg-transparent text-[var(--color-charcoal)] border-[var(--color-pearl-dark)] hover:bg-[var(--color-pearl)] hover:border-[var(--color-warm-gray)] px-8 py-3 text-lg gap-2"
              >
                Explore jobs
              </Link>
            </div>
          </StaggerContainer>
        </Container>
      </Section>

      {/* Featured Products */}
      {featured?.items.length && (
        <Section variant="medium" padding="lg" id="featured">
          <Container size="medium">
            <StaggerContainer stagger={0.08}>
              <Headline level={2} className="mb-10">Featured</Headline>
              <Grid columns={4} gap="lg" className="reveal-base">
                {featured.items.map((product, index) => (
                  <Reveal key={product.id} delay={index * 0.1} distance={30} direction="up">
                    <article className="group">
                      <div className="aspect-[4/3] bg-[var(--color-pearl)] rounded-[var(--radius-lg)] overflow-hidden mb-4 relative">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[var(--color-pearl)] text-[var(--color-warm-gray)] font-display text-4xl">
                            {product.name.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <h3 className="font-display font-medium text-[var(--text-title)] text-[var(--color-charcoal)] mb-1 group-hover:text-[var(--color-accents)] transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-[var(--text-caption)] text-[var(--color-mid-gray)] mb-2">{product.category}</p>
                      <p className="font-semibold text-[var(--text-body)] text-[var(--color-charcoal)]">{formatMoney(product.price)}</p>
                      <Link
                        to={`/products/${product.id}`}
                        className="inline-flex items-center gap-1 mt-3 text-[var(--text-caption)] font-medium text-[var(--color-accents)] hover:text-[var(--color-accents-hover)] transition-colors group"
                      >
                        View details
                        <span className="transition-transform group-hover:translate-x-1">→</span>
                      </Link>
                    </article>
                  </Reveal>
                ))}
              </Grid>
            </StaggerContainer>
          </Container>
        </Section>
      )}

      {/* Open Roles */}
      {jobs?.items.length && (
        <Section variant="medium" padding="lg" id="jobs" className="bg-[var(--color-cream-dark)]">
          <Container size="medium">
            <StaggerContainer stagger={0.08}>
              <Headline level={2} className="mb-10">Open roles</Headline>
              <Grid columns={3} gap="lg" className="reveal-base">
                {jobs.items.map((job, index) => (
                  <Reveal key={job.id} delay={index * 0.1} distance={30} direction="up">
                    <article className="p-6 bg-white border border-[var(--color-pearl-dark)] rounded-[var(--radius-lg)] hover:border-[var(--color-accents)] hover:shadow-[var(--shadow-card)] transition-all duration-300">
                      <h3 className="font-display font-medium text-[var(--text-title)] text-[var(--color-charcoal)] mb-2">{job.title}</h3>
                      <p className="text-[var(--text-caption)] text-[var(--color-mid-gray)] mb-4 flex items-center gap-1">
                        <span>{job.location}</span>
                        <span className="text-[var(--color-pearl-dark)]">·</span>
                        <span>{job.jobType}</span>
                      </p>
                      <Link
                        to={`/jobs/${job.id}`}
                        className="inline-flex items-center gap-1 text-[var(--text-caption)] font-medium text-[var(--color-accents)] hover:text-[var(--color-accents-hover)] transition-colors group"
                      >
                        View role
                        <span className="transition-transform group-hover:translate-x-1">→</span>
                      </Link>
                    </article>
                  </Reveal>
                ))}
              </Grid>
              <div className="mt-10 text-center">
                <Link
                  to="/jobs"
                  className="inline-flex items-center justify-center font-medium rounded-[var(--radius-md)] transition-colors duration-[var(--duration-fast)] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--color-accents)] focus-visible:outline-offset-2 bg-transparent text-[var(--color-charcoal)] border-[var(--color-pearl-dark)] hover:bg-[var(--color-pearl)] hover:border-[var(--color-warm-gray)] px-5 py-2.5 text-base gap-2"
                >
                  View all roles
                </Link>
              </div>
            </StaggerContainer>
          </Container>
        </Section>
      )}
    </>
  );
}