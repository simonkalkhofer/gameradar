import { FALLBACK_SPORT_COLOR, FALLBACK_SPORT_ICON_KEY } from '@gameradar/shared';
import type { SportDto, VenueListItemDto } from '@gameradar/shared';
import { isHexColor } from '../../lib/color';

/** Properties of one venue feature on the map (everything the layers need, flat and serializable). */
export type VenueFeatureProperties = {
  id: string;
  name: string;
  type: 'FIXED' | 'EVENT';
  /** Name of the generated marker image (appearance is encoded in the id, see `markerImageId`). */
  iconId: string;
  /** Sport color (fill of the marker). */
  color: string;
  iconKey: string;
  isEvent: boolean;
  /** Number of sports at this venue (>= 1); a badge shows it when it is above 1. */
  sportCount: number;
};

export type VenueFeature = {
  type: 'Feature';
  geometry: { type: 'Point'; coordinates: [number, number] };
  properties: VenueFeatureProperties;
};

export type VenueFeatureCollection = { type: 'FeatureCollection'; features: VenueFeature[] };

const MARKER_PREFIX = 'venue';

/** Image id for a marker: `venue|<iconKey>|<#hex>|<FIXED|EVENT>`. */
export function markerImageId(iconKey: string, color: string, type: 'FIXED' | 'EVENT'): string {
  return [MARKER_PREFIX, iconKey, color, type].join('|');
}

/** Inverse of `markerImageId`; `null` for ids that are not marker images. */
export function parseMarkerImageId(
  id: string,
): { iconKey: string; color: string; type: 'FIXED' | 'EVENT' } | null {
  const [prefix, iconKey, color, type] = id.split('|');
  if (prefix !== MARKER_PREFIX || !iconKey || !color || !isHexColor(color)) return null;
  if (type !== 'FIXED' && type !== 'EVENT') return null;
  return { iconKey, color, type };
}

/** Badge image id for venues with several sports (`badge|3`, capped at 9). */
export function badgeImageId(count: number): string {
  return `badge|${Math.min(9, Math.max(2, Math.floor(count)))}`;
}

/**
 * Sport that represents a venue on the map: the first selected sport the venue offers (when the
 * sport filter is active), otherwise its first known sport. `undefined` when none is known.
 */
export function pickPrimarySport(
  venue: Pick<VenueListItemDto, 'sportIds'>,
  sportsById: ReadonlyMap<string, SportDto>,
  preferredIds: readonly string[] = [],
): SportDto | undefined {
  for (const id of preferredIds) {
    if (venue.sportIds.includes(id)) {
      const sport = sportsById.get(id);
      if (sport) return sport;
    }
  }
  for (const id of venue.sportIds) {
    const sport = sportsById.get(id);
    if (sport) return sport;
  }
  return undefined;
}

/** Venues -> GeoJSON points with the marker properties (colors, icon, event flag, sport count). */
export function venuesToFeatureCollection(
  venues: readonly VenueListItemDto[],
  sports: readonly SportDto[],
  preferredSportIds: readonly string[] = [],
): VenueFeatureCollection {
  const sportsById = new Map(sports.map((sport) => [sport.id, sport]));
  return {
    type: 'FeatureCollection',
    features: venues.map((venue) => {
      const sport = pickPrimarySport(venue, sportsById, preferredSportIds);
      const color = sport && isHexColor(sport.color) ? sport.color : FALLBACK_SPORT_COLOR;
      const iconKey = sport?.iconKey ?? FALLBACK_SPORT_ICON_KEY;
      return {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [venue.lng, venue.lat] },
        properties: {
          id: venue.id,
          name: venue.name,
          type: venue.type,
          iconId: markerImageId(iconKey, color, venue.type),
          color,
          iconKey,
          isEvent: venue.type === 'EVENT',
          sportCount: Math.max(1, venue.sportIds.length),
        },
      };
    }),
  };
}
