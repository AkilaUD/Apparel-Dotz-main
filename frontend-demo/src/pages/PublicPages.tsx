import {BriefcaseBusiness, Check, Clock, Factory, MapPin, Minus, Package, Plus, Search, Settings, ShieldCheck, Sparkles, Trash2, Truck, UserRound} from 'lucide-react';
import {useEffect, useState, type FormEvent, type ReactNode} from 'react';
import {Link, useNavigate, useParams, useSearchParams} from 'react-router-dom';
import {AccountProtected, Button, EmptyState, Field, Modal, PageHero, ProductCard, Rating, SafeImage, SectionTitle, formValues, useDemoState, usePageTitle, useToast} from '../components/Common';
import {repository} from '../data/repository';
import type {Job, Product, TalentProfile} from '../types';

const heroPhoto = 'https://images.pexels.com/photos/994523/pexels-photo-994523.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop';
const sectionIcons = [Factory, Settings, Truck, BriefcaseBusiness, UserRound, ShieldCheck];
const jobIcons = [Factory, Sparkles, BriefcaseBusiness, ShieldCheck, Package, Settings];

export function Home() {
  usePageTitle('Home');
  const navigate = useNavigate();
  const state = useDemoState();
  const [solution, setSolution] = useState('All Solutions');
  const [searchTerm, setSearchTerm] = useState('');
  const supplierTerms: Record<string, string> = {Fabrics: 'Fabric', Trims: 'Trims', Packaging: 'Packaging'};
  const filteredSuppliers = supplierTerms[solution] ? state.suppliers.filter(item => item.category.includes(supplierTerms[solution]) || item.specialties.some(tag => tag.includes(supplierTerms[solution]))) : state.suppliers;
  const solutions = ['All Solutions', 'Fabrics', 'Trims', 'Packaging', 'Manufacturing', 'Technology', 'Jobs'];
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    if (solution !== 'All Solutions') params.set('type', solution);
    navigate(`/search?${params.toString()}`);
  }
  return (
    <>
      <section className="home-hero" style={{backgroundImage: `linear-gradient(to top, rgba(0,0,0,.55) 0%, transparent 60%), url(${heroPhoto})`}}>
        <div className="container hero-content">
          <p className="eyebrow">YOUR COMPLETE APPAREL ECOSYSTEM</p>
          <h1>Everything apparel. <em>One platform.</em></h1>
          <p>Connect with trusted suppliers, manufacturers, technology partners, and skilled professionals in one premium demo experience.</p>
          <form className="home-search" onSubmit={submitSearch}>
            <select aria-label="Solution type" value={solution} onChange={event => setSolution(event.target.value)}>{solutions.map(item => <option key={item}>{item}</option>)}</select>
            <input aria-label="Search the apparel network" placeholder="Search suppliers, products, jobs, or services" value={searchTerm} onChange={event => setSearchTerm(event.target.value)} />
            <Button icon={<Search size={18} />}>Search</Button>
          </form>
          <div className="quick-filters">{solutions.map(item => <button className={item === solution ? 'active' : ''} key={item} onClick={() => setSolution(item)}>{item}</button>)}</div>
        </div>
      </section>
      <section className="section">
        <SectionTitle eyebrow="EVERYTHING YOU NEED" title="Powering the future of apparel"><p>From concept to creation, from talent to technology, every major reference block is represented here with local demo behavior.</p></SectionTitle>
        <div className="solution-grid">{['Suppliers and materials', 'Manufacturing', 'Technology solutions', 'Logistics and supply chain', 'Career opportunities', 'HR and professional services'].map((title, index) => {
          const Icon = sectionIcons[index];
          return <article className="solution-card" key={title}><Icon size={24} /><h3>{title}</h3><p>{['Find verified suppliers for fabrics, trims, and accessories.', 'Connect with quality manufacturers and production partners.', 'Modernize apparel workflows with the right technology.', 'Coordinate movement from source to delivery.', 'Discover opportunities across apparel roles.', 'Build stronger teams with industry specialists.'][index]}</p><Link to={index === 4 ? '/jobs' : '/services'}>Explore</Link></article>;
        })}</div>
      </section>
      <section className="section muted-band">
        <SectionTitle eyebrow="FEATURED SUPPLIERS" title="Trusted partners for better sourcing" />
        <div className="supplier-grid">{filteredSuppliers.map(item => <article className="supplier-card" key={item.id}><SafeImage src={item.imageUrl} alt={item.name} /><div><div className="supplier-card-header"><h3>{item.name}</h3><span className="trust-score">{item.trustScore}</span></div><p>{item.category}</p><p className="muted"><MapPin size={15} /> {item.location}</p><div className="tags">{item.specialties.map(tag => <span key={tag}>{tag}</span>)}</div><div className="rating"><Rating value={item.rating} /><span>{item.reviews} reviews</span></div><div className="card-actions"><Link className="btn btn-primary" to="/contact">Request quote</Link><Link className="btn btn-outline" to={`/suppliers/${item.id}`}>View profile</Link></div></div></article>)}</div>
      </section>
      <section className="dark-section"><div className="container"><SectionTitle eyebrow="WHY APPAREL DOTZ" title="Built for the industry, by the industry" /><div className="stats-grid">{[['2,500+', 'Verified suppliers'], ['50+', 'Countries covered'], ['10K+', 'Active users'], ['98%', 'Customer satisfaction']].map(([value, label]) => <div className="stat" key={label}><strong>{value}</strong><span>{label}</span></div>)}</div></div></section>
      <section className="section"><div className="section-heading-row"><SectionTitle eyebrow="CAREER HUB" title="Latest apparel jobs" /><Link className="text-link" to="/jobs">View all jobs</Link></div><div className="job-grid">{state.jobs.slice(0, 3).map(job => <JobCard key={job.id} job={job} />)}</div></section>
    </>
  );
}

