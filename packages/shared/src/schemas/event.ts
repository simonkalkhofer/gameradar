import { z } from 'zod';
import type { Clock } from '../utils/clock.js';
import { isAfter, isInFuture } from '../utils/dates.js';
import { uuidSchema } from './primitives.js';
import { isoDateSchema } from './time.js';

/** Rough bounding box of Vienna. The exact city border is checked later by the backend (PostGIS). */
export const VIENNA_BOUNDS = Object.freeze({
  latMin: 48.1,
  latMax: 48.33,
  lngMin: 16.17,
  lngMax: 16.58,
} as const);

export const EVENT_TITLE_MIN = 3;
export const EVENT_TITLE_MAX = 80;
export const EVENT_PARTICIPANTS_MIN = 2;
export const EVENT_PARTICIPANTS_MAX = 200;
export const EVENT_DESCRIPTION_MAX = 1000;

const OUTSIDE_VIENNA = 'Der Ort muss in Wien liegen.';
const TITLE_MESSAGE = 'Der Titel muss 3 bis 80 Zeichen lang sein.';
const PARTICIPANTS_MESSAGE = 'Die maximale Teilnehmerzahl muss eine ganze Zahl von 2 bis 200 sein.';

export function createEventSchema(now: Clock) {
  return z
    .object({
      title: z
        .string({ error: TITLE_MESSAGE })
        .trim()
        .min(EVENT_TITLE_MIN, { error: TITLE_MESSAGE })
        .max(EVENT_TITLE_MAX, { error: TITLE_MESSAGE }),
      sportId: uuidSchema,
      lat: z
        .number({ error: OUTSIDE_VIENNA })
        .min(VIENNA_BOUNDS.latMin, { error: OUTSIDE_VIENNA })
        .max(VIENNA_BOUNDS.latMax, { error: OUTSIDE_VIENNA }),
      lng: z
        .number({ error: OUTSIDE_VIENNA })
        .min(VIENNA_BOUNDS.lngMin, { error: OUTSIDE_VIENNA })
        .max(VIENNA_BOUNDS.lngMax, { error: OUTSIDE_VIENNA }),
      start: isoDateSchema('Bitte eine gültige Startzeit angeben.'),
      end: isoDateSchema('Bitte eine gültige Endzeit angeben.').optional(),
      maxParticipants: z
        .number({ error: PARTICIPANTS_MESSAGE })
        .int({ error: PARTICIPANTS_MESSAGE })
        .min(EVENT_PARTICIPANTS_MIN, { error: PARTICIPANTS_MESSAGE })
        .max(EVENT_PARTICIPANTS_MAX, { error: PARTICIPANTS_MESSAGE }),
      description: z
        .string({ error: 'Die Beschreibung ist ungültig.' })
        .trim()
        .max(EVENT_DESCRIPTION_MAX, {
          error: 'Die Beschreibung darf höchstens 1000 Zeichen lang sein.',
        })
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
      if (value.end instanceof Date && !isAfter(value.end, value.start)) {
        ctx.addIssue({
          code: 'custom',
          path: ['end'],
          message: 'Die Endzeit muss nach der Startzeit liegen.',
        });
      }
    });
}
export type CreateEventInput = z.infer<ReturnType<typeof createEventSchema>>;
