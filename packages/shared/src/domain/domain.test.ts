import { describe, expect, it } from 'vitest';
import { DEFAULT_SPORTS, FALLBACK_SPORT_COLOR, FALLBACK_SPORT_ICON_KEY } from './sports.js';
import { sportSupportsResults } from './sports.js';
import { VIENNA_DISTRICTS, districtNumberSchema } from './districts.js';
import {
  AUTH_PROVIDERS,
  LEVEL_VERDICTS,
  LEVEL_VERDICT_DELTA,
  LEVEL_VERDICT_LABELS_DE,
  PLACEMENT_STATUSES,
  SCALE_TYPES,
  SPORT_MODES,
  USER_ROLES,
  VENUE_TYPES,
} from './enums.js';
import {
  ELO_MAX,
  ELO_MIN,
  LEVEL_MAX,
  LEVEL_MIN,
  TIERS,
  TIER_LABELS_DE,
  formatSkillRank,
} from './tiers.js';

describe('tiers and ranks (FA-19)', () => {
  it('lists the four tiers in ascending order with German labels', () => {
    expect(TIERS).toEqual(['BEGINNER', 'ADVANCED', 'VERY_GOOD', 'PRO']);
    expect(TIERS.map((t) => TIER_LABELS_DE[t])).toEqual([
      'Anfänger',
      'Fortgeschritten',
      'Sehr gut',
      'Profi',
    ]);
  });

  it('defines level and ELO bounds', () => {
    expect([LEVEL_MIN, LEVEL_MAX]).toEqual([1, 10]);
    expect([ELO_MIN, ELO_MAX]).toEqual([100, 3000]);
  });

  it('formats a skill rank for display', () => {
    expect(formatSkillRank({ tier: 'ADVANCED', level: 5 })).toBe('Fortgeschritten 5');
    expect(formatSkillRank({ tier: 'PRO', level: 10 })).toBe('Profi 10');
  });
});

describe('enums', () => {
  it('exposes the expected values', () => {
    expect(SCALE_TYPES).toEqual(['LEVEL', 'ELO']);
    expect(SPORT_MODES).toEqual(['SOLO', 'TEAM']);
    expect(USER_ROLES).toEqual(['USER', 'ADMIN']);
    expect(AUTH_PROVIDERS).toEqual(['EMAIL', 'GOOGLE']);
    expect(VENUE_TYPES).toEqual(['FIXED', 'EVENT']);
    expect(PLACEMENT_STATUSES).toEqual(['OPEN', 'ACCEPTED', 'ADJUSTED', 'REJECTED']);
    expect(LEVEL_VERDICTS).toEqual(['TOO_LOW', 'FITTING', 'TOO_HIGH']);
  });

  it('maps verdicts to labels and level deltas (+1 / 0 / -1)', () => {
    expect(LEVEL_VERDICT_LABELS_DE).toEqual({
      TOO_LOW: 'zu niedrig eingestuft',
      FITTING: 'richtig eingestuft',
      TOO_HIGH: 'zu hoch eingestuft',
    });
    expect(LEVEL_VERDICT_DELTA).toEqual({ TOO_LOW: 1, FITTING: 0, TOO_HIGH: -1 });
  });
});

describe('Vienna districts', () => {
  it('has 23 districts numbered 1-23 with postal codes 1010-1230', () => {
    expect(VIENNA_DISTRICTS).toHaveLength(23);
    VIENNA_DISTRICTS.forEach((d, i) => {
      expect(d.number).toBe(i + 1);
      expect(d.postalCode).toBe(String(1000 + d.number * 10));
      expect(d.name.length).toBeGreaterThan(0);
    });
    expect(VIENNA_DISTRICTS[0]?.postalCode).toBe('1010');
    expect(VIENNA_DISTRICTS[22]?.postalCode).toBe('1230');
  });

  it.each([1, 23, 10])('accepts district %i', (n) => {
    expect(districtNumberSchema.safeParse(n).success).toBe(true);
  });

  it.each([0, 24, 1.5, '5'])('rejects district %j', (n) => {
    const result = districtNumberSchema.safeParse(n);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Bitte einen Bezirk zwischen 1 und 23 wählen.');
    }
  });
});

describe('default sports (E3)', () => {
  it('contains the six seed sports with unique keys and valid hex colors', () => {
    expect(DEFAULT_SPORTS.map((s) => s.key)).toEqual([
      'basketball',
      'football',
      'volleyball',
      'frisbee',
      'table_tennis',
      'chess',
    ]);
    expect(new Set(DEFAULT_SPORTS.map((s) => s.color)).size).toBe(DEFAULT_SPORTS.length);
    for (const sport of DEFAULT_SPORTS) {
      expect(sport.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(sport.iconKey).toMatch(/^[A-Z][A-Za-z0-9]*$/);
      expect(sport.nameDe.length).toBeGreaterThan(0);
    }
    expect(FALLBACK_SPORT_COLOR).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(FALLBACK_SPORT_ICON_KEY).toBe('Trophy');
    expect(DEFAULT_SPORTS.map((s) => s.iconKey)).toEqual([
      'CircleDot',
      'Goal',
      'Volleyball',
      'Disc',
      'Target',
      'ChessKnight',
    ]);
  });

  it('assigns scale type and mode as specified', () => {
    const byKey = Object.fromEntries(DEFAULT_SPORTS.map((s) => [s.key, s]));
    for (const key of ['basketball', 'football', 'volleyball', 'frisbee']) {
      expect(byKey[key]).toMatchObject({ scaleType: 'LEVEL', mode: 'TEAM' });
    }
    expect(byKey['table_tennis']).toMatchObject({ scaleType: 'LEVEL', mode: 'SOLO' });
    expect(byKey['chess']).toMatchObject({ scaleType: 'ELO', mode: 'SOLO' });
  });

  it('supports results only for SOLO sports (E3)', () => {
    const results = Object.fromEntries(DEFAULT_SPORTS.map((s) => [s.key, sportSupportsResults(s)]));
    expect(results).toEqual({
      basketball: false,
      football: false,
      volleyball: false,
      frisbee: false,
      table_tennis: true,
      chess: true,
    });
  });
});