export function About() {
  usePageTitle('About');
  const state = useDemoState();
  return <><PageHero eyebrow="OUR STORY" title="Connecting the world of apparel" subtitle="A platform for suppliers, brands, professionals, and partners who want the industry to move with more clarity." image="https://images.pexels.com/photos/3738087/pexels-photo-3738087.jpeg?auto=compress&cs=tinysrgb&w=1600&h=800&fit=crop" /><section className="section split-section"><div><p className="eyebrow">WHO WE ARE</p><h2>More than a platform. <em>A connected apparel community.</em></h2></div><div><p>Apparel Dotz brings together the complete apparel ecosystem, from suppliers and manufacturers to technology providers and talented professionals.</p><p>Our mission is to make the industry more connected, transparent, and practical for everyone building inside it.</p></div></section><section className="section muted-band"><SectionTitle eyebrow="OUR VALUES" title="What guides the network" /><div className="values-grid">{['Connection', 'Quality', 'Innovation', 'Impact'].map((title, index) => <article key={title}><strong>{String(index + 1).padStart(2, '0')}</strong><h3>{title}</h3><p>{['The best work happens when the right people and businesses meet.', 'Every partner, product, and service should meet a high standard.', 'Modern apparel needs better tools and sharper collaboration.', 'A stronger industry should benefit people, brands, and communities.'][index]}</p></article>)}</div></section><section className="section"><SectionTitle eyebrow="TEAM" title="People behind the platform" /><div className="team-grid">{state.team.map(member => <article className="team-card" key={member.id}><SafeImage src={member.imageUrl} alt={member.name} /><h3>{member.name}</h3><p>{member.role}</p><span>{member.summary}</span></article>)}</div></section><section className="section cta-band"><p className="eyebrow">OUR MISSION</p><h2>Build a better apparel industry together.</h2><Link className="btn btn-primary" to="/contact">Partner with us</Link></section></>;
}

export function Collections() {
  usePageTitle('Collections');
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const {notify} = useToast();
  const state = useDemoState();
  return <><PageHero eyebrow="CURATED COLLECTIONS" title="Style that speaks for itself" subtitle="Curated fashion collections that define modern elegance." image="https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=1600&h=800&fit=crop" /><section className="section"><div className="featured-collection"><SafeImage src="https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=900&h=680&fit=crop" alt="Spring summer collection" /><div><p className="eyebrow">NEW COLLECTION</p><h2>Spring/Summer 2026</h2><p>Vibrant colors, lightweight fabrics, and contemporary silhouettes built for a modern lifestyle.</p><div className="mini-features"><span>Floral prints</span><span>Light fabrics</span><span>Fresh colors</span></div><Link className="btn btn-primary" to="/products">Explore collection</Link></div></div><SectionTitle eyebrow="EXPLORE THE EDIT" title="Find your expression" /><div className="collection-grid">{state.collections.filter(item => item.status === 'active').map(item => <Link className="collection-card" key={item.id} to={`/products?collection=${item.id}`}><SafeImage src={item.imageUrl} alt={item.name} /><div><p className="eyebrow">{item.itemCount}</p><h3>{item.name}</h3><p>{item.description}</p><span>{item.mood}</span></div></Link>)}</div></section><section className="section muted-band"><SectionTitle title="Why our collections stand out" /><div className="feature-grid">{['Thoughtfully curated', 'Seasonal updates', 'Premium materials', 'Inclusive sizing'].map((title, index) => <article key={title}><Check size={22} /><h3>{title}</h3><p>{['Each collection is curated by design and production specialists.', 'Fresh collections arrive around seasonal demand and trend changes.', 'Fabric, trim, and finishing choices are treated as core quality signals.', 'The reference experience includes inclusive sizing support.'][index]}</p></article>)}</div></section><section className="section style-guide"><div><p className="eyebrow">STYLE GUIDE</p><h2>Collection pieces designed to move from day to night.</h2><p>Versatile basics, statement pieces, and perfect accessories help every edit feel complete.</p></div><SafeImage src="https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?auto=compress&cs=tinysrgb&w=900&h=680&fit=crop" alt="Collection style guide" /></section><section className="newsletter-band"><h2>Be first to know</h2>{done ? <p>Subscription saved locally.</p> : <form onSubmit={event => { event.preventDefault(); repository.newsletter(email); setDone(true); notify('Newsletter subscription saved.'); }}><input required type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="Enter your email address" aria-label="Newsletter email" /><Button>Subscribe</Button></form>}</section></>;
}

