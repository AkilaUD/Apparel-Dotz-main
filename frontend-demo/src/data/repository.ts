import type {CartItem, Collection, ContactMessage, DemoState, ID, Job, Page, Product, QuoteRequest, SavedKind, SearchResults, Session, TalentApplication, TalentProfile, User} from '../types';

const VERSION = 4;
const KEY = 'apparel-dotz-demo-v4';
const LEGACY_KEY = 'apparel-dotz-demo-v3';
const SESSION_KEY = 'apparel-admin-session-v3';
const photo = (id: number, w = 900, h = 680) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;
const now = () => new Date().toISOString();
const nextId = () => Date.now() + Math.floor(Math.random() * 1000);
const clone = <T,>(value: T): T => structuredClone(value);

const collections: Collection[] = [
  {id: 1, name: "Women's Elegance", description: 'Sophisticated occasionwear, fluid tailoring, and refined day-to-night pieces.', imageUrl: photo(1050244), itemCount: '150+ items', mood: 'Polished', status: 'active'},
  {id: 2, name: "Men's Premium", description: 'Modern essentials, crisp shirts, and elevated tailoring for work and leisure.', imageUrl: photo(996329), itemCount: '120+ items', mood: 'Tailored', status: 'active'},
  {id: 3, name: 'Luxury Accessories', description: 'Finishing pieces including leather goods, jewelry, belts, and statement details.', imageUrl: photo(1152077), itemCount: '80+ items', mood: 'Detailed', status: 'active'},
  {id: 4, name: 'Premium Footwear', description: 'Footwear edits for formal, casual, and seasonal apparel stories.', imageUrl: photo(1598505), itemCount: '60+ items', mood: 'Grounded', status: 'active'},
  {id: 5, name: 'Seasonal Specials', description: 'Limited seasonal capsules built around lightweight fabrics and fresh color stories.', imageUrl: photo(1926769), itemCount: '25+ items', mood: 'Fresh', status: 'active'},
  {id: 6, name: 'Formal Wear', description: 'Evening silhouettes, sharp suiting, and occasion-ready finishing touches.', imageUrl: photo(985635), itemCount: '40+ items', mood: 'Refined', status: 'active'}
];

const productSeeds: Product[] = [
  {id: 1, name: 'Elegant Evening Dress', description: 'Sophisticated silk dress perfect for special occasions.', price: 299, originalPrice: 399, imageUrl: photo(1536619), category: "Women's Wear", collectionId: 1, rating: 5, reviews: 24, material: 'Silk blend', colors: ['Black', 'Champagne'], sizes: ['XS', 'S', 'M', 'L'], status: 'active'},
  {id: 2, name: 'Premium Business Blazer', description: 'Tailored blazer for the modern professional.', price: 249, imageUrl: photo(298863), category: "Women's Wear", collectionId: 1, rating: 5, reviews: 18, material: 'Wool blend', colors: ['Ivory', 'Charcoal'], sizes: ['S', 'M', 'L', 'XL'], status: 'active'},
  {id: 3, name: 'Casual Cotton Shirt', description: 'Comfortable everyday wear with premium cotton.', price: 89, imageUrl: photo(769733), category: "Men's Wear", collectionId: 2, rating: 4, reviews: 31, material: 'Organic cotton', colors: ['White', 'Navy'], sizes: ['S', 'M', 'L', 'XL'], status: 'active'},
  {id: 4, name: 'Premium Leather Handbag', description: 'Handcrafted leather bag with timeless design.', price: 199, imageUrl: photo(2783873), category: 'Accessories', collectionId: 3, rating: 5, reviews: 42, material: 'Full-grain leather', colors: ['Tan', 'Black'], sizes: ['One size'], status: 'active'},
  {id: 5, name: 'Tailored Dress Trousers', description: 'Perfectly fitted trousers for office and occasion wear.', price: 149, imageUrl: photo(1040945), category: "Men's Wear", collectionId: 2, rating: 4, reviews: 15, material: 'Stretch twill', colors: ['Slate', 'Black'], sizes: ['30', '32', '34', '36'], status: 'active'},
  {id: 6, name: 'Statement Jewelry Set', description: 'Elegant jewelry to complete your look.', price: 129, imageUrl: photo(1927259), category: 'Accessories', collectionId: 3, rating: 5, reviews: 28, material: 'Gold plated brass', colors: ['Gold'], sizes: ['One size'], status: 'active'},
  {id: 7, name: 'Leather Chelsea Boot', description: 'Sleek ankle boot with a clean formal profile.', price: 179, imageUrl: photo(267320), category: 'Footwear', collectionId: 4, rating: 4, reviews: 22, material: 'Leather', colors: ['Brown', 'Black'], sizes: ['7', '8', '9', '10', '11'], status: 'active'},
  {id: 8, name: 'Seasonal Linen Shirt', description: 'Lightweight linen with an effortless summer silhouette.', price: 119, imageUrl: photo(1043474), category: "Men's Wear", collectionId: 5, rating: 5, reviews: 12, material: 'Washed linen', colors: ['Sage', 'Sand'], sizes: ['S', 'M', 'L'], status: 'active'},
  {id: 9, name: 'Formal Satin Gown', description: 'A refined evening gown with sculpted lines and fluid movement.', price: 349, imageUrl: photo(985635), category: 'Formal Wear', collectionId: 6, rating: 5, reviews: 16, material: 'Satin', colors: ['Emerald', 'Black'], sizes: ['XS', 'S', 'M', 'L'], status: 'active'}
];
const products: Product[] = productSeeds.map(product => ({...product, collectionName: collections.find(collection => collection.id === product.collectionId)?.name}));

