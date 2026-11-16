/** `localStorage` key that marks the first-start introduction as seen (finished or skipped). */
export const ONBOARDING_STORAGE_KEY = 'gameradar-onboarding-done';

/**
 * True once the introduction was finished or skipped. If storage is unavailable (private mode,
 * blocked), report `true`: never force the introduction on every visit when it cannot be remembered.
 */
export function isOnboardingDone(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) !== null;
  } catch {
    return true;
  }
}

export function markOnboardingDone(): void {
  try {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
  } catch {
    // Storage unavailable: the introduction simply is not remembered.
  }
}
