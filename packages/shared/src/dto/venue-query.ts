import { z } from 'zod';
import { districtNumberSchema } from '../domain/districts.js';
import { VENUE_TYPES } from '../domain/enums.js';
import { uuidSchema } from '../schemas/primitives.js';
import { isoDateTimeStringSchema } from './venue.js';

export const VENUE_RADIUS_MIN = 100;
export const VENUE_RADIUS_MAX = 20000;
export const VENUE_SEARCH_MIN = 2;
export const VENUE_SEARCH_MAX = 80;

const SEARCH_MESSAGE = 'Der Suchbegriff muss 2 bis 80 Zeichen lang sein.';
const RADIUS_MESSAGE = 'Der Umkreis muss zwischen 100 m und 20 km liegen.';

/**
 * Filter of `GET /api/v1/venues` (structured form; wire format: see `venueQueryToParams`).
 *
 * - `from`/`to` limit EVENT venues to events that overlap the period; fixed venues are unaffected.
 * - `radiusMeters` only works together with `near` (the distance is measured from there).
 */
export const venueQuerySchema = z
  .object({
    sportIds: z.array(uuidSchema).optional(),
    district: districtNumberSchema.optional(),
    near: z
      .object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
      })
      .optional(),
    radiusMeters: z
      .number()
      .int()
      .min(VENUE_RADIUS_MIN, { error: RADIUS_MESSAGE })
      .max(VENUE_RADIUS_MAX, { error: RADIUS_MESSAGE })
      .optional(),
    q: z
      .string()
      .trim()
      .min(VENUE_SEARCH_MIN, { error: SEARCH_MESSAGE })
      .max(VENUE_SEARCH_MAX, { error: SEARCH_MESSAGE })
      .optional(),
    from: isoDateTimeStringSchema.optional(),
    to: isoDateTimeStringSchema.optional(),
    types: z.array(z.enum(VENUE_TYPES)).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.radiusMeters !== undefined && value.near === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['radiusMeters'],
        message: 'Ein Umkreis braucht einen Standort.',
      });
    }
    if (value.from !== undefined && value.to !== undefined) {
      if (!(Date.parse(value.to) > Date.parse(value.from))) {
        ctx.addIssue({
          code: 'custom',
          path: ['to'],
          message: 'Das Ende muss nach dem Beginn liegen.',
        });
      }
    }
  });
export type VenueQuery = z.infer<typeof venueQuerySchema>;

/** Flat string parameters as they appear in the URL query string. */
export type VenueQueryParams = Record<string, string>;

/**
 * Wire format of the venue filter (query string of `GET /api/v1/venues`):
 * `sportIds=<uuid>,<uuid>`, `district=10`, `near=<lat>,<lng>`, `radiusMeters=1000`, `q=text`,
 * `from=<ISO>`, `to=<ISO>`, `types=FIXED,EVENT`. Absent filters are omitted.
 */
export function venueQueryToParams(query: VenueQuery): VenueQueryParams {
  const params: VenueQueryParams = {};
  if (query.sportIds?.length) params.sportIds = query.sportIds.join(',');
  if (query.district !== undefined) params.district = String(query.district);
  if (query.near) params.near = `${query.near.lat},${query.near.lng}`;
  if (query.radiusMeters !== undefined) params.radiusMeters = String(query.radiusMeters);
  if (query.q !== undefined) params.q = query.q;
  if (query.from !== undefined) params.from = query.from;
  if (query.to !== undefined) params.to = query.to;
  if (query.types?.length) params.types = query.types.join(',');
  return params;
}

function splitList(value: string | undefined): string[] | undefined {
  if (value === undefined || value === '') return undefined;
  return value.split(',').map((part) => part.trim());
}

function toNumber(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === '') return undefined;
  return Number(value);
}

/**
 * Inverse of `venueQueryToParams`: converts wire parameters into a validated `VenueQuery`
 * (for the API controller). Invalid input yields `success: false` with zod issues.
 */
export function parseVenueQueryParams(params: Readonly<Record<string, string | undefined>>) {
  let near: { lat: number; lng: number } | undefined;
  const nearParts = splitList(params.near);
  if (nearParts) {
    near =
      nearParts.length === 2
        ? { lat: Number(nearParts[0]), lng: Number(nearParts[1]) }
        : { lat: Number.NaN, lng: Number.NaN };
  }
  return venueQuerySchema.safeParse({
    sportIds: splitList(params.sportIds),
    district: toNumber(params.district),
    near,
    radiusMeters: toNumber(params.radiusMeters),
    q: params.q,
    from: params.from,
    to: params.to,
    types: splitList(params.types),
  });
}
