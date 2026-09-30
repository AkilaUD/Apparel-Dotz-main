export type ID = number;
export type Role = 'Admin' | 'User';
export type Status = 'active' | 'archived';

export type Product = {
  id: ID;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  category: string;
  collectionId: ID;
  collectionName?: string;
  rating: number;
  reviews: number;
  material: string;
  colors: string[];
  sizes: string[];
  status: Status;
};

export type Collection = {
  id: ID;
  name: string;
  description: string;
  imageUrl: string;
  itemCount: string;
  mood: string;
  status: Status;
};

export type Job = {
  id: ID;
  title: string;
  company: string;
  description: string;
  location: string;
  jobType: string;
  category: string;
  salary: string;
  experience: string;
  tags: string[];
  postedAt: string;
  imageUrl: string;
  status: Status;
};

export type TalentProfile = {
  id: ID;
  name: string;
  position: string;
  location: string;
  specialization: string;
  experience: string;
  availability: string;
  rating: number;
  reviews: number;
  summary: string;
  skills: string[];
  imageUrl: string;
};

export type ContactMessage = {
  id: ID;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  newsletter: boolean;
  createdAt: string;
  isRead: boolean;
};

export type TalentApplication = {
  id: ID;
  jobId?: ID;
  talentId?: ID;
  name: string;
  email: string;
  phone: string;
  portfolio: string;
  skills: string;
  experience: string;
  note: string;
  createdAt: string;
  isReviewed: boolean;
};

export type CartItem = {
  productId: ID;
  size?: string;
  color?: string;
  qty: number;
};

export type QuoteRequest = {
  id: ID;
  name: string;
  email: string;
  items: CartItem[];
  subtotal: number;
  createdAt: string;
};

export type Service = { id: ID; title: string; description: string; imageUrl: string; features: string[]; priceLabel: string };
export type Supplier = { id: ID; name: string; category: string; location: string; specialties: string[]; rating: number; reviews: number; trustScore: string; imageUrl: string };
export type Testimonial = { id: ID; quote: string; author: string; role: string; imageUrl: string };
export type TeamMember = { id: ID; name: string; role: string; summary: string; imageUrl: string };
export type Faq = { id: ID; question: string; answer: string };
export type User = { id: ID; name: string; email: string; role: Role; active: boolean; createdAt: string; password?: string };
export type SavedKind = 'products' | 'jobs' | 'talent';
export type ToastType = 'success' | 'error' | 'info';

export type SearchResults = {
  products: Product[];
  jobs: Job[];
  talent: TalentProfile[];
  suppliers: Supplier[];
};

export type DemoState = {
  version: number;
  products: Product[];
  collections: Collection[];
  jobs: Job[];
  talent: TalentProfile[];
  contacts: ContactMessage[];
  applications: TalentApplication[];
  suppliers: Supplier[];
  services: Service[];
  testimonials: Testimonial[];
  team: TeamMember[];
  faqs: Faq[];
  users: User[];
  savedProducts: ID[];
  savedJobs: ID[];
  savedTalent: ID[];
  cart: CartItem[];
  quoteRequests: QuoteRequest[];
  newsletterEmails: string[];
  jobAlerts: { id: ID; email: string; category: string; createdAt: string }[];
  bookings: { id: ID; name: string; email: string; service: string; createdAt: string }[];
  counter: number;
};

export type Page<T> = { items: T[]; total: number; page: number; pageSize: number; totalPages: number };
export type Session = { userId: ID; email: string; role: Role; accessToken?: string; refreshToken?: string; roles?: string[] };
