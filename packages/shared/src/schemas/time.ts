import { z } from 'zod';

/** ISO-8601 date-time string (with offset or Z) converted to a Date. */
export function isoDateSchema(message: string) {
  return z.iso.datetime({ offset: true, error: message }).transform((value) => new Date(value));
}
