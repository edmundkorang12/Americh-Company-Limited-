-- Americh Co. Ltd — Supabase PostgreSQL Initial Schema
-- Run in Supabase SQL Editor or via Supabase CLI migrations

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Properties
CREATE TABLE IF NOT EXISTS public.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Residential', 'Commercial', 'Land', 'Apartments', 'Houses', 'Rental')),
  transaction_type text NOT NULL CHECK (transaction_type IN ('Sale', 'Rent', 'Lease')),
  price numeric(14, 2) NOT NULL CHECK (price >= 0),
  currency text NOT NULL DEFAULT 'GHS' CHECK (currency IN ('GHS', 'USD')),
  location text NOT NULL,
  region text NOT NULL,
  description text NOT NULL,
  bedrooms integer CHECK (bedrooms IS NULL OR bedrooms >= 0),
  bathrooms integer CHECK (bathrooms IS NULL OR bathrooms >= 0),
  land_size text,
  building_size text,
  amenities jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Under Offer', 'Sold', 'Rented')),
  verification_status text NOT NULL DEFAULT 'Pending Review' CHECK (verification_status IN ('Pending Review', 'Unverified', 'Verified')),
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_properties_published_featured ON public.properties (published, featured);
CREATE INDEX IF NOT EXISTS idx_properties_category ON public.properties (category);
CREATE INDEX IF NOT EXISTS idx_properties_location ON public.properties (location);
CREATE INDEX IF NOT EXISTS idx_properties_transaction_type ON public.properties (transaction_type);

-- 2. Property Images
CREATE TABLE IF NOT EXISTS public.property_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  alt text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_property_images_property_sort ON public.property_images (property_id, sort_order);

-- 3. Inquiries
CREATE TABLE IF NOT EXISTS public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL DEFAULT '',
  property_id uuid REFERENCES public.properties(id) ON DELETE SET NULL,
  property_title text,
  category text NOT NULL DEFAULT 'General' CHECK (category IN ('General', 'Property', 'Investment', 'Service', 'Diaspora Advisory')),
  message text NOT NULL,
  status text NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Inspection Scheduled', 'Negotiation', 'Closed', 'Not Interested')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status_created ON public.inquiries (status, created_at DESC);

-- 4. Inspection Requests
CREATE TABLE IF NOT EXISTS public.inspection_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL DEFAULT '',
  property_id uuid REFERENCES public.properties(id) ON DELETE SET NULL,
  property_title text,
  preferred_date date NOT NULL,
  preferred_time text NOT NULL,
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rescheduled')),
  admin_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inspection_requests_status_date ON public.inspection_requests (status, preferred_date);

-- 5. Services
CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  order_index integer NOT NULL,
  title text NOT NULL,
  short_description text NOT NULL,
  full_description text NOT NULL,
  deliverables jsonb NOT NULL DEFAULT '[]'::jsonb,
  ideal_for text NOT NULL DEFAULT ''
);

-- 6. Testimonials
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  client_role text NOT NULL DEFAULT '',
  quote text NOT NULL,
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Site Settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name text NOT NULL DEFAULT 'Americh Co. Ltd',
  business_phone text NOT NULL DEFAULT '0537301072',
  whatsapp_number text NOT NULL DEFAULT '+233537301072',
  business_email text NOT NULL DEFAULT '',
  office_address text NOT NULL DEFAULT '',
  business_hours text NOT NULL DEFAULT '',
  hero_heading text NOT NULL DEFAULT 'Find Your Place. Secure Your Future.',
  hero_description text NOT NULL DEFAULT 'Americh Co. Ltd guides individuals, families, diaspora clients, and institutional investors through residential sales, commercial real estate, leasing, land acquisition, and property management in Ghana.',
  facebook_url text NOT NULL DEFAULT '',
  instagram_url text NOT NULL DEFAULT '',
  linkedin_url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Admin Credentials & Sessions (server-side service role access only)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Updated-at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_properties_updated_at ON public.properties;
CREATE TRIGGER trg_properties_updated_at BEFORE UPDATE ON public.properties FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_inquiries_updated_at ON public.inquiries;
CREATE TRIGGER trg_inquiries_updated_at BEFORE UPDATE ON public.inquiries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_inspections_updated_at ON public.inspection_requests;
CREATE TRIGGER trg_inspections_updated_at BEFORE UPDATE ON public.inspection_requests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspection_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Public read policies (strictly published/approved content)
CREATE POLICY "Public can read published properties"
  ON public.properties FOR SELECT
  USING (published = true);

CREATE POLICY "Public can read images of published properties"
  ON public.property_images FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.properties p WHERE p.id = property_id AND p.published = true));

CREATE POLICY "Public can read services"
  ON public.services FOR SELECT
  USING (true);

CREATE POLICY "Public can read approved testimonials"
  ON public.testimonials FOR SELECT
  USING (approved = true);

CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  USING (true);

-- Public insert-only policies for validated lead capture
CREATE POLICY "Public can submit inquiries"
  ON public.inquiries FOR INSERT
  WITH CHECK (char_length(name) >= 2 AND char_length(phone) >= 7 AND char_length(message) >= 5);

CREATE POLICY "Public can submit inspection requests"
  ON public.inspection_requests FOR INSERT
  WITH CHECK (char_length(name) >= 2 AND char_length(phone) >= 7);

-- Note: Admin CRUD routes run strictly server-side using the Supabase service_role key
-- after verifying the HTTP-only HMAC admin session cookie. No public policies exist on admin_users,
-- nor SELECT/UPDATE/DELETE policies on inquiries or inspection_requests.

-- Supabase Storage bucket creation (run once in Storage or SQL editor)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('property-images', 'property-images', true) ON CONFLICT (id) DO NOTHING;
