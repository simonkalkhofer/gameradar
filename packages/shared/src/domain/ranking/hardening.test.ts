import { describe, expect, it } from 'vitest';
import type { SkillRank } from '../tiers.js';
import { RankingError, assertStepDelta, isRankingError } from './errors.js';
import { determineRatingEligibility } from './eligibility.js';
import type { RatingEligibilityInput } from './eligibility.js';
import { rateEloGame } from './elo.js';
import type { EloGameInput, EloPlayerInput } from './elo.js';
import { applyLevelVerdict } from './level.js';
import {
  assertValidSkillRank,
  compareSkillRanks,
  isValidSkillRank,
  skillRankToIndex,
} from './rank.js';

function expectRankingError(fn: () => unknown, code: string): void {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(RankingError);
    expect((error as RankingError).code).toBe(code);
    return;
  }
  expect.fail(`expected RankingError ${code}, but nothing was thrown`);
}

/**
 * Builds an object whose listed fields are getters returning `first` on the first read and
 * `second` on every later read; `reads` counts the reads per field.
 */
function flipping<T extends object>(
  fields: Record<string, [unknown, unknown]>,
  plain: Record<string, unknown> = {},
): { value: T; reads: Record<string, number> } {
  const reads: Record<string, number> = {};
  const value: Record<string, unknown> = { ...plain };
  for (const [key, [first, second]] of Object.entries(fields)) {
    reads[key] = 0;
    Object.defineProperty(value, key, {
      enumerable: true,
      get: () => ((reads[key] += 1) === 1 ? first : second),
    });
  }
  return { value: value as T, reads };
}

/** Temporarily pollutes Object.prototype; always cleans up. */
function withPollutedPrototype(key: string, polluted: unknown, fn: () => void): void {
  Object.defineProperty(Object.prototype, key, {
    value: polluted,
    configurable: true,
    writable: true,
  });
  try {
    fn();
  } finally {
    delete (Object.prototype as Record<string, unknown>)[key];
  }
  expect(Object.hasOwn(Object.prototype, key)).toBe(false);
}

describe('fields are read exactly once (getters cannot change values mid-call)', () => {
  it('skillRankToIndex and compareSkillRanks use the first read value', () => {
    const { value, reads } = flipping<SkillRank>({
      tier: ['ADVANCED', 'MASTER'],
      level: [5, 11],
    });
    expect(skillRankToIndex(value)).toBe(15);
    expect(reads).toEqual({ tier: 1, level: 1 });

    const other = flipping<SkillRank>({ tier: ['PRO', 'BEGINNER'], level: [10, 1] });
    expect(compareSkillRanks(other.value, { tier: 'PRO', level: 9 })).toBe(1);
    expect(other.reads).toEqual({ tier: 1, level: 1 });
  });

  it('applyLevelVerdict computes from the first read rank', () => {
    const { value, reads } = flipping<SkillRank>({
      tier: ['BEGINNER', 'PRO'],
      level: [10, 0],
    });
    const result = applyLevelVerdict(value, 'TOO_LOW');
    expect(result.previousRank).toEqual({ tier: 'BEGINNER', level: 10 });
    expect(result.newRank).toEqual({ tier: 'ADVANCED', level: 1 });
    expect(reads).toEqual({ tier: 1, level: 1 });
  });

  it('rateEloGame reads outcome, players and their fields once', () => {
    const playerA = flipping<EloPlayerInput>({ rating: [1500, 99], gamesPlayed: [0, -1] });
    const input = flipping<EloGameInput>(
      { outcome: ['A_WINS', 'B_WINS'] },
      { a: playerA.value, b: { rating: 1500, gamesPlayed: 0 } },
    );
    const result = rateEloGame(input.value);
    expect(result.outcome).toBe('A_WINS');
    expect(result.a).toMatchObject({ previousRating: 1500, newRating: 1516, score: 1 });
    expect(result.b.newRating).toBe(1484);
    expect(input.reads).toEqual({ outcome: 1 });
    expect(playerA.reads).toEqual({ rating: 1, gamesPlayed: 1 });

    const players = flipping<EloGameInput>(
      {
        a: [{ rating: 1500, gamesPlayed: 0 }, null],
        b: [{ rating: 1500, gamesPlayed: 0 }, 'x'],
      },
      { outcome: 'DRAW' },
    );
    expect(rateEloGame(players.value).a.newRating).toBe(1500);
    expect(players.reads).toEqual({ a: 1, b: 1 });
  });

  it('determineRatingEligibility decides on the first read values', () => {
    const { value, reads } = flipping<RatingEligibilityInput>({
      mode: ['SOLO', 'TEAM'],
      scaleType: ['ELO', 'POINTS'],
      resultConfirmed: [true, 'no'],
      bothPlaced: [true, false],
    });
    expect(determineRatingEligibility(value)).toEqual({ eligible: true, kind: 'ELO_UPDATE' });
    expect(reads).toEqual({ mode: 1, scaleType: 1, resultConfirmed: 1, bothPlaced: 1 });
  });

  it('isValidSkillRank propagates errors that are not validation errors', () => {
    const throwing = Object.defineProperty({ level: 1 }, 'tier', {
      get: () => {
        throw new Error('boom');
      },
    });
    expect(() => isValidSkillRank(throwing)).toThrow('boom');
  });
});