export function Products() {
  usePageTitle('Products');
  const [params] = useSearchParams();
  const collectionParam = Number(params.get('collection') || 0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Categories');
  const [collectionId, setCollectionId] = useState(collectionParam);
  const [price, setPrice] = useState('all');
  const [sort, setSort] = useState('featured');
  const [page, setPage] = useState(1);
  const [quick, setQuick] = useState<Product>();
  const state = useDemoState();
  useEffect(() => { setCollectionId(collectionParam); setPage(1); }, [collectionParam]);
  const range = price === 'under150' ? {max: 150} : price === '150to250' ? {min: 150, max: 250} : price === 'over250' ? {min: 250} : {};
  const result = repository.products({search, category, collectionId: collectionId || undefined, sort, page, pageSize: 6, cumulative: true, ...range});
  return <><PageHero eyebrow="THE COLLECTION" title="Pieces with purpose" subtitle="Premium fashion pieces crafted for the discerning individual." image="https://images.pexels.com/photos/1884584/pexels-photo-1884584.jpeg?auto=compress&cs=tinysrgb&w=1600&h=800&fit=crop" /><section className="filter-bar-section"><div className="container filters"><input aria-label="Search products" placeholder="Search products" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} /><select value={category} onChange={event => { setCategory(event.target.value); setPage(1); }}><option>All Categories</option><option>Women's Wear</option><option>Men's Wear</option><option>Accessories</option><option>Footwear</option><option>Formal Wear</option></select><select value={collectionId} onChange={event => { setCollectionId(Number(event.target.value)); setPage(1); }}><option value={0}>All Collections</option>{state.collections.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select><select value={price} onChange={event => setPrice(event.target.value)}><option value="all">All Prices</option><option value="under150">Under $150</option><option value="150to250">$150 to $250</option><option value="over250">Over $250</option></select><select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="low">Price low to high</option><option value="high">Price high to low</option><option value="rating">Top rated</option></select></div></section><section className="section"><div className="section-heading-row"><p>{result.total} products found</p><Button variant="text" onClick={() => { setSearch(''); setCategory('All Categories'); setCollectionId(0); setPrice('all'); setSort('featured'); }}>Reset filters</Button></div>{result.items.length ? <div className="products-grid">{result.items.map(product => <ProductCard key={product.id} product={product} onQuick={() => setQuick(product)} />)}</div> : <EmptyState title="No products found" text="Try a different category, collection, price range, or search term." />}{result.page < result.totalPages && <div className="center"><Button variant="outline" onClick={() => setPage(page + 1)}>Load more products</Button></div>}</section>{quick && <ProductQuickView product={quick} onClose={() => setQuick(undefined)} />}</>;
}

function ProductQuickView({product, onClose}: {product: Product; onClose: () => void}) {
  const {notify} = useToast();
  return <Modal title={product.name} onClose={onClose}><div className="quick-view"><SafeImage src={product.imageUrl} alt={product.name} /><div><p>{product.description}</p><p className="modal-price">${product.price}</p><p><strong>Material:</strong> {product.material}</p><p><strong>Sizes:</strong> {product.sizes.join(', ')}</p><div className="card-actions"><Button onClick={() => { repository.addCart(product.id); notify('Added to bag.'); }}>Add to bag</Button><Link className="btn btn-outline" to={`/products/${product.id}`}>View details</Link></div></div></div></Modal>;
}

export function ProductDetail() {
  usePageTitle('Product Detail');
  const {id} = useParams();
  const product = repository.product(Number(id));
  const {notify} = useToast();
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  if (!product) return <main className="section"><EmptyState title="Product not found" text="The selected product does not exist in this demo data." /></main>;
  const current = product;
  const related = repository.relatedProducts(current);
  const selectedSize = size || current.sizes[0];
  const selectedColor = color || current.colors[0];
  function addToBag() {
    repository.addCart(current.id, {size: selectedSize, color: selectedColor});
    notify('Added to bag.');
  }
  return <><main className="section product-detail"><SafeImage src={current.imageUrl} alt={current.name} /><div><p className="eyebrow">{current.category}</p><h1>{current.name}</h1><p>{current.description}</p><p className="modal-price">${current.price}</p><div className="rating"><Rating value={current.rating} /><span>{current.reviews} reviews</span></div><div className="product-options"><div className="option-row"><span>Color</span><div className="option-pills">{current.colors.map(item => <button className={selectedColor === item ? 'active' : ''} key={item} type="button" onClick={() => setColor(item)}>{item}</button>)}</div></div><div className="option-row"><span>Size</span><div className="option-pills">{current.sizes.map(item => <button className={selectedSize === item ? 'active' : ''} key={item} type="button" onClick={() => setSize(item)}>{item}</button>)}</div></div></div><dl className="detail-list"><dt>Material</dt><dd>{current.material}</dd><dt>Collection</dt><dd>{current.collectionName}</dd></dl><div className="card-actions"><Button onClick={addToBag}>Add to bag</Button><Button variant="outline" onClick={() => { const active = repository.save('products', current.id); notify(active ? 'Product saved.' : 'Product removed from saved.'); }}>Save product</Button></div></div></main><section className="section"><SectionTitle title="Related products" /><div className="products-grid">{related.map(item => <ProductCard key={item.id} product={item} />)}</div></section></>;
}

export function Services() {
  usePageTitle('Services');
  const state = useDemoState();
  const [done, setDone] = useState(false);
  const {notify} = useToast();
  return <><PageHero eyebrow="WHAT WE OFFER" title="Services that move apparel forward" subtitle="Expert support for every stage of your apparel journey." image="https://images.pexels.com/photos/3738087/pexels-photo-3738087.jpeg?auto=compress&cs=tinysrgb&w=1600&h=800&fit=crop" /><section className="section"><SectionTitle title="The right support, at every step" /><div className="service-grid">{state.services.map(service => <article className="service-card" key={service.id}><SafeImage src={service.imageUrl} alt={service.title} /><h3>{service.title}</h3><p>{service.description}</p><ul>{service.features.map(feature => <li key={feature}><Check size={16} />{feature}</li>)}</ul><div className="service-card-footer"><strong>{service.priceLabel}</strong><Link className="btn btn-primary" to="/contact">Book consultation</Link></div></article>)}</div></section><section className="section muted-band"><SectionTitle eyebrow="HOW IT WORKS" title="A simpler way to get things done" /><div className="process-grid">{['Tell us what you need', 'We find the right fit', 'Make it happen'].map((item, index) => <article key={item}><strong>{String(index + 1).padStart(2, '0')}</strong><h3>{item}</h3><p>{['Share goals, timing, and requirements.', 'Review matching suppliers, talent, or service routes.', 'Coordinate next steps with a clearer operating path.'][index]}</p></article>)}</div></section><section className="section"><SectionTitle eyebrow="CLIENT NOTES" title="What partners say" /><div className="testimonial-grid">{state.testimonials.map(item => <article className="testimonial" key={item.id}><SafeImage src={item.imageUrl} alt={item.author} /><p>{item.quote}</p><h3>{item.author}</h3><span>{item.role}</span></article>)}</div></section><section className="section booking-panel"><div><p className="eyebrow">BOOKING DEMO</p><h2>Ready to elevate your style or supply chain?</h2><p>Submit a local consultation request and see it persist in demo state.</p></div>{done ? <p className="success-message">Booking saved locally.</p> : <form onSubmit={event => { const data = formValues(event); repository.bookService({name: String(data.name), email: String(data.email), service: String(data.service)}); setDone(true); notify('Consultation booking saved.'); }}><Field label="Name"><input required name="name" /></Field><Field label="Email"><input required type="email" name="email" /></Field><Field label="Service"><select name="service">{state.services.map(service => <option key={service.id}>{service.title}</option>)}</select></Field><Button>Book consultation</Button></form>}</section></>;
}

export function Jobs() {
  usePageTitle('Jobs');
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('All Locations');
  const [type, setType] = useState('All Types');
  const [category, setCategory] = useState('All Categories');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Job>();
  const [apply, setApply] = useState<Job>();
  const result = repository.jobs({search, location, type, category, page, pageSize: 4});
  return <><PageHero eyebrow="CAREER HUB" title="Find your dream job in apparel" subtitle="Search opportunities from production to design, quality, supply chain, and technology." image="https://images.pexels.com/photos/3831849/pexels-photo-3831849.jpeg?auto=compress&cs=tinysrgb&w=1600&h=800&fit=crop" /><section className="search-hero"><div className="container job-search"><input placeholder="Job title, keywords, or company" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} /><select value={location} onChange={event => setLocation(event.target.value)}><option>All Locations</option><option>Colombo</option><option>Gampaha</option><option>Kandy</option><option>Ratmalana</option><option>Avissawella</option></select><Button icon={<Search size={18} />}>Search jobs</Button></div></section><section className="section"><SectionTitle eyebrow="BROWSE BY CATEGORY" title="Find your fit" /><div className="category-row">{['Production', 'Design', 'Management', 'Quality Control', 'Supply Chain', 'IT & Technology'].map((item, index) => { const Icon = jobIcons[index]; return <button className={category === item ? 'active' : ''} key={item} onClick={() => { setCategory(category === item ? 'All Categories' : item); setPage(1); }}><Icon size={22} /><h3>{item}</h3><p>{[125, 89, 67, 156, 98, 45][index]} open positions</p></button>; })}</div><div className="filters compact"><select value={type} onChange={event => setType(event.target.value)}><option>All Types</option><option>Full Time</option><option>Contract</option><option>Part Time</option></select><Button variant="text" onClick={() => { setSearch(''); setLocation('All Locations'); setType('All Types'); setCategory('All Categories'); }}>Reset filters</Button></div><div className="section-heading-row"><h2>Latest job opportunities</h2><span>{result.total} jobs found</span></div>{result.items.length ? <div className="job-list">{result.items.map(job => <JobCard key={job.id} job={job} onApply={() => setApply(job)} onDetail={() => setDetail(job)} />)}</div> : <EmptyState title="No jobs found" text="Try another search, location, type, or category." />}<Pagination page={result.page} pages={result.totalPages} setPage={setPage} /></section><JobAlert /><>{detail && <Modal title={detail.title} onClose={() => setDetail(undefined)}><JobDetail job={detail} /><Button onClick={() => { setApply(detail); setDetail(undefined); }}>Apply now</Button></Modal>}{apply && <ApplicationModal job={apply} onClose={() => setApply(undefined)} />}</></>;
}

