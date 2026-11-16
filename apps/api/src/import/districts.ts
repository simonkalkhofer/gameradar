import { VIENNA_DISTRICTS } from '@gameradar/shared';
import { geometryBbox, inBbox, pointInGeometry, type Bbox } from './geo.js';
import type {
  District,
  GeoJsonAreaGeometry,
  GeoJsonFeature,
  GeoJsonFeatureCollection,
  GeoJsonPosition,
} from './types.js';

const COORD_DECIMALS = 6;

function round(value: number): number {
  const factor = 10 ** COORD_DECIMALS;
  return Math.round(value * factor) / factor;
}

function roundRing(ring: GeoJsonPosition[]): GeoJsonPosition[] {
  return ring.map(([lng, lat]) => [round(lng as number), round(lat as number)]);
}

function isAreaGeometry(value: unknown): value is GeoJsonAreaGeometry {
  const type = (value as { type?: string } | null)?.type;
  return type === 'Polygon' || type === 'MultiPolygon';
}

/** Rounds coordinates to 6 decimals and drops z values, so the output is compact and stable. */
export function normalizeAreaGeometry(geometry: GeoJsonAreaGeometry): GeoJsonAreaGeometry {
  if (geometry.type === 'Polygon') {
    return { type: 'Polygon', coordinates: geometry.coordinates.map(roundRing) };
  }
  return {
    type: 'MultiPolygon',
    coordinates: geometry.coordinates.map((polygon) => polygon.map(roundRing)),
  };
}

/** District boundary layer (`BEZIRKSGRENZEOGD`) -> districts sorted by number (1-23). */
export function parseDistricts(collection: unknown): District[] {
  const features = (collection as GeoJsonFeatureCollection | null)?.features;
  if (!Array.isArray(features))
    throw new Error('Invalid district boundaries: "features" is missing.');
  const districts: District[] = [];
  for (const feature of features as GeoJsonFeature[]) {
    const props = feature.properties ?? {};
    const number = Number(props['BEZNR']);
    if (!Number.isInteger(number) || number < 1 || number > 23) {
      throw new Error(`Invalid district number in boundary feature: ${String(props['BEZNR'])}`);
    }
    if (!isAreaGeometry(feature.geometry)) {
      throw new Error(`District ${number} has no polygon geometry.`);
    }
    const name = typeof props['NAMEK'] === 'string' ? props['NAMEK'] : `Bezirk ${number}`;
    districts.push({ number, name, geometry: normalizeAreaGeometry(feature.geometry) });
  }
  districts.sort((a, b) => a.number - b.number);
  const numbers = new Set(districts.map((district) => district.number));
  if (numbers.size !== districts.length)
    throw new Error('Duplicate district numbers in boundaries.');
  return districts;
}

/** City boundary layer (`LANDESGRENZEOGD`) -> geometry of the city of Vienna. */
export function parseBoundary(collection: unknown): GeoJsonAreaGeometry {
  const features = (collection as GeoJsonFeatureCollection | null)?.features;
  const first = Array.isArray(features) ? features[0] : undefined;
  if (!first || !isAreaGeometry(first.geometry)) {
    throw new Error('Invalid city boundary: no polygon geometry found.');
  }
  return normalizeAreaGeometry(first.geometry);
}

/** Locates points in the city and its districts (bounding box first, then point in polygon). */
export class DistrictLocator {
  private readonly boundaryBox: Bbox;
  private readonly entries: { number: number; box: Bbox; geometry: GeoJsonAreaGeometry }[];

  constructor(
    private readonly boundary: GeoJsonAreaGeometry,
    districts: readonly District[],
  ) {
    this.boundaryBox = geometryBbox(boundary);
    this.entries = [...districts]
      .sort((a, b) => a.number - b.number)
      .map((district) => ({
        number: district.number,
        box: geometryBbox(district.geometry),
        geometry: district.geometry,
      }));
  }

  isInsideCity(lng: number, lat: number): boolean {
    return inBbox(lng, lat, this.boundaryBox) && pointInGeometry(lng, lat, this.boundary);
  }

  /** District number 1-23, or null when no district polygon contains the point. */
  districtOf(lng: number, lat: number): number | null {
    for (const entry of this.entries) {
      if (inBbox(lng, lat, entry.box) && pointInGeometry(lng, lat, entry.geometry)) {
        return entry.number;
      }
    }
    return null;
  }
}

/** GeoJSON output for the later PostGIS import (district number as property). */
export function districtsToGeoJson(districts: readonly District[]): GeoJsonFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: [...districts]
      .sort((a, b) => a.number - b.number)
      .map((district) => ({
        type: 'Feature' as const,
        properties: {
          district: district.number,
          name: district.name,
          postalCode:
            VIENNA_DISTRICTS.find((entry) => entry.number === district.number)?.postalCode ?? null,
        },
        geometry: district.geometry,
      })),
  };
}

export function boundaryToGeoJson(boundary: GeoJsonAreaGeometry): GeoJsonFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: [{ type: 'Feature', properties: { name: 'Wien' }, geometry: boundary }],
  };
}
