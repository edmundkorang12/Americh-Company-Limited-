import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  MessageCircle,
  Search,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { buildGeneralWhatsappUrl, setPageSeo } from '../lib/format.ts';
import { getServiceImage } from '../lib/serviceImages.ts';
import { Link, useRouter } from '../lib/router.tsx';
import type { Property, ServiceItem, SiteSettings, Testimonial } from '../types/index.ts';
import { HeroPortal3D } from '../components/home/HeroPortal3D.tsx';
import { PropertyCard } from '../components/properties/PropertyCard.tsx';
import { MotionSection } from '../components/ui/MotionSection.tsx';
import { SmartImage } from '../components/ui/SmartImage.tsx';

const INVEST_IMG = '/src/assets/images/prop_aburi_land_plot_1798306522415.jpg';

const CATEGORY_TILES = [
  {
    name: 'Houses',
    subtitle: 'Villas & family homes',
    image: '/src/assets/images/prop_cantonments_villa_1798306520381.jpg',
  },
  {
    name: 'Apartments',
    subtitle: 'Modern city suites',
    image: '/src/assets/images/prop_airport_penthouse_1798306519923.jpg',
  },
  {
    name: 'Commercial',
    subtitle: 'Offices & retail',
    image: '/src/assets/images/prop_osu_commercial_1798306519818.jpg',
  },
  {
    name: 'Land',
    subtitle: 'Serviced plots',
    image: '/src/assets/images/prop_aburi_land_plot_1798306522415.jpg',
  },
  {
    name: 'Residential',
    subtitle: 'Gated townhouses',
    image: '/src/assets/images/prop_east_legon_townhouse_1798306520313.jpg',
  },
  {
    name: 'Rental',
    subtitle: 'Executive rentals',
    image: '/src/assets/images/hero_accra_residence_1798306519220.jpg',
  },
];

interface HomePageProps {
  settings: SiteSettings;
}

