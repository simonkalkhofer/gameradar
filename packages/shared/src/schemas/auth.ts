import { z } from 'zod';
import type { Clock } from '../utils/clock.js';
import { systemClock } from '../utils/clock.js';
import { requiresParentalConsent } from '../utils/consent.js';
import { emailSchema, nicknameSchema, passwordSchema } from './primitives.js';

export const BIRTH_YEAR_MIN = 1900;

/** Registration schema. The clock is injected so the birth-year upper bound is testable. */
export function createRegisterSchema(now: Clock) {
  const currentYear = () => now().getFullYear();
  const birthYearMessage = () =>
    `Bitte ein gültiges Geburtsjahr zwischen ${BIRTH_YEAR_MIN} und ${currentYear()} angeben.`;

  return z
    .object({
      email: emailSchema,
      password: passwordSchema,
      nickname: nicknameSchema,
      birthYear: z
        .number({ error: birthYearMessage })
        .int({ error: birthYearMessage })
        .min(BIRTH_YEAR_MIN, { error: birthYearMessage })
        .refine((year) => year <= currentYear(), { error: birthYearMessage }),
      parentalConsent: z.boolean().optional(),
    })
    .superRefine((value, ctx) => {
      if (typeof value.birthYear !== 'number') return;
      if (
        requiresParentalConsent(value.birthYear, currentYear()) &&
        value.parentalConsent !== true
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['parentalConsent'],
          message: 'Die Zustimmung der Eltern ist erforderlich.',
        });
      }
    });
}
export type RegisterInput = z.infer<ReturnType<typeof createRegisterSchema>>;

/** Default instance bound to the system clock (read only at parse time). */
export const registerSchema = createRegisterSchema(systemClock);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: 'Bitte ein Passwort angeben.' }).min(1, {
    error: 'Bitte ein Passwort angeben.',
  }),
});
export type LoginInput = z.infer<typeof loginSchema>;
