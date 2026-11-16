import { normalizeSportKeys, osmSportToKeys } from './sports.js';
import type { Discarded, ParsedVenue, ParseResult } from './types.js';

export const ORIGIN_OSM = 'OSM';

type OverpassElement = {
  type?: string;
  id?: number;
  lat?: number;
  lon?: number;
  center?: { lat?: number; lon?: number };
  tags?: Record<string, string>;
};

/** `access` values that exclude an object (not public). */
export const NON_PUBLIC_ACCESS: ReadonlySet<string> = new Set([
  'private',
  'no',
  'customers',
  'permit',
  'military',
  'residents',
  'members',
  'delivery',
]);

const EXPLICITLY_PUBLIC_ACCESS: ReadonlySet<string> = new Set(['yes', 'permissive', 'designated']);

/** Words in name/operator that indicate a school or club facility. */
const RESTRICTED_NAME =
  /schule|gymnasium|hort\b|kindergarten|campus|internat|verein|club|\bsc\b|\bask\b|\basv/i;

const SURFACE_LABEL: Readonly<Record<string, string>> = {
  asphalt: 'Asphalt',
  tartan: 'Tartan',
  sand: 'Sand',
  grass: 'Rasen',
  artificial_turf: 'Kunstrasen',
  concrete: 'Beton',
  rubber: 'Gummi',
  ground: 'Naturboden',
  dirt: 'Naturboden',
  compacted: 'Verdichteter Boden',
  clay: 'Tennenbelag',
  acrylic: 'Acryl',
  gravel: 'Kies',
  paved: 'Befestigt',
};

function amenitiesOf(tags: Record<string, string>): string[] {
  const amenities = new Set<string>();
  const surface = tags['surface'];
  if (surface) amenities.add(`Belag: ${SURFACE_LABEL[surface] ?? surface}`);
  if (tags['lit'] === 'yes') amenities.add('Beleuchtung');
  if (tags['covered'] === 'yes') amenities.add('Überdacht');
  if (tags['wheelchair'] === 'yes') amenities.add('Rollstuhlgerecht');
  if (tags['fenced'] === 'yes' || tags['barrier'] === 'fence') amenities.add('Eingezäunt');
  const hoops = Number(tags['hoops']);
  if (Number.isInteger(hoops) && hoops > 0) amenities.add(`Körbe: ${hoops}`);
  return [...amenities].sort();
}

function accessNoteOf(tags: Record<string, string>): string | undefined {
  const parts: string[] = [];
  if (tags['access'] === 'permissive') parts.push('Zugang geduldet');
  if (tags['access'] === 'limited') parts.push('Zugang eingeschränkt');
  if (tags['fee'] === 'yes') parts.push('Gebührenpflichtig');
  if (tags['reservation'] === 'yes' || tags['reservation'] === 'required') {
    parts.push('Reservierung nötig');
  }
  if (tags['opening_hours']) parts.push(`Öffnungszeiten: ${tags['opening_hours']}`);
  return parts.length > 0 ? parts.join('; ') : undefined;
}

/** Reason why a tagged pitch is not a public, outdoor, usable venue; null when it is fine. */
export function osmExclusion(
  tags: Record<string, string>,
): { reason: 'not_public' | 'indoor' | 'unusable'; detail: string } | null {
  const access = tags['access'];
  if (access && NON_PUBLIC_ACCESS.has(access)) {
    return { reason: 'not_public', detail: `access=${access}` };
  }
  if (
    tags['indoor'] === 'yes' ||
    tags['location'] === 'indoor' ||
    (tags['building'] !== undefined && tags['building'] !== 'no')
  ) {
    return {
      reason: 'indoor',
      detail: tags['building'] ? `building=${tags['building']}` : 'indoor=yes',
    };
  }
  if (tags['abandoned'] === 'yes' || tags['disused'] === 'yes') {
    return { reason: 'unusable', detail: 'abandoned/disused' };
  }
  const explicitlyPublic = access !== undefined && EXPLICITLY_PUBLIC_ACCESS.has(access);
  if (!explicitlyPublic) {
    const label = [tags['name'], tags['operator']].filter(Boolean).join(' ');
    if (label && RESTRICTED_NAME.test(label)) {
      return { reason: 'not_public', detail: `school/club by name: ${label}` };
    }
  }
  return null;
}

/** Overpass response (`out center tags`) -> venues; other objects are discarded with a reason. */
export function parseOverpass(response: unknown): ParseResult {
  const elements = (response as { elements?: OverpassElement[] } | null)?.elements;
  if (!Array.isArray(elements))
    throw new Error('Invalid Overpass response: "elements" is missing.');
  const venues: ParsedVenue[] = [];
  const discarded: Discarded[] = [];
  for (const element of elements) {
    const sourceId = `${element.type ?? 'unknown'}/${element.id ?? 'unknown'}`;
    const tags = element.tags ?? {};
    const lat = element.lat ?? element.center?.lat;
    const lng = element.lon ?? element.center?.lon;
    if (typeof lat !== 'number' || typeof lng !== 'number' || !Number.isFinite(lat + lng)) {
      discarded.push({ origin: ORIGIN_OSM, sourceId, reason: 'invalid_coordinates' });
      continue;
    }
    const sportKeys = normalizeSportKeys(osmSportToKeys(tags['sport']));
    if (sportKeys.length === 0) {
      discarded.push({
        origin: ORIGIN_OSM,
        sourceId,
        reason: 'no_relevant_sport',
        detail: tags['sport'],
      });
      continue;
    }
    const exclusion = osmExclusion(tags);
    if (exclusion) {
      discarded.push({ origin: ORIGIN_OSM, sourceId, ...exclusion });
      continue;
    }
    const street = tags['addr:street'];
    const houseNumber = tags['addr:housenumber'];
    const streetLine = street ? (houseNumber ? `${street} ${houseNumber}` : street) : null;
    const name = tags['name']?.trim() || null;
    const accessNote = accessNoteOf(tags);
    venues.push({
      source: 'OSM',
      origin: ORIGIN_OSM,
      sourceId,
      name: name ?? '',
      nameGenerated: name === null,
      lat,
      lng,
      address: streetLine,
      district: null,
      streetHint: streetLine,
      sportKeys,
      amenities: amenitiesOf(tags),
      ...(accessNote ? { accessNote } : {}),
    });
  }
  return { venues, discarded };
}