const jobs: Job[] = [
  {id: 1, title: 'Senior Production Manager', company: 'MAS Holdings', description: 'Lead production operations, manage teams, optimize output, and maintain quality standards.', location: 'Colombo, Sri Lanka', jobType: 'Full Time', category: 'Production', salary: 'LKR 120,000 - 180,000', experience: '8+ years', tags: ['Management', 'Production', 'Garments', 'Leadership'], postedAt: '2 days ago', imageUrl: photo(5632402, 160, 160), status: 'active'},
  {id: 2, title: 'Fashion Designer', company: 'Brandix Lanka Limited', description: 'Create seasonal concepts, build technical packs, and collaborate with development teams.', location: 'Gampaha, Sri Lanka', jobType: 'Full Time', category: 'Design', salary: 'LKR 80,000 - 120,000', experience: '3+ years', tags: ['Design', 'Creative', 'Fashion', 'Womenswear'], postedAt: '1 day ago', imageUrl: photo(3831645, 160, 160), status: 'active'},
  {id: 3, title: 'Quality Control Inspector', company: 'Ocean Lanka Pvt Ltd', description: 'Inspect production, track standards, and support continuous quality improvement.', location: 'Ratmalana, Sri Lanka', jobType: 'Full Time', category: 'Quality Control', salary: 'LKR 55,000 - 75,000', experience: '2+ years', tags: ['Quality', 'Inspection', 'Standards', 'AQL'], postedAt: '3 days ago', imageUrl: photo(3785077, 160, 160), status: 'active'},
  {id: 4, title: 'Supply Chain Coordinator', company: 'Hirdaramani Group', description: 'Coordinate suppliers, logistics partners, stock planning, and delivery schedules.', location: 'Avissawella, Sri Lanka', jobType: 'Full Time', category: 'Supply Chain', salary: 'LKR 65,000 - 90,000', experience: '2+ years', tags: ['Supply Chain', 'Logistics', 'ERP'], postedAt: '5 days ago', imageUrl: photo(3831849, 160, 160), status: 'active'},
  {id: 5, title: 'IT Systems Analyst', company: 'Lanka Textile Solutions', description: 'Support apparel ERP workflows, reporting, integrations, and operations technology.', location: 'Kandy, Sri Lanka', jobType: 'Full Time', category: 'IT & Technology', salary: 'LKR 100,000 - 150,000', experience: '4+ years', tags: ['IT', 'Systems', 'ERP', 'Analysis'], postedAt: '1 week ago', imageUrl: photo(3182812, 160, 160), status: 'active'},
  {id: 6, title: 'Marketing Executive', company: 'Sri Lankan Apparel Co.', description: 'Run brand campaigns, coordinate social channels, and support seasonal launches.', location: 'Colombo, Sri Lanka', jobType: 'Contract', category: 'Management', salary: 'LKR 70,000 - 110,000', experience: '3+ years', tags: ['Marketing', 'Social Media', 'Branding'], postedAt: '2 weeks ago', imageUrl: photo(3184465, 160, 160), status: 'active'}
];