export function HomePage({ settings }: HomePageProps) {
  const { navigate } = useRouter();
  const [featured, setFeatured] = useState<Property[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('All');
  const [searchTransaction, setSearchTransaction] = useState('All');

  useEffect(() => {
    setPageSeo(
      'Americh Co. Ltd | Real Estate & Property Investments in Ghana',
      'Find your place and secure your future with Americh Co. Ltd. Residential & commercial sales, leasing, land sales, and advisory in Ghana.'
    );
    let active = true;
    Promise.all([
      api.getProperties({ featured: true, limit: 6 }),
      api.getServices(),
      api.getTestimonials(),
    ])
      .then(([propRes, srvRes, testRes]) => {
        if (!active) return;
        setFeatured(Array.isArray(propRes?.items) ? propRes.items : []);
        setServices(Array.isArray(srvRes) ? srvRes : []);
        setTestimonials(Array.isArray(testRes) ? testRes : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (searchQuery.trim()) qs.set('search', searchQuery.trim());
    if (searchCategory !== 'All') qs.set('category', searchCategory);
    if (searchTransaction !== 'All') qs.set('transactionType', searchTransaction);
    navigate(`/properties${qs.toString() ? `?${qs.toString()}` : ''}`);
  };

  const waHref = buildGeneralWhatsappUrl(settings.whatsappNumber);

  return (
    <div>
      {/* 1. Automated 3D Scroll-Through Architectural Doorway Hero */}
      <HeroPortal3D settings={settings} testimonials={testimonials} />

      {/* 2. Compact Property Search */}
      <MotionSection className="px-4 sm:px-6 lg:px-8 pt-6 relative z-20">
        <div className="max-w-5xl mx-auto bg-white border border-[#E2E7EC] rounded-xl p-3.5 sm:p-4 shadow-[0_10px_30px_rgba(16,43,70,0.08)]">
          <form
            onSubmit={handleHeroSearch}
            className="grid grid-cols-2 md:grid-cols-12 gap-2.5 items-end"
          >
            <div className="col-span-2 md:col-span-5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5A6B7B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="hero-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search location or keyword..."
                  className="w-full h-10 pl-9 pr-3 text-sm text-[#102B46] bg-[#F4F6F8] border border-[#E2E7EC] rounded-md focus:bg-white focus:border-[#102B46] outline-none"
                />
              </div>
            </div>
            <div className="col-span-1 md:col-span-3">
              <select
                aria-label="Property category"
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="w-full h-10 px-2.5 text-sm text-[#102B46] bg-[#F4F6F8] border border-[#E2E7EC] rounded-md focus:bg-white focus:border-[#102B46] outline-none"
              >
                <option value="All">All Types</option>
                <option value="Houses">Houses</option>
                <option value="Apartments">Apartments</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Land">Land</option>
                <option value="Rental">Rental</option>
              </select>
            </div>
            <div className="col-span-1 md:col-span-2">
              <select
                aria-label="Transaction type"
                value={searchTransaction}
                onChange={(e) => setSearchTransaction(e.target.value)}
                className="w-full h-10 px-2.5 text-sm text-[#102B46] bg-[#F4F6F8] border border-[#E2E7EC] rounded-md focus:bg-white focus:border-[#102B46] outline-none"
              >
                <option value="All">Buy / Rent</option>
                <option value="Sale">Sale</option>
                <option value="Rent">Rent</option>
                <option value="Lease">Lease</option>
              </select>
            </div>
            <div className="col-span-2 md:col-span-2">
              <button
                type="submit"
                className="w-full h-10 bg-[#102B46] hover:bg-[#193E63] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </MotionSection>

      {/* 3. Featured Properties */}
      <MotionSection className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#102B46]">
            Featured Properties
          </h2>
          <Link
            to="/properties"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#102B46] hover:text-[#8F6F2E] border-b border-[#C5A15A] pb-0.5 whitespace-nowrap"
          >
            View All
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0 lg:pb-0 lg:overflow-visible lg:grid lg:grid-cols-3 lg:gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="w-[calc(50%-6px)] sm:w-[calc(50%-8px)] lg:w-auto shrink-0 snap-start border border-[#E2E7EC] rounded-lg overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F4F6F8]" />
                <div className="p-2 sm:p-4 space-y-2">
                  <div className="h-3 w-12 sm:w-20 bg-[#F4F6F8] rounded" />
                  <div className="h-3 w-full bg-[#F4F6F8] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="border border-[#E2E7EC] rounded-lg p-8 text-center bg-[#F4F6F8]/50">
            <Building2 className="w-7 h-7 text-[#C5A15A] mx-auto mb-2" />
            <p className="text-sm text-[#5A6B7B]">No featured listings yet.</p>
          </div>
        ) : (
          <div className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-4 px-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0 lg:pb-0 lg:overflow-visible lg:grid lg:grid-cols-3 lg:gap-5">
            {featured.map((property, idx) => (
              <div
                key={property.id}
                className="w-[calc(50%-6px)] sm:w-[calc(50%-8px)] lg:w-auto shrink-0 snap-start flex flex-col"
              >
                <PropertyCard
                  property={property}
                  priority={idx < 2}
                  sizes="(max-width: 1023px) 48vw, 31vw"
                />
              </div>
            ))}
          </div>
        )}
      </MotionSection>

      {/* 4. Property Categories */}
      <section className="bg-[#F4F6F8] py-12 lg:py-16 border-y border-[#E2E7EC]">
        <MotionSection className="max-w-7xl mx-auto px-4 sm:px-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#102B46] mb-6">
            Property Categories
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-5">
            {CATEGORY_TILES.map((cat, idx) => (
              <Link
                key={cat.name}
                to={`/properties?category=${encodeURIComponent(cat.name)}`}
                className="group flex flex-col min-w-0 bg-white border border-[#E2E7EC] rounded-lg overflow-hidden hover:border-[#C5A15A]/70 transition-colors"
              >
                <div className="relative aspect-[4/3] w-full shrink-0 bg-[#102B46] overflow-hidden">
                  <SmartImage
                    src={cat.image}
                    alt={cat.name}
                    loading={idx < 4 ? 'eager' : 'lazy'}
                    sizes="(max-width: 639px) 48vw, 31vw"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-2.5 sm:p-3 min-w-0 overflow-hidden">
                  <h3 className="font-serif text-xs sm:text-sm font-semibold text-[#102B46] truncate">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#5A6B7B] truncate mt-0.5">
                    {cat.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </MotionSection>
      </section>

      {/* 5. Our Services — Compact 3-column Cards with Images */}
      <section className="bg-[#0B1E32] text-white py-12 lg:py-16">
        <MotionSection className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
              Our Services
            </h2>
            <Link
              to="/services"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#C5A15A] hover:text-white whitespace-nowrap"
            >
              All 7 Services
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
            {services.slice(0, 6).map((srv, idx) => (
              <Link
                key={srv.id}
                to={`/services#${srv.slug}`}
                className="group bg-[#102B46]/70 hover:bg-[#102B46] border border-white/10 rounded-lg overflow-hidden transition-colors flex flex-col min-w-0"
              >
                <div className="relative aspect-[4/3] w-full shrink-0 bg-[#091828] overflow-hidden">
                  <SmartImage
                    src={getServiceImage(srv.slug)}
                    alt={srv.title}
                    loading={idx < 4 ? 'eager' : 'lazy'}
                    sizes="(max-width: 1023px) 48vw, 31vw"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 sm:p-4 flex flex-col flex-1 min-w-0 overflow-hidden">
                  <h3 className="font-serif text-xs sm:text-base font-semibold text-white leading-snug line-clamp-2 break-words">
                    {srv.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-white/70 mt-1.5 leading-snug line-clamp-2 break-words">
                    {srv.shortDescription}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </MotionSection>
      </section>

      {/* 6. Compact Investment Advisory Highlight */}
      <MotionSection className="max-w-7xl mx-auto px-4 sm:px-8 py-10 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-0 sm:gap-8 items-center bg-[#F4F6F8] border border-[#E2E7EC] rounded-xl overflow-hidden">
          <div className="sm:col-span-6 aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[260px] relative overflow-hidden">
            <SmartImage
              src={INVEST_IMG}
              alt="Serviced residential land plot in Aburi"
              sizes="(max-width: 639px) 100vw, 50vw"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
          <div className="sm:col-span-6 p-5 sm:py-8 sm:pl-0 sm:pr-8 min-w-0">
            <h2 className="font-serif text-xl sm:text-3xl font-semibold text-[#102B46] leading-tight">
              Property Investment Advisory
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#5A6B7B] leading-relaxed">
              Clear guidance for local, diaspora, and international buyers exploring land, homes, and commercial assets in Ghana.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/investments"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#102B46] hover:bg-[#193E63] text-white text-xs sm:text-sm font-medium rounded-md transition-colors"
              >
                Learn More
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </MotionSection>

      {/* 7. Client Confidence */}
      <MotionSection className="max-w-7xl mx-auto px-4 sm:px-8 pb-12 lg:pb-16">
        {testimonials.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
            {testimonials.slice(0, 3).map((t) => (
              <blockquote
                key={t.id}
                className="bg-white border border-[#E2E7EC] rounded-lg p-4 flex flex-col justify-between min-w-0"
              >
                <p className="text-xs sm:text-sm text-[#263746] leading-relaxed italic line-clamp-4">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-2.5 pt-2 border-t border-[#E2E7EC]">
                  <p className="text-xs font-semibold text-[#102B46] truncate">{t.clientName}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
            {[
              { title: 'Verified Only', body: 'Status shown only after confirmation.' },
              { title: 'Guided Viewings', body: 'In-person or remote inspections.' },
              { title: 'Direct Support', body: `Call ${settings.businessPhone} anytime.` },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-[#F4F6F8]/70 border border-[#E2E7EC] rounded-lg p-4 min-w-0"
              >
                <h3 className="font-serif text-sm font-semibold text-[#102B46]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-[#5A6B7B] leading-snug">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </MotionSection>

      {/* 8. Compact Inspection CTA */}
      <MotionSection className="max-w-7xl mx-auto px-4 sm:px-8 pb-14 lg:pb-20">
        <div className="bg-[#102B46] rounded-xl p-5 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
              Schedule a Property Inspection
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-white/75">
              Pick a convenient date and speak directly with our team.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
            <Link
              to="/inspection"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 bg-[#C5A15A] hover:bg-[#B08E48] text-[#0B1E32] text-xs sm:text-sm font-semibold rounded-[50px] transition-colors whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5" />
              Book Inspection
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/25 text-xs sm:text-sm font-medium rounded-[50px] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#C5A15A]" />
              Chat
            </a>
          </div>
        </div>
      </MotionSection>
    </div>
  );
}
