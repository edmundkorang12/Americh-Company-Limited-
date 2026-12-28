import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { buildPropertyWhatsappUrl, formatPrice, setPageSeo } from '../lib/format.ts';
import { Link } from '../lib/router.tsx';
import type { Property, SiteSettings } from '../types/index.ts';
import { PropertyCard } from '../components/properties/PropertyCard.tsx';
import { SmartImage } from '../components/ui/SmartImage.tsx';

interface PropertyDetailPageProps {
  slug: string;
  settings: SiteSettings;
}

export function PropertyDetailPage({ slug, settings }: PropertyDetailPageProps) {
  const [property, setProperty] = useState<Property | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Quick contextual inquiry form (persists to DB before offering WhatsApp)
  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqError, setInqError] = useState('');
  const [inqSuccess, setInqSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setActiveImageIdx(0);
    setInqSuccess(false);
    setInqError('');

    api
      .getPropertyBySlug(slug)
      .then((res) => {
        if (!active) return;
        if (!res?.property || typeof res.property !== 'object') {
          setNotFound(true);
          return;
        }
        setProperty(res.property);
        setSimilar(Array.isArray(res.similar) ? res.similar : []);
        setInqMessage(
          `Hello Americh Co. Ltd, I would like further information about "${res.property.title}" in ${res.property.location}.`
        );
        setPageSeo(
          `${res.property.title} | Americh Co. Ltd`,
          `${res.property.category} for ${res.property.transactionType.toLowerCase()} in ${res.property.location}. ${formatPrice(res.property.price, res.property.currency)}.`
        );
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
        setPageSeo('Property Not Found | Americh Co. Ltd', 'The requested property listing could not be found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setInqSubmitting(true);
    setInqError('');
    try {
      await api.submitInquiry({
        name: inqName,
        phone: inqPhone,
        email: inqEmail,
        propertyId: property.id,
        propertyTitle: property.title,
        category: 'Property',
        message: inqMessage,
      });
      setInqSuccess(true);
      setInqName('');
      setInqPhone('');
      setInqEmail('');
    } catch (err: unknown) {
      setInqError(err instanceof Error ? err.message : 'Unable to send inquiry.');
    } finally {
      setInqSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 animate-pulse">
        <div className="h-4 w-32 bg-[#F4F6F8] rounded mb-6" />
        <div className="aspect-[16/9] max-h-[520px] w-full bg-[#F4F6F8] rounded-xl mb-8" />
        <div className="h-9 w-2/3 bg-[#F4F6F8] rounded mb-4" />
        <div className="h-4 w-1/3 bg-[#F4F6F8] rounded" />
      </div>
    );
  }

  if (notFound || !property) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center">
        <p className="text-xs font-semibold text-[#8F6F2E] mb-3">Listing Unavailable</p>
        <h1 className="font-serif text-4xl font-semibold text-[#102B46]">
          Property Not Found
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#5A6B7B]">
          This listing may have been removed, unpublished, or the address may be incorrect.
        </p>
        <Link
          to="/properties"
          className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-[#102B46] text-white text-sm font-medium rounded-md hover:bg-[#193E63]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Properties Catalogue
        </Link>
      </div>
    );
  }

  const images = property.images;
  const activeImage = images[activeImageIdx] || images[0] || null;
  const waHref = buildPropertyWhatsappUrl(settings.whatsappNumber, property);
  const priceSuffix =
    property.transactionType === 'Rent'
      ? ' / month'
      : property.transactionType === 'Lease'
      ? ' / year'
      : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-7 sm:py-10 lg:py-14">
      <Link
        to="/properties"
        className="inline-flex items-center gap-2 text-sm text-[#5A6B7B] hover:text-[#102B46] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Properties
      </Link>

      {/* Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-10">
        <div className="lg:col-span-9 relative aspect-[16/10] bg-[#F4F6F8] rounded-xl overflow-hidden">
          <SmartImage
            src={activeImage?.path}
            alt={activeImage?.alt || property.title}
            priority
            loading="eager"
            sizes="(max-width: 1023px) 100vw, 75vw"
            fallbackLabel={property.title}
            className="w-full h-full object-cover"
          />
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photograph"
                onClick={() =>
                  setActiveImageIdx((i) => (i - 1 + images.length) % images.length)
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-[#102B46] rounded-full flex items-center justify-center shadow cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next photograph"
                onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-[#102B46] rounded-full flex items-center justify-center shadow cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
        <div className="lg:col-span-3 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-y-auto lg:max-h-[520px]">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveImageIdx(idx)}
              className={`shrink-0 w-28 lg:w-full aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors cursor-pointer ${
                idx === activeImageIdx ? 'border-[#C5A15A]' : 'border-transparent opacity-75 hover:opacity-100'
              }`}
              aria-label={`View photograph ${idx + 1}`}
            >
              <SmartImage
                src={img.path}
                alt={img.alt}
                loading={idx < 4 ? 'eager' : 'lazy'}
                sizes="112px"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Main Details + Sidebar Action Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7B] mb-2">
              <span className="font-semibold text-[#102B46]">{property.category}</span>
              <span aria-hidden="true">·</span>
              <span>For {property.transactionType}</span>
              <span aria-hidden="true">·</span>
              <span>{property.status}</span>
              {property.verificationStatus === 'Verified' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#1D6B4A] font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                </>
              )}
              {property.isSample && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8F6F2E] font-medium">
                    Sample Listing (Illustrative)
                  </span>
                </>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-[#102B46] leading-tight break-words">
              {property.title}
            </h1>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm sm:text-base text-[#5A6B7B]">
              <MapPin className="w-4 h-4 text-[#C5A15A] shrink-0" />
              <span>{property.location} · {property.region}</span>
            </p>

            <div className="mt-4 sm:mt-5 text-2xl sm:text-3xl font-semibold text-[#102B46] tabular-nums">
              {formatPrice(property.price, property.currency)}
              {priceSuffix && (
                <span className="text-sm sm:text-base font-normal text-[#5A6B7B]">{priceSuffix}</span>
              )}
            </div>
          </div>

          {/* Specifications */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-[#E2E7EC] tabular-nums">
            {property.bedrooms !== null && (
              <div>
                <p className="text-xs text-[#5A6B7B] mb-1">Bedrooms</p>
                <p className="inline-flex items-center gap-2 text-lg font-semibold text-[#102B46]">
                  <BedDouble className="w-4 h-4 text-[#C5A15A]" />
                  {property.bedrooms}
                </p>
              </div>
            )}
            {property.bathrooms !== null && (
              <div>
                <p className="text-xs text-[#5A6B7B] mb-1">Bathrooms</p>
                <p className="inline-flex items-center gap-2 text-lg font-semibold text-[#102B46]">
                  <Bath className="w-4 h-4 text-[#C5A15A]" />
                  {property.bathrooms}
                </p>
              </div>
            )}
            {property.buildingSize && (
              <div>
                <p className="text-xs text-[#5A6B7B] mb-1">Building Size</p>
                <p className="inline-flex items-center gap-2 text-lg font-semibold text-[#102B46]">
                  <Maximize2 className="w-4 h-4 text-[#C5A15A]" />
                  {property.buildingSize}
                </p>
              </div>
            )}
            {property.landSize && (
              <div>
                <p className="text-xs text-[#5A6B7B] mb-1">Land Size</p>
                <p className="inline-flex items-center gap-2 text-lg font-semibold text-[#102B46]">
                  <Maximize2 className="w-4 h-4 text-[#C5A15A]" />
                  {property.landSize}
                </p>
              </div>
            )}
          </div>

          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#102B46] mb-3">
              Overview
            </h2>
            <p className="text-sm sm:text-base text-[#263746] leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {property.amenities.length > 0 && (
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#102B46] mb-4">
                Features & Amenities
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {property.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 text-sm text-[#263746] py-2 border-b border-[#F4F6F8]"
                  >
                    <Check className="w-4 h-4 text-[#C5A15A] shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {property.verificationStatus !== 'Verified' && (
            <div className="bg-[#F4F6F8] border border-[#E2E7EC] rounded-lg p-5 text-sm text-[#5A6B7B]">
              <p className="font-semibold text-[#102B46] mb-1">
                Verification Notice
              </p>
              <p>
                Americh Co. Ltd only displays a verified status once confirmation steps are complete. Prospective buyers are always encouraged to conduct independent legal and Lands Commission checks prior to purchase.
              </p>
            </div>
          )}
        </div>

        {/* Sticky Inquiry & Actions Column */}
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-24 bg-[#F4F6F8]/70 border border-[#E2E7EC] rounded-xl p-4 sm:p-6 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#102B46]">
              Inquire About This Property
            </h2>

            <div className="grid grid-cols-1 gap-2.5">
              <Link
                to={`/inspection?propertyId=${encodeURIComponent(property.id)}&propertyTitle=${encodeURIComponent(property.title)}`}
                className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#102B46] hover:bg-[#193E63] text-white text-sm font-medium rounded-md transition-colors"
              >
                <Calendar className="w-4 h-4" />
                Request Inspection
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 inline-flex items-center justify-center gap-2 bg-white border border-[#102B46]/25 hover:border-[#C5A15A] text-[#102B46] text-sm font-medium rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#C5A15A]" />
                Chat on WhatsApp
              </a>
            </div>

            <div className="pt-4 border-t border-[#E2E7EC]">
              <p className="text-xs font-medium text-[#5A6B7B] mb-3">
                Or send a saved inquiry directly to our team:
              </p>

              {inqSuccess ? (
                <div className="bg-white border border-[#C5A15A]/60 rounded-lg p-4 space-y-3">
                  <p className="text-sm font-semibold text-[#102B46]">
                    Inquiry received
                  </p>
                  <p className="text-xs text-[#5A6B7B]">
                    Your inquiry has been saved. You can also continue the conversation on WhatsApp.
                  </p>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#102B46] border-b border-[#C5A15A] pb-0.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#C5A15A]" />
                    Continue on WhatsApp
                  </a>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-3">
                  {inqError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">
                      {inqError}
                    </p>
                  )}
                  <input
                    required
                    type="text"
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    placeholder="Full name *"
                    className="w-full h-10 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                  <input
                    required
                    type="tel"
                    value={inqPhone}
                    onChange={(e) => setInqPhone(e.target.value)}
                    placeholder="Phone / WhatsApp number *"
                    className="w-full h-10 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                  <input
                    type="email"
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    placeholder="Email address (optional)"
                    className="w-full h-10 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                  <textarea
                    required
                    rows={3}
                    value={inqMessage}
                    onChange={(e) => setInqMessage(e.target.value)}
                    className="w-full p-3 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                  <button
                    type="submit"
                    disabled={inqSubmitting}
                    className="w-full h-10 bg-[#C5A15A] hover:bg-[#B08E48] text-[#0B1E32] text-sm font-semibold rounded-md transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {inqSubmitting ? 'Sending...' : 'Submit Inquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Properties */}
      {similar.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E2E7EC]">
          <h2 className="font-serif text-3xl font-semibold text-[#102B46] mb-8">
            Similar Properties
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
            {similar.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
