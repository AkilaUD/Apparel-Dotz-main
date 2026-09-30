import {ArchiveRestore, Eye, LogOut, Pencil, Plus, RotateCcw, Trash2} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {Link, Navigate, NavLink, Route, Routes, useNavigate} from 'react-router-dom';
import {Button, EmptyState, Field, Modal, Protected, SafeImage, formValues, useDemoState, usePageTitle, useToast} from '../components/Common';
import {repository} from '../data/repository';
import type {Collection, ContactMessage, Job, Product, TalentApplication, User} from '../types';

const tabs = [
  ['overview', '/admin', 'Overview'],
  ['products', '/admin/products', 'Products'],
  ['collections', '/admin/collections', 'Collections'],
  ['jobs', '/admin/jobs', 'Jobs'],
  ['contact', '/admin/contact', 'Contact'],
  ['talent', '/admin/talent', 'Talent'],
  ['users', '/admin/users', 'Users']
];

export function Admin() {
  return <Protected><AdminShell /></Protected>;
}

function AdminShell() {
  usePageTitle('Admin');
  const navigate = useNavigate();
  const {notify} = useToast();
  function logout() {
    repository.auth.logout();
    notify('Logged out.');
    navigate('/');
  }
  return <main className="admin-layout"><aside><Link className="logo" to="/">APPAREL DOTZ</Link><p className="eyebrow">ADMIN WORKSPACE</p>{tabs.map(([, to, label]) => <NavLink key={to} to={to} end={to === '/admin'}>{label}</NavLink>)}<Button variant="outline" icon={<LogOut size={16} />} onClick={logout}>Sign out</Button><Button variant="text" icon={<RotateCcw size={16} />} onClick={() => { repository.reset(); notify('Demo data reset.'); }}>Reset demo data</Button></aside><section className="admin-main"><Routes><Route index element={<Overview />} /><Route path="products" element={<ProductsAdmin />} /><Route path="collections" element={<CollectionsAdmin />} /><Route path="jobs" element={<JobsAdmin />} /><Route path="contact" element={<ContactAdmin />} /><Route path="talent" element={<TalentAdmin />} /><Route path="users" element={<UsersAdmin />} /><Route path="*" element={<Navigate to="/admin" replace />} /></Routes></section></main>;
}

function AdminHeader({title, action}: {title: string; action?: React.ReactNode}) {
  return <div className="section-heading-row admin-header"><div><p className="eyebrow">PRIVATE WORKSPACE</p><h1>{title}</h1></div><div className="card-actions"><Link className="btn btn-outline" to="/">View site</Link>{action}</div></div>;
}

function Overview() {
  const state = useDemoState();
  const activeProducts = state.products.filter(item => item.status === 'active').length;
  const activeJobs = state.jobs.filter(item => item.status === 'active').length;
  const unread = state.contacts.filter(item => !item.isRead).length;
  const newApplications = state.applications.filter(item => !item.isReviewed).length;
  const quoteRequests = state.quoteRequests.length;
  const bookings = state.bookings.length;
  return <><AdminHeader title="Admin overview" /><div className="admin-metrics">{[['Active products', activeProducts], ['Active jobs', activeJobs], ['Unread messages', unread], ['New applications', newApplications], ['Bag items', repository.cartCount()], ['Quote requests', quoteRequests], ['Bookings', bookings], ['Local users', state.users.length]].map(([label, value]) => <div className="metric" key={label}><p className="eyebrow">{label}</p><strong>{value}</strong></div>)}</div><div className="admin-dashboard-grid"><section className="admin-panel"><h2>Recent contacts</h2>{state.contacts.slice(0, 4).length ? state.contacts.slice(0, 4).map(item => <p key={item.id}><strong>{item.firstName} {item.lastName}</strong><span>{item.subject}</span></p>) : <EmptyState title="No contacts yet" text="Contact form submissions appear here." />}</section><section className="admin-panel"><h2>Recent applications</h2>{state.applications.slice(0, 4).length ? state.applications.slice(0, 4).map(item => <p key={item.id}><strong>{item.name}</strong><span>{item.skills}</span></p>) : <EmptyState title="No applications yet" text="Job and talent applications appear here." />}</section><section className="admin-panel"><h2>Quote requests</h2>{state.quoteRequests.slice(0, 4).length ? state.quoteRequests.slice(0, 4).map(item => <p key={item.id}><strong>{item.name}</strong><span>{item.email} · ${item.subtotal.toFixed(2)}</span></p>) : <EmptyState title="No quote requests" text="Bag quote requests appear here." />}</section><section className="admin-panel"><h2>Recent bookings</h2>{state.bookings.slice(0, 4).length ? state.bookings.slice(0, 4).map(item => <p key={item.id}><strong>{item.name}</strong><span>{item.service}</span></p>) : <EmptyState title="No bookings yet" text="Service consultation bookings appear here." />}</section><section className="admin-panel"><h2>Quick links</h2><div className="quick-links"><Link to="/admin/products">Manage products</Link><Link to="/admin/jobs">Manage jobs</Link><Link to="/admin/contact">Review contacts</Link><Link to="/admin/users">Manage users</Link></div></section></div></>;
}

