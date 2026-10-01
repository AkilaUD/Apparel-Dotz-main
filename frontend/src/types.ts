// Wire contracts for the Apparel Dotz API.
//
// These mirror backend/Models/Dtos.cs. Two rules keep them honest:
//   * Enums arrive as *names*, not ordinals (the API registers JsonStringEnumConverter), so
//     "Paid" is a valid OrderStatus. A number here means the client is out of date.
//   * Properties the backend declares nullable are `| null` rather than optional, because the
//     JSON always contains the key. Optional (`?`) is reserved for query parameters.

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

// ---------------------------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------------------------

export interface Session {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  userId: string;
  email: string;
  displayName: string;
  roles: string[];
}

export interface CurrentUser {
  id: string;
  email: string;
  displayName: string | null;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  emailConfirmed: boolean;
  createdAt: string;
  roles: string[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  displayName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
}

export interface UpdateProfileInput {
  displayName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
}

export interface MessageResponse {
  message: string;
}

// ---------------------------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------------------------

export interface ProductVariant {
  id: number;
  name: string;
  sku: string;
  priceOverride: number | null;
  stockQuantity: number;
  isActive: boolean;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  imageUrl: string;
  category: string;
  collectionId: number;
  collectionName: string | null;
  isActive: boolean;
  isFeatured: boolean;
  variants: ProductVariant[];
  totalStock: number | null;
  isSaved: boolean;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  displayOrder: number;
  products: Product[];
}

export interface CatalogFacets {
  categories: string[];
  collections: Collection[];
  minPrice: number;
  maxPrice: number;
}

export interface ProductFilters {
  search?: string;
  category?: string;
  collectionId?: number;
  minPrice?: number;
  maxPrice?: number;
  featuredOnly?: boolean;
  page?: number;
  pageSize?: number;
}

// ---------------------------------------------------------------------------------------------
// Careers
// ---------------------------------------------------------------------------------------------

export type ApplicationStatus = 'Submitted' | 'Reviewing' | 'Accepted' | 'Rejected';

export interface Job {
  id: number;
  title: string;
  slug: string;
  description: string;
  location: string;
  jobType: string;
  requirements: string;
  salaryMin: number | null;
  salaryMax: number | null;
  isActive: boolean;
  createdAt: string;
  closingDate: string | null;
  isClosingSoon: boolean;
  applicationCount: number;
  isSaved: boolean;
}

export interface JobFacets {
  jobTypes: string[];
  locations: string[];
}

export interface JobFilters {
  search?: string;
  jobType?: string;
  location?: string;
  page?: number;
  pageSize?: number;
}

export interface JobApplication {
  id: number;
  jobPostingId: number;
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  coverLetter: string;
  resumeUrl: string;
  status: ApplicationStatus;
  appliedAt: string;
}

export interface ApplyInput {
  name: string;
  email: string;
  phone?: string | null;
  coverLetter?: string | null;
  resumeUrl?: string | null;
}

export interface ContactInput {
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface TalentInput {
  name: string;
  email: string;
  phone?: string | null;
  portfolio?: string | null;
  skills: string;
  experience?: string | null;
  resumeUrl?: string | null;
}

export interface TalentApplication {
  id: number;
  name: string;
  email: string;
  phone: string;
  portfolio: string;
  skills: string;
  experience: string;
  resumeUrl: string;
  createdAt: string;
  isReviewed: boolean;
}

// ---------------------------------------------------------------------------------------------
// Account
// ---------------------------------------------------------------------------------------------

export interface SavedProduct {
  productId: number;
  name: string;
  slug: string;
  price: number;
  imageUrl: string;
  savedAt: string;
}

export interface SavedJob {
  jobPostingId: number;
  title: string;
  slug: string;
  location: string;
  jobType: string;
  savedAt: string;
}

export interface Address {
  id: number;
  label: string;
  recipientName: string;
  line1: string;
  line2: string | null;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type AddressInput = Omit<Address, 'id'>;

// ---------------------------------------------------------------------------------------------
// Commerce
// ---------------------------------------------------------------------------------------------

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  slug: string;
  imageUrl: string;
  variantId: number | null;
  variantName: string | null;
  sku: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  availableStock: number | null;
}

export interface Cart {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shippingTotal: number;
  grandTotal: number;
  qualifiesForFreeShipping: boolean;
  amountToFreeShipping: number | null;
  currency: string;
}

export interface AddToCartInput {
  productId: number;
  variantId?: number | null;
  quantity?: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Paid'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded';

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  variantName: string | null;
  sku: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  grandTotal: number;
  currency: string;
  shippingName: string;
  line1: string;
  line2: string | null;
  city: string;
  postalCode: string;
  country: string;
  notes: string | null;
  paymentReference: string | null;
  placedAt: string;
  items: OrderItem[];
}

export interface OrderSummary {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  grandTotal: number;
  currency: string;
  placedAt: string;
  itemCount: number;
}

export interface CheckoutInput {
  shippingName: string;
  line1: string;
  line2?: string | null;
  city: string;
  postalCode: string;
  country: string;
  addressId?: number | null;
  notes?: string | null;
  paymentReference?: string | null;
}
