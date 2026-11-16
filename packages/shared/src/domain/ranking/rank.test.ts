import { describe, expect, it } from 'vitest';
import { TIERS } from '../tiers.js';
import type { SkillRank, Tier } from '../tiers.js';
import { RankingError } from './errors.js';
import {
  HIGHEST_SKILL_RANK,
  LOWEST_SKILL_RANK,
  RANK_INDEX_MAX,
  RANK_INDEX_MIN,
  assertValidSkillRank,
  compareSkillRanks,
  indexToSkillRank,
  initialRankForTier,
  isValidSkillRank,
  skillRankToIndex,
  tierIndex,
} from './rank.js';

/** Inputs that are not valid ranks, with the expected error code. */
const INVALID_RANKS: ReadonlyArray<[unknown, string]> = [
  [null, 'INVALID_RANK'],
  [undefined, 'INVALID_RANK'],
  ['ADVANCED 5', 'INVALID_RANK'],
  [5, 'INVALID_RANK'],
  [[], 'INVALID_RANK'],
  [{ tier: 'ADVANCED', level: 0 }, 'INVALID_LEVEL'],
  [{ tier: 'ADVANCED', level: 11 }, 'INVALID_LEVEL'],
  [{ tier: 'ADVANCED', level: 5.5 }, 'INVALID_LEVEL'],
  [{ tier: 'ADVANCED', level: -1 }, 'INVALID_LEVEL'],
  [{ tier: 'ADVANCED', level: Number.NaN }, 'INVALID_LEVEL'],
  [{ tier: 'ADVANCED', level: Number.POSITIVE_INFINITY }, 'INVALID_LEVEL'],
  [{ tier: 'ADVANCED', level: '5' }, 'INVALID_LEVEL'],
  [{ tier: 'ADVANCED' }, 'INVALID_LEVEL'],
  [{ tier: 'MASTER', level: 5 }, 'INVALID_TIER'],
  [{ tier: 'advanced', level: 5 }, 'INVALID_TIER'],
  [{ tier: 'toString', level: 5 }, 'INVALID_TIER'],
  [{ level: 5 }, 'INVALID_TIER'],
];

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

describe('rank arithmetic', () => {
  it('maps the 40 ranks to indices 1-40 in ascending order', () => {
    expect([RANK_INDEX_MIN, RANK_INDEX_MAX]).toEqual([1, 40]);
    expect(skillRankToIndex({ tier: 'BEGINNER', level: 1 })).toBe(1);
    expect(skillRankToIndex({ tier: 'BEGINNER', level: 10 })).toBe(10);
    expect(skillRankToIndex({ tier: 'ADVANCED', level: 1 })).toBe(11);
    expect(skillRankToIndex({ tier: 'ADVANCED', level: 5 })).toBe(15);
    expect(skillRankToIndex({ tier: 'VERY_GOOD', level: 10 })).toBe(30);
    expect(skillRankToIndex({ tier: 'PRO', level: 1 })).toBe(31);
    expect(skillRankToIndex({ tier: 'PRO', level: 10 })).toBe(40);
  });

  it('round-trips index -> rank -> index and rank -> index -> rank for all 40 ranks', () => {
    const seen = new Set<string>();
    for (let index = RANK_INDEX_MIN; index <= RANK_INDEX_MAX; index++) {
      const rank = indexToSkillRank(index);
      expect(isValidSkillRank(rank)).toBe(true);
      expect(skillRankToIndex(rank)).toBe(index);
      expect(indexToSkillRank(skillRankToIndex(rank))).toEqual(rank);
      seen.add(`${rank.tier}-${rank.level}`);
    }
    expect(seen.size).toBe(40);
    for (const tier of TIERS) {
      for (let level = 1; level <= 10; level++) {
        const rank: SkillRank = { tier, level };
        expect(indexToSkillRank(skillRankToIndex(rank))).toEqual(rank);
      }
    }
  });

  it('exposes the lowest and highest rank', () => {
    expect(LOWEST_SKILL_RANK).toEqual({ tier: 'BEGINNER', level: 1 });
    expect(HIGHEST_SKILL_RANK).toEqual({ tier: 'PRO', level: 10 });
    expect(Object.isFrozen(LOWEST_SKILL_RANK)).toBe(true);
    expect(Object.isFrozen(HIGHEST_SKILL_RANK)).toBe(true);
  });

  it('returns the tier position', () => {
    expect(TIERS.map((t) => tierIndex(t))).toEqual([0, 1, 2, 3]);
  });

  it('compares ranks across and within tiers', () => {
    expect(compareSkillRanks({ tier: 'ADVANCED', level: 1 }, { tier: 'BEGINNER', level: 10 })).toBe(
      1,
    );
    expect(compareSkillRanks({ tier: 'BEGINNER', level: 10 }, { tier: 'ADVANCED', level: 1 })).toBe(
      -1,
    );
    expect(compareSkillRanks({ tier: 'PRO', level: 3 }, { tier: 'PRO', level: 3 })).toBe(0);
    for (let i = 1; i <= 40; i++) {
      for (let j = 1; j <= 40; j++) {
        expect(compareSkillRanks(indexToSkillRank(i), indexToSkillRank(j))).toBe(Math.sign(i - j));
      }
    }
  });

  it('starts an accepted placement at level 1 of the approved tier (FA-18)', () => {
    expect(TIERS.map((t) => initialRankForTier(t))).toEqual([
      { tier: 'BEGINNER', level: 1 },
      { tier: 'ADVANCED', level: 1 },
      { tier: 'VERY_GOOD', level: 1 },
      { tier: 'PRO', level: 1 },
    ]);
  });

  it('accepts valid ranks, ignoring extra properties', () => {
    expect(isValidSkillRank({ tier: 'PRO', level: 10 })).toBe(true);
    expect(isValidSkillRank({ tier: 'BEGINNER', level: 1, extra: true })).toBe(true);
    expect(() => assertValidSkillRank({ tier: 'VERY_GOOD', level: 7 })).not.toThrow();
  });
});

describe('rank arithmetic: invalid input', () => {
  it.each(INVALID_RANKS)('rejects rank %j with %s', (value, code) => {
    expect(isValidSkillRank(value)).toBe(false);
    expectRankingError(() => assertValidSkillRank(value), code);
    expectRankingError(() => skillRankToIndex(value as SkillRank), code);
    expectRankingError(() => compareSkillRanks(value as SkillRank, LOWEST_SKILL_RANK), code);
    expectRankingError(() => compareSkillRanks(LOWEST_SKILL_RANK, value as SkillRank), code);
  });

  it.each([0, 41, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, '5', null])(
    'rejects rank index %j',
    (value) => {
      expectRankingError(() => indexToSkillRank(value as number), 'INVALID_RANK_INDEX');
    },
  );

  it.each(['MASTER', '', null, undefined, 1, 'beginner'])('rejects tier %j', (value) => {
    expectRankingError(() => initialRankForTier(value as Tier), 'INVALID_TIER');
    expectRankingError(() => tierIndex(value as Tier), 'INVALID_TIER');
  });
});
