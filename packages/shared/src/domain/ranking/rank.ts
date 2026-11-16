import { LEVEL_MAX, LEVEL_MIN, TIERS } from '../tiers.js';
import type { SkillRank, Tier } from '../tiers.js';
import {
  RankingError,
  assertLevel,
  assertObject,
  assertTier,
  isRankingError,
  readOwnField,
} from './errors.js';

/** Linear rank index: BEGINNER 1 = 1 ... PRO 10 = 40 (FA-19: 4 tiers x 10 levels). */
export const RANK_INDEX_MIN = 1;
export const RANK_INDEX_MAX = TIERS.length * LEVEL_MAX;

/** Lowest and highest possible rank (FA-19 boundaries). */
export const LOWEST_SKILL_RANK: Readonly<SkillRank> = Object.freeze({
  tier: TIERS[0],
  level: LEVEL_MIN,
});
export const HIGHEST_SKILL_RANK: Readonly<SkillRank> = Object.freeze({
  tier: TIERS[TIERS.length - 1],
  level: LEVEL_MAX,
});

/**
 * Reads tier and level exactly once (own properties only), validates the copies and returns a
 * fresh rank built from them. Throws a RankingError for anything that is not a valid rank.
 */
function readSkillRank(value: unknown): SkillRank {
  assertObject('INVALID_RANK', 'rank', value);
  const tier = readOwnField('INVALID_TIER', 'rank', value, 'tier');
  const level = readOwnField('INVALID_LEVEL', 'rank', value, 'level');
  assertTier(tier);
  assertLevel(level);
  return { tier, level };
}

/** Throws a RankingError unless `value` is a rank with a known tier and an integer level 1-10. */
export function assertValidSkillRank(value: unknown): asserts value is SkillRank {
  readSkillRank(value);
}

/** True if `value` is a rank with a known tier and an integer level 1-10. */
export function isValidSkillRank(value: unknown): value is SkillRank {
  try {
    readSkillRank(value);
    return true;
  } catch (error) {
    // Only validation failures mean "invalid"; anything else (e.g. a throwing getter) propagates.
    if (isRankingError(error)) return false;
    throw error;
  }
}

/** Position of a tier, 0 (BEGINNER) to 3 (PRO). */
export function tierIndex(tier: Tier): number {
  assertTier(tier);
  return TIERS.indexOf(tier);
}

/** Converts a rank to its linear index 1-40. */
export function skillRankToIndex(rank: SkillRank): number {
  const { tier, level } = readSkillRank(rank);
  return TIERS.indexOf(tier) * LEVEL_MAX + level;
}

/** Converts a linear index 1-40 back to a rank. */
export function indexToSkillRank(index: number): SkillRank {
  if (!Number.isInteger(index) || index < RANK_INDEX_MIN || index > RANK_INDEX_MAX) {
    throw new RankingError(
      'INVALID_RANK_INDEX',
      `Rank index must be an integer from ${RANK_INDEX_MIN} to ${RANK_INDEX_MAX}, got ${String(index)}`,
      index,
    );
  }
  const zeroBased = index - 1;
  return {
    tier: TIERS[Math.floor(zeroBased / LEVEL_MAX)],
    level: (zeroBased % LEVEL_MAX) + 1,
  };
}

/** Orders two ranks: -1 if `a` is lower, 0 if equal, 1 if `a` is higher. */
export function compareSkillRanks(a: SkillRank, b: SkillRank): -1 | 0 | 1 {
  return Math.sign(skillRankToIndex(a) - skillRankToIndex(b)) as -1 | 0 | 1;
}

/** Start rank after an accepted (or adjusted) placement request: level 1 of the tier (FA-18, E7). */
export function initialRankForTier(tier: Tier): SkillRank {
  assertTier(tier);
  return { tier, level: LEVEL_MIN };
}
