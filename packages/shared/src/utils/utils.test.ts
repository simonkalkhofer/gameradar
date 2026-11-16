import { describe, expect, it } from 'vitest';
import { systemClock } from './clock.js';
import { requiresParentalConsent } from './consent.js';
import { isAfter, isInFuture } from './dates.js';

describe('requiresParentalConsent (E4, FA-01)', () => {
  it('requires consent when age is 14 or younger', () => {
    expect(requiresParentalConsent(2012, 2026)).toBe(true); // 14
    expect(requiresParentalConsent(2026, 2026)).toBe(true); // 0
  });

  it('does not require consent from age 15', () => {
    expect(requiresParentalConsent(2011, 2026)).toBe(false); // 15
    expect(requiresParentalConsent(1990, 2026)).toBe(false);
  });
});

describe('date helpers', () => {
  const now = new Date('2026-06-01T12:00:00Z');

  it('isInFuture is strict', () => {
    expect(isInFuture(new Date('2026-06-01T12:00:01Z'), now)).toBe(true);
    expect(isInFuture(new Date('2026-06-01T12:00:00Z'), now)).toBe(false);
    expect(isInFuture(new Date('2026-06-01T11:59:59Z'), now)).toBe(false);
  });

  it('isAfter is strict', () => {
    const start = new Date('2026-06-02T10:00:00Z');
    expect(isAfter(new Date('2026-06-02T10:00:01Z'), start)).toBe(true);
    expect(isAfter(new Date('2026-06-02T10:00:00Z'), start)).toBe(false);
    expect(isAfter(new Date('2026-06-02T09:00:00Z'), start)).toBe(false);
  });

  it('systemClock returns a Date', () => {
    expect(systemClock()).toBeInstanceOf(Date);
  });
});
