import {
  sportsResponseSchema,
  venueDetailDtoSchema,
  venueQuerySchema,
  venuesResponseSchema,
  type SportsResponse,
  type VenueDetailDto,
  type VenueQuery,
  type VenuesResponse,
} from '@gameradar/shared';
import { FIXTURE_SPORTS, FIXTURE_VENUES, toDetail, toListItem } from './data';

const EARTH_RADIUS_M = 6_371_000;

/** Great-circle distance in meters. */
export function haversineMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

function filterVenues(rawQuery: VenueQuery): VenuesResponse {
  const query = venueQuerySchema.parse(rawQuery);
  const needle = query.q?.toLocaleLowerCase('de-AT');
  const from = query.from ? Date.parse(query.from) : null;
  const to = query.to ? Date.parse(query.to) : null;

  const items = FIXTURE_VENUES.flatMap((venue) => {
    if (query.types?.length && !query.types.includes(venue.type)) return [];
    if (query.sportIds?.length && !venue.sportIds.some((id) => query.sportIds!.includes(id))) {
      return [];
    }
    if (query.district !== undefined && venue.district !== query.district) return [];
    if (needle) {
      const haystack = `${venue.name} ${venue.address ?? ''}`.toLocaleLowerCase('de-AT');
      if (!haystack.includes(needle)) return [];
    }
    // The period only applies to events; fixed venues stay visible (see venueQuerySchema).
    if (venue.type === 'EVENT' && venue.event && (from !== null || to !== null)) {
      const start = Date.parse(venue.event.start);
      const end = venue.event.end ? Date.parse(venue.event.end) : start;
      if (to !== null && start >= to) return [];
      if (from !== null && end < from) return [];
    }
    const item = toListItem(venue);
    if (query.near) {
      const distance = haversineMeters(query.near, venue);
      if (query.radiusMeters !== undefined && distance > query.radiusMeters) return [];
      return [{ ...item, distanceMeters: Math.round(distance) }];
    }
    return [item];
  });
  return venuesResponseSchema.parse({ items });
}

/** Same contract as the API: every answer is parsed with the shared schemas. */
export const fixtureApi = {
  sports(): SportsResponse {
    return sportsResponseSchema.parse({ items: FIXTURE_SPORTS });
  },
  venues(query: VenueQuery): VenuesResponse {
    return filterVenues(query);
  },
  /** `null` = unknown id (the caller turns that into a 404). */
  venue(id: string): VenueDetailDto | null {
    const venue = FIXTURE_VENUES.find((candidate) => candidate.id === id);
    return venue ? venueDetailDtoSchema.parse(toDetail(venue)) : null;
  },
};
