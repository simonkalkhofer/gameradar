import type { ScaleType, SportMode } from './enums.js';

export type SportDefinition = {
  key: string;
  nameDe: string;
  /** Export name of a lucide-react icon (string only; the web app maps it, verified against lucide-react 1.73). */
  iconKey: string;
  /** Uniform sport color (hex), readable on dark and light backgrounds. */
  color: string;
  scaleType: ScaleType;
  mode: SportMode;
};

/** Seed catalog. Sports are configurable in the database; this is only the default set. */
export const DEFAULT_SPORTS: readonly Readonly<SportDefinition>[] = Object.freeze(
  (
    [
      {
        key: 'basketball',
        nameDe: 'Basketball',
        iconKey: 'CircleDot',
        color: '#EA580C',
        scaleType: 'LEVEL',
        mode: 'TEAM',
      },
      {
        key: 'football',
        nameDe: 'Fußball',
        iconKey: 'Goal',
        color: '#16A34A',
        scaleType: 'LEVEL',
        mode: 'TEAM',
      },
      {
        key: 'volleyball',
        nameDe: 'Volleyball',
        iconKey: 'Volleyball',
        color: '#2563EB',
        scaleType: 'LEVEL',
        mode: 'TEAM',
      },
      {
        key: 'frisbee',
        nameDe: 'Frisbee',
        iconKey: 'Disc',
        color: '#9333EA',
        scaleType: 'LEVEL',
        mode: 'TEAM',
      },
      {
        key: 'table_tennis',
        nameDe: 'Tischtennis',
        iconKey: 'Target',
        color: '#DB2777',
        scaleType: 'LEVEL',
        mode: 'SOLO',
      },
      {
        key: 'chess',
        nameDe: 'Schach',
        iconKey: 'ChessKnight',
        color: '#0D9488',
        scaleType: 'ELO',
        mode: 'SOLO',
      },
    ] satisfies SportDefinition[]
  ).map((sport) => Object.freeze(sport)),
);

/** Fallback appearance for sports without a configured icon/color. */
export const FALLBACK_SPORT_ICON_KEY = 'Trophy';
export const FALLBACK_SPORT_COLOR = '#64748B';

/** Results and opponent ratings exist only for SOLO sports (E3). */
export function sportSupportsResults(sport: { mode: SportMode }): boolean {
  return sport.mode === 'SOLO';
}