function ProductsAdmin() {
  const state = useDemoState();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const items = state.products.filter(item => `${item.name} ${item.category} ${item.collectionName}`.toLowerCase().includes(search.toLowerCase()));
  return <><AdminHeader title="Products" action={<Button icon={<Plus size={16} />} onClick={() => setEditing(emptyProduct())}>Add product</Button>} /><SearchBox value={search} onChange={setSearch} label="Search products" />{items.length ? <table><thead><tr><th>Product</th><th>Price</th><th>Collection</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td><span className="table-title"><SafeImage src={item.imageUrl} alt={item.name} />{item.name}</span></td><td>${item.price}</td><td>{item.collectionName}</td><td><Status value={item.status} /></td><td><RowActions status={item.status} onEdit={() => setEditing(item)} onArchive={() => repository.admin.archive('products', item.id)} onRestore={() => repository.admin.restore('products', item.id)} /></td></tr>)}</tbody></table> : <EmptyState title="No products found" text="Create or restore products to populate this table." />}{editing && <ProductEditor product={editing} onClose={() => setEditing(null)} />}</>;
}

function ProductEditor({product, onClose}: {product: Product; onClose: () => void}) {
  const state = useDemoState();
  const {notify} = useToast();
  function submit(event: FormEvent<HTMLFormElement>) {
    const data = formValues(event);
    repository.admin.upsertProduct({id: product.id, name: String(data.name), description: String(data.description), price: Number(data.price), originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined, imageUrl: String(data.imageUrl), category: String(data.category), collectionId: Number(data.collectionId), material: String(data.material), colors: String(data.colors).split(',').map(item => item.trim()).filter(Boolean), sizes: String(data.sizes).split(',').map(item => item.trim()).filter(Boolean), rating: product.rating, reviews: product.reviews, status: product.status});
    notify('Product saved.');
    onClose();
  }
  return <Modal title={product.id ? 'Edit product' : 'Create product'} onClose={onClose}><form className="form-grid" onSubmit={submit}><Field label="Name"><input required name="name" defaultValue={product.name} /></Field><Field label="Description"><textarea required name="description" defaultValue={product.description} rows={4} /></Field><div className="form-row"><Field label="Price"><input required type="number" name="price" defaultValue={product.price} /></Field><Field label="Original price"><input type="number" name="originalPrice" defaultValue={product.originalPrice} /></Field></div><Field label="Image URL"><input name="imageUrl" defaultValue={product.imageUrl} /></Field><div className="form-row"><Field label="Category"><input required name="category" defaultValue={product.category} /></Field><Field label="Collection"><select name="collectionId" defaultValue={product.collectionId}>{state.collections.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></Field></div><Field label="Material"><input name="material" defaultValue={product.material} /></Field><div className="form-row"><Field label="Colors"><input name="colors" defaultValue={product.colors.join(', ')} /></Field><Field label="Sizes"><input name="sizes" defaultValue={product.sizes.join(', ')} /></Field></div><Button>Save product</Button></form></Modal>;
}

function CollectionsAdmin() {
  const state = useDemoState();
  const [editing, setEditing] = useState<Collection | null>(null);
  return <><AdminHeader title="Collections" action={<Button icon={<Plus size={16} />} onClick={() => setEditing({id: 0, name: '', description: '', imageUrl: '', itemCount: '0 items', mood: 'New', status: 'active'})}>Add collection</Button>} /><table><thead><tr><th>Collection</th><th>Items</th><th>Mood</th><th>Status</th><th>Actions</th></tr></thead><tbody>{state.collections.map(item => <tr key={item.id}><td><span className="table-title"><SafeImage src={item.imageUrl} alt={item.name} />{item.name}</span></td><td>{item.itemCount}</td><td>{item.mood}</td><td><Status value={item.status} /></td><td><RowActions status={item.status} onEdit={() => setEditing(item)} onArchive={() => repository.admin.archive('collections', item.id)} onRestore={() => repository.admin.restore('collections', item.id)} /></td></tr>)}</tbody></table>{editing && <CollectionEditor collection={editing} onClose={() => setEditing(null)} />}</>;
}

function CollectionEditor({collection, onClose}: {collection: Collection; onClose: () => void}) {
  const {notify} = useToast();
  function submit(event: FormEvent<HTMLFormElement>) {
    const data = formValues(event);
    repository.admin.upsertCollection({id: collection.id, name: String(data.name), description: String(data.description), imageUrl: String(data.imageUrl), itemCount: String(data.itemCount), mood: String(data.mood), status: collection.status});
    notify('Collection saved.');
    onClose();
  }
  return <Modal title={collection.id ? 'Edit collection' : 'Create collection'} onClose={onClose}><form className="form-grid" onSubmit={submit}><Field label="Name"><input required name="name" defaultValue={collection.name} /></Field><Field label="Description"><textarea required name="description" defaultValue={collection.description} rows={4} /></Field><Field label="Image URL"><input name="imageUrl" defaultValue={collection.imageUrl} /></Field><div className="form-row"><Field label="Item count"><input name="itemCount" defaultValue={collection.itemCount} /></Field><Field label="Mood"><input name="mood" defaultValue={collection.mood} /></Field></div><Button>Save collection</Button></form></Modal>;
}

function JobsAdmin() {
  const state = useDemoState();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Job | null>(null);
  const items = state.jobs.filter(item => `${item.title} ${item.company} ${item.category}`.toLowerCase().includes(search.toLowerCase()));
  return <><AdminHeader title="Jobs" action={<Button icon={<Plus size={16} />} onClick={() => setEditing(emptyJob())}>Add job</Button>} /><SearchBox value={search} onChange={setSearch} label="Search jobs" />{items.length ? <table><thead><tr><th>Role</th><th>Location</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td><b>{item.title}</b><small>{item.company}</small></td><td>{item.location}</td><td>{item.jobType}</td><td><Status value={item.status} /></td><td><RowActions status={item.status} onEdit={() => setEditing(item)} onArchive={() => repository.admin.archive('jobs', item.id)} onRestore={() => repository.admin.restore('jobs', item.id)} /></td></tr>)}</tbody></table> : <EmptyState title="No jobs found" text="Create or restore jobs to populate this table." />}{editing && <JobEditor job={editing} onClose={() => setEditing(null)} />}</>;
}

