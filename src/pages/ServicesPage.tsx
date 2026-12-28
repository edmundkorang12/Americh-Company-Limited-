import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { api } from '../lib/api.ts';
import { setPageSeo } from '../lib/format.ts';
import { getServiceImage } from '../lib/serviceImages.ts';
import { Link } from '../lib/router.tsx';
import type { ServiceItem } from '../types/index.ts';
import { SmartImage } from '../components/ui/SmartImage.tsx';

export function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPageSeo(
      'Real Estate Services | Americh Co. Ltd',
      'Residential sales, commercial sales, leasing, property management, investment advisory, land sales, and development support in Ghana.'
    );
    api
      .getServices()
      .then((res) => setServices(Array.isArray(res) ? res : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 lg:py-14">
      <div className="max-w-2xl pb-8 border-b border-[#E2E7EC]">
        <p className="text-xs font-semibold text-[#8F6F2E] tracking-wide mb-1.5">
          What We Do
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#102B46] leading-tight">
          Our Real Estate Services
        </h1>
        <p className="mt-2 text-sm text-[#5A6B7B]">
          Seven focused services delivered with clear documentation and responsive support across Ghana.
        </p>
      </div>

      {loading ? (
        <div className="py-8 space-y-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-[#F4F6F8] rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="mt-6 space-y-3 sm:space-y-4">
          {services.map((srv, idx) => (
            <article
              key={srv.id}
              id={srv.slug}
              className="flex flex-row items-stretch bg-white border border-[#E2E7EC] rounded-xl overflow-hidden hover:border-[#C5A15A]/60 transition-colors"
            >
              <div className="relative w-28 sm:w-44 md:w-56 shrink-0 bg-[#E9EEF3] overflow-hidden">
                <SmartImage
                  src={getServiceImage(srv.slug)}
                  alt={srv.title}
                  priority={idx < 2}
                  loading={idx < 4 ? 'eager' : 'lazy'}
                  sizes="(max-width: 639px) 112px, (max-width: 767px) 176px, 224px"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0 overflow-hidden p-3 sm:p-5 flex flex-col justify-center">
                <span className="text-[10px] sm:text-xs font-semibold text-[#C5A15A] tabular-nums leading-none">
                  {String(srv.orderIndex).padStart(2, '0')}.
                </span>
                <h2 className="font-serif text-sm sm:text-lg font-semibold text-[#102B46] mt-1 leading-snug line-clamp-2 break-words">
                  {srv.title}
                </h2>
                <p className="mt-1 text-[11px] sm:text-sm text-[#5A6B7B] leading-snug line-clamp-2 break-words">
                  {srv.shortDescription}
                </p>
                <div className="mt-2 sm:mt-3 flex items-center justify-between gap-2 min-w-0">
                  <span className="hidden sm:inline text-xs text-[#5A6B7B] truncate">
                    For: {srv.idealFor}
                  </span>
                  <Link
                    to={`/contact?category=Service&subject=${encodeURIComponent(srv.title)}`}
                    className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-[#102B46] hover:text-[#8F6F2E] border-b border-[#C5A15A] pb-0.5 whitespace-nowrap shrink-0"
                  >
                    Inquire
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
