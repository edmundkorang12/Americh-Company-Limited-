import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  clearSessionCookie,
  createSession,
  emitSessionCookie,
  hasEnvAdminCredential,
  hashPassword,
  isRequestAuthenticated,
  isSetupRequired,
  recordFailedLogin,
  requireAdmin,
  revokeSession,
  verifyAdminPassword,
} from './server/auth.ts';
import {
  computeAdminStats,
  loadStore,
  persistStore,
  removeUploadedFileIfUnused,
  UPLOAD_DIR,
} from './server/db.ts';
import {
  aboutOwnersUpdateSchema,
  adminLoginSchema,
  adminPasswordSchema,
  inquiryCreateSchema,
  inquiryUpdateSchema,
  inspectionCreateSchema,
  inspectionUpdateSchema,
  propertyUpsertSchema,
  siteSettingsUpdateSchema,
  slugify,
  testimonialCreateSchema,
} from './server/validation.ts';
import {
  getSupabaseAdmin,
  getSupabaseConfig,
  getSupabasePublic,
  mapInspectionRow,
  mapInquiryRow,
  mapOwnerRow,
  mapPropertyRow,
  mapServiceRow,
  mapSettingsRow,
  mapTestimonialRow,
  sanitizeFilterValue,
} from './server/supabase.ts';
import type { Property, PropertyImage } from './src/types/index.ts';

dotenv.config();

const app = express();
app.set('trust proxy', 1);

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

// Strict allowlist CORS for cross-origin frontend deployments (e.g. Vercel -> Render)
function getAllowedOrigins(): Set<string> {
  const allowed = new Set<string>();
  const rawList = [process.env.ALLOWED_ORIGINS || '', process.env.APP_URL || ''].join(',');
  for (const entry of rawList.split(',')) {
    const trimmed = entry.trim().replace(/\/+$/, '');
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        allowed.add(parsed.origin);
      }
    } catch {
      // ignore malformed origin entries
    }
  }
  return allowed;
}

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    const allowedOrigins = getAllowedOrigins();
    if (allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
      res.setHeader('Vary', 'Origin');
    }
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (!req.path.startsWith('/uploads/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
  }
  next();
});

// Basic security headers (avoid X-Frame-Options to remain compatible with preview iframe)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Detect image MIME type strictly via magic bytes
function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // PNG
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // WebP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  // GIF
  if (buffer.subarray(0, 4).toString('ascii') === 'GIF8') {
    return { ext: '.gif', mime: 'image/gif' };
  }
  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB per image
    files: 10,
  },
});

function sortImages(images: PropertyImage[]): PropertyImage[] {
  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
  const hasPrimary = sorted.some((img) => img.isPrimary);
  return sorted.map((img, idx) => ({
    ...img,
    sortOrder: idx,
    isPrimary: hasPrimary ? img.isPrimary : idx === 0,
  }));
}

function getUniqueSlug(base: string, excludeId?: string): string {
  const store = loadStore();
  const rootSlug = slugify(base) || `property-${crypto.randomBytes(3).toString('hex')}`;
  let candidate = rootSlug;
  let counter = 2;
  while (
    store.properties.some(
      (p) => p.slug === candidate && (!excludeId || p.id !== excludeId)
    )
  ) {
    candidate = `${rootSlug}-${counter}`;
    counter += 1;
  }
  return candidate;
}

// ============================================================
// PUBLIC API ROUTES
// ============================================================

app.get('/api/health', (_req, res) => {
  const sb = getSupabaseConfig();
  res.json({
    ok: true,
    service: 'americh-co-ltd',
    supabasePublic: sb.publicEnabled,
    supabaseAdmin: sb.adminEnabled,
    serviceRoleValid: sb.serviceRoleValid,
  });
});

app.get('/api/settings', async (_req, res) => {
  const sb = getSupabasePublic();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('site_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();
      if (!error && data) {
        res.json(mapSettingsRow(data as Record<string, unknown>));
        return;
      }
    } catch (err) {
      console.error('Supabase settings read failed, using fallback store:', err);
    }
  }
  const store = loadStore();
  res.json(store.settings);
});

app.get('/api/services', async (_req, res) => {
  const sb = getSupabasePublic();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('services')
        .select('*')
        .order('order_index', { ascending: true });
      if (!error && data && data.length > 0) {
        res.json(data.map((r) => mapServiceRow(r as Record<string, unknown>)));
        return;
      }
    } catch (err) {
      console.error('Supabase services read failed, using fallback store:', err);
    }
  }
  const store = loadStore();
  const ordered = [...store.services].sort((a, b) => a.orderIndex - b.orderIndex);
  res.json(ordered);
});

app.get('/api/testimonials', async (_req, res) => {
  const sb = getSupabasePublic();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('testimonials')
        .select('*')
        .eq('approved', true)
        .order('created_at', { ascending: false });
      if (!error && data) {
        res.json(data.map((r) => mapTestimonialRow(r as Record<string, unknown>)));
        return;
      }
    } catch (err) {
      console.error('Supabase testimonials read failed, using fallback store:', err);
    }
  }
  const store = loadStore();
  res.json(store.testimonials.filter((t) => t.approved));
});

function isMissingOwnersTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === '42P01' || error.code === 'PGRST205') return true;
  const msg = (error.message || '').toLowerCase();
  return msg.includes('about_owners') && (msg.includes('does not exist') || msg.includes('schema cache'));
}

