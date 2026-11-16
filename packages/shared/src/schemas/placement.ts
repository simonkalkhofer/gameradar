import { z } from 'zod';
import { eloSchema, tierSchema, uuidSchema } from './primitives.js';

export const PLACEMENT_REASON_MIN = 20;
export const PLACEMENT_REASON_MAX = 500;

const REASON_MESSAGE = 'Die Begründung muss 20 bis 500 Zeichen lang sein.';

/**
 * Placement request (FA-18). Exactly one of `requestedTier` or `startElo`.
 * Whether tier or ELO fits the sport is checked by the backend.
 */
export const placementRequestSchema = z
  .object({
    sportId: uuidSchema,
    reason: z
      .string({ error: REASON_MESSAGE })
      .trim()
      .min(PLACEMENT_REASON_MIN, { error: REASON_MESSAGE })
      .max(PLACEMENT_REASON_MAX, { error: REASON_MESSAGE }),
    requestedTier: tierSchema.optional(),
    startElo: eloSchema.optional(),
  })
  .superRefine((value, ctx) => {
    const hasTier = value.requestedTier !== undefined;
    const hasElo = value.startElo !== undefined;
    if (hasTier === hasElo) {
      ctx.addIssue({
        code: 'custom',
        path: [hasTier ? 'startElo' : 'requestedTier'],
        message: hasTier
          ? 'Bitte entweder eine Stufe oder eine Start-ELO angeben, nicht beides.'
          : 'Bitte eine Stufe oder eine Start-ELO angeben.',
      });
    }
  });
export type PlacementRequestInput = z.infer<typeof placementRequestSchema>;
