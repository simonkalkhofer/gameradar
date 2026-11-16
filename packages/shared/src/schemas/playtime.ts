import { z } from 'zod';
import type { Clock } from '../utils/clock.js';
import { isAfter, isInFuture } from '../utils/dates.js';
import { uuidSchema } from './primitives.js';
import { isoDateSchema } from './time.js';

export const PLAYTIME_DURATION_MIN = 15;
export const PLAYTIME_DURATION_MAX = 600;

const DURATION_MESSAGE = 'Die Dauer muss zwischen 15 und 600 Minuten liegen.';

/** Announce a playtime at a venue (FA-06). Either `end` or `durationMinutes`, never both. */
export function createPlaytimeSchema(now: Clock) {
  return z
    .object({
      venueId: uuidSchema,
      sportId: uuidSchema,
      start: isoDateSchema('Bitte eine gültige Startzeit angeben.'),
      end: isoDateSchema('Bitte eine gültige Endzeit angeben.').optional(),
      durationMinutes: z
        .number({ error: DURATION_MESSAGE })
        .int({ error: DURATION_MESSAGE })
        .min(PLAYTIME_DURATION_MIN, { error: DURATION_MESSAGE })
        .max(PLAYTIME_DURATION_MAX, { error: DURATION_MESSAGE })
        .optional(),
    })
    .superRefine((value, ctx) => {
      // Cross-field rules only make sense once the fields themselves parsed.
      if (!(value.start instanceof Date)) return;
      if (!isInFuture(value.start, now())) {
        ctx.addIssue({
          code: 'custom',
          path: ['start'],
          message: 'Die Startzeit muss in der Zukunft liegen.',
        });
      }
      if (value.end !== undefined && value.durationMinutes !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['durationMinutes'],
          message: 'Bitte entweder Endzeit oder Dauer angeben, nicht beides.',
        });
      } else if (value.end instanceof Date && !isAfter(value.end, value.start)) {
        ctx.addIssue({
          code: 'custom',
          path: ['end'],
          message: 'Die Endzeit muss nach der Startzeit liegen.',
        });
      }
    });
}
export type CreatePlaytimeInput = z.infer<ReturnType<typeof createPlaytimeSchema>>;
