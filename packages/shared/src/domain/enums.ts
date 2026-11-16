/** Shared enumerations as `as const` arrays plus derived union types (no TS enums). */

export const SCALE_TYPES = ['LEVEL', 'ELO'] as const;
export type ScaleType = (typeof SCALE_TYPES)[number];

export const SPORT_MODES = ['SOLO', 'TEAM'] as const;
export type SportMode = (typeof SPORT_MODES)[number];

export const USER_ROLES = ['USER', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const AUTH_PROVIDERS = ['EMAIL', 'GOOGLE'] as const;
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

export const VENUE_TYPES = ['FIXED', 'EVENT'] as const;
export type VenueType = (typeof VENUE_TYPES)[number];

export const PLACEMENT_STATUSES = ['OPEN', 'ACCEPTED', 'ADJUSTED', 'REJECTED'] as const;
export type PlacementStatus = (typeof PLACEMENT_STATUSES)[number];

/** Opponent's verdict about a player's level after a confirmed game (E2). */
export const LEVEL_VERDICTS = ['TOO_LOW', 'FITTING', 'TOO_HIGH'] as const;
export type LevelVerdict = (typeof LEVEL_VERDICTS)[number];

export const LEVEL_VERDICT_LABELS_DE: Record<LevelVerdict, string> = {
  TOO_LOW: 'zu niedrig eingestuft',
  FITTING: 'richtig eingestuft',
  TOO_HIGH: 'zu hoch eingestuft',
};

/** Level change caused by each verdict. Only the constant; the calculation lives elsewhere. */
export const LEVEL_VERDICT_DELTA: Record<LevelVerdict, -1 | 0 | 1> = {
  TOO_LOW: 1,
  FITTING: 0,
  TOO_HIGH: -1,
};
