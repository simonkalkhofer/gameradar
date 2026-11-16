import { LEVEL_VERDICTS, SCALE_TYPES, SPORT_MODES } from '../enums.js';
import type { LevelVerdict, ScaleType, SportMode } from '../enums.js';
import { ELO_MAX, ELO_MIN, LEVEL_MAX, LEVEL_MIN, TIERS } from '../tiers.js';
import type { Tier } from '../tiers.js';

/** Machine-readable codes for invalid input to the ranking logic. */
export const RANKING_ERROR_CODES = Object.freeze([
  'INVALID_TIER',
  'INVALID_LEVEL',
  'INVALID_RANK',
  'INVALID_RANK_INDEX',
  'INVALID_VERDICT',
  'INVALID_RATING',
  'INVALID_GAMES_PLAYED',
  'INVALID_OUTCOME',
  'INVALID_PLAYER',
  'INVALID_SPORT_MODE',
  'INVALID_SCALE_TYPE',
  'INVALID_FLAG',
  'INVALID_INPUT',
] as const);
export type RankingErrorCode = (typeof RANKING_ERROR_CODES)[number];

/**
 * Thrown for invalid input to any ranking function. Invalid input is a programming error
 * (callers validate user input with the zod schemas first), so the logic fails loudly instead
 * of returning a result the caller might forget to check.
 */
export class RankingError extends Error {
  override readonly name = 'RankingError';
  readonly code: RankingErrorCode;
  /** The offending value, for logging. */
  readonly value: unknown;

  constructor(code: RankingErrorCode, message: string, value?: unknown) {
    super(message);
    this.code = code;
    this.value = value;
  }
}

/**
 * Detects a RankingError, also one thrown by the other module copy (dual ESM/CJS package
 * hazard), where `instanceof RankingError` fails. Such a copy must carry the name, a known
 * code, and be an Error or at least look like one (string message and stack).
 */
export function isRankingError(error: unknown): error is RankingError {
  if (error instanceof RankingError) return true;
  if (typeof error !== 'object' || error === null) return false;
  const candidate = error as { name?: unknown; code?: unknown; message?: unknown; stack?: unknown };
  if (
    candidate.name !== 'RankingError' ||
    !(RANKING_ERROR_CODES as readonly unknown[]).includes(candidate.code)
  ) {
    return false;
  }
  return (
    error instanceof Error ||
    (typeof candidate.message === 'string' && typeof candidate.stack === 'string')
  );
}

/**
 * Reads a required field exactly once, accepting only own properties (no prototype lookup).
 * Callers validate the returned copy and never touch the field again.
 */
export function readOwnField(
  code: RankingErrorCode,
  objectName: string,
  object: Record<string, unknown>,
  key: string,
): unknown {
  if (!Object.hasOwn(object, key)) {
    throw new RankingError(code, `${objectName}.${key} is missing (own property required)`);
  }
  return object[key];
}

/** Guards the verdict table: a single step must be exactly -1, 0 or +1 (SRS 4.2.5). */
export function assertStepDelta(value: unknown): asserts value is -1 | 0 | 1 {
  if (value !== -1 && value !== 0 && value !== 1) {
    throw new RankingError(
      'INVALID_VERDICT',
      `Level step must be -1, 0 or 1, got ${show(value)}`,
      value,
    );
  }
}

function show(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean' || value == null) {
    return String(value);
  }
  return typeof value;
}

/** Strict membership test that does not look at the prototype (no `in` on records). */
function isOneOf<T extends string>(values: readonly T[], value: unknown): value is T {
  return (values as readonly unknown[]).includes(value);
}

export function assertTier(value: unknown): asserts value is Tier {
  if (!isOneOf(TIERS, value)) {
    throw new RankingError('INVALID_TIER', `Unknown tier: ${show(value)}`, value);
  }
}

export function assertLevel(value: unknown): asserts value is number {
  if (!Number.isInteger(value) || (value as number) < LEVEL_MIN || (value as number) > LEVEL_MAX) {
    throw new RankingError(
      'INVALID_LEVEL',
      `Level must be an integer from ${LEVEL_MIN} to ${LEVEL_MAX}, got ${show(value)}`,
      value,
    );
  }
}

export function assertVerdict(value: unknown): asserts value is LevelVerdict {
  if (!isOneOf(LEVEL_VERDICTS, value)) {
    throw new RankingError('INVALID_VERDICT', `Unknown level verdict: ${show(value)}`, value);
  }
}

export function assertEloRating(value: unknown): asserts value is number {
  if (!Number.isInteger(value) || (value as number) < ELO_MIN || (value as number) > ELO_MAX) {
    throw new RankingError(
      'INVALID_RATING',
      `ELO rating must be an integer from ${ELO_MIN} to ${ELO_MAX}, got ${show(value)}`,
      value,
    );
  }
}

export function assertGamesPlayed(value: unknown): asserts value is number {
  if (!Number.isSafeInteger(value) || (value as number) < 0) {
    throw new RankingError(
      'INVALID_GAMES_PLAYED',
      `gamesPlayed must be a non-negative integer, got ${show(value)}`,
      value,
    );
  }
}

export function assertSportMode(value: unknown): asserts value is SportMode {
  if (!isOneOf(SPORT_MODES, value)) {
    throw new RankingError('INVALID_SPORT_MODE', `Unknown sport mode: ${show(value)}`, value);
  }
}

export function assertScaleType(value: unknown): asserts value is ScaleType {
  if (!isOneOf(SCALE_TYPES, value)) {
    throw new RankingError('INVALID_SCALE_TYPE', `Unknown scale type: ${show(value)}`, value);
  }
}

export function assertFlag(name: string, value: unknown): asserts value is boolean {
  if (typeof value !== 'boolean') {
    throw new RankingError('INVALID_FLAG', `${name} must be a boolean, got ${show(value)}`, value);
  }
}

export function assertObject(
  code: RankingErrorCode,
  name: string,
  value: unknown,
): asserts value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new RankingError(code, `${name} must be an object, got ${show(value)}`, value);
  }
}
