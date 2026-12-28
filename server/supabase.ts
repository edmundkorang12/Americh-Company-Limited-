import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AboutOwner,
  InspectionRequest,
  Inquiry,
  Property,
  PropertyImage,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '../src/types/index.ts';

function normalizeSupabaseUrl(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      (parsed.protocol === 'http:' &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'))
    ) {
      return parsed.origin;
    }
  } catch {
    return '';
  }
  return '';
}

function detectSupabaseKeyRole(key: string): string {
  if (!key) return '';
  if (key.startsWith('sb_secret_')) return 'service_role';
  if (key.startsWith('sb_publishable_')) return 'anon';
  const parts = key.split('.');
  if (parts.length !== 3) return '';
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
      role?: unknown;
    };
    return typeof payload.role === 'string' ? payload.role : '';
  } catch {
    return '';
  }
}

export function getSupabaseConfig() {
  const url = normalizeSupabaseUrl(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  const anonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'property-images').trim();
  const adminKeyRole = detectSupabaseKeyRole(serviceRoleKey);

  return {
    url,
    anonKey,
    serviceRoleKey,
    bucket,
    adminKeyRole,
    serviceRoleValid: Boolean(serviceRoleKey && adminKeyRole === 'service_role'),
    publicEnabled: Boolean(url && (anonKey || serviceRoleKey)),
    adminEnabled: Boolean(url && serviceRoleKey),
  };
}

let cachedPublicClient: { key: string; client: SupabaseClient } | null = null;
let cachedAdminClient: { key: string; client: SupabaseClient } | null = null;

