import type { GeoJsonAreaGeometry, GeoJsonPosition } from './types.js';

const EARTH_RADIUS_M = 6_371_008.8;

/** Great-circle distance in meters (haversine). */
export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

type Ring = GeoJsonPosition[];

const EPS = 1e-12;

/** True when the point lies on the segment a-b (within a tiny tolerance). */
function onSegment(x: number, y: number, a: GeoJsonPosition, b: GeoJsonPosition): boolean {
  const [ax, ay] = a as [number, number];
  const [bx, by] = b as [number, number];
  const cross = (x - ax) * (by - ay) - (y - ay) * (bx - ax);
  const len = Math.hypot(bx - ax, by - ay);
  if (Math.abs(cross) > EPS * Math.max(1, len)) return false;
  return (
    x >= Math.min(ax, bx) - EPS &&
    x <= Math.max(ax, bx) + EPS &&
    y >= Math.min(ay, by) - EPS &&
    y <= Math.max(ay, by) + EPS
  );
}

/**
 * Ray casting against one ring (x = lng, y = lat).
 * Returns `'boundary'` when the point lies on an edge, otherwise inside/outside.
 */
export function locateInRing(
  lng: number,
  lat: number,
  ring: Ring,
): 'inside' | 'outside' | 'boundary' {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i] as [number, number];
    const b = ring[j] as [number, number];
    if (onSegment(lng, lat, a, b)) return 'boundary';
    const intersects =
      a[1] > lat !== b[1] > lat && lng < ((b[0] - a[0]) * (lat - a[1])) / (b[1] - a[1]) + a[0];
    if (intersects) inside = !inside;
  }
  return inside ? 'inside' : 'outside';
}

/** Polygon = outer ring followed by hole rings. A point on any ring edge counts as inside. */
export function pointInPolygon(lng: number, lat: number, rings: Ring[]): boolean {
  const [outer, ...holes] = rings;
  if (!outer) return false;
  const inOuter = locateInRing(lng, lat, outer);
  if (inOuter === 'outside') return false;
  if (inOuter === 'boundary') return true;
  for (const hole of holes) {
    const inHole = locateInRing(lng, lat, hole);
    if (inHole === 'boundary') return true;
    if (inHole === 'inside') return false;
  }
  return true;
}

/** Point in Polygon or MultiPolygon (with holes). */
export function pointInGeometry(lng: number, lat: number, geometry: GeoJsonAreaGeometry): boolean {
  if (geometry.type === 'Polygon') return pointInPolygon(lng, lat, geometry.coordinates);
  return geometry.coordinates.some((polygon) => pointInPolygon(lng, lat, polygon));
}

export type Bbox = { minLng: number; minLat: number; maxLng: number; maxLat: number };

export function geometryBbox(geometry: GeoJsonAreaGeometry): Bbox {
  const box: Bbox = { minLng: Infinity, minLat: Infinity, maxLng: -Infinity, maxLat: -Infinity };
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (const [lng, lat] of ring as [number, number][]) {
        box.minLng = Math.min(box.minLng, lng);
        box.maxLng = Math.max(box.maxLng, lng);
        box.minLat = Math.min(box.minLat, lat);
        box.maxLat = Math.max(box.maxLat, lat);
      }
    }
  }
  return box;
}

export function inBbox(lng: number, lat: number, box: Bbox): boolean {
  return lng >= box.minLng && lng <= box.maxLng && lat >= box.minLat && lat <= box.maxLat;
}
