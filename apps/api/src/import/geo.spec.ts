import { haversineMeters, pointInGeometry, pointInPolygon } from './geo.js';
import { polygon, rect } from './test-helpers.js';

describe('haversineMeters', () => {
  it('is zero for identical points', () => {
    expect(haversineMeters(48.2, 16.37, 48.2, 16.37)).toBe(0);
  });

  it('measures about 111.2 km per degree of latitude', () => {
    expect(haversineMeters(48, 16, 49, 16)).toBeGreaterThan(111_000);
    expect(haversineMeters(48, 16, 49, 16)).toBeLessThan(111_400);
  });

  it('is symmetric and short distances are accurate', () => {
    const a = haversineMeters(48.2, 16.37, 48.2003, 16.37);
    const b = haversineMeters(48.2003, 16.37, 48.2, 16.37);
    expect(a).toBeCloseTo(b, 6);
    expect(a).toBeGreaterThan(33);
    expect(a).toBeLessThan(34);
  });
});

describe('point in polygon', () => {
  const square = polygon(rect(0, 0, 10, 10));

  it('detects points inside', () => {
    expect(pointInGeometry(5, 5, square)).toBe(true);
  });

  it('detects points outside', () => {
    expect(pointInGeometry(11, 5, square)).toBe(false);
    expect(pointInGeometry(5, -0.001, square)).toBe(false);
  });

  it('counts points on the edge and on a vertex as inside', () => {
    expect(pointInGeometry(0, 5, square)).toBe(true);
    expect(pointInGeometry(10, 10, square)).toBe(true);
    expect(pointInGeometry(5, 0, square)).toBe(true);
  });

  it('excludes points inside a hole', () => {
    const withHole = polygon(rect(0, 0, 10, 10), rect(4, 4, 6, 6));
    expect(pointInGeometry(5, 5, withHole)).toBe(false);
    expect(pointInGeometry(2, 2, withHole)).toBe(true);
  });

  it('counts points on the border of a hole as inside the polygon', () => {
    const withHole = polygon(rect(0, 0, 10, 10), rect(4, 4, 6, 6));
    expect(pointInGeometry(4, 5, withHole)).toBe(true);
  });

  it('handles a concave polygon', () => {
    const concave = polygon([
      [0, 0],
      [10, 0],
      [10, 10],
      [5, 4],
      [0, 10],
      [0, 0],
    ]);
    expect(pointInGeometry(5, 2, concave)).toBe(true);
    expect(pointInGeometry(5, 8, concave)).toBe(false);
  });

  it('handles multipolygons, including holes inside one part', () => {
    const multi = {
      type: 'MultiPolygon' as const,
      coordinates: [[rect(0, 0, 4, 4)], [rect(10, 10, 20, 20), rect(14, 14, 16, 16)]],
    };
    expect(pointInGeometry(2, 2, multi)).toBe(true);
    expect(pointInGeometry(12, 12, multi)).toBe(true);
    expect(pointInGeometry(15, 15, multi)).toBe(false); // hole of the second part
    expect(pointInGeometry(7, 7, multi)).toBe(false); // gap between the parts
  });

  it('returns false for a polygon without rings', () => {
    expect(pointInPolygon(1, 1, [])).toBe(false);
  });
});