export function getSupabasePublic(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  const key = cfg.anonKey || cfg.serviceRoleKey;
  if (!cfg.url || !key) return null;
  const cacheKey = `${cfg.url}:${key.slice(-8)}`;
  if (!cachedPublicClient || cachedPublicClient.key !== cacheKey) {
    cachedPublicClient = {
      key: cacheKey,
      client: createClient(cfg.url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
    };
  }
  return cachedPublicClient.client;
}

export function getSupabaseAdmin(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.serviceRoleKey) return null;
  const cacheKey = `${cfg.url}:${cfg.serviceRoleKey.slice(-8)}`;
  if (!cachedAdminClient || cachedAdminClient.key !== cacheKey) {
    cachedAdminClient = {
      key: cacheKey,
      client: createClient(cfg.url, cfg.serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
    };
  }
  return cachedAdminClient.client;
}

function resolveImageUrl(storagePath: string, client: SupabaseClient): string {
  if (!storagePath) return '';
  if (
    storagePath.startsWith('http://') ||
    storagePath.startsWith('https://') ||
    storagePath.startsWith('/src/') ||
    storagePath.startsWith('/assets/') ||
    storagePath.startsWith('/api/uploads/')
  ) {
    return storagePath;
  }
  const { bucket } = getSupabaseConfig();
  const { data } = client.storage.from(bucket).getPublicUrl(storagePath);
  return data.publicUrl;
}

function mapPropertyImage(row: Record<string, unknown>, client: SupabaseClient): PropertyImage {
  return {
    id: String(row.id ?? ''),
    propertyId: String(row.property_id ?? ''),
    path: resolveImageUrl(String(row.storage_path ?? ''), client),
    alt: String(row.alt ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
    isPrimary: Boolean(row.is_primary),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function mapPropertyRow(row: Record<string, unknown>, client: SupabaseClient): Property {
  const rawImages = Array.isArray(row.property_images)
    ? (row.property_images as Record<string, unknown>[])
    : [];
  const mappedImages = rawImages
    .map((img) => mapPropertyImage(img, client))
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const hasPrimary = mappedImages.some((i) => i.isPrimary);
  const images = mappedImages.map((img, idx) => ({
    ...img,
    sortOrder: idx,
    isPrimary: hasPrimary ? img.isPrimary : idx === 0,
  }));

  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    title: String(row.title ?? ''),
    category: row.category as Property['category'],
    transactionType: row.transaction_type as Property['transactionType'],
    price: Number(row.price ?? 0),
    currency: (row.currency === 'USD' ? 'USD' : 'GHS'),
    location: String(row.location ?? ''),
    region: String(row.region ?? ''),
    description: String(row.description ?? ''),
    bedrooms: row.bedrooms === null || row.bedrooms === undefined ? null : Number(row.bedrooms),
    bathrooms: row.bathrooms === null || row.bathrooms === undefined ? null : Number(row.bathrooms),
    landSize: row.land_size ? String(row.land_size) : null,
    buildingSize: row.building_size ? String(row.building_size) : null,
    amenities: Array.isArray(row.amenities) ? row.amenities.map(String) : [],
    status: row.status as Property['status'],
    verificationStatus: row.verification_status as Property['verificationStatus'],
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    isSample: Boolean(row.is_sample),
    images,
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

export function mapServiceRow(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    orderIndex: Number(row.order_index ?? 0),
    title: String(row.title ?? ''),
    shortDescription: String(row.short_description ?? ''),
    fullDescription: String(row.full_description ?? ''),
    deliverables: Array.isArray(row.deliverables) ? row.deliverables.map(String) : [],
    idealFor: String(row.ideal_for ?? ''),
  };
}

export function mapTestimonialRow(row: Record<string, unknown>): Testimonial {
  return {
    id: String(row.id ?? ''),
    clientName: String(row.client_name ?? ''),
    clientRole: String(row.client_role ?? ''),
    quote: String(row.quote ?? ''),
    approved: Boolean(row.approved),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function mapOwnerRow(row: Record<string, unknown>): AboutOwner {
  return {
    id: String(row.id ?? ''),
    name: String(row.name ?? ''),
    role: String(row.role ?? ''),
    bio: String(row.bio ?? ''),
    image: String(row.image_url ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

export function mapSettingsRow(row: Record<string, unknown>): SiteSettings {
  return {
    businessName: String(row.business_name ?? 'Americh Co. Ltd'),
    businessPhone: String(row.business_phone ?? '0537301072'),
    whatsappNumber: String(row.whatsapp_number ?? '+233537301072'),
    businessEmail: String(row.business_email ?? ''),
    officeAddress: String(row.office_address ?? ''),
    businessHours: String(row.business_hours ?? ''),
    heroHeading: String(row.hero_heading ?? 'Find Your Place. Secure Your Future.'),
    heroDescription: String(row.hero_description ?? ''),
    facebookUrl: String(row.facebook_url ?? ''),
    instagramUrl: String(row.instagram_url ?? ''),
    linkedinUrl: String(row.linkedin_url ?? ''),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

export function mapInquiryRow(row: Record<string, unknown>): Inquiry {
  return {
    id: String(row.id ?? ''),
    name: String(row.name ?? ''),
    phone: String(row.phone ?? ''),
    email: String(row.email ?? ''),
    propertyId: row.property_id ? String(row.property_id) : null,
    propertyTitle: row.property_title ? String(row.property_title) : null,
    category: row.category as Inquiry['category'],
    message: String(row.message ?? ''),
    status: row.status as Inquiry['status'],
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

export function mapInspectionRow(row: Record<string, unknown>): InspectionRequest {
  return {
    id: String(row.id ?? ''),
    name: String(row.name ?? ''),
    phone: String(row.phone ?? ''),
    email: String(row.email ?? ''),
    propertyId: row.property_id ? String(row.property_id) : null,
    propertyTitle: row.property_title ? String(row.property_title) : null,
    preferredDate: String(row.preferred_date ?? ''),
    preferredTime: String(row.preferred_time ?? ''),
    message: String(row.message ?? ''),
    status: row.status as InspectionRequest['status'],
    adminNotes: String(row.admin_notes ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

// Sanitize search strings before passing into PostgREST .or() filters
export function sanitizeFilterValue(input: string): string {
  return input.replace(/[,()%\\*]/g, ' ').trim().slice(0, 120);
}
