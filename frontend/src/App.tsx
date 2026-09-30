import {FormEvent, useEffect, useState} from 'react';
import {Link, Navigate, Route, Routes, useNavigate, useParams} from 'react-router-dom';
import {api, auth, setSession} from './api';
import type {Collection, Job, Page, Product, Session} from './types';

function useAsync<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError('');
    loader()
      .then(value => live && setData(value))
      .catch(err => live && setError(err instanceof Error ? err.message : 'Unable to load data.'))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, deps);

  return {data, loading, error};
}

function Shell() {
  return (
    <div>
      <header className="site-header">
        <Link className="brand" to="/">Apparel Dotz</Link>
        <nav>
          <Link to="/collections">Collections</Link>
          <Link to="/products">Products</Link>
          <Link to="/jobs">Jobs</Link>
          <Link to="/talent">Talent</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/admin">Admin</Link>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/services" element={<Services />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/talent" element={<Talent />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/counter" element={<Counter />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/admin/*" element={<Protected><Admin /></Protected>} />
        </Routes>
      </main>
      <footer>Premium apparel sourcing, collections, talent, and production support.</footer>
    </div>
  );
}

function Home() {
  return (
    <section className="hero">
      <p>Premium fashion network</p>
      <h1>Apparel Dotz connects products, suppliers, jobs, and talent.</h1>
      <p>Use this frontend with the .NET API backend for live catalog, hiring, contact, and admin workflows.</p>
      <div className="actions">
        <Link className="button" to="/products">Browse products</Link>
        <Link className="button secondary" to="/jobs">Explore jobs</Link>
      </div>
    </section>
  );
}

function About() {
  return <Page title="About Apparel Dotz" text="A fashion-focused platform for apparel discovery, sourcing partnerships, and industry opportunities." />;
}

function Services() {
  return <Page title="Services" text="Supplier matching, product development support, production planning, career visibility, and brand growth services." />;
}

function Collections() {
  const {data, loading, error} = useAsync(() => api.collections(), []);
  return (
    <section>
      <h1>Collections</h1>
      <Status loading={loading} error={error} empty={!data?.length} />
      <div className="grid">
        {data?.map(collection => (
          <article className="card" key={collection.id}>
            <h2>{collection.name}</h2>
            <p>{collection.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Products() {
  const [query, setQuery] = useState('');
  const {data, loading, error} = useAsync(() => api.products(query ? `?search=${encodeURIComponent(query)}` : ''), [query]);
  return (
    <section>
      <h1>Products</h1>
      <input aria-label="Search products" placeholder="Search products" value={query} onChange={event => setQuery(event.target.value)} />
      <Status loading={loading} error={error} empty={!data?.items.length} />
      <div className="grid">
        {data?.items.map(product => (
          <article className="card" key={product.id}>
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <p>{product.category} · ${product.price.toFixed(2)}</p>
            <Link to={`/products/${product.id}`}>View details</Link>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProductDetail() {
  const id = Number(useParams().id);
  const {data, loading, error} = useAsync(() => api.product(id), [id]);
  return (
    <section>
      <Status loading={loading} error={error} empty={!data} />
      {data && (
        <article className="detail">
          <p>{data.category}</p>
          <h1>{data.name}</h1>
          <p>{data.description}</p>
          <strong>${data.price.toFixed(2)}</strong>
        </article>
      )}
    </section>
  );
}

function Jobs() {
  const [query, setQuery] = useState('');
  const {data, loading, error} = useAsync(() => api.jobs(query ? `?search=${encodeURIComponent(query)}` : ''), [query]);
  return (
    <section>
      <h1>Jobs</h1>
      <input aria-label="Search jobs" placeholder="Search jobs" value={query} onChange={event => setQuery(event.target.value)} />
      <Status loading={loading} error={error} empty={!data?.items.length} />
      <div className="grid">
        {data?.items.map(job => (
          <article className="card" key={job.id}>
            <h2>{job.title}</h2>
            <p>{job.location} · {job.type}</p>
            <p>{job.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Talent() {
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api.talent(Object.fromEntries(form));
    setMessage('Talent application submitted.');
    event.currentTarget.reset();
  }
  return <SimpleForm title="Talent" message={message} onSubmit={submit} fields={['name', 'email', 'specialization', 'experience']} />;
}

function Contact() {
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api.contact(Object.fromEntries(form));
    setMessage('Message submitted.');
    event.currentTarget.reset();
  }
  return <SimpleForm title="Contact" message={message} onSubmit={submit} fields={['name', 'email', 'subject', 'message']} />;
}

function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      const session = await api.login(Object.fromEntries(new FormData(event.currentTarget))) as Session;
      setSession(session);
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    }
  }
  return <AuthForm title="Login" error={error} onSubmit={submit} />;
}

function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      const session = await api.register(Object.fromEntries(new FormData(event.currentTarget))) as Session;
      setSession(session);
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    }
  }
  return <AuthForm title="Register" error={error} onSubmit={submit} includeName />;
}

function Admin() {
  const {data: contacts} = useAsync(() => api.adminContacts(), []);
  const {data: talent} = useAsync(() => api.adminTalent(), []);
  return (
    <section>
      <h1>Admin</h1>
      <div className="grid">
        <article className="card"><h2>Contacts</h2><p>{contacts?.length ?? 0} messages</p></article>
        <article className="card"><h2>Talent</h2><p>{talent?.length ?? 0} applications</p></article>
        <article className="card"><h2>Products</h2><Link to="/products">Manage through API endpoints</Link></article>
      </div>
    </section>
  );
}

function Protected({children}: {children: JSX.Element}) {
  return auth() ? children : <Navigate to="/login" replace />;
}

function Counter() {
  const [count, setCount] = useState(0);
  return <section><h1>Counter</h1><button onClick={() => setCount(count + 1)}>Current count: {count}</button></section>;
}

function Weather() {
  const rows = ['Freezing', 'Bracing', 'Warm', 'Balmy', 'Hot'];
  return <section><h1>Weather</h1><div className="grid">{rows.map((summary, index) => <article className="card" key={summary}><h2>{summary}</h2><p>{20 + index * 4}°C</p></article>)}</div></section>;
}

function Page({title, text}: {title: string; text: string}) {
  return <section><h1>{title}</h1><p>{text}</p></section>;
}

function Status({loading, error, empty}: {loading: boolean; error: string; empty: boolean}) {
  if (loading) return <p className="status">Loading...</p>;
  if (error) return <p className="status error">{error}</p>;
  if (empty) return <p className="status">No records found.</p>;
  return null;
}

function SimpleForm({title, message, fields, onSubmit}: {title: string; message: string; fields: string[]; onSubmit: (event: FormEvent<HTMLFormElement>) => void}) {
  return (
    <section>
      <h1>{title}</h1>
      <form onSubmit={onSubmit}>
        {fields.map(field => <input key={field} name={field} required placeholder={field} aria-label={field} />)}
        <button type="submit">Submit</button>
      </form>
      {message && <p className="status success">{message}</p>}
    </section>
  );
}

function AuthForm({title, error, includeName, onSubmit}: {title: string; error: string; includeName?: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void}) {
  return (
    <section>
      <h1>{title}</h1>
      <form onSubmit={onSubmit}>
        {includeName && <input name="name" required placeholder="Name" aria-label="Name" />}
        <input name="email" type="email" required placeholder="Email" aria-label="Email" />
        <input name="password" type="password" required placeholder="Password" aria-label="Password" />
        <button type="submit">{title}</button>
      </form>
      {error && <p className="status error">{error}</p>}
    </section>
  );
}

export default Shell;
