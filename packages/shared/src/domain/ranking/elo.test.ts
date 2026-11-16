import { describe, expect, it } from 'vitest';
import { ELO_MAX, ELO_MIN } from '../tiers.js';
import { RankingError } from './errors.js';
import {
  ELO_K_FACTOR_ESTABLISHED,
  ELO_K_FACTOR_PROVISIONAL,
  ELO_OUTCOMES,
  ELO_PROVISIONAL_GAMES,
  expectedScore,
  kFactorFor,
  previewEloOutcomes,
  rateEloGame,
  roundHalfAwayFromZero,
  scoreForA,
} from './elo.js';
import type { EloGameInput, EloGameResult, EloOutcome } from './elo.js';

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

function game(
  ratingA: number,
  ratingB: number,
  outcome: EloOutcome,
  gamesA = 0,
  gamesB = 0,
): EloGameResult {
  return rateEloGame({
    a: { rating: ratingA, gamesPlayed: gamesA },
    b: { rating: ratingB, gamesPlayed: gamesB },
    outcome,
  });
}

const MIRROR: Record<EloOutcome, EloOutcome> = { A_WINS: 'B_WINS', B_WINS: 'A_WINS', DRAW: 'DRAW' };

/** Ratings that cover the bounds, near-bounds and typical values. */
const SAMPLE_RATINGS = [
  100, 101, 115, 150, 777, 1200, 1499, 1500, 1501, 2000, 2950, 2985, 2999, 3000,
];
const SAMPLE_GAMES = [0, 29, 30, 500];

describe('TS-09a: chess ELO (FA-20, E13)', () => {
  it('TS-09a: 1500 beats 1500 with K = 32 -> 1516 and 1484', () => {
    const result = game(1500, 1500, 'A_WINS');
    expect(result.a.newRating).toBe(1516);
    expect(result.b.newRating).toBe(1484);
    expect(result.a).toMatchObject({
      previousRating: 1500,
      delta: 16,
      rawDelta: 16,
      roundedDelta: 16,
      kFactor: 32,
      expectedScore: 0.5,
      score: 1,
      clamped: false,
      clampedAt: null,
    });
    expect(result.b).toMatchObject({ delta: -16, kFactor: 32, score: 0, expectedScore: 0.5 });
  });
});

describe('expectedScore', () => {
  it('is 0.5 for equal ratings and 10/11 vs 1/11 at a 400-point gap', () => {
    expect(expectedScore(1500, 1500)).toBe(0.5);
    expect(expectedScore(1900, 1500)).toBeCloseTo(10 / 11, 15);
    expect(expectedScore(1500, 1900)).toBeCloseTo(1 / 11, 15);
  });

  it('is strictly between 0 and 1, monotonic, and E(a,b) + E(b,a) === 1 exactly', () => {
    for (let a = ELO_MIN; a <= ELO_MAX; a += 37) {
      let previous = Number.POSITIVE_INFINITY;
      for (let b = ELO_MIN; b <= ELO_MAX; b += 41) {
        const e = expectedScore(a, b);
        expect(e).toBeGreaterThan(0);
        expect(e).toBeLessThan(1);
        expect(e).toBeLessThan(previous);
        expect(e + expectedScore(b, a)).toBe(1);
        previous = e;
      }
    }
  });

  it.each([99, 3001, 1500.5, Number.NaN, '1500', null])('rejects rating %j', (value) => {
    expectRankingError(() => expectedScore(value as number, 1500), 'INVALID_RATING');
    expectRankingError(() => expectedScore(1500, value as number), 'INVALID_RATING');
  });
});

describe('kFactorFor', () => {
  it('uses 32 for the first 30 rated games (gamesPlayed 0-29), then 16', () => {
    expect(ELO_PROVISIONAL_GAMES).toBe(30);
    expect(kFactorFor(0)).toBe(ELO_K_FACTOR_PROVISIONAL);
    expect(kFactorFor(1)).toBe(32);
    expect(kFactorFor(29)).toBe(32);
    expect(kFactorFor(30)).toBe(ELO_K_FACTOR_ESTABLISHED);
    expect(kFactorFor(30)).toBe(16);
    expect(kFactorFor(31)).toBe(16);
    expect(kFactorFor(10_000)).toBe(16);
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 53, '3', null, undefined])(
    'rejects gamesPlayed %j',
    (value) => {
      expectRankingError(() => kFactorFor(value as number), 'INVALID_GAMES_PLAYED');
    },
  );
});

