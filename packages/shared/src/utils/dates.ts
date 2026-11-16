/** True if `date` is strictly after `now`. */
export function isInFuture(date: Date, now: Date): boolean {
  return date.getTime() > now.getTime();
}

/** True if `end` is strictly after `start`. */
export function isAfter(end: Date, start: Date): boolean {
  return end.getTime() > start.getTime();
}
