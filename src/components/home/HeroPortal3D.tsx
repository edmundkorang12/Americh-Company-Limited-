import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import { Link } from '../../lib/router.tsx';
import { getPreferredWebpSrc, getWebpSrcSet } from '../../lib/imageSrc.ts';
import type { SiteSettings, Testimonial } from '../../types/index.ts';

interface PortalScene {
  id: string;
  label: string;
  location: string;
  image: string;
  category: string;
  headline?: string;
  description?: string;
}

const HERO_SCENES: PortalScene[] = [
  {
    id: 'estate',
    label: 'Modern Estate Villa',
    location: 'Accra, Ghana',
    image: '/src/assets/images/hero_americh_estate_v2_1798307695160.jpg',
    category: 'Signature Residence',
  },
  {
    id: 'twilight',
    label: 'Twilight Infinity Residence',
    location: 'East Legon Hills, Accra',
    image: '/src/assets/images/hero_accra_residence_1798306519220.jpg',
    category: 'Architectural Villa',
    headline: 'Elevated Living. Built to Last.',
    description:
      'Discover private villas and architectural residences in Accra’s most sought-after neighborhoods.',
  },
  {
    id: 'cantonments',
    label: 'Cantonments Contemporary Villa',
    location: 'Cantonments, Accra',
    image: '/src/assets/images/prop_cantonments_villa_1798306520381.jpg',
    category: 'Detached House',
    headline: 'Prime Homes. Clear Guidance.',
    description:
      'Every purchase and lease is supported by transparent property information and direct advisory.',
  },
  {
    id: 'airport',
    label: 'Airport Residential Sky Suite',
    location: 'Airport Residential, Accra',
    image: '/src/assets/images/prop_airport_penthouse_1798306519923.jpg',
    category: 'Luxury Apartment',
    headline: 'Modern Spaces. Strong Returns.',
    description:
      'Curated apartments, commercial spaces, and serviced land suited for living and long-term investment.',
  },
];

interface HeroTestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  image: string;
  isSample?: boolean;
}

const FALLBACK_AVATARS = [
  '/src/assets/images/owner_portrait_1_1798307694741.jpg',
  '/src/assets/images/owner_portrait_2_1798307695328.jpg',
  '/src/assets/images/owner_portrait_3_1798307696388.jpg',
];

const SAMPLE_TESTIMONIALS: HeroTestimonialItem[] = [
  {
    id: 'sample-1',
    name: 'Sample Client 1',
    role: 'Home Buyer · Accra',
    quote: 'Clear property details and patient guidance throughout our viewing and purchase process.',
    image: FALLBACK_AVATARS[0],
    isSample: true,
  },
  {
    id: 'sample-2',
    name: 'Sample Client 2',
    role: 'Diaspora Investor',
    quote: 'Remote inspection updates made it simple to shortlist residences before traveling to Ghana.',
    image: FALLBACK_AVATARS[1],
    isSample: true,
  },
  {
    id: 'sample-3',
    name: 'Sample Client 3',
    role: 'Commercial Client',
    quote: 'Responsive communication and well-prepared lease documentation from start to finish.',
    image: FALLBACK_AVATARS[2],
    isSample: true,
  },
];

// Calm, uniform ease-in-out curve shared by both images and text on desktop & mobile
const FADE_DURATION = 1.05;
const FADE_EASE = [0.4, 0, 0.2, 1] as const;

interface HeroPortal3DProps {
  settings: SiteSettings;
  testimonials?: Testimonial[];
}

