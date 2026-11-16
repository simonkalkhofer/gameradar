/** Maximum age (current year minus birth year) at which parental consent is required (E4). */
export const PARENTAL_CONSENT_MAX_AGE = 14;

/** True if `currentYear - birthYear <= 14`. Both years are passed in; no clock access here. */
export function requiresParentalConsent(birthYear: number, currentYear: number): boolean {
  return currentYear - birthYear <= PARENTAL_CONSENT_MAX_AGE;
}
