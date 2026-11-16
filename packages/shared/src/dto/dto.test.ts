import { describe, expect, it } from 'vitest';
import {
  VENUE_API_PATHS,
  formatDistance,
  parseVenueQueryParams,
  sportDtoSchema,
  sportsResponseSchema,
  venueDetailDtoSchema,
  venueListItemDtoSchema,
  venueQuerySchema,
  venueQueryToParams,
  venuesResponseSchema,
  type VenueQuery,
} from '../index.js';

const SPORT_ID = '3f2b8c1e-5a4d-4e6f-8a9b-0c1d2e3f4a5b';
const VENUE_ID = '7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d';
const EVENT_ID = '9b8a7c6d-5e4f-4b3a-9c2d-1e0f9a8b7c6d';

const sport = {
  id: SPORT_ID,
  key: 'basketball',
  name: 'Basketball',
  iconKey: 'CircleDot',
  color: '#EA580C',
  scaleType: 'LEVEL',
  mode: 'TEAM',
  active: true,
};

const fixedVenue = {
  id: VENUE_ID,
  type: 'FIXED',
  name: 'Testplatz Favoriten 1',
  lat: 48.16,
  lng: 16.37,
  address: null,
  district: 10,
  sportIds: [SPORT_ID],
};

const eventVenue = {
  ...fixedVenue,
  type: 'EVENT',
  event: {
    id: EVENT_ID,
    title: 'Testturnier',
    start: '2030-05-01T16:00:00.000Z',
    end: null,
  },
};

describe('SportDto', () => {
  it('accepts a valid sport and rejects a bad id or color', () => {
    expect(sportDtoSchema.safeParse(sport).success).toBe(true);
    expect(sportDtoSchema.safeParse({ ...sport, id: 'x' }).success).toBe(false);
    expect(sportDtoSchema.safeParse({ ...sport, color: 'orange' }).success).toBe(false);
    expect(sportDtoSchema.safeParse({ ...sport, scaleType: 'XP' }).success).toBe(false);
  });

  it('validates the list response', () => {
    expect(sportsResponseSchema.safeParse({ items: [sport] }).success).toBe(true);
    expect(sportsResponseSchema.safeParse({ items: [{ ...sport, active: 'yes' }] }).success).toBe(
      false,
    );
  });
});

describe('VenueListItemDto', () => {
  it('accepts fixed venues, with and without distance', () => {
    expect(venueListItemDtoSchema.safeParse(fixedVenue).success).toBe(true);
    expect(venueListItemDtoSchema.safeParse({ ...fixedVenue, distanceMeters: 320 }).success).toBe(
      true,
    );
    expect(venueListItemDtoSchema.safeParse({ ...fixedVenue, distanceMeters: -1 }).success).toBe(
      false,
    );
  });

  it('accepts null address and district but rejects districts outside 1-23', () => {
    expect(venueListItemDtoSchema.safeParse({ ...fixedVenue, district: null }).success).toBe(true);
    expect(venueListItemDtoSchema.safeParse({ ...fixedVenue, district: 24 }).success).toBe(false);
    expect(venueListItemDtoSchema.safeParse({ ...fixedVenue, district: 0 }).success).toBe(false);
  });

  it('requires event data exactly for EVENT venues', () => {
    expect(venueListItemDtoSchema.safeParse(eventVenue).success).toBe(true);
    expect(venueListItemDtoSchema.safeParse({ ...fixedVenue, type: 'EVENT' }).success).toBe(false);
    expect(
      venueListItemDtoSchema.safeParse({ ...fixedVenue, event: eventVenue.event }).success,
    ).toBe(false);
  });

  it('rejects event times that are not ISO date-times', () => {
    const bad = { ...eventVenue, event: { ...eventVenue.event, start: 'morgen' } };
    expect(venueListItemDtoSchema.safeParse(bad).success).toBe(false);
  });

  it('strips unknown fields such as persons (guest view)', () => {
    const parsed = venueListItemDtoSchema.parse({ ...fixedVenue, players: ['x'], waitlist: [1] });
    expect(parsed).not.toHaveProperty('players');
    expect(parsed).not.toHaveProperty('waitlist');
  });

  it('validates the list response', () => {
    expect(venuesResponseSchema.safeParse({ items: [fixedVenue, eventVenue] }).success).toBe(true);
    expect(venuesResponseSchema.safeParse({ items: [{ name: 'x' }] }).success).toBe(false);
  });
});

describe('VenueDetailDto', () => {
  const detail = { ...fixedVenue, amenities: ['Beleuchtung'], source: 'OSM' };

  it('accepts the public detail with optional isFavorite', () => {
    expect(venueDetailDtoSchema.safeParse(detail).success).toBe(true);
    expect(venueDetailDtoSchema.safeParse({ ...detail, isFavorite: true }).success).toBe(true);
  });

  it('rejects unknown sources and missing amenities', () => {
    expect(venueDetailDtoSchema.safeParse({ ...detail, source: 'WEB' }).success).toBe(false);
    expect(venueDetailDtoSchema.safeParse({ ...fixedVenue, source: 'OSM' }).success).toBe(false);
  });

  it('keeps the event consistency rule', () => {
    expect(
      venueDetailDtoSchema.safeParse({ ...detail, type: 'EVENT', source: 'USER_EVENT' }).success,
    ).toBe(false);
  });
});

