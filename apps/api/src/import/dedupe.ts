import { haversineMeters } from './geo.js';
import { generateVenueName } from './naming.js';
import { normalizeSportKeys } from './sports.js';
import type { ImportSource, NormalizedVenue, ParsedVenue } from './types.js';

export const DEFAULT_DUPLICATE_DISTANCE_M = 30;

/** Preference order of the datasets when objects are merged (first = preferred). */
const ORIGIN_PRIORITY = ['SPIELPLATZPUNKTOGD', 'SPORTSTAETTENOGD', 'OSM'];

function originRank(origin: string): number {
  const index = ORIGIN_PRIORITY.indexOf(origin);
  return index === -1 ? ORIGIN_PRIORITY.length : index;
}

export function sourceKey(venue: Pick<ParsedVenue, 'source' | 'sourceId'>): string {
  return `${venue.source === 'OGD_WIEN' ? 'ogd' : 'osm'}:${venue.sourceId}`;
}

/** Deterministic order of the input: dataset priority, then source id. */
function compareVenues(a: ParsedVenue, b: ParsedVenue): number {
  return (
    originRank(a.origin) - originRank(b.origin) ||
    (a.sourceId < b.sourceId ? -1 : a.sourceId > b.sourceId ? 1 : 0)
  );
}

function shareSport(a: readonly string[], b: readonly string[]): boolean {
  return a.some((key) => b.includes(key));
}

export type MergedGroup = {
  venue: NormalizedVenue;
  /** Preferred source object first. */
  members: ParsedVenue[];
};

export type DedupeResult = {
  venues: NormalizedVenue[];
  /** Groups with more than one member (the merged duplicates). */
  merged: MergedGroup[];
  /** Ids of venues whose name had to be generated (no member had a name). */
  generatedNameIds: Set<string>;
};

/**
 * Merges objects of different datasets that are closer than `maxDistanceM` and share at least one sport.
 * The preferred dataset (OGD first) supplies position, name and address; sports and amenities are united.
 */
export function mergeDuplicates(
  input: readonly ParsedVenue[],
  maxDistanceM = DEFAULT_DUPLICATE_DISTANCE_M,
): DedupeResult {
  const venues = [...input].sort(compareVenues);
  const parent = venues.map((_, index) => index);
  const find = (i: number): number => {
    let root = i;
    while (parent[root] !== root) root = parent[root] as number;
    while (parent[i] !== root) {
      const next = parent[i] as number;
      parent[i] = root;
      i = next;
    }
    return root;
  };
  const union = (a: number, b: number): void => {
    const rootA = find(a);
    const rootB = find(b);
    // Lower index (= higher priority) stays the root.
    if (rootA < rootB) parent[rootB] = rootA;
    else if (rootB < rootA) parent[rootA] = rootB;
  };

  // Grid index (about 0.001 degrees = ~100 m) so large inputs stay fast.
  const cell = 0.001;
  const grid = new Map<string, number[]>();
  const keyOf = (x: number, y: number): string => `${x}:${y}`;
  venues.forEach((venue, index) => {
    const key = keyOf(Math.floor(venue.lng / cell), Math.floor(venue.lat / cell));
    const list = grid.get(key);
    if (list) list.push(index);
    else grid.set(key, [index]);
  });
  venues.forEach((venue, index) => {
    const cx = Math.floor(venue.lng / cell);
    const cy = Math.floor(venue.lat / cell);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (const other of grid.get(keyOf(cx + dx, cy + dy)) ?? []) {
          if (other <= index) continue;
          const candidate = venues[other] as ParsedVenue;
          if (candidate.origin === venue.origin) continue;
          if (!shareSport(venue.sportKeys, candidate.sportKeys)) continue;
          if (haversineMeters(venue.lat, venue.lng, candidate.lat, candidate.lng) <= maxDistanceM) {
            union(index, other);
          }
        }
      }
    }
  });

  const groups = new Map<number, ParsedVenue[]>();
  venues.forEach((venue, index) => {
    const root = find(index);
    const list = groups.get(root);
    if (list) list.push(venue);
    else groups.set(root, [venue]);
  });

  const result: NormalizedVenue[] = [];
  const merged: MergedGroup[] = [];
  const generatedNameIds = new Set<string>();
  for (const members of groups.values()) {
    const normalized = combine(members);
    result.push(normalized);
    if (members.every((member) => member.nameGenerated)) generatedNameIds.add(normalized.id);
    if (members.length > 1) merged.push({ venue: normalized, members });
  }
  return { venues: result, merged, generatedNameIds };
}

function combine(members: ParsedVenue[]): NormalizedVenue {
  const primary = members[0] as ParsedVenue;
  const realName = members.find((member) => !member.nameGenerated);
  const address = members.find((member) => member.address)?.address ?? null;
  const street = members.find((member) => member.streetHint)?.streetHint ?? null;
  const sportKeys = normalizeSportKeys(members.flatMap((member) => member.sportKeys));
  const amenities = [...new Set(members.flatMap((member) => member.amenities))].sort();
  const notes = [
    ...new Set(members.map((member) => member.accessNote).filter((note): note is string => !!note)),
  ];
  const name = realName?.name ?? generateVenueName(sportKeys, street, primary.district);
  const venue: NormalizedVenue = {
    id: sourceKey(primary),
    source: primary.source,
    sourceId: primary.sourceId,
    name,
    lat: primary.lat,
    lng: primary.lng,
    address,
    district: primary.district,
    sportKeys,
    amenities,
    ...(notes.length > 0 ? { accessNote: notes.join('; ') } : {}),
    sourceRefs: members.map((member) => ({
      source: member.source as ImportSource,
      sourceId: member.sourceId,
    })),
  };
  return venue;
}
