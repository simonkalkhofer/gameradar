import { describe, expect, it } from 'vitest';
import type { SportDto } from '@gameradar/shared';
import {
  DEFAULT_FILTERS,
  activeFilterCount,
  filtersFromSearchParams,
  filtersToSearchParams,
  hasAnyFilter,
  periodToRange,
  toVenueQuery,
  type MapFilters,
} from './filters';
import { formatEventTime, startOfViennaDay, viennaLocalToDate } from './viennaTime';

const BASKETBALL: SportDto = {
  id: '5b0a7000-0000-4000-8000-000000000001',
  key: 'basketball',
  name: 'Basketball',
  iconKey: 'CircleDot',
  color: '#EA580C',
  scaleType: 'LEVEL',
  mode: 'TEAM',
  active: true,
};
const CHESS: SportDto = {
  ...BASKETBALL,
  id: '5b0a7000-0000-4000-8000-000000000006',
  key: 'chess',
  name: 'Schach',
  iconKey: 'ChessKnight',
  scaleType: 'ELO',
  mode: 'SOLO',
};

const NOW = new Date('2026-11-16T10:00:00.000Z'); // Monday, 11:00 in Vienna

describe('filter state <-> URL', () => {
  it('builds URL parameters from the filter state', () => {
    const filters: MapFilters = {
      sportKeys: ['basketball', 'chess'],
      district: 10,
      search: 'Platz',
      period: { kind: 'weekend' },
      radiusMeters: 1000,
      view: 'list',
    };
    expect(filtersToSearchParams(filters).toString()).toBe(
      'sport=basketball%2Cchess&bezirk=10&q=Platz&zeit=wochenende&ansicht=liste',
    );
  });

  it('never puts the radius (or any position) into the URL', () => {
    const query = filtersToSearchParams({ ...DEFAULT_FILTERS, radiusMeters: 2000 }).toString();
    expect(query).toBe('');
    expect(query).not.toMatch(/lat|lng|radius|entfernung/i);
  });

  it('reads the filter state back from the URL', () => {
    const params = new URLSearchParams('sport=basketball,chess&bezirk=10&q=Platz&zeit=heute');
    expect(filtersFromSearchParams(params)).toEqual({
      sportKeys: ['basketball', 'chess'],
      district: 10,
      search: 'Platz',
      period: { kind: 'today' },
      radiusMeters: null,
      view: 'map',
    });
  });

  it('round-trips every filter', () => {
    const filters: MapFilters = {
      sportKeys: ['football'],
      district: 23,
      search: 'Park',
      period: { kind: 'date', date: '2026-12-24' },
      radiusMeters: null,
      view: 'list',
    };
    expect(filtersFromSearchParams(filtersToSearchParams(filters))).toEqual(filters);
  });

  it('ignores invalid values', () => {
    const params = new URLSearchParams('bezirk=99&zeit=2026-02-31&sport=,a,,a&ansicht=x');
    expect(filtersFromSearchParams(params)).toEqual({
      ...DEFAULT_FILTERS,
      sportKeys: ['a'],
    });
    expect(filtersFromSearchParams(new URLSearchParams('bezirk=abc')).district).toBeNull();
    expect(filtersFromSearchParams(new URLSearchParams('bezirk=0')).district).toBeNull();
  });

  it('counts the active panel filters', () => {
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0);
    expect(
      activeFilterCount({
        ...DEFAULT_FILTERS,
        district: 3,
        period: { kind: 'today' },
        radiusMeters: 500,
      }),
    ).toBe(3);
    expect(hasAnyFilter(DEFAULT_FILTERS)).toBe(false);
    expect(hasAnyFilter({ ...DEFAULT_FILTERS, search: ' x ' })).toBe(true);
    expect(hasAnyFilter({ ...DEFAULT_FILTERS, sportKeys: ['chess'] })).toBe(true);
  });
});

