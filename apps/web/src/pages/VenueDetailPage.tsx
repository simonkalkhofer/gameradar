import { Link, useLocation, useParams } from 'react-router';
import { ArrowLeft, MapPinOff, ServerCrash } from 'lucide-react';
import type { VenueSource } from '@gameradar/shared';
import { ApiError } from '../app/api/client';
import { useAuth } from '../app/auth/AuthProvider';
import { HELP_SOURCES_PATH } from '../app/paths';
import { Badge } from '../components/ui/Badge';
import { Button, buttonStyles } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { PageSkeleton } from '../components/ui/Skeleton';
import { useSports, useVenue } from '../features/map/api/hooks';
import { VenueFacts, VenueSportBadges, sportsOfVenue } from '../features/map/VenueParts';

const SOURCE_LABELS: Readonly<Record<VenueSource, string>> = {
  OGD_WIEN: 'Open Government Data Wien (CC BY 4.0)',
  OSM: 'OpenStreetMap-Mitwirkende (ODbL)',
  ADMIN: 'GameRadar-Team',
  USER_EVENT: 'Event, angelegt von einer Person aus der Community',
};

function BackLink({ to }: { to: string }) {
  return (
    <Link to={to} className={`${buttonStyles('ghost', 'sm')} -ml-3 mb-2`}>
      <ArrowLeft aria-hidden="true" className="size-5" />
      Zurück zur Karte
    </Link>
  );
}

/**
 * Venue detail page (public part of `VenueDetailDto`). Guests see no playtimes, waiting lists or
 * persons (E8) - only a note that these appear after signing in.
 */
export function VenueDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { status } = useAuth();
  const venueQuery = useVenue(id);
  const sportsQuery = useSports();
  const back = (location.state as { from?: string } | null)?.from ?? '/';

  if (venueQuery.isPending) return <PageSkeleton />;

  if (venueQuery.isError) {
    const notFound = venueQuery.error instanceof ApiError && venueQuery.error.status === 404;
    return (
      <div className="mx-auto max-w-3xl p-5 pt-8">
        <title>{`${notFound ? 'Ort nicht gefunden' : 'Fehler'} – GameRadar`}</title>
        <EmptyState
          icon={notFound ? MapPinOff : ServerCrash}
          headingLevel={1}
          title={notFound ? 'Ort nicht gefunden' : 'Ort konnte nicht geladen werden'}
          description={
            notFound
              ? 'Diesen Ort gibt es nicht (mehr).'
              : venueQuery.error instanceof ApiError
                ? venueQuery.error.userMessage
                : 'Etwas ist schiefgelaufen. Bitte versuche es erneut.'
          }
          actions={
            notFound ? (
              <Link to="/" className={buttonStyles('primary', 'md')}>
                Zur Karte
              </Link>
            ) : (
              <Button onClick={() => void venueQuery.refetch()}>Erneut versuchen</Button>
            )
          }
        />
      </div>
    );
  }

  const venue = venueQuery.data;
  const sportsById = new Map((sportsQuery.data ?? []).map((sport) => [sport.id, sport]));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 p-5 pt-[max(1.25rem,var(--safe-top))]">
      <div>
        <BackLink to={back} />
        <PageHeader
          title={venue.name}
          description={venue.type === 'EVENT' ? <Badge tone="info">Event</Badge> : undefined}
        />
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-extrabold">Ort</h2>
        <VenueFacts venue={venue} />
        <div className="mt-3">
          <VenueSportBadges sports={sportsOfVenue(venue, sportsById)} />
        </div>
        {venue.amenities.length > 0 ? (
          <>
            <h3 className="mt-4 text-sm font-bold">Ausstattung</h3>
            <ul className="mt-1 list-inside list-disc text-fg-muted">
              {venue.amenities.map((amenity) => (
                <li key={amenity}>{amenity}</li>
              ))}
            </ul>
          </>
        ) : null}
        <p className="mt-4 text-sm text-fg-muted">
          Datenquelle: {SOURCE_LABELS[venue.source]}.{' '}
          <Link to={HELP_SOURCES_PATH} className="font-semibold text-accent underline">
            Datenquellen und Lizenzen
          </Link>
        </p>
      </Card>

      {status === 'guest' ? (
        <Card className="flex flex-col gap-3">
          <h2 className="text-lg font-extrabold">Mehr nach der Anmeldung</h2>
          <p className="text-fg-muted">
            Spielzeiten und Warteliste sind nach der Anmeldung sichtbar. Als Gast siehst du nur den
            Ort{venue.type === 'EVENT' ? ' und das Event' : ''}.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/anmelden" className={buttonStyles('primary', 'md')}>
              Anmelden
            </Link>
            <Link to="/registrieren" className={buttonStyles('secondary', 'md')}>
              Konto erstellen
            </Link>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
