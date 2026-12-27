import type { Property } from '../types/index.ts';

export function formatPrice(price: number, currency: 'GHS' | 'USD' = 'GHS'): string {
  if (!Number.isFinite(price)) return 'Price on Request';
  if (price === 0) return 'Price on Request';
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price);
  }
  return `GH₵ ${new Intl.NumberFormat('en-GH', {
    maximumFractionDigits: 0,
  }).format(price)}`;
}

export function cleanWhatsappNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '') || '233537301072';
}

export function buildGeneralWhatsappUrl(whatsappNumber: string, customMessage?: string): string {
  const phone = cleanWhatsappNumber(whatsappNumber);
  const text =
    customMessage ||
    'Hello Americh Co. Ltd, I would like to learn more about your real estate services and available properties in Ghana. Thank you.';
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildPropertyWhatsappUrl(
  whatsappNumber: string,
  property: Pick<Property, 'title' | 'location' | 'price' | 'currency'>
): string {
  const phone = cleanWhatsappNumber(whatsappNumber);
  const text = [
    'Hello Americh Co. Ltd, I am interested in the following property.',
    '',
    `Property: ${property.title}`,
    '',
    `Location: ${property.location}`,
    '',
    `Price: ${formatPrice(property.price, property.currency)}`,
    '',
    'I would like to receive further information and arrange an inspection.',
    '',
    'Thank you.',
  ].join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildInspectionWhatsappUrl(
  whatsappNumber: string,
  details: {
    name: string;
    propertyTitle: string;
    preferredDate: string;
    preferredTime: string;
  }
): string {
  const phone = cleanWhatsappNumber(whatsappNumber);
  const text = [
    'Hello Americh Co. Ltd, I just submitted an inspection request.',
    '',
    `Name: ${details.name}`,
    `Property: ${details.propertyTitle}`,
    `Preferred Date: ${details.preferredDate}`,
    `Preferred Time: ${details.preferredTime}`,
    '',
    'Please confirm availability. Thank you.',
  ].join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function formatShortDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function safeExternalHref(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function setPageSeo(title: string, description: string): void {
  document.title = title;
  const setMeta = (selector: string, attr: string, value: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };
  setMeta('meta[name="description"]', 'content', description);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', description);
  setMeta('meta[name="twitter:title"]', 'content', title);
  setMeta('meta[name="twitter:description"]', 'content', description);
}
