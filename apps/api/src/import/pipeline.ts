import { VIENNA_BOUNDS } from '@gameradar/shared';
import { DEFAULT_DUPLICATE_DISTANCE_M, mergeDuplicates, type MergedGroup } from './dedupe.js';
import {
  boundaryToGeoJson,
  DistrictLocator,
  districtsToGeoJson,
  parseBoundary,
  parseDistricts,
} from './districts.js';
import { parseOgdPlaygrounds, parseOgdSportFacilities } from './ogd.js';
import { parseOverpass } from './osm.js';
import { SPORT_KEYS } from './sports.js';
import type {
  Discarded,
  GeoJsonFeatureCollection,
  NormalizedVenue,
  ParsedVenue,
  SourceMeta,
} from './types.js';

export type PipelineInput = {
  playgrounds: unknown;
  sportFacilities: unknown;
  osm: unknown;
  districts: unknown;
  boundary: unknown;
  metas: SourceMeta[];
};

export type PipelineOptions = {
  /** Merge distance in meters (default 30). */
  maxDistanceM?: number;
  /** Creation time written to the output header (the only value that differs between runs). */
  generatedAt: string;
};

export type VenuesFile = {
  generatedAt: string;
  count: number;
  duplicateDistanceMeters: number;
  sources: SourceMeta[];
  licenses: { source: string; license: string; attribution: string }[];
  venues: NormalizedVenue[];
};

export type OriginStats = { origin: string; parsed: number; discarded: number };

export type Anomaly = { kind: string; message: string };

export type PipelineResult = {
  file: VenuesFile;
  districtsGeoJson: GeoJsonFeatureCollection;
  boundaryGeoJson: GeoJsonFeatureCollection;
  stats: {
    /** Objects per dataset: delivered by the parser vs. discarded by the parser. */
    origins: OriginStats[];
    /** Discarded objects of all stages. */
    discarded: Discarded[];
    merged: MergedGroup[];
    /** Objects before the merge step (inside Vienna). */
    beforeMerge: number;
    generatedNames: Record<string, number>;
    withoutAddress: number;
    anomalies: Anomaly[];
    districtNumbers: number[];
  };
};

function round6(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Pure import pipeline: raw responses in, normalized venues, boundaries and statistics out. */
export function runImportPipeline(input: PipelineInput, options: PipelineOptions): PipelineResult {
  const maxDistanceM = options.maxDistanceM ?? DEFAULT_DUPLICATE_DISTANCE_M;
  const districts = parseDistricts(input.districts);
  const boundary = parseBoundary(input.boundary);
  const locator = new DistrictLocator(boundary, districts);

  const parsedSets = [
    parseOgdPlaygrounds(input.playgrounds),
    parseOgdSportFacilities(input.sportFacilities),
    parseOverpass(input.osm),
  ];
  const discarded: Discarded[] = parsedSets.flatMap((set) => set.discarded);
  const origins = new Map<string, OriginStats>();
  const bump = (origin: string, field: 'parsed' | 'discarded'): void => {
    const stats = origins.get(origin) ?? { origin, parsed: 0, discarded: 0 };
    stats[field] += 1;
    origins.set(origin, stats);
  };
  const anomalies: Anomaly[] = [];

  const inside: ParsedVenue[] = [];
  for (const set of parsedSets) {
    for (const entry of set.discarded) bump(entry.origin, 'discarded');
    for (const venue of set.venues) {
      bump(venue.origin, 'parsed');
      const lat = round6(venue.lat);
      const lng = round6(venue.lng);
      if (
        !(lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) ||
        !locator.isInsideCity(lng, lat)
      ) {
        discarded.push({
          origin: venue.origin,
          sourceId: venue.sourceId,
          reason: 'outside_vienna',
        });
        continue;
      }
      const district = locator.districtOf(lng, lat);
      if (district === null) {
        anomalies.push({
          kind: 'no_district',
          message: `${venue.origin} ${venue.sourceId}: inside the city boundary but in no district polygon.`,
        });
      } else if (venue.sourceDistrict && venue.sourceDistrict !== district) {
        anomalies.push({
          kind: 'district_mismatch',
          message: `${venue.origin} ${venue.sourceId}: source says district ${venue.sourceDistrict}, polygon says ${district} (polygon used).`,
        });
      }
      inside.push({ ...venue, lat, lng, district });
    }
  }

  const {
    venues: merged,
    merged: groups,
    generatedNameIds,
  } = mergeDuplicates(inside, maxDistanceM);

  const venues = merged.sort(
    (a, b) =>
      (a.district ?? 99) - (b.district ?? 99) ||
      compareText(a.name, b.name) ||
      compareText(a.id, b.id),
  );

  // Quality invariants: fail loudly instead of writing broken data.
  const ids = new Set<string>();
  for (const venue of venues) {
    if (ids.has(venue.id)) throw new Error(`Duplicate venue id: ${venue.id}`);
    ids.add(venue.id);
    if (venue.sportKeys.length === 0 || venue.sportKeys.some((key) => !SPORT_KEYS.includes(key))) {
      throw new Error(`Venue ${venue.id} has an invalid sport list: ${venue.sportKeys.join(',')}`);
    }
    if (
      venue.lat < VIENNA_BOUNDS.latMin ||
      venue.lat > VIENNA_BOUNDS.latMax ||
      venue.lng < VIENNA_BOUNDS.lngMin ||
      venue.lng > VIENNA_BOUNDS.lngMax
    ) {
      anomalies.push({
        kind: 'outside_bounds',
        message: `${venue.id}: outside VIENNA_BOUNDS (${venue.lat}, ${venue.lng}).`,
      });
    }
  }

  const generatedNames: Record<string, number> = {};
  for (const venue of venues) {
    if (generatedNameIds.has(venue.id)) {
      generatedNames[venue.source] = (generatedNames[venue.source] ?? 0) + 1;
    }
  }

  const licenses = [
    ...new Map(
      input.metas.map((meta) => [
        meta.source,
        { source: meta.source, license: meta.license, attribution: meta.attribution },
      ]),
    ).values(),
  ].sort((a, b) => compareText(a.source, b.source));

  const file: VenuesFile = {
    generatedAt: options.generatedAt,
    count: venues.length,
    duplicateDistanceMeters: maxDistanceM,
    sources: input.metas,
    licenses,
    venues,
  };

  discarded.sort(
    (a, b) =>
      compareText(a.origin, b.origin) ||
      compareText(a.reason, b.reason) ||
      compareText(a.sourceId, b.sourceId),
  );

  return {
    file,
    districtsGeoJson: districtsToGeoJson(districts),
    boundaryGeoJson: boundaryToGeoJson(boundary),
    stats: {
      origins: [...origins.values()].sort((a, b) => compareText(a.origin, b.origin)),
      discarded,
      merged: groups,
      beforeMerge: inside.length,
      generatedNames,
      withoutAddress: venues.filter((venue) => venue.address === null).length,
      anomalies,
      districtNumbers: districts.map((district) => district.number),
    },
  };
}
