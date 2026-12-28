-- Americh Co. Ltd — Fix PostgreSQL / Supabase table grants for service_role and anon
-- Run once in Supabase SQL Editor (paste the SQL itself, not the file path)

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Full server-side access for service_role on all app tables
GRANT ALL ON TABLE public.properties TO service_role;
GRANT ALL ON TABLE public.property_images TO service_role;
GRANT ALL ON TABLE public.inquiries TO service_role;
GRANT ALL ON TABLE public.inspection_requests TO service_role;
GRANT ALL ON TABLE public.services TO service_role;
GRANT ALL ON TABLE public.testimonials TO service_role;
GRANT ALL ON TABLE public.site_settings TO service_role;
GRANT ALL ON TABLE public.admin_users TO service_role;

DO $$
BEGIN
  IF to_regclass('public.about_owners') IS NOT NULL THEN
    EXECUTE 'GRANT ALL ON TABLE public.about_owners TO service_role';
    EXECUTE 'GRANT SELECT ON TABLE public.about_owners TO anon, authenticated';
  END IF;
END $$;

GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Public read/insert privileges matching existing RLS policies
GRANT SELECT ON TABLE public.properties TO anon, authenticated;
GRANT SELECT ON TABLE public.property_images TO anon, authenticated;
GRANT SELECT ON TABLE public.services TO anon, authenticated;
GRANT SELECT ON TABLE public.testimonials TO anon, authenticated;
GRANT SELECT ON TABLE public.site_settings TO anon, authenticated;

GRANT INSERT ON TABLE public.inquiries TO anon, authenticated;
GRANT INSERT ON TABLE public.inspection_requests TO anon, authenticated;

-- Ensure future tables created in public automatically grant access to service_role
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;
