/** Shared durations (seconds). Standard <= 0.3 s, larger transitions <= 0.5 s. */
export const DURATION = {
  /** Fade for reduced motion: the only motion allowed there. */
  fade: 0.15,
  /** Standard UI movement. */
  base: 0.25,
  /** Largest allowed single transition (rank promotion, counter). */
  large: 0.45,
} as const;

/** Shared easings (GSAP names). */
export const EASE = {
  out: 'power2.out',
  inOut: 'power2.inOut',
  /** Slight overshoot, only for the promotion highlight. */
  pop: 'back.out(1.6)',
} as const;

/** Distance (px) for small slides; keep it short. */
export const DISTANCE = {
  small: 12,
  step: 24,
} as const;

/** Delay between staggered items (seconds). */
export const STAGGER = 0.05;
