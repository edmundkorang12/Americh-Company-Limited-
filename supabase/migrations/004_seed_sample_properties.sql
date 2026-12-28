-- Americh Co. Ltd — Restore the 9 Previous Sample Properties & Images into Supabase
-- Run once in Supabase SQL Editor (copy-paste this SQL code itself, NOT the file path)

INSERT INTO public.properties (
  id, slug, title, category, transaction_type, price, currency, location, region,
  description, bedrooms, bathrooms, land_size, building_size, amenities,
  status, verification_status, featured, published, is_sample, created_at
)
VALUES
  (
    '10000000-0000-4000-8000-000000000001',
    'sample-cantonments-contemporary-villa',
    'Cantonments Contemporary Villa (Sample)',
    'Houses', 'Sale', 11200000, 'GHS', 'Cantonments, Accra', 'Greater Accra',
    'Illustrative sample listing representing a five-bedroom detached tropical-modern residence designed around sunlit courtyards, deep teak overhangs, and a lap pool terrace. Replace or edit this sample record inside the admin dashboard when publishing live inventory.',
    5, 6, '0.25 acre', '540 sqm',
    '["Swimming Pool", "Backup Generator", "Security Post", "Fitted Kitchen", "Staff Quarters", "Landscaped Courtyard"]'::jsonb,
    'Available', 'Pending Review', true, true, true, '2026-11-10T09:00:00.000Z'
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'sample-airport-residential-sky-residence',
    'Airport Residential Sky Residence (Sample)',
    'Apartments', 'Sale', 5400000, 'GHS', 'Airport Residential, Accra', 'Greater Accra',
    'Illustrative sample listing showcasing an executive three-bedroom apartment with panoramic glazing, warm travertine stone floors, bespoke oak joinery, and quiet residential positioning near diplomatic corridors and Kotoka International Airport.',
    3, 4, NULL, '285 sqm',
    '["Elevator Access", "Reception Concierge", "Underground Parking", "Fitness Suite", "Air Conditioning", "Standby Power"]'::jsonb,
    'Available', 'Pending Review', true, true, true, '2026-11-14T10:30:00.000Z'
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'sample-osu-commercial-office-plaza',
    'Osu Commercial Office Plaza (Sample)',
    'Commercial', 'Lease', 245000, 'GHS', 'Osu, Accra', 'Greater Accra',
    'Illustrative sample listing depicting a mid-rise travertine and glass commercial property suited for corporate headquarters, professional firms, or flagship ground-floor retail along a high-visibility commercial corridor.',
    NULL, 6, '0.40 acre', '1,800 sqm',
    '["Curtain Wall Glazing", "Dedicated Parking", "Backup Generator", "Fiber Connectivity Ready", "Pedestrian Plaza", "Access Control"]'::jsonb,
    'Available', 'Pending Review', true, true, true, '2026-11-18T08:15:00.000Z'
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    'sample-east-legon-garden-townhouse',
    'East Legon Garden Townhouse (Sample)',
    'Residential', 'Sale', 4650000, 'GHS', 'East Legon, Accra', 'Greater Accra',
    'Illustrative sample listing representing a four-bedroom residence inside a serene gated townhouse community with warm architectural brick accents, steel balconies, and stone-paved internal roads.',
    4, 4, NULL, '310 sqm',
    '["Gated Enclave", "Private Balconies", "Water Storage System", "Solar Readiness", "Covered Driveway", "Paved Internal Roads"]'::jsonb,
    'Available', 'Pending Review', true, true, true, '2026-11-22T14:20:00.000Z'
  ),
  (
    '10000000-0000-4000-8000-000000000005',
    'sample-aburi-ridge-serviced-plot',
    'Aburi Ridge Serviced Plot (Sample)',
    'Land', 'Sale', 680000, 'GHS', 'Aburi Ridge, Eastern Region', 'Eastern Region',
    'Illustrative sample land listing overlooking green hillside ridges with a paved approach edge and cool highland climate, ideal for buyers planning a private weekend residence or long-term land holding.',
    NULL, NULL, '100 x 80 ft', NULL,
    '["Paved Approach Road", "Elevated Valley Outlook", "Boundary Demarcation", "Utility Access Nearby"]'::jsonb,
    'Available', 'Pending Review', true, true, true, '2026-11-25T11:00:00.000Z'
  ),
  (
    '10000000-0000-4000-8000-000000000006',
    'sample-labone-executive-rental-suite',
    'Labone Executive Rental Suite (Sample)',
    'Rental', 'Rent', 38000, 'GHS', 'Labone, Accra', 'Greater Accra',
    'Illustrative sample monthly rental listing for a calm two-bedroom residence conveniently positioned near cafes, embassies, and commercial offices in central Accra.',
    2, 2, NULL, '145 sqm',
    '["Backup Generator", "Reserved Parking", "Air Conditioning", "24/7 Security", "Balcony Seating"]'::jsonb,
    'Available', 'Pending Review', false, true, true, '2026-12-01T09:45:00.000Z'
  ),
  (
    '10000000-0000-4000-8000-000000000007',
    'sample-trasacco-valley-twilight-villa',
    'Trasacco Valley Signature Residence (Sample)',
    'Houses', 'Sale', 16500000, 'GHS', 'East Legon Hills, Accra', 'Greater Accra',
    'Illustrative sample listing of an architectural glass-and-limestone villa featuring a cantilevered upper suite, infinity-edge swimming pool, and expansive indoor-outdoor entertaining terrace.',
    6, 7, '0.45 acre', '720 sqm',
    '["Infinity Pool", "Outdoor Terrace", "Double Garage", "Guest Wing", "Solar Inverter Ready", "Automated Gate"]'::jsonb,
    'Available', 'Pending Review', true, true, true, '2026-12-04T16:10:00.000Z'
  ),
  (
    '10000000-0000-4000-8000-000000000008',
    'sample-spintex-commercial-retail-wing',
    'Spintex Corridor Retail & Office Wing (Sample)',
    'Commercial', 'Sale', 8900000, 'GHS', 'Spintex Road, Accra', 'Greater Accra',
    'Illustrative sample commercial acquisition suited for logistics, banking branches, showrooms, or owner-occupied corporate space along the busy Accra–Tema corridor.',
    NULL, 4, '0.32 acre', '1,150 sqm',
    '["Main Road Frontage", "Customer Parking", "Dedicated Transformer", "Loading Access"]'::jsonb,
    'Under Offer', 'Pending Review', false, true, true, '2026-12-07T12:00:00.000Z'
  ),
  (
    '10000000-0000-4000-8000-000000000009',
    'sample-tema-community-family-townhouse',
    'Tema Community 25 Family Home (Sample)',
    'Residential', 'Rent', 22000, 'GHS', 'Tema Community 25, Tema', 'Greater Accra',
    'Illustrative sample long-term residential rental inside a quiet master-planned community with generous room proportions, gated security, and paved street access.',
    3, 3, NULL, '215 sqm',
    '["Gated Estate", "Water Reservoir", "Private Yard", "Parking Space"]'::jsonb,
    'Available', 'Pending Review', false, true, true, '2026-12-10T10:00:00.000Z'
  )
