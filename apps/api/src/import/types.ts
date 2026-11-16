/** Shared types of the venue import (database independent). */

export type ImportSource = 'OGD_WIEN' | 'OSM';

/** One venue as delivered by a single source, already mapped to the common format. */
export type ImportedVenue = {
  source: ImportSource;
  /** Stable id inside the source, e.g. `SPIELPLATZPUNKTOGD.3049587` or `node/123`. */
  sourceId: string;
  name: string;
  lat: number;
  lng: number;
  address: string | null;
  /** Vienna district 1-23, null when it could not be determined. */
  district: number | null;
  /** Keys from `DEFAULT_SPORTS`. */
  sportKeys: string[];
  amenities: string[];
  accessNote?: string;
};

/** Parser output: a venue plus bookkeeping that is not part of the public format. */
export type ParsedVenue = ImportedVenue & {
  /** Dataset the object came from (`SPIELPLATZPUNKTOGD`, `SPORTSTAETTENOGD`, `OSM`). Duplicates are only merged across origins. */
  origin: string;
  /** True when the name was generated because the source had none. */
  nameGenerated: boolean;
  /** District number stated by the source itself (OGD), used only for plausibility checks. */
  sourceDistrict?: number | null;
  /** Street (and house number) used to build a name when the source gives none. */
  streetHint?: string | null;
};

export type DiscardReason =
  | 'not_public'
  | 'indoor'
  | 'no_relevant_sport'
  | 'invalid_coordinates'
  | 'outside_vienna'
  | 'unusable';

export type Discarded = {
  origin: string;
  sourceId: string;
  reason: DiscardReason;
  detail?: string;
};

export type ParseResult = { venues: ParsedVenue[]; discarded: Discarded[] };

/** A venue after merging duplicates. */
export type NormalizedVenue = ImportedVenue & {
  /** Stable id: key of the preferred source object, e.g. `ogd:SPIELPLATZPUNKTOGD.3049587` or `osm:node/123`. */
  id: string;
  /** All source objects that were merged into this venue (the preferred one first). */
  sourceRefs: { source: ImportSource; sourceId: string }[];
};

export type SourceMeta = {
  name: string;
  source: ImportSource;
  /** Layer name (WFS) or `overpass`. */
  layer: string;
  url: string;
  method: 'GET' | 'POST';
  /** Overpass query text (POST body), if any. */
  query?: string;
  fetchedAt: string;
  bytes: number;
  license: string;
  attribution: string;
};

export type GeoJsonPosition = number[];
export type GeoJsonPolygon = { type: 'Polygon'; coordinates: GeoJsonPosition[][] };
export type GeoJsonMultiPolygon = { type: 'MultiPolygon'; coordinates: GeoJsonPosition[][][] };
export type GeoJsonAreaGeometry = GeoJsonPolygon | GeoJsonMultiPolygon;

export type GeoJsonFeature<G = unknown, P = Record<string, unknown>> = {
  type: 'Feature';
  id?: string | number;
  geometry: G | null;
  properties: P | null;
};
export type GeoJsonFeatureCollection<G = unknown, P = Record<string, unknown>> = {
  type: 'FeatureCollection';
  features: GeoJsonFeature<G, P>[];
};

export type District = { number: number; name: string; geometry: GeoJsonAreaGeometry };
