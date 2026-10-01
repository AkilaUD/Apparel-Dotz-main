import { type ReactElement } from 'react';
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './auth';
import { ToastProvider } from './ui/Toast';
import Account from './pages/Account';
import Admin from './pages/Admin';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Collections from './pages/Collections';
import Contact from './pages/Contact';
import Home from './pages/Home';
import JobDetail from './pages/JobDetail';
import Jobs from './pages/Jobs';
import Login from './pages/Login';
import Orders from './pages/Orders';
import ProductDetail from './pages/ProductDetail';
import Products from './pages/Products';
import Register from './pages/Register';
import Talent from './pages/Talent';
import { Header } from './components/Header';
import { Footer } from './components/Footer';

/** Requires any signed-in user, remembering where they were headed. */
function RequireAuth({ children }: { children: ReactElement }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

/** Requires the Admin role specifically. A signed-in non-admin gets 403, not a login bounce. */
function RequireAdmin({ children }: { children: ReactElement }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();

  if (isLoading) return <div className="status">Checking your access…</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (!isAdmin) {
    return (
      <section className="detail">
        <h1>403 — Not permitted</h1>
        <p>Your account does not have access to this area.</p>
        <Link className="button" to="/">
          Back to home
        </Link>
      </section>
    );
  }
  return children;
}

function NotFound() {
  return (
    <section className="detail">
      <h1>404 — Page not found</h1>
      <p>The page you requested does not exist.</p>
      <Link className="button" to="/">
        Back to home
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col bg-[var(--color-cream)]">
        <AnimatePresence mode="wait" initial={false}>
          <Header />
        </AnimatePresence>

        <main id="main" className="flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/jobs/:id" element={<JobDetail />} />
              <Route path="/talent" element={<Talent />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/cart"
                element={
                  <RequireAuth>
                    <Cart />
                  </RequireAuth>
                }
              />
              <Route
                path="/checkout"
                element={
                  <RequireAuth>
                    <Checkout />
                  </RequireAuth>
                }
              />
              <Route
                path="/orders"
                element={
                  <RequireAuth>
                    <Orders />
                  </RequireAuth>
                }
              />
              <Route
                path="/account"
                element={
                  <RequireAuth>
                    <Account />
                  </RequireAuth>
                }
              />
              <Route
                path="/admin"
                element={
                  <RequireAdmin>
                    <Admin />
                  </RequireAdmin>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AnimatePresence>
        </main>

        <AnimatePresence mode="wait" initial={false}>
          <Footer />
        </AnimatePresence>
      </div>
    </ToastProvider>
  );
}