import { describe, expect, it } from 'vitest';
import {
  emailSchema,
  eloSchema,
  levelSchema,
  levelVerdictSchema,
  nicknameSchema,
  passwordSchema,
  tierSchema,
  uuidSchema,
} from './primitives.js';

describe('emailSchema', () => {
  it('trims and lowercases a valid address', () => {
    expect(emailSchema.parse('  Max.Muster@Example.COM ')).toBe('max.muster@example.com');
  });

  it.each(['', 'abc', 'a@b', 'a b@c.de'])('rejects %j', (value) => {
    const result = emailSchema.safeParse(value);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Bitte eine gültige E-Mail-Adresse angeben.');
    }
  });

  it('rejects non-strings', () => {
    expect(emailSchema.safeParse(42).success).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('rejects 7 characters, accepts 8', () => {
    expect(passwordSchema.safeParse('1234567').success).toBe(false);
    expect(passwordSchema.safeParse('12345678').success).toBe(true);
  });

  it('accepts 128 characters, rejects 129', () => {
    expect(passwordSchema.safeParse('a'.repeat(128)).success).toBe(true);
    expect(passwordSchema.safeParse('a'.repeat(129)).success).toBe(false);
  });

  it('uses a German message', () => {
    const result = passwordSchema.safeParse('short');
    expect(!result.success && result.error.issues[0]?.message).toBe(
      'Das Passwort muss mindestens 8 Zeichen lang sein.',
    );
  });
});

describe('nicknameSchema', () => {
  it('enforces 3 to 20 characters (boundaries 2/3/20/21)', () => {
    expect(nicknameSchema.safeParse('ab').success).toBe(false);
    expect(nicknameSchema.safeParse('abc').success).toBe(true);
    expect(nicknameSchema.safeParse('a'.repeat(20)).success).toBe(true);
    const tooLong = nicknameSchema.safeParse('a'.repeat(21));
    expect(tooLong.success).toBe(false);
    expect(!tooLong.success && tooLong.error.issues[0]?.message).toBe(
      'Der Nickname muss 3 bis 20 Zeichen lang sein.',
    );
  });

  it('trims surrounding whitespace before measuring', () => {
    expect(nicknameSchema.parse('  abc  ')).toBe('abc');
    expect(nicknameSchema.safeParse('  ab  ').success).toBe(false);
  });

  it('allows letters incl. umlauts, digits and _ - .', () => {
    expect(nicknameSchema.safeParse('Jörg_Müller-1.0').success).toBe(true);
    expect(nicknameSchema.safeParse('Äöü').success).toBe(true);
  });

  it.each(['ab cd', 'abc!', 'abc@x', 'abc😀'])('rejects forbidden characters in %j', (value) => {
    expect(nicknameSchema.safeParse(value).success).toBe(false);
  });
});

describe('uuidSchema', () => {
  it('accepts a UUID and rejects other strings', () => {
    expect(uuidSchema.safeParse('3f2b8c1e-5d4a-4b6e-9a1c-2d7e8f9a0b1c').success).toBe(true);
    expect(uuidSchema.safeParse('not-a-uuid').success).toBe(false);
  });
});

describe('eloSchema (SRS 4.2.5)', () => {
  it.each([100, 1500, 3000])('accepts %i', (n) => {
    expect(eloSchema.safeParse(n).success).toBe(true);
  });

  it.each([99, 3001, 1500.5, Number.NaN, '1500'])('rejects %j', (n) => {
    expect(eloSchema.safeParse(n).success).toBe(false);
  });
});

describe('levelSchema (SRS 4.2.5)', () => {
  it.each([1, 5, 10])('accepts %i', (n) => {
    expect(levelSchema.safeParse(n).success).toBe(true);
  });

  it.each([0, 11, 2.5, -1])('rejects %j', (n) => {
    expect(levelSchema.safeParse(n).success).toBe(false);
  });
});

describe('tierSchema and levelVerdictSchema', () => {
  it('accepts every tier and rejects unknown values', () => {
    for (const tier of ['BEGINNER', 'ADVANCED', 'VERY_GOOD', 'PRO']) {
      expect(tierSchema.safeParse(tier).success).toBe(true);
    }
    expect(tierSchema.safeParse('EXPERT').success).toBe(false);
    expect(tierSchema.safeParse('beginner').success).toBe(false);
  });

  it('accepts every verdict and rejects unknown values', () => {
    for (const verdict of ['TOO_LOW', 'FITTING', 'TOO_HIGH']) {
      expect(levelVerdictSchema.safeParse(verdict).success).toBe(true);
    }
    expect(levelVerdictSchema.safeParse('MAYBE').success).toBe(false);
  });
});
