import { Link } from 'react-router';
import { DEFAULT_SPORTS } from '@gameradar/shared';
import { Settings } from 'lucide-react';
import { useAuth } from '../app/auth/AuthProvider';
import { RadarMotif } from '../components/RadarMotif';
import { SportBadge } from '../components/SportBadge';
import { buttonStyles } from '../components/ui/Button';

/**
 * Placeholder for the full-screen map (MapLibre follows in the map task).
 * Visible to guests. Uses the full height between top edge and navigation.
 */
export function MapPage() {
  const { status } = useAuth();

  return (
    <section
      aria-labelledby="map-heading"
      className="relative flex h-[calc(100dvh-var(--nav-block))] min-h-96 items-center justify-center overflow-hidden bg-surface-raised p-5 pt-[max(1.25rem,var(--safe-top))]"
    >
      <title>Karte – GameRadar</title>
      <RadarMotif className="pointer-events-none absolute top-1/2 left-1/2 w-[max(70vmin,28rem)] -translate-x-1/2 -translate-y-1/2 opacity-70" />

      <Link
        to="/einstellungen"
        aria-label="Einstellungen"
        className="absolute top-[max(1rem,var(--safe-top))] right-4 inline-flex size-11 items-center justify-center rounded-lg border border-border bg-surface text-fg shadow-card transition-colors duration-150 hover:bg-surface-raised"
      >
        <Settings aria-hidden="true" className="size-6" />
      </Link>

      <div className="relative z-10 w-full max-w-md rounded-xl border border-border bg-surface/95 p-6 text-center shadow-raised">
        <h1 id="map-heading" className="text-3xl font-extrabold tracking-tight">
          Spielorte in Wien
        </h1>
        <p className="mt-2 text-fg-muted">
          Hier erscheint bald die Karte mit Plätzen, Spielzeiten und Events.
        </p>
        <ul className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Sportarten">
          {DEFAULT_SPORTS.map((sport) => (
            <li key={sport.key}>
              <SportBadge sport={sport} />
            </li>
          ))}
        </ul>
        {status === 'guest' ? (
          <div className="mt-5 flex flex-col gap-3">
            <p className="text-sm text-fg-muted">
              Als Gast siehst du Orte und Events. Spielzeiten, Wartelisten und Mitspielende sind
              nach der Anmeldung sichtbar.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/anmelden" className={buttonStyles('primary', 'md')}>
                Anmelden
              </Link>
              <Link to="/registrieren" className={buttonStyles('secondary', 'md')}>
                Konto erstellen
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
