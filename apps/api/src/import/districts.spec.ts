import {
  boundaryToGeoJson,
  DistrictLocator,
  districtsToGeoJson,
  parseBoundary,
  parseDistricts,
} from './districts.js';
import { loadFixture, polygon, rect } from './test-helpers.js';
import type { District } from './types.js';

describe('district boundaries (fixture with real OGD properties, simplified polygons)', () => {
  const districts = parseDistricts(loadFixture('ogd-bezirke.sample.json'));
  const boundary = parseBoundary(loadFixture('ogd-landesgrenze.sample.json'));
  const locator = new DistrictLocator(boundary, districts);

  it('reads district number and name, sorted by number', () => {
    expect(districts.map((district) => [district.number, district.name])).toEqual([
      [1, 'Innere Stadt'],
      [2, 'Leopoldstadt'],
    ]);
  });

  it('assigns points to their district', () => {
    expect(locator.districtOf(16.3725, 48.2086)).toBe(1); // Stephansplatz
    expect(locator.districtOf(16.3922, 48.2185)).toBe(2); // Praterstern
  });

  it('returns no district for a point inside the city but outside the loaded districts', () => {
    expect(locator.isInsideCity(16.3, 48.18)).toBe(true);
    expect(locator.districtOf(16.3, 48.18)).toBeNull();
  });

  it('recognizes points outside the city boundary', () => {
    expect(locator.isInsideCity(17.1077, 48.1486)).toBe(false); // Bratislava
    expect(locator.isInsideCity(16.0, 48.2)).toBe(false);
  });

  it('exports districts and the boundary as GeoJSON with the district number as property', () => {
    const geo = districtsToGeoJson(districts);
    expect(geo.features.map((feature) => feature.properties?.['district'])).toEqual([1, 2]);
    expect(geo.features[0]?.properties?.['postalCode']).toBe('1010');
    expect(boundaryToGeoJson(boundary).features).toHaveLength(1);
  });

  it('rounds coordinates to six decimals', () => {
    const [outer] = (districts[0]?.geometry.coordinates ?? []) as number[][][];
    for (const [lng, lat] of outer ?? []) {
      expect(Math.round((lng as number) * 1e6) / 1e6).toBe(lng);
      expect(Math.round((lat as number) * 1e6) / 1e6).toBe(lat);
    }
  });
});

describe('district assignment with holes and multipolygons', () => {
  const districts: District[] = [
    {
      number: 1,
      name: 'Ring',
      geometry: polygon(rect(0, 0, 10, 10), rect(4, 4, 6, 6)), // hole in the middle
    },
    { number: 2, name: 'Island', geometry: polygon(rect(4, 4, 6, 6)) },
    {
      number: 3,
      name: 'Two parts',
      geometry: { type: 'MultiPolygon', coordinates: [[rect(20, 0, 22, 2)], [rect(30, 0, 32, 2)]] },
    },
  ];
  const boundary = {
    type: 'MultiPolygon' as const,
    coordinates: [[rect(0, 0, 10, 10)], [rect(20, 0, 32, 2)]],
  };
  const locator = new DistrictLocator(boundary, districts);

  it('assigns the island inside the hole to its own district', () => {
    expect(locator.districtOf(5, 5)).toBe(2);
    expect(locator.districtOf(1, 1)).toBe(1);
  });

  it('assigns both parts of a multipolygon district', () => {
    expect(locator.districtOf(21, 1)).toBe(3);
    expect(locator.districtOf(31, 1)).toBe(3);
    expect(locator.districtOf(26, 1)).toBeNull(); // gap between the parts
  });

  it('uses the lowest district number for a point on a shared border', () => {
    expect(locator.districtOf(4, 5)).toBe(1);
  });

  it('rejects invalid boundary data', () => {
    expect(() => parseDistricts({})).toThrow(/features/);
    expect(() => parseBoundary({ features: [] })).toThrow(/boundary/);
    expect(() =>
      parseDistricts({
        features: [
          { type: 'Feature', properties: { BEZNR: 24 }, geometry: polygon(rect(0, 0, 1, 1)) },
        ],
      }),
    ).toThrow(/district number/);
  });
});
