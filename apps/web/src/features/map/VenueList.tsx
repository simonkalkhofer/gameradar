import { Link, useLocation } from 'react-router';
import { MapPinOff, ServerCrash } from 'lucide-react';
import type { SportDto, VenueListItemDto } from '@gameradar/shared';
import { ApiError } from '../../app/api/client';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { VenueFacts, VenueSportBadges, sportsOfVenue } from './VenueParts';

/** Nearest first when distances are known, otherwise alphabetical (German collation). */
export function sortVenues(venues: readonly VenueListItemDto[]): VenueListItemDto[] {
  return [...venues].sort((a, b) => {
    if (a.distanceMeters !== undefined && b.distanceMeters !== undefined) {
      return a.distanceMeters - b.distanceMeters || a.name.localeCompare(b.name, 'de');
    }
    return a.name.localeCompare(b.name, 'de');
  });
}

/** "1 Ort" / "12 Orte" - also the text announced to screen readers. */
export function resultCountText(count: number): string {
  return count === 1 ? '1 Ort gefunden' : `${count} Orte gefunden`;
}

export type VenueListProps = {
  venues: readonly VenueListItemDto[];
  sportsById: ReadonlyMap<string, SportDto>;
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  /** Any filter or search is active (changes the empty-state text and offers a reset). */
  filtered: boolean;
  onResetFilters: () => void;
};

/**
 * List view: the accessible twin of the map. Same filtered venues, sorted by distance or name.
 * The result count sits in a polite live region.
 */
export function VenueList({
  venues,
  sportsById,
  loading,
  error,
  onRetry,
  filtered,
  onResetFilters,
}: VenueListProps) {
  const location = useLocation();
  const from = `${location.pathname}${location.search}`;

  if (error) {
    return (
      <EmptyState
        icon={ServerCrash}
        title="Orte konnten nicht geladen werden"
        description={
          error instanceof ApiError
            ? error.userMessage
            : 'Etwas ist schiefgelaufen. Bitte versuche es erneut.'
        }
        actions={<Button onClick={onRetry}>Erneut versuchen</Button>}
      />
    );
  }

  if (loading) {
    return (
      <div role="status" className="flex flex-col gap-3 p-4">
        <span className="sr-only">Orte werden geladen …</span>
        {[0, 1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  const sorted = sortVenues(venues);
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-3 p-4">
      <p role="status" aria-live="polite" className="text-sm font-semibold text-fg-muted">
        {resultCountText(sorted.length)}
      </p>
      {sorted.length === 0 ? (
        <EmptyState
          icon={MapPinOff}
          title="Keine Orte gefunden"
          description={
            filtered
              ? 'Mit diesen Filtern gibt es keinen passenden Ort. Lockere die Filter oder setze sie zurück.'
              : 'Hier gibt es noch keine Orte.'
          }
          actions={
            filtered ? (
              <Button variant="secondary" onClick={onResetFilters}>
                Filter zurücksetzen
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {sorted.map((venue) => (
            <li
              key={venue.id}
              className="relative flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 shadow-card focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-focus-ring hover:bg-surface-raised"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">
                  <Link
                    to={`/orte/${venue.id}`}
                    state={{ from }}
                    className="outline-none after:absolute after:inset-0 after:content-['']"
                  >
                    {venue.name}
                  </Link>
                </h2>
                {venue.type === 'EVENT' ? <Badge tone="info">Event</Badge> : null}
              </div>
              <VenueFacts venue={venue} />
              <VenueSportBadges sports={sportsOfVenue(venue, sportsById)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
