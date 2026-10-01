import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';

function useCartCurrency(): string {
  const { data } = useQuery({
    queryKey: ['cart'],
    queryFn: api.cart,
    staleTime: 60_000,
    retry: false,
  });
  return data?.currency ?? 'USD';
}

export function Footer() {
  const currency = useCartCurrency();

  const footerLinks = {
    Shop: [
      { href: '/products', label: 'All Products' },
      { href: '/collections', label: 'Collections' },
      { href: '/products?category=Tops', label: 'Tops' },
      { href: '/products?category=Bottoms', label: 'Bottoms' },
      { href: '/products?category=Outerwear', label: 'Outerwear' },
    ],
    Company: [
      { href: '/jobs', label: 'Jobs' },
      { href: '/talent', label: 'Talent' },
      { href: '/contact', label: 'Contact' },
    ],
    Support: [
      { href: '/orders', label: 'Track Order' },
      { href: '/account', label: 'My Account' },
      { href: '/contact', label: 'Help Center' },
    ],
    Legal: [
      { href: '/contact', label: 'Privacy Policy' },
      { href: '/contact', label: 'Terms of Service' },
      { href: '/contact', label: 'Cookie Policy' },
    ],
  };

  return (
    <footer className="bg-[var(--color-charcoal)] text-[var(--color-cream)] pt-16 lg:pt-20 pb-12" role="contentinfo">
      <div className="container-medium">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12 mb-12 lg:mb-16">
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-display font-medium text-[var(--text-caption)] uppercase tracking-wider mb-4">
                {category}
              </h3>
              <ul className="space-y-3" role="list">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-[var(--text-caption)] text-[var(--color-pearl-dark)] hover:text-[var(--color-accents)] transition-colors duration-[var(--duration-fast)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--color-charcoal-soft)] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[var(--text-caption)] text-[var(--color-warm-gray)]">
            All prices are quoted in {currency}.
          </p>

          <p className="text-[var(--text-caption)] text-[var(--color-warm-gray)] text-center md:text-right">
            Premium apparel sourcing, collections, talent, and production support.
          </p>

          <div className="flex items-center gap-6 text-[var(--color-warm-gray)]">
            <a href="#" className="hover:text-[var(--color-accents)] transition-colors" aria-label="Instagram">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-3.584-.069-4.849-.149-3.225-1.664-4.771-4.919-4.919-1.266-.058-1.644-.07-4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.058-1.28.072-1.689.072-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </a>
            <a href="#" className="hover:text-[var(--color-accents)] transition-colors" aria-label="Twitter">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
            </a>
            <a href="#" className="hover:text-[var(--color-accents)] transition-colors" aria-label="LinkedIn">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 6a2 2 0 100-4 2 2 0 000 4z"/></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}