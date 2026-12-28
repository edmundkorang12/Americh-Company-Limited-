import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AboutOwner,
  AdminStats,
  InspectionRequest,
  Inquiry,
  Property,
  PropertyImage,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '../src/types/index.ts';

export interface AdminSessionRecord {
  id: string;
  tokenHash: string;
  expiresAt: string;
  createdAt: string;
}

export interface StoreSchema {
  version: number;
  properties: Property[];
  inquiries: Inquiry[];
  inspections: InspectionRequest[];
  services: ServiceItem[];
  testimonials: Testimonial[];
  owners: AboutOwner[];
  settings: SiteSettings;
  adminPasswordHash: string | null;
  sessions: AdminSessionRecord[];
}

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'americh-store.json');

const IMG_CANTONMENTS = '/src/assets/images/prop_cantonments_villa_1798306520381.jpg';
const IMG_PENTHOUSE = '/src/assets/images/prop_airport_penthouse_1798306519923.jpg';
const IMG_COMMERCIAL = '/src/assets/images/prop_osu_commercial_1798306519818.jpg';
const IMG_TOWNHOUSE = '/src/assets/images/prop_east_legon_townhouse_1798306520313.jpg';
const IMG_LAND = '/src/assets/images/prop_aburi_land_plot_1798306522415.jpg';
const IMG_HERO = '/src/assets/images/hero_accra_residence_1798306519220.jpg';

function nowIso(): string {
  return new Date().toISOString();
}

function makeImg(
  propertyId: string,
  imgPath: string,
  alt: string,
  sortOrder: number,
  isPrimary: boolean
): PropertyImage {
  return {
    id: crypto.randomUUID(),
    propertyId,
    path: imgPath,
    alt,
    sortOrder,
    isPrimary,
    createdAt: nowIso(),
  };
}

function createSeedStore(): StoreSchema {
  const ts = nowIso();

  const p1 = '10000000-0000-4000-8000-000000000001';
  const p2 = '10000000-0000-4000-8000-000000000002';
  const p3 = '10000000-0000-4000-8000-000000000003';
  const p4 = '10000000-0000-4000-8000-000000000004';
  const p5 = '10000000-0000-4000-8000-000000000005';
  const p6 = '10000000-0000-4000-8000-000000000006';
  const p7 = '10000000-0000-4000-8000-000000000007';
  const p8 = '10000000-0000-4000-8000-000000000008';
  const p9 = '10000000-0000-4000-8000-000000000009';

  const properties: Property[] = [
    {
      id: p1,
      slug: 'sample-cantonments-contemporary-villa',
      title: 'Cantonments Contemporary Villa (Sample)',
      category: 'Houses',
      transactionType: 'Sale',
      price: 11200000,
      currency: 'GHS',
      location: 'Cantonments, Accra',
      region: 'Greater Accra',
      description:
        'Illustrative sample listing representing a five-bedroom detached tropical-modern residence designed around sunlit courtyards, deep teak overhangs, and a lap pool terrace. Replace or edit this sample record inside the admin dashboard when publishing live inventory.',
      bedrooms: 5,
      bathrooms: 6,
      landSize: '0.25 acre',
      buildingSize: '540 sqm',
      amenities: [
        'Swimming Pool',
        'Backup Generator',
        'Security Post',
        'Fitted Kitchen',
        'Staff Quarters',
        'Landscaped Courtyard',
      ],
      status: 'Available',
      verificationStatus: 'Pending Review',
      featured: true,
      published: true,
      isSample: true,
      images: [
        makeImg(p1, IMG_CANTONMENTS, 'Contemporary detached villa exterior with lap pool and teak overhangs', 0, true),
        makeImg(p1, IMG_PENTHOUSE, 'Sunlit modern living room interior with travertine floors', 1, false),
        makeImg(p1, IMG_HERO, 'Twilight architectural exterior terrace perspective', 2, false),
      ],
      createdAt: '2026-11-10T09:00:00.000Z',
      updatedAt: ts,
    },
    {
      id: p2,
      slug: 'sample-airport-residential-sky-residence',
      title: 'Airport Residential Sky Residence (Sample)',
      category: 'Apartments',
      transactionType: 'Sale',
      price: 5400000,
      currency: 'GHS',
      location: 'Airport Residential, Accra',
      region: 'Greater Accra',
      description:
        'Illustrative sample listing showcasing an executive three-bedroom apartment with panoramic glazing, warm travertine stone floors, bespoke oak joinery, and quiet residential positioning near diplomatic corridors and Kotoka International Airport.',
      bedrooms: 3,
      bathrooms: 4,
      landSize: null,
      buildingSize: '285 sqm',
      amenities: [
        'Elevator Access',
        'Reception Concierge',
        'Underground Parking',
        'Fitness Suite',
        'Air Conditioning',
        'Standby Power',
      ],
      status: 'Available',
      verificationStatus: 'Pending Review',
      featured: true,
      published: true,
      isSample: true,
      images: [
        makeImg(p2, IMG_PENTHOUSE, 'Executive apartment living area with floor-to-ceiling windows', 0, true),
        makeImg(p2, IMG_HERO, 'Evening architectural view of luxury terrace and pool', 1, false),
      ],
      createdAt: '2026-11-14T10:30:00.000Z',
      updatedAt: ts,
    },
    {
      id: p3,
      slug: 'sample-osu-commercial-office-plaza',
      title: 'Osu Commercial Office Plaza (Sample)',
      category: 'Commercial',
      transactionType: 'Lease',
      price: 245000,
      currency: 'GHS',
      location: 'Osu, Accra',
      region: 'Greater Accra',
      description:
        'Illustrative sample listing depicting a mid-rise travertine and glass commercial property suited for corporate headquarters, professional firms, or flagship ground-floor retail along a high-visibility commercial corridor.',
      bedrooms: null,
      bathrooms: 6,
      landSize: '0.40 acre',
      buildingSize: '1,800 sqm',
      amenities: [
        'Curtain Wall Glazing',
        'Dedicated Parking',
        'Backup Generator',
        'Fiber Connectivity Ready',
        'Pedestrian Plaza',
        'Access Control',
      ],
      status: 'Available',
      verificationStatus: 'Pending Review',
      featured: true,
      published: true,
      isSample: true,
      images: [
        makeImg(p3, IMG_COMMERCIAL, 'Travertine and glass mid-rise commercial office building', 0, true),
      ],
      createdAt: '2026-11-18T08:15:00.000Z',
      updatedAt: ts,
    },
    {
      id: p4,
      slug: 'sample-east-legon-garden-townhouse',
      title: 'East Legon Garden Townhouse (Sample)',
      category: 'Residential',
      transactionType: 'Sale',
      price: 4650000,
      currency: 'GHS',
      location: 'East Legon, Accra',
      region: 'Greater Accra',
      description:
        'Illustrative sample listing representing a four-bedroom residence inside a serene gated townhouse community with warm architectural brick accents, steel balconies, and stone-paved internal roads.',
      bedrooms: 4,
      bathrooms: 4,
      landSize: null,
      buildingSize: '310 sqm',
      amenities: [
        'Gated Enclave',
        'Private Balconies',
        'Water Storage System',
        'Solar Readiness',
        'Covered Driveway',
        'Paved Internal Roads',
      ],
      status: 'Available',
      verificationStatus: 'Pending Review',
      featured: true,
      published: true,
      isSample: true,
      images: [
        makeImg(p4, IMG_TOWNHOUSE, 'Gated contemporary townhouses at dusk with warm exterior lighting', 0, true),
        makeImg(p4, IMG_PENTHOUSE, 'Modern interior living space reference', 1, false),
      ],
      createdAt: '2026-11-22T14:20:00.000Z',
      updatedAt: ts,
    },
    {
      id: p5,
      slug: 'sample-aburi-ridge-serviced-plot',
      title: 'Aburi Ridge Serviced Plot (Sample)',
      category: 'Land',
      transactionType: 'Sale',
      price: 680000,
      currency: 'GHS',
      location: 'Aburi Ridge, Eastern Region',
      region: 'Eastern Region',
      description:
        'Illustrative sample land listing overlooking green hillside ridges with a paved approach edge and cool highland climate, ideal for buyers planning a private weekend residence or long-term land holding.',
      bedrooms: null,
      bathrooms: null,
      landSize: '100 x 80 ft',
      buildingSize: null,
      amenities: [
        'Paved Approach Road',
        'Elevated Valley Outlook',
        'Boundary Demarcation',
        'Utility Access Nearby',
      ],
      status: 'Available',
      verificationStatus: 'Pending Review',
      featured: true,
      published: true,
      isSample: true,
      images: [
        makeImg(p5, IMG_LAND, 'Serviced hillside land plot overlooking misty Aburi valley ridges', 0, true),
      ],
      createdAt: '2026-11-25T11:00:00.000Z',
      updatedAt: ts,
    },
    {
      id: p6,
      slug: 'sample-labone-executive-rental-suite',
      title: 'Labone Executive Rental Suite (Sample)',
      category: 'Rental',
      transactionType: 'Rent',
      price: 38000,
      currency: 'GHS',
      location: 'Labone, Accra',
      region: 'Greater Accra',
      description:
        'Illustrative sample monthly rental listing for a calm two-bedroom residence conveniently positioned near cafes, embassies, and commercial offices in central Accra.',
      bedrooms: 2,
      bathrooms: 2,
      landSize: null,
      buildingSize: '145 sqm',
      amenities: [
        'Backup Generator',
        'Reserved Parking',
        'Air Conditioning',
        '24/7 Security',
        'Balcony Seating',
      ],
      status: 'Available',
      verificationStatus: 'Pending Review',
      featured: false,
      published: true,
      isSample: true,
      images: [
        makeImg(p6, IMG_PENTHOUSE, 'Refined rental apartment interior with natural daylight', 0, true),
      ],
      createdAt: '2026-12-01T09:45:00.000Z',
      updatedAt: ts,
    },
    {
      id: p7,
      slug: 'sample-trasacco-valley-twilight-villa',
      title: 'Trasacco Valley Signature Residence (Sample)',
      category: 'Houses',
      transactionType: 'Sale',
      price: 16500000,
      currency: 'GHS',
      location: 'East Legon Hills, Accra',
      region: 'Greater Accra',
      description:
        'Illustrative sample listing of an architectural glass-and-limestone villa featuring a cantilevered upper suite, infinity-edge swimming pool, and expansive indoor-outdoor entertaining terrace.',
      bedrooms: 6,
      bathrooms: 7,
      landSize: '0.45 acre',
      buildingSize: '720 sqm',
      amenities: [
        'Infinity Pool',
        'Outdoor Terrace',
        'Double Garage',
        'Guest Wing',
        'Solar Inverter Ready',
        'Automated Gate',
      ],
      status: 'Available',
      verificationStatus: 'Pending Review',
      featured: true,
      published: true,
      isSample: true,
      images: [
        makeImg(p7, IMG_HERO, 'Glass and limestone luxury villa with infinity pool at twilight', 0, true),
        makeImg(p7, IMG_CANTONMENTS, 'Alternative daytime garden and lap pool elevation', 1, false),
      ],
      createdAt: '2026-12-04T16:10:00.000Z',
      updatedAt: ts,
    },
    {
      id: p8,
      slug: 'sample-spintex-commercial-retail-wing',
      title: 'Spintex Corridor Retail & Office Wing (Sample)',
      category: 'Commercial',
      transactionType: 'Sale',
      price: 8900000,
      currency: 'GHS',
      location: 'Spintex Road, Accra',
      region: 'Greater Accra',
      description:
        'Illustrative sample commercial acquisition suited for logistics, banking branches, showrooms, or owner-occupied corporate space along the busy Accra–Tema corridor.',
      bedrooms: null,
      bathrooms: 4,
      landSize: '0.32 acre',
      buildingSize: '1,150 sqm',
      amenities: [
        'Main Road Frontage',
        'Customer Parking',
        'Dedicated Transformer',
        'Loading Access',
      ],
      status: 'Under Offer',
      verificationStatus: 'Pending Review',
      featured: false,
      published: true,
      isSample: true,
      images: [
        makeImg(p8, IMG_COMMERCIAL, 'Contemporary commercial building facade along landscaped walkway', 0, true),
      ],
      createdAt: '2026-12-07T12:00:00.000Z',
      updatedAt: ts,
    },
    {
      id: p9,
      slug: 'sample-tema-community-family-townhouse',
      title: 'Tema Community 25 Family Home (Sample)',
      category: 'Residential',
      transactionType: 'Rent',
      price: 22000,
      currency: 'GHS',
      location: 'Tema Community 25, Tema',
      region: 'Greater Accra',
      description:
        'Illustrative sample long-term residential rental inside a quiet master-planned community with generous room proportions, gated security, and paved street access.',
      bedrooms: 3,
      bathrooms: 3,
      landSize: null,
      buildingSize: '215 sqm',
      amenities: [
        'Gated Estate',
        'Water Reservoir',
        'Private Yard',
        'Parking Space',
      ],
      status: 'Available',
      verificationStatus: 'Pending Review',
      featured: false,
      published: true,
      isSample: true,
      images: [
        makeImg(p9, IMG_TOWNHOUSE, 'Warm modern family townhouse development exterior', 0, true),
      ],
      createdAt: '2026-12-10T10:00:00.000Z',
      updatedAt: ts,
    },
  ];

  const services: ServiceItem[] = [
    {
      id: 'srv-1',
      slug: 'residential-property-sales',
      orderIndex: 1,
      title: 'Residential Property Sales',
      shortDescription:
        'Guided acquisition and sale of houses, villas, townhouses, and apartments across prime Ghanaian neighbourhoods.',
      fullDescription:
        'We support individuals, families, and first-time buyers throughout the purchase or sale of residential real estate. From refining your location and budget brief to arranging accompanied inspections and coordinating independent legal checks, every step emphasizes clarity.',
      deliverables: [
        'Tailored residential shortlists',
        'Accompanied on-site property inspections',
        'Pricing context and offer coordination',
        'Handover and documentation guidance',
      ],
      idealFor: 'Families, working professionals, and first-time home buyers',
    },
    {
      id: 'srv-2',
      slug: 'commercial-property-sales',
      orderIndex: 2,
      title: 'Commercial Property Sales',
      shortDescription:
        'Strategic sourcing of office buildings, retail premises, warehouses, and mixed-use commercial assets.',
      fullDescription:
        'For business owners and corporate buyers acquiring operational space or income-oriented commercial real estate, we evaluate location accessibility, parking capacity, surrounding infrastructure, and transaction readiness before you commit.',
      deliverables: [
        'Commercial corridor suitability brief',
        'Structured viewing schedules',
        'Seller coordination and due diligence window',
        'Closing timeline support',
      ],
      idealFor: 'Corporate organizations, retail brands, and business owners',
    },
    {
      id: 'srv-3',
      slug: 'property-leasing',
      orderIndex: 3,
      title: 'Property Leasing',
      shortDescription:
        'Executive apartments, family homes, and commercial spaces matched to reliable tenants and responsible landlords.',
      fullDescription:
        'Whether securing an executive residence in Accra or placing a qualified corporate tenant, our leasing process brings structure, transparent terms, and clear move-in documentation.',
      deliverables: [
        'Tenant screening and reference coordination',
        'Lease term review facilitation',
        'Scheduled viewings and shortlisting',
        'Move-in condition checklists',
      ],
      idealFor: 'Landlords, corporate assignees, expatriates, and families',
    },
    {
      id: 'srv-4',
      slug: 'property-management',
      orderIndex: 4,
      title: 'Property Management',
      shortDescription:
        'Dependable day-to-day oversight, maintenance coordination, and tenant communication for property owners.',
      fullDescription:
        'Designed especially for busy owners and diaspora landlords who cannot monitor their properties in person. We coordinate routine upkeep, contractor quotes, tenant communication, and periodic status updates.',
      deliverables: [
        'Periodic property condition updates',
        'Maintenance and vendor coordination',
        'Tenant liaison and renewal tracking',
        'Clear owner reporting cadence',
      ],
      idealFor: 'Local landlords and diaspora property owners',
    },
    {
      id: 'srv-5',
      slug: 'real-estate-investment-advisory',
      orderIndex: 5,
      title: 'Real Estate Investment Advisory',
      shortDescription:
        'Objective guidance for buyers evaluating land holdings, rental assets, and long-term property decisions in Ghana.',
      fullDescription:
        'Sound real estate decisions rest on honest information, independent legal review, and realistic expectations. We help local, diaspora, and international clients assess neighbourhoods and risks without making guaranteed return claims.',
      deliverables: [
        'Neighbourhood growth & demand context',
        'Due diligence process orientation',
        'Acquisition budgeting checklists',
        'Cross-border buyer consultation sessions',
      ],
      idealFor: 'Diaspora clients, Nigerian residents in Ghana, and international investors',
    },
    {
      id: 'srv-6',
      slug: 'land-sales',
      orderIndex: 6,
      title: 'Land Sales',
      shortDescription:
        'Carefully sourced residential and commercial plots with a strict focus on independent verification before purchase.',
      fullDescription:
        'Land acquisition requires patience and formal verification. We arrange physical site inspections, encourage independent searches with licensed surveyors and legal counsel, and communicate transparently at every stage.',
      deliverables: [
        'Guided site inspections and boundary orientation',
        'Independent search and survey process reminders',
        'Transparent seller communication',
        'Referral alignment for independent legal review',
      ],
      idealFor: 'Self-builders, developers, and long-term land buyers',
    },
    {
      id: 'srv-7',
      slug: 'property-development',
      orderIndex: 7,
      title: 'Property Development',
      shortDescription:
        'Coordinated planning and execution support for residential townhouses, apartments, and mixed-use builds.',
      fullDescription:
        'We collaborate with landowners and project partners from initial brief through contractor coordination, quality monitoring, and eventual sales or leasing readiness.',
      deliverables: [
        'Project scope and positioning discussions',
        'Design and consultant coordination',
        'Construction milestone check-ins',
        'Go-to-market sales and leasing launch',
      ],
      idealFor: 'Landowners, joint-venture partners, and emerging developers',
    },
  ];

  return {
    version: 1,
    properties,
    inquiries: [],
    inspections: [],
    services,
    testimonials: [], // Intentionally empty — never fabricate client testimonials
    owners: createDefaultOwners(ts),
    settings: {
      businessName: 'Americh Co. Ltd',
      businessPhone: '0537301072',
      whatsappNumber: '+233537301072',
      businessEmail: '', // Owner configures in Admin Settings — never invent an email
      officeAddress: '', // Owner configures in Admin Settings — never invent an address
      businessHours: '', // Owner configures in Admin Settings
      heroHeading: 'Find Your Place. Secure Your Future.',
      heroDescription:
        'Americh Co. Ltd guides individuals, families, diaspora clients, and investors through residential and commercial real estate, leasing, land acquisition, and property management in Ghana.',
      facebookUrl: '',
      instagramUrl: '',
      linkedinUrl: '',
      updatedAt: ts,
    },
    adminPasswordHash: null,
    sessions: [],
  };
}

export function createDefaultOwners(ts: string = nowIso()): AboutOwner[] {
  return [
    {
      id: 'owner-1',
      name: 'Kwame Mensah',
      role: 'Co-Founder & Managing Director',
      bio: 'Leads strategic direction and residential sales oversight across Americh Co. Ltd.',
      image: '/src/assets/images/owner_portrait_1_1798307694741.jpg',
      sortOrder: 0,
      updatedAt: ts,
    },
    {
      id: 'owner-2',
      name: 'Abena Osei',
      role: 'Co-Founder & Operations Director',
      bio: 'Oversees property management, leasing workflows, and inspection coordination.',
      image: '/src/assets/images/owner_portrait_2_1798307695328.jpg',
      sortOrder: 1,
      updatedAt: ts,
    },
    {
      id: 'owner-3',
      name: 'Kofi Boateng',
      role: 'Co-Founder & Investment Partner',
      bio: 'Guides commercial acquisitions, land sourcing, and diaspora client briefings.',
      image: '/src/assets/images/owner_portrait_3_1798307696388.jpg',
      sortOrder: 2,
      updatedAt: ts,
    },
  ];
}

let memoryStore: StoreSchema | null = null;

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

export function loadStore(): StoreSchema {
  if (memoryStore) return memoryStore;
  ensureDirectories();
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as StoreSchema;
      if (parsed && Array.isArray(parsed.properties) && parsed.settings) {
        parsed.sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
        parsed.inquiries = Array.isArray(parsed.inquiries) ? parsed.inquiries : [];
        parsed.inspections = Array.isArray(parsed.inspections) ? parsed.inspections : [];
        parsed.testimonials = Array.isArray(parsed.testimonials) ? parsed.testimonials : [];
        parsed.owners = Array.isArray(parsed.owners) ? parsed.owners : createDefaultOwners();
        memoryStore = parsed;
        return memoryStore;
      }
    } catch (err) {
      console.error('Failed to read store, initializing fresh seed store:', err);
    }
  }
  memoryStore = createSeedStore();
  persistStore(memoryStore);
  return memoryStore;
}

export function persistStore(store: StoreSchema): void {
  ensureDirectories();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function computeAdminStats(store: StoreSchema): AdminStats {
  const properties = store.properties;
  return {
    totalProperties: properties.length,
    availableProperties: properties.filter((p) => p.status === 'Available').length,
    soldProperties: properties.filter((p) => p.status === 'Sold').length,
    rentedProperties: properties.filter((p) => p.status === 'Rented').length,
    totalInquiries: store.inquiries.length,
    newInquiries: store.inquiries.filter((i) => i.status === 'New').length,
    pendingInspections: store.inspections.filter((i) => i.status === 'Pending').length,
  };
}

export function removeUploadedFileIfUnused(filePath: string, store: StoreSchema): void {
  if (!filePath.startsWith('/api/uploads/')) return;
  const filename = path.basename(filePath);
  const usedByProperty = store.properties.some((prop) =>
    prop.images.some((img) => img.path === filePath)
  );
  const usedByOwner = (store.owners || []).some((owner) => owner.image === filePath);
  if (usedByProperty || usedByOwner) return;
  const resolved = path.resolve(UPLOAD_DIR, filename);
  if (resolved.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch (err) {
      console.error('Failed to clean up unused upload:', err);
    }
  }
}