describe('only own properties are accepted', () => {
  it('rejects ranks whose fields come from the prototype', () => {
    const inherited = Object.create({ tier: 'PRO', level: 10 }) as SkillRank;
    expect(isValidSkillRank(inherited)).toBe(false);
    expectRankingError(() => assertValidSkillRank(inherited), 'INVALID_TIER');
    expectRankingError(() => skillRankToIndex(inherited), 'INVALID_TIER');
    expectRankingError(() => applyLevelVerdict(inherited, 'FITTING'), 'INVALID_TIER');

    const onlyTierOwn = Object.assign(Object.create({ level: 3 }) as object, { tier: 'PRO' });
    expectRankingError(() => skillRankToIndex(onlyTierOwn as SkillRank), 'INVALID_LEVEL');
  });

  it('rejects { level: 3 } when Object.prototype.tier is polluted', () => {
    withPollutedPrototype('tier', 'PRO', () => {
      expect(({ level: 3 } as Partial<SkillRank>).tier).toBe('PRO');
      expectRankingError(() => skillRankToIndex({ level: 3 } as SkillRank), 'INVALID_TIER');
      expect(isValidSkillRank({ level: 3 })).toBe(false);
    });
    withPollutedPrototype('level', 3, () => {
      expectRankingError(() => skillRankToIndex({ tier: 'PRO' } as SkillRank), 'INVALID_LEVEL');
    });
  });

  it('rejects inherited ELO players, fields and outcome', () => {
    const valid = { rating: 1500, gamesPlayed: 0 };
    const inheritedPlayer = Object.create(valid) as EloPlayerInput;
    expectRankingError(
      () => rateEloGame({ a: inheritedPlayer, b: valid, outcome: 'A_WINS' }),
      'INVALID_RATING',
    );
    const inheritedGames = Object.assign(Object.create({ gamesPlayed: 0 }) as object, {
      rating: 1500,
    });
    expectRankingError(
      () => rateEloGame({ a: valid, b: inheritedGames as EloPlayerInput, outcome: 'A_WINS' }),
      'INVALID_GAMES_PLAYED',
    );
    const inheritedInput = Object.create({ a: valid, b: valid, outcome: 'A_WINS' }) as EloGameInput;
    expectRankingError(() => rateEloGame(inheritedInput), 'INVALID_PLAYER');

    withPollutedPrototype('outcome', 'A_WINS', () => {
      expectRankingError(
        () => rateEloGame({ a: valid, b: valid } as EloGameInput),
        'INVALID_OUTCOME',
      );
    });
    withPollutedPrototype('rating', 1500, () => {
      expectRankingError(
        () => rateEloGame({ a: { gamesPlayed: 0 } as EloPlayerInput, b: valid, outcome: 'DRAW' }),
        'INVALID_RATING',
      );
    });
  });

  it('rejects inherited eligibility fields', () => {
    const valid: RatingEligibilityInput = {
      mode: 'SOLO',
      scaleType: 'LEVEL',
      resultConfirmed: true,
      bothPlaced: true,
    };
    expectRankingError(
      () => determineRatingEligibility(Object.create(valid) as RatingEligibilityInput),
      'INVALID_SPORT_MODE',
    );
    withPollutedPrototype('bothPlaced', true, () => {
      const rest: Partial<RatingEligibilityInput> = { ...valid };
      delete rest.bothPlaced;
      expectRankingError(
        () => determineRatingEligibility(rest as RatingEligibilityInput),
        'INVALID_FLAG',
      );
    });
  });
});

describe('isRankingError (dual ESM/CJS build)', () => {
  it('accepts a RankingError from the other build (same shape, different class)', () => {
    // Simulates the class from the other module copy: instanceof our RankingError fails.
    class ForeignRankingError extends Error {
      override readonly name = 'RankingError';
      readonly code = 'INVALID_LEVEL';
    }
    const foreign = new ForeignRankingError('x');
    expect(foreign instanceof RankingError).toBe(false);
    expect(isRankingError(foreign)).toBe(true);
  });

  it('accepts an error-like object only with string message and stack', () => {
    const base = { name: 'RankingError', code: 'INVALID_TIER' };
    expect(isRankingError(base)).toBe(false);
    expect(isRankingError({ ...base, message: 'x' })).toBe(false);
    expect(isRankingError({ ...base, stack: 'y' })).toBe(false);
    expect(isRankingError({ ...base, message: 1, stack: 'y' })).toBe(false);
    expect(isRankingError({ ...base, message: 'x', stack: 'y' })).toBe(true);
    expect(isRankingError({ ...base, code: 'NOPE', message: 'x', stack: 'y' })).toBe(false);
    expect(isRankingError(Object.assign(new Error('x'), { name: 'RankingError' }))).toBe(false);
  });
});

describe('assertStepDelta (guard for LEVEL_VERDICT_DELTA)', () => {
  it('accepts -1, 0 and 1', () => {
    for (const step of [-1, 0, 1]) expect(() => assertStepDelta(step)).not.toThrow();
  });

  it.each([2, -2, 0.5, Number.NaN, '1', null, undefined, 5])('rejects %j', (step) => {
    expectRankingError(() => assertStepDelta(step), 'INVALID_VERDICT');
  });
});
