import { gsap } from 'gsap';
import { Observer } from 'gsap/Observer';
import { useGSAP } from '@gsap/react';

/**
 * The only place where GSAP plugins are registered. Register only what is really used:
 * `useGSAP` (hook), `Observer` (swipe in the onboarding). `SplitText` is registered by the
 * React Bits SplitText component that uses it.
 */
gsap.registerPlugin(useGSAP, Observer);

/**
 * Lag smoothing off. GSAP's default `lagSmoothing(500, 33)` counts only 33 ms when two frames are more
 * than 500 ms apart, so on a throttled device (background tab, power saving, heavy load) a 0.5 s
 * animation needs ~15 frames and content stays transparent for seconds. With `lagSmoothing(0)`
 * animations follow real time and jump to the right state (or the end) after a stall, so content
 * is never delayed. (Documented alternative: `lagSmoothing(threshold, adjustedLag)`; 0 disables it.)
 */
gsap.ticker.lagSmoothing(0);

export { gsap, Observer, useGSAP };
