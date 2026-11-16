import { DEFAULT_DUPLICATE_DISTANCE_M, mergeDuplicates } from './dedupe.js';
import { haversineMeters } from './geo.js';
import { makeVenue } from './test-helpers.js';

// 0.0001 degrees of latitude are about 11.1 m.
const LAT = 48.2;
const LNG = 16.37;
const lat = (meters: number): number => LAT + meters / 111_195;

const ogd = (overrides: Partial<Parameters<typeof makeVenue>[0]> = {}) =>
  makeVenue({ sourceId: 'SPIELPLATZPUNKTOGD.1', lat: LAT, lng: LNG, ...overrides });
const osm = (overrides: Partial<Parameters<typeof makeVenue>[0]> = {}) =>
  makeVenue({
    source: 'OSM',
    origin: 'OSM',
    sourceId: 'way/10',
    name: '',
    nameGenerated: true,
    lat: LAT,
    lng: LNG,
    ...overrides,
  });

describe('mergeDuplicates', () => {
  it('has a default distance of 30 m', () => {
    expect(DEFAULT_DUPLICATE_DISTANCE_M).toBe(30);
  });

  it('merges objects with a common sport that are closer than the threshold into one venue', () => {
    const { venues, merged } = mergeDuplicates([ogd(), osm({ lat: lat(15) })]);
    expect(venues).toHaveLength(1);
    expect(merged).toHaveLength(1);
    expect(venues[0]?.sourceRefs).toEqual([
      { source: 'OGD_WIEN', sourceId: 'SPIELPLATZPUNKTOGD.1' },
      { source: 'OSM', sourceId: 'way/10' },
    ]);
  });

  it('keeps two venues when the sports differ, even if they are very close', () => {
    const { venues } = mergeDuplicates([
      ogd({ sportKeys: ['basketball'] }),
      osm({ lat: lat(3), sportKeys: ['table_tennis'] }),
    ]);
    expect(venues).toHaveLength(2);
  });

  it('keeps two venues when the distance exceeds the threshold', () => {
    const a = ogd();
    const b = osm({ lat: lat(45) });
    expect(haversineMeters(a.lat, a.lng, b.lat, b.lng)).toBeGreaterThan(30);
    expect(mergeDuplicates([a, b]).venues).toHaveLength(2);
  });

  it('respects a configurable distance', () => {
    const input = [ogd(), osm({ lat: lat(45) })];
    expect(mergeDuplicates(input, 50).venues).toHaveLength(1);
    expect(mergeDuplicates(input, 10).venues).toHaveLength(2);
  });

  it('prefers OGD data for position, name and id and unites sports, amenities and ids', () => {
    const { venues } = mergeDuplicates([
      osm({
        lat: lat(10),
        sportKeys: ['basketball', 'football'],
        amenities: ['Beleuchtung', 'Belag: Asphalt'],
        address: 'Teststraße 1',
      }),
      ogd({ name: 'Ordeltpark', amenities: ['Ballspielkäfig'], sportKeys: ['basketball'] }),
    ]);
    const [venue] = venues;
    expect(venue).toMatchObject({
      id: 'ogd:SPIELPLATZPUNKTOGD.1',
      source: 'OGD_WIEN',
      name: 'Ordeltpark',
      lat: LAT,
      lng: LNG,
      address: 'Teststraße 1',
      sportKeys: ['basketball', 'football'],
      amenities: ['Ballspielkäfig', 'Belag: Asphalt', 'Beleuchtung'],
    });
  });

  it('takes a real name from another member when the preferred object has none', () => {
    const { venues } = mergeDuplicates([
      ogd({ name: '', nameGenerated: true }),
      osm({ lat: lat(5), name: 'Käfig am Platz', nameGenerated: false }),
    ]);
    expect(venues[0]?.name).toBe('Käfig am Platz');
  });

  it('generates a name only when no member has one', () => {
    const { venues, generatedNameIds } = mergeDuplicates([
      osm({ sportKeys: ['basketball'], district: 10 }),
    ]);
    expect(venues[0]?.name).toBe('Basketballplatz, 10. Bezirk');
    expect(generatedNameIds.has(venues[0]?.id ?? '')).toBe(true);
  });

  it('never merges objects of the same dataset', () => {
    const { venues } = mergeDuplicates([
      osm({ sourceId: 'way/1' }),
      osm({ sourceId: 'way/2', lat: lat(5) }),
    ]);
    expect(venues).toHaveLength(2);
  });

  it('is deterministic: the order of the input does not change the result', () => {
    const input = [
      osm({ sourceId: 'way/3', lat: lat(12) }),
      ogd({ sourceId: 'SPIELPLATZPUNKTOGD.2', lat: lat(500) }),
      ogd(),
      osm({ sourceId: 'way/2', lat: lat(500), lng: LNG + 0.00001 }),
      osm({ sourceId: 'way/4', lat: lat(2000), sportKeys: ['chess'] }),
    ];
    const forward = mergeDuplicates(input).venues;
    const backward = mergeDuplicates([...input].reverse()).venues;
    expect(JSON.stringify(backward.map((v) => v.id).sort())).toBe(
      JSON.stringify(forward.map((v) => v.id).sort()),
    );
    expect(JSON.stringify(sortById(backward))).toBe(JSON.stringify(sortById(forward)));
    expect(forward).toHaveLength(3);
  });
});

function sortById<T extends { id: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.id < b.id ? -1 : 1));
}
