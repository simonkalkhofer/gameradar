/** Shared enumerations as `as const` arrays plus derived union types (no TS enums). */

export const SCALE_TYPES = Object.freeze(['LEVEL', 'ELO'] as const);
export type ScaleType = (typeof SCALE_TYPES)[number];

export const SPORT_MODES = Object.freeze(['SOLO', 'TEAM'] as const);
export type SportMode = (typeof SPORT_MODES)[number];

export const USER_ROLES = Object.freeze(['USER', 'ADMIN'] as const);
export type UserRole = (typeof USER_ROLES)[number];

export const AUTH_PROVIDERS = Object.freeze(['EMAIL', 'GOOGLE'] as const);
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

export const VENUE_TYPES = Object.freeze(['FIXED', 'EVENT'] as const);
export type VenueType = (typeof VENUE_TYPES)[number];

export const PLACEMENT_STATUSES = Object.freeze([
  'OPEN',
  'ACCEPTED',
  'ADJUSTED',
  'REJECTED',
] as const);
export type PlacementStatus = (typeof PLACEMENT_STATUSES)[number];

/** Opponent's verdict about a player's level after a confirmed game (E2). */
export const LEVEL_VERDICTS = Object.freeze(['TOO_LOW', 'FITTING', 'TOO_HIGH'] as const);
export type LevelVerdict = (typeof LEVEL_VERDICTS)[number];

export const LEVEL_VERDICT_LABELS_DE: Readonly<Record<LevelVerdict, string>> = Object.freeze({
  TOO_LOW: 'zu niedrig eingestuft',
  FITTING: 'richtig eingestuft',
  TOO_HIGH: 'zu hoch eingestuft',
});

/** Level change caused by each verdict. Only the constant; the calculation lives elsewhere. */
export const LEVEL_VERDICT_DELTA: Readonly<Record<LevelVerdict, -1 | 0 | 1>> = Object.freeze({
  TOO_LOW: 1,
  FITTING: 0,
  TOO_HIGH: -1,
});
