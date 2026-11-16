import { describe, expect, it } from 'vitest';
import { createEventSchema } from './event.js';

const NOW = new Date('2026-06-15T10:00:00Z');
const schema = createEventSchema(() => NOW);
const SPORT = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const base = {
  title: 'Frisbee im Park',
  sportId: SPORT,
  lat: 48.2,
  lng: 16.37,
  start: '2026-06-20T15:00:00Z',
  maxParticipants: 10,
};

describe('createEventSchema (FA-14)', () => {
  it('accepts a valid event with optional fields', () => {
    const result = schema.safeParse({
      ...base,
      end: '2026-06-20T17:00:00Z',
      description: 'Bitte Wasser mitbringen.',
    });
    expect(result.success).toBe(true);
    expect(result.success && result.data.start).toBeInstanceOf(Date);
  });

  it('accepts a minimal event', () => {
    expect(schema.safeParse(base).success).toBe(true);
  });

  it('checks the title length 2/3/80/81', () => {
    expect(schema.safeParse({ ...base, title: 'ab' }).success).toBe(false);
    expect(schema.safeParse({ ...base, title: 'abc' }).success).toBe(true);
    expect(schema.safeParse({ ...base, title: 'a'.repeat(80) }).success).toBe(true);
    expect(schema.safeParse({ ...base, title: 'a'.repeat(81) }).success).toBe(false);
  });

  it('checks maxParticipants 1/2/200/201 and integers', () => {
    expect(schema.safeParse({ ...base, maxParticipants: 1 }).success).toBe(false);
    expect(schema.safeParse({ ...base, maxParticipants: 2 }).success).toBe(true);
    expect(schema.safeParse({ ...base, maxParticipants: 200 }).success).toBe(true);
    expect(schema.safeParse({ ...base, maxParticipants: 201 }).success).toBe(false);
    expect(schema.safeParse({ ...base, maxParticipants: 2.5 }).success).toBe(false);
  });

  it('requires the location inside the Vienna bounding box', () => {
    expect(schema.safeParse({ ...base, lat: 48.1, lng: 16.17 }).success).toBe(true);
    expect(schema.safeParse({ ...base, lat: 48.33, lng: 16.58 }).success).toBe(true);
    for (const bad of [
      { lat: 48.09 },
      { lat: 48.34 },
      { lng: 16.16 },
      { lng: 16.59 },
      { lat: 47.07, lng: 15.44 }, // Graz
    ]) {
      const result = schema.safeParse({ ...base, ...bad });
      expect(result.success).toBe(false);
      expect(!result.success && result.error.issues[0]?.message).toBe(
        'Der Ort muss in Wien liegen.',
      );
    }
  });

  it('rejects an event start in the past (SRS 4.2.5)', () => {
    const result = schema.safeParse({ ...base, start: '2026-06-14T15:00:00Z' });
    expect(result.success).toBe(false);
    expect(!result.success && result.error.issues[0]?.path).toEqual(['start']);
  });

  it('rejects end before or equal to start', () => {
    expect(schema.safeParse({ ...base, end: '2026-06-20T14:00:00Z' }).success).toBe(false);
    expect(schema.safeParse({ ...base, end: base.start }).success).toBe(false);
  });

  it('limits the description to 1000 characters', () => {
    expect(schema.safeParse({ ...base, description: 'a'.repeat(1000) }).success).toBe(true);
    expect(schema.safeParse({ ...base, description: 'a'.repeat(1001) }).success).toBe(false);
  });

  it('rejects invalid sportId and non-numeric coordinates', () => {
    expect(schema.safeParse({ ...base, sportId: 'x' }).success).toBe(false);
    expect(schema.safeParse({ ...base, lat: '48.2' }).success).toBe(false);
  });
});
