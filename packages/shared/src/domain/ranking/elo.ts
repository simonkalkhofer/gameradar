import { ELO_MAX, ELO_MIN } from '../tiers.js';
import {
  RankingError,
  assertEloRating,
  assertGamesPlayed,
  assertObject,
  readOwnField,
} from './errors.js';

/** K-factor while a person has fewer than ELO_PROVISIONAL_GAMES rated games, then afterwards (E13). */
export const ELO_K_FACTOR_PROVISIONAL = 32;
export const ELO_K_FACTOR_ESTABLISHED = 16;
/** Number of rated games that use the provisional K-factor (games 1-30). */
export const ELO_PROVISIONAL_GAMES = 30;
/** Rating difference that corresponds to 10:1 expected odds in the ELO formula. */
export const ELO_SCALE = 400;

export type EloKFactor = typeof ELO_K_FACTOR_PROVISIONAL | typeof ELO_K_FACTOR_ESTABLISHED;

export const ELO_OUTCOMES = Object.freeze(['A_WINS', 'B_WINS', 'DRAW'] as const);
export type EloOutcome = (typeof ELO_OUTCOMES)[number];

/** Score of one side: 1 win, 0.5 draw, 0 loss. */
export type EloScore = 0 | 0.5 | 1;

/** Which bound capped a rating, if any. */
export type EloClamp = 'MIN' | 'MAX';

/**
 * Expected score of a player rated `rating` against `opponentRating`:
 * E = 1 / (1 + 10^((opponent - rating) / 400)).
 *
 * Computed for the stronger side and mirrored for the weaker one, so that
 * `expectedScore(a, b) + expectedScore(b, a) === 1` holds exactly in floating point.
 */
export function expectedScore(rating: number, opponentRating: number): number {
  assertEloRating(rating);
  assertEloRating(opponentRating);
  const stronger = 1 / (1 + 10 ** (-Math.abs(rating - opponentRating) / ELO_SCALE));
  return rating >= opponentRating ? stronger : 1 - stronger;
}

/**
 * K-factor of a person who has already played `gamesPlayed` rated games (before this game):
 * 0-29 -> 32 (this is game 1-30), 30+ -> 16 (E13).
 *
 * `gamesPlayed` counts this person's ELO-RATED games in this sport only (E16): confirmed games
 * where both persons were placed. Unrated games (open, disputed, a player not placed) do not
 * count. A rated game counts even if its change was clamped at 100/3000. The counter keeps
 * running when an admin assigns a new start rating.
 */
export function kFactorFor(gamesPlayed: number): EloKFactor {
  assertGamesPlayed(gamesPlayed);
  return gamesPlayed < ELO_PROVISIONAL_GAMES ? ELO_K_FACTOR_PROVISIONAL : ELO_K_FACTOR_ESTABLISHED;
}

/**
 * Rounds half away from zero, so that round(-x) === -round(x). `Math.round` rounds halves up
 * (Math.round(-0.5) is -0, Math.round(-2.5) is -2), which would make a loser's delta differ
 * from the winner's. Never returns -0.
 */
export function roundHalfAwayFromZero(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RankingError('INVALID_INPUT', `Cannot round ${String(value)}`, value);
  }
  const rounded = Math.sign(value) * Math.round(Math.abs(value));
  return rounded === 0 ? 0 : rounded;
}

/** Score of side A for an outcome. */
export function scoreForA(outcome: EloOutcome): EloScore {
  switch (outcome) {
    case 'A_WINS':
      return 1;
    case 'DRAW':
      return 0.5;
    case 'B_WINS':
      return 0;
    default:
      throw new RankingError('INVALID_OUTCOME', `Unknown outcome: ${String(outcome)}`, outcome);
  }
}

export type EloPlayerInput = {
  /** Current rating, integer 100-3000. */
  rating: number;
  /** Number of rated (ELO-changing) games before this one, integer >= 0. */
  gamesPlayed: number;
};

export type EloGameInput = {
  a: EloPlayerInput;
  b: EloPlayerInput;
  outcome: EloOutcome;
};

