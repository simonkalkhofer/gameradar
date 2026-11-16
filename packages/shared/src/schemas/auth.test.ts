import { describe, expect, it } from 'vitest';
import { createRegisterSchema, loginSchema, registerSchema } from './auth.js';

const NOW = new Date('2026-06-15T10:00:00Z');
const schema = createRegisterSchema(() => NOW);

const valid = {
  email: 'Max@Example.com',
  password: 'geheim123',
  nickname: 'MaxM',
  birthYear: 1995,
};

describe('registerSchema (FA-01)', () => {
  it('accepts an adult without consent and normalizes the email', () => {
    const result = schema.safeParse(valid);
    expect(result.success).toBe(true);
    expect(result.success && result.data.email).toBe('max@example.com');
  });

  it('applies field rules (invalid email, short password, short nickname)', () => {
    const result = schema.safeParse({
      ...valid,
      email: 'x',
      password: '1234567',
      nickname: 'ab',
    });
    expect(result.success).toBe(false);
    const paths = !result.success ? result.error.issues.map((i) => i.path[0]) : [];
    expect(paths).toEqual(expect.arrayContaining(['email', 'password', 'nickname']));
  });

  it('rejects a person aged 14 without consent, error on parentalConsent', () => {
    const result = schema.safeParse({ ...valid, birthYear: 2012 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['parentalConsent']);
      expect(result.error.issues[0]?.message).toBe('Die Zustimmung der Eltern ist erforderlich.');
    }
  });

  it('rejects explicit parentalConsent=false for a minor', () => {
    expect(schema.safeParse({ ...valid, birthYear: 2012, parentalConsent: false }).success).toBe(
      false,
    );
  });

  it('accepts a person aged 14 with consent', () => {
    expect(schema.safeParse({ ...valid, birthYear: 2012, parentalConsent: true }).success).toBe(
      true,
    );
  });

  it('does not require consent at age 15', () => {
    expect(schema.safeParse({ ...valid, birthYear: 2011 }).success).toBe(true);
  });

  it('uses the injected clock for the consent rule', () => {
    const later = createRegisterSchema(() => new Date('2030-01-01T00:00:00Z'));
    expect(later.safeParse({ ...valid, birthYear: 2012 }).success).toBe(true);
  });

  it('checks birth year bounds 1900 .. current year', () => {
    expect(schema.safeParse({ ...valid, birthYear: 1899 }).success).toBe(false);
    expect(schema.safeParse({ ...valid, birthYear: 1900 }).success).toBe(true);
    expect(schema.safeParse({ ...valid, birthYear: 2027 }).success).toBe(false);
    expect(schema.safeParse({ ...valid, birthYear: 2026, parentalConsent: true }).success).toBe(
      true,
    );
    expect(schema.safeParse({ ...valid, birthYear: 1995.5 }).success).toBe(false);
  });

  it('mentions the current year in the birth-year error', () => {
    const result = schema.safeParse({ ...valid, birthYear: 1800 });
    expect(!result.success && result.error.issues[0]?.message).toBe(
      'Bitte ein gültiges Geburtsjahr zwischen 1900 und 2026 angeben.',
    );
  });

  it('default instance is usable with the system clock', () => {
    expect(registerSchema.safeParse({ ...valid, birthYear: 1990 }).success).toBe(true);
  });
});

describe('loginSchema', () => {
  it('accepts email and password', () => {
    const result = loginSchema.safeParse({ email: ' A@B.de ', password: 'x' });
    expect(result.success && result.data.email).toBe('a@b.de');
  });

  it('rejects invalid email and empty password', () => {
    expect(loginSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.de', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.de' }).success).toBe(false);
  });
});
