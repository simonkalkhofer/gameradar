import { describe, expect, it } from 'vitest';
import { DEFAULT_SPORTS, VIENNA_BOUNDS } from '@gameradar/shared';
import { fixtureApi, haversineMeters } from './index';

describe('development fixture', () => {
  const all = fixtureApi.venues({}).items;

  it('contains the six default sports with fixed ids', () => {
    const sports = fixtureApi.sports().items;
    expect(sports.map((sport) => sport.key)).toEqual(DEFAULT_SPORTS.map((sport) => sport.key));
    expect(new Set(sports.map((sport) => sport.id)).size).toBe(6);
  });

  it('has about 40 clearly marked test venues inside Vienna, spread over many districts', () => {
    expect(all).toHaveLength(40);
    for (const venue of all) {
      expect(venue.name).toMatch(/^Testplatz /);
      expect(venue.lat).toBeGreaterThanOrEqual(VIENNA_BOUNDS.latMin);
      expect(venue.lat).toBeLessThanOrEqual(VIENNA_BOUNDS.latMax);
      expect(venue.lng).toBeGreaterThanOrEqual(VIENNA_BOUNDS.lngMin);
      expect(venue.lng).toBeLessThanOrEqual(VIENNA_BOUNDS.lngMax);
      expect(venue.address === null || venue.address.includes('Testdaten')).toBe(true);
    }
    expect(new Set(all.map((venue) => venue.district)).size).toBeGreaterThanOrEqual(10);
    expect(all.some((venue) => venue.sportIds.length > 1)).toBe(true);
  });

  it('has three events in the future', () => {
    const events = all.filter((venue) => venue.type === 'EVENT');
    expect(events).toHaveLength(3);
    for (const venue of events) expect(Date.parse(venue.event!.start)).toBeGreaterThan(Date.now());
  });

  it('applies the venue filters like the API would', () => {
    const basketball = fixtureApi.sports().items.find((sport) => sport.key === 'basketball')!;
    expect(
      fixtureApi
        .venues({ sportIds: [basketball.id] })
        .items.every((venue) => venue.sportIds.includes(basketball.id)),
    ).toBe(true);
    expect(fixtureApi.venues({ district: 10 }).items.every((venue) => venue.district === 10)).toBe(
      true,
    );
    expect(fixtureApi.venues({ types: ['EVENT'] }).items).toHaveLength(3);
    expect(fixtureApi.venues({ q: 'testplatz favoriten' }).items.length).toBeGreaterThan(0);
    expect(fixtureApi.venues({ q: 'gibt-es-nicht' }).items).toEqual([]);
  });

  it('measures distance with haversine and filters by radius', () => {
    const near = { lat: 48.2082, lng: 16.3738 };
    const within = fixtureApi.venues({ near, radiusMeters: 2000 }).items;
    expect(within.length).toBeGreaterThan(0);
    expect(within.length).toBeLessThan(all.length);
    for (const venue of within) {
      expect(venue.distanceMeters).toBeLessThanOrEqual(2000);
      expect(venue.distanceMeters).toBe(Math.round(haversineMeters(near, venue)));
    }
    // 0.01 degrees of latitude are about 1112 m
    expect(haversineMeters({ lat: 48, lng: 16 }, { lat: 48.01, lng: 16 })).toBeCloseTo(1112, -1);
    // without `near` no distance is delivered
    expect(all.every((venue) => venue.distanceMeters === undefined)).toBe(true);
  });

  it('limits events to the period but keeps fixed venues', () => {
    const farFuture = fixtureApi.venues({
      from: '2040-01-01T00:00:00.000Z',
      to: '2040-01-02T00:00:00.000Z',
    }).items;
    expect(farFuture.every((venue) => venue.type === 'FIXED')).toBe(true);
    expect(farFuture).toHaveLength(37);
  });

  it('returns details for known ids and null for unknown ones', () => {
    const first = all[0]!;
    expect(fixtureApi.venue(first.id)).toMatchObject({ id: first.id, source: expect.any(String) });
    expect(fixtureApi.venue('00000000-0000-4000-8000-000000000000')).toBeNull();
  });
});
