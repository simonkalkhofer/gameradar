import { z } from 'zod';
import { districtNumberSchema } from '../domain/districts.js';
import { VENUE_TYPES } from '../domain/enums.js';
import { uuidSchema } from '../schemas/primitives.js';

/** ISO-8601 date-time with offset or `Z`, kept as string (the wire format). */
export const isoDateTimeStringSchema = z.iso.datetime({
  offset: true,
  error: 'Bitte eine gültige Zeit im ISO-Format angeben.',
});

/** Event data of a venue of type `EVENT`: title and time only (guest view, E8). */
export const venueEventDtoSchema = z.object({
  id: uuidSchema,
  title: z.string().min(1),
  start: isoDateTimeStringSchema,
  end: isoDateTimeStringSchema.nullable(),
});
export type VenueEventDto = z.infer<typeof venueEventDtoSchema>;

/**
 * Fields shared by list entries and the detail view. Contains NO persons, playtimes or waiting
 * lists: those are only visible after login and have their own endpoints.
 */
const venueBaseShape = {
  id: uuidSchema,
  type: z.enum(VENUE_TYPES),
  name: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  address: z.string().nullable(),
  /** Vienna district 1-23, `null` when unknown. */
  district: districtNumberSchema.nullable(),
  sportIds: z.array(uuidSchema),
  /** Distance in meters. Only present when the request contained `near`. */
  distanceMeters: z.number().min(0).optional(),
  /** Present exactly for `type: 'EVENT'`. */
  event: venueEventDtoSchema.optional(),
};

function checkEventConsistency(
  value: { type: (typeof VENUE_TYPES)[number]; event?: unknown },
  ctx: z.RefinementCtx,
): void {
  if (value.type === 'EVENT' && value.event === undefined) {
    ctx.addIssue({ code: 'custom', path: ['event'], message: 'Ein Event-Ort braucht Eventdaten.' });
  }
  if (value.type === 'FIXED' && value.event !== undefined) {
    ctx.addIssue({
      code: 'custom',
      path: ['event'],
      message: 'Ein fester Ort hat keine Eventdaten.',
    });
  }
}

/** One entry of `GET /api/v1/venues`. */
export const venueListItemDtoSchema = z.object(venueBaseShape).superRefine(checkEventConsistency);
export type VenueListItemDto = z.infer<typeof venueListItemDtoSchema>;

export const VENUE_SOURCES = Object.freeze(['OGD_WIEN', 'OSM', 'ADMIN', 'USER_EVENT'] as const);
export type VenueSource = (typeof VENUE_SOURCES)[number];

/** Response of `GET /api/v1/venues`: all matches in one response (clustering happens in the browser). */
export const venuesResponseSchema = z.object({ items: z.array(venueListItemDtoSchema) });
export type VenuesResponse = z.infer<typeof venuesResponseSchema>;

/** Public part of `GET /api/v1/venues/:id` (playtimes, waiting list etc. come from other endpoints). */
export const venueDetailDtoSchema = z
  .object({
    ...venueBaseShape,
    amenities: z.array(z.string()),
    source: z.enum(VENUE_SOURCES),
    /** Only present for signed-in users. */
    isFavorite: z.boolean().optional(),
  })
  .superRefine(checkEventConsistency);
export type VenueDetailDto = z.infer<typeof venueDetailDtoSchema>;
