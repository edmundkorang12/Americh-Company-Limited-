import { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api.ts';
import { setPageSeo } from '../lib/format.ts';
import { Link } from '../lib/router.tsx';
import type { AboutOwner } from '../types/index.ts';
import { SmartImage } from '../components/ui/SmartImage.tsx';

const DEFAULT_OWNERS: AboutOwner[] = [
  {
    id: 'owner-1',
    name: 'Kwame Mensah',
    role: 'Co-Founder & Managing Director',
    image: '/src/assets/images/owner_portrait_1_1798307694741.jpg',
    bio: 'Leads strategic direction and residential sales oversight across Americh Co. Ltd.',
    sortOrder: 0,
  },
  {
    id: 'owner-2',
    name: 'Abena Osei',
    role: 'Co-Founder & Operations Director',
    image: '/src/assets/images/owner_portrait_2_1798307695328.jpg',
    bio: 'Oversees property management, leasing workflows, and inspection coordination.',
    sortOrder: 1,
  },
  {
    id: 'owner-3',
    name: 'Kofi Boateng',
    role: 'Co-Founder & Investment Partner',
    image: '/src/assets/images/owner_portrait_3_1798307696388.jpg',
    bio: 'Guides commercial acquisitions, land sourcing, and diaspora client briefings.',
    sortOrder: 2,
  },
];

export function AboutPage() {
  const [owners, setOwners] = useState<AboutOwner[]>(DEFAULT_OWNERS);

  useEffect(() => {
    setPageSeo(
      'About Americh Co. Ltd | Real Estate Advisory in Ghana',
      'Meet the leadership team and learn about Americh Co. Ltd, our mission, vision, core values, and commitment to responsible property verification in Ghana.'
    );
    let active = true;
    api
      .getOwners()
      .then((res) => {
        if (active && Array.isArray(res)) {
          setOwners(res);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const gridClass =
    owners.length === 1
      ? 'max-w-xs mx-auto grid grid-cols-1 gap-4'
      : owners.length === 2
        ? 'max-w-xl mx-auto grid grid-cols-2 gap-3 sm:gap-5'
        : owners.length === 3
          ? 'max-w-xl sm:max-w-2xl lg:max-w-3xl mx-auto grid grid-cols-[1fr_1.18fr_1fr] items-center gap-2 sm:gap-5'
          : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16 space-y-12 lg:space-y-14">
      {/* Intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#8F6F2E] tracking-wide mb-2">
            About Americh Co. Ltd
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#102B46] leading-tight">
            Trusted Real Estate Guidance in Ghana
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#5A6B7B] leading-relaxed">
            Americh Co. Ltd helps individuals, families, business owners, diaspora clients, and international investors buy, sell, lease, and manage property in Ghana with honesty and clear due diligence.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link
              to="/properties"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#102B46] hover:bg-[#193E63] text-white text-xs sm:text-sm font-medium rounded-[50px] transition-colors"
            >
              Browse Properties
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-[#E2E7EC] hover:border-[#102B46] text-[#102B46] text-xs sm:text-sm font-medium rounded-[50px] transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-xl overflow-hidden aspect-[16/10]">
          <SmartImage
            src="/src/assets/images/prop_east_legon_townhouse_1798306520313.jpg"
            alt="Contemporary residential development architecture"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Leadership & Ownership */}
      {owners.length > 0 && (
        <section className="pt-10 border-t border-[#E2E7EC]">
          <div className="mb-6 lg:text-center">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#102B46]">
              Meet the Owners
            </h2>
          </div>

          <div className={gridClass}>
            {owners.map((owner, idx) => {
              const isCenter = owners.length === 3 && idx === 1;
              return (
                <article
                  key={owner.id || `${owner.name}-${idx}`}
                  className={`bg-white border rounded-lg overflow-hidden flex flex-col min-w-0 transition-shadow ${
                    isCenter
                      ? 'border-[#C5A15A]/75 shadow-[0_12px_32px_rgba(16,43,70,0.12)] z-10'
                      : 'border-[#E2E7EC] shadow-sm'
                  }`}
                >
                  <div
                    className={`${
                      isCenter ? 'aspect-[4/4.6]' : 'aspect-square'
                    } bg-[#F4F6F8] overflow-hidden`}
                  >
                    <SmartImage
                      key={owner.image || `empty-${owner.id}`}
                      src={owner.image}
                      alt={`${owner.name}, ${owner.role}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div
                    className={`${
                      isCenter
                        ? 'p-2.5 sm:p-4'
                        : owners.length === 3
                          ? 'p-2 sm:p-3'
                          : 'p-3 sm:p-4'
                    } flex-1 flex flex-col min-w-0`}
                  >
                    <h3
                      className={`font-serif font-semibold text-[#102B46] leading-snug truncate ${
                        isCenter
                          ? 'text-[11px] sm:text-base'
                          : owners.length === 3
                            ? 'text-[10px] sm:text-sm'
                            : 'text-sm sm:text-base'
                      }`}
                    >
                      {owner.name}
                    </h3>
                    <p
                      className={`font-medium text-[#8F6F2E] mt-0.5 line-clamp-2 leading-tight ${
                        isCenter
                          ? 'text-[9px] sm:text-xs'
                          : owners.length === 3
                            ? 'text-[8px] sm:text-[11px]'
                            : 'text-[11px] sm:text-xs'
                      }`}
                    >
                      {owner.role}
                    </p>
                    {owner.bio && (
                      <p
                        className={`mt-1 text-[#5A6B7B] leading-snug line-clamp-2 ${
                          isCenter
                            ? 'text-[9px] sm:text-xs'
                            : owners.length === 3
                              ? 'text-[8px] sm:text-[11px]'
                              : 'text-[11px] sm:text-xs'
                        }`}
                      >
                        {owner.bio}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Mission, Vision & Core Values — all styled as compact small cards */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#102B46] lg:text-center">
          Mission, Vision & Core Values
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4">
          <div className="bg-[#F4F6F8]/70 border border-[#E2E7EC] rounded-lg p-3 sm:p-5 min-w-0 lg:text-center">
            <span className="text-[9px] sm:text-xs font-semibold text-[#C5A15A] tabular-nums">01.</span>
            <h3 className="font-serif text-xs sm:text-base font-semibold text-[#102B46] mt-1">
              Our Mission
            </h3>
            <p className="text-[10px] sm:text-xs text-[#5A6B7B] mt-1 leading-snug line-clamp-3">
              Connect clients with suitable properties in Ghana through honest communication and clear guidance.
            </p>
          </div>
          <div className="bg-[#F4F6F8]/70 border border-[#E2E7EC] rounded-lg p-3 sm:p-5 min-w-0 lg:text-center">
            <span className="text-[9px] sm:text-xs font-semibold text-[#C5A15A] tabular-nums">02.</span>
            <h3 className="font-serif text-xs sm:text-base font-semibold text-[#102B46] mt-1">
              Our Vision
            </h3>
            <p className="text-[10px] sm:text-xs text-[#5A6B7B] mt-1 leading-snug line-clamp-3">
              Set a dependable standard where local and diaspora buyers decide with clarity and verified facts.
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-[#F4F6F8]/70 border border-[#E2E7EC] rounded-lg p-3 sm:p-5 min-w-0 lg:text-center">
            <span className="text-[9px] sm:text-xs font-semibold text-[#C5A15A] tabular-nums">03.</span>
            <h3 className="font-serif text-xs sm:text-base font-semibold text-[#102B46] mt-1">
              Transparency
            </h3>
            <p className="text-[10px] sm:text-xs text-[#5A6B7B] mt-1 leading-snug line-clamp-3">
              Clear distinction between confirmed details and items pending independent review.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {[
            {
              num: '04.',
              title: 'Diligence',
              desc: 'Site visits, boundary checks, and formal legal searches come first.',
            },
            {
              num: '05.',
              title: 'Professionalism',
              desc: 'Organized scheduling and clear communication at every stage.',
            },
            {
              num: '06.',
              title: 'Client Focus',
              desc: 'Advice tailored to your timeline, budget, and property goals.',
            },
          ].map((val) => (
            <div
              key={val.num}
              className="bg-[#F4F6F8]/70 border border-[#E2E7EC] rounded-lg p-2.5 sm:p-5 min-w-0 lg:text-center"
            >
              <span className="text-[9px] sm:text-xs font-semibold text-[#C5A15A] tabular-nums">{val.num}</span>
              <h3 className="font-serif text-[11px] sm:text-base font-semibold text-[#102B46] mt-1 leading-snug">
                {val.title}
              </h3>
              <p className="text-[9px] sm:text-xs text-[#5A6B7B] mt-1 leading-snug line-clamp-3">
                {val.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Compact Property Verification Commitment Card */}
      <section className="bg-[#0B1E32] text-white rounded-xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C5A15A]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Property Verification Commitment
          </p>
          <h2 className="font-serif text-lg sm:text-2xl font-semibold text-white mt-1">
            Verified Only After Confirmation
          </h2>
          <p className="text-xs sm:text-sm text-white/75 mt-1 leading-relaxed">
            Listings carry a verified label only after confirmation, and we advise independent legal title searches before purchase.
          </p>
        </div>
        <Link
          to="/inspection"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-[#C5A15A] hover:bg-[#B08E48] text-[#0B1E32] text-xs font-semibold rounded-[50px] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          Book Consultation
        </Link>
      </section>
    </div>
  );
}
