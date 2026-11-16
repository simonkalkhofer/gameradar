import { formatSkillRank, type ScaleType, type SkillRank } from '@gameradar/shared';
import { Badge } from './ui/Badge';

export type LevelBadgeProps = {
  scaleType: ScaleType;
  /** Rank of a LEVEL sport (tier + level 1-10); `null`/missing = not rated. */
  rank?: SkillRank | null;
  /** ELO of an ELO sport; `null`/missing = not rated. */
  elo?: number | null;
  className?: string;
};

export const UNRATED_LABEL = 'nicht eingestuft';

/** Text shown for a rating: "Fortgeschritten 5", "ELO 1500" or "nicht eingestuft". */
export function levelLabel({ scaleType, rank, elo }: Omit<LevelBadgeProps, 'className'>): string {
  if (scaleType === 'ELO') return elo == null ? UNRATED_LABEL : `ELO ${elo}`;
  return rank == null ? UNRATED_LABEL : formatSkillRank(rank);
}

export function LevelBadge({ className, ...rating }: LevelBadgeProps) {
  const label = levelLabel(rating);
  return (
    <Badge tone={label === UNRATED_LABEL ? 'neutral' : 'accent'} className={className}>
      {label}
    </Badge>
  );
}