app.get('/api/owners', async (_req, res) => {
  const sb = getSupabasePublic();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('about_owners')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (!error && data) {
        res.json(data.map((r) => mapOwnerRow(r as Record<string, unknown>)));
        return;
      }
      if (error && !isMissingOwnersTableError(error)) {
        console.error('Supabase owners read failed, using fallback store:', error.message);
      }
    } catch (err) {
      console.error('Supabase owners read failed, using fallback store:', err);
    }
  }
  const store = loadStore();
  const ordered = [...(store.owners || [])].sort((a, b) => a.sortOrder - b.sortOrder);
  res.json(ordered);
});

app.get('/api/properties', async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const transactionType =
    typeof req.query.transactionType === 'string' ? req.query.transactionType.trim() : '';
  const location = typeof req.query.location === 'string' ? req.query.location.trim().toLowerCase() : '';
  const minPrice = req.query.minPrice !== undefined && req.query.minPrice !== '' ? Number(req.query.minPrice) : null;
  const maxPrice = req.query.maxPrice !== undefined && req.query.maxPrice !== '' ? Number(req.query.maxPrice) : null;
  const bedrooms = req.query.bedrooms !== undefined && req.query.bedrooms !== '' ? Number(req.query.bedrooms) : null;
  const bathrooms = req.query.bathrooms !== undefined && req.query.bathrooms !== '' ? Number(req.query.bathrooms) : null;
  const featured = req.query.featured === 'true';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

  const sb = getSupabasePublic();
  if (sb) {
    try {
      let query = sb
        .from('properties')
        .select('*, property_images(*)', { count: 'exact' })
        .eq('published', true);

      if (search) {
        const clean = sanitizeFilterValue(search);
        if (clean) {
          query = query.or(
            `title.ilike.%${clean}%,location.ilike.%${clean}%,region.ilike.%${clean}%,category.ilike.%${clean}%,description.ilike.%${clean}%`
          );
        }
      }
      if (category && category !== 'All') query = query.eq('category', category);
      if (transactionType && transactionType !== 'All') query = query.eq('transaction_type', transactionType);
      if (location && location !== 'all') {
        const cleanLoc = sanitizeFilterValue(location);
        if (cleanLoc) {
          query = query.or(`location.ilike.%${cleanLoc}%,region.ilike.%${cleanLoc}%`);
        }
      }
      if (minPrice !== null && Number.isFinite(minPrice)) query = query.gte('price', minPrice);
      if (maxPrice !== null && Number.isFinite(maxPrice)) query = query.lte('price', maxPrice);
      if (bedrooms !== null && Number.isFinite(bedrooms) && bedrooms > 0) query = query.gte('bedrooms', bedrooms);
      if (bathrooms !== null && Number.isFinite(bathrooms) && bathrooms > 0) query = query.gte('bathrooms', bathrooms);
      if (featured) query = query.eq('featured', true);

      if (sort === 'price_asc') query = query.order('price', { ascending: true });
      else if (sort === 'price_desc') query = query.order('price', { ascending: false });
      else query = query.order('created_at', { ascending: false });

      const from = (page - 1) * limit;
      const to = from + limit - 1;
      const { data, count, error } = await query.range(from, to);

      if (!error && data && (data.length > 0 || search || category !== '' || getSupabaseConfig().adminEnabled)) {
        const locRes = await sb.from('properties').select('location').eq('published', true);
        const locations = Array.from(
          new Set(((locRes.data || []) as { location: string }[]).map((r) => r.location))
        ).sort((a, b) => a.localeCompare(b));
        const total = count ?? data.length;
        res.json({
          items: data.map((r) => mapPropertyRow(r as Record<string, unknown>, sb)),
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
          locations,
        });
        return;
      }
    } catch (err) {
      console.error('Supabase properties query failed, using fallback store:', err);
    }
  }

  const store = loadStore();
  let results = store.properties.filter((p) => p.published);

  if (search) {
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(search) ||
        p.location.toLowerCase().includes(search) ||
        p.region.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search)
    );
  }
  if (category && category !== 'All') {
    results = results.filter((p) => p.category === category);
  }
  if (transactionType && transactionType !== 'All') {
    results = results.filter((p) => p.transactionType === transactionType);
  }
  if (location && location !== 'all') {
    results = results.filter(
      (p) =>
        p.location.toLowerCase().includes(location) ||
        p.region.toLowerCase().includes(location)
    );
  }
  if (minPrice !== null && Number.isFinite(minPrice)) {
    results = results.filter((p) => p.price >= minPrice);
  }
  if (maxPrice !== null && Number.isFinite(maxPrice)) {
    results = results.filter((p) => p.price <= maxPrice);
  }
  if (bedrooms !== null && Number.isFinite(bedrooms) && bedrooms > 0) {
    results = results.filter((p) => (p.bedrooms ?? 0) >= bedrooms);
  }
  if (bathrooms !== null && Number.isFinite(bathrooms) && bathrooms > 0) {
    results = results.filter((p) => (p.bathrooms ?? 0) >= bathrooms);
  }
  if (featured) {
    results = results.filter((p) => p.featured);
  }

  switch (sort) {
    case 'price_asc':
      results.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      results.sort((a, b) => b.price - a.price);
      break;
    default:
      results.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
      break;
  }

  const allPublished = store.properties.filter((p) => p.published);
  const locations = Array.from(
    new Set(allPublished.map((p) => p.location))
  ).sort((a, b) => a.localeCompare(b));

  const total = results.length;
  const start = (page - 1) * limit;
  const items = results.slice(start, start + limit).map((p) => ({
    ...p,
    images: sortImages(p.images),
  }));

  res.json({
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    locations,
  });
});

