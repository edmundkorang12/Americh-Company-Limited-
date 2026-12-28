/**
 * Maps known local asset paths under `/src/assets/images/` to their generated
 * responsive WebP variants so `<picture>` serves tiny WebP files on mobile &
 * desktop while preserving the original `.jpg` path as fallback (and keeping
 * existing database URLs valid).
 */
const OPTIMIZED_VARIANTS: Record<string, readonly number[]> = {
  'hero_accra_residence_1798306519220': [480, 880, 1280],
  'hero_americh_estate_v2_1798307695160': [480, 880, 1280],
  'owner_portrait_1_1798307694741': [480],
  'owner_portrait_2_1798307695328': [480],
  'owner_portrait_3_1798307696388': [480],
  'prop_aburi_land_plot_1798306522415': [480, 880],
  'prop_airport_penthouse_1798306519923': [480, 880],
  'prop_cantonments_villa_1798306520381': [480, 880],
  'prop_east_legon_townhouse_1798306520313': [480, 880],
  'prop_osu_commercial_1798306519818': [480, 880],
};

function matchAssetBase(src?: string | null): string | null {
  if (!src) return null;
  const clean = src.split('?')[0].split('#')[0];
  const m = clean.match(/^\/src\/assets\/images\/([a-z0-9_]+)\.jpg$/i);
  if (!m) return null;
  const name = m[1];
  return name in OPTIMIZED_VARIANTS ? name : null;
}

export function getWebpSrcSet(src?: string | null): string | null {
  const base = matchAssetBase(src);
  if (!base) return null;
  const widths = OPTIMIZED_VARIANTS[base];
  return widths.map((w) => `/src/assets/images/${base}-${w}.webp ${w}w`).join(', ');
}

export function getPreferredWebpSrc(src?: string | null, preferWidth = 480): string | null {
  const base = matchAssetBase(src);
  if (!base) return null;
  const widths = OPTIMIZED_VARIANTS[base];
  const picked = widths.find((w) => w >= preferWidth) ?? widths[widths.length - 1];
  return `/src/assets/images/${base}-${picked}.webp`;
}
