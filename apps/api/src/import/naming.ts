import { placeLabel } from './sports.js';

/**
 * Builds a descriptive German name for an object without a name:
 * "Basketballplatz Musterstraße" when a street is known, otherwise "Ballspielplatz, 10. Bezirk".
 * Never invents a proper name.
 */
export function generateVenueName(
  sportKeys: readonly string[],
  streetHint: string | null | undefined,
  district: number | null,
): string {
  const label = placeLabel(sportKeys);
  const street = streetHint?.trim();
  if (street) return `${label} ${street}`;
  if (district !== null) return `${label}, ${district}. Bezirk`;
  return `${label}, Wien`;
}

/** Expands the abbreviation "PA" (Parkanlage) / "GA" (Grünanlage) used at the start of OGD names. */
export function expandOgdName(name: string): string {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  if (/^PA\s+\S/.test(trimmed)) return `Parkanlage ${trimmed.slice(3)}`;
  if (/^GA\s+\S/.test(trimmed)) return `Grünanlage ${trimmed.slice(3)}`;
  return trimmed;
}

/** Street part of an OGD address like "21., Ruthnergasse, Parkanlage X 89 ggü" -> "Ruthnergasse". */
export function streetFromOgdAddress(address: string | null): string | null {
  const rest = stripDistrictPrefix(address);
  if (!rest) return null;
  const first = rest.split(',')[0]?.trim();
  return first ? first : null;
}

/** Removes the leading district marker ("21., ") and HTML line breaks of an OGD address. */
export function stripDistrictPrefix(address: string | null | undefined): string | null {
  if (!address) return null;
  const cleaned = address
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^\s*\d{1,2}\.\s*,\s*/, '')
    .trim();
  return cleaned ? cleaned : null;
}
