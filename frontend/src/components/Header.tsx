import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShoppingBag, User, LogOut } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth';
import { Button, Badge } from '../ui';
import { StaggerContainer } from '../ui/Typography';

export function Header() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: api.cart,
    enabled: isAuthenticated,
    staleTime: 15_000,
    retry: false,
  });

  const navLinks = [
    { href: '/collections', label: 'Collections' },
    { href: '/products', label: 'Products' },
    { href: '/jobs', label: 'Jobs' },
    { href: '/talent', label: 'Talent' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] bg-[var(--color-cream)] border-b border-[var(--color-pearl-dark)]">
      <div className="container-medium flex items-center justify-between h-16 lg:h-20 gap-4">
        <Link to="/" className="font-display font-semibold text-[var(--text-title)] text-[var(--color-ink)] shrink-0" aria-label="Apparel Dotz Home">
          Apparel Dotz
        </Link>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          <StaggerContainer stagger={0.05}>
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                className={({ isActive }) => `
                  text-[var(--text-caption)] font-medium uppercase tracking-wider
                  transition-colors duration-[var(--duration-fast)]
                  ${isActive
                    ? 'text-[var(--color-ink)]'
                    : 'text-[var(--color-mid-gray)] hover:text-[var(--color-ink)]'
                  }
                `}
              >
                {link.label}
              </NavLink>
            ))}
          </StaggerContainer>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link to="/cart" className="relative p-2 rounded-[var(--radius-md)] text-[var(--color-mid-gray)] hover:text-[var(--color-ink)] hover:bg-[var(--color-pearl)] transition-colors" aria-label="Shopping cart">
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            {isAuthenticated && cart?.itemCount && (
              <Badge variant="default" size="sm" className="-top-1 -right-1 absolute">
                {cart.itemCount}
              </Badge>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<User className="w-4 h-4" />}
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                aria-expanded={isUserMenuOpen}
                aria-haspopup="true"
              >
                {user?.displayName || user?.email || 'Account'}
              </Button>

              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-48 bg-white border border-[var(--color-pearl-dark)] rounded-[var(--radius-lg)] shadow-[var(--shadow-elevated)] py-2 z-[var(--z-dropdown)]"
                    role="menu"
                  >
                    <div className="px-4 py-2 border-b border-[var(--color-pearl)]">
                      <p className="text-[var(--text-caption-sm)] font-medium text-[var(--color-charcoal)] truncate">{user?.displayName || user?.email}</p>
                      <p className="text-[var(--text-micro)] text-[var(--color-warm-gray)] truncate">{user?.email}</p>
                    </div>
                    <NavLink
                      to="/account"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-[var(--text-caption)] text-[var(--color-charcoal)] hover:bg-[var(--color-pearl)]"
                      role="menuitem"
                    >
                      <User className="w-4 h-4" />
                      Account
                    </NavLink>
                    {isAdmin && (
                      <NavLink
                        to="/admin"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-[var(--text-caption)] text-[var(--color-charcoal)] hover:bg-[var(--color-pearl)]"
                        role="menuitem"
                      >
                        <User className="w-4 h-4" />
                        Admin
                      </NavLink>
                    )}
                    <hr className="my-2 border-[var(--color-pearl)]" />
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        setIsUserMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-[var(--text-caption)] text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]"
                      role="menuitem"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink to="/login" className="text-[var(--text-caption)] font-medium text-[var(--color-mid-gray)] hover:text-[var(--color-ink)] transition-colors">
                Sign in
              </NavLink>
              <Button size="sm">
                <NavLink to="/register" onClick={() => {}}>Create account</NavLink>
              </Button>
            </div>
          )}

          <button
            type="button"
            className="lg:hidden p-2 rounded-[var(--radius-md)] text-[var(--color-mid-gray)] hover:text-[var(--color-ink)] hover:bg-[var(--color-pearl)] transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-[var(--color-pearl-dark)] bg-[var(--color-cream)] overflow-hidden"
          >
            <nav className="p-4 space-y-3" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => `
                    block px-3 py-2 rounded-[var(--radius-md)] font-medium
                    ${isActive
                      ? 'bg-[var(--color-ink)] text-[var(--color-cream)]'
                      : 'text-[var(--color-charcoal)] hover:bg-[var(--color-pearl)]'
                    }
                  `}
                >
                  {link.label}
                </NavLink>
              ))}
              {isAuthenticated && (
                <>
                  <NavLink to="/orders" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-[var(--radius-md)] font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-pearl)]">
                    Orders
                  </NavLink>
                  <NavLink to="/account" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-[var(--radius-md)] font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-pearl)]">
                    Account
                  </NavLink>
                  {isAdmin && (
                    <NavLink to="/admin" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-[var(--radius-md)] font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-pearl)]">
                      Admin
                    </NavLink>
                  )}
                  <hr className="border-[var(--color-pearl)] my-2" />
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-[var(--radius-md)] font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]"
                  >
                    Sign out
                  </button>
                </>
              )}
              {!isAuthenticated && (
                <div className="flex flex-col gap-2 pt-2">
                  <NavLink to="/login" onClick={() => setIsMobileMenuOpen(false)} className="text-center text-[var(--color-mid-gray)] hover:text-[var(--color-ink)]">
                    Sign in
                  </NavLink>
                  <Button className="w-full">
                    <NavLink to="/register" onClick={() => {}}>Create account</NavLink>
                  </Button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}