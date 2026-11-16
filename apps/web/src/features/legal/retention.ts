/**
 * Retention periods of SRS 4.1.2 (Archivierung). They live only here because `@gameradar/shared`
 * has no constants for them yet; the backend must use the same numbers.
 */
export const EXPIRED_ENTRIES_RETENTION_DAYS = 30; // playtimes, waiting list entries, events
export const CHAT_RETENTION_DAYS = 90; // after the game
export const BACKUP_RETENTION_DAYS = 14; // daily backups
