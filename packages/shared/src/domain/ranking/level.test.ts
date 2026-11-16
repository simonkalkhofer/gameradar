import { describe, expect, it } from 'vitest';
import { LEVEL_VERDICTS } from '../enums.js';
import type { LevelVerdict } from '../enums.js';
import type { SkillRank, Tier } from '../tiers.js';
import { RankingError } from './errors.js';
import { applyLevelVerdict, previewLevelVerdicts } from './level.js';
import { RANK_INDEX_MAX, RANK_INDEX_MIN, indexToSkillRank, skillRankToIndex } from './rank.js';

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

const r = (tier: Tier, level: number): SkillRank => ({ tier, level });

describe('TS-09: level steps with tier changes (FA-19)', () => {
  it('TS-09: ADVANCED 5 + TOO_LOW -> ADVANCED 6, then FITTING stays 6, then TOO_HIGH -> ADVANCED 5', () => {
    const step1 = applyLevelVerdict(r('ADVANCED', 5), 'TOO_LOW');
    expect(step1.newRank).toEqual(r('ADVANCED', 6));
    expect(step1).toMatchObject({ delta: 1, changed: true, tierChanged: false });

    const step2 = applyLevelVerdict(step1.newRank, 'FITTING');
    expect(step2.newRank).toEqual(r('ADVANCED', 6));
    expect(step2).toMatchObject({ delta: 0, changed: false, clampedAtBoundary: false });

    const step3 = applyLevelVerdict(step2.newRank, 'TOO_HIGH');
    expect(step3.newRank).toEqual(r('ADVANCED', 5));
    expect(step3).toMatchObject({ delta: -1, changed: true, tierChanged: false });
  });

  it('TS-09: BEGINNER 10 + TOO_LOW -> ADVANCED 1 (promotion)', () => {
    expect(applyLevelVerdict(r('BEGINNER', 10), 'TOO_LOW')).toEqual({
      verdict: 'TOO_LOW',
      previousRank: r('BEGINNER', 10),
      newRank: r('ADVANCED', 1),
      requestedDelta: 1,
      delta: 1,
      changed: true,
      tierChanged: true,
      tierChange: 'PROMOTION',
      clampedAtBoundary: false,
    });
  });

  it('TS-09: ADVANCED 1 + TOO_HIGH -> BEGINNER 10 (demotion)', () => {
    expect(applyLevelVerdict(r('ADVANCED', 1), 'TOO_HIGH')).toEqual({
      verdict: 'TOO_HIGH',
      previousRank: r('ADVANCED', 1),
      newRank: r('BEGINNER', 10),
      requestedDelta: -1,
      delta: -1,
      changed: true,
      tierChanged: true,
      tierChange: 'DEMOTION',
      clampedAtBoundary: false,
    });
  });

  it('TS-09: PRO 10 + TOO_LOW stays PRO 10 (upper boundary)', () => {
    expect(applyLevelVerdict(r('PRO', 10), 'TOO_LOW')).toEqual({
      verdict: 'TOO_LOW',
      previousRank: r('PRO', 10),
      newRank: r('PRO', 10),
      requestedDelta: 1,
      delta: 0,
      changed: false,
      tierChanged: false,
      tierChange: null,
      clampedAtBoundary: true,
    });
  });

  it('TS-09: BEGINNER 1 + TOO_HIGH stays BEGINNER 1 (lower boundary)', () => {
    expect(applyLevelVerdict(r('BEGINNER', 1), 'TOO_HIGH')).toEqual({
      verdict: 'TOO_HIGH',
      previousRank: r('BEGINNER', 1),
      newRank: r('BEGINNER', 1),
      requestedDelta: -1,
      delta: 0,
      changed: false,
      tierChanged: false,
      tierChange: null,
      clampedAtBoundary: true,
    });
  });
});

describe('level verdicts: all tier boundaries', () => {
  const boundaries: Array<[Tier, Tier]> = [
    ['BEGINNER', 'ADVANCED'],
    ['ADVANCED', 'VERY_GOOD'],
    ['VERY_GOOD', 'PRO'],
  ];

  it.each(boundaries)('%s 10 + TOO_LOW -> %s 1 and back with TOO_HIGH', (lower, upper) => {
    const up = applyLevelVerdict(r(lower, 10), 'TOO_LOW');
    expect(up.newRank).toEqual(r(upper, 1));
    expect(up).toMatchObject({ tierChanged: true, tierChange: 'PROMOTION', delta: 1 });

    const down = applyLevelVerdict(r(upper, 1), 'TOO_HIGH');
    expect(down.newRank).toEqual(r(lower, 10));
    expect(down).toMatchObject({ tierChanged: true, tierChange: 'DEMOTION', delta: -1 });
  });

  it('FITTING never changes a rank, even at the boundaries', () => {
    for (const rank of [r('BEGINNER', 1), r('PRO', 10), r('ADVANCED', 10)]) {
      expect(applyLevelVerdict(rank, 'FITTING')).toMatchObject({
        newRank: rank,
        delta: 0,
        requestedDelta: 0,
        changed: false,
        tierChanged: false,
        clampedAtBoundary: false,
      });
    }
  });
});

