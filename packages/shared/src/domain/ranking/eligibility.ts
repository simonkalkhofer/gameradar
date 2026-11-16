import type { ScaleType, SportMode } from '../enums.js';
import {
  assertFlag,
  assertObject,
  assertScaleType,
  assertSportMode,
  readOwnField,
} from './errors.js';

/** Which rating a confirmed game triggers. */
export const RATING_KINDS = Object.freeze(['LEVEL_RATING', 'ELO_UPDATE'] as const);
export type RatingKind = (typeof RATING_KINDS)[number];

/**
 * Why a game triggers no rating, in the order they are checked:
 * team sport (E1, E3) -> result not confirmed (FA-17, E6) -> a player not placed (E5).
 */
export const RATING_INELIGIBILITY_REASONS = Object.freeze([
  'TEAM_SPORT',
  'RESULT_NOT_CONFIRMED',
  'PLAYER_NOT_PLACED',
] as const);
export type RatingIneligibilityReason = (typeof RATING_INELIGIBILITY_REASONS)[number];

export type RatingEligibilityInput = {
  mode: SportMode;
  scaleType: ScaleType;
  /** True only when both sides agreed on the result (not open, not disputed). */
  resultConfirmed: boolean;
  /** True only when both persons have an accepted placement in this sport. */
  bothPlaced: boolean;
};

export type RatingEligibility =
  | { eligible: true; kind: RatingKind }
  | { eligible: false; kind: null; reason: RatingIneligibilityReason };

/**
 * Decides whether a game changes rankings: LEVEL_RATING (mutual opponent verdicts) for SOLO
 * level sports, ELO_UPDATE for SOLO ELO sports, otherwise none with a reason code.
 * Confirmed games always count for history/statistics; that is not decided here.
 */
export function determineRatingEligibility(input: RatingEligibilityInput): RatingEligibility {
  assertObject('INVALID_INPUT', 'input', input);
  // Every field is read exactly once (own properties only); only the copies are used below.
  const mode = readOwnField('INVALID_SPORT_MODE', 'input', input, 'mode');
  const scaleType = readOwnField('INVALID_SCALE_TYPE', 'input', input, 'scaleType');
  const resultConfirmed = readOwnField('INVALID_FLAG', 'input', input, 'resultConfirmed');
  const bothPlaced = readOwnField('INVALID_FLAG', 'input', input, 'bothPlaced');
  assertSportMode(mode);
  assertScaleType(scaleType);
  assertFlag('resultConfirmed', resultConfirmed);
  assertFlag('bothPlaced', bothPlaced);

  if (mode !== 'SOLO') return { eligible: false, kind: null, reason: 'TEAM_SPORT' };
  if (!resultConfirmed) return { eligible: false, kind: null, reason: 'RESULT_NOT_CONFIRMED' };
  if (!bothPlaced) return { eligible: false, kind: null, reason: 'PLAYER_NOT_PLACED' };
  return { eligible: true, kind: scaleType === 'ELO' ? 'ELO_UPDATE' : 'LEVEL_RATING' };
}
