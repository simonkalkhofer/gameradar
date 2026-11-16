import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../app/api/client';
import { fetchSports, fetchVenue, fetchVenues } from './hooks';

const VENUE = {
  id: 'f0a1e000-0000-4000-8000-000000000001',
  type: 'FIXED',
  name: 'Testplatz Favoriten 1',
  lat: 48.16,
  lng: 16.37,
  address: null,
  district: 10,
  sportIds: [],
};

function respond(body: unknown, status = 200) {
  return vi.fn((input: string | URL | Request) => {
    void input; // typed so tests can read the requested URL from mock.calls
    return Promise.resolve(new Response(JSON.stringify(body), { status }));
  });
}

beforeEach(() => {
  vi.stubEnv('VITE_USE_FIXTURES', 'false');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('map data access (fixtures off)', () => {
  it('calls the contract paths with the wire format of the query', async () => {
    const fetchMock = respond({ items: [VENUE] });
    vi.stubGlobal('fetch', fetchMock);
    const items = await fetchVenues({
      sportIds: ['5b0a7000-0000-4000-8000-000000000001'],
      district: 10,
      near: { lat: 48.2082, lng: 16.3738 },
      radiusMeters: 1000,
      q: 'Platz',
    });
    expect(items).toHaveLength(1);
    const url = new URL(String(fetchMock.mock.calls[0]![0]), 'http://localhost');
    expect(url.pathname).toBe('/api/v1/venues');
    expect(url.searchParams.get('sportIds')).toBe('5b0a7000-0000-4000-8000-000000000001');
    expect(url.searchParams.get('district')).toBe('10');
    expect(url.searchParams.get('near')).toBe('48.2082,16.3738');
    expect(url.searchParams.get('radiusMeters')).toBe('1000');
    expect(url.searchParams.get('q')).toBe('Platz');
  });

  it('requests sports and one venue by id', async () => {
    const fetchMock = respond({ items: [] });
    vi.stubGlobal('fetch', fetchMock);
    await fetchSports();
    expect(String(fetchMock.mock.calls[0]![0])).toBe('/api/v1/sports');

    const venueFetch = respond({ ...VENUE, amenities: [], source: 'OSM' });
    vi.stubGlobal('fetch', venueFetch);
    const venue = await fetchVenue(VENUE.id);
    expect(venue.source).toBe('OSM');
    expect(String(venueFetch.mock.calls[0]![0])).toBe(`/api/v1/venues/${VENUE.id}`);
  });

  it('rejects answers that violate the contract with an ApiError', async () => {
    vi.stubGlobal('fetch', respond({ items: [{ id: 'nope' }] }));
    await expect(fetchVenues({})).rejects.toMatchObject({
      name: 'ApiError',
      code: 'INVALID_RESPONSE',
    });
    vi.stubGlobal('fetch', respond({ message: 'x' }, 404));
    await expect(fetchVenue(VENUE.id)).rejects.toBeInstanceOf(ApiError);
  });
});

describe('map data access (fixtures on)', () => {
  it('serves the same shapes from the development fixture without any request', async () => {
    vi.stubEnv('VITE_USE_FIXTURES', 'true');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchSports()).toHaveLength(6);
    expect(await fetchVenues({})).toHaveLength(40);
    await expect(fetchVenue('00000000-0000-4000-8000-000000000000')).rejects.toMatchObject({
      status: 404,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