const talent: TalentProfile[] = [
  {id: 1, name: 'Priya Sharma', position: 'Senior Production Manager', location: 'Colombo, Sri Lanka', specialization: 'Production Management', experience: '8 years experience', availability: 'Available', rating: 4.9, reviews: 24, summary: 'Production leader with deep lean manufacturing, team leadership, and quality optimization experience.', skills: ['Production Management', 'Lean Manufacturing', 'Team Leadership', 'Quality Control'], imageUrl: photo(1499327, 220, 220)},
  {id: 2, name: 'Rajesh Kumar', position: 'Fashion Designer', location: 'Gampaha, Sri Lanka', specialization: 'Fashion Design', experience: '5 years experience', availability: 'Available in 1 month', rating: 4.7, reviews: 18, summary: "Creative designer specializing in contemporary women's wear and international brand development.", skills: ['Fashion Design', 'Adobe Creative Suite', 'Trend Forecasting', "Women's Wear"], imageUrl: photo(2182970, 220, 220)},
  {id: 3, name: 'Sarah Johnson', position: 'Quality Assurance Manager', location: 'Kandy, Sri Lanka', specialization: 'Quality Control', experience: '6 years experience', availability: 'Available', rating: 4.8, reviews: 31, summary: 'QA specialist with knowledge of international standards, AQL inspection, and process improvement.', skills: ['Quality Assurance', 'AQL Standards', 'Process Improvement', 'ISO Standards'], imageUrl: photo(1181690, 220, 220)},
  {id: 4, name: 'Michael Chen', position: 'Supply Chain Specialist', location: 'Ratmalana, Sri Lanka', specialization: 'Supply Chain', experience: '7 years experience', availability: 'Available', rating: 4.6, reviews: 15, summary: 'Supply chain professional focused on vendor partnerships, cost planning, and reliable delivery.', skills: ['Supply Chain', 'Logistics', 'Vendor Management', 'Cost Optimization'], imageUrl: photo(2379004, 220, 220)}
];

