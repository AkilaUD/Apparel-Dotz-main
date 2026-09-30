import {Heart, Menu, Search, ShoppingBag, Star, X} from 'lucide-react';
import {createContext, useContext, useEffect, useMemo, useState, type ButtonHTMLAttributes, type FormEvent, type ReactNode} from 'react';
import {Link, NavLink, useLocation, useNavigate} from 'react-router-dom';
import {repository} from '../data/repository';
import type {Product, ToastType} from '../types';

type Toast = { id: number; message: string; type: ToastType };
type ToastContextValue = { notify: (message: string, type?: ToastType) => void };
const ToastContext = createContext<ToastContextValue>({notify: () => undefined});

export function ToastProvider({children}: {children: ReactNode}) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const notify = (message: string, type: ToastType = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(items => [...items, {id, message, type}]);
    window.setTimeout(() => setToasts(items => items.filter(item => item.id !== id)), 3200);
  };
  const value = useMemo(() => ({notify}), []);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map(toast => <div className={`toast ${toast.type}`} key={toast.id}>{toast.message}</div>)}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

export function useDemoState() {
  const [state, setState] = useState(repository.getState());
  useEffect(() => repository.subscribe(() => setState(repository.getState())), []);
  return state;
}

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Apparel Dotz`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', `Apparel Dotz — ${title}`);
  }, [title]);
}

export function SafeImage({src, alt, className = ''}: {src: string; alt: string; className?: string}) {
  const [failed, setFailed] = useState(!src);
  return failed
    ? <div className={`image-fallback ${className}`} role="img" aria-label={alt}>{alt.slice(0, 2).toUpperCase()}</div>
    : <img className={className} src={src} alt={alt} onError={() => setFailed(true)} loading="lazy" />;
}

const btnVariants = {
  primary: 'btn-primary',
  outline: 'btn-outline',
  text: 'btn-text',
  light: 'btn-light'
} as const;

export function Button({children, variant = 'primary', icon, className = '', ...props}: {children: ReactNode; variant?: keyof typeof btnVariants; icon?: ReactNode; className?: string} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`btn ${btnVariants[variant]} ${className}`.trim()} {...props}>{icon}{children}</button>;
}

export function SectionTitle({eyebrow, title, children}: {eyebrow?: string; title: string; children?: ReactNode}) {
  return (
    <div className="section-title">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function AppShell({children}: {children: ReactNode}) {
  const [menu, setMenu] = useState(false);
  const state = useDemoState();
  const session = repository.auth.session();
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const navLinks = [['/', 'Home'], ['/about', 'About'], ['/collections', 'Collections'], ['/products', 'Products'], ['/jobs', 'Jobs'], ['/talent', 'Talent'], ['/services', 'Services'], ['/contact', 'Contact']];
  const savedCount = state.savedProducts.length + state.savedJobs.length + state.savedTalent.length;
  const bagCount = repository.cartCount();

  useEffect(() => { setMenu(false); }, [location.pathname]);

  return (
    <>
      <header className="site-header">
        <div className="header-bar">
          <Link to="/" className="logo" onClick={() => setMenu(false)}>APPAREL DOTZ</Link>
          <button className="mobile-menu" type="button" onClick={() => setMenu(value => !value)} aria-label="Toggle menu" aria-expanded={menu}>
            {menu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        <nav className={menu ? 'site-nav open' : 'site-nav'} aria-label="Main navigation">
          {navLinks.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenu(false)}>{label}</NavLink>
          ))}
          <div className="nav-utilities">
            <Link className="saved-link" to="/saved" onClick={() => setMenu(false)}>
              <Heart size={16} /> Saved {savedCount > 0 && <span>{savedCount}</span>}
            </Link>
            <Link className="bag-link" to="/bag" onClick={() => setMenu(false)}>
              <ShoppingBag size={17} /> Bag {bagCount > 0 && <span>{bagCount}</span>}
            </Link>
            {session
              ? <NavLink to={session.role === 'Admin' ? '/admin' : '/account'} onClick={() => setMenu(false)}>{session.role === 'Admin' ? 'Admin' : 'Account'}</NavLink>
              : <NavLink to="/login" onClick={() => setMenu(false)}>Login</NavLink>}
          </div>
        </nav>
      </header>
      <main>{children}</main>
      {!isAuthPage && (
        <footer className="site-footer">
          <div>
            <Link to="/" className="logo">APPAREL DOTZ</Link>
            <p>One connected platform for the people, products, and possibilities shaping apparel.</p>
          </div>
          <div><h4>Explore</h4><Link to="/collections">Collections</Link><Link to="/products">Products</Link><Link to="/services">Services</Link></div>
          <div><h4>Connect</h4><Link to="/contact">Contact</Link><Link to="/jobs">Career hub</Link><Link to="/talent">Talent network</Link></div>
          <div><h4>Demo</h4><Link to="/counter">Counter</Link><Link to="/weather">Weather</Link><Link to="/admin">Admin</Link></div>
          <small>Copyright 2026 Apparel Dotz. Premium apparel ecosystem demo.</small>
        </footer>
      )}
    </>
  );
}

export function PageHero({eyebrow, title, subtitle, image}: {eyebrow?: string; title: string; subtitle?: string; image?: string}) {
  return (
    <section
      className="page-hero"
      style={image ? {backgroundImage: `linear-gradient(to top, rgba(0,0,0,.55) 0%, transparent 60%), url(${image})`} : undefined}
    >
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {subtitle && <p className="hero-subtitle">{subtitle}</p>}
      </div>
    </section>
  );
}

export function ProductCard({product, onQuick}: {product: Product; onQuick?: () => void}) {
  const state = useDemoState();
  const {notify} = useToast();
  const saved = state.savedProducts.includes(product.id);
  return (
    <article className="product-card">
      <Link className="product-image" to={`/products/${product.id}`}>
        <SafeImage src={product.imageUrl} alt={product.name} />
      </Link>
      <div className="product-info">
        <div className="card-kicker">
          <span>{product.collectionName || product.category}</span>
          <button className="save-button" onClick={() => { const active = repository.save('products', product.id); notify(active ? 'Product saved.' : 'Product removed from saved.'); }} aria-label={saved ? 'Unsave product' : 'Save product'}>
            <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
        <h3><Link to={`/products/${product.id}`}>{product.name}</Link></h3>
        <p>{product.description}</p>
        <div className="price-row"><strong>${product.price}</strong>{product.originalPrice && <del className="text-ash">${product.originalPrice}</del>}</div>
        <div className="rating"><Rating value={product.rating} /><span>{product.reviews} reviews</span></div>
        <div className="card-actions">
          {onQuick && <Button variant="outline" onClick={onQuick}>Quick view</Button>}
          <Button onClick={() => { repository.addCart(product.id); notify('Added to bag.'); }}>Add to bag</Button>
        </div>
      </div>
    </article>
  );
}

export function Rating({value}: {value: number}) {
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {Array.from({length: 5}, (_, index) => <Star key={index} size={15} fill={index < Math.round(value) ? 'currentColor' : 'none'} />)}
    </span>
  );
}

export function Modal({children, onClose, title}: {children: ReactNode; onClose: () => void; title: string}) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <section className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={event => event.stopPropagation()}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close"><X size={20} /></button>
        <h2>{title}</h2>
        {children}
      </section>
    </div>
  );
}

export function EmptyState({title, text}: {title: string; text: string}) {
  return (
    <div className="empty-state">
      <Search size={24} />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export function Field({label, error, children}: {label: string; error?: string; children: ReactNode}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}

export function formValues(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget));
}

export function Protected({children}: {children: ReactNode}) {
  const navigate = useNavigate();
  const isAdmin = repository.auth.session()?.role === 'Admin';
  useEffect(() => { if (!isAdmin) navigate('/login', {replace: true}); }, [isAdmin, navigate]);
  return isAdmin ? <>{children}</> : null;
}

export function AccountProtected({children}: {children: ReactNode}) {
  const navigate = useNavigate();
  const session = repository.auth.session();
  useEffect(() => { if (!session) navigate('/login', {replace: true}); }, [session, navigate]);
  return session ? <>{children}</> : null;
}