function JobCard({job, onApply, onDetail}: {job: Job; onApply?: () => void; onDetail?: () => void}) {
  const state = useDemoState();
  const {notify} = useToast();
  const saved = state.savedJobs.includes(job.id);
  return <article className="job-card"><SafeImage src={job.imageUrl} alt={job.company} /><div><p className="eyebrow">{job.company} - {job.location}</p><h3>{job.title}</h3><div className="job-meta"><span>{job.jobType}</span><span>{job.salary}</span><span>{job.experience}</span></div><p>{job.description}</p><div className="tags">{job.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div><div className="job-actions"><Button onClick={onApply}>Apply now</Button><Button variant="outline" onClick={() => { const active = repository.save('jobs', job.id); notify(active ? 'Job saved.' : 'Job removed from saved.'); }}>{saved ? 'Saved' : 'Save job'}</Button>{onDetail && <Button variant="text" onClick={onDetail}>View details</Button>}</div></article>;
}

function JobDetail({job}: {job: Job}) {
  return <div className="detail-list"><p className="detail-block">{job.description}</p><dt>Company</dt><dd>{job.company}</dd><dt>Location</dt><dd>{job.location}</dd><dt>Salary</dt><dd>{job.salary}</dd><dt>Posted</dt><dd>{job.postedAt}</dd></div>;
}

function ApplicationModal({job, talent, onClose}: {job?: Job; talent?: TalentProfile; onClose: () => void}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const {notify} = useToast();
  function submit(event: FormEvent<HTMLFormElement>) {
    const data = formValues(event);
    const nextErrors: Record<string, string> = {};
    if (!data.name) nextErrors.name = 'Name is required.';
    if (!String(data.email || '').includes('@')) nextErrors.email = 'Valid email is required.';
    if (!data.skills) nextErrors.skills = 'Skills are required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    repository.submitApplication({jobId: job?.id, talentId: talent?.id, name: String(data.name), email: String(data.email), phone: String(data.phone || ''), portfolio: String(data.portfolio || ''), skills: String(data.skills), experience: String(data.experience || ''), note: String(data.note || '')});
    notify('Application saved locally.');
    onClose();
  }
  return <Modal title={job ? `Apply for ${job.title}` : `Contact ${talent?.name}`} onClose={onClose}><form className="form-grid" onSubmit={submit}><Field label="Full name" error={errors.name}><input name="name" /></Field><Field label="Email" error={errors.email}><input name="email" type="email" /></Field><Field label="Phone"><input name="phone" /></Field><Field label="Portfolio"><input name="portfolio" /></Field><Field label="Skills" error={errors.skills}><input name="skills" /></Field><Field label="Experience"><input name="experience" /></Field><Field label="Note"><textarea name="note" rows={4} /></Field><Button>Submit</Button></form></Modal>;
}

function JobAlert() {
  const [done, setDone] = useState(false);
  const {notify} = useToast();
  return <section className="newsletter-band"><h2>Never miss a job opportunity</h2>{done ? <p>Job alert saved locally.</p> : <form onSubmit={event => { const data = formValues(event); repository.jobAlert(String(data.email), String(data.category)); setDone(true); notify('Job alert created.'); }}><input required type="email" name="email" placeholder="Email address" /><select name="category"><option>All Categories</option><option>Production</option><option>Design</option><option>Quality Control</option><option>IT & Technology</option></select><Button>Create alert</Button></form>}</section>;
}

export function Talent() {
  usePageTitle('Talent');
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('All Specializations');
  const [experience, setExperience] = useState('All Experience');
  const [location, setLocation] = useState('All Locations');
  const [availability, setAvailability] = useState('All Availability');
  const [page, setPage] = useState(1);
  const [contact, setContact] = useState<TalentProfile>();
  const [view, setView] = useState<TalentProfile>();
  const result = repository.talent({search, specialization, experience, location, availability, page, pageSize: 3});
  return <><PageHero eyebrow="TALENT DATABASE" title="Meet the people behind apparel" subtitle="Find skilled professionals and connect with top talent in the apparel industry." image="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1600&h=800&fit=crop" /><section className="section split-section muted-band"><div><h2>For employers</h2><p>Find candidates from a verified apparel talent pool and move from discovery to conversation quickly.</p><ul className="check-list"><li><Check size={16} />Verified professional profiles</li><li><Check size={16} />Specialized apparel categories</li><li><Check size={16} />Local demo contact workflows</li></ul></div><SafeImage src="https://images.pexels.com/photos/3184639/pexels-photo-3184639.jpeg?auto=compress&cs=tinysrgb&w=900&h=680&fit=crop" alt="Employer collaboration" /></section><section className="filter-bar-section"><div className="container filters"><input placeholder="Search by skills, experience, or designation" value={search} onChange={event => setSearch(event.target.value)} /><select value={specialization} onChange={event => setSpecialization(event.target.value)}><option>All Specializations</option><option>Production Management</option><option>Fashion Design</option><option>Quality Control</option><option>Supply Chain</option></select><select value={experience} onChange={event => setExperience(event.target.value)}><option>All Experience</option><option>5</option><option>6</option><option>7</option><option>8</option></select><select value={location} onChange={event => setLocation(event.target.value)}><option>All Locations</option><option>Colombo</option><option>Gampaha</option><option>Kandy</option><option>Ratmalana</option></select><select value={availability} onChange={event => setAvailability(event.target.value)}><option>All Availability</option><option>Available</option><option>Available in 1 month</option></select></div></section><section className="section"><div className="section-heading-row"><SectionTitle eyebrow="FEATURED TALENT" title="Find your next great hire" /><span>{result.total} professionals found</span></div>{result.items.length ? <div className="talent-list">{result.items.map(profile => <TalentCard key={profile.id} profile={profile} onContact={() => setContact(profile)} onView={() => setView(profile)} />)}</div> : <EmptyState title="No profiles found" text="Try another skill, location, experience, or availability filter." />}<Pagination page={result.page} pages={result.totalPages} setPage={setPage} /></section><section className="section split-section"><SafeImage src="https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=900&h=680&fit=crop" alt="Job seeker profile" /><div><h2>For job seekers</h2><p>Showcase your skills, make your experience visible, and get discovered by apparel employers.</p><Link className="btn btn-primary" to="/contact">Create your profile</Link></div></section><SuccessStories />{contact && <ApplicationModal talent={contact} onClose={() => setContact(undefined)} />}{view && <Modal title={view.name} onClose={() => setView(undefined)}><TalentProfileDetail profile={view} /></Modal>}</>;
}

function TalentCard({profile, onContact, onView}: {profile: TalentProfile; onContact: () => void; onView: () => void}) {
  const state = useDemoState();
  const {notify} = useToast();
  const saved = state.savedTalent.includes(profile.id);
  return <article className="talent-card"><SafeImage src={profile.imageUrl} alt={profile.name} /><div><div className="talent-heading"><div><h3>{profile.name}</h3><p>{profile.position}</p></div><div className="rating"><Rating value={profile.rating} /><span>{profile.reviews}</span></div></div><p className="muted"><MapPin size={15} /> {profile.location} - {profile.experience} - {profile.availability}</p><p>{profile.summary}</p><div className="tags">{profile.skills.map(skill => <span key={skill}>{skill}</span>)}</div><div className="talent-actions"><Button onClick={onContact}>Contact</Button><Button variant="outline" onClick={onView}>View profile</Button><Button variant="text" onClick={() => { const active = repository.save('talent', profile.id); notify(active ? 'Talent profile saved.' : 'Talent profile removed from saved.'); }}>{saved ? 'Saved' : 'Save'}</Button></div></div></article>;
}

function TalentProfileDetail({profile}: {profile: TalentProfile}) {
  return <div><SafeImage src={profile.imageUrl} alt={profile.name} className="profile-modal-image" /><p>{profile.summary}</p><dl className="detail-list"><dt>Specialization</dt><dd>{profile.specialization}</dd><dt>Experience</dt><dd>{profile.experience}</dd><dt>Availability</dt><dd>{profile.availability}</dd><dt>Skills</dt><dd>{profile.skills.join(', ')}</dd></dl></div>;
}

function SuccessStories() {
  const state = useDemoState();
  return <section className="section muted-band"><SectionTitle eyebrow="SUCCESS STORIES" title="Real momentum, represented locally" /><div className="testimonial-grid">{state.testimonials.map(item => <article className="testimonial" key={item.id}><SafeImage src={item.imageUrl} alt={item.author} /><p>{item.quote}</p><h3>{item.author}</h3><span>{item.role}</span></article>)}</div></section>;
}

export function Contact() {
  usePageTitle('Contact');
  const state = useDemoState();
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const {notify} = useToast();
  function submit(event: FormEvent<HTMLFormElement>) {
    const data = formValues(event);
    const nextErrors: Record<string, string> = {};
    if (!data.firstName) nextErrors.firstName = 'First name is required.';
    if (!data.lastName) nextErrors.lastName = 'Last name is required.';
    if (!String(data.email || '').includes('@')) nextErrors.email = 'Valid email is required.';
    if (!data.subject) nextErrors.subject = 'Subject is required.';
    if (!data.message) nextErrors.message = 'Message is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    repository.submitContact({firstName: String(data.firstName), lastName: String(data.lastName), email: String(data.email), phone: String(data.phone || ''), subject: String(data.subject), message: String(data.message), newsletter: data.newsletter === 'on'});
    setDone(true);
    notify('Message saved locally.');
    event.currentTarget.reset();
  }
  return <><PageHero eyebrow="GET IN TOUCH" title="Let's talk" subtitle="Send a message and review it later in the local admin workspace." image="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1600&h=800&fit=crop" /><section className="section contact-layout"><div><SectionTitle title="Send us a message" />{done && <p className="success-message">Thanks, your message has been received.</p>}<form className="form-grid" onSubmit={submit}><div className="form-row"><Field label="First name" error={errors.firstName}><input name="firstName" /></Field><Field label="Last name" error={errors.lastName}><input name="lastName" /></Field></div><Field label="Email" error={errors.email}><input type="email" name="email" /></Field><Field label="Phone"><input type="tel" name="phone" /></Field><Field label="Subject" error={errors.subject}><select name="subject"><option value="">Select a subject</option><option>General inquiry</option><option>Order support</option><option>Wholesale inquiry</option><option>Press and media</option></select></Field><Field label="Message" error={errors.message}><textarea name="message" rows={6} /></Field><label className="checkbox-row"><input type="checkbox" name="newsletter" /> Subscribe to the newsletter</label><Button>Send message</Button></form></div><aside className="contact-panel"><h3>Contact information</h3><p><MapPin size={17} /> 123 Fashion Avenue, New York, NY 10001</p><p><Clock size={17} /> Monday to Friday, 9 AM to 6 PM EST</p><p>hello@appareldotz.com</p><p>+1 555 123 4567</p><h4>Follow us</h4><div className="social-links"><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a><a href="https://linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a><a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a><a href="https://x.com" target="_blank" rel="noreferrer">X</a></div></aside></section><section className="map-placeholder"><div><MapPin size={34} /><h3>Apparel Supplier Base</h3><p>Apparel Dotz Showroom, New York</p><a className="btn btn-outline" href="https://maps.google.com/?q=123+Fashion+Avenue+New+York+NY+10001" target="_blank" rel="noreferrer">Get directions</a></div></section><section className="section"><SectionTitle title="Frequently asked questions" /><div className="faq-grid">{state.faqs.map(faq => <article key={faq.id}><h3>{faq.question}</h3><p>{faq.answer}</p></article>)}</div></section></>;
}

export function Login() {
  usePageTitle('Login');
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const {notify} = useToast();
  function submit(event: FormEvent<HTMLFormElement>) {
    const data = formValues(event);
    try {
      const session = repository.auth.login(String(data.email), String(data.password));
      notify(session.role === 'Admin' ? 'Admin session started.' : 'Welcome back.');
      navigate(session.role === 'Admin' ? '/admin' : '/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><p className="eyebrow">DEMO ACCESS</p><h1>Welcome back</h1><p>Sign in with your local account or the seeded admin credentials.</p><Field label="Email"><input required type="email" name="email" defaultValue="admin@appareldotz.demo" /></Field><Field label="Password"><input required type="password" name="password" defaultValue="Demo123!" /></Field>{error && <p className="error">{error}</p>}<Button>Sign in</Button><small>Admin: admin@appareldotz.demo / Demo123!</small><Link to="/register">Create a local user account</Link></form></main>;
}

export function Register() {
  usePageTitle('Register');
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const {notify} = useToast();
  function submit(event: FormEvent<HTMLFormElement>) {
    const data = formValues(event);
    try {
      repository.auth.register(String(data.name), String(data.email), String(data.password));
      notify('Account created. You can sign in now.');
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><p className="eyebrow">JOIN THE NETWORK</p><h1>Create local account</h1><p>Registration creates a local non-admin user you can sign in with immediately.</p><Field label="Full name"><input required name="name" /></Field><Field label="Email"><input required type="email" name="email" /></Field><Field label="Password"><input required minLength={6} type="password" name="password" /></Field>{error && <p className="error">{error}</p>}<Button>Create account</Button><Link to="/login">Back to login</Link></form></main>;
}

export function Counter() {
  usePageTitle('Counter');
  const state = useDemoState();
  return <main className="section demo-page"><p className="eyebrow">INTERACTIVE DEMO</p><h1>Counter</h1><p>This route preserves the original counter sample with local persistence.</p><strong>{state.counter}</strong><div className="card-actions"><Button onClick={() => repository.counter(state.counter + 1)}>Increment</Button><Button variant="outline" onClick={() => repository.counter(0)}>Reset</Button></div></main>;
}

export function Weather() {
  usePageTitle('Weather');
  const rows = ['Freezing', 'Bracing', 'Chilly', 'Cool', 'Mild'];
  return <main className="section demo-page"><p className="eyebrow">INTERACTIVE DEMO</p><h1>Weather</h1><p>Example forecast data from the original template.</p><table><thead><tr><th>Date</th><th>Temp. C</th><th>Temp. F</th><th>Summary</th></tr></thead><tbody>{rows.map((summary, index) => <tr key={summary}><td>{new Date(Date.now() + index * 86400000).toLocaleDateString()}</td><td>{12 + index * 3}</td><td>{53 + index * 5}</td><td>{summary}</td></tr>)}</tbody></table></main>;
}

function Pagination({page, pages, setPage}: {page: number; pages: number; setPage: (page: number) => void}) {
  if (pages <= 1) return null;
  return <div className="pagination"><Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>{Array.from({length: pages}, (_, index) => <button className={page === index + 1 ? 'active' : ''} key={index} onClick={() => setPage(index + 1)}>{index + 1}</button>)}<Button variant="outline" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</Button></div>;
}

export function Bag() {
  usePageTitle('Bag');
  const {notify} = useToast();
  const items = repository.cartItems();
  const subtotal = repository.cartSubtotal();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  if (done) return <main className="section bag-page"><EmptyState title="Quote request sent" text="Your bag items were saved as a quote request. An admin can review it in the workspace." /></main>;
  return <main className="section bag-page"><SectionTitle eyebrow="YOUR BAG" title="Review your selections" /><p>{items.length ? `${items.length} line item${items.length === 1 ? '' : 's'} in your bag.` : 'Your bag is empty.'}</p>{items.length ? <><div className="bag-list">{items.map((item, index) => item.product && <article className="bag-item" key={`${item.productId}-${item.size}-${item.color}-${index}`}><Link to={`/products/${item.product.id}`}><SafeImage src={item.product.imageUrl} alt={item.product.name} /></Link><div><h3><Link to={`/products/${item.product.id}`}>{item.product.name}</Link></h3><p className="muted">{[item.color, item.size].filter(Boolean).join(' · ') || 'Standard'}</p><p className="modal-price">${item.product.price}</p></div><div className="bag-item-actions"><div className="qty-controls"><button type="button" aria-label="Decrease quantity" onClick={() => repository.updateCartQty(index, item.qty - 1)}><Minus size={16} /></button><span>{item.qty}</span><button type="button" aria-label="Increase quantity" onClick={() => repository.updateCartQty(index, item.qty + 1)}><Plus size={16} /></button></div><Button variant="text" icon={<Trash2 size={16} />} onClick={() => { repository.removeCart(index); notify('Item removed.'); }}>Remove</Button></div></article>)}</div><div className="bag-summary"><div className="bag-summary-row"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div><p className="muted">Request a wholesale quote — no payment required in this demo.</p><Field label="Name"><input required value={name} onChange={event => setName(event.target.value)} /></Field><Field label="Email"><input required type="email" value={email} onChange={event => setEmail(event.target.value)} /></Field><Button onClick={() => { if (!name.trim() || !email.includes('@')) { notify('Enter your name and email.', 'error'); return; } repository.requestQuote({name: name.trim(), email: email.trim()}); setDone(true); notify('Quote request saved.'); }}>Request quote</Button><Button variant="outline" onClick={() => { repository.clearCart(); notify('Bag cleared.'); }}>Clear bag</Button></div></> : <EmptyState title="Your bag is empty" text="Browse products and add pieces to request a quote." />}</main>;
}

export function Saved() {
  usePageTitle('Saved');
  const state = useDemoState();
  const {notify} = useToast();
  const [tab, setTab] = useState<'products' | 'jobs' | 'talent'>('products');
  const products = state.products.filter(item => state.savedProducts.includes(item.id));
  const jobs = state.jobs.filter(item => state.savedJobs.includes(item.id));
  const talent = state.talent.filter(item => state.savedTalent.includes(item.id));
  return <main className="section saved-page"><SectionTitle eyebrow="SAVED ITEMS" title="Your shortlist" /><div className="saved-tabs"><button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>Products ({products.length})</button><button className={tab === 'jobs' ? 'active' : ''} onClick={() => setTab('jobs')}>Jobs ({jobs.length})</button><button className={tab === 'talent' ? 'active' : ''} onClick={() => setTab('talent')}>Talent ({talent.length})</button></div>{tab === 'products' && (products.length ? <div className="saved-list">{products.map(product => <article className="saved-item" key={product.id}><Link to={`/products/${product.id}`}><SafeImage src={product.imageUrl} alt={product.name} /></Link><div><h3><Link to={`/products/${product.id}`}>{product.name}</Link></h3><p>${product.price}</p></div><Button variant="outline" onClick={() => { repository.save('products', product.id); notify('Removed from saved.'); }}>Remove</Button></article>)}</div> : <EmptyState title="No saved products" text="Tap the heart on a product card to save it here." />)}{tab === 'jobs' && (jobs.length ? <div className="job-list">{jobs.map(job => <JobCard key={job.id} job={job} />)}</div> : <EmptyState title="No saved jobs" text="Save jobs from the career hub to review them later." />)}{tab === 'talent' && (talent.length ? <div className="talent-list">{talent.map(profile => <TalentCard key={profile.id} profile={profile} onContact={() => undefined} onView={() => undefined} />)}</div> : <EmptyState title="No saved talent" text="Save talent profiles to build your shortlist." />)}</main>;
}

export function SearchPage() {
  usePageTitle('Search');
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? '';
  const results = repository.globalSearch(q);
  const hasResults = results.products.length + results.jobs.length + results.talent.length + results.suppliers.length > 0;
  return <><PageHero eyebrow="SEARCH" title={q ? `Results for "${q}"` : 'Search the network'} subtitle={type ? `Filtered by ${type}` : 'Products, jobs, talent, and suppliers in one place.'} /><main className="section search-page">{!q ? <EmptyState title="Start searching" text="Use the home hero search or enter a query in the URL." /> : !hasResults ? <EmptyState title="No matches found" text="Try another keyword or browse the catalog directly." /> : <><SearchSection title="Products" items={results.products.map(item => <ProductCard key={item.id} product={item} />)} /><SearchSection title="Jobs" items={results.jobs.map(item => <JobCard key={item.id} job={item} />)} /><SearchSection title="Talent" items={results.talent.map(item => <TalentCard key={item.id} profile={item} onContact={() => undefined} onView={() => undefined} />)} /><SearchSection title="Suppliers" items={results.suppliers.map(item => <article className="supplier-card" key={item.id}><SafeImage src={item.imageUrl} alt={item.name} /><div><div className="supplier-card-header"><h3>{item.name}</h3><span className="trust-score">{item.trustScore}</span></div><p>{item.category}</p><Link className="btn btn-outline" to={`/suppliers/${item.id}`}>View profile</Link></div></article>)} /></>}</main></>;
}

function SearchSection({title, items}: {title: string; items: ReactNode[]}) {
  if (!items.length) return null;
  return <section className="search-section"><h3>{title}</h3><div className="products-grid">{items}</div></section>;
}

export function SupplierDetail() {
  usePageTitle('Supplier');
  const {id} = useParams();
  const supplier = repository.supplier(Number(id));
  if (!supplier) return <main className="section"><EmptyState title="Supplier not found" text="This supplier is not in the demo data." /></main>;
  return <><PageHero eyebrow="SUPPLIER PROFILE" title={supplier.name} subtitle={supplier.category} image={supplier.imageUrl} /><main className="section supplier-page"><div className="supplier-hero"><SafeImage src={supplier.imageUrl} alt={supplier.name} /><div><p className="muted"><MapPin size={16} /> {supplier.location}</p><div className="rating"><Rating value={supplier.rating} /><span>{supplier.reviews} reviews</span></div><p>Trust score <strong>{supplier.trustScore}</strong></p><div className="tags">{supplier.specialties.map(tag => <span key={tag}>{tag}</span>)}</div><div className="card-actions"><Link className="btn btn-primary" to="/contact">Request quote</Link><Link className="btn btn-outline" to="/products">Browse products</Link></div></div></div></main></>;
}

export function Account() {
  usePageTitle('Account');
  const navigate = useNavigate();
  const {notify} = useToast();
  const session = repository.auth.session();
  const state = useDemoState();
  const user = state.users.find(item => item.id === session?.userId);
  if (!session || !user) return null;
  return <AccountProtected><main className="section account-page"><SectionTitle eyebrow="YOUR ACCOUNT" title={`Hello, ${user.name}`} /><div className="account-card"><p><strong>{user.email}</strong></p><p className="muted">Role: {user.role}</p><div className="account-links"><Link className="btn btn-outline" to="/bag">View bag ({repository.cartCount()})</Link><Link className="btn btn-outline" to="/saved">View saved items</Link><Link className="btn btn-outline" to="/products">Browse products</Link><Button variant="text" onClick={() => { repository.auth.logout(); notify('Signed out.'); navigate('/'); }}>Sign out</Button></div></div></main></AccountProtected>;
}
