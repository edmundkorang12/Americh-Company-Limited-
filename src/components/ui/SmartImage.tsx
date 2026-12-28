import { useEffect, useRef, useState } from 'react';
import { Building2 } from 'lucide-react';
import { getWebpSrcSet } from '../../lib/imageSrc.ts';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
  sizes?: string;
  fallbackLabel?: string;
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  priority = false,
  sizes = '(max-width: 639px) 50vw, (max-width: 1023px) 50vw, 33vw',
  fallbackLabel,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#102B46] via-[#193E63] to-[#0B1E32] text-white/80 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-[#C5A15A] mb-2" strokeWidth={1.5} />
        <span className="text-xs tracking-wide text-white/75 line-clamp-2 max-w-[200px]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  const webpSrcSet = getWebpSrcSet(src);
  const effectiveLoading = priority ? 'eager' : loading;
  const imgClass = `${className} ${loaded || priority ? 'opacity-100' : 'opacity-0 transition-opacity duration-300'}`;

  const imgEl = (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={effectiveLoading}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : undefined}
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={imgClass}
    />
  );

  if (webpSrcSet) {
    return (
      <picture className="contents">
        <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
        {imgEl}
      </picture>
    );
  }

  return imgEl;
}
