import type {
  AboutOwner,
  AdminAuthStatus,
  AdminStats,
  InspectionRequest,
  Inquiry,
  Property,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '../types/index.ts';

// Hold optional bearer token strictly in JS memory (never localStorage/sessionStorage)
let memoryAdminToken: string | null = null;

export function setMemoryAdminToken(token: string | null) {
  memoryAdminToken = token;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

const publicCache = new Map<string, { data: unknown; expiresAt: number }>();
const PUBLIC_CACHE_TTL_MS = 60_000;

function clearPublicCache() {
  publicCache.clear();
}

async function cachedPublicGet<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const hit = publicCache.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.data as T;
  }
  const data = await fetcher();
  publicCache.set(key, { data, expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS });
  return data;
}

function resolveApiUrl(url: string): string {
  if (!API_BASE || /^https?:\/\//i.test(url)) return url;
  return `${API_BASE}${url.startsWith('/') ? url : `/${url}`}`;
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  isAdmin = false
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (isAdmin) {
    headers.set('X-Requested-With', 'AmerichAdmin');
    if (memoryAdminToken) {
      headers.set('Authorization', `Bearer ${memoryAdminToken}`);
    }
  }
  const response = await fetch(resolveApiUrl(url), {
    ...options,
    headers,
    credentials: 'include',
  });
  const text = await response.text();
  const contentType = response.headers.get('content-type') || '';
  let data: unknown = null;
  let parsedJson = false;
  if (text) {
    try {
      data = JSON.parse(text);
      parsedJson = true;
    } catch {
      data = null;
    }
  }
  if (!response.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${response.status})`;
    const error = new Error(errMsg) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  if (response.status !== 204 && (!text || !parsedJson || !contentType.toLowerCase().includes('application/json'))) {
    const error = new Error('API endpoint returned an unexpected non-JSON response.') as Error & {
      status?: number;
    };
    error.status = response.status;
    throw error;
  }
  if (isAdmin && options.method && options.method.toUpperCase() !== 'GET') {
    clearPublicCache();
  }
  return data as T;
}

export interface PropertyListResponse {
  items: Property[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  locations: string[];
}

export const api = {
  getSettings: () => apiRequest<SiteSettings>('/api/settings'),
  getServices: () =>
    cachedPublicGet('services', () => apiRequest<ServiceItem[]>('/api/services')),
  getTestimonials: () =>
    cachedPublicGet('testimonials', () => apiRequest<Testimonial[]>('/api/testimonials')),
  getOwners: () =>
    cachedPublicGet('owners', () => apiRequest<AboutOwner[]>('/api/owners')),
  getProperties: (params: Record<string, string | number | boolean | undefined> = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([k, v]) => {
        if (v !== undefined && v !== '' && v !== 'All') {
          qs.set(k, String(v));
        }
      });
    const url = `/api/properties?${qs.toString()}`;
    return cachedPublicGet(url, () => apiRequest<PropertyListResponse>(url));
  },
  getPropertyBySlug: (slug: string) => {
    const url = `/api/properties/${encodeURIComponent(slug)}`;
    return cachedPublicGet(url, () =>
      apiRequest<{ property: Property; similar: Property[] }>(url)
    );
  },
  submitInquiry: (payload: {
    name: string;
    phone: string;
    email?: string;
    propertyId?: string | null;
    propertyTitle?: string | null;
    category: string;
    message: string;
  }) =>
    apiRequest<{ inquiry: Inquiry }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitInspection: (payload: {
    name: string;
    phone: string;
    email?: string;
    propertyId?: string | null;
    propertyTitle?: string | null;
    preferredDate: string;
    preferredTime: string;
    message?: string;
  }) =>
    apiRequest<{ inspection: InspectionRequest }>('/api/inspections', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin auth
  adminAuthStatus: () => apiRequest<AdminAuthStatus>('/api/admin/auth/status', {}, true),
  adminSetup: (password: string) =>
    apiRequest<{ authenticated: boolean; token: string }>(
      '/api/admin/auth/setup',
      { method: 'POST', body: JSON.stringify({ password }) },
      true
    ),
  adminLogin: (password: string) =>
    apiRequest<{ authenticated: boolean; token: string }>(
      '/api/admin/auth/login',
      { method: 'POST', body: JSON.stringify({ password }) },
      true
    ),
  adminLogout: () =>
    apiRequest<{ ok: boolean }>('/api/admin/auth/logout', { method: 'POST' }, true),

  // Admin data
  adminOverview: () =>
    apiRequest<{
      stats: AdminStats;
      recentProperties: Property[];
      recentInquiries: Inquiry[];
      recentInspections: InspectionRequest[];
    }>('/api/admin/overview', {}, true),
  adminListProperties: (params: { search?: string; status?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'All') qs.set('status', params.status);
    return apiRequest<Property[]>(`/api/admin/properties?${qs.toString()}`, {}, true);
  },
  adminGetProperty: (id: string) =>
    apiRequest<Property>(`/api/admin/properties/${encodeURIComponent(id)}`, {}, true),
  adminCreateProperty: (payload: Partial<Property>) =>
    apiRequest<Property>(
      '/api/admin/properties',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  adminUpdateProperty: (id: string, payload: Partial<Property>) =>
    apiRequest<Property>(
      `/api/admin/properties/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  adminTogglePropertyFlags: (
    id: string,
    payload: { published?: boolean; featured?: boolean }
  ) =>
    apiRequest<Property>(
      `/api/admin/properties/${encodeURIComponent(id)}/flags`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      true
    ),
  adminDeleteProperty: (id: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/admin/properties/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),
  adminUploadImages: (files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append('images', f));
    return apiRequest<{ files: { path: string; alt: string; originalName: string }[] }>(
      '/api/admin/uploads',
      { method: 'POST', body: form },
      true
    );
  },
  adminListInquiries: (params: { search?: string; status?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'All') qs.set('status', params.status);
    return apiRequest<Inquiry[]>(`/api/admin/inquiries?${qs.toString()}`, {}, true);
  },
  adminUpdateInquiry: (id: string, status: Inquiry['status']) =>
    apiRequest<Inquiry>(
      `/api/admin/inquiries/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      true
    ),
  adminDeleteInquiry: (id: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/admin/inquiries/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),
  adminListInspections: (status?: string) => {
    const qs = new URLSearchParams();
    if (status && status !== 'All') qs.set('status', status);
    return apiRequest<InspectionRequest[]>(
      `/api/admin/inspections?${qs.toString()}`,
      {},
      true
    );
  },
  adminUpdateInspection: (
    id: string,
    payload: { status?: InspectionRequest['status']; adminNotes?: string }
  ) =>
    apiRequest<InspectionRequest>(
      `/api/admin/inspections/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      true
    ),
  adminDeleteInspection: (id: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/admin/inspections/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),
  adminListTestimonials: () =>
    apiRequest<Testimonial[]>('/api/admin/testimonials', {}, true),
  adminCreateTestimonial: (payload: Omit<Testimonial, 'id' | 'createdAt'>) =>
    apiRequest<Testimonial>(
      '/api/admin/testimonials',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  adminDeleteTestimonial: (id: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/admin/testimonials/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),
  adminUpdateSettings: (payload: Omit<SiteSettings, 'updatedAt'>) =>
    apiRequest<SiteSettings>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  adminListOwners: () =>
    apiRequest<{ owners: AboutOwner[]; needsMigration?: boolean }>(
      '/api/admin/owners',
      {},
      true
    ),
  adminUpdateOwners: (
    owners: Array<{ id?: string; name: string; role: string; bio: string; image: string }>
  ) =>
    apiRequest<{ owners: AboutOwner[]; needsMigration?: boolean }>(
      '/api/admin/owners',
      { method: 'PUT', body: JSON.stringify({ owners }) },
      true
    ),
};