const seed: DemoState = {
  version: VERSION,
  products,
  collections,
  jobs,
  talent,
  contacts: [],
  applications: [],
  suppliers: [
    {id: 1, name: 'Premium Textiles Ltd', category: 'Premium Fabric Supplier', location: 'Colombo, Sri Lanka', specialties: ['Cotton', 'Linen', 'Organic'], rating: 4.8, reviews: 124, trustScore: '9.5', imageUrl: photo(3738087)},
    {id: 2, name: 'Global Trims Co', category: 'Trims and Accessories Specialist', location: 'Gampaha, Sri Lanka', specialties: ['Buttons', 'Zippers', 'Labels'], rating: 4.6, reviews: 89, trustScore: '9.2', imageUrl: photo(7679720)},
    {id: 3, name: 'EcoPackaging Solutions', category: 'Sustainable Packaging Leader', location: 'Kandy, Sri Lanka', specialties: ['Biodegradable', 'Recycled', 'Custom'], rating: 4.9, reviews: 156, trustScore: '9.8', imageUrl: photo(4491881)}
  ],
  services: [
    {id: 1, title: 'Apparel Manufacturing', description: 'Connect with production partners from sampling to bulk manufacturing.', imageUrl: photo(3738087), features: ['Product development', 'Sample making', 'Mass production'], priceLabel: 'Custom quote'},
    {id: 2, title: 'Design and Development', description: 'Build concepts, technical packs, patterns, and seasonal ranges with specialists.', imageUrl: photo(3184465), features: ['Trend forecasting', 'Pattern making', 'Technical design'], priceLabel: 'From $450'},
    {id: 3, title: 'Personal Styling', description: 'Premium styling support for wardrobe planning, fittings, and events.', imageUrl: photo(994523), features: ['Personal consultation', 'Wardrobe curation', 'Custom fittings'], priceLabel: 'From $120'}
  ],
  testimonials: [
    {id: 1, quote: 'The team helped us move from idea to supplier shortlist in days, not months.', author: 'Maya Fernando', role: 'Founder, Loom Studio', imageUrl: photo(774909, 180, 180)},
    {id: 2, quote: 'A cleaner way to find credible apparel talent and production partners.', author: 'Daniel Perera', role: 'Operations Lead', imageUrl: photo(220453, 180, 180)},
    {id: 3, quote: 'The sourcing conversations were organized, fast, and surprisingly human.', author: 'Sophia L.', role: 'Creative Director', imageUrl: photo(415829, 180, 180)}
  ],
  team: [
    {id: 1, name: 'Amara Silva', role: 'Founder and Strategy Lead', summary: 'Builds supplier partnerships and platform direction.', imageUrl: photo(1181686, 320, 320)},
    {id: 2, name: 'Naveen Jay', role: 'Product Network Lead', summary: 'Curates collections, suppliers, and production support.', imageUrl: photo(2379005, 320, 320)},
    {id: 3, name: 'Leah Martins', role: 'Talent Community Lead', summary: 'Connects apparel professionals with better opportunities.', imageUrl: photo(1181695, 320, 320)}
  ],
  faqs: [
    {id: 1, question: 'What are your shipping options?', answer: 'The demo represents standard and express shipping content from the reference site.'},
    {id: 2, question: 'What is your return policy?', answer: 'The reference content offers a 30-day hassle-free return policy.'},
    {id: 3, question: 'Do you offer custom sizing?', answer: 'Yes, custom tailoring and sizing support are represented for selected garments.'},
    {id: 4, question: 'How can I track my order?', answer: 'Order tracking is reference content only; checkout and orders are not part of this demo.'}
  ],
  users: [{id: 1, name: 'Demo Admin', email: 'admin@appareldotz.demo', role: 'Admin', active: true, createdAt: '2026-01-01'}],
  savedProducts: [],
  savedJobs: [],
  savedTalent: [],
  cart: [],
  quoteRequests: [],
  newsletterEmails: [],
  jobAlerts: [],
  bookings: [],
  counter: 0
};

function migrateCart(cart: unknown): CartItem[] {
  if (!Array.isArray(cart)) return [];
  if (cart.length === 0) return [];
  if (typeof cart[0] === 'number') return (cart as ID[]).map(productId => ({productId, qty: 1}));
  return cart as CartItem[];
}

function migrateState(parsed: Partial<DemoState> & {version?: number}): DemoState {
  const base = clone(seed);
  if (!parsed || typeof parsed !== 'object') return base;
  const merged = {...base, ...parsed, version: VERSION} as DemoState;
  merged.cart = migrateCart(parsed.cart);
  merged.quoteRequests = parsed.quoteRequests ?? [];
  merged.users = (parsed.users ?? base.users).map(user => ({...user}));
  if (!merged.quoteRequests) merged.quoteRequests = [];
  return merged;
}

function read(): DemoState {
  try {
    let raw = localStorage.getItem(KEY);
    if (!raw) {
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const migrated = migrateState(JSON.parse(legacy));
        write(migrated);
        return migrated;
      }
      return clone(seed);
    }
    const parsed = JSON.parse(raw) as DemoState;
    if (parsed.version !== VERSION) return migrateState(parsed);
    parsed.cart = migrateCart(parsed.cart);
    parsed.quoteRequests = parsed.quoteRequests ?? [];
    return parsed;
  } catch {
    return clone(seed);
  }
}

