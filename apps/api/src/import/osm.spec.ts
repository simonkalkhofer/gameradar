import { ORIGIN_OSM, osmExclusion, parseOverpass } from './osm.js';
import { loadFixture } from './test-helpers.js';

const fixture = loadFixture('overpass.sample.json');
const result = parseOverpass(fixture);
const byId = (sourceId: string) => result.venues.find((venue) => venue.sourceId === sourceId);
const reasonOf = (sourceId: string) =>
  result.discarded.find((entry) => entry.sourceId === sourceId)?.reason;

describe('parseOverpass (fixture with real Overpass objects)', () => {
  it('keeps public pitches and discards the others with a reason', () => {
    expect(result.venues).toHaveLength(9);
    expect(result.discarded).toHaveLength(7);
    expect(
      result.venues.every((venue) => venue.origin === ORIGIN_OSM && venue.source === 'OSM'),
    ).toBe(true);
  });

  it('excludes access=private, customers and permit', () => {
    expect(reasonOf('way/105308801')).toBe('not_public');
    expect(reasonOf('node/12282797829')).toBe('not_public');
    expect(reasonOf('way/27211972')).toBe('not_public');
    expect(result.discarded.find((d) => d.sourceId === 'way/27211972')?.detail).toBe(
      'access=permit',
    );
  });

  it('excludes indoor halls (building), abandoned objects and objects without a relevant sport', () => {
    expect(reasonOf('way/29072354')).toBe('indoor');
    expect(reasonOf('node/9321679171')).toBe('unusable');
    expect(reasonOf('node/11331414223')).toBe('no_relevant_sport'); // table_soccer
  });

  it('checks the access restriction before the indoor flag', () => {
    expect(reasonOf('node/12749840242')).toBe('not_public');
  });

  it('maps sports, including several values and beachvolleyball', () => {
    expect(byId('way/933998413')?.sportKeys).toEqual(['basketball', 'football']);
    expect(byId('node/10217342334')?.sportKeys).toEqual(['volleyball']);
    expect(byId('node/11333221638')?.sportKeys).toEqual(['chess']);
    expect(byId('node/631489469')?.sportKeys).toEqual(['table_tennis']);
  });

  it('uses the node position, or the center of ways and relations', () => {
    expect(byId('node/12271149548')).toMatchObject({ lat: 48.2646275, lng: 16.3982967 });
    expect(byId('relation/2742816')).toMatchObject({ lat: 48.1992961, lng: 16.3705756 });
    expect(byId('way/27210453')).toMatchObject({ lat: 48.1602479, lng: 16.3678486 });
  });

  it('takes the name from the source and flags generated names', () => {
    expect(byId('node/12271149548')).toMatchObject({
      name: 'Basketballplatz',
      nameGenerated: false,
    });
    expect(byId('way/27210453')).toMatchObject({ name: '', nameGenerated: true });
  });

  it('takes the address from addr:street and addr:housenumber', () => {
    expect(byId('node/12271149548')?.address).toBe('Kuenburggasse 6');
    expect(byId('way/27210453')?.streetHint).toBe('Heuberggstättenstraße 1');
    expect(byId('node/631489469')?.address).toBeNull();
  });

  it('derives amenities and access notes only from tags that exist', () => {
    expect(byId('way/933998413')?.amenities).toEqual(['Belag: Tartan', 'Beleuchtung', 'Körbe: 6']);
    expect(byId('way/933998413')?.accessNote).toBe(
      'Zugang geduldet; Öffnungszeiten: Mo-Fr 18:00-21:00; Sa-Su,PH 08:00-21:00',
    );
    expect(byId('way/23813303')?.amenities).toEqual(['Belag: Asphalt', 'Eingezäunt']);
    expect(byId('node/631489469')?.amenities).toEqual([]);
    expect(byId('node/631489469')?.accessNote).toBeUndefined();
  });

  it('rejects a response without elements', () => {
    expect(() => parseOverpass({})).toThrow(/elements/);
  });

  it('discards objects without coordinates', () => {
    const parsed = parseOverpass({
      elements: [{ type: 'way', id: 1, tags: { leisure: 'pitch', sport: 'soccer' } }],
    });
    expect(parsed.venues).toHaveLength(0);
    expect(parsed.discarded[0]?.reason).toBe('invalid_coordinates');
  });
});

describe('osmExclusion', () => {
  it('treats clubs and schools by name as not public unless access is explicitly public', () => {
    expect(osmExclusion({ name: 'Volksschule Testgasse', sport: 'soccer' })?.reason).toBe(
      'not_public',
    );
    expect(osmExclusion({ operator: 'Sportverein Muster', sport: 'soccer' })?.reason).toBe(
      'not_public',
    );
    expect(osmExclusion({ name: 'Volksschule Testgasse', access: 'yes' })).toBeNull();
  });

  it('keeps pitches without access tag and with permissive access', () => {
    expect(osmExclusion({ sport: 'soccer' })).toBeNull();
    expect(osmExclusion({ access: 'permissive' })).toBeNull();
  });

  it('excludes residents, members and military areas as well', () => {
    for (const access of ['residents', 'members', 'military', 'no']) {
      expect(osmExclusion({ access })?.reason).toBe('not_public');
    }
  });
});
