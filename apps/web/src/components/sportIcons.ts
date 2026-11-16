import {
  ChessKnight,
  CircleDot,
  Disc,
  Goal,
  Target,
  Trophy,
  Volleyball,
  type LucideIcon,
} from 'lucide-react';
import { FALLBACK_SPORT_ICON_KEY } from '@gameradar/shared';

/**
 * Maps the `iconKey` strings from `@gameradar/shared` (DEFAULT_SPORTS) to lucide icons.
 * Explicit imports keep the bundle small (no dynamic lookup of the whole icon set).
 * Add an entry here whenever a sport gets a new `iconKey`; a test checks all defaults.
 */
export const SPORT_ICONS: Readonly<Record<string, LucideIcon>> = {
  CircleDot, // Basketball (lucide has no basketball icon)
  Goal, // Fussball
  Volleyball,
  Disc, // Frisbee
  Target, // Tischtennis (lucide has no paddle/table-tennis icon)
  ChessKnight, // Schach
  Trophy, // fallback
};

/** Resolves an `iconKey` to its icon; unknown keys use the fallback icon. */
export function resolveSportIcon(iconKey: string | undefined): {
  key: string;
  Icon: LucideIcon;
} {
  if (iconKey && Object.hasOwn(SPORT_ICONS, iconKey)) {
    return { key: iconKey, Icon: SPORT_ICONS[iconKey]! };
  }
  return { key: FALLBACK_SPORT_ICON_KEY, Icon: SPORT_ICONS[FALLBACK_SPORT_ICON_KEY]! };
}
