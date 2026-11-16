import type { Ref } from 'react';
import { List, Map as MapIcon, Search, SlidersHorizontal, X } from 'lucide-react';
import type { SportDto } from '@gameradar/shared';
import { SportIcon } from '../../components/SportBadge';
import { Skeleton } from '../../components/ui/Skeleton';
import type { MapView } from './filters';
import { toSportLike } from './VenueParts';

export type FilterBarProps = {
  searchText: string;
  onSearchTextChange: (text: string) => void;
  sports: readonly SportDto[] | undefined;
  sportsLoading: boolean;
  sportsError: boolean;
  onRetrySports: () => void;
  selectedSportKeys: readonly string[];
  onToggleSport: (key: string) => void;
  view: MapView;
  onViewChange: (view: MapView) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
  filterButtonRef: Ref<HTMLButtonElement>;
};

const CONTROL =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border-2 px-3 text-sm font-semibold transition-colors duration-150';

/** Search, filter button, view switch and sport chips (top of the map page). */
export function FilterBar({
  searchText,
  onSearchTextChange,
  sports,
  sportsLoading,
  sportsError,
  onRetrySports,
  selectedSportKeys,
  onToggleSport,
  view,
  onViewChange,
  activeFilterCount,
  onOpenFilters,
  filterButtonRef,
}: FilterBarProps) {
  return (
    <div className="z-30 flex flex-col gap-2 border-b border-border bg-surface px-3 pt-[max(0.5rem,var(--safe-top))] pb-2">
      <div className="flex items-center gap-2">
        <div role="search" className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-fg-muted"
          />
          <input
            type="search"
            aria-label="Ortsnamen suchen"
            placeholder="Ort suchen"
            autoComplete="off"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            className="min-h-11 w-full rounded-lg border-2 border-border-strong bg-surface-raised pr-11 pl-10 text-base text-fg placeholder:text-fg-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {searchText ? (
            <button
              type="button"
              aria-label="Suche löschen"
              onClick={() => onSearchTextChange('')}
              className="absolute top-1/2 right-0.5 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-fg-muted hover:text-fg"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          ) : null}
        </div>
        <button
          ref={filterButtonRef}
          type="button"
          onClick={onOpenFilters}
          aria-haspopup="dialog"
          className={`${CONTROL} shrink-0 border-border-strong bg-surface text-fg hover:bg-surface-raised`}
        >
          <SlidersHorizontal aria-hidden="true" className="size-5" />
          <span>Filter</span>
          {activeFilterCount > 0 ? (
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-on-accent">
              <span aria-hidden="true">{activeFilterCount}</span>
              <span className="sr-only">{`, ${activeFilterCount} aktiv`}</span>
            </span>
          ) : null}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <div role="group" aria-label="Ansicht" className="flex shrink-0 gap-1">
          {(
            [
              ['map', 'Karte', MapIcon],
              ['list', 'Liste', List],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => onViewChange(value)}
              className={`${CONTROL} ${
                view === value
                  ? 'border-accent bg-accent text-on-accent'
                  : 'border-border-strong bg-surface text-fg hover:bg-surface-raised'
              }`}
            >
              <Icon aria-hidden="true" className="size-5" />
              {label}
            </button>
          ))}
        </div>

        <div className="min-w-0 flex-1 overflow-x-auto" tabIndex={-1}>
          {sportsLoading ? (
            <div role="status" className="flex gap-2">
              <span className="sr-only">Sportarten werden geladen …</span>
              <Skeleton className="h-11 w-28" />
              <Skeleton className="h-11 w-28" />
              <Skeleton className="h-11 w-28" />
            </div>
          ) : sportsError ? (
            <p className="flex items-center gap-2 text-sm text-fg-muted">
              Sportarten nicht verfügbar.
              <button
                type="button"
                onClick={onRetrySports}
                className="font-semibold text-accent underline"
              >
                Erneut versuchen
              </button>
            </p>
          ) : (
            <ul aria-label="Sportarten filtern" className="flex gap-2 pb-0.5">
              {(sports ?? []).map((sport) => {
                const pressed = selectedSportKeys.includes(sport.key);
                return (
                  <li key={sport.id} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => onToggleSport(sport.key)}
                      className={`${CONTROL} pl-1.5 ${
                        pressed
                          ? 'border-accent bg-accent-soft text-fg'
                          : 'border-border-strong bg-surface text-fg hover:bg-surface-raised'
                      }`}
                    >
                      <SportIcon sport={toSportLike(sport)} className="size-8" />
                      {sport.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
