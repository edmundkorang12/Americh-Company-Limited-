import { z } from 'zod';

export const propertyCategories = [
  'Residential',
  'Commercial',
  'Land',
  'Apartments',
  'Houses',
  'Rental',
] as const;

export const transactionTypes = ['Sale', 'Rent', 'Lease'] as const;

export const propertyStatuses = ['Available', 'Under Offer', 'Sold', 'Rented'] as const;

export const verificationStatuses = ['Pending Review', 'Unverified', 'Verified'] as const;

export const inquiryStatuses = [
  'New',
  'Contacted',
  'Inspection Scheduled',
  'Negotiation',
  'Closed',
  'Not Interested',
] as const;

export const inquiryCategories = [
  'General',
  'Property',
  'Investment',
  'Service',
  'Diaspora Advisory',
] as const;

export const inspectionStatuses = [
  'Pending',
  'Confirmed',
  'Completed',
  'Cancelled',
  'Rescheduled',
] as const;

export function safeUrlSchema(label: string) {
  return z
    .string()
    .trim()
    .max(500, `${label} is too long`)
    .refine(
      (val) => {
        if (!val) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === 'https:' || parsed.protocol === 'http:';
        } catch {
          return false;
        }
      },
      { message: `${label} must start with https:// or http://` }
    );
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90);
}

export function isSafeImagePath(p: string): boolean {
  if (
    p.startsWith('/api/uploads/') ||
    p.startsWith('/src/assets/images/') ||
    p.startsWith('/assets/')
  ) {
    return true;
  }
  try {
    const parsed = new URL(p);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const propertyImageInputSchema = z.object({
  id: z.string().optional(),
  path: z
    .string()
    .trim()
    .min(1)
    .max(1000)
    .refine(isSafeImagePath, { message: 'Invalid image path' }),
  alt: z.string().trim().max(240).default(''),
  sortOrder: z.number().int().min(0).default(0),
  isPrimary: z.boolean().default(false),
});

export const propertyUpsertSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  slug: z.string().trim().max(120).optional(),
  category: z.enum(propertyCategories),
  transactionType: z.enum(transactionTypes),
  price: z.coerce.number().finite().min(0, 'Price cannot be negative').max(99999999999),
  currency: z.enum(['GHS', 'USD']).default('GHS'),
  location: z.string().trim().min(2, 'Location is required').max(140),
  region: z.string().trim().min(2, 'Region is required').max(100),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(4000),
  bedrooms: z.union([z.coerce.number().int().min(0).max(50), z.null(), z.literal('')]).optional().transform((v) => (v === '' || v === undefined ? null : v)),
  bathrooms: z.union([z.coerce.number().int().min(0).max(50), z.null(), z.literal('')]).optional().transform((v) => (v === '' || v === undefined ? null : v)),
  landSize: z.string().trim().max(80).nullable().optional().transform((v) => (v ? v : null)),
  buildingSize: z.string().trim().max(80).nullable().optional().transform((v) => (v ? v : null)),
  amenities: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  status: z.enum(propertyStatuses).default('Available'),
  verificationStatus: z.enum(verificationStatuses).default('Pending Review'),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  isSample: z.boolean().default(false),
  images: z.array(propertyImageInputSchema).max(20).optional(),
});

export const inquiryCreateSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(120),
  phone: z.string().trim().min(7, 'Please enter a valid phone number').max(32),
  email: z.string().trim().email('Please enter a valid email address').or(z.literal('')).default(''),
  propertyId: z.string().trim().nullable().optional().transform((v) => (v ? v : null)),
  propertyTitle: z.string().trim().max(180).nullable().optional().transform((v) => (v ? v : null)),
  category: z.enum(inquiryCategories).default('General'),
  message: z.string().trim().min(5, 'Please share a brief message').max(2500),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(inquiryStatuses),
});

export const inspectionCreateSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(120),
  phone: z.string().trim().min(7, 'Please enter a valid phone number').max(32),
  email: z.string().trim().email('Please enter a valid email address').or(z.literal('')).default(''),
  propertyId: z.string().trim().nullable().optional().transform((v) => (v ? v : null)),
  propertyTitle: z.string().trim().max(180).nullable().optional().transform((v) => (v ? v : null)),
  preferredDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Please choose a valid inspection date'),
  preferredTime: z.string().trim().min(2, 'Please choose a preferred time').max(40),
  message: z.string().trim().max(2000).default(''),
});

export const inspectionUpdateSchema = z.object({
  status: z.enum(inspectionStatuses).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
  preferredDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  preferredTime: z.string().trim().min(2).max(40).optional(),
});

export const siteSettingsUpdateSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  businessPhone: z.string().trim().min(7).max(32),
  whatsappNumber: z.string().trim().min(7).max(32),
  businessEmail: z.string().trim().email('Invalid email address').or(z.literal('')).default(''),
  officeAddress: z.string().trim().max(300).default(''),
  businessHours: z.string().trim().max(200).default(''),
  heroHeading: z.string().trim().min(5).max(140),
  heroDescription: z.string().trim().min(10).max(600),
  facebookUrl: safeUrlSchema('Facebook URL').default(''),
  instagramUrl: safeUrlSchema('Instagram URL').default(''),
  linkedinUrl: safeUrlSchema('LinkedIn URL').default(''),
});

export const testimonialCreateSchema = z.object({
  clientName: z.string().trim().min(2).max(100),
  clientRole: z.string().trim().max(120).default(''),
  quote: z.string().trim().min(10).max(1000),
  approved: z.boolean().default(false),
});

export const aboutOwnerInputSchema = z.object({
  id: z.string().trim().max(100).optional(),
  name: z.string().trim().min(2, 'Owner name must be at least 2 characters').max(100),
  role: z.string().trim().min(2, 'Owner role/title is required').max(120),
  bio: z.string().trim().max(600, 'Bio must be 600 characters or fewer').default(''),
  image: z
    .string()
    .trim()
    .max(1000, 'Image URL is too long')
    .default('')
    .refine((val) => !val || isSafeImagePath(val), {
      message: 'Image must be an uploaded photo or a valid https:// / http:// URL',
    }),
});

export const aboutOwnersUpdateSchema = z.object({
  owners: z.array(aboutOwnerInputSchema).max(12, 'Maximum 12 owner profiles allowed'),
});

export const adminPasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters').max(200),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1, 'Please enter your administrator password').max(200),
});
