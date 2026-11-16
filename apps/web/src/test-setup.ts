import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { ONBOARDING_STORAGE_KEY } from './features/onboarding/storage';
import { setReducedMotion } from './test/matchMedia';

// The decorative canvas background (React Bits ShapeGrid) needs a real canvas; jsdom has none.
vi.mock('./components/reactbits/ShapeGrid/ShapeGrid', () => ({ default: () => null }));

// Vitest runs without globals, so Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup();
});

// jsdom has no `matchMedia`; GSAP's `gsap.matchMedia()` needs one. Default: full motion.
// Every test starts as a returning visitor (introduction already seen) with full motion.
beforeEach(() => {
  setReducedMotion(false);
  window.localStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
});
