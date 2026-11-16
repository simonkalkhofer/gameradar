import { describe, expect, it } from 'vitest';
import { profileUpdateSchema } from './profile.js';

const UUID = '3f2b8c1e-5d4a-4b6e-9a1c-2d7e8f9a0b1c';

describe('profileUpdateSchema (FA-21)', () => {
  it('accepts a nickname only', () => {
    expect(profileUpdateSchema.safeParse({ nickname: 'Max' }).success).toBe(true);
  });

  it('accepts a full profile', () => {
    const result = profileUpdateSchema.safeParse({
      nickname: 'Max',
      district: 7,
      bio: 'Ich spiele gern Basketball.',
      favoriteSportIds: [UUID],
    });
    expect(result.success).toBe(true);
  });

  it('rejects an invalid nickname', () => {
    expect(profileUpdateSchema.safeParse({ nickname: 'ab' }).success).toBe(false);
  });

  it('validates the district range 1-23', () => {
    expect(profileUpdateSchema.safeParse({ nickname: 'Max', district: 0 }).success).toBe(false);
    expect(profileUpdateSchema.safeParse({ nickname: 'Max', district: 23 }).success).toBe(true);
    expect(profileUpdateSchema.safeParse({ nickname: 'Max', district: 24 }).success).toBe(false);
  });

  it('limits the bio to 300 characters', () => {
    expect(profileUpdateSchema.safeParse({ nickname: 'Max', bio: 'a'.repeat(300) }).success).toBe(
      true,
    );
    const tooLong = profileUpdateSchema.safeParse({ nickname: 'Max', bio: 'a'.repeat(301) });
    expect(tooLong.success).toBe(false);
    expect(!tooLong.success && tooLong.error.issues[0]?.message).toBe(
      'Die Kurzbeschreibung darf höchstens 300 Zeichen lang sein.',
    );
  });

  it('requires UUIDs in favoriteSportIds', () => {
    expect(profileUpdateSchema.safeParse({ nickname: 'Max', favoriteSportIds: [] }).success).toBe(
      true,
    );
    expect(
      profileUpdateSchema.safeParse({ nickname: 'Max', favoriteSportIds: ['x'] }).success,
    ).toBe(false);
  });
});
