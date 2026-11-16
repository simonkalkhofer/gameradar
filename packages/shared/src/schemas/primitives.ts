import { z } from 'zod';
import { LEVEL_VERDICTS } from '../domain/enums.js';
import { ELO_MAX, ELO_MIN, LEVEL_MAX, LEVEL_MIN, TIERS } from '../domain/tiers.js';

export const NICKNAME_MIN = 3;
export const NICKNAME_MAX = 20;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export const emailSchema = z
  .string({ error: 'Bitte eine E-Mail-Adresse angeben.' })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Bitte eine gültige E-Mail-Adresse angeben.' }));

export const passwordSchema = z
  .string({ error: 'Bitte ein Passwort angeben.' })
  .min(PASSWORD_MIN, { error: 'Das Passwort muss mindestens 8 Zeichen lang sein.' })
  .max(PASSWORD_MAX, { error: 'Das Passwort darf höchstens 128 Zeichen lang sein.' });

const NICKNAME_LENGTH_MESSAGE = 'Der Nickname muss 3 bis 20 Zeichen lang sein.';

export const nicknameSchema = z
  .string({ error: 'Bitte einen Nickname angeben.' })
  .trim()
  .min(NICKNAME_MIN, { error: NICKNAME_LENGTH_MESSAGE })
  .max(NICKNAME_MAX, { error: NICKNAME_LENGTH_MESSAGE })
  .regex(/^[\p{L}\p{N}_.-]+$/u, {
    error: 'Der Nickname darf nur Buchstaben, Ziffern sowie _ - . enthalten.',
  });

export const uuidSchema = z.uuid({ error: 'Ungültige ID.' });

export const eloSchema = z
  .number({ error: 'Die ELO muss eine ganze Zahl von 100 bis 3000 sein.' })
  .int({ error: 'Die ELO muss eine ganze Zahl von 100 bis 3000 sein.' })
  .min(ELO_MIN, { error: 'Die ELO muss eine ganze Zahl von 100 bis 3000 sein.' })
  .max(ELO_MAX, { error: 'Die ELO muss eine ganze Zahl von 100 bis 3000 sein.' });

export const levelSchema = z
  .number({ error: 'Das Level muss eine ganze Zahl von 1 bis 10 sein.' })
  .int({ error: 'Das Level muss eine ganze Zahl von 1 bis 10 sein.' })
  .min(LEVEL_MIN, { error: 'Das Level muss eine ganze Zahl von 1 bis 10 sein.' })
  .max(LEVEL_MAX, { error: 'Das Level muss eine ganze Zahl von 1 bis 10 sein.' });

export const tierSchema = z.enum(TIERS, {
  error: 'Bitte eine Stufe (Anfänger, Fortgeschritten, Sehr gut, Profi) wählen.',
});

export const levelVerdictSchema = z.enum(LEVEL_VERDICTS, {
  error: 'Bitte eine Bewertung wählen.',
});
