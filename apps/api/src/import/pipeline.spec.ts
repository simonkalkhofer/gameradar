import { DEFAULT_SPORTS } from '@gameradar/shared';
import { runImportPipeline, type PipelineInput } from './pipeline.js';
import { renderReport } from './report.js';
import { loadFixture, polygon, rect } from './test-helpers.js';
import type { SourceMeta } from './types.js';

const meta = (name: string, source: 'OGD_WIEN' | 'OSM'): SourceMeta => ({
  name,
  source,
  layer: name,
  url: `https://example.test/${name}`,
  method: 'GET',
  fetchedAt: '2026-01-01T00:00:00.000Z',
  bytes: 1234,
  license:
    source === 'OSM' ? 'ODbL 1.0 (OpenStreetMap)' : 'CC BY 4.0 (Stadt Wien - data.wien.gv.at)',
  attribution:
    source === 'OSM' ? '© OpenStreetMap-Mitwirkende' : 'Datenquelle: Stadt Wien – data.wien.gv.at',
});

const metas = [
  meta('ogd-spielplatz', 'OGD_WIEN'),
  meta('ogd-sportstaetten', 'OGD_WIEN'),
  meta('osm-pitches', 'OSM'),
  meta('ogd-bezirke', 'OGD_WIEN'),
  meta('ogd-landesgrenze', 'OGD_WIEN'),
];

/** City = rectangle lng 16.30-16.40 / lat 48.15-48.25, split into district 1 (west) and 2 (east). */
const cityDistricts = {
  features: [
    {
      type: 'Feature',
      properties: { BEZNR: 2, NAMEK: 'Ost' },
      geometry: polygon(rect(16.35, 48.15, 16.4, 48.25)),
    },
    {
      type: 'Feature',
      properties: { BEZNR: 1, NAMEK: 'West' },
      geometry: polygon(rect(16.3, 48.15, 16.35, 48.25)),
    },
  ],
};
const cityBoundary = {
  features: [
    { type: 'Feature', properties: {}, geometry: polygon(rect(16.3, 48.15, 16.4, 48.25)) },
  ],
};

const point = (id: string, lng: number, lat: number, props: Record<string, unknown>) => ({
  type: 'Feature',
  id,
  geometry: { type: 'Point', coordinates: [lng, lat] },
  properties: props,
});

function syntheticInput(): PipelineInput {
  return {
    playgrounds: {
      features: [
        point('SPIELPLATZPUNKTOGD.1', 16.32, 48.2, {
          ANL_NAME: 'Testpark',
          BEZIRK: 1,
          SPIELPLATZ_DETAIL: 'Basketball, Klettern',
          TYP_DETAIL: 'Ballspielkäfig',
        }),
        point('SPIELPLATZPUNKTOGD.2', 16.9, 48.2, {
          ANL_NAME: 'Weit weg',
          BEZIRK: 1,
          SPIELPLATZ_DETAIL: 'Fußball',
          TYP_DETAIL: 'Ballspielplatz',
        }),
        point('SPIELPLATZPUNKTOGD.3', 16.38, 48.2, {
          ANL_NAME: 'Falscher Bezirk',
          BEZIRK: 1,
          SPIELPLATZ_DETAIL: 'Tischtennis',
          TYP_DETAIL: 'Spielplatz',
        }),
      ],
    },
    sportFacilities: { features: [] },
    osm: {
      elements: [
        // same place as SPIELPLATZPUNKTOGD.1 (about 11 m) and same sport -> merged
        {
          type: 'node',
          id: 7,
          lat: 48.2001,
          lon: 16.32,
          tags: { leisure: 'pitch', sport: 'basketball', lit: 'yes' },
        },
        // unnamed table tennis table in district 2, no OGD object nearby
        {
          type: 'node',
          id: 8,
          lat: 48.21,
          lon: 16.37,
          tags: { leisure: 'pitch', sport: 'table_tennis', 'addr:street': 'Testgasse' },
        },
        // private pitch is discarded
        {
          type: 'node',
          id: 9,
          lat: 48.22,
          lon: 16.37,
          tags: { leisure: 'pitch', sport: 'soccer', access: 'private' },
        },
      ],
    },
    districts: cityDistricts,
    boundary: cityBoundary,
    metas,
  };
}

const options = { generatedAt: '2026-01-01T12:00:00.000Z' };

