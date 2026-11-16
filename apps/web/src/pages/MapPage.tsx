import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useSearchParams } from 'react-router';
import { LocateFixed, Minus, Plus, RefreshCw, X } from 'lucide-react';
import { config } from '../app/config';
import { Button } from '../components/ui/Button';
import { IconButton } from '../components/ui/IconButton';
import { useSports, useVenues } from '../features/map/api/hooks';
import {
  DEFAULT_FILTERS,
  activeFilterCount,
  filtersFromSearchParams,
  filtersToSearchParams,
  hasAnyFilter,
  toVenueQuery,
  type MapFilters,
  type MapView,
} from '../features/map/filters';
import { FilterBar } from '../features/map/FilterBar';
import { FilterDialog } from '../features/map/FilterDialog';
import { venuesToFeatureCollection } from '../features/map/geojson';
import { useUserLocation } from '../features/map/LocationContext';
import { LocationConsentDialog } from '../features/map/LocationConsentDialog';
import { MapPanel } from '../features/map/MapPanel';
import type { MapApi } from '../features/map/MapView';
import { pickStyleUrl, useColorScheme } from '../features/map/useColorScheme';
import { VenueList, resultCountText } from '../features/map/VenueList';
import { VenuePreviewCard } from '../features/map/VenuePreviewCard';

/** Pause after the last keystroke before the search reaches the URL and the query. */
export const SEARCH_DEBOUNCE_MS = 300;

type Consent = {
  purpose: 'locate' | 'radius';
  /** Radius to apply once the position is available. */
  radius?: number;
  returnFocusRef: RefObject<HTMLElement | null>;
};

/**
 * Start page: map of Vienna with venues and events, filters, search and an equivalent list view.
 * Visible to guests (E8): no persons, playtimes or waiting lists.
 */
