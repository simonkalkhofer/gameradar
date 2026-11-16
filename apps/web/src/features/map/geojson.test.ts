import { describe, expect, it } from 'vitest';
import { FALLBACK_SPORT_COLOR, FALLBACK_SPORT_ICON_KEY } from '@gameradar/shared';
import type { SportDto, VenueListItemDto } from '@gameradar/shared';
import {
  badgeImageId,
  markerImageId,
  parseMarkerImageId,
  pickPrimarySport,
  venuesToFeatureCollection,
} from './geojson';

const SPORTS: SportDto[] = [
  {
    id: '5b0a7000-0000-4000-8000-000000000001',
    key: 'basketball',
    name: 'Basketball',
    iconKey: 'CircleDot',
    color: '#EA580C',
    scaleType: 'LEVEL',
    mode: 'TEAM',
    active: true,
  },
  {
    id: '5b0a7000-0000-4000-8000-000000000006',
    key: 'chess',
    name: 'Schach',
    iconKey: 'ChessKnight',
    color: '#0D9488',
    scaleType: 'ELO',
    mode: 'SOLO',
    active: true,
  },
];
const [BASKETBALL, CHESS] = SPORTS as [SportDto, SportDto];

function venue(overrides: Partial<VenueListItemDto>): VenueListItemDto {
  return {
    id: 'f0a1e000-0000-4000-8000-000000000001',
    type: 'FIXED',
    name: 'Testplatz Favoriten 1',
    lat: 48.16,
    lng: 16.37,
    address: null,
    district: 10,
    sportIds: [BASKETBALL.id],
    ...overrides,
  };
}

describe('venuesToFeatureCollection', () => {
  it('creates one point per venue with [lng, lat] and the marker properties', () => {
    const collection = venuesToFeatureCollection([venue({})], SPORTS);
    expect(collection.type).toBe('FeatureCollection');
    expect(collection.features).toHaveLength(1);
    const feature = collection.features[0]!;
    expect(feature.geometry).toEqual({ type: 'Point', coordinates: [16.37, 48.16] });
    expect(feature.properties).toMatchObject({
      id: 'f0a1e000-0000-4000-8000-000000000001',
      name: 'Testplatz Favoriten 1',
      color: '#EA580C',
      iconKey: 'CircleDot',
      isEvent: false,
      sportCount: 1,
      iconId: 'venue|CircleDot|#EA580C|FIXED',
    });
  });

  it('marks events and uses a different marker image for them', () => {
    const event = venue({
      type: 'EVENT',
      event: {
        id: 'e0e17000-0000-4000-8000-000000000001',
        title: 'Turnier',
        start: '2030-01-01T10:00:00Z',
        end: null,
      },
    });
    const [fixed, ev] = venuesToFeatureCollection([venue({}), event], SPORTS).features;
    expect(ev!.properties.isEvent).toBe(true);
    expect(ev!.properties.iconId).toBe('venue|CircleDot|#EA580C|EVENT');
    expect(ev!.properties.iconId).not.toBe(fixed!.properties.iconId);
  });

  it('counts all sports of a venue and shows the main sport', () => {
    const [feature] = venuesToFeatureCollection(
      [venue({ sportIds: [CHESS.id, BASKETBALL.id] })],
      SPORTS,
    ).features;
    expect(feature!.properties.sportCount).toBe(2);
    expect(feature!.properties.iconKey).toBe('ChessKnight');
  });

  it('prefers a selected sport as main sport', () => {
    const [feature] = venuesToFeatureCollection(
      [venue({ sportIds: [CHESS.id, BASKETBALL.id] })],
      SPORTS,
      [BASKETBALL.id],
    ).features;
    expect(feature!.properties.iconKey).toBe('CircleDot');
    expect(feature!.properties.color).toBe('#EA580C');
  });

  it('falls back to a neutral marker for unknown sports', () => {
    const [feature] = venuesToFeatureCollection(
      [venue({ sportIds: ['5b0a7000-0000-4000-8000-0000000000ff'] })],
      SPORTS,
    ).features;
    expect(feature!.properties.iconKey).toBe(FALLBACK_SPORT_ICON_KEY);
    expect(feature!.properties.color).toBe(FALLBACK_SPORT_COLOR);
  });

  it('handles an empty list', () => {
    expect(venuesToFeatureCollection([], SPORTS).features).toEqual([]);
  });
});

describe('marker image ids', () => {
  it('round-trips', () => {
    const id = markerImageId('Goal', '#16A34A', 'EVENT');
    expect(parseMarkerImageId(id)).toEqual({ iconKey: 'Goal', color: '#16A34A', type: 'EVENT' });
  });

  it('rejects foreign ids', () => {
    expect(parseMarkerImageId('badge|3')).toBeNull();
    expect(parseMarkerImageId('venue|Goal|red|FIXED')).toBeNull();
    expect(parseMarkerImageId('venue|Goal|#16A34A|OTHER')).toBeNull();
  });

  it('caps the badge number at 9 and starts at 2', () => {
    expect(badgeImageId(2)).toBe('badge|2');
    expect(badgeImageId(40)).toBe('badge|9');
    expect(badgeImageId(1)).toBe('badge|2');
  });
});

describe('pickPrimarySport', () => {
  const byId = new Map(SPORTS.map((sport) => [sport.id, sport]));

  it('returns undefined when no sport is known', () => {
    expect(pickPrimarySport({ sportIds: [] }, byId)).toBeUndefined();
  });
});
