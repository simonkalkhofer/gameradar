import { readFileSync } from 'node:fs';
import type { GeoJsonAreaGeometry, ParsedVenue } from './types.js';

/** Test helper (not used by production code): reads a fixture from `__fixtures__`. */
export function loadFixture<T = unknown>(name: string): T {
  const url = new URL(`./__fixtures__/${name}`, import.meta.url);
  return JSON.parse(readFileSync(url, 'utf8')) as T;
}

/** Axis-aligned rectangle as polygon geometry (lng/lat). */
export function rect(minLng: number, minLat: number, maxLng: number, maxLat: number): number[][] {
  return [
    [minLng, minLat],
    [maxLng, minLat],
    [maxLng, maxLat],
    [minLng, maxLat],
    [minLng, minLat],
  ];
}

export function polygon(...rings: number[][][]): GeoJsonAreaGeometry {
  return { type: 'Polygon', coordinates: rings };
}

export function makeVenue(overrides: Partial<ParsedVenue> & { sourceId: string }): ParsedVenue {
  return {
    source: 'OGD_WIEN',
    origin: 'SPIELPLATZPUNKTOGD',
    name: 'Testpark',
    nameGenerated: false,
    lat: 48.2,
    lng: 16.37,
    address: null,
    district: 1,
    sportKeys: ['basketball'],
    amenities: [],
    ...overrides,
  };
}
