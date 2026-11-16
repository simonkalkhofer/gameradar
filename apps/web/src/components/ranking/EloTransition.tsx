import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';

export type EloTransitionProps = {
  previousElo: number;
  newElo: number;
  className?: string;
};

/** Chess variant of `RankTransition`: "ELO 1500 → 1516 (+16)" with a counting number. */
export function EloTransition({ previousElo, newElo, className = '' }: EloTransitionProps) {
  const diff = newElo - previousElo;
  const signed = diff > 0 ? `+${diff}` : diff < 0 ? `−${Math.abs(diff)}` : '±0';
  const announcement = `ELO ${previousElo} → ${newElo} (${signed})`;
  const [announced, setAnnounced] = useState('');

  useEffect(() => {
    setAnnounced(announcement);
    return () => setAnnounced('');
  }, [announcement]);

  return (
    <div
      data-elo-change={diff > 0 ? 'up' : diff < 0 ? 'down' : 'same'}
      className={`rounded-xl border-2 border-border bg-surface-raised p-4 text-center ${className}`.trim()}
    >
      <div
        aria-hidden="true"
        className="flex flex-wrap items-center justify-center gap-3 text-lg font-extrabold"
      >
        <span className="text-fg-muted">ELO {previousElo}</span>
        <ArrowRight className="size-5 shrink-0 text-fg-muted" />
        <span className="text-xl">
          ELO <AnimatedNumber from={previousElo} to={newElo} />
        </span>
        <span className="text-sm font-semibold text-fg-muted">({signed})</span>
      </div>
      <p role="status" className="sr-only">
        {announced}
      </p>
    </div>
  );
}
