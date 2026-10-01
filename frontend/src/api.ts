import type {
  AddToCartInput,
  Address,
  AddressInput,
  ApplyInput,
  Cart,
  CatalogFacets,
  CheckoutInput,
  Collection,
  ContactInput,
  ContactMessage,
  CurrentUser,
  Job,
  JobApplication,
  JobFacets,
  JobFilters,
  LoginInput,
  Order,
  OrderSummary,
  Page,
  Product,
  ProductFilters,
  RegisterInput,
  SavedJob,
  SavedProduct,
  Session,
  TalentApplication,
  TalentInput,
  UpdateProfileInput,
} from './types';

// Relative by default so the dev server proxy and a production reverse proxy both work without a
// rebuild. Override with VITE_API_URL only when the API lives on another origin.
const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

const STORAGE_KEY = 'apparel-dotz.session';
const REFRESH_MARGIN_MS = 30_000;

interface ProblemDetails {
  title?: string;
  status?: number;
  detail?: string;
  errors?: Record<string, string[]>;
}

/** An error carrying the HTTP status plus any per-field validation messages. */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string[]>;

  constructor(message: string, status: number, fieldErrors: Record<string, string[]> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  /** True when the request failed purely because the user is not authenticated. */
  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

// ---------------------------------------------------------------------------------------------
// Session storage
// ---------------------------------------------------------------------------------------------

type Listener = (session: Session | null) => void;

function readStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    // A half-written or stale-shaped value must not crash the app on boot.
    return parsed && typeof parsed.accessToken === 'string' && typeof parsed.refreshToken === 'string'
      ? parsed
      : null;
  } catch {
    return null;
  }
}

let session: Session | null = readStoredSession();
const listeners = new Set<Listener>();

export function getSession(): Session | null {
  return session;
}

