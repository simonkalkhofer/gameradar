import { describe, expect, it } from 'vitest';
import * as shared from '../../index.js';
import { RANKING_ERROR_CODES, RankingError, isRankingError } from './errors.js';

describe('RankingError', () => {
  it('carries name, code, message and the offending value', () => {
    const error = new RankingError('INVALID_LEVEL', 'bad level', 11);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('RankingError');
    expect(error.code).toBe('INVALID_LEVEL');
    expect(error.message).toBe('bad level');
    expect(error.value).toBe(11);
  });

  it('formats the offending value in messages', () => {
    expect(() => shared.applyLevelVerdict({ tier: 'X' as never, level: 1 }, 'FITTING')).toThrow(
      'Unknown tier: "X"',
    );
    expect(() => shared.kFactorFor(-1)).toThrow('got -1');
    expect(() => shared.determineRatingEligibility(null as never)).toThrow('got null');
    expect(() => shared.determineRatingEligibility([] as never)).toThrow('got object');
  });

  it('isRankingError detects instances and structural copies (dual-package hazard)', () => {
    expect(isRankingError(new RankingError('INVALID_RATING', 'x'))).toBe(true);
    const foreignCopy = Object.assign(new Error('x'), {
      name: 'RankingError',
      code: 'INVALID_TIER',
    });
    expect(isRankingError(foreignCopy)).toBe(true);
    expect(isRankingError({ name: 'RankingError', code: 'SOMETHING_ELSE' })).toBe(false);
    expect(isRankingError({ name: 'TypeError', code: 'INVALID_TIER' })).toBe(false);
    expect(isRankingError(new Error('x'))).toBe(false);
    expect(isRankingError(null)).toBe(false);
    expect(isRankingError('RankingError')).toBe(false);
  });

  it('lists all codes', () => {
    expect(RANKING_ERROR_CODES).toContain('INVALID_LEVEL');
    expect(new Set(RANKING_ERROR_CODES).size).toBe(RANKING_ERROR_CODES.length);
  });
});

describe('package exports', () => {
  it('exposes the ranking API from the package entry point', () => {
    for (const name of [
      'RankingError',
      'isRankingError',
      'RANKING_ERROR_CODES',
      'skillRankToIndex',
      'indexToSkillRank',
      'isValidSkillRank',
      'assertValidSkillRank',
      'compareSkillRanks',
      'initialRankForTier',
      'applyLevelVerdict',
      'previewLevelVerdicts',
      'expectedScore',
      'kFactorFor',
      'rateEloGame',
      'previewEloOutcomes',
      'determineRatingEligibility',
    ]) {
      expect(shared).toHaveProperty(name);
    }
    // Internal assertion helpers stay private.
    expect(shared).not.toHaveProperty('assertTier');
  });
});
