import type { SourceMeta } from './types.js';

export const WFS_BASE_URL = 'https://data.wien.gv.at/daten/geo';
export const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

export const OGD_LICENSE = 'CC BY 4.0 (Stadt Wien - data.wien.gv.at)';
export const OGD_ATTRIBUTION = 'Datenquelle: Stadt Wien – data.wien.gv.at';
export const OSM_LICENSE = 'ODbL 1.0 (OpenStreetMap)';
export const OSM_ATTRIBUTION = '© OpenStreetMap-Mitwirkende';

export type RawSourceDef = Pick<
  SourceMeta,
  'name' | 'source' | 'layer' | 'url' | 'method' | 'query' | 'license' | 'attribution'
>;

function wfsUrl(layer: string): string {
  const params = new URLSearchParams({
    service: 'WFS',
    request: 'GetFeature',
    version: '1.1.0',
    typeName: `ogdwien:${layer}`,
    outputFormat: 'json',
    srsName: 'EPSG:4326',
  });
  return `${WFS_BASE_URL}?${params.toString()}`;
}

function wfsSource(name: string, layer: string): RawSourceDef {
  return {
    name,
    source: 'OGD_WIEN',
    layer,
    url: wfsUrl(layer),
    method: 'GET',
    license: OGD_LICENSE,
    attribution: OGD_ATTRIBUTION,
  };
}

/** One Overpass query for all relevant pitches inside the city of Vienna. */
export const OVERPASS_QUERY = [
  '[out:json][timeout:90];',
  'area["ISO3166-2"="AT-9"]["boundary"="administrative"]->.a;',
  'nwr["leisure"="pitch"]["sport"~"basketball|soccer|table_tennis|chess|volleyball|beachvolleyball"](area.a);',
  'out center tags;',
].join('\n');

export const RAW_SOURCES = {
  playgrounds: wfsSource('ogd-spielplatz', 'SPIELPLATZPUNKTOGD'),
  sportFacilities: wfsSource('ogd-sportstaetten', 'SPORTSTAETTENOGD'),
  districts: wfsSource('ogd-bezirke', 'BEZIRKSGRENZEOGD'),
  boundary: wfsSource('ogd-landesgrenze', 'LANDESGRENZEOGD'),
  osm: {
    name: 'osm-pitches',
    source: 'OSM',
    layer: 'overpass',
    url: OVERPASS_URL,
    method: 'POST',
    query: OVERPASS_QUERY,
    license: OSM_LICENSE,
    attribution: OSM_ATTRIBUTION,
  },
} as const satisfies Record<string, RawSourceDef>;

export type RawSourceKey = keyof typeof RAW_SOURCES;
export const RAW_SOURCE_KEYS = Object.keys(RAW_SOURCES) as RawSourceKey[];