/** Subscribe to session changes. Returns an unsubscribe function. */
export function subscribeSession(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setSession(next: Session | null): void {
  session = next;
  try {
    if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private-browsing or quota failures must not break the session in memory.
  }
  listeners.forEach(listener => listener(next));
}

/** True when the stored session carries the administrator role. */
export function hasRole(role: string): boolean {
  return session?.roles.includes(role) ?? false;
}

export const isAdmin = (): boolean => hasRole('Admin');

// ---------------------------------------------------------------------------------------------
// Core request pipeline
// ---------------------------------------------------------------------------------------------

function buildQuery(params: Record<string, unknown> = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

async function toApiError(response: Response): Promise<ApiError> {
  let problem: ProblemDetails | null = null;
  try {
    problem = (await response.json()) as ProblemDetails;
  } catch {
    problem = null;
  }

  const fieldErrors = problem?.errors ?? {};

  // RFC 7807 puts the human sentence in `detail` and a short label in `title`. Validation
  // responses use `errors` instead and have no useful detail.
  let message = problem?.detail?.trim() || problem?.title?.trim() || '';
  const fieldMessages = Object.entries(fieldErrors).filter(([, list]) => list?.length);
  if (!message && fieldMessages.length) {
    message = fieldMessages.map(([field, list]) => `${field}: ${list.join(' ')}`).join(' ');
  }
  if (!message) message = `Request failed with status ${response.status}.`;

  return new ApiError(message, response.status, fieldErrors);
}

async function send(path: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers);
  // Let the browser set the boundary for multipart bodies; forcing JSON would corrupt uploads.
  if (init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (init.body) headers.set('Accept', 'application/json');

  return fetch(`${BASE}${path}`, { ...init, headers, credentials: 'omit' });
}

async function refreshTokens(): Promise<boolean> {
  const current = session;
  if (!current?.refreshToken) return false;

  const response = await send('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken: current.refreshToken }),
  });

  if (!response.ok) {
    // The refresh token is spent or the family was revoked after a replay: the session is gone.
    if (response.status === 401) setSession(null);
    return false;
  }

  const rotated = (await response.json()) as Session;
  setSession(rotated);
  return true;
}

// Concurrent 401s must not each start their own rotation. The second rotation would present an
// already-revoked token, which the API treats as a replay and answers by killing the whole
// family -- logging the user out for a benign burst of parallel requests.
let inFlightRefresh: Promise<boolean> | null = null;

function refreshOnce(): Promise<boolean> {
  inFlightRefresh ??= refreshTokens().finally(() => {
    inFlightRefresh = null;
  });
  return inFlightRefresh;
}

function isExpiringSoon(): boolean {
  if (!session?.accessTokenExpiresAt) return false;
  const expiry = Date.parse(session.accessTokenExpiresAt);
  return Number.isFinite(expiry) && expiry - Date.now() <= REFRESH_MARGIN_MS;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  /** Internal: prevents an infinite refresh/retry loop. */
  retryOnUnauthorized?: boolean;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, retryOnUnauthorized = true, signal } = options;

  if (retryOnUnauthorized && session && isExpiringSoon()) {
    await refreshOnce();
  }

  const headers = new Headers();
  if (session) headers.set('Authorization', `Bearer ${session.accessToken}`);

  const response = await send(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  if (response.ok) {
    if (response.status === 204) return undefined as T;
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }

  if (response.status === 401 && retryOnUnauthorized && session?.refreshToken) {
    if (await refreshOnce()) {
      return request<T>(path, { ...options, retryOnUnauthorized: false });
    }
    setSession(null);
  }

  throw await toApiError(response);
}

// ---------------------------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------------------------

export const api = {
  // Auth -------------------------------------------------------------------------------------
  login: (input: LoginInput) =>
    request<Session>('/auth/login', { method: 'POST', body: input }).then(established => {
      setSession(established);
      return established;
    }),

  register: (input: RegisterInput) =>
    request<Session>('/auth/register', { method: 'POST', body: input }).then(established => {
      setSession(established);
      return established;
    }),

  logout: async (): Promise<boolean> => {
    const refreshToken = session?.refreshToken;
    // Clear locally first: the user asked to leave, and a failed revoke must not trap them.
    setSession(null);
    if (!refreshToken) return true;

    try {
      const response = await send('/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        // keepalive lets the revoke outlive the page transition that follows it. Without it the
        // browser can cancel the request on navigation and the token stays valid server-side until
        // it expires on its own.
        keepalive: true,
      });
      return response.ok;
    } catch {
      // Already signed out locally; the token expires on its own.
      return false;
    }
  },

  me: () => request<CurrentUser>('/auth/me'),
  updateProfile: (input: UpdateProfileInput) => request<void>('/auth/me', { method: 'PUT', body: input }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>('/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    }),

  // Catalog ----------------------------------------------------------------------------------
  products: (filters: ProductFilters = {}) =>
    request<Page<Product>>(`/catalog/products${buildQuery({ ...filters })}`),

  product: (id: number) => request<Product>(`/catalog/products/${id}`),

  productBySlug: (slug: string) => request<Product>(`/catalog/products/by-slug/${encodeURIComponent(slug)}`),

  collections: (includeProducts = true) =>
    request<Collection[]>(`/catalog/collections${buildQuery({ includeProducts })}`),

  collection: (id: number) => request<Collection>(`/catalog/collections/${id}`),

  facets: () => request<CatalogFacets>('/catalog/facets'),

  // Careers ----------------------------------------------------------------------------------
  jobs: (filters: JobFilters = {}) => request<Page<Job>>(`/jobs${buildQuery({ ...filters })}`),

  job: (id: number) => request<Job>(`/jobs/${id}`),

  jobBySlug: (slug: string) => request<Job>(`/jobs/by-slug/${encodeURIComponent(slug)}`),

  jobFacets: () => request<JobFacets>('/jobs/facets'),

  applyToJob: (jobId: number, input: ApplyInput) =>
    request<JobApplication>(`/jobs/${jobId}/apply`, { method: 'POST', body: input }),

  submitContact: (input: ContactInput) =>
    request<void>('/contact', { method: 'POST', body: input }),

  submitTalent: (input: TalentInput) =>
    request<void>('/talent', { method: 'POST', body: input }),

  // Cart -------------------------------------------------------------------------------------
  cart: () => request<Cart>('/cart'),
  addToCart: (input: AddToCartInput) =>
    request<Cart>('/cart/items', { method: 'POST', body: input }),
  setCartItemQuantity: (itemId: number, quantity: number) =>
    request<Cart>(`/cart/items/${itemId}`, { method: 'PUT', body: { quantity } }),
  removeCartItem: (itemId: number) => request<Cart>(`/cart/items/${itemId}`, { method: 'DELETE' }),
  clearCart: () => request<Cart>('/cart', { method: 'DELETE' }),

  // Orders -----------------------------------------------------------------------------------
  orders: (page = 1, pageSize = 10) =>
    request<Page<OrderSummary>>(`/orders${buildQuery({ page, pageSize })}`),

  order: (id: number) => request<Order>(`/orders/${id}`),

  checkout: (input: CheckoutInput) => request<Order>('/orders/checkout', { method: 'POST', body: input }),

  cancelOrder: (id: number) => request<Order>(`/orders/${id}/cancel`, { method: 'POST' }),

  // Account ----------------------------------------------------------------------------------
  savedProducts: () => request<SavedProduct[]>('/account/saved-products'),
  // Saving is idempotent: it returns the saved record either way. Removing answers 204, so the
  // caller re-reads the list rather than patching a local copy.
  saveProduct: (productId: number) => request<SavedProduct>(`/account/saved-products/${productId}`, { method: 'PUT' }),
  unsaveProduct: (productId: number) =>
    request<void>(`/account/saved-products/${productId}`, { method: 'DELETE' }),

  savedJobs: () => request<SavedJob[]>('/account/saved-jobs'),
  saveJob: (jobId: number) => request<SavedJob>(`/account/saved-jobs/${jobId}`, { method: 'PUT' }),
  unsaveJob: (jobId: number) => request<void>(`/account/saved-jobs/${jobId}`, { method: 'DELETE' }),

  myApplications: (page = 1, pageSize = 20) =>
    request<Page<JobApplication>>(`/account/applications${buildQuery({ page, pageSize })}`),

  myContactMessages: (page = 1, pageSize = 20) =>
    request<Page<ContactMessage>>(`/account/contact-messages${buildQuery({ page, pageSize })}`),

  myTalentApplications: (page = 1, pageSize = 20) =>
    request<Page<TalentApplication>>(`/account/talent-applications${buildQuery({ page, pageSize })}`),

  addresses: () => request<Address[]>('/account/addresses'),
  createAddress: (input: AddressInput) => request<Address>('/account/addresses', { method: 'POST', body: input }),
  updateAddress: (id: number, input: AddressInput) =>
    request<Address>(`/account/addresses/${id}`, { method: 'PUT', body: input }),
  deleteAddress: (id: number) => request<void>(`/account/addresses/${id}`, { method: 'DELETE' }),

  // Admin ------------------------------------------------------------------------------------
  adminApplications: (page = 1, pageSize = 25) =>
    request<Page<JobApplication>>(`/admin/applications${buildQuery({ page, pageSize })}`),

  setApplicationStatus: (id: number, status: JobApplication['status']) =>
    request<JobApplication>(`/admin/applications/${id}/status`, { method: 'PATCH', body: { status } }),

  adminContactMessages: (page = 1, pageSize = 25) =>
    request<Page<ContactMessage>>(`/admin/contact-messages${buildQuery({ page, pageSize })}`),

  adminTalentApplications: (page = 1, pageSize = 25) =>
    request<Page<TalentApplication>>(`/admin/talent-applications${buildQuery({ page, pageSize })}`),

  // The review flag is a query parameter on this route, not a body property.
  reviewTalentApplication: (id: number, isReviewed = true) =>
    request<TalentApplication>(`/admin/talent-applications/${id}/review${buildQuery({ isReviewed })}`, {
      method: 'PATCH',
    }),
};