describe('rounding', () => {
  it('documents Math.round: halves round up, so negative halves are not mirrored', () => {
    expect(Math.round(2.5)).toBe(3);
    expect(Math.round(-2.5)).toBe(-2);
    expect(Object.is(Math.round(-0.5), -0)).toBe(true);
    expect(Object.is(Math.round(-0.4), -0)).toBe(true);
  });

  it('roundHalfAwayFromZero is symmetric and never returns -0', () => {
    expect(roundHalfAwayFromZero(2.5)).toBe(3);
    expect(roundHalfAwayFromZero(-2.5)).toBe(-3);
    expect(roundHalfAwayFromZero(0.5)).toBe(1);
    expect(roundHalfAwayFromZero(-0.5)).toBe(-1);
    expect(roundHalfAwayFromZero(1.4999)).toBe(1);
    expect(roundHalfAwayFromZero(-1.4999)).toBe(-1);
    expect(roundHalfAwayFromZero(15.6)).toBe(16);
    expect(Object.is(roundHalfAwayFromZero(-0.4), 0)).toBe(true);
    expect(Object.is(roundHalfAwayFromZero(-0), 0)).toBe(true);
    for (let x = -40; x <= 40; x += 0.25) {
      expect(roundHalfAwayFromZero(-x)).toBe(-roundHalfAwayFromZero(x) || 0);
    }
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    'roundHalfAwayFromZero rejects %j',
    (value) => {
      expectRankingError(() => roundHalfAwayFromZero(value), 'INVALID_INPUT');
    },
  );

  it('no valid input yields a raw change within 1e-5 of x.5, so the rounding mode never decides in practice', () => {
    let minDistance = 1;
    for (let diff = ELO_MIN - ELO_MAX; diff <= ELO_MAX - ELO_MIN; diff++) {
      const a = diff >= 0 ? ELO_MIN + diff : ELO_MIN;
      const b = diff >= 0 ? ELO_MIN : ELO_MIN - diff;
      for (const outcome of ELO_OUTCOMES) {
        for (const games of [0, 30]) {
          const { rawDelta } = game(a, b, outcome, games, games).a;
          const fraction = Math.abs(rawDelta - Math.trunc(rawDelta));
          minDistance = Math.min(minDistance, Math.abs(fraction - 0.5));
        }
      }
    }
    // Closest case (measured): difference 163, K = 16, win -> 11.50011.
    expect(minDistance).toBeGreaterThan(1e-5);
  });
});

describe('rateEloGame', () => {
  it('a draw between equal ratings changes nothing (and yields +0, not -0)', () => {
    for (const games of [0, 30]) {
      const result = game(1500, 1500, 'DRAW', games, games);
      expect(result.a.newRating).toBe(1500);
      expect(result.b.newRating).toBe(1500);
      expect(Object.is(result.a.delta, 0)).toBe(true);
      expect(Object.is(result.b.delta, 0)).toBe(true);
      expect(result.a.score).toBe(0.5);
    }
  });

  it('favourite wins: small gain; favourite loses: large loss; draw: favourite loses a little', () => {
    // E(1800 vs 1400) = 1 / (1 + 10^-1) = 0.90909..., K = 32
    const win = game(1800, 1400, 'A_WINS');
    expect(win.a.rawDelta).toBeCloseTo(32 / 11, 12);
    expect([win.a.newRating, win.b.newRating]).toEqual([1803, 1397]);

    const loss = game(1800, 1400, 'B_WINS');
    expect(loss.a.rawDelta).toBeCloseTo(-320 / 11, 12);
    expect([loss.a.newRating, loss.b.newRating]).toEqual([1771, 1429]);

    const draw = game(1800, 1400, 'DRAW');
    expect(draw.a.rawDelta).toBeCloseTo(-32 * (0.5 - 1 / 11), 12);
    expect([draw.a.newRating, draw.b.newRating]).toEqual([1787, 1413]);
  });

  it('switches the K-factor exactly between gamesPlayed 29 and 30', () => {
    expect(game(1500, 1500, 'A_WINS', 29, 29).a).toMatchObject({ kFactor: 32, delta: 16 });
    expect(game(1500, 1500, 'A_WINS', 30, 30).a).toMatchObject({ kFactor: 16, delta: 8 });
    expect(game(1500, 1500, 'A_WINS', 30, 30).b).toMatchObject({ kFactor: 16, delta: -8 });
  });

  it('uses each person’s own K-factor; the sum of deltas is then not zero', () => {
    const result = game(1500, 1500, 'A_WINS', 0, 30);
    expect(result.a).toMatchObject({ kFactor: 32, newRating: 1516 });
    expect(result.b).toMatchObject({ kFactor: 16, newRating: 1492 });
    expect(result.a.delta + result.b.delta).toBe(8);

    const reverse = game(1500, 1500, 'A_WINS', 30, 0);
    expect(reverse.a).toMatchObject({ kFactor: 16, newRating: 1508 });
    expect(reverse.b).toMatchObject({ kFactor: 32, newRating: 1484 });
    expect(reverse.a.delta + reverse.b.delta).toBe(-8);
  });

  it('is exactly mirror-symmetric when A and B are swapped', () => {
    let checked = 0;
    for (const ra of SAMPLE_RATINGS) {
      for (const rb of SAMPLE_RATINGS) {
        for (const ga of SAMPLE_GAMES) {
          for (const gb of SAMPLE_GAMES) {
            for (const outcome of ELO_OUTCOMES) {
              const forward = game(ra, rb, outcome, ga, gb);
              const swapped = game(rb, ra, MIRROR[outcome], gb, ga);
              expect(swapped.a).toEqual(forward.b);
              expect(swapped.b).toEqual(forward.a);
              checked++;
            }
          }
        }
      }
    }
    expect(checked).toBe(14 * 14 * 4 * 4 * 3);
  });

  it('with equal K the rounded deltas always sum to exactly 0 (and the applied deltas too unless clamped)', () => {
    for (let ra = ELO_MIN; ra <= ELO_MAX; ra += 29) {
      for (let rb = ELO_MIN; rb <= ELO_MAX; rb += 31) {
        for (const games of [0, 30]) {
          for (const outcome of ELO_OUTCOMES) {
            const { a, b } = game(ra, rb, outcome, games, games);
            expect(a.roundedDelta + b.roundedDelta).toBe(0);
            if (!a.clamped && !b.clamped) expect(a.delta + b.delta).toBe(0);
          }
        }
      }
    }
  });

  it('always returns integer ratings in 100-3000 with |delta| <= K and the winner never losing', () => {
    for (const ra of SAMPLE_RATINGS) {
      for (const rb of SAMPLE_RATINGS) {
        for (const games of SAMPLE_GAMES) {
          for (const outcome of ELO_OUTCOMES) {
            const result = game(ra, rb, outcome, games, 0);
            for (const side of [result.a, result.b]) {
              expect(Number.isInteger(side.newRating)).toBe(true);
              expect(side.newRating).toBeGreaterThanOrEqual(ELO_MIN);
              expect(side.newRating).toBeLessThanOrEqual(ELO_MAX);
              expect(side.delta).toBe(side.newRating - side.previousRating);
              expect(Math.abs(side.delta)).toBeLessThanOrEqual(side.kFactor);
              expect(side.clamped).toBe(side.clampedAt !== null);
            }
            if (outcome === 'A_WINS') {
              expect(result.a.delta).toBeGreaterThanOrEqual(0);
              expect(result.b.delta).toBeLessThanOrEqual(0);
            }
          }
        }
      }
    }
  });

  it('clamps at 100 and 3000 and reports it', () => {
    const bottom = game(100, 100, 'B_WINS');
    expect(bottom.a).toMatchObject({
      newRating: 100,
      delta: 0,
      roundedDelta: -16,
      clamped: true,
      clampedAt: 'MIN',
    });
    expect(bottom.b).toMatchObject({ newRating: 116, clamped: false, clampedAt: null });

    const partial = game(110, 110, 'B_WINS');
    expect(partial.a).toMatchObject({ newRating: 100, delta: -10, clampedAt: 'MIN' });

    const top = game(3000, 3000, 'A_WINS');
    expect(top.a).toMatchObject({
      newRating: 3000,
      delta: 0,
      roundedDelta: 16,
      clamped: true,
      clampedAt: 'MAX',
    });
    expect(top.b).toMatchObject({ newRating: 2984, clamped: false });

    const nearTop = game(2990, 2990, 'A_WINS');
    expect(nearTop.a).toMatchObject({ newRating: 3000, delta: 10, clampedAt: 'MAX' });

    // A heavy favourite at the top barely moves and is not clamped.
    expect(game(3000, 100, 'A_WINS').a).toMatchObject({ newRating: 3000, clamped: false });
  });

  it('does not mutate its input', () => {
    const input: EloGameInput = {
      a: { rating: 1500, gamesPlayed: 3 },
      b: { rating: 1600, gamesPlayed: 40 },
      outcome: 'DRAW',
    };
    const snapshot = JSON.parse(JSON.stringify(input)) as EloGameInput;
    rateEloGame(input);
    expect(input).toEqual(snapshot);
  });

  it('maps outcomes to scores for side A', () => {
    expect(ELO_OUTCOMES.map((o) => scoreForA(o))).toEqual([1, 0, 0.5]);
  });
});

describe('previewEloOutcomes', () => {
  it('returns all three outcomes', () => {
    const preview = previewEloOutcomes(
      { rating: 1500, gamesPlayed: 0 },
      { rating: 1500, gamesPlayed: 0 },
    );
    expect(preview.A_WINS.a.newRating).toBe(1516);
    expect(preview.B_WINS.a.newRating).toBe(1484);
    expect(preview.DRAW.a.newRating).toBe(1500);
  });
});

describe('ELO: invalid input', () => {
  const valid = { rating: 1500, gamesPlayed: 0 };

  it.each<[unknown, string]>([
    [{ rating: 99, gamesPlayed: 0 }, 'INVALID_RATING'],
    [{ rating: 3001, gamesPlayed: 0 }, 'INVALID_RATING'],
    [{ rating: 1500.5, gamesPlayed: 0 }, 'INVALID_RATING'],
    [{ rating: Number.NaN, gamesPlayed: 0 }, 'INVALID_RATING'],
    [{ rating: '1500', gamesPlayed: 0 }, 'INVALID_RATING'],
    [{ gamesPlayed: 0 }, 'INVALID_RATING'],
    [{ rating: 1500, gamesPlayed: -1 }, 'INVALID_GAMES_PLAYED'],
    [{ rating: 1500, gamesPlayed: 2.5 }, 'INVALID_GAMES_PLAYED'],
    [{ rating: 1500, gamesPlayed: '3' }, 'INVALID_GAMES_PLAYED'],
    [{ rating: 1500 }, 'INVALID_GAMES_PLAYED'],
    [null, 'INVALID_PLAYER'],
    [[1500, 0], 'INVALID_PLAYER'],
    [1500, 'INVALID_PLAYER'],
  ])('rejects player %j with %s', (player, code) => {
    const bad = player as EloGameInput['a'];
    expectRankingError(() => rateEloGame({ a: bad, b: valid, outcome: 'A_WINS' }), code);
    expectRankingError(() => rateEloGame({ a: valid, b: bad, outcome: 'A_WINS' }), code);
    expectRankingError(() => previewEloOutcomes(bad, valid), code);
  });

  it.each(['A_WIN', 'draw', '', null, undefined, 1])('rejects outcome %j', (outcome) => {
    expectRankingError(
      () => rateEloGame({ a: valid, b: valid, outcome: outcome as EloOutcome }),
      'INVALID_OUTCOME',
    );
    expectRankingError(() => scoreForA(outcome as EloOutcome), 'INVALID_OUTCOME');
  });

  it.each([null, undefined, 'game', []])('rejects game input %j', (input) => {
    expectRankingError(() => rateEloGame(input as unknown as EloGameInput), 'INVALID_INPUT');
  });
});

/**
 * Literal reference implementation of FA-20/E13, written independently of `elo.ts`:
 * E computed separately for both sides, R' = Math.round(R + K * (S - E)), then clamped.
 */
function referenceElo(
  ratingA: number,
  gamesA: number,
  ratingB: number,
  gamesB: number,
  outcome: EloOutcome,
): [number, number] {
  const expectedA = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  const expectedB = 1 / (1 + Math.pow(10, (ratingA - ratingB) / 400));
  const scoreA = outcome === 'A_WINS' ? 1 : outcome === 'DRAW' ? 0.5 : 0;
  const scoreB = 1 - scoreA;
  const kA = gamesA < 30 ? 32 : 16;
  const kB = gamesB < 30 ? 32 : 16;
  const clamp = (r: number) => Math.min(3000, Math.max(100, r));
  return [
    clamp(Math.round(ratingA + kA * (scoreA - expectedA))),
    clamp(Math.round(ratingB + kB * (scoreB - expectedB))),
  ];
}

describe('ELO: independent reference', () => {
  it('matches the literal formula on a grid (A step 7, B step 13, all outcomes, K pairs)', () => {
    const gamePairs: Array<[number, number]> = [
      [0, 0],
      [29, 30],
      [30, 29],
      [30, 30],
    ];
    const mismatches: string[] = [];
    let compared = 0;
    for (let ra = ELO_MIN; ra <= ELO_MAX; ra += 7) {
      for (let rb = ELO_MIN; rb <= ELO_MAX; rb += 13) {
        for (const outcome of ELO_OUTCOMES) {
          for (const [ga, gb] of gamePairs) {
            const actual = game(ra, rb, outcome, ga, gb);
            const [expectedA, expectedB] = referenceElo(ra, ga, rb, gb, outcome);
            if (actual.a.newRating !== expectedA || actual.b.newRating !== expectedB) {
              mismatches.push(`${ra}/${ga} vs ${rb}/${gb} ${outcome}`);
            }
            compared++;
          }
        }
      }
    }
    expect(mismatches).toEqual([]);
    expect(compared).toBe(415 * 224 * 3 * 4);
  });

  it('hand-computed: mixed K, favourite loses - 1800 (40 games, K 16) vs 1400 (3 games, K 32)', () => {
    // E_A = 1 / (1 + 10^((1400 - 1800) / 400)) = 1 / (1 + 10^-1) = 1 / 1.1 = 0.909091
    // A: 1800 + 16 * (0 - 0.909091) = 1800 - 14.5455 = 1785.4545 -> 1785
    // B: 1400 + 32 * (1 - 0.090909) = 1400 + 29.0909 = 1429.0909 -> 1429
    const result = game(1800, 1400, 'B_WINS', 40, 3);
    expect([result.a.newRating, result.b.newRating]).toEqual([1785, 1429]);
    expect([result.a.kFactor, result.b.kFactor]).toEqual([16, 32]);
  });

  it('hand-computed: K 16 both, unequal ratings, favourite wins - 1600 vs 1400', () => {
    // E_A = 1 / (1 + 10^(-200 / 400)) = 1 / (1 + 0.316228) = 0.759747
    // A: 1600 + 16 * (1 - 0.759747) = 1600 + 3.8440 = 1603.844 -> 1604
    // B: 1400 + 16 * (0 - 0.240253) = 1400 - 3.8440 = 1396.156 -> 1396
    const result = game(1600, 1400, 'A_WINS', 30, 50);
    expect([result.a.newRating, result.b.newRating]).toEqual([1604, 1396]);
  });

  it('hand-computed: K 16 both, unequal ratings, favourite loses - 1600 vs 1400', () => {
    // A: 1600 + 16 * (0 - 0.759747) = 1600 - 12.1560 = 1587.844 -> 1588
    // B: 1400 + 16 * (1 - 0.240253) = 1400 + 12.1560 = 1412.156 -> 1412
    const result = game(1600, 1400, 'B_WINS', 30, 50);
    expect([result.a.newRating, result.b.newRating]).toEqual([1588, 1412]);
  });

  it('hand-computed: mixed K, favourite wins - 1800 (0 games, K 32) vs 1400 (30 games, K 16)', () => {
    // E_A = 0.909091, E_B = 0.090909
    // A: 1800 + 32 * (1 - 0.909091) = 1800 + 2.9091 = 1802.909 -> 1803
    // B: 1400 + 16 * (0 - 0.090909) = 1400 - 1.4545 = 1398.545 -> 1399
    const result = game(1800, 1400, 'A_WINS', 0, 30);
    expect([result.a.newRating, result.b.newRating]).toEqual([1803, 1399]);
  });

  it('hand-computed: mixed K, draw - 1700 (100 games, K 16) vs 1500 (10 games, K 32)', () => {
    // E_A = 1 / (1 + 10^(-0.5)) = 0.759747, E_B = 0.240253
    // A: 1700 + 16 * (0.5 - 0.759747) = 1700 - 4.1560 = 1695.844 -> 1696
    // B: 1500 + 32 * (0.5 - 0.240253) = 1500 + 8.3119 = 1508.312 -> 1508
    const result = game(1700, 1500, 'DRAW', 100, 10);
    expect([result.a.newRating, result.b.newRating]).toEqual([1696, 1508]);
  });
});
