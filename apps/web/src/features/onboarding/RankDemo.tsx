import { useState } from 'react';
import {
  LEVEL_VERDICTS,
  LEVEL_VERDICT_LABELS_DE,
  applyLevelVerdict,
  type LevelVerdict,
  type LevelVerdictResult,
  type SkillRank,
} from '@gameradar/shared';
import { RotateCcw } from 'lucide-react';
import { LevelBadge } from '../../components/LevelBadge';
import { RankTransition } from '../../components/ranking/RankTransition';
import { Button } from '../../components/ui/Button';

/** The example rank always starts at the top of the lowest tier. */
export const DEMO_START_RANK: Readonly<SkillRank> = Object.freeze({ tier: 'BEGINNER', level: 10 });

/**
 * Tiny interactive demo for step 3: three buttons ("zu niedrig / richtig / zu hoch eingestuft")
 * change an example rank. All calculation is `applyLevelVerdict` from `@gameradar/shared`.
 * Every click replaces the transition (new `key`), so a running animation ends at once.
 */
export function RankDemo() {
  const [rank, setRank] = useState<SkillRank>({ ...DEMO_START_RANK });
  const [last, setLast] = useState<{ id: number; result: LevelVerdictResult } | null>(null);

  const rate = (verdict: LevelVerdict) => {
    const result = applyLevelVerdict(rank, verdict);
    setRank(result.newRank);
    setLast((previous) => ({ id: (previous?.id ?? 0) + 1, result }));
  };

  const reset = () => {
    setRank({ ...DEMO_START_RANK });
    setLast(null);
  };

  return (
    <section
      aria-labelledby="rank-demo-heading"
      className="rounded-xl border border-border bg-surface-raised p-4"
    >
      <h2 id="rank-demo-heading" className="text-lg font-extrabold tracking-tight">
        Probier es aus
      </h2>
      <p className="mt-1 text-sm text-fg-muted">
        Dein Beispielrang startet bei „Anfänger 10“. Tippe, wie dich dein Gegner einstuft:
      </p>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        {LEVEL_VERDICTS.map((verdict) => (
          <Button
            key={verdict}
            variant="secondary"
            size="md"
            className="flex-1"
            onClick={() => rate(verdict)}
          >
            {LEVEL_VERDICT_LABELS_DE[verdict]}
          </Button>
        ))}
      </div>

      <div className="mt-3">
        {last ? (
          <RankTransition key={last.id} result={last.result} />
        ) : (
          <p className="flex flex-wrap items-center justify-center gap-2 rounded-xl border-2 border-border p-4">
            <span className="text-fg-muted">Dein Beispielrang:</span>
            <LevelBadge scaleType="LEVEL" rank={rank} />
          </p>
        )}
      </div>

      {last ? (
        <Button variant="ghost" size="sm" className="mt-2" onClick={reset}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Zurücksetzen
        </Button>
      ) : null}
    </section>
  );
}