describe('venueQuerySchema', () => {
  it('accepts an empty query and a full query', () => {
    expect(venueQuerySchema.safeParse({}).success).toBe(true);
    const full: VenueQuery = {
      sportIds: [SPORT_ID],
      district: 10,
      near: { lat: 48.2, lng: 16.37 },
      radiusMeters: 1000,
      q: 'Platz',
      from: '2030-05-01T00:00:00.000Z',
      to: '2030-05-02T00:00:00.000Z',
      types: ['FIXED', 'EVENT'],
    };
    expect(venueQuerySchema.safeParse(full).success).toBe(true);
  });

  it('allows a radius only together with near and within 100-20000 m', () => {
    expect(venueQuerySchema.safeParse({ radiusMeters: 500 }).success).toBe(false);
    const near = { lat: 48.2, lng: 16.37 };
    expect(venueQuerySchema.safeParse({ near, radiusMeters: 99 }).success).toBe(false);
    expect(venueQuerySchema.safeParse({ near, radiusMeters: 20001 }).success).toBe(false);
    expect(venueQuerySchema.safeParse({ near, radiusMeters: 100 }).success).toBe(true);
    expect(venueQuerySchema.safeParse({ near, radiusMeters: 20000 }).success).toBe(true);
  });

  it('trims the search text and requires 2-80 characters', () => {
    expect(venueQuerySchema.parse({ q: '  Platz  ' }).q).toBe('Platz');
    expect(venueQuerySchema.safeParse({ q: ' a ' }).success).toBe(false);
    expect(venueQuerySchema.safeParse({ q: 'x'.repeat(81) }).success).toBe(false);
    expect(venueQuerySchema.safeParse({ q: 'x'.repeat(80) }).success).toBe(true);
  });

  it('requires `to` to be after `from`', () => {
    const from = '2030-05-01T10:00:00.000Z';
    expect(venueQuerySchema.safeParse({ from, to: from }).success).toBe(false);
    expect(venueQuerySchema.safeParse({ from, to: '2030-05-01T09:00:00.000Z' }).success).toBe(
      false,
    );
    expect(venueQuerySchema.safeParse({ from, to: '2030-05-01T11:00:00.000Z' }).success).toBe(true);
    expect(venueQuerySchema.safeParse({ from }).success).toBe(true);
  });

  it('rejects invalid districts, sport ids and types', () => {
    expect(venueQuerySchema.safeParse({ district: 24 }).success).toBe(false);
    expect(venueQuerySchema.safeParse({ sportIds: ['nope'] }).success).toBe(false);
    expect(venueQuerySchema.safeParse({ types: ['OTHER'] }).success).toBe(false);
  });
});

describe('venue query wire format', () => {
  it('round-trips through params', () => {
    const query: VenueQuery = {
      sportIds: [SPORT_ID, VENUE_ID],
      district: 3,
      near: { lat: 48.2082, lng: 16.3738 },
      radiusMeters: 2000,
      q: 'Platz',
      from: '2030-05-01T00:00:00.000Z',
      to: '2030-05-02T00:00:00.000Z',
      types: ['EVENT'],
    };
    const params = venueQueryToParams(query);
    expect(params).toMatchObject({
      sportIds: `${SPORT_ID},${VENUE_ID}`,
      district: '3',
      near: '48.2082,16.3738',
      radiusMeters: '2000',
      types: 'EVENT',
    });
    const parsed = parseVenueQueryParams(params);
    expect(parsed.success).toBe(true);
    expect(parsed.data).toEqual(query);
  });

  it('omits absent filters and rejects malformed parameters', () => {
    expect(venueQueryToParams({})).toEqual({});
    expect(parseVenueQueryParams({ near: '48.2' }).success).toBe(false);
    expect(parseVenueQueryParams({ district: 'zehn' }).success).toBe(false);
    expect(parseVenueQueryParams({ radiusMeters: '500' }).success).toBe(false);
    expect(parseVenueQueryParams({}).success).toBe(true);
  });
});

describe('VENUE_API_PATHS', () => {
  it('lists the three endpoints relative to /api/v1', () => {
    expect(VENUE_API_PATHS.sports).toBe('/sports');
    expect(VENUE_API_PATHS.venues).toBe('/venues');
    expect(VENUE_API_PATHS.venue(VENUE_ID)).toBe(`/venues/${VENUE_ID}`);
  });
});

describe('formatDistance', () => {
  it.each([
    [0, 'unter 100 m'],
    [49, 'unter 100 m'],
    [50, '100 m'],
    [149, '100 m'],
    [300, '300 m'],
    [950, '1 km'],
    [1049, '1 km'],
    [1250, '1,3 km'],
    [1149, '1,1 km'],
    [12345, '12,3 km'],
  ])('%d m -> %s', (meters, expected) => {
    expect(formatDistance(meters)).toBe(expected);
  });

  it('returns an en dash for invalid input', () => {
    expect(formatDistance(-5)).toBe('–');
    expect(formatDistance(Number.NaN)).toBe('–');
    expect(formatDistance(Number.POSITIVE_INFINITY)).toBe('–');
  });
});
