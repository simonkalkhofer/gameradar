const LIST_FORMAT = new Intl.ListFormat('de', { style: 'long', type: 'conjunction' });

/** "A, B und C" (German list). */
export function joinList(items: readonly string[]): string {
  return LIST_FORMAT.format(items);
}

const SIGNED = { '-1': '−1', '0': '±0', '1': '+1' } as const;

/** Level change as shown to people: +1, ±0 or −1 (real minus sign). */
export function formatDelta(delta: -1 | 0 | 1): string {
  return SIGNED[String(delta) as keyof typeof SIGNED];
}