app.get('/api/properties/:slug', async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const sb = getSupabasePublic();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('properties')
        .select('*, property_images(*)')
        .eq('slug', slug)
        .eq('published', true)
        .maybeSingle();
      if (!error && data) {
        const property = mapPropertyRow(data as Record<string, unknown>, sb);
        const simRes = await sb
          .from('properties')
          .select('*, property_images(*)')
          .eq('published', true)
          .neq('id', property.id)
          .eq('category', property.category)
          .limit(3);
        const similar = ((simRes.data || []) as Record<string, unknown>[]).map((r) =>
          mapPropertyRow(r, sb)
        );
        res.json({ property, similar });
        return;
      }
    } catch (err) {
      console.error('Supabase property detail read failed, using fallback store:', err);
    }
  }

  const store = loadStore();
  const prop = store.properties.find((p) => p.slug === slug && p.published);
  if (!prop) {
    res.status(404).json({ error: 'Property not found.' });
    return;
  }
  const similar = store.properties
    .filter(
      (p) =>
        p.published &&
        p.id !== prop.id &&
        (p.category === prop.category || p.region === prop.region)
    )
    .slice(0, 3)
    .map((p) => ({ ...p, images: sortImages(p.images) }));

  res.json({
    property: { ...prop, images: sortImages(prop.images) },
    similar,
  });
});

app.post('/api/inquiries', async (req, res) => {
  const parsed = inquiryCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid inquiry submission.' });
    return;
  }
  const store = loadStore();
  let propertyTitle = parsed.data.propertyTitle;
  if (parsed.data.propertyId) {
    const match = store.properties.find((p) => p.id === parsed.data.propertyId);
    if (match) propertyTitle = match.title;
  }
  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    propertyId: parsed.data.propertyId,
    propertyTitle: propertyTitle ?? null,
    category: parsed.data.category,
    message: parsed.data.message,
    status: 'New' as const,
    createdAt: now,
    updatedAt: now,
  };

  const sb = getSupabasePublic();
  if (sb) {
    try {
      const { error } = await sb.from('inquiries').insert({
        id: record.id,
        name: record.name,
        phone: record.phone,
        email: record.email,
        property_id: record.propertyId,
        property_title: record.propertyTitle,
        category: record.category,
        message: record.message,
      });
      if (error) console.error('Supabase inquiry insert error:', error.message);
    } catch (err) {
      console.error('Supabase inquiry insert exception:', err);
    }
  }

  // Keep local store synced when service-role admin isn't enabled yet
  if (!getSupabaseAdmin()) {
    store.inquiries.unshift(record);
    persistStore(store);
  }
  res.status(201).json({ inquiry: record });
});

app.post('/api/inspections', async (req, res) => {
  const parsed = inspectionCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid inspection request.' });
    return;
  }
  const store = loadStore();
  let propertyTitle = parsed.data.propertyTitle;
  if (parsed.data.propertyId) {
    const match = store.properties.find((p) => p.id === parsed.data.propertyId);
    if (match) propertyTitle = match.title;
  }
  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    propertyId: parsed.data.propertyId,
    propertyTitle: propertyTitle ?? null,
    preferredDate: parsed.data.preferredDate,
    preferredTime: parsed.data.preferredTime,
    message: parsed.data.message,
    status: 'Pending' as const,
    adminNotes: '',
    createdAt: now,
    updatedAt: now,
  };

  const sb = getSupabasePublic();
  if (sb) {
    try {
      const { error } = await sb.from('inspection_requests').insert({
        id: record.id,
        name: record.name,
        phone: record.phone,
        email: record.email,
        property_id: record.propertyId,
        property_title: record.propertyTitle,
        preferred_date: record.preferredDate,
        preferred_time: record.preferredTime,
        message: record.message,
      });
      if (error) console.error('Supabase inspection insert error:', error.message);
    } catch (err) {
      console.error('Supabase inspection insert exception:', err);
    }
  }

  if (!getSupabaseAdmin()) {
    store.inspections.unshift(record);
    persistStore(store);
  }
  res.status(201).json({ inspection: record });
});

