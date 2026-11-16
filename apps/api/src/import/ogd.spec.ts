import {
  ORIGIN_PLAYGROUND,
  parseOgdPlaygrounds,
  parseOgdSportFacilities,
  sportsOfFacilityType,
} from './ogd.js';
import { loadFixture } from './test-helpers.js';

describe('parseOgdPlaygrounds (fixture with real OGD objects)', () => {
  const result = parseOgdPlaygrounds(loadFixture('ogd-spielplatz.sample.json'));
  const byId = (id: string) => result.venues.find((venue) => venue.sourceId === id);

  it('keeps playgrounds that name a relevant sport and discards the rest', () => {
    expect(result.venues).toHaveLength(7);
    expect(result.discarded).toEqual([
      {
        origin: ORIGIN_PLAYGROUND,
        sourceId: 'SPIELPLATZPUNKTOGD.3050140',
        reason: 'no_relevant_sport',
      },
    ]);
  });

  it('uses the stable feature id as source id and the OGD source', () => {
    const venue = byId('SPIELPLATZPUNKTOGD.3049587');
    expect(venue).toMatchObject({
      source: 'OGD_WIEN',
      origin: ORIGIN_PLAYGROUND,
      name: 'Ordeltpark',
      nameGenerated: false,
      lat: 48.20118555,
      lng: 16.30702846,
      sourceDistrict: 14,
      address: null,
    });
    expect(venue?.sportKeys).toEqual(['basketball', 'football']);
    expect(venue?.amenities).toEqual(['Ballspielkäfig', 'Fitnessgeräte']);
  });

  it('recognizes typos (Basektball, Vollyball) and expands PA to Parkanlage', () => {
    expect(byId('SPIELPLATZPUNKTOGD.3049829')?.sportKeys).toEqual(['basketball', 'football']);
    expect(byId('SPIELPLATZPUNKTOGD.3049829')?.name).toBe('Parkanlage An den Eisteichen');
    expect(byId('SPIELPLATZPUNKTOGD.3050275')?.sportKeys).toEqual([
      'basketball',
      'football',
      'volleyball',
    ]);
  });

  it('maps chess and table tennis but not table football', () => {
    expect(byId('SPIELPLATZPUNKTOGD.3049534')?.sportKeys).toEqual(['chess']);
    expect(byId('SPIELPLATZPUNKTOGD.3050026')?.sportKeys).toEqual(['table_tennis']);
  });

  it('rejects a response without features', () => {
    expect(() => parseOgdPlaygrounds({})).toThrow(/features/);
  });

  it('discards features without a point geometry', () => {
    const parsed = parseOgdPlaygrounds({
      features: [{ type: 'Feature', id: 'X.1', geometry: null, properties: {} }],
    });
    expect(parsed.discarded[0]).toMatchObject({ sourceId: 'X.1', reason: 'invalid_coordinates' });
  });
});

describe('parseOgdSportFacilities (fixture with real OGD objects)', () => {
  const result = parseOgdSportFacilities(loadFixture('ogd-sportstaetten.sample.json'));
  const byId = (id: string) => result.venues.find((venue) => venue.sourceId === id);
  const reasonOf = (id: string) => result.discarded.find((entry) => entry.sourceId === id)?.reason;

  it('keeps only public outdoor facilities with a relevant sport', () => {
    expect(result.venues.map((venue) => venue.sourceId).sort()).toEqual([
      'SPORTSTAETTENOGD.16354',
      'SPORTSTAETTENOGD.16372',
      'SPORTSTAETTENOGD.16381',
    ]);
  });

  it('excludes club and school facilities, indoor halls and facilities without relevant sport', () => {
    expect(reasonOf('SPORTSTAETTENOGD.11160')).toBe('not_public'); // Vereinssport outdoor
    expect(reasonOf('SPORTSTAETTENOGD.16353')).toBe('indoor'); // Öffentlich indoor
    expect(reasonOf('SPORTSTAETTENOGD.16837')).toBe('indoor'); // Turnsaal
    expect(reasonOf('SPORTSTAETTENOGD.17334')).toBe('no_relevant_sport'); // Familienbad
    expect(reasonOf('SPORTSTAETTENOGD.16836')).toBe('no_relevant_sport');
  });

  it('derives sports from the facility type and keeps the address without district marker', () => {
    const venue = byId('SPORTSTAETTENOGD.16381');
    expect(venue?.sportKeys).toEqual(['basketball', 'football', 'table_tennis']);
    expect(venue?.address).toBe('An den alten Schanzen 80');
    expect(venue?.streetHint).toBe('An den alten Schanzen 80');
    expect(venue?.sourceDistrict).toBe(22);
    expect(venue?.nameGenerated).toBe(true);
    expect(venue?.amenities).toEqual([
      'Mehrzweck-Hartplatz',
      'Mehrzweck-Rasenplatz',
      'Fläche: 1015 m²',
    ]);
  });

  it('maps beach volleyball facilities to volleyball and keeps equipment as amenities', () => {
    const venue = byId('SPORTSTAETTENOGD.16372');
    expect(venue?.sportKeys).toEqual(['basketball', 'football', 'volleyball']);
    expect(venue?.amenities).toContain('Skateranlage');
    expect(venue?.amenities).toContain('Fitnessgeräte');
  });

  it('assumes football only for a multi-purpose lawn pitch', () => {
    expect(byId('SPORTSTAETTENOGD.16354')?.sportKeys).toEqual(['football']);
  });
});

describe('sportsOfFacilityType', () => {
  it('handles typos of the source ("polypsportiver", "polyportive")', () => {
    expect(sportsOfFacilityType(['polypsportiver Hartplatz']).sportKeys).toEqual([
      'basketball',
      'football',
    ]);
    expect(sportsOfFacilityType(['polyportive Hartplätze']).sportKeys).toEqual([
      'basketball',
      'football',
    ]);
  });

  it('does not derive sports from unrelated facilities', () => {
    expect(sportsOfFacilityType(['Tennisanlage (4 Plätze)', 'Golfanlage']).sportKeys).toEqual([]);
  });
});
