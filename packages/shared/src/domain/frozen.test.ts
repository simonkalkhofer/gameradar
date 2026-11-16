import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { VIENNA_BOUNDS } from '../schemas/event.js';
import { VIENNA_DISTRICTS } from './districts.js';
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
import { RANKING_ERROR_CODES } from './ranking/errors.js';
import { RATING_INELIGIBILITY_REASONS, RATING_KINDS } from './ranking/eligibility.js';
import { ELO_OUTCOMES } from './ranking/elo.js';
import { HIGHEST_SKILL_RANK, LOWEST_SKILL_RANK } from './ranking/rank.js';
import { DEFAULT_SPORTS } from './sports.js';
import { TIERS, TIER_LABELS_DE } from './tiers.js';
import type { Tier } from './tiers.js';

const CONSTANTS: Record<string, object> = {
  TIERS,
  TIER_LABELS_DE,
  SCALE_TYPES,
  SPORT_MODES,
  USER_ROLES,
  AUTH_PROVIDERS,
  VENUE_TYPES,
  PLACEMENT_STATUSES,
  LEVEL_VERDICTS,
  LEVEL_VERDICT_LABELS_DE,
  LEVEL_VERDICT_DELTA,
  VIENNA_DISTRICTS,
  DEFAULT_SPORTS,
  VIENNA_BOUNDS,
  RANKING_ERROR_CODES,
  RATING_KINDS,
  RATING_INELIGIBILITY_REASONS,
  ELO_OUTCOMES,
  LOWEST_SKILL_RANK,
  HIGHEST_SKILL_RANK,
};

describe('exported domain constants are frozen', () => {
  it.each(Object.entries(CONSTANTS))('%s is frozen', (_name, value) => {
    expect(Object.isFrozen(value)).toBe(true);
  });

  it('freezes the elements of DEFAULT_SPORTS and VIENNA_DISTRICTS', () => {
    for (const sport of DEFAULT_SPORTS) expect(Object.isFrozen(sport)).toBe(true);
    for (const district of VIENNA_DISTRICTS) expect(Object.isFrozen(district)).toBe(true);
    expect(DEFAULT_SPORTS).toHaveLength(6);
    expect(VIENNA_DISTRICTS).toHaveLength(23);
  });

  it('rejects writes in strict mode and keeps the values', () => {
    // Test modules are ES modules and therefore strict: writing a frozen property throws.
    expect(() => {
      (LEVEL_VERDICT_DELTA as Record<string, number>).FITTING = 5;
    }).toThrow(TypeError);
    expect(LEVEL_VERDICT_DELTA.FITTING).toBe(0);

    expect(() => {
      (TIERS as unknown as string[]).push('GRANDMASTER');
    }).toThrow(TypeError);
    expect(() => {
      (TIERS as unknown as string[])[0] = 'X';
    }).toThrow(TypeError);
    expect(TIERS).toEqual(['BEGINNER', 'ADVANCED', 'VERY_GOOD', 'PRO']);

    expect(() => {
      (DEFAULT_SPORTS[0] as { mode: string }).mode = 'SOLO';
    }).toThrow(TypeError);
    expect(DEFAULT_SPORTS[0]?.mode).toBe('TEAM');
  });

  it('is silently ignored in sloppy mode (non-module code)', () => {
    // Function constructor bodies are not strict, so the write is a no-op there.
    const sloppyWrite = new Function('target', 'target.FITTING = 5; return target.FITTING;') as (
      target: object,
    ) => unknown;
    expect(sloppyWrite(LEVEL_VERDICT_DELTA)).toBe(0);
  });

  it('keeps the literal union types and zod enums working', () => {
    const tier: Tier = TIERS[3];
    expect(tier).toBe('PRO');
    expect(z.enum(TIERS).parse('ADVANCED')).toBe('ADVANCED');
    expect(z.enum(TIERS).safeParse('MASTER').success).toBe(false);
  });
});
