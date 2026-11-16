/** Time helpers for the Europe/Vienna zone (E12: stored in UTC, shown in Vienna time). */

export const VIENNA_TIME_ZONE = 'Europe/Vienna';

const PARTS_FORMAT = new Intl.DateTimeFormat('en-US', {
  timeZone: VIENNA_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  weekday: 'short',
});

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export type ViennaParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  /** ISO weekday: Monday = 1 ... Sunday = 7. */
  weekday: number;
};

/** Calendar fields of an instant as seen in Vienna. */
export function viennaParts(date: Date): ViennaParts {
  const values: Record<string, string> = {};
  for (const part of PARTS_FORMAT.formatToParts(date)) values[part.type] = part.value;
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    weekday: WEEKDAYS.indexOf(values.weekday ?? '') + 1,
  };
}

/** Offset of Vienna from UTC at the given instant, in minutes (60 or 120). */
function viennaOffsetMinutes(date: Date): number {
  const p = viennaParts(date);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  const truncated = Math.floor(date.getTime() / 60_000) * 60_000;
  return Math.round((asUtc - truncated) / 60_000);
}

/** The instant at which the Vienna wall clock shows the given date and time. */
export function viennaLocalToDate(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
): Date {
  const naive = Date.UTC(year, month - 1, day, hour, minute);
  let result = naive - viennaOffsetMinutes(new Date(naive)) * 60_000;
  // Near a DST switch the first guess can be off by one hour; correct once.
  result = naive - viennaOffsetMinutes(new Date(result)) * 60_000;
  return new Date(result);
}

/** `year`, `month`, `day` shifted by whole days (pure calendar arithmetic). */
export function addCalendarDays(
  year: number,
  month: number,
  day: number,
  days: number,
): { year: number; month: number; day: number } {
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

/** Start (00:00 Vienna time) of the day that `date` falls into. */
export function startOfViennaDay(date: Date, plusDays = 0): Date {
  const p = viennaParts(date);
  const target = addCalendarDays(p.year, p.month, p.day, plusDays);
  return viennaLocalToDate(target.year, target.month, target.day);
}

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('de-AT', {
  timeZone: VIENNA_TIME_ZONE,
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

const TIME_FORMAT = new Intl.DateTimeFormat('de-AT', {
  timeZone: VIENNA_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
});

/** "Sa., 21.11., 14:00" (Vienna time). */
export function formatViennaDateTime(iso: string): string {
  return DATE_TIME_FORMAT.format(new Date(iso));
}

/** "Sa., 21.11., 14:00 bis 16:00 Uhr" (same day) or with a second date; `end` may be null. */
export function formatEventTime(start: string, end: string | null): string {
  if (!end) return `${formatViennaDateTime(start)} Uhr`;
  const a = viennaParts(new Date(start));
  const b = viennaParts(new Date(end));
  const sameDay = a.year === b.year && a.month === b.month && a.day === b.day;
  return sameDay
    ? `${formatViennaDateTime(start)} bis ${TIME_FORMAT.format(new Date(end))} Uhr`
    : `${formatViennaDateTime(start)} bis ${formatViennaDateTime(end)} Uhr`;
}
