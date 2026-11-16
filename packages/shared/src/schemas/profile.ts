import { z } from 'zod';
import { districtNumberSchema } from '../domain/districts.js';
import { nicknameSchema, uuidSchema } from './primitives.js';

export const BIO_MAX = 300;

export const profileUpdateSchema = z.object({
  nickname: nicknameSchema,
  district: districtNumberSchema.optional(),
  bio: z
    .string({ error: 'Die Kurzbeschreibung ist ungültig.' })
    .trim()
    .max(BIO_MAX, { error: 'Die Kurzbeschreibung darf höchstens 300 Zeichen lang sein.' })
    .optional(),
  favoriteSportIds: z.array(uuidSchema).optional(),
});
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
