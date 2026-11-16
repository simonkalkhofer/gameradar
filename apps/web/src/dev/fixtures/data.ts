/**
 * DEVELOPMENT FIXTURE - not part of the production bundle (loaded only via a dynamic import that
 * is guarded by `import.meta.env.DEV`). All venues are clearly marked test data: names start with
 * "Testplatz" / "Test...", addresses say "Testdaten". Coordinates are rough district centers plus
 * a small offset; they do not describe real places.
 */
import {
  DEFAULT_SPORTS,
  VIENNA_BOUNDS,
  VIENNA_DISTRICTS,
  type SportDto,
  type VenueDetailDto,
  type VenueListItemDto,
  type VenueSource,
} from '@gameradar/shared';

/** Fixed UUIDs, so ids stay stable between reloads. */
const SPORT_IDS = [1, 2, 3, 4, 5, 6].map((n) => `5b0a7000-0000-4000-8000-00000000000${n}`);

export const FIXTURE_SPORTS: readonly SportDto[] = DEFAULT_SPORTS.map((sport, index) => ({
  id: SPORT_IDS[index]!,
  key: sport.key,
  name: sport.nameDe,
  iconKey: sport.iconKey,
  color: sport.color,
  scaleType: sport.scaleType,
  mode: sport.mode,
  active: true,
}));

/** Rough centers of the 23 districts [lat, lng], index 0 = district 1. */
const DISTRICT_CENTERS: readonly (readonly [number, number])[] = [
  [48.208, 16.373],
  [48.218, 16.4],
  [48.2, 16.4],
  [48.193, 16.37],
  [48.188, 16.355],
  [48.195, 16.345],
  [48.203, 16.345],
  [48.21, 16.35],
  [48.225, 16.357],
  [48.16, 16.375],
  [48.17, 16.44],
  [48.175, 16.33],
  [48.185, 16.3],
  [48.2, 16.27],
  [48.195, 16.325],
  [48.215, 16.305],
  [48.23, 16.32],
  [48.23, 16.335],
  [48.26, 16.35],
  [48.24, 16.375],
  [48.285, 16.4],
  [48.23, 16.47],
  [48.135, 16.285],
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function fixtureId(prefix: string, n: number): string {
  return `${prefix}-0000-4000-8000-${n.toString(16).padStart(12, '0')}`;
}

const FIXED_COUNT = 37;

type FixtureVenue = VenueListItemDto & { source: VenueSource; amenities: string[] };

function buildVenues(now: number): FixtureVenue[] {
  const perDistrict = new Map<number, number>();
  const venues: FixtureVenue[] = [];

  const place = (index: number, district: number) => {
    const [lat, lng] = DISTRICT_CENTERS[district - 1]!;
    const dLat = (((index * 53) % 11) - 5) * 0.0009;
    const dLng = (((index * 37) % 11) - 5) * 0.0012;
    return {
      lat: clamp(lat + dLat, VIENNA_BOUNDS.latMin, VIENNA_BOUNDS.latMax),
      lng: clamp(lng + dLng, VIENNA_BOUNDS.lngMin, VIENNA_BOUNDS.lngMax),
    };
  };

  for (let i = 0; i < FIXED_COUNT; i += 1) {
    const district = ((i * 7) % 23) + 1;
    const n = (perDistrict.get(district) ?? 0) + 1;
    perDistrict.set(district, n);
    const sportIndexes = [i % 6];
    if (i % 3 === 0) sportIndexes.push((i + 2) % 6);
    if (i % 7 === 0) sportIndexes.push((i + 4) % 6);
    const sources: VenueSource[] = ['OGD_WIEN', 'OSM', 'ADMIN'];
    venues.push({
      id: fixtureId('f0a1e000', i + 1),
      type: 'FIXED',
      name: `Testplatz ${VIENNA_DISTRICTS[district - 1]!.name} ${n}`,
      ...place(i, district),
      address: i % 2 === 0 ? `Teststraße ${i + 1} (Testdaten)` : null,
      district,
      sportIds: [...new Set(sportIndexes)].map((index) => SPORT_IDS[index]!),
      source: sources[i % 3]!,
      amenities: i % 4 === 0 ? ['Beleuchtung', 'Trinkbrunnen'] : i % 4 === 1 ? ['Beleuchtung'] : [],
    });
  }

  // Three events in the future, relative to load time.
  const hour = 3_600_000;
  const day = 24 * hour;
  const nowDate = new Date(now);
  const weekday = nowDate.getUTCDay(); // 0 = Sunday ... 6 = Saturday (close enough for a fixture)
  const untilSaturday =
    weekday === 6 || weekday === 0 ? 3 * hour : ((6 - weekday) * 24 + 10) * hour;
  const events = [
    { district: 2, sport: 3, start: now + hour, length: 2 * hour, title: 'Testturnier Frisbee' },
    {
      district: 7,
      sport: 0,
      start: now + untilSaturday,
      length: 3 * hour,
      title: 'Testturnier Basketball',
    },
    {
      district: 15,
      sport: 5,
      start: now + 5 * day,
      length: 0,
      title: 'Testabend Schach',
    },
  ];
  events.forEach((event, offset) => {
    const index = FIXED_COUNT + offset;
    const n = (perDistrict.get(event.district) ?? 0) + 1;
    perDistrict.set(event.district, n);
    venues.push({
      id: fixtureId('f0a1e000', index + 1),
      type: 'EVENT',
      name: `Testplatz ${VIENNA_DISTRICTS[event.district - 1]!.name} ${n} (Event)`,
      ...place(index, event.district),
      address: null,
      district: event.district,
      sportIds: [SPORT_IDS[event.sport]!],
      event: {
        id: fixtureId('e0e17000', offset + 1),
        title: event.title,
        start: new Date(event.start).toISOString(),
        end: event.length > 0 ? new Date(event.start + event.length).toISOString() : null,
      },
      source: 'USER_EVENT',
      amenities: [],
    });
  });
  return venues;
}

const LOAD_TIME = Date.now();
export const FIXTURE_VENUES: readonly FixtureVenue[] = buildVenues(LOAD_TIME);

export function toListItem(venue: FixtureVenue): VenueListItemDto {
  return {
    id: venue.id,
    type: venue.type,
    name: venue.name,
    lat: venue.lat,
    lng: venue.lng,
    address: venue.address,
    district: venue.district,
    sportIds: venue.sportIds,
    ...(venue.event ? { event: venue.event } : {}),
  };
}

export function toDetail(venue: FixtureVenue): VenueDetailDto {
  return { ...toListItem(venue), source: venue.source, amenities: venue.amenities };
}