function write(state: DemoState) {
  localStorage.setItem(KEY, JSON.stringify(state));
  window.dispatchEvent(new Event('apparel-demo-change'));
}

function page<T>(items: T[], pageNumber = 1, pageSize = 6): Page<T> {
  return {items: items.slice((pageNumber - 1) * pageSize, pageNumber * pageSize), total: items.length, page: pageNumber, pageSize, totalPages: Math.max(1, Math.ceil(items.length / pageSize))};
}

const includes = (value: string, term = '') => value.toLowerCase().includes(term.toLowerCase());
const savedKey = (kind: SavedKind) => kind === 'products' ? 'savedProducts' : kind === 'jobs' ? 'savedJobs' : 'savedTalent';

export const repository = {
  keys: {storage: KEY, session: SESSION_KEY},
  getState: () => read(),
  reset: () => { localStorage.removeItem(SESSION_KEY); write(clone(seed)); },
  subscribe: (handler: () => void) => { window.addEventListener('apparel-demo-change', handler); return () => window.removeEventListener('apparel-demo-change', handler); },
  collections: () => read().collections.filter(item => item.status === 'active'),
  collection: (id: ID) => read().collections.find(item => item.id === id),
  products: (query: {search?: string; category?: string; collectionId?: ID; min?: number; max?: number; sort?: string; page?: number; pageSize?: number; cumulative?: boolean} = {}) => {
    let items = read().products.filter(item => item.status === 'active');
    if (query.search) items = items.filter(item => includes(`${item.name} ${item.description} ${item.category}`, query.search));
    if (query.category && query.category !== 'All Categories') items = items.filter(item => item.category === query.category);
    if (query.collectionId) items = items.filter(item => item.collectionId === query.collectionId);
    if (query.min) items = items.filter(item => item.price >= query.min!);
    if (query.max) items = items.filter(item => item.price <= query.max!);
    if (query.sort === 'low') items = [...items].sort((a, b) => a.price - b.price);
    if (query.sort === 'high') items = [...items].sort((a, b) => b.price - a.price);
    if (query.sort === 'rating') items = [...items].sort((a, b) => b.rating - a.rating);
    const pageNumber = query.page ?? 1;
    const pageSize = query.pageSize ?? 6;
    if (query.cumulative) {
      return {items: items.slice(0, pageNumber * pageSize), total: items.length, page: pageNumber, pageSize, totalPages: Math.max(1, Math.ceil(items.length / pageSize))};
    }
    return page(items, pageNumber, pageSize);
  },
  product: (id: ID) => read().products.find(item => item.id === id),
  relatedProducts: (product: Product) => read().products.filter(item => item.status === 'active' && item.id !== product.id && (item.collectionId === product.collectionId || item.category === product.category)).slice(0, 3),
  jobs: (query: {search?: string; location?: string; type?: string; category?: string; page?: number; pageSize?: number} = {}) => {
    let items = read().jobs.filter(item => item.status === 'active');
    if (query.search) items = items.filter(item => includes(`${item.title} ${item.company} ${item.description} ${item.tags.join(' ')}`, query.search));
    if (query.location && query.location !== 'All Locations') items = items.filter(item => item.location.includes(query.location!));
    if (query.type && query.type !== 'All Types') items = items.filter(item => item.jobType === query.type);
    if (query.category && query.category !== 'All Categories') items = items.filter(item => item.category === query.category);
    return page(items, query.page, query.pageSize);
  },
  talent: (query: {search?: string; specialization?: string; location?: string; availability?: string; experience?: string; page?: number; pageSize?: number} = {}) => {
    let items = read().talent;
    if (query.search) items = items.filter(item => includes(`${item.name} ${item.position} ${item.summary} ${item.skills.join(' ')}`, query.search));
    if (query.specialization && query.specialization !== 'All Specializations') items = items.filter(item => item.specialization === query.specialization);
    if (query.location && query.location !== 'All Locations') items = items.filter(item => item.location.includes(query.location!));
    if (query.availability && query.availability !== 'All Availability') items = items.filter(item => item.availability === query.availability);
    if (query.experience && query.experience !== 'All Experience') items = items.filter(item => item.experience.startsWith(query.experience!));
    return page(items, query.page, query.pageSize);
  },
  save: (kind: SavedKind, id: ID) => {
    const state = read();
    const key = savedKey(kind);
    state[key] = state[key].includes(id) ? state[key].filter(item => item !== id) : [...state[key], id];
    write(state);
    return state[key].includes(id);
  },
  supplier: (id: ID) => read().suppliers.find(item => item.id === id),
  globalSearch: (term: string): SearchResults => {
    const state = read();
    const q = term.trim().toLowerCase();
    if (!q) return {products: [], jobs: [], talent: [], suppliers: []};
    return {
      products: state.products.filter(item => item.status === 'active' && includes(`${item.name} ${item.description} ${item.category}`, q)).slice(0, 6),
      jobs: state.jobs.filter(item => item.status === 'active' && includes(`${item.title} ${item.company} ${item.description}`, q)).slice(0, 6),
      talent: state.talent.filter(item => includes(`${item.name} ${item.position} ${item.skills.join(' ')}`, q)).slice(0, 6),
      suppliers: state.suppliers.filter(item => includes(`${item.name} ${item.category} ${item.specialties.join(' ')}`, q)).slice(0, 6)
    };
  },
  cartCount: () => read().cart.reduce((sum, item) => sum + item.qty, 0),
  cartItems: () => {
    const state = read();
    return state.cart.map(item => ({...item, product: state.products.find(product => product.id === item.productId)})).filter(item => item.product);
  },
  cartSubtotal: () => repository.cartItems().reduce((sum, item) => sum + (item.product?.price ?? 0) * item.qty, 0),
  addCart: (productId: ID, options: {size?: string; color?: string; qty?: number} = {}) => {
    const state = read();
    const size = options.size ?? '';
    const color = options.color ?? '';
    const existing = state.cart.find(item => item.productId === productId && (item.size ?? '') === size && (item.color ?? '') === color);
    if (existing) existing.qty += options.qty ?? 1;
    else state.cart.push({productId, size: options.size, color: options.color, qty: options.qty ?? 1});
    write(state);
  },
  removeCart: (index: number) => { const state = read(); state.cart.splice(index, 1); write(state); },
  updateCartQty: (index: number, qty: number) => {
    const state = read();
    if (qty < 1) state.cart.splice(index, 1);
    else if (state.cart[index]) state.cart[index].qty = qty;
    write(state);
  },
  clearCart: () => { const state = read(); state.cart = []; write(state); },
  requestQuote: (data: {name: string; email: string}) => {
    const state = read();
    const items = [...state.cart];
    const subtotal = items.reduce((sum, item) => {
      const product = state.products.find(entry => entry.id === item.productId);
      return sum + (product?.price ?? 0) * item.qty;
    }, 0);
    const quote: QuoteRequest = {id: nextId(), name: data.name, email: data.email, items, subtotal, createdAt: now()};
    state.quoteRequests.unshift(quote);
    state.cart = [];
    write(state);
    return quote;
  },
  newsletter: (email: string) => { const state = read(); if (!state.newsletterEmails.includes(email)) state.newsletterEmails.push(email); write(state); },
  jobAlert: (email: string, category: string) => { const state = read(); state.jobAlerts.unshift({id: nextId(), email, category, createdAt: now()}); write(state); },
  submitContact: (data: Omit<ContactMessage, 'id' | 'createdAt' | 'isRead'>) => { const state = read(); state.contacts.unshift({...data, id: nextId(), createdAt: now(), isRead: false}); if (data.newsletter && !state.newsletterEmails.includes(data.email)) state.newsletterEmails.push(data.email); write(state); },
  submitApplication: (data: Omit<TalentApplication, 'id' | 'createdAt' | 'isReviewed'>) => { const state = read(); state.applications.unshift({...data, id: nextId(), createdAt: now(), isReviewed: false}); write(state); },
  bookService: (data: {name: string; email: string; service: string}) => { const state = read(); state.bookings.unshift({...data, id: nextId(), createdAt: now()}); write(state); },
  auth: {
    session: (): Session | null => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; } },
    login: (email: string, password: string) => {
      if (email === 'admin@appareldotz.demo' && password === 'Demo123!') {
        const session: Session = {userId: 1, email, role: 'Admin'};
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        window.dispatchEvent(new Event('apparel-demo-change'));
        return session;
      }
      const user = read().users.find(entry => entry.email === email && entry.active);
      if (!user || user.password !== password) throw new Error('Invalid email or password.');
      const session: Session = {userId: user.id, email: user.email, role: user.role};
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      window.dispatchEvent(new Event('apparel-demo-change'));
      return session;
    },
    register: (name: string, email: string, password: string) => {
      const state = read();
      if (state.users.some(user => user.email === email)) throw new Error('An account with this email already exists.');
      state.users.push({id: nextId(), name, email, password, role: 'User', active: true, createdAt: now()});
      write(state);
    },
    logout: () => { localStorage.removeItem(SESSION_KEY); window.dispatchEvent(new Event('apparel-demo-change')); }
  },
  admin: {
    upsertProduct: (data: Omit<Product, 'id' | 'rating' | 'reviews' | 'status'> & Partial<Pick<Product, 'id' | 'rating' | 'reviews' | 'status'>>) => { const state = read(); const index = state.products.findIndex(item => item.id === data.id && data.id !== 0); const collectionName = state.collections.find(item => item.id === Number(data.collectionId))?.name; const next = {...data, id: data.id || nextId(), rating: data.rating ?? 5, reviews: data.reviews ?? 0, status: data.status ?? 'active', collectionId: Number(data.collectionId), price: Number(data.price), originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined, collectionName} as Product; index >= 0 ? state.products.splice(index, 1, next) : state.products.unshift(next); write(state); },
    upsertCollection: (data: Collection) => { const state = read(); const index = state.collections.findIndex(item => item.id === data.id); const next = {...data, id: data.id || nextId()}; index >= 0 ? state.collections.splice(index, 1, next) : state.collections.unshift(next); write(state); },
    upsertJob: (data: Job) => { const state = read(); const index = state.jobs.findIndex(item => item.id === data.id); const next = {...data, id: data.id || nextId()}; index >= 0 ? state.jobs.splice(index, 1, next) : state.jobs.unshift(next); write(state); },
    upsertUser: (data: User) => { const state = read(); const index = state.users.findIndex(item => item.id === data.id); const next = {...data, id: data.id || nextId(), role: data.email === 'admin@appareldotz.demo' ? 'Admin' : data.role}; index >= 0 ? state.users.splice(index, 1, next) : state.users.unshift(next); write(state); },
    archive: (kind: 'products' | 'collections' | 'jobs', id: ID) => { const state = read(); const item = state[kind].find(entry => entry.id === id); if (item) item.status = 'archived'; write(state); },
    restore: (kind: 'products' | 'collections' | 'jobs', id: ID) => { const state = read(); const item = state[kind].find(entry => entry.id === id); if (item) item.status = 'active'; write(state); },
    removeUser: (id: ID) => { const state = read(); state.users = state.users.filter(user => user.id !== id || user.email === 'admin@appareldotz.demo'); write(state); },
    readContact: (id: ID) => { const state = read(); const item = state.contacts.find(entry => entry.id === id); if (item) item.isRead = true; write(state); },
    reviewTalent: (id: ID) => { const state = read(); const item = state.applications.find(entry => entry.id === id); if (item) item.isReviewed = true; write(state); }
  },
  counter: (value: number) => { const state = read(); state.counter = value; write(state); }
};
