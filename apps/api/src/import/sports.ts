import { DEFAULT_SPORTS } from '@gameradar/shared';

/** Keys of the seed sport catalog; every imported sport must be one of these. */
export const SPORT_KEYS: readonly string[] = DEFAULT_SPORTS.map((sport) => sport.key);

/** Sorted, de-duplicated list restricted to known sport keys. */
export function normalizeSportKeys(keys: Iterable<string>): string[] {
  const known = new Set(SPORT_KEYS);
  return [...new Set(keys)].filter((key) => known.has(key)).sort();
}

/** Overpass `sport` values that are imported, and the sport key they map to. */
const OSM_SPORT_MAP: Readonly<Record<string, string>> = {
  basketball: 'basketball',
  soccer: 'football',
  table_tennis: 'table_tennis',
  chess: 'chess',
  volleyball: 'volleyball',
  beachvolleyball: 'volleyball',
};

/** Maps an OSM `sport` tag (several values separated by `;`) to sport keys. Unknown values are ignored. */
export function osmSportToKeys(sportTag: string | undefined | null): string[] {
  if (!sportTag) return [];
  const keys: string[] = [];
  for (const value of sportTag.split(';')) {
    const key = OSM_SPORT_MAP[value.trim().toLowerCase()];
    if (key) keys.push(key);
  }
  return normalizeSportKeys(keys);
}

/**
 * Sport detected in a free-text token of the OGD datasets (playground equipment such as
 * "Fußball", "Basektball", "Beachvollyball"; typos are common in the source).
 */
export function ogdTokenToSportKey(token: string): string | null {
  const text = token.trim().toLowerCase();
  if (!text) return null;
  if (/^tisch\s*fu(ß|ss)ball/.test(text)) return null; // table football is not football
  if (/basketball|basektball|bastketball|streetball/.test(text)) return 'basketball';
  if (/fu(ß|ss)ball/.test(text)) return 'football';
  if (/voll?e?yball/.test(text)) return 'volleyball';
  if (/tischtennis/.test(text)) return 'table_tennis';
  if (/schach/.test(text)) return 'chess';
  return null;
}

/** Splits an OGD list ("a, b<br />c") into trimmed tokens. */
export function splitOgdList(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .replace(/<br\s*\/?>/gi, ',')
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

const SPORT_PLACE_LABEL: Readonly<Record<string, string>> = {
  basketball: 'Basketballplatz',
  football: 'Fußballplatz',
  volleyball: 'Volleyballplatz',
  table_tennis: 'Tischtennisplatz',
  chess: 'Schachplatz',
};

const BALL_SPORTS = new Set(['basketball', 'football', 'volleyball']);

/** German generic noun for a venue with these sports ("Basketballplatz", "Ballspielplatz", ...). */
export function placeLabel(sportKeys: readonly string[]): string {
  const keys = normalizeSportKeys(sportKeys);
  const [first] = keys;
  if (keys.length === 1 && first) return SPORT_PLACE_LABEL[first] ?? 'Sportplatz';
  if (keys.length > 1 && keys.every((key) => BALL_SPORTS.has(key))) return 'Ballspielplatz';
  return 'Sportplatz';
}
