import { Component, lazy, Suspense, type ErrorInfo, type ReactNode } from 'react';
import { MapPinOff } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import type { MapViewProps } from './MapView';

/** MapLibre (about 300 kB gzip) is its own chunk, loaded only when the map is shown. */
const MapView = lazy(() => import('./MapView'));

export function MapUnavailable({
  configured,
  onShowList,
}: {
  configured: boolean;
  onShowList: () => void;
}) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-surface-raised p-4">
      <EmptyState
        icon={MapPinOff}
        title={
          configured
            ? 'Die Karte ist gerade nicht verfügbar'
            : 'Die Karte ist noch nicht eingerichtet'
        }
        description="Alle Orte findest du trotzdem in der Listenansicht, mit denselben Filtern."
        actions={<Button onClick={onShowList}>Zur Liste</Button>}
      />
    </div>
  );
}

type BoundaryProps = { children: ReactNode; fallback: ReactNode };

/** A failed chunk download must not break the page: the list stays usable. */
class MapErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Map failed to load', error, info.componentStack);
  }

  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export type MapPanelProps = Omit<MapViewProps, 'styleUrl'> & {
  styleUrl: string;
  failed: boolean;
  onShowList: () => void;
};

/** Lazy map with the explanatory fallback (no style configured, load failure). */
export function MapPanel({ styleUrl, failed, onShowList, ...mapProps }: MapPanelProps) {
  if (!styleUrl) return <MapUnavailable configured={false} onShowList={onShowList} />;
  if (failed) return <MapUnavailable configured onShowList={onShowList} />;
  return (
    <MapErrorBoundary fallback={<MapUnavailable configured onShowList={onShowList} />}>
      <Suspense
        fallback={
          <div
            role="status"
            className="absolute inset-0 flex items-center justify-center bg-surface-raised"
          >
            <span className="rounded-lg bg-surface px-4 py-2 font-semibold text-fg-muted shadow-card">
              Karte wird geladen …
            </span>
          </div>
        }
      >
        <MapView styleUrl={styleUrl} {...mapProps} />
      </Suspense>
    </MapErrorBoundary>
  );
}
