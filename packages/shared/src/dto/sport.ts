import { z } from 'zod';
import { SCALE_TYPES, SPORT_MODES } from '../domain/enums.js';
import { uuidSchema } from '../schemas/primitives.js';

/** Sport as delivered by `GET /api/v1/sports`. */
export const sportDtoSchema = z.object({
  id: uuidSchema,
  /** Stable machine key, e.g. `basketball`. Used in URLs and for lookups. */
  key: z.string().min(1),
  /** German display name. */
  name: z.string().min(1),
  /** Export name of a lucide icon (see `DEFAULT_SPORTS`); unknown keys use a fallback in the UI. */
  iconKey: z.string().min(1),
  /** Sport color as 6-digit hex. */
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, { error: 'Die Farbe muss ein Hex-Wert sein.' }),
  scaleType: z.enum(SCALE_TYPES),
  mode: z.enum(SPORT_MODES),
  active: z.boolean(),
});
export type SportDto = z.infer<typeof sportDtoSchema>;

/** Response of `GET /api/v1/sports`. */
export const sportsResponseSchema = z.object({ items: z.array(sportDtoSchema) });
export type SportsResponse = z.infer<typeof sportsResponseSchema>;
