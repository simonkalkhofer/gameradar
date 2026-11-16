import { z } from 'zod';
import { levelVerdictSchema, uuidSchema } from './primitives.js';

/** Level rating of an opponent after a confirmed game (E2). */
export const levelRatingSchema = z.object({
  matchId: uuidSchema,
  ratedUserId: uuidSchema,
  verdict: levelVerdictSchema,
});
export type LevelRatingInput = z.infer<typeof levelRatingSchema>;
