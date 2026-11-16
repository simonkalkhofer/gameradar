import type { RefObject } from 'react';
import { gsap, useGSAP } from './gsap';

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const FULL_MOTION_QUERY = '(prefers-reduced-motion: no-preference)';

/** True when the user asked for reduced motion (false where `matchMedia` is missing). */
export function isReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia?.(REDUCED_MOTION_QUERY).matches === true
  );
}

/** Wraps a callback so tweens created inside it belong to the hook's context. */
export type ContextSafe = <T extends (...args: never[]) => unknown>(callback: T) => T;

export type MotionConfig = {
  /** Root element for selector strings and cleanup (ref or element). */
  scope: RefObject<Element | null> | Element;
  /** Re-run (and revert first) when one of these changes. */
  dependencies?: unknown[];
};

export type MotionContext = {
  /** `true`: do not move anything. Set the final state at once (at most a short fade). */
  reduced: boolean;
  /** Wrap callbacks that create tweens after setup (event handlers), so they are cleaned up. */
  contextSafe: ContextSafe | undefined;
};

export type MotionSetup = (motion: MotionContext) => void | (() => void);

/**
 * THE way to animate in GameRadar: `useGSAP` + `gsap.matchMedia()` with the two conditions
 * `(prefers-reduced-motion: reduce)` / `(prefers-reduced-motion: no-preference)`.
 *
 * - Animations are scoped (`scope`) and reverted on unmount/dependency change (`revertOnUpdate`
 *   is the default here), which also finishes them instantly: elements jump back to their natural
 *   CSS state, which is the end state of every `from`/`fromTo` tween.
 * - Setup runs again when the user changes the system setting while the page is open.
 * - Animate only `transform` (x, y, scale, rotation) and `opacity`.
 */
export function useMotion(setup: MotionSetup, config: MotionConfig): void {
  useGSAP(
    (_context, contextSafe) => {
      const mm = gsap.matchMedia();
      mm.add({ reduce: REDUCED_MOTION_QUERY, full: FULL_MOTION_QUERY }, (context) =>
        setup({
          reduced: context.conditions?.reduce === true,
          contextSafe: contextSafe as ContextSafe | undefined,
        }),
      );
      return () => mm.revert();
    },
    { revertOnUpdate: true, ...config },
  );
}