export function HeroPortal3D({ settings, testimonials = [] }: HeroPortal3DProps) {
  const [slideState, setSlideState] = useState({ current: 0, previous: 0, tick: 0 });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const activeIdx = slideState.current;
  const prevIdx = slideState.previous;

  const avatarItems: HeroTestimonialItem[] =
    testimonials.length > 0
      ? testimonials.slice(0, 4).map((t, idx) => ({
          id: t.id,
          name: t.clientName,
          role: t.clientRole || 'Client',
          quote: t.quote,
          image: FALLBACK_AVATARS[idx % FALLBACK_AVATARS.length],
        }))
      : SAMPLE_TESTIMONIALS;

  const hasLiveTestimonials = testimonials.length > 0;
  const hoveredItem = hoveredIdx !== null ? avatarItems[hoveredIdx] : null;

  const goToScene = (nextIdx: number) => {
    const wrapped = (nextIdx + HERO_SCENES.length) % HERO_SCENES.length;
    setSlideState((prev) =>
      wrapped === prev.current
        ? prev
        : { current: wrapped, previous: prev.current, tick: prev.tick + 1 }
    );
  };

  useEffect(() => {
    const targetWidth = typeof window !== 'undefined' && window.innerWidth <= 640 ? 480 : window.innerWidth <= 1024 ? 880 : 1280;
    const timer = window.setTimeout(() => {
      HERO_SCENES.slice(1).forEach((scene) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = getPreferredWebpSrc(scene.image, targetWidth) || scene.image;
      });
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideState((prev) => ({
        current: (prev.current + 1) % HERO_SCENES.length,
        previous: prev.current,
        tick: prev.tick + 1,
      }));
    }, 5600);
    return () => window.clearInterval(timer);
  }, []);

  const activeScene = HERO_SCENES[activeIdx];
  const prevScene = HERO_SCENES[prevIdx];
  const activeHeadline = activeScene.headline || settings.heroHeading;
  const activeDescription = activeScene.description || settings.heroDescription;

  return (
    <section
      aria-label="Americh Estates Featured Architecture"
      className="relative h-[100svh] min-h-[540px] max-h-[860px] w-full overflow-hidden bg-[#06111D]"
    >
      {/* Layered Base + Incoming Image: previous stays solid underneath while new fades smoothly on top */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <picture className="contents">
          {getWebpSrcSet(prevScene.image) && (
            <source type="image/webp" srcSet={getWebpSrcSet(prevScene.image)!} sizes="100vw" />
          )}
          <img
            src={prevScene.image}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        </picture>

        <picture className="contents">
          {getWebpSrcSet(activeScene.image) && (
            <source type="image/webp" srcSet={getWebpSrcSet(activeScene.image)!} sizes="100vw" />
          )}
          <motion.img
            key={`hero-img-${slideState.tick}-${activeScene.id}`}
            src={activeScene.image}
            alt={activeScene.label}
            loading="eager"
            decoding={slideState.tick === 0 ? 'sync' : 'async'}
            fetchPriority={slideState.tick === 0 ? 'high' : 'auto'}
            referrerPolicy="no-referrer"
            initial={slideState.tick === 0 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: FADE_DURATION, ease: FADE_EASE }}
            className="relative z-[1] w-full h-full object-cover object-center will-change-[opacity,transform]"
          />
        </picture>

        <div
          className="absolute inset-0 z-[2] bg-gradient-to-t from-[#06111D]/84 via-[#06111D]/18 to-[#06111D]/45"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 z-[2] bg-gradient-to-r from-[#06111D]/60 via-transparent to-[#06111D]/15"
          aria-hidden="true"
        />
      </div>

      {/* Minimal Editorial Foreground Overlay */}
      <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-8 pt-20 sm:pt-24 pb-6 sm:pb-10 flex flex-col justify-end pointer-events-none">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5">
          {/* Lower-left Changing Headline + Supporting Copy + Compact 50px CTAs */}
          <div className="max-w-xl pointer-events-auto">
            <motion.p
              key={`hero-meta-${slideState.tick}`}
              initial={slideState.tick === 0 ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: FADE_DURATION, ease: FADE_EASE }}
              className="text-xs font-medium text-[#C5A15A] tracking-wide mb-2 tabular-nums"
            >
              {String(activeIdx + 1).padStart(2, '0')} / {String(HERO_SCENES.length).padStart(2, '0')} · {activeScene.category} · {activeScene.location}
            </motion.p>

            <motion.div
              key={`hero-copy-${slideState.tick}`}
              initial={slideState.tick === 0 ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: FADE_DURATION, ease: FADE_EASE }}
              className="will-change-[opacity,transform]"
            >
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.4rem] font-medium text-white leading-[1.08] tracking-tight [text-wrap:balance]">
                {activeHeadline}
              </h1>
              <p className="mt-3 text-xs sm:text-sm text-white/82 leading-relaxed max-w-md line-clamp-2">
                {activeDescription}
              </p>
            </motion.div>

            {/* Compact side-by-side buttons that wrap gracefully only on ultra-narrow phones */}
            <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-2 sm:gap-2.5">
              <Link
                to="/properties"
                className="inline-flex items-center justify-center gap-1.5 bg-[#C5A15A] hover:bg-[#B08E48] text-[#0B1E32] font-semibold text-xs sm:text-sm px-3.5 sm:px-5 py-2.5 rounded-[50px] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                Explore Properties
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-1.5 bg-[#06111D]/55 hover:bg-[#06111D]/85 text-white border border-white/40 font-medium text-xs sm:text-sm px-3.5 sm:px-5 py-2.5 rounded-[50px] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                Contact Us
              </Link>
            </div>
          </div>

          {/* Lower-right Controls + Floating Testimonial Avatar Strip matching reference */}
          <div className="pointer-events-auto w-full sm:w-auto flex flex-col items-start sm:items-end gap-3 shrink-0">
            <motion.p
              key={`hero-label-${slideState.tick}`}
              initial={slideState.tick === 0 ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: FADE_DURATION, ease: FADE_EASE }}
              className="text-sm font-medium text-white sm:text-right"
            >
              {activeScene.label}
            </motion.p>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-x-2.5 gap-y-2.5 sm:gap-3.5 w-full sm:w-auto max-w-full">
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0" role="tablist" aria-label="Hero slides">
                {HERO_SCENES.map((scene, idx) => (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIdx}
                    aria-label={`View ${scene.label}`}
                    onClick={() => goToScene(idx)}
                    className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                      idx === activeIdx
                        ? 'w-5 sm:w-7 bg-[#C5A15A]'
                        : 'w-1.5 sm:w-2 bg-white/45 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => goToScene(activeIdx - 1)}
                  aria-label="Previous residence"
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#06111D]/60 hover:bg-[#06111D]/90 border border-white/25 text-white transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goToScene(activeIdx + 1)}
                  aria-label="Next residence"
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#06111D]/60 hover:bg-[#06111D]/90 border border-white/25 text-white transition-colors cursor-pointer shrink-0"
                >
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>

              {/* White Overlapping Avatar Testimonial Card — text shown ONLY on hover/focus */}
              <div
                className="relative shrink-0"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <AnimatePresence>
                  {hoveredItem && (
                    <motion.div
                      key={hoveredItem.id}
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute bottom-full right-0 mb-2.5 w-56 max-w-[calc(100vw-2rem)] sm:w-64 bg-white text-[#102B46] rounded-2xl p-3.5 shadow-[0_14px_38px_rgba(6,17,29,0.35)] border border-[#E2E7EC] z-30"
                    >
                      <p className="text-[11px] sm:text-xs text-[#263746] leading-relaxed italic">
                        &ldquo;{hoveredItem.quote}&rdquo;
                      </p>
                      <div className="mt-2 pt-2 border-t border-[#E2E7EC] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#102B46] truncate">
                            {hoveredItem.name}
                          </p>
                          <p className="text-[10px] text-[#5A6B7B] truncate">
                            {hoveredItem.role}
                          </p>
                        </div>
                        {hoveredItem.isSample && (
                          <span className="text-[9px] font-medium text-[#8F6F2E] shrink-0">
                            Sample
                          </span>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="inline-flex items-center gap-1.5 sm:gap-2.5 bg-white rounded-[50px] pl-1 sm:pl-1.5 pr-2.5 sm:pr-3.5 py-1 shadow-[0_10px_28px_rgba(6,17,29,0.28)]">
                  <div className="flex items-center -space-x-2 sm:-space-x-2.5 shrink-0">
                    {avatarItems.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onFocus={() => setHoveredIdx(idx)}
                        onBlur={() => setHoveredIdx(null)}
                        onClick={() =>
                          setHoveredIdx((prev) => (prev === idx ? null : idx))
                        }
                        aria-label={`View testimonial from ${item.name}`}
                        className={`relative w-6 h-6 sm:w-8 sm:h-8 rounded-full overflow-hidden ring-2 ring-white transition-transform duration-200 cursor-pointer focus:outline-none ${
                          hoveredIdx === idx ? 'z-20 scale-110 ring-[#C5A15A]' : 'z-10 hover:scale-105'
                        }`}
                      >
                        <img
                          src={getPreferredWebpSrc(item.image, 480) || item.image}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      </button>
                    ))}
                  </div>

                  <div className="leading-tight text-left">
                    <p className="text-[9px] sm:text-xs font-semibold text-[#102B46] whitespace-nowrap">
                      {hasLiveTestimonials ? (
                        `${testimonials.length} ${testimonials.length === 1 ? 'Review' : 'Reviews'}`
                      ) : (
                        <>
                          <span className="sm:hidden">Reviews</span>
                          <span className="hidden sm:inline">Client Testimonials</span>
                        </>
                      )}
                    </p>
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className="w-2 h-2 sm:w-2.5 sm:h-2.5 fill-[#F5B942] text-[#F5B942]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
