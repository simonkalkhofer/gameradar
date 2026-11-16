import { DISTRICT_MAX, DISTRICT_MIN, type SportDto, type VenueQuery } from '@gameradar/shared';
import { addCalendarDays, startOfViennaDay, viennaLocalToDate, viennaParts } from './viennaTime';

/** Selectable radii of the distance filter, in meters. */
export const RADIUS_OPTIONS = [500, 1000, 2000, 5000] as const;

export type MapView = 'map' | 'list';

export type PeriodFilter =
  { kind: 'all' } | { kind: 'today' } | { kind: 'weekend' } | { kind: 'date'; date: string };

/**
 * Everything the user can filter by. All of it lives in the URL except `radiusMeters`: a radius is
 * meaningless without the position, which is only ever kept in memory (never in URL or storage).
 */
export type MapFilters = {
  /** Sport keys (e.g. `basketball`), readable in the URL; mapped to ids for the API. */
  sportKeys: string[];
  district: number | null;
  search: string;
  period: PeriodFilter;
  radiusMeters: number | null;
  view: MapView;
};

export const DEFAULT_FILTERS: MapFilters = {
  sportKeys: [],
  district: null,
  search: '',
  period: { kind: 'all' },
  radiusMeters: null,
  view: 'map',
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function parsePeriod(value: string | null): PeriodFilter {
  if (value === 'heute') return { kind: 'today' };
  if (value === 'wochenende') return { kind: 'weekend' };
  if (value && isRealDate(value)) return { kind: 'date', date: value };
  return { kind: 'all' };
}

function periodToParam(period: PeriodFilter): string | null {
  if (period.kind === 'today') return 'heute';
  if (period.kind === 'weekend') return 'wochenende';
  if (period.kind === 'date') return period.date;
  return null;
}

/** URL -> filter state. Unknown or invalid values fall back to "no filter". */
export function filtersFromSearchParams(params: URLSearchParams): MapFilters {
  const sportKeys = (params.get('sport') ?? '')
    .split(',')
    .map((key) => key.trim())
    .filter((key) => key.length > 0);
  const districtRaw = Number(params.get('bezirk'));
  const district =
    Number.isInteger(districtRaw) && districtRaw >= DISTRICT_MIN && districtRaw <= DISTRICT_MAX
      ? districtRaw
      : null;
  return {
    sportKeys: [...new Set(sportKeys)],
    district,
    search: params.get('q') ?? '',
    period: parsePeriod(params.get('zeit')),
    radiusMeters: null,
    view: params.get('ansicht') === 'liste' ? 'list' : 'map',
  };
}

/** Filter state -> URL parameters (defaults are omitted; the radius and the position never appear). */
export function filtersToSearchParams(filters: MapFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.sportKeys.length > 0) params.set('sport', filters.sportKeys.join(','));
  if (filters.district !== null) params.set('bezirk', String(filters.district));
  if (filters.search.trim() !== '') params.set('q', filters.search);
  const period = periodToParam(filters.period);
  if (period) params.set('zeit', period);
  if (filters.view === 'list') params.set('ansicht', 'liste');
  return params;
}

/** Number of filters of the "Filter" panel that are active (district, period, distance). */
export function activeFilterCount(filters: MapFilters): number {
  let count = 0;
  if (filters.district !== null) count += 1;
  if (filters.period.kind !== 'all') count += 1;
  if (filters.radiusMeters !== null) count += 1;
  return count;
}

/** Any filter at all (sport, search, panel) - decides which empty-state text is shown. */
export function hasAnyFilter(filters: MapFilters): boolean {
  return (
    filters.sportKeys.length > 0 ||
    filters.search.trim().length > 0 ||
    activeFilterCount(filters) > 0
  );
}

/** Period -> `[from, to)` as instants, calendar days in Vienna time. `null` for "all". */
export function periodToRange(period: PeriodFilter, now: Date): { from: Date; to: Date } | null {
  if (period.kind === 'all') return null;
  if (period.kind === 'today') {
    return { from: startOfViennaDay(now), to: startOfViennaDay(now, 1) };
  }
  if (period.kind === 'date') {
    const [y, m, d] = period.date.split('-').map(Number) as [number, number, number];
    const next = addCalendarDays(y, m, d, 1);
    return {
      from: viennaLocalToDate(y, m, d),
      to: viennaLocalToDate(next.year, next.month, next.day),
    };
  }
  // Weekend: on Saturday/Sunday it is the running weekend, otherwise the coming one.
  const today = viennaParts(now);
  const toMonday = 8 - today.weekday; // days until the next Monday (Sun -> 1, Sat -> 2, Mon -> 7)
  const toSaturday = today.weekday >= 6 ? 0 : 6 - today.weekday;
  return {
    from: startOfViennaDay(now, toSaturday),
    to: startOfViennaDay(now, toMonday),
  };
}

export type UserPosition = { lat: number; lng: number };

/** Position precision sent to the API: 4 decimals are about 11 m, enough for 100 m distances. */
function roundCoordinate(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}

/** Filter state -> API query (only filters the contract knows; invalid search texts are dropped). */
export function toVenueQuery(input: {
  filters: MapFilters;
  sports: readonly SportDto[];
  position: UserPosition | null;
  now: Date;
}): VenueQuery {
  const { filters, sports, position, now } = input;
  const query: VenueQuery = {};

  const sportIds = filters.sportKeys
    .map((key) => sports.find((sport) => sport.key === key)?.id)
    .filter((id): id is string => id !== undefined);
  if (sportIds.length > 0) query.sportIds = sportIds;

  if (filters.district !== null) query.district = filters.district;

  if (position) {
    query.near = { lat: roundCoordinate(position.lat), lng: roundCoordinate(position.lng) };
    if (filters.radiusMeters !== null) query.radiusMeters = filters.radiusMeters;
  }

  const search = filters.search.trim();
  if (search.length >= 2) query.q = search.slice(0, 80);

  const range = periodToRange(filters.period, now);
  if (range) {
    query.from = range.from.toISOString();
    query.to = range.to.toISOString();
  }
  return query;
}
