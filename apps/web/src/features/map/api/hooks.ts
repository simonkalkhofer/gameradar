import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  VENUE_API_PATHS,
  sportsResponseSchema,
  venueDetailDtoSchema,
  venueQueryToParams,
  venuesResponseSchema,
  type SportDto,
  type VenueDetailDto,
  type VenueListItemDto,
  type VenueQuery,
} from '@gameradar/shared';
import { ApiError, apiFetch } from '../../../app/api/client';

/**
 * Data access for sports and venues (TanStack Query over `apiFetch`, answers checked with the
 * shared zod schemas).
 *
 * Development fixture: when `VITE_USE_FIXTURES=true` in a development build, the same hooks are
 * served from `src/dev/fixtures`. When the API exists, switching the fixture off is all that is
 * needed. The check is written inline so production builds drop the dynamic import completely.
 */
async function loadFixtureApi() {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_FIXTURES === 'true') {
    return (await import('../../../dev/fixtures')).fixtureApi;
  }
  return null;
}

/** The part of a zod schema needed here (zod itself is a dependency of the shared package only). */
type Parser<T> = {
  safeParse(
    value: unknown,
  ): { success: true; data: T } | { success: false; error: { message: string; issues: unknown[] } };
};

/** Parses an API answer; a shape violation is a server-side problem, shown like a server error. */
function parseResponse<T>(schema: Parser<T>, payload: unknown): T {
  const result = schema.safeParse(payload);
  if (!result.success) {
    throw new ApiError({
      status: 502,
      code: 'INVALID_RESPONSE',
      message: result.error.message,
      details: result.error.issues,
    });
  }
  return result.data;
}

export async function fetchSports(signal?: AbortSignal): Promise<SportDto[]> {
  const fixtures = await loadFixtureApi();
  if (fixtures) return fixtures.sports().items;
  const payload = await apiFetch<unknown>(VENUE_API_PATHS.sports, { signal });
  return parseResponse(sportsResponseSchema, payload).items;
}

export async function fetchVenues(
  query: VenueQuery,
  signal?: AbortSignal,
): Promise<VenueListItemDto[]> {
  const fixtures = await loadFixtureApi();
  if (fixtures) return fixtures.venues(query).items;
  const payload = await apiFetch<unknown>(VENUE_API_PATHS.venues, {
    query: venueQueryToParams(query),
    signal,
  });
  return parseResponse(venuesResponseSchema, payload).items;
}

export async function fetchVenue(id: string, signal?: AbortSignal): Promise<VenueDetailDto> {
  const fixtures = await loadFixtureApi();
  if (fixtures) {
    const venue = fixtures.venue(id);
    if (!venue) throw new ApiError({ status: 404, code: 'HTTP_404' });
    return venue;
  }
  const payload = await apiFetch<unknown>(VENUE_API_PATHS.venue(id), { signal });
  return parseResponse(venueDetailDtoSchema, payload);
}

export const mapQueryKeys = {
  sports: ['sports'] as const,
  venues: (query: VenueQuery) => ['venues', query] as const,
  venue: (id: string) => ['venue', id] as const,
};

export function useSports() {
  return useQuery({
    queryKey: mapQueryKeys.sports,
    queryFn: ({ signal }) => fetchSports(signal),
    staleTime: 10 * 60_000,
  });
}

export function useVenues(query: VenueQuery, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: mapQueryKeys.venues(query),
    queryFn: ({ signal }) => fetchVenues(query, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useVenue(id: string | undefined) {
  return useQuery({
    queryKey: mapQueryKeys.venue(id ?? ''),
    queryFn: ({ signal }) => fetchVenue(id ?? '', signal),
    enabled: id !== undefined && id !== '',
  });
}
