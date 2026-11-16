/** Skill tiers for level-based sports (E2, PLAN.md section 2). Ordered from lowest to highest. */
export const TIERS = Object.freeze(['BEGINNER', 'ADVANCED', 'VERY_GOOD', 'PRO'] as const);
export type Tier = (typeof TIERS)[number];

/** German display labels for each tier. */
export const TIER_LABELS_DE: Readonly<Record<Tier, string>> = Object.freeze({
  BEGINNER: 'Anfänger',
  ADVANCED: 'Fortgeschritten',
  VERY_GOOD: 'Sehr gut',
  PRO: 'Profi',
});

/** Lowest and highest level inside a tier. */
export const LEVEL_MIN = 1;
export const LEVEL_MAX = 10;

/** Chess ELO range (E13). */
export const ELO_MIN = 100;
export const ELO_MAX = 3000;

/** A rank in a level-based sport: tier plus level 1-10. */
export type SkillRank = { tier: Tier; level: number };

/** Formats a rank for display, e.g. "Fortgeschritten 5". */
export function formatSkillRank(rank: SkillRank): string {
  return `${TIER_LABELS_DE[rank.tier]} ${rank.level}`;
}
