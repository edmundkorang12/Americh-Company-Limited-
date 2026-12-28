-- Americh Co. Ltd — Editable About Page Owners
-- Run once in Supabase SQL Editor (Dashboard -> SQL Editor -> New query)

CREATE TABLE IF NOT EXISTS public.about_owners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_about_owners_sort_order ON public.about_owners (sort_order ASC, created_at ASC);

DROP TRIGGER IF EXISTS trg_about_owners_updated_at ON public.about_owners;
CREATE TRIGGER trg_about_owners_updated_at
  BEFORE UPDATE ON public.about_owners
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.about_owners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read about owners" ON public.about_owners;
CREATE POLICY "Public can read about owners"
  ON public.about_owners FOR SELECT
  USING (true);

-- Seed initial owners only if table is currently empty
INSERT INTO public.about_owners (name, role, bio, image_url, sort_order)
SELECT v.name, v.role, v.bio, v.image_url, v.sort_order
FROM (
  VALUES
    (
      'Kwame Mensah',
      'Co-Founder & Managing Director',
      'Leads strategic direction and residential sales oversight across Americh Co. Ltd.',
      '/src/assets/images/owner_portrait_1_1798307694741.jpg',
      0
    ),
    (
      'Abena Osei',
      'Co-Founder & Operations Director',
      'Oversees property management, leasing workflows, and inspection coordination.',
      '/src/assets/images/owner_portrait_2_1798307695328.jpg',
      1
    ),
    (
      'Kofi Boateng',
      'Co-Founder & Investment Partner',
      'Guides commercial acquisitions, land sourcing, and diaspora client briefings.',
      '/src/assets/images/owner_portrait_3_1798307696388.jpg',
      2
    )
) AS v(name, role, bio, image_url, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.about_owners);

-- Note: Admin create/update/delete runs strictly server-side using the Supabase service_role key
-- after verifying the signed admin session.