// Serve validated uploaded images safely with path confinement
app.get('/api/uploads/:filename', (req, res) => {
  const rawName = String(req.params.filename || '');
  const safeName = path.basename(rawName);
  if (!/^[a-f0-9-]+\.(jpg|jpeg|png|webp|gif)$/i.test(safeName)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  const resolved = path.resolve(UPLOAD_DIR, safeName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(resolved);
});

// Dynamic SEO files
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = process.env.APP_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  const store = loadStore();
  const staticPaths = [
    '/',
    '/properties',
    '/about',
    '/services',
    '/investments',
    '/inspection',
    '/contact',
    '/privacy',
    '/terms',
  ];
  const propEntries = store.properties
    .filter((p) => p.published)
    .map(
      (p) =>
        `  <url><loc>${escapeXml(`${baseUrl}/properties/${p.slug}`)}</loc><lastmod>${p.updatedAt.slice(0, 10)}</lastmod></url>`
    );
  const staticEntries = staticPaths.map(
    (p) => `  <url><loc>${escapeXml(`${baseUrl}${p}`)}</loc></url>`
  );
  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
        ...staticEntries,
        ...propEntries,
      ].join('\n')}\n</urlset>`
    );
});

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// ============================================================
// ADMIN AUTH ROUTES
// ============================================================

app.get('/api/admin/auth/status', (req, res) => {
  res.json({
    authenticated: isRequestAuthenticated(req),
    setupRequired: isSetupRequired(),
    envConfigured: hasEnvAdminCredential(),
  });
});

app.post('/api/admin/auth/setup', (req, res) => {
  if (!isSetupRequired()) {
    res.status(403).json({ error: 'Administrator password is already configured.' });
    return;
  }
  const parsed = adminPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password.' });
    return;
  }
  const store = loadStore();
  if (store.adminPasswordHash) {
    res.status(403).json({ error: 'Administrator password is already configured.' });
    return;
  }
  store.adminPasswordHash = hashPassword(parsed.data.password);
  persistStore(store);

  const { rawToken } = createSession();
  emitSessionCookie(res, rawToken);
  res.status(201).json({ authenticated: true, token: rawToken });
});

app.post('/api/admin/auth/login', (req, res) => {
  const limit = checkLoginRateLimit(req);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    res.status(429).json({
      error: `Too many failed attempts. Please wait ${Math.ceil(limit.retryAfterSec / 60)} minutes and try again.`,
    });
    return;
  }
  if (isSetupRequired()) {
    res.status(400).json({ error: 'Please create your administrator password first.' });
    return;
  }
  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Password required.' });
    return;
  }
  const valid = verifyAdminPassword(parsed.data.password);
  if (!valid) {
    recordFailedLogin(req);
    res.status(401).json({ error: 'Incorrect administrator password.' });
    return;
  }
  clearFailedLogins(req);
  const { rawToken } = createSession();
  emitSessionCookie(res, rawToken);
  res.json({ authenticated: true, token: rawToken });
});

app.post('/api/admin/auth/logout', (req, res) => {
  revokeSession(req);
  clearSessionCookie(res);
  res.json({ ok: true });
});

// ============================================================
// PROTECTED ADMIN ROUTES
// ============================================================

app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  const sb = getSupabaseAdmin();
  if (sb) {
    try {
      const [propsRes, inqRes, inspRes] = await Promise.all([
        sb.from('properties').select('*, property_images(*)').order('created_at', { ascending: false }),
        sb.from('inquiries').select('*').order('created_at', { ascending: false }),
        sb.from('inspection_requests').select('*').order('created_at', { ascending: false }),
      ]);
      if (propsRes.error || inqRes.error || inspRes.error) {
        const firstErr = propsRes.error || inqRes.error || inspRes.error;
        const msg = firstErr?.message || 'Supabase query failed.';
        const isPermDenied =
          firstErr?.code === '42501' || msg.toLowerCase().includes('permission denied');
        res.status(isPermDenied ? 403 : 500).json({
          error: isPermDenied
            ? `${msg}. Run supabase/migrations/003_fix_table_permissions.sql in Supabase SQL Editor and confirm SUPABASE_SERVICE_ROLE_KEY on Render is your exact service_role / sb_secret_ key.`
            : msg,
        });
        return;
      }
      const properties = (propsRes.data || []).map((r) => mapPropertyRow(r as Record<string, unknown>, sb));
      const inquiries = (inqRes.data || []).map((r) => mapInquiryRow(r as Record<string, unknown>));
      const inspections = (inspRes.data || []).map((r) => mapInspectionRow(r as Record<string, unknown>));
      res.json({
        stats: {
          totalProperties: properties.length,
          availableProperties: properties.filter((p) => p.status === 'Available').length,
          soldProperties: properties.filter((p) => p.status === 'Sold').length,
          rentedProperties: properties.filter((p) => p.status === 'Rented').length,
          totalInquiries: inquiries.length,
          newInquiries: inquiries.filter((i) => i.status === 'New').length,
          pendingInspections: inspections.filter((i) => i.status === 'Pending').length,
        },
        recentProperties: properties.slice(0, 5),
        recentInquiries: inquiries.slice(0, 5),
        recentInspections: inspections.slice(0, 5),
      });
      return;
    } catch (err) {
      console.error('Supabase admin overview failed:', err);
      res.status(500).json({ error: 'Unable to load dashboard data from Supabase.' });
      return;
    }
  }
  const store = loadStore();
  res.json({
    stats: computeAdminStats(store),
    recentProperties: [...store.properties]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 5)
      .map((p) => ({ ...p, images: sortImages(p.images) })),
    recentInquiries: store.inquiries.slice(0, 5),
    recentInspections: store.inspections.slice(0, 5),
  });
});

app.get('/api/admin/properties', requireAdmin, async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const sb = getSupabaseAdmin();
  if (sb) {
    try {
      let query = sb.from('properties').select('*, property_images(*)').order('updated_at', { ascending: false });
      if (status && status !== 'All') query = query.eq('status', status);
      if (search) {
        const clean = sanitizeFilterValue(search);
        if (clean) query = query.or(`title.ilike.%${clean}%,location.ilike.%${clean}%,category.ilike.%${clean}%`);
      }
      const { data, error } = await query;
      if (error) {
        res.status(500).json({ error: error.message });
        return;
      }
      res.json((data || []).map((r) => mapPropertyRow(r as Record<string, unknown>, sb)));
      return;
    } catch (err) {
      console.error('Supabase admin properties list failed:', err);
      res.status(500).json({ error: 'Unable to load properties from Supabase.' });
      return;
    }
  }
  const store = loadStore();
  let list = [...store.properties];
  if (search) {
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(search) ||
        p.location.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)
    );
  }
  if (status && status !== 'All') {
    list = list.filter((p) => p.status === status);
  }
  list.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  res.json(list.map((p) => ({ ...p, images: sortImages(p.images) })));
});

app.get('/api/admin/properties/:id', requireAdmin, async (req, res) => {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from('properties')
      .select('*, property_images(*)')
      .eq('id', req.params.id)
      .maybeSingle();
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    res.json(mapPropertyRow(data as Record<string, unknown>, sb));
    return;
  }
  const store = loadStore();
  const prop = store.properties.find((p) => p.id === req.params.id);
  if (!prop) {
    res.status(404).json({ error: 'Property not found.' });
    return;
  }
  res.json({ ...prop, images: sortImages(prop.images) });
});

app.post('/api/admin/properties', requireAdmin, async (req, res) => {
  const parsed = propertyUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid property data.' });
    return;
  }
  const sb = getSupabaseAdmin();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const slug = getUniqueSlug(parsed.data.slug || parsed.data.title);
  if (sb) {
    const { data, error } = await sb
      .from('properties')
      .insert({
        id,
        slug: `${slugify(parsed.data.slug || parsed.data.title) || 'property'}-${crypto.randomBytes(2).toString('hex')}`,
        title: parsed.data.title,
        category: parsed.data.category,
        transaction_type: parsed.data.transactionType,
        price: parsed.data.price,
        currency: parsed.data.currency,
        location: parsed.data.location,
        region: parsed.data.region,
        description: parsed.data.description,
        bedrooms: parsed.data.bedrooms,
        bathrooms: parsed.data.bathrooms,
        land_size: parsed.data.landSize,
        building_size: parsed.data.buildingSize,
        amenities: parsed.data.amenities,
        status: parsed.data.status,
        verification_status: parsed.data.verificationStatus,
        featured: parsed.data.featured,
        published: parsed.data.published,
        is_sample: parsed.data.isSample,
      })
      .select()
      .single();
    if (error || !data) {
      res.status(500).json({ error: error?.message || 'Failed to save property in Supabase.' });
      return;
    }
    if (parsed.data.images && parsed.data.images.length > 0) {
      const imgInsert = await sb.from('property_images').insert(
        parsed.data.images.map((img, idx) => ({
          property_id: id,
          storage_path: img.path,
          alt: img.alt || parsed.data.title,
          sort_order: idx,
          is_primary: img.isPrimary || idx === 0,
        }))
      );
      if (imgInsert.error) {
        res.status(500).json({ error: `Property saved, but images failed: ${imgInsert.error.message}` });
        return;
      }
    }
    const fresh = await sb.from('properties').select('*, property_images(*)').eq('id', id).single();
    res.status(201).json(mapPropertyRow((fresh.data || data) as Record<string, unknown>, sb));
    return;
  }

  const store = loadStore();
  const images: PropertyImage[] = sortImages(
    (parsed.data.images || []).map((img, idx) => ({
      id: img.id || crypto.randomUUID(),
      propertyId: id,
      path: img.path,
      alt: img.alt || parsed.data.title,
      sortOrder: idx,
      isPrimary: img.isPrimary,
      createdAt: now,
    }))
  );
  const created: Property = {
    id,
    slug,
    title: parsed.data.title,
    category: parsed.data.category,
    transactionType: parsed.data.transactionType,
    price: parsed.data.price,
    currency: parsed.data.currency,
    location: parsed.data.location,
    region: parsed.data.region,
    description: parsed.data.description,
    bedrooms: parsed.data.bedrooms,
    bathrooms: parsed.data.bathrooms,
    landSize: parsed.data.landSize,
    buildingSize: parsed.data.buildingSize,
    amenities: parsed.data.amenities,
    status: parsed.data.status,
    verificationStatus: parsed.data.verificationStatus,
    featured: parsed.data.featured,
    published: parsed.data.published,
    isSample: parsed.data.isSample,
    images,
    createdAt: now,
    updatedAt: now,
  };
  store.properties.unshift(created);
  persistStore(store);
  res.status(201).json(created);
});

app.put('/api/admin/properties/:id', requireAdmin, async (req, res) => {
  const parsed = propertyUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid property data.' });
    return;
  }
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from('properties')
      .update({
        title: parsed.data.title,
        category: parsed.data.category,
        transaction_type: parsed.data.transactionType,
        price: parsed.data.price,
        currency: parsed.data.currency,
        location: parsed.data.location,
        region: parsed.data.region,
        description: parsed.data.description,
        bedrooms: parsed.data.bedrooms,
        bathrooms: parsed.data.bathrooms,
        land_size: parsed.data.landSize,
        building_size: parsed.data.buildingSize,
        amenities: parsed.data.amenities,
        status: parsed.data.status,
        verification_status: parsed.data.verificationStatus,
        featured: parsed.data.featured,
        published: parsed.data.published,
        is_sample: parsed.data.isSample,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .select()
      .maybeSingle();
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    if (parsed.data.images) {
      const delRes = await sb.from('property_images').delete().eq('property_id', req.params.id);
      if (delRes.error) {
        res.status(500).json({ error: `Failed to update property images: ${delRes.error.message}` });
        return;
      }
      if (parsed.data.images.length > 0) {
        const insRes = await sb.from('property_images').insert(
          parsed.data.images.map((img, i) => ({
            property_id: req.params.id,
            storage_path: img.path,
            alt: img.alt || parsed.data.title,
            sort_order: i,
            is_primary: img.isPrimary || i === 0,
          }))
        );
        if (insRes.error) {
          res.status(500).json({ error: `Failed to save property images: ${insRes.error.message}` });
          return;
        }
      }
    }
    const fresh = await sb.from('properties').select('*, property_images(*)').eq('id', req.params.id).single();
    res.json(mapPropertyRow((fresh.data || data) as Record<string, unknown>, sb));
    return;
  }

  const store = loadStore();
  const idx = store.properties.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Property not found.' });
    return;
  }
  const existing = store.properties[idx];
  const oldImagePaths = existing.images.map((i) => i.path);
  const now = new Date().toISOString();
  const slug = getUniqueSlug(parsed.data.slug || parsed.data.title, existing.id);

  const nextImages: PropertyImage[] = parsed.data.images
    ? sortImages(
        parsed.data.images.map((img, i) => ({
          id: img.id || crypto.randomUUID(),
          propertyId: existing.id,
          path: img.path,
          alt: img.alt || parsed.data.title,
          sortOrder: i,
          isPrimary: img.isPrimary,
          createdAt: now,
        }))
      )
    : existing.images;

  const updated: Property = {
    ...existing,
    slug,
    title: parsed.data.title,
    category: parsed.data.category,
    transactionType: parsed.data.transactionType,
    price: parsed.data.price,
    currency: parsed.data.currency,
    location: parsed.data.location,
    region: parsed.data.region,
    description: parsed.data.description,
    bedrooms: parsed.data.bedrooms,
    bathrooms: parsed.data.bathrooms,
    landSize: parsed.data.landSize,
    buildingSize: parsed.data.buildingSize,
    amenities: parsed.data.amenities,
    status: parsed.data.status,
    verificationStatus: parsed.data.verificationStatus,
    featured: parsed.data.featured,
    published: parsed.data.published,
    isSample: parsed.data.isSample,
    images: nextImages,
    updatedAt: now,
  };
  store.properties[idx] = updated;
  persistStore(store);

  const nextPathSet = new Set(nextImages.map((i) => i.path));
  for (const oldPath of oldImagePaths) {
    if (!nextPathSet.has(oldPath)) {
      removeUploadedFileIfUnused(oldPath, store);
    }
  }

  res.json(updated);
});

app.patch('/api/admin/properties/:id/flags', requireAdmin, async (req, res) => {
  const sb = getSupabaseAdmin();
  if (sb) {
    const patch: Record<string, boolean> = {};
    if (typeof req.body?.published === 'boolean') patch.published = req.body.published;
    if (typeof req.body?.featured === 'boolean') patch.featured = req.body.featured;
    const { data, error } = await sb
      .from('properties')
      .update(patch)
      .eq('id', req.params.id)
      .select('*, property_images(*)')
      .maybeSingle();
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    res.json(mapPropertyRow(data as Record<string, unknown>, sb));
    return;
  }

  const store = loadStore();
  const idx = store.properties.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Property not found.' });
    return;
  }
  const existing = store.properties[idx];
  const updated: Property = {
    ...existing,
    published:
      typeof req.body?.published === 'boolean' ? req.body.published : existing.published,
    featured:
      typeof req.body?.featured === 'boolean' ? req.body.featured : existing.featured,
    updatedAt: new Date().toISOString(),
  };
  store.properties[idx] = updated;
  persistStore(store);
  res.json(updated);
});

app.delete('/api/admin/properties/:id', requireAdmin, async (req, res) => {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from('properties').delete().eq('id', req.params.id);
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.json({ ok: true });
    return;
  }

  const store = loadStore();
  const target = store.properties.find((p) => p.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Property not found.' });
    return;
  }
  const removedPaths = target.images.map((i) => i.path);
  store.properties = store.properties.filter((p) => p.id !== req.params.id);
  persistStore(store);

  for (const filePath of removedPaths) {
    removeUploadedFileIfUnused(filePath, store);
  }
  res.json({ ok: true });
});

// Device multi-image upload endpoint (magic-byte validated, Supabase Storage when configured)
app.post(
  '/api/admin/uploads',
  requireAdmin,
  (req: Request, res: Response, next: NextFunction) => {
    upload.array('images', 10)(req, res, (err: unknown) => {
      if (err) {
        const msg =
          err instanceof multer.MulterError
            ? err.code === 'LIMIT_FILE_SIZE'
              ? 'Each image must be 8 MB or smaller.'
              : 'Maximum 10 images per upload.'
            : 'Failed to process uploaded files.';
        res.status(400).json({ error: msg });
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response) => {
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) {
      res.status(400).json({ error: 'Please select at least one image file.' });
      return;
    }
    const sb = getSupabaseAdmin();
    const { bucket } = getSupabaseConfig();
    const uploaded: { path: string; alt: string; originalName: string }[] = [];

    if (!sb && !fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }

    for (const file of files) {
      const detected = detectImageExtension(file.buffer);
      if (!detected) {
        res.status(400).json({
          error: `Unsupported file type for "${file.originalname}". Only JPG, PNG, WebP, and GIF images are allowed.`,
        });
        return;
      }
      const filename = `${crypto.randomUUID()}${detected.ext}`;
      const alt = file.originalname.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 120);

      if (sb) {
        const { error } = await sb.storage.from(bucket).upload(filename, file.buffer, {
          contentType: detected.mime,
          upsert: false,
        });
        if (error) {
          res.status(500).json({ error: `Storage upload failed: ${error.message}` });
          return;
        }
        const { data: pub } = sb.storage.from(bucket).getPublicUrl(filename);
        uploaded.push({ path: pub.publicUrl, alt, originalName: file.originalname });
      } else {
        const destination = path.resolve(UPLOAD_DIR, filename);
        if (!destination.startsWith(UPLOAD_DIR + path.sep)) {
          res.status(400).json({ error: 'Invalid upload destination.' });
          return;
        }
        fs.writeFileSync(destination, file.buffer);
        uploaded.push({ path: `/api/uploads/${filename}`, alt, originalName: file.originalname });
      }
    }
    res.status(201).json({ files: uploaded });
  }
);

app.get('/api/admin/inquiries', requireAdmin, async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const sb = getSupabaseAdmin();
  if (sb) {
    let query = sb.from('inquiries').select('*').order('created_at', { ascending: false });
    if (status && status !== 'All') query = query.eq('status', status);
    if (search) {
      const clean = sanitizeFilterValue(search);
      if (clean) query = query.or(`name.ilike.%${clean}%,phone.ilike.%${clean}%,email.ilike.%${clean}%,message.ilike.%${clean}%`);
    }
    const { data, error } = await query;
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.json((data || []).map((r) => mapInquiryRow(r as Record<string, unknown>)));
    return;
  }
  const store = loadStore();
  let items = [...store.inquiries];
  if (status && status !== 'All') {
    items = items.filter((i) => i.status === status);
  }
  if (search) {
    items = items.filter(
      (i) =>
        i.name.toLowerCase().includes(search) ||
        i.phone.toLowerCase().includes(search) ||
        i.email.toLowerCase().includes(search) ||
        (i.propertyTitle || '').toLowerCase().includes(search) ||
        i.message.toLowerCase().includes(search)
    );
  }
  res.json(items);
});

app.patch('/api/admin/inquiries/:id', requireAdmin, async (req, res) => {
  const parsed = inquiryUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid inquiry status.' });
    return;
  }
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from('inquiries')
      .update({ status: parsed.data.status })
      .eq('id', req.params.id)
      .select()
      .maybeSingle();
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json(mapInquiryRow(data as Record<string, unknown>));
    return;
  }
  const store = loadStore();
  const idx = store.inquiries.findIndex((i) => i.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }
  store.inquiries[idx] = {
    ...store.inquiries[idx],
    status: parsed.data.status,
    updatedAt: new Date().toISOString(),
  };
  persistStore(store);
  res.json(store.inquiries[idx]);
});

app.delete('/api/admin/inquiries/:id', requireAdmin, async (req, res) => {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from('inquiries').delete().eq('id', req.params.id);
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.json({ ok: true });
    return;
  }
  const store = loadStore();
  const before = store.inquiries.length;
  store.inquiries = store.inquiries.filter((i) => i.id !== req.params.id);
  if (store.inquiries.length === before) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }
  persistStore(store);
  res.json({ ok: true });
});

app.get('/api/admin/inspections', requireAdmin, async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const sb = getSupabaseAdmin();
  if (sb) {
    let query = sb.from('inspection_requests').select('*').order('created_at', { ascending: false });
    if (status && status !== 'All') query = query.eq('status', status);
    const { data, error } = await query;
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.json((data || []).map((r) => mapInspectionRow(r as Record<string, unknown>)));
    return;
  }
  const store = loadStore();
  let items = [...store.inspections];
  if (status && status !== 'All') {
    items = items.filter((i) => i.status === status);
  }
  res.json(items);
});

app.patch('/api/admin/inspections/:id', requireAdmin, async (req, res) => {
  const parsed = inspectionUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid inspection update.' });
    return;
  }
  const sb = getSupabaseAdmin();
  if (sb) {
    const patch: Record<string, unknown> = {};
    if (parsed.data.status !== undefined) patch.status = parsed.data.status;
    if (parsed.data.adminNotes !== undefined) patch.admin_notes = parsed.data.adminNotes;
    if (parsed.data.preferredDate !== undefined) patch.preferred_date = parsed.data.preferredDate;
    if (parsed.data.preferredTime !== undefined) patch.preferred_time = parsed.data.preferredTime;
    const { data, error } = await sb
      .from('inspection_requests')
      .update(patch)
      .eq('id', req.params.id)
      .select()
      .maybeSingle();
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Inspection request not found.' });
      return;
    }
    res.json(mapInspectionRow(data as Record<string, unknown>));
    return;
  }
  const store = loadStore();
  const idx = store.inspections.findIndex((i) => i.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Inspection request not found.' });
    return;
  }
  const current = store.inspections[idx];
  store.inspections[idx] = {
    ...current,
    status: parsed.data.status ?? current.status,
    adminNotes: parsed.data.adminNotes ?? current.adminNotes,
    preferredDate: parsed.data.preferredDate ?? current.preferredDate,
    preferredTime: parsed.data.preferredTime ?? current.preferredTime,
    updatedAt: new Date().toISOString(),
  };
  persistStore(store);
  res.json(store.inspections[idx]);
});

app.delete('/api/admin/inspections/:id', requireAdmin, async (req, res) => {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from('inspection_requests').delete().eq('id', req.params.id);
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.json({ ok: true });
    return;
  }
  const store = loadStore();
  const before = store.inspections.length;
  store.inspections = store.inspections.filter((i) => i.id !== req.params.id);
  if (store.inspections.length === before) {
    res.status(404).json({ error: 'Inspection request not found.' });
    return;
  }
  persistStore(store);
  res.json({ ok: true });
});

app.get('/api/admin/testimonials', requireAdmin, async (_req, res) => {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from('testimonials').select('*').order('created_at', { ascending: false });
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.json((data || []).map((r) => mapTestimonialRow(r as Record<string, unknown>)));
    return;
  }
  res.json(loadStore().testimonials);
});

app.post('/api/admin/testimonials', requireAdmin, async (req, res) => {
  const parsed = testimonialCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial.' });
    return;
  }
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from('testimonials')
      .insert({
        client_name: parsed.data.clientName,
        client_role: parsed.data.clientRole,
        quote: parsed.data.quote,
        approved: parsed.data.approved,
      })
      .select()
      .single();
    if (error || !data) {
      res.status(500).json({ error: error?.message || 'Failed to create testimonial.' });
      return;
    }
    res.status(201).json(mapTestimonialRow(data as Record<string, unknown>));
    return;
  }
  const store = loadStore();
  const record = {
    id: crypto.randomUUID(),
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };
  store.testimonials.unshift(record);
  persistStore(store);
  res.status(201).json(record);
});

app.delete('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from('testimonials').delete().eq('id', req.params.id);
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.json({ ok: true });
    return;
  }
  const store = loadStore();
  store.testimonials = store.testimonials.filter((t) => t.id !== req.params.id);
  persistStore(store);
  res.json({ ok: true });
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  const parsed = siteSettingsUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' });
    return;
  }
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from('site_settings')
      .upsert({
        id: 1,
        business_name: parsed.data.businessName,
        business_phone: parsed.data.businessPhone,
        whatsapp_number: parsed.data.whatsappNumber,
        business_email: parsed.data.businessEmail,
        office_address: parsed.data.officeAddress,
        business_hours: parsed.data.businessHours,
        hero_heading: parsed.data.heroHeading,
        hero_description: parsed.data.heroDescription,
        facebook_url: parsed.data.facebookUrl,
        instagram_url: parsed.data.instagramUrl,
        linkedin_url: parsed.data.linkedinUrl,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (error || !data) {
      res.status(500).json({ error: error?.message || 'Failed to update settings.' });
      return;
    }
    res.json(mapSettingsRow(data as Record<string, unknown>));
    return;
  }
  const store = loadStore();
  store.settings = {
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  persistStore(store);
  res.json(store.settings);
});

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

app.get('/api/admin/owners', requireAdmin, async (_req, res) => {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from('about_owners')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (error) {
      if (isMissingOwnersTableError(error)) {
        const fallback = [...(loadStore().owners || [])].sort((a, b) => a.sortOrder - b.sortOrder);
        res.json({ owners: fallback, needsMigration: true });
        return;
      }
      res.status(500).json({ error: error.message || 'Failed to load owners.' });
      return;
    }
    res.json({
      owners: (data || []).map((r) => mapOwnerRow(r as Record<string, unknown>)),
      needsMigration: false,
    });
    return;
  }
  const ordered = [...(loadStore().owners || [])].sort((a, b) => a.sortOrder - b.sortOrder);
  res.json({ owners: ordered, needsMigration: false });
});

app.put('/api/admin/owners', requireAdmin, async (req, res) => {
  const parsed = aboutOwnersUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid owner details.' });
    return;
  }
  const now = new Date().toISOString();
  const sb = getSupabaseAdmin();

  if (sb) {
    const { data: existingRows, error: fetchError } = await sb
      .from('about_owners')
      .select('id');
    if (fetchError) {
      if (isMissingOwnersTableError(fetchError)) {
        res.status(503).json({
          error:
            'The about_owners table has not been created in Supabase yet. Run supabase/migrations/002_about_owners.sql in your Supabase SQL Editor first.',
        });
        return;
      }
      res.status(500).json({ error: fetchError.message || 'Failed to read existing owners.' });
      return;
    }

    const upsertedPayload = parsed.data.owners.map((owner, idx) => ({
      id: owner.id && UUID_REGEX.test(owner.id) ? owner.id : crypto.randomUUID(),
      name: owner.name,
      role: owner.role,
      bio: owner.bio,
      image_url: owner.image,
      sort_order: idx,
      updated_at: now,
    }));

    if (upsertedPayload.length > 0) {
      const { error: upsertError } = await sb
        .from('about_owners')
        .upsert(upsertedPayload, { onConflict: 'id' });
      if (upsertError) {
        res.status(500).json({ error: upsertError.message || 'Failed to save owners.' });
        return;
      }
    }

    const keepIds = new Set(upsertedPayload.map((o) => o.id));
    const removedIds = (existingRows || [])
      .map((r) => String((r as Record<string, unknown>).id ?? ''))
      .filter((id) => id && !keepIds.has(id));

    if (removedIds.length > 0) {
      const { error: deleteError } = await sb
        .from('about_owners')
        .delete()
        .in('id', removedIds);
      if (deleteError) {
        res.status(500).json({ error: deleteError.message || 'Failed to remove deleted owners.' });
        return;
      }
    }

    const { data: finalRows, error: readBackError } = await sb
      .from('about_owners')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (readBackError) {
      res.status(500).json({ error: readBackError.message || 'Failed to reload saved owners.' });
      return;
    }

    res.json({
      owners: (finalRows || []).map((r) => mapOwnerRow(r as Record<string, unknown>)),
      needsMigration: false,
    });
    return;
  }

  const store = loadStore();
  const previousImages = (store.owners || []).map((o) => o.image);
  const nextOwners = parsed.data.owners.map((owner, idx) => ({
    id: owner.id && owner.id.trim() ? owner.id.trim() : crypto.randomUUID(),
    name: owner.name,
    role: owner.role,
    bio: owner.bio,
    image: owner.image,
    sortOrder: idx,
    updatedAt: now,
  }));
  store.owners = nextOwners;
  persistStore(store);

  const nextImageSet = new Set(nextOwners.map((o) => o.image));
  for (const prevImg of previousImages) {
    if (prevImg && !nextImageSet.has(prevImg)) {
      removeUploadedFileIfUnused(prevImg, store);
    }
  }

  res.json({ owners: nextOwners, needsMigration: false });
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// ============================================================
// VITE MIDDLEWARE (DEV) / STATIC DIST (PROD)
// ============================================================

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');
    if (fs.existsSync(indexHtml)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(indexHtml);
      });
    } else {
      app.get('/', (_req, res) => {
        res.json({ ok: true, service: 'americh-co-ltd-api', status: 'running' });
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Americh Co. Ltd server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