export function MapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlFilters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams]);
  const user = useUserLocation();
  const filters: MapFilters = useMemo(
    () => ({ ...urlFilters, radiusMeters: user.position ? user.radiusMeters : null }),
    [urlFilters, user.position, user.radiusMeters],
  );
  const urlFiltersRef = useRef(urlFilters);
  urlFiltersRef.current = urlFilters;

  const [now] = useState(() => new Date());
  const colorScheme = useColorScheme();
  const styleUrl = pickStyleUrl(colorScheme, config);

  // Data
  const sportsQuery = useSports();
  const sports = sportsQuery.data;
  const needsSports = filters.sportKeys.length > 0;
  const query = useMemo(
    () => toVenueQuery({ filters, sports: sports ?? [], position: user.position, now }),
    [filters, sports, user.position, now],
  );
  const venuesQuery = useVenues(query, { enabled: !needsSports || sportsQuery.isSuccess });
  const loadError = venuesQuery.error ?? (needsSports ? sportsQuery.error : null);
  const loading = !loadError && (venuesQuery.isPending || (needsSports && sportsQuery.isPending));
  const venues = useMemo(() => venuesQuery.data ?? [], [venuesQuery.data]);
  const sportsById = useMemo(
    () => new Map((sports ?? []).map((sport) => [sport.id, sport])),
    [sports],
  );
  const preferredSportIds = useMemo(
    () =>
      filters.sportKeys.flatMap((key) => {
        const sport = (sports ?? []).find((candidate) => candidate.key === key);
        return sport ? [sport.id] : [];
      }),
    [filters.sportKeys, sports],
  );
  const collection = useMemo(
    () => venuesToFeatureCollection(venues, sports ?? [], preferredSportIds),
    [venues, sports, preferredSportIds],
  );

  // URL-backed filter state
  const updateFilters = useCallback(
    (patch: Partial<MapFilters>, replace = false) => {
      const next = { ...urlFiltersRef.current, ...patch };
      // Eagerly, so two quick changes in a row build on each other (the URL updates a tick later).
      urlFiltersRef.current = next;
      setSearchParams(filtersToSearchParams(next), { replace });
    },
    [setSearchParams],
  );

  const [searchText, setSearchText] = useState(urlFilters.search);
  useEffect(() => setSearchText(urlFilters.search), [urlFilters.search]);
  useEffect(() => {
    if (searchText === urlFiltersRef.current.search) return undefined;
    const timer = window.setTimeout(
      () => updateFilters({ search: searchText }, true),
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [searchText, updateFilters]);

  const handleSearchChange = (text: string) => {
    setSearchText(text);
    if (text === '') updateFilters({ search: '' }, true);
  };

  const toggleSport = (key: string) => {
    const current = urlFiltersRef.current.sportKeys;
    updateFilters({
      sportKeys: current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    });
  };

  const setView = (view: MapView) => updateFilters({ view });

  // Selection and preview
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedVenue = venues.find((venue) => venue.id === selectedId) ?? null;

  // Map
  const [mapApi, setMapApi] = useState<MapApi | null>(null);
  const [mapFailed, setMapFailed] = useState(false);

  // Filter dialog, location explanation and notices
  const [filterOpen, setFilterOpen] = useState(false);
  const [consent, setConsent] = useState<Consent | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const locateButtonRef = useRef<HTMLButtonElement>(null);

  const handleRadiusChange = (radius: number | null) => {
    if (radius === null || user.position) {
      user.setRadiusMeters(radius);
      return;
    }
    // The position is needed first: explain, then ask the browser.
    setFilterOpen(false);
    setConsent({ purpose: 'radius', radius, returnFocusRef: filterButtonRef });
  };

  const handleLocate = () => {
    setNotice(null);
    if (user.position) {
      mapApi?.flyTo(user.position);
      return;
    }
    setConsent({ purpose: 'locate', returnFocusRef: locateButtonRef });
  };

  const confirmConsent = async () => {
    if (!consent) return;
    const result = await user.locate();
    setConsent(null);
    if (!result.ok) {
      setNotice(result.message);
      user.setRadiusMeters(null);
      return;
    }
    setNotice(null);
    if (consent.radius !== undefined) user.setRadiusMeters(consent.radius);
    mapApi?.flyTo(result.position);
  };

  const cancelConsent = () => {
    // While the browser dialog is open the answer is on its way; do not drop it half way.
    if (!user.pending) setConsent(null);
  };

  const resetPanelFilters = () => {
    user.setRadiusMeters(null);
    updateFilters({ district: null, period: DEFAULT_FILTERS.period });
  };

  const resetAll = () => {
    user.setRadiusMeters(null);
    setSearchText('');
    updateFilters({
      sportKeys: [],
      district: null,
      search: '',
      period: DEFAULT_FILTERS.period,
    });
  };

  const showMap = filters.view === 'map';
  const countText = resultCountText(venues.length);

  return (
    <section className="flex h-[calc(100dvh-var(--nav-block))] min-h-96 flex-col">
      <title>Karte – GameRadar</title>
      <h1 className="sr-only">Spielorte in Wien</h1>

      <FilterBar
        searchText={searchText}
        onSearchTextChange={handleSearchChange}
        sports={sports}
        sportsLoading={sportsQuery.isPending}
        sportsError={sportsQuery.isError}
        onRetrySports={() => void sportsQuery.refetch()}
        selectedSportKeys={filters.sportKeys}
        onToggleSport={toggleSport}
        view={filters.view}
        onViewChange={setView}
        activeFilterCount={activeFilterCount(filters)}
        onOpenFilters={() => setFilterOpen(true)}
        filterButtonRef={filterButtonRef}
      />

      {notice ? (
        <div
          role="alert"
          className="flex items-start justify-between gap-2 bg-warning-soft px-4 py-2 text-sm font-medium text-warning"
        >
          <p>{notice}</p>
          <button
            type="button"
            aria-label="Hinweis schließen"
            onClick={() => setNotice(null)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
      ) : null}

      <div className="relative min-h-0 flex-1">
        {showMap ? (
          <>
            <MapPanel
              styleUrl={styleUrl}
              colorScheme={colorScheme}
              failed={mapFailed}
              onShowList={() => setView('list')}
              collection={collection}
              selectedId={selectedVenue?.id ?? null}
              onSelect={setSelectedId}
              position={user.position}
              onReady={setMapApi}
              onLoadError={() => setMapFailed(true)}
            />

            <div className="absolute top-12 right-3 z-10 flex flex-col gap-2 sm:top-3">
              <IconButton
                variant="secondary"
                aria-label="Hineinzoomen"
                disabled={!mapApi}
                onClick={() => mapApi?.zoomIn()}
              >
                <Plus aria-hidden="true" className="size-6" />
              </IconButton>
              <IconButton
                variant="secondary"
                aria-label="Herauszoomen"
                disabled={!mapApi}
                onClick={() => mapApi?.zoomOut()}
              >
                <Minus aria-hidden="true" className="size-6" />
              </IconButton>
              <IconButton
                ref={locateButtonRef}
                variant="secondary"
                aria-label="Mein Standort"
                aria-busy={user.pending || undefined}
                onClick={handleLocate}
              >
                <LocateFixed aria-hidden="true" className="size-6" />
              </IconButton>
            </div>

            <p role="status" aria-live="polite" className="sr-only">
              {loading ? 'Orte werden geladen …' : loadError ? '' : countText}
            </p>

            {loading ? (
              <p className="absolute top-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-semibold text-fg-muted shadow-card">
                Orte werden geladen …
              </p>
            ) : null}

            {loadError ? (
              <div
                role="alert"
                className="absolute inset-x-3 top-3 z-10 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3 shadow-raised"
              >
                <p className="text-sm font-medium">Orte konnten nicht geladen werden.</p>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    void venuesQuery.refetch();
                    void sportsQuery.refetch();
                  }}
                >
                  <RefreshCw aria-hidden="true" className="size-4" />
                  Erneut versuchen
                </Button>
              </div>
            ) : null}

            {!loading && !loadError && venues.length === 0 ? (
              <div className="absolute inset-x-3 top-3 z-10 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3 shadow-raised">
                <p className="text-sm font-medium">
                  Keine Orte gefunden.
                  {hasAnyFilter(filters) ? ' Lockere die Filter.' : ''}
                </p>
                {hasAnyFilter(filters) ? (
                  <Button size="sm" variant="secondary" onClick={resetAll}>
                    Zurücksetzen
                  </Button>
                ) : null}
              </div>
            ) : null}

            {selectedVenue ? (
              <VenuePreviewCard
                venue={selectedVenue}
                sportsById={sportsById}
                onClose={() => setSelectedId(null)}
              />
            ) : null}
          </>
        ) : (
          <div className="absolute inset-0 overflow-y-auto">
            <VenueList
              venues={venues}
              sportsById={sportsById}
              loading={loading}
              error={loadError}
              onRetry={() => {
                void venuesQuery.refetch();
                void sportsQuery.refetch();
              }}
              filtered={hasAnyFilter(filters)}
              onResetFilters={resetAll}
            />
          </div>
        )}
      </div>

      {filterOpen ? (
        <FilterDialog
          filters={filters}
          resultCount={venues.length}
          now={now}
          onDistrictChange={(district) => updateFilters({ district })}
          onPeriodChange={(period) => updateFilters({ period })}
          onRadiusChange={handleRadiusChange}
          onReset={resetPanelFilters}
          onClose={() => setFilterOpen(false)}
          returnFocusRef={filterButtonRef}
        />
      ) : null}

      {consent ? (
        <LocationConsentDialog
          purpose={consent.purpose}
          busy={user.pending}
          onConfirm={() => void confirmConsent()}
          onCancel={cancelConsent}
          returnFocusRef={consent.returnFocusRef}
        />
      ) : null}
    </section>
  );
}
