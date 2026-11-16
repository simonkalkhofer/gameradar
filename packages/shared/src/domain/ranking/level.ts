import { LEVEL_VERDICT_DELTA } from '../enums.js';
import type { LevelVerdict } from '../enums.js';
import type { SkillRank } from '../tiers.js';
import { assertStepDelta, assertVerdict } from './errors.js';
import { RANK_INDEX_MAX, RANK_INDEX_MIN, indexToSkillRank, skillRankToIndex } from './rank.js';

export type TierChange = 'PROMOTION' | 'DEMOTION';

/** Outcome of applying one opponent verdict to a rank (FA-19, TS-09). */
export type LevelVerdictResult = {
  verdict: LevelVerdict;
  previousRank: SkillRank;
  newRank: SkillRank;
  /** Change the verdict asked for (+1 / 0 / -1). */
  requestedDelta: -1 | 0 | 1;
  /** Change actually applied; differs from `requestedDelta` only at the boundaries. */
  delta: -1 | 0 | 1;
  changed: boolean;
  /** True when the rank moved into another tier (frontend shows an animation). */
  tierChanged: boolean;
  tierChange: TierChange | null;
  /** True when a +1 at PRO 10 or a -1 at BEGINNER 1 was absorbed by the boundary. */
  clampedAtBoundary: boolean;
};

/**
 * Applies one opponent verdict: TOO_LOW +1, FITTING 0, TOO_HIGH -1 rank, crossing tiers
 * (BEGINNER 10 + 1 = ADVANCED 1) and stopping at BEGINNER 1 / PRO 10.
 * Throws RankingError for an invalid rank or verdict. Pure: the input is not modified.
 */
export function applyLevelVerdict(rank: SkillRank, verdict: LevelVerdict): LevelVerdictResult {
  const previousIndex = skillRankToIndex(rank);
  assertVerdict(verdict);

  const requestedDelta: unknown = LEVEL_VERDICT_DELTA[verdict];
  // The table is frozen; this guard keeps a future edit from producing steps other than +-1/0.
  assertStepDelta(requestedDelta);
  const newIndex = Math.min(
    RANK_INDEX_MAX,
    Math.max(RANK_INDEX_MIN, previousIndex + requestedDelta),
  );
  const delta = (newIndex - previousIndex) as -1 | 0 | 1;

  const previousRank = indexToSkillRank(previousIndex);
  const newRank = indexToSkillRank(newIndex);
  const tierChanged = previousRank.tier !== newRank.tier;

  return {
    verdict,
    previousRank,
    newRank,
    requestedDelta,
    delta,
    changed: delta !== 0,
    tierChanged,
    tierChange: tierChanged ? (delta > 0 ? 'PROMOTION' : 'DEMOTION') : null,
    clampedAtBoundary: delta !== requestedDelta,
  };
}

/** Result of every possible verdict for a rank, e.g. for a preview before the opponent rates. */
export function previewLevelVerdicts(rank: SkillRank): Record<LevelVerdict, LevelVerdictResult> {
  return {
    TOO_LOW: applyLevelVerdict(rank, 'TOO_LOW'),
    FITTING: applyLevelVerdict(rank, 'FITTING'),
    TOO_HIGH: applyLevelVerdict(rank, 'TOO_HIGH'),
  };
}
