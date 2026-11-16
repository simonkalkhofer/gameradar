/**
 * Venue/sport API contract, paths relative to the API base (`/api/v1`).
 *
 * | Endpoint                 | Parameters                                              | Response                                                 |
 * |--------------------------|---------------------------------------------------------|----------------------------------------------------------|
 * | `GET /api/v1/sports`     | none                                                    | `{ items: SportDto[] }`                                  |
 * | `GET /api/v1/venues`     | `VenueQuery` as query string (see `venueQueryToParams`) | `{ items: VenueListItemDto[] }` (all matches, no paging) |
 * | `GET /api/v1/venues/:id` | `id` (UUID)                                             | `VenueDetailDto` (404 if unknown)                        |
 *
 * Guest view (E8): no persons, playtimes or waiting lists in any of these responses.
 */
export const VENUE_API_PATHS = Object.freeze({
  sports: '/sports',
  venues: '/venues',
  venue: (id: string) => `/venues/${encodeURIComponent(id)}`,
});