function JobEditor({job, onClose}: {job: Job; onClose: () => void}) {
  const {notify} = useToast();
  function submit(event: FormEvent<HTMLFormElement>) {
    const data = formValues(event);
    repository.admin.upsertJob({id: job.id, title: String(data.title), company: String(data.company), description: String(data.description), location: String(data.location), jobType: String(data.jobType), category: String(data.category), salary: String(data.salary), experience: String(data.experience), tags: String(data.tags).split(',').map(item => item.trim()).filter(Boolean), postedAt: job.postedAt || 'Just now', imageUrl: String(data.imageUrl), status: job.status});
    notify('Job saved.');
    onClose();
  }
  return <Modal title={job.id ? 'Edit job' : 'Create job'} onClose={onClose}><form className="form-grid" onSubmit={submit}><Field label="Title"><input required name="title" defaultValue={job.title} /></Field><Field label="Company"><input required name="company" defaultValue={job.company} /></Field><Field label="Description"><textarea required name="description" defaultValue={job.description} rows={4} /></Field><div className="form-row"><Field label="Location"><input required name="location" defaultValue={job.location} /></Field><Field label="Type"><input required name="jobType" defaultValue={job.jobType} /></Field></div><div className="form-row"><Field label="Category"><input required name="category" defaultValue={job.category} /></Field><Field label="Salary"><input required name="salary" defaultValue={job.salary} /></Field></div><Field label="Experience"><input name="experience" defaultValue={job.experience} /></Field><Field label="Tags"><input name="tags" defaultValue={job.tags.join(', ')} /></Field><Field label="Image URL"><input name="imageUrl" defaultValue={job.imageUrl} /></Field><Button>Save job</Button></form></Modal>;
}