ON CONFLICT (slug) DO NOTHING;

-- Attach images for all 9 sample properties (skips duplicates safely)
INSERT INTO public.property_images (property_id, storage_path, alt, sort_order, is_primary)
SELECT p.id, v.storage_path, v.alt, v.sort_order, v.is_primary
FROM (
  VALUES
    ('sample-cantonments-contemporary-villa', '/src/assets/images/prop_cantonments_villa_1798306520381.jpg', 'Contemporary detached villa exterior with lap pool and teak overhangs', 0, true),
    ('sample-cantonments-contemporary-villa', '/src/assets/images/prop_airport_penthouse_1798306519923.jpg', 'Sunlit modern living room interior with travertine floors', 1, false),
    ('sample-cantonments-contemporary-villa', '/src/assets/images/hero_accra_residence_1798306519220.jpg', 'Twilight architectural exterior terrace perspective', 2, false),
    ('sample-airport-residential-sky-residence', '/src/assets/images/prop_airport_penthouse_1798306519923.jpg', 'Executive apartment living area with floor-to-ceiling windows', 0, true),
    ('sample-airport-residential-sky-residence', '/src/assets/images/hero_accra_residence_1798306519220.jpg', 'Evening architectural view of luxury terrace and pool', 1, false),
    ('sample-osu-commercial-office-plaza', '/src/assets/images/prop_osu_commercial_1798306519818.jpg', 'Travertine and glass mid-rise commercial office building', 0, true),
    ('sample-east-legon-garden-townhouse', '/src/assets/images/prop_east_legon_townhouse_1798306520313.jpg', 'Gated contemporary townhouses at dusk with warm exterior lighting', 0, true),
    ('sample-east-legon-garden-townhouse', '/src/assets/images/prop_airport_penthouse_1798306519923.jpg', 'Modern interior living space reference', 1, false),
    ('sample-aburi-ridge-serviced-plot', '/src/assets/images/prop_aburi_land_plot_1798306522415.jpg', 'Serviced hillside land plot overlooking misty Aburi valley ridges', 0, true),
    ('sample-labone-executive-rental-suite', '/src/assets/images/prop_airport_penthouse_1798306519923.jpg', 'Refined rental apartment interior with natural daylight', 0, true),
    ('sample-trasacco-valley-twilight-villa', '/src/assets/images/hero_accra_residence_1798306519220.jpg', 'Glass and limestone luxury villa with infinity pool at twilight', 0, true),
    ('sample-trasacco-valley-twilight-villa', '/src/assets/images/prop_cantonments_villa_1798306520381.jpg', 'Alternative daytime garden and lap pool elevation', 1, false),
    ('sample-spintex-commercial-retail-wing', '/src/assets/images/prop_osu_commercial_1798306519818.jpg', 'Contemporary commercial building facade along landscaped walkway', 0, true),
    ('sample-tema-community-family-townhouse', '/src/assets/images/prop_east_legon_townhouse_1798306520313.jpg', 'Warm modern family townhouse development exterior', 0, true)
) AS v(slug, storage_path, alt, sort_order, is_primary)
JOIN public.properties p ON p.slug = v.slug
WHERE NOT EXISTS (
  SELECT 1
  FROM public.property_images pi
  WHERE pi.property_id = p.id AND pi.storage_path = v.storage_path
);
