import { expandOgdName, stripDistrictPrefix, streetFromOgdAddress } from './naming.js';
import { normalizeSportKeys, ogdTokenToSportKey, splitOgdList } from './sports.js';
import type {
  Discarded,
  GeoJsonFeature,
  GeoJsonFeatureCollection,
  ParsedVenue,
  ParseResult,
} from './types.js';

export const ORIGIN_PLAYGROUND = 'SPIELPLATZPUNKTOGD';
export const ORIGIN_SPORT_FACILITY = 'SPORTSTAETTENOGD';

type PointFeature = GeoJsonFeature<{ type: 'Point'; coordinates: number[] }>;

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function asDistrict(value: unknown): number | null {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 23 ? n : null;
}

function pointOf(feature: PointFeature): { lat: number; lng: number } | null {
  const geometry = feature.geometry;
  if (!geometry || geometry.type !== 'Point') return null;
  const [lng, lat] = geometry.coordinates;
  if (typeof lng !== 'number' || typeof lat !== 'number' || !Number.isFinite(lng + lat)) {
    return null;
  }
  return { lat, lng };
}

function sourceIdOf(layer: string, feature: PointFeature): string {
  if (feature.id !== undefined && String(feature.id)) return String(feature.id);
  return `${layer}.${String(feature.properties?.['OBJECTID'] ?? 'unknown')}`;
}

function featuresOf(collection: unknown): PointFeature[] {
  const features = (collection as GeoJsonFeatureCollection | null)?.features;
  if (!Array.isArray(features)) throw new Error('Invalid GeoJSON: "features" is missing.');
  return features as PointFeature[];
}

/** Playground layer (`SPIELPLATZPUNKTOGD`): kept when the equipment list names a relevant sport. */
export function parseOgdPlaygrounds(collection: unknown): ParseResult {
  const venues: ParsedVenue[] = [];
  const discarded: Discarded[] = [];
  for (const feature of featuresOf(collection)) {
    const sourceId = sourceIdOf(ORIGIN_PLAYGROUND, feature);
    const props = feature.properties ?? {};
    const point = pointOf(feature);
    if (!point) {
      discarded.push({ origin: ORIGIN_PLAYGROUND, sourceId, reason: 'invalid_coordinates' });
      continue;
    }
    const details = splitOgdList(asString(props['SPIELPLATZ_DETAIL']));
    const types = splitOgdList(asString(props['TYP_DETAIL']));
    const sportKeys = normalizeSportKeys(
      details.map(ogdTokenToSportKey).filter((key): key is string => key !== null),
    );
    if (sportKeys.length === 0) {
      discarded.push({ origin: ORIGIN_PLAYGROUND, sourceId, reason: 'no_relevant_sport' });
      continue;
    }
    const amenities = new Set<string>();
    for (const type of types) {
      if (/^ballspielk.?fig$/i.test(type)) amenities.add('Ballspielkäfig');
      if (/^ballspielplatz$/i.test(type)) amenities.add('Ballspielplatz');
    }
    if (details.some((token) => /fit+n?ess|calisthenic/i.test(token))) {
      amenities.add('Fitnessgeräte');
    }
    const name = asString(props['ANL_NAME']);
    venues.push({
      source: 'OGD_WIEN',
      origin: ORIGIN_PLAYGROUND,
      sourceId,
      name: name ? expandOgdName(name) : '',
      nameGenerated: name === null,
      lat: point.lat,
      lng: point.lng,
      address: null,
      district: null,
      sourceDistrict: asDistrict(props['BEZIRK']),
      streetHint: null,
      sportKeys,
      amenities: [...amenities].sort(),
    });
  }
  return { venues, discarded };
}

type FacilityAccess = 'public_outdoor' | 'indoor' | 'not_public';

