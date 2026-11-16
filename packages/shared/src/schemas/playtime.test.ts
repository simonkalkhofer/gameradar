import { describe, expect, it } from 'vitest';
import { createPlaytimeSchema } from './playtime.js';

const NOW = new Date('2026-06-15T10:00:00Z');
const schema = createPlaytimeSchema(() => NOW);
const VENUE = '3f2b8c1e-5d4a-4b6e-9a1c-2d7e8f9a0b1c';
const SPORT = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const base = { venueId: VENUE, sportId: SPORT, start: '2026-06-15T12:00:00Z' };

describe('createPlaytimeSchema (FA-06)', () => {
  it('accepts a future start with duration and converts start to Date', () => {
    const result = schema.safeParse({ ...base, durationMinutes: 90 });
    expect(result.success).toBe(true);
    expect(result.success && result.data.start).toBeInstanceOf(Date);
  });

  it('accepts a future start with an end after start', () => {
    expect(schema.safeParse({ ...base, end: '2026-06-15T14:00:00Z' }).success).toBe(true);
  });

  it('accepts neither end nor duration', () => {
    expect(schema.safeParse(base).success).toBe(true);
  });

  it('TS-11: rejects a playtime in the past', () => {
    const result = schema.safeParse({ ...base, start: '2026-06-15T09:00:00Z' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['start']);
      expect(result.error.issues[0]?.message).toBe('Die Startzeit muss in der Zukunft liegen.');
    }
  });

  it('TS-11: rejects start equal to now', () => {
    expect(schema.safeParse({ ...base, start: NOW.toISOString() }).success).toBe(false);
  });

  it('accepts start one second in the future', () => {
    expect(schema.safeParse({ ...base, start: '2026-06-15T10:00:01Z' }).success).toBe(true);
  });

  it('rejects end before start and end equal to start', () => {
    const before = schema.safeParse({ ...base, end: '2026-06-15T11:00:00Z' });
    expect(before.success).toBe(false);
    expect(!before.success && before.error.issues[0]?.path).toEqual(['end']);
    expect(schema.safeParse({ ...base, end: base.start }).success).toBe(false);
  });

  it('rejects end and durationMinutes together', () => {
    const result = schema.safeParse({
      ...base,
      end: '2026-06-15T14:00:00Z',
      durationMinutes: 60,
    });
    expect(result.success).toBe(false);
    expect(!result.success && result.error.issues[0]?.path).toEqual(['durationMinutes']);
  });

  it('checks duration bounds 14/15/600/601 and integers', () => {
    expect(schema.safeParse({ ...base, durationMinutes: 14 }).success).toBe(false);
    expect(schema.safeParse({ ...base, durationMinutes: 15 }).success).toBe(true);
    expect(schema.safeParse({ ...base, durationMinutes: 600 }).success).toBe(true);
    expect(schema.safeParse({ ...base, durationMinutes: 601 }).success).toBe(false);
    expect(schema.safeParse({ ...base, durationMinutes: 30.5 }).success).toBe(false);
  });

  it('rejects non-UUID ids and invalid dates', () => {
    expect(schema.safeParse({ ...base, venueId: 'x' }).success).toBe(false);
    expect(schema.safeParse({ ...base, sportId: 'x' }).success).toBe(false);
    expect(schema.safeParse({ ...base, start: 'morgen' }).success).toBe(false);
    expect(schema.safeParse({ ...base, end: 'bald' }).success).toBe(false);
  });
});