export type EloPlayerResult = {
  previousRating: number;
  newRating: number;
  /** Applied change: newRating - previousRating (after rounding and clamping). */
  delta: number;
  /** Unrounded change K * (S - E), for logging. */
  rawDelta: number;
  /** Rounded change before clamping. */
  roundedDelta: number;
  kFactor: EloKFactor;
  expectedScore: number;
  score: EloScore;
  /** True when the rating hit 100 or 3000 and the rounded change was cut. */
  clamped: boolean;
  clampedAt: EloClamp | null;
};

export type EloGameResult = {
  outcome: EloOutcome;
  a: EloPlayerResult;
  b: EloPlayerResult;
};

function validatePlayer(name: string, player: unknown): EloPlayerInput {
  assertObject('INVALID_PLAYER', name, player);
  const rating = readOwnField('INVALID_RATING', name, player, 'rating');
  const gamesPlayed = readOwnField('INVALID_GAMES_PLAYED', name, player, 'gamesPlayed');
  assertEloRating(rating);
  assertGamesPlayed(gamesPlayed);
  return { rating, gamesPlayed };
}

function playerResult(
  player: EloPlayerInput,
  expected: number,
  score: EloScore,
  surplus: number,
): EloPlayerResult {
  const kFactor = kFactorFor(player.gamesPlayed);
  // "+ 0" turns -0 (negated zero surplus) into 0.
  const rawDelta = kFactor * surplus + 0;
  const roundedDelta = roundHalfAwayFromZero(rawDelta);
  const unclamped = player.rating + roundedDelta;
  const clampedAt: EloClamp | null =
    unclamped < ELO_MIN ? 'MIN' : unclamped > ELO_MAX ? 'MAX' : null;
  const newRating = Math.min(ELO_MAX, Math.max(ELO_MIN, unclamped));
  return {
    previousRating: player.rating,
    newRating,
    delta: newRating - player.rating,
    rawDelta,
    roundedDelta,
    kFactor,
    expectedScore: expected,
    score,
    clamped: clampedAt !== null,
    clampedAt,
  };
}

/**
 * Rates one confirmed chess game between A and B (FA-20, E13, TS-09a). Each person uses their
 * own K-factor. New rating = clamp(R + roundHalfAwayFromZero(K * (S - E)), 100, 3000).
 *
 * The score surplus S - E is computed once (for A) and negated for B, so the result is exactly
 * mirror-symmetric when A and B are swapped and, with equal K and no clamping, zero-sum.
 * Throws RankingError for invalid input. Pure: the input is not modified.
 */
export function rateEloGame(input: EloGameInput): EloGameResult {
  assertObject('INVALID_INPUT', 'input', input);
  // Every field is read exactly once; only the validated copies are used below.
  const a = validatePlayer('a', readOwnField('INVALID_PLAYER', 'input', input, 'a'));
  const b = validatePlayer('b', readOwnField('INVALID_PLAYER', 'input', input, 'b'));
  const outcome = readOwnField('INVALID_OUTCOME', 'input', input, 'outcome') as EloOutcome;
  const scoreA = scoreForA(outcome);
  const scoreB = (1 - scoreA) as EloScore;

  const expectedA = expectedScore(a.rating, b.rating);
  const expectedB = expectedScore(b.rating, a.rating);
  // E_A + E_B === 1 exactly, so S_A - E_A is computed without rounding error (Sterbenz lemma)
  // and B's surplus is its exact negation; swapping A and B yields bit-identical numbers.
  const surplusA = scoreA - expectedA;
  const surplusB = -surplusA;

  return {
    outcome,
    a: playerResult(a, expectedA, scoreA, surplusA),
    b: playerResult(b, expectedB, scoreB, surplusB),
  };
}

/** Result of every possible outcome, e.g. to show "win +x / draw +y / loss -z" beforehand. */
export function previewEloOutcomes(
  a: EloPlayerInput,
  b: EloPlayerInput,
): Record<EloOutcome, EloGameResult> {
  return {
    A_WINS: rateEloGame({ a, b, outcome: 'A_WINS' }),
    B_WINS: rateEloGame({ a, b, outcome: 'B_WINS' }),
    DRAW: rateEloGame({ a, b, outcome: 'DRAW' }),
  };
}