describe('runImportPipeline (synthetic inputs)', () => {
  const result = runImportPipeline(syntheticInput(), options);

  it('assigns districts by point in polygon, not by the source attribute', () => {
    const wrong = result.file.venues.find((venue) => venue.id === 'ogd:SPIELPLATZPUNKTOGD.3');
    expect(wrong?.district).toBe(2);
    expect(result.stats.anomalies.map((a) => a.kind)).toEqual(['district_mismatch']);
  });

  it('discards points outside the city boundary', () => {
    expect(result.file.venues.some((venue) => venue.id === 'ogd:SPIELPLATZPUNKTOGD.2')).toBe(false);
    expect(result.stats.discarded).toContainEqual({
      origin: 'SPIELPLATZPUNKTOGD',
      sourceId: 'SPIELPLATZPUNKTOGD.2',
      reason: 'outside_vienna',
    });
  });

  it('records discarded non-public objects with their reason', () => {
    expect(result.stats.discarded).toContainEqual({
      origin: 'OSM',
      sourceId: 'node/9',
      reason: 'not_public',
      detail: 'access=private',
    });
  });

  it('merges the OSM object into the OGD venue and keeps both ids', () => {
    const merged = result.file.venues.find((venue) => venue.id === 'ogd:SPIELPLATZPUNKTOGD.1');
    expect(merged?.sourceRefs).toEqual([
      { source: 'OGD_WIEN', sourceId: 'SPIELPLATZPUNKTOGD.1' },
      { source: 'OSM', sourceId: 'node/7' },
    ]);
    expect(merged?.amenities).toEqual(['Ballspielkäfig', 'Beleuchtung']);
    expect(result.stats.merged).toHaveLength(1);
  });

  it('generates a descriptive name for unnamed objects', () => {
    const table = result.file.venues.find((venue) => venue.id === 'osm:node/8');
    expect(table?.name).toBe('Tischtennisplatz Testgasse');
    expect(table?.district).toBe(2);
  });

  it('sorts venues by district, name and id and writes a header', () => {
    expect(result.file.venues.map((venue) => venue.id)).toEqual([
      'ogd:SPIELPLATZPUNKTOGD.1',
      'ogd:SPIELPLATZPUNKTOGD.3',
      'osm:node/8',
    ]);
    expect(result.file).toMatchObject({
      generatedAt: options.generatedAt,
      count: 3,
      duplicateDistanceMeters: 30,
    });
    expect(result.file.licenses.map((l) => l.attribution)).toEqual([
      'Datenquelle: Stadt Wien – data.wien.gv.at',
      '© OpenStreetMap-Mitwirkende',
    ]);
  });

  it('produces identical output on a second run (deterministic)', () => {
    const again = runImportPipeline(syntheticInput(), options);
    expect(JSON.stringify(again.file)).toBe(JSON.stringify(result.file));
    expect(renderReport(again)).toBe(renderReport(result));
  });

  it('uses the configured duplicate distance', () => {
    const strict = runImportPipeline(syntheticInput(), { ...options, maxDistanceM: 5 });
    expect(strict.file.count).toBe(4);
    expect(strict.file.duplicateDistanceMeters).toBe(5);
  });

  it('exports district polygons with the district number as property', () => {
    expect(
      result.districtsGeoJson.features.map((feature) => feature.properties?.['district']),
    ).toEqual([1, 2]);
  });
});

describe('runImportPipeline (fixtures of the real responses)', () => {
  const input: PipelineInput = {
    playgrounds: loadFixture('ogd-spielplatz.sample.json'),
    sportFacilities: loadFixture('ogd-sportstaetten.sample.json'),
    osm: loadFixture('overpass.sample.json'),
    districts: loadFixture('ogd-bezirke.sample.json'),
    boundary: loadFixture('ogd-landesgrenze.sample.json'),
    metas,
  };
  const result = runImportPipeline(input, options);
  const sportKeys = DEFAULT_SPORTS.map((sport) => sport.key);

  it('has unique ids and only known sport keys', () => {
    const ids = result.file.venues.map((venue) => venue.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const venue of result.file.venues) {
      expect(venue.sportKeys.length).toBeGreaterThan(0);
      for (const key of venue.sportKeys) expect(sportKeys).toContain(key);
    }
  });

  it('is identical when run twice and renders the same report', () => {
    const again = runImportPipeline(input, options);
    expect(JSON.stringify(again)).toBe(JSON.stringify(result));
    expect(renderReport(again)).toBe(renderReport(result));
  });

  it('produces a report with counts per sport and district', () => {
    const report = renderReport(result);
    expect(report).toContain('## Anzahl je Sportart');
    expect(report).toContain('## Anzahl je Bezirk');
    expect(report).toContain('## Verworfene Objekte nach Grund');
    expect(report).toContain('## Zusammengeführte Dubletten');
  });
});
