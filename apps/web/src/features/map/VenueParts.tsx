import { CalendarDays, MapPin, Navigation } from 'lucide-react';
import { VIENNA_DISTRICTS, formatDistance, type SportDto } from '@gameradar/shared';
import type { VenueListItemDto } from '@gameradar/shared';
import { SportBadge, type SportLike } from '../../components/SportBadge';
import { formatEventTime } from './viennaTime';

/** SportBadge input from an API sport. */
export function toSportLike(sport: SportDto): SportLike {
  return { nameDe: sport.name, iconKey: sport.iconKey, color: sport.color };
}

/** "Favoriten (10. Bezirk)" or `null` when the district is unknown. */
export function districtLabel(district: number | null): string | null {
  if (district === null) return null;
  const entry = VIENNA_DISTRICTS.find((candidate) => candidate.number === district);
  return entry ? `${entry.name} (${district}. Bezirk)` : `${district}. Bezirk`;
}

export function sportsOfVenue(
  venue: Pick<VenueListItemDto, 'sportIds'>,
  sportsById: ReadonlyMap<string, SportDto>,
): SportDto[] {
  return venue.sportIds.flatMap((id) => {
    const sport = sportsById.get(id);
    return sport ? [sport] : [];
  });
}

export function VenueSportBadges({ sports }: { sports: readonly SportDto[] }) {
  if (sports.length === 0) return null;
  return (
    <ul aria-label="Sportarten" className="flex flex-wrap gap-1.5">
      {sports.map((sport) => (
        <li key={sport.id}>
          <SportBadge sport={toSportLike(sport)} />
        </li>
      ))}
    </ul>
  );
}

/** Address, district, distance and (for events) title and time as one compact fact list. */
export function VenueFacts({ venue }: { venue: VenueListItemDto }) {
  const district = districtLabel(venue.district);
  return (
    <dl className="flex flex-col gap-1 text-sm text-fg-muted">
      {venue.event ? (
        <div className="flex items-start gap-2">
          <dt className="sr-only">Event</dt>
          <CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <dd>
            <span className="font-semibold text-fg">{venue.event.title}</span>
            {' · '}
            {formatEventTime(venue.event.start, venue.event.end)}
          </dd>
        </div>
      ) : null}
      {venue.address || district ? (
        <div className="flex items-start gap-2">
          <dt className="sr-only">Adresse</dt>
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <dd>{[venue.address, district].filter(Boolean).join(' · ')}</dd>
        </div>
      ) : null}
      {venue.distanceMeters !== undefined ? (
        <div className="flex items-start gap-2">
          <dt className="sr-only">Entfernung</dt>
          <Navigation aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <dd>{formatDistance(venue.distanceMeters)} entfernt</dd>
        </div>
      ) : null}
    </dl>
  );
}
