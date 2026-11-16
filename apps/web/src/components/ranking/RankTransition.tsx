import { useEffect, useRef, useState } from 'react';
import {
  TIER_LABELS_DE,
  formatSkillRank,
  indexToSkillRank,
  skillRankToIndex,
  type LevelVerdictResult,
} from '@gameradar/shared';
import { ArrowRight } from 'lucide-react';
import { DISTANCE, DURATION, EASE, gsap, useMotion } from '../../lib/motion';
import { AnimatedNumber } from './AnimatedNumber';

export type RankChange = 'promotion' | 'demotion' | 'level-up' | 'level-down' | 'same' | 'boundary';

/** Which kind of change a verdict result describes. */
export function describeRankChange(result: LevelVerdictResult): RankChange {
  if (result.tierChange === 'PROMOTION') return 'promotion';
  if (result.tierChange === 'DEMOTION') return 'demotion';
  if (result.clampedAtBoundary) return 'boundary';
  if (result.delta > 0) return 'level-up';
  if (result.delta < 0) return 'level-down';
  return 'same';
}

/** Screen reader text, e.g. "Anfänger 10 → Fortgeschritten 1 (Aufstieg)". */
export function rankAnnouncement(result: LevelVerdictResult): string {
  const previous = formatSkillRank(result.previousRank);
  const next = formatSkillRank(result.newRank);
  switch (describeRankChange(result)) {
    case 'promotion':
      return `${previous} → ${next} (Aufstieg)`;
    case 'demotion':
      return `${previous} → ${next} (Abstieg)`;
    case 'level-up':
    case 'level-down':
      return `${previous} → ${next}`;
    case 'boundary':
      return `${previous} (unverändert, ${result.requestedDelta > 0 ? 'höchster' : 'niedrigster'} Rang)`;
    default:
      return `${previous} (unverändert)`;
  }
}

const NOTES: Record<RankChange, (result: LevelVerdictResult) => string> = {
  promotion: () => 'Aufstieg in die nächste Stufe!',
  demotion: () => 'Zurück in die Stufe darunter.',
  'level-up': () => 'Ein Level höher.',
  'level-down': () => 'Ein Level tiefer.',
  boundary: (result) =>
    result.requestedDelta > 0
      ? 'Höher geht es nicht: Das ist der höchste Rang.'
      : 'Tiefer geht es nicht: Das ist der niedrigste Rang.',
  same: () => 'Dein Rang bleibt gleich.',
};

/** Level (1-10) belonging to a rank index; the counter runs along the rank index. */
const levelOfIndex = (value: number) =>
  String(indexToSkillRank(Math.min(40, Math.max(1, Math.round(value)))).level);

export type RankTransitionProps = {
  /** Result of `applyLevelVerdict`. Give the component a new `key` per game to replay it. */
  result: LevelVerdictResult;
  className?: string;
};

/**
 * Shows the old and the new rank after a rating ("Anfänger 10 → Fortgeschritten 1").
 * - Promotion: short, recognizable highlight (pop + ring). Demotion: quieter slide-in.
 * - Same tier: only the level counter runs. Unchanged / at the boundary: just a calm note.
 * - Reduced motion: no movement, no counting; the final state is shown at once.
 * Screen readers get the text through a live region that is filled after mount.
 */
export function RankTransition({ result, className = '' }: RankTransitionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const change = describeRankChange(result);
  const announcement = rankAnnouncement(result);
  const [announced, setAnnounced] = useState('');

  // Filled after mount so assistive technology reads it as a change of the live region.
  useEffect(() => {
    setAnnounced(announcement);
    return () => setAnnounced('');
  }, [announcement]);

  useMotion(
    ({ reduced }) => {
      const root = rootRef.current;
      if (!root) return;
      const target = root.querySelector<HTMLElement>('[data-rank-new]');
      const ring = root.querySelector<HTMLElement>('[data-rank-ring]');
      const tier = root.querySelector<HTMLElement>('[data-rank-tier]');
      const note = root.querySelector<HTMLElement>('[data-rank-note]');
      // The ring is decoration for the promotion only; keep it hidden otherwise.
      if (ring) gsap.set(ring, { autoAlpha: 0 });
      if (reduced || !target) return;

      const tl = gsap.timeline();
      if (change === 'promotion') {
        tl.from(target, { scale: 0.85, opacity: 0, duration: DURATION.base, ease: EASE.pop }, 0);
        if (tier) {
          tl.from(tier, { yPercent: 60, opacity: 0, duration: DURATION.base, ease: EASE.out }, 0);
        }
        if (ring) {
          tl.fromTo(
            ring,
            { scale: 1, autoAlpha: 0.7 },
            { scale: 1.35, autoAlpha: 0, duration: DURATION.large, ease: EASE.out },
            0.1,
          );
        }
      } else if (change === 'demotion') {
        tl.from(
          target,
          { y: -DISTANCE.small, opacity: 0, duration: DURATION.base, ease: EASE.out },
          0,
        );
      } else if (note && (change === 'same' || change === 'boundary')) {
        tl.from(note, { opacity: 0, duration: DURATION.base, ease: EASE.out }, 0);
      }
    },
    { scope: rootRef, dependencies: [result] },
  );

  const highlighted = change === 'promotion';
  const counts = result.delta !== 0;

  return (
    <div
      ref={rootRef}
      data-rank-change={change}
      className={`rounded-xl border-2 p-4 text-center ${
        highlighted ? 'border-accent bg-accent-soft' : 'border-border bg-surface-raised'
      } ${className}`.trim()}
    >
      <div aria-hidden="true">
        <div className="flex flex-wrap items-center justify-center gap-3 text-lg font-extrabold">
          <span className="text-fg-muted">{formatSkillRank(result.previousRank)}</span>
          <ArrowRight className="size-5 shrink-0 text-fg-muted" />
          <span data-rank-new className="relative inline-flex items-baseline gap-1.5 px-2 text-xl">
            <span
              data-rank-ring
              className="pointer-events-none absolute -inset-1 rounded-lg border-2 border-accent"
            />
            <span data-rank-tier className="inline-block">
              {TIER_LABELS_DE[result.newRank.tier]}
            </span>{' '}
            {counts ? (
              <AnimatedNumber
                from={skillRankToIndex(result.previousRank)}
                to={skillRankToIndex(result.newRank)}
                format={levelOfIndex}
              />
            ) : (
              <span className="tabular-nums">{result.newRank.level}</span>
            )}
          </span>
        </div>
        <p data-rank-note className="mt-2 text-sm text-fg-muted">
          {NOTES[change](result)}
        </p>
      </div>
      <p role="status" className="sr-only">
        {announced}
      </p>
    </div>
  );
}