describe('filter state -> venue query', () => {
  const base = { sports: [BASKETBALL, CHESS], position: null, now: NOW };

  it('maps sport keys to ids and skips unknown keys', () => {
    const query = toVenueQuery({
      ...base,
      filters: { ...DEFAULT_FILTERS, sportKeys: ['chess', 'curling'] },
    });
    expect(query).toEqual({ sportIds: [CHESS.id] });
  });

  it('adds district and a trimmed search of at least 2 characters', () => {
    expect(
      toVenueQuery({ ...base, filters: { ...DEFAULT_FILTERS, district: 7, search: '  Platz ' } }),
    ).toEqual({ district: 7, q: 'Platz' });
    expect(toVenueQuery({ ...base, filters: { ...DEFAULT_FILTERS, search: ' a ' } })).toEqual({});
  });

  it('sends the position and radius only together, rounded to 4 decimals', () => {
    const position = { lat: 48.208176, lng: 16.373819 };
    expect(
      toVenueQuery({
        ...base,
        position,
        filters: { ...DEFAULT_FILTERS, radiusMeters: 1000 },
      }),
    ).toEqual({ near: { lat: 48.2082, lng: 16.3738 }, radiusMeters: 1000 });
    expect(toVenueQuery({ ...base, position, filters: DEFAULT_FILTERS })).toEqual({
      near: { lat: 48.2082, lng: 16.3738 },
    });
    // a radius without a position never reaches the API
    expect(
      toVenueQuery({ ...base, filters: { ...DEFAULT_FILTERS, radiusMeters: 1000 } }).radiusMeters,
    ).toBeUndefined();
  });

  it('turns the period into an ISO range', () => {
    const query = toVenueQuery({
      ...base,
      filters: { ...DEFAULT_FILTERS, period: { kind: 'today' } },
    });
    expect(query.from).toBe('2026-11-15T23:00:00.000Z');
    expect(query.to).toBe('2026-11-16T23:00:00.000Z');
  });
});

describe('periodToRange (Europe/Vienna)', () => {
  it('has no range for "all"', () => {
    expect(periodToRange({ kind: 'all' }, NOW)).toBeNull();
  });

  it('today spans the Vienna calendar day, also shortly after UTC midnight', () => {
    const late = new Date('2026-11-16T23:30:00.000Z'); // already Tuesday 00:30 in Vienna
    const range = periodToRange({ kind: 'today' }, late)!;
    expect(range.from.toISOString()).toBe('2026-11-16T23:00:00.000Z');
    expect(range.to.toISOString()).toBe('2026-11-17T23:00:00.000Z');
  });

  it('weekend: from a weekday it is the coming Saturday to Monday', () => {
    const range = periodToRange({ kind: 'weekend' }, NOW)!;
    expect(range.from.toISOString()).toBe('2026-11-20T23:00:00.000Z'); // Sat 21.11. 00:00
    expect(range.to.toISOString()).toBe('2026-11-22T23:00:00.000Z'); // Mon 23.11. 00:00
  });

  it('weekend: on Saturday and Sunday it is the running weekend', () => {
    const saturday = periodToRange({ kind: 'weekend' }, new Date('2026-11-21T12:00:00.000Z'))!;
    expect(saturday.from.toISOString()).toBe('2026-11-20T23:00:00.000Z');
    expect(saturday.to.toISOString()).toBe('2026-11-22T23:00:00.000Z');
    const sunday = periodToRange({ kind: 'weekend' }, new Date('2026-11-22T12:00:00.000Z'))!;
    expect(sunday.from.toISOString()).toBe('2026-11-21T23:00:00.000Z');
    expect(sunday.to.toISOString()).toBe('2026-11-22T23:00:00.000Z');
  });

  it('a chosen date spans that Vienna day', () => {
    const range = periodToRange({ kind: 'date', date: '2026-12-24' }, NOW)!;
    expect(range.from.toISOString()).toBe('2026-12-23T23:00:00.000Z');
    expect(range.to.toISOString()).toBe('2026-12-24T23:00:00.000Z');
  });
});

describe('Vienna time helpers', () => {
  it('uses CET in winter and CEST in summer', () => {
    expect(viennaLocalToDate(2026, 11, 16, 18, 0).toISOString()).toBe('2026-11-16T17:00:00.000Z');
    expect(viennaLocalToDate(2026, 7, 1, 18, 0).toISOString()).toBe('2026-07-01T16:00:00.000Z');
  });

  it('handles the 23-hour day of the spring DST switch', () => {
    const day = new Date('2026-03-29T12:00:00.000Z');
    expect(startOfViennaDay(day).toISOString()).toBe('2026-03-28T23:00:00.000Z');
    expect(startOfViennaDay(day, 1).toISOString()).toBe('2026-03-29T22:00:00.000Z');
  });

  it('formats event times in Vienna time', () => {
    expect(formatEventTime('2026-11-21T13:00:00.000Z', '2026-11-21T15:00:00.000Z')).toContain(
      '14:00 bis 16:00 Uhr',
    );
    expect(formatEventTime('2026-11-21T13:00:00.000Z', null)).toMatch(/14:00 Uhr$/);
    expect(formatEventTime('2026-11-21T13:00:00.000Z', '2026-11-22T15:00:00.000Z')).toContain(
      'bis',
    );
  });
});