function ContactAdmin() {
  const state = useDemoState();
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<ContactMessage | null>(null);
  const items = state.contacts.filter(item => filter === 'all' || (filter === 'unread' ? !item.isRead : item.isRead));
  return <><AdminHeader title="Contact messages" /><div className="filters compact"><select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All messages</option><option value="unread">Unread</option><option value="read">Read</option></select></div>{items.length ? <table><thead><tr><th>Message</th><th>Subject</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td><b>{item.firstName} {item.lastName}</b><small>{item.email}</small></td><td>{item.subject}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td><Status value={item.isRead ? 'read' : 'unread'} /></td><td><Button variant="text" icon={<Eye size={16} />} onClick={() => setView(item)}>View</Button><Button variant="text" onClick={() => repository.admin.readContact(item.id)}>Mark read</Button></td></tr>)}</tbody></table> : <EmptyState title="No contact messages" text="Submissions from the contact page appear here." />}{view && <Modal title={view.subject} onClose={() => setView(null)}><p><strong>{view.firstName} {view.lastName}</strong> - {view.email}</p><p>{view.phone || 'No phone provided'}</p><p>{view.message}</p><Button onClick={() => { repository.admin.readContact(view.id); setView(null); }}>Mark read</Button></Modal>}</>;
}

function TalentAdmin() {
  const state = useDemoState();
  const [search, setSearch] = useState('');
  const [view, setView] = useState<TalentApplication | null>(null);
  const items = state.applications.filter(item => `${item.name} ${item.email} ${item.skills}`.toLowerCase().includes(search.toLowerCase()));
  return <><AdminHeader title="Talent applications" /><SearchBox value={search} onChange={setSearch} label="Search applications" />{items.length ? <table><thead><tr><th>Applicant</th><th>Skills</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td><b>{item.name}</b><small>{item.email}</small></td><td>{item.skills}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td><Status value={item.isReviewed ? 'reviewed' : 'new'} /></td><td><Button variant="text" icon={<Eye size={16} />} onClick={() => setView(item)}>View</Button><Button variant="text" onClick={() => repository.admin.reviewTalent(item.id)}>Review</Button></td></tr>)}</tbody></table> : <EmptyState title="No applications" text="Job and talent forms will create local applications here." />}{view && <Modal title={view.name} onClose={() => setView(null)}><p>{view.note || 'No additional note provided.'}</p><dl className="detail-list"><dt>Email</dt><dd>{view.email}</dd><dt>Phone</dt><dd>{view.phone || 'Not provided'}</dd><dt>Portfolio</dt><dd>{view.portfolio || 'Not provided'}</dd><dt>Skills</dt><dd>{view.skills}</dd><dt>Experience</dt><dd>{view.experience || 'Not provided'}</dd></dl><Button onClick={() => { repository.admin.reviewTalent(view.id); setView(null); }}>Mark reviewed</Button></Modal>}</>;
}

