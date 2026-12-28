import { Bath, BedDouble, MapPin, Maximize2 } from 'lucide-react';
import { formatPrice } from '../../lib/format.ts';
import { Link } from '../../lib/router.tsx';
import type { Property } from '../../types/index.ts';
import { SmartImage } from '../ui/SmartImage.tsx';

interface PropertyCardProps {
  property: Property;
  priority?: boolean;
  sizes?: string;
}

export function PropertyCard({
  property,
  priority = false,
  sizes = '(max-width: 1023px) 48vw, 31vw',
}: PropertyCardProps) {
  const primaryImage =
    property.images.find((i) => i.isPrimary) || property.images[0] || null;
  const priceSuffix =
    property.transactionType === 'Rent'
      ? '/mo'
      : property.transactionType === 'Lease'
      ? '/yr'
      : '';

  return (
    <Link
      to={`/properties/${property.slug}`}
      className="group flex flex-col h-full min-w-0 bg-white border border-[#E2E7EC] rounded-lg overflow-hidden hover:border-[#C5A15A]/70 transition-colors duration-200"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E9EEF3]">
        <SmartImage
          src={primaryImage?.path}
          alt={primaryImage?.alt || property.title}
          priority={priority}
          loading={priority ? 'eager' : 'lazy'}
          sizes={sizes}
          fallbackLabel={property.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        {property.status !== 'Available' && (
          <div className="absolute inset-0 bg-[#0B1E32]/45 flex items-end p-1.5 sm:p-2.5">
            <span className="text-[9px] sm:text-[11px] font-semibold text-white bg-[#102B46]/90 px-1.5 py-0.5 rounded">
              {property.status}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-2.5 sm:p-3.5 min-w-0">
        {/* Price first like compact reference card */}
        <p className="text-xs sm:text-base font-semibold text-[#102B46] tabular-nums truncate leading-tight">
          {formatPrice(property.price, property.currency)}
          {priceSuffix && (
            <span className="text-[10px] sm:text-xs font-normal text-[#5A6B7B]">{priceSuffix}</span>
          )}
        </p>

        <h3 className="font-serif text-xs sm:text-sm font-semibold text-[#102B46] leading-snug mt-0.5 line-clamp-1 group-hover:text-[#193E63] transition-colors">
          {property.title}
        </h3>

        <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] sm:text-[11px] text-[#5A6B7B] min-w-0">
          <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#C5A15A] shrink-0" />
          <span className="truncate">{property.location}</span>
        </p>

        {/* Concise short description visible on homepage & catalogue */}
        <p className="mt-1 text-[10px] sm:text-xs text-[#5A6B7B] leading-snug line-clamp-2">
          {property.description}
        </p>
      </div>

      {/* Deep Navy bottom metadata band (beds, baths, size & category) */}
      <div className="mt-auto bg-[#102B46] text-white px-2.5 sm:px-3.5 py-2 sm:py-2.5 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-0.5 text-[10px] sm:text-[11px] text-white/90 tabular-nums">
          {property.bedrooms !== null && (
            <span className="inline-flex items-center gap-1">
              <BedDouble className="w-3 h-3 text-[#C5A15A] shrink-0" />
              {property.bedrooms}
              <span className="hidden sm:inline">{property.bedrooms === 1 ? 'Bed' : 'Beds'}</span>
            </span>
          )}
          {property.bathrooms !== null && (
            <span className="inline-flex items-center gap-1">
              <Bath className="w-3 h-3 text-[#C5A15A] shrink-0" />
              {property.bathrooms}
              <span className="hidden sm:inline">{property.bathrooms === 1 ? 'Bath' : 'Baths'}</span>
            </span>
          )}
          {(property.buildingSize || property.landSize) && (
            <span className="hidden sm:inline-flex items-center gap-1 truncate">
              <Maximize2 className="w-3 h-3 text-[#C5A15A] shrink-0" />
              {property.buildingSize || property.landSize}
            </span>
          )}
        </div>

        <div className="mt-1 sm:mt-1.5 pt-1 border-t border-white/15 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-white/80 truncate">
          <span className="truncate">
            {property.category} · {property.transactionType}
            {property.verificationStatus === 'Verified' ? ' · Verified' : ''}
            {property.isSample ? ' · Sample' : ''}
          </span>
        </div>
      </div>
    </Link>
  );
}