describe('level verdicts: invariants over all 40 ranks x 3 verdicts', () => {
  it('keeps the index in 1-40, |delta| <= 1, consistent flags, and does not mutate the input', () => {
    let checked = 0;
    for (let index = RANK_INDEX_MIN; index <= RANK_INDEX_MAX; index++) {
      for (const verdict of LEVEL_VERDICTS) {
        const rank = indexToSkillRank(index);
        const snapshot = { ...rank };
        const result = applyLevelVerdict(rank, verdict);
        const newIndex = skillRankToIndex(result.newRank);

        expect(rank).toEqual(snapshot);
        expect(result.previousRank).toEqual(rank);
        expect(result.previousRank).not.toBe(rank);
        expect(newIndex).toBeGreaterThanOrEqual(1);
        expect(newIndex).toBeLessThanOrEqual(40);
        expect(Math.abs(result.delta)).toBeLessThanOrEqual(1);
        expect(newIndex - index).toBe(result.delta);
        expect(result.changed).toBe(result.delta !== 0);
        expect(result.tierChanged).toBe(result.newRank.tier !== rank.tier);
        expect(result.tierChange === null).toBe(!result.tierChanged);

        const atTop = index === RANK_INDEX_MAX && verdict === 'TOO_LOW';
        const atBottom = index === RANK_INDEX_MIN && verdict === 'TOO_HIGH';
        expect(result.clampedAtBoundary).toBe(atTop || atBottom);
        expect(result.delta).toBe(atTop || atBottom ? 0 : result.requestedDelta);

        // A tier change happens exactly when crossing level 10 -> 1 or 1 -> 10.
        const crossesUp = verdict === 'TOO_LOW' && rank.level === 10 && !atTop;
        const crossesDown = verdict === 'TOO_HIGH' && rank.level === 1 && !atBottom;
        expect(result.tierChanged).toBe(crossesUp || crossesDown);
        checked++;
      }
    }
    expect(checked).toBe(120);
  });

  it('+1 followed by -1 (and -1 followed by +1) returns to the start, except at the boundaries', () => {
    for (let index = RANK_INDEX_MIN; index <= RANK_INDEX_MAX; index++) {
      const start = indexToSkillRank(index);
      const upDown = applyLevelVerdict(applyLevelVerdict(start, 'TOO_LOW').newRank, 'TOO_HIGH');
      const downUp = applyLevelVerdict(applyLevelVerdict(start, 'TOO_HIGH').newRank, 'TOO_LOW');
      if (index === RANK_INDEX_MAX) {
        expect(upDown.newRank).toEqual(r('PRO', 9));
      } else {
        expect(upDown.newRank).toEqual(start);
      }
      if (index === RANK_INDEX_MIN) {
        expect(downUp.newRank).toEqual(r('BEGINNER', 2));
      } else {
        expect(downUp.newRank).toEqual(start);
      }
    }
  });

  it('walks from BEGINNER 1 to PRO 10 in exactly 39 TOO_LOW steps and back in 39 TOO_HIGH steps', () => {
    let rank = r('BEGINNER', 1);
    let promotions = 0;
    for (let i = 0; i < 39; i++) {
      const result = applyLevelVerdict(rank, 'TOO_LOW');
      if (result.tierChange === 'PROMOTION') promotions++;
      rank = result.newRank;
    }
    expect(rank).toEqual(r('PRO', 10));
    expect(promotions).toBe(3);
    expect(applyLevelVerdict(rank, 'TOO_LOW').changed).toBe(false);

    let demotions = 0;
    for (let i = 0; i < 39; i++) {
      const result = applyLevelVerdict(rank, 'TOO_HIGH');
      if (result.tierChange === 'DEMOTION') demotions++;
      rank = result.newRank;
    }
    expect(rank).toEqual(r('BEGINNER', 1));
    expect(demotions).toBe(3);
  });
});

describe('previewLevelVerdicts', () => {
  it('returns the result of every verdict', () => {
    const preview = previewLevelVerdicts(r('VERY_GOOD', 10));
    expect(preview.TOO_LOW.newRank).toEqual(r('PRO', 1));
    expect(preview.FITTING.newRank).toEqual(r('VERY_GOOD', 10));
    expect(preview.TOO_HIGH.newRank).toEqual(r('VERY_GOOD', 9));
  });

  it('rejects an invalid rank', () => {
    expectRankingError(() => previewLevelVerdicts(r('ADVANCED', 0)), 'INVALID_LEVEL');
  });
});

describe('applyLevelVerdict: invalid input', () => {
  it.each<[unknown, string]>([
    [{ tier: 'ADVANCED', level: 0 }, 'INVALID_LEVEL'],
    [{ tier: 'ADVANCED', level: 11 }, 'INVALID_LEVEL'],
    [{ tier: 'ADVANCED', level: 5.5 }, 'INVALID_LEVEL'],
    [{ tier: 'ADVANCED', level: Number.NaN }, 'INVALID_LEVEL'],
    [{ tier: 'GRANDMASTER', level: 5 }, 'INVALID_TIER'],
    [null, 'INVALID_RANK'],
    ['ADVANCED', 'INVALID_RANK'],
  ])('rejects rank %j with %s', (rank, code) => {
    expectRankingError(() => applyLevelVerdict(rank as SkillRank, 'TOO_LOW'), code);
  });

  it.each(['SUPER', 'too_low', '', null, undefined, 1, 'toString', '__proto__'])(
    'rejects verdict %j',
    (verdict) => {
      expectRankingError(
        () => applyLevelVerdict(r('ADVANCED', 5), verdict as LevelVerdict),
        'INVALID_VERDICT',
      );
    },
  );
});