function facilityAccess(text: string | null): FacilityAccess {
  const value = (text ?? '').trim().toLowerCase();
  if (value === 'öffentlich outdoor') return 'public_outdoor';
  if (value === 'öffentlich indoor' || value === 'turnsaal') return 'indoor';
  return 'not_public'; // Schulsport outdoor, Vereinssport outdoor, unknown categories
}

/** Sports derived from the facility type text ("polysportiver Hartplatz, Tischtennis"). */
export function sportsOfFacilityType(tokens: string[]): {
  sportKeys: string[];
  amenities: string[];
} {
  const sports: string[] = [];
  const amenities = new Set<string>();
  for (const token of tokens) {
    const text = token.toLowerCase();
    const explicit = ogdTokenToSportKey(token);
    if (explicit) sports.push(explicit);
    // Multi-purpose pitches ("polysportiv") are Vienna's ball cages: assumed football + basketball.
    if (/poly\w*portiv\w*\s+hartpl/.test(text)) {
      sports.push('football', 'basketball');
      amenities.add('Mehrzweck-Hartplatz');
    }
    if (/poly\w*portiv\w*\s+rasenpl/.test(text)) {
      sports.push('football');
      amenities.add('Mehrzweck-Rasenplatz');
    }
    if (/fitnessger/.test(text)) amenities.add('Fitnessgeräte');
    if (/skateranlage/.test(text)) amenities.add('Skateranlage');
  }
  return { sportKeys: normalizeSportKeys(sports), amenities: [...amenities].sort() };
}

/** Sport facility layer (`SPORTSTAETTENOGD`): only category "Öffentlich outdoor" is kept. */
export function parseOgdSportFacilities(collection: unknown): ParseResult {
  const venues: ParsedVenue[] = [];
  const discarded: Discarded[] = [];
  for (const feature of featuresOf(collection)) {
    const sourceId = sourceIdOf(ORIGIN_SPORT_FACILITY, feature);
    const props = feature.properties ?? {};
    const point = pointOf(feature);
    if (!point) {
      discarded.push({ origin: ORIGIN_SPORT_FACILITY, sourceId, reason: 'invalid_coordinates' });
      continue;
    }
    const tokens = splitOgdList(asString(props['SPORTSTAETTEN_ART']));
    const category = asString(props['KATEGORIE_TXT']);
    const access = facilityAccess(category);
    if (access === 'indoor') {
      discarded.push({
        origin: ORIGIN_SPORT_FACILITY,
        sourceId,
        reason: 'indoor',
        detail: category ?? undefined,
      });
      continue;
    }
    const { sportKeys, amenities } = sportsOfFacilityType(tokens);
    if (sportKeys.length === 0) {
      discarded.push({
        origin: ORIGIN_SPORT_FACILITY,
        sourceId,
        reason: 'no_relevant_sport',
        detail: tokens.join(', ') || undefined,
      });
      continue;
    }
    if (access !== 'public_outdoor') {
      discarded.push({
        origin: ORIGIN_SPORT_FACILITY,
        sourceId,
        reason: 'not_public',
        detail: category ?? undefined,
      });
      continue;
    }
    const rawAddress = asString(props['ADRESSE']);
    const area =
      typeof props['FLAECHE'] === 'number' && props['FLAECHE'] > 0 ? props['FLAECHE'] : null;
    const allAmenities =
      area !== null ? [...amenities, `Fläche: ${Math.round(area)} m²`] : amenities;
    const districtFromAddress = /^\s*(\d{1,2})\./.exec(rawAddress ?? '');
    venues.push({
      source: 'OGD_WIEN',
      origin: ORIGIN_SPORT_FACILITY,
      sourceId,
      name: '',
      nameGenerated: true,
      lat: point.lat,
      lng: point.lng,
      address: stripDistrictPrefix(rawAddress),
      district: null,
      sourceDistrict: districtFromAddress ? asDistrict(districtFromAddress[1]) : null,
      streetHint: streetFromOgdAddress(rawAddress),
      sportKeys,
      amenities: allAmenities,
    });
  }
  return { venues, discarded };
}
