import { describe, expect, it } from 'vitest';
import { placementRequestSchema } from './placement.js';
import { levelRatingSchema } from './rating.js';

const SPORT = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const USER = '3f2b8c1e-5d4a-4b6e-9a1c-2d7e8f9a0b1c';
const reason = 'Spiele seit 5 Jahren im Verein.'; // > 20 chars
const base = { sportId: SPORT, reason };

describe('placementRequestSchema (FA-18)', () => {
  it('accepts a tier request', () => {
    expect(placementRequestSchema.safeParse({ ...base, requestedTier: 'ADVANCED' }).success).toBe(
      true,
    );
  });

  it('accepts an ELO request', () => {
    expect(placementRequestSchema.safeParse({ ...base, startElo: 1500 }).success).toBe(true);
  });

  it('rejects neither tier nor ELO', () => {
    const result = placementRequestSchema.safeParse(base);
    expect(result.success).toBe(false);
    expect(!result.success && result.error.issues[0]?.message).toBe(
      'Bitte eine Stufe oder eine Start-ELO angeben.',
    );
  });

  it('rejects both tier and ELO', () => {
    const result = placementRequestSchema.safeParse({
      ...base,
      requestedTier: 'PRO',
      startElo: 1500,
    });
    expect(result.success).toBe(false);
    expect(!result.success && result.error.issues[0]?.path).toEqual(['startElo']);
  });

  it('checks the reason length 19/20/500/501', () => {
    const tier = { sportId: SPORT, requestedTier: 'BEGINNER' } as const;
    expect(placementRequestSchema.safeParse({ ...tier, reason: 'a'.repeat(19) }).success).toBe(
      false,
    );
    expect(placementRequestSchema.safeParse({ ...tier, reason: 'a'.repeat(20) }).success).toBe(
      true,
    );
    expect(placementRequestSchema.safeParse({ ...tier, reason: 'a'.repeat(500) }).success).toBe(
      true,
    );
    expect(placementRequestSchema.safeParse({ ...tier, reason: 'a'.repeat(501) }).success).toBe(
      false,
    );
  });

  it('trims the reason before counting', () => {
    const tier = { sportId: SPORT, requestedTier: 'BEGINNER' } as const;
    expect(
      placementRequestSchema.safeParse({ ...tier, reason: ' ' + 'a'.repeat(19) + ' ' }).success,
    ).toBe(false);
  });

  it('validates ELO bounds 99/100/3000/3001/1500.5', () => {
    expect(placementRequestSchema.safeParse({ ...base, startElo: 99 }).success).toBe(false);
    expect(placementRequestSchema.safeParse({ ...base, startElo: 100 }).success).toBe(true);
    expect(placementRequestSchema.safeParse({ ...base, startElo: 3000 }).success).toBe(true);
    expect(placementRequestSchema.safeParse({ ...base, startElo: 3001 }).success).toBe(false);
    expect(placementRequestSchema.safeParse({ ...base, startElo: 1500.5 }).success).toBe(false);
  });

  it('rejects an unknown tier and a bad sportId', () => {
    expect(placementRequestSchema.safeParse({ ...base, requestedTier: 'GOD' }).success).toBe(false);
    expect(
      placementRequestSchema.safeParse({ ...base, sportId: 'x', requestedTier: 'PRO' }).success,
    ).toBe(false);
  });
});

describe('levelRatingSchema (FA-19)', () => {
  const valid = { matchId: SPORT, ratedUserId: USER, verdict: 'FITTING' };

  it.each(['TOO_LOW', 'FITTING', 'TOO_HIGH'])('accepts verdict %s', (verdict) => {
    expect(levelRatingSchema.safeParse({ ...valid, verdict }).success).toBe(true);
  });

  it('rejects an unknown verdict and invalid ids', () => {
    expect(levelRatingSchema.safeParse({ ...valid, verdict: 'PLUS_TWO' }).success).toBe(false);
    expect(levelRatingSchema.safeParse({ ...valid, matchId: 'x' }).success).toBe(false);
    expect(levelRatingSchema.safeParse({ ...valid, ratedUserId: 'x' }).success).toBe(false);
  });
});
