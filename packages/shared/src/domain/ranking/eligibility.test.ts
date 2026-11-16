import { describe, expect, it } from 'vitest';
import { SCALE_TYPES, SPORT_MODES } from '../enums.js';
import type { ScaleType, SportMode } from '../enums.js';
import { DEFAULT_SPORTS, sportSupportsResults } from '../sports.js';
import { RankingError } from './errors.js';
import {
  RATING_INELIGIBILITY_REASONS,
  RATING_KINDS,
  determineRatingEligibility,
} from './eligibility.js';
import type {
  RatingEligibility,
  RatingEligibilityInput,
  RatingIneligibilityReason,
} from './eligibility.js';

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

const no = (reason: RatingIneligibilityReason): RatingEligibility => ({
  eligible: false,
  kind: null,
  reason,
});

/** Full truth table: mode x scaleType x resultConfirmed x bothPlaced = 16 rows. */
const TRUTH_TABLE: Array<[SportMode, ScaleType, boolean, boolean, RatingEligibility]> = [
  ['SOLO', 'LEVEL', true, true, { eligible: true, kind: 'LEVEL_RATING' }],
  ['SOLO', 'LEVEL', true, false, no('PLAYER_NOT_PLACED')],
  ['SOLO', 'LEVEL', false, true, no('RESULT_NOT_CONFIRMED')],
  ['SOLO', 'LEVEL', false, false, no('RESULT_NOT_CONFIRMED')],
  ['SOLO', 'ELO', true, true, { eligible: true, kind: 'ELO_UPDATE' }],
  ['SOLO', 'ELO', true, false, no('PLAYER_NOT_PLACED')],
  ['SOLO', 'ELO', false, true, no('RESULT_NOT_CONFIRMED')],
  ['SOLO', 'ELO', false, false, no('RESULT_NOT_CONFIRMED')],
  ['TEAM', 'LEVEL', true, true, no('TEAM_SPORT')],
  ['TEAM', 'LEVEL', true, false, no('TEAM_SPORT')],
  ['TEAM', 'LEVEL', false, true, no('TEAM_SPORT')],
  ['TEAM', 'LEVEL', false, false, no('TEAM_SPORT')],
  ['TEAM', 'ELO', true, true, no('TEAM_SPORT')],
  ['TEAM', 'ELO', true, false, no('TEAM_SPORT')],
  ['TEAM', 'ELO', false, true, no('TEAM_SPORT')],
  ['TEAM', 'ELO', false, false, no('TEAM_SPORT')],
];

describe('determineRatingEligibility (E1, E3, E5, FA-17)', () => {
  it('lists the kinds and reasons', () => {
    expect(RATING_KINDS).toEqual(['LEVEL_RATING', 'ELO_UPDATE']);
    expect(RATING_INELIGIBILITY_REASONS).toEqual([
      'TEAM_SPORT',
      'RESULT_NOT_CONFIRMED',
      'PLAYER_NOT_PLACED',
    ]);
  });

  it('truth table covers every combination exactly once', () => {
    const keys = new Set(TRUTH_TABLE.map(([m, s, c, p]) => `${m}|${s}|${c}|${p}`));
    expect(keys.size).toBe(SPORT_MODES.length * SCALE_TYPES.length * 2 * 2);
  });

  it.each(TRUTH_TABLE)(
    'mode %s, scale %s, confirmed %s, both placed %s',
    (mode, scaleType, resultConfirmed, bothPlaced, expected) => {
      expect(determineRatingEligibility({ mode, scaleType, resultConfirmed, bothPlaced })).toEqual(
        expected,
      );
    },
  );

  it('agrees with sportSupportsResults for the default sports', () => {
    for (const sport of DEFAULT_SPORTS) {
      const result = determineRatingEligibility({
        mode: sport.mode,
        scaleType: sport.scaleType,
        resultConfirmed: true,
        bothPlaced: true,
      });
      expect(result.eligible).toBe(sportSupportsResults(sport));
    }
    const chess = DEFAULT_SPORTS.find((s) => s.key === 'chess')!;
    const tableTennis = DEFAULT_SPORTS.find((s) => s.key === 'table_tennis')!;
    expect(
      determineRatingEligibility({ ...chess, resultConfirmed: true, bothPlaced: true }).kind,
    ).toBe('ELO_UPDATE');
    expect(
      determineRatingEligibility({ ...tableTennis, resultConfirmed: true, bothPlaced: true }).kind,
    ).toBe('LEVEL_RATING');
  });
});

describe('determineRatingEligibility: invalid input', () => {
  const valid: RatingEligibilityInput = {
    mode: 'SOLO',
    scaleType: 'LEVEL',
    resultConfirmed: true,
    bothPlaced: true,
  };

  it.each<[Partial<Record<keyof RatingEligibilityInput, unknown>>, string]>([
    [{ mode: 'DUO' }, 'INVALID_SPORT_MODE'],
    [{ mode: 'solo' }, 'INVALID_SPORT_MODE'],
    [{ mode: undefined }, 'INVALID_SPORT_MODE'],
    [{ scaleType: 'POINTS' }, 'INVALID_SCALE_TYPE'],
    [{ scaleType: null }, 'INVALID_SCALE_TYPE'],
    [{ resultConfirmed: 'yes' }, 'INVALID_FLAG'],
    [{ resultConfirmed: 1 }, 'INVALID_FLAG'],
    [{ resultConfirmed: undefined }, 'INVALID_FLAG'],
    [{ bothPlaced: 0 }, 'INVALID_FLAG'],
    [{ bothPlaced: null }, 'INVALID_FLAG'],
  ])('rejects %j with %s', (override, code) => {
    expectRankingError(
      () => determineRatingEligibility({ ...valid, ...override } as RatingEligibilityInput),
      code,
    );
  });

  it.each([null, undefined, 'SOLO', [], 1])('rejects input %j', (input) => {
    expectRankingError(
      () => determineRatingEligibility(input as unknown as RatingEligibilityInput),
      'INVALID_INPUT',
    );
  });
});
