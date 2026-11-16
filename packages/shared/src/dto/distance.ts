/**
 * Formats a distance for display, rounded to 100 m (SRS 4.3.4), German decimal comma:
 * under 50 m -> "unter 100 m", 300 m -> "300 m", 1250 m -> "1,3 km", 1000 m -> "1 km".
 * Invalid input (negative, NaN, infinite) yields an en dash.
 */
export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '–';
  const hundreds = Math.round(meters / 100);
  if (hundreds === 0) return 'unter 100 m';
  if (hundreds < 10) return `${hundreds * 100} m`;
  const kilometers = hundreds / 10;
  const text = Number.isInteger(kilometers) ? String(kilometers) : kilometers.toFixed(1);
  return `${text.replace('.', ',')} km`;
}