function UsersAdmin() {
  const state = useDemoState();
  const [editing, setEditing] = useState<User | null>(null);
  return <><AdminHeader title="Users" action={<Button icon={<Plus size={16} />} onClick={() => setEditing({id: 0, name: '', email: '', role: 'User', active: true, createdAt: new Date().toISOString()})}>Add user</Button>} /><table><thead><tr><th>User</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>{state.users.map(user => <tr key={user.id}><td><b>{user.name}</b><small>{user.email}</small></td><td>{user.role}</td><td><Status value={user.active ? 'active' : 'inactive'} /></td><td>{new Date(user.createdAt).toLocaleDateString()}</td><td><Button variant="text" icon={<Pencil size={16} />} onClick={() => setEditing(user)}>Edit</Button>{user.email !== 'admin@appareldotz.demo' && <Button variant="text" icon={<Trash2 size={16} />} onClick={() => repository.admin.removeUser(user.id)}>Remove</Button>}</td></tr>)}</tbody></table>{editing && <UserEditor user={editing} onClose={() => setEditing(null)} />}</>;
}

function UserEditor({user, onClose}: {user: User; onClose: () => void}) {
  const {notify} = useToast();
  function submit(event: FormEvent<HTMLFormElement>) {
    const data = formValues(event);
    repository.admin.upsertUser({id: user.id, name: String(data.name), email: String(data.email), role: String(data.role) as User['role'], active: data.active === 'on', createdAt: user.createdAt || new Date().toISOString()});
    notify('User saved.');
    onClose();
  }
  return <Modal title={user.id ? 'Edit user' : 'Create user'} onClose={onClose}><form className="form-grid" onSubmit={submit}><Field label="Name"><input required name="name" defaultValue={user.name} /></Field><Field label="Email"><input required type="email" name="email" defaultValue={user.email} /></Field><Field label="Role"><select name="role" defaultValue={user.role}><option>User</option><option>Admin</option></select></Field><label className="checkbox-row"><input type="checkbox" name="active" defaultChecked={user.active} /> Active</label><Button>Save user</Button></form></Modal>;
}

function SearchBox({value, onChange, label}: {value: string; onChange: (value: string) => void; label: string}) {
  return <div className="admin-toolbar"><input aria-label={label} placeholder={label} value={value} onChange={event => onChange(event.target.value)} /></div>;
}

function Status({value}: {value: string}) {
  return <span className={`status-pill ${value}`}>{value}</span>;
}

function RowActions({status, onEdit, onArchive, onRestore}: {status: string; onEdit: () => void; onArchive: () => void; onRestore: () => void}) {
  const {notify} = useToast();
  return <div className="table-actions"><Button variant="text" icon={<Pencil size={16} />} onClick={onEdit}>Edit</Button>{status === 'active' ? <Button variant="text" icon={<ArchiveRestore size={16} />} onClick={() => { onArchive(); notify('Archived.'); }}>Archive</Button> : <Button variant="text" icon={<ArchiveRestore size={16} />} onClick={() => { onRestore(); notify('Restored.'); }}>Restore</Button>}</div>;
}

const emptyProduct = (): Product => ({id: 0, name: '', description: '', price: 99, imageUrl: '', category: "Women's Wear", collectionId: 1, rating: 5, reviews: 0, material: '', colors: [], sizes: [], status: 'active'});
const emptyJob = (): Job => ({id: 0, title: '', company: '', description: '', location: 'Colombo, Sri Lanka', jobType: 'Full Time', category: 'Production', salary: 'LKR 80,000', experience: '2+ years', tags: [], postedAt: 'Just now', imageUrl: '', status: 'active'});
