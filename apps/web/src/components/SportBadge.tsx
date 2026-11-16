import type { CSSProperties } from 'react';
import { DEFAULT_SPORTS, FALLBACK_SPORT_COLOR, type SportDefinition } from '@gameradar/shared';
import { isHexColor, pickOnColor } from '../lib/color';
import { resolveSportIcon } from './sportIcons';

/** The parts of a sport the UI needs; unknown/missing icon or color fall back. */
export type SportLike = Pick<SportDefinition, 'nameDe'> & {
  iconKey?: string;
  color?: string;
};

/** Looks up one of the default sports by its key (e.g. `football`). */
export function findDefaultSport(key: string): SportDefinition | undefined {
  return DEFAULT_SPORTS.find((sport) => sport.key === key);
}

function sportStyle(color: string | undefined): CSSProperties {
  const fill = color && isHexColor(color) ? color : FALLBACK_SPORT_COLOR;
  return { '--sport-color': fill, '--sport-on-color': pickOnColor(fill) } as CSSProperties;
}

/**
 * Round sport marker: the sport color is only used as a fill; the icon on top uses black or
 * white (whichever contrasts more), so no sport color is ever used as text on a surface.
 */
export function SportIcon({
  sport,
  className = 'size-10',
  decorative = true,
}: {
  sport: SportLike;
  className?: string;
  /** `false` adds the sport name as accessible name (when no text label is next to it). */
  decorative?: boolean;
}) {
  const { key, Icon } = resolveSportIcon(sport.iconKey);
  return (
    <span
      data-icon-key={key}
      style={sportStyle(sport.color)}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : sport.nameDe}
      aria-hidden={decorative || undefined}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--sport-color)] text-[var(--sport-on-color)] ${className}`}
    >
      <Icon aria-hidden="true" className="size-[60%]" />
    </span>
  );
}

/** Pill with sport icon and German name. */
export function SportBadge({ sport, className = '' }: { sport: SportLike; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-border bg-surface-raised py-1 pr-3.5 pl-1 text-sm font-semibold text-fg ${className}`.trim()}
    >
      <SportIcon sport={sport} className="size-8" />
      {sport.nameDe}
    </span>
  );
}
