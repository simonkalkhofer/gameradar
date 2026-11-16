import { useId, type ReactNode, type RefObject } from 'react';
import { VIENNA_DISTRICTS } from '@gameradar/shared';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { RADIUS_OPTIONS, type MapFilters, type PeriodFilter } from './filters';
import { viennaParts } from './viennaTime';

/** Radio choice rendered as a button-like chip; the native radio stays for keyboard/screen readers. */
function Choice({
  name,
  value,
  checked,
  onChange,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className="relative inline-flex min-h-11 cursor-pointer items-center rounded-lg border-2 border-border-strong bg-surface px-4 text-sm font-semibold text-fg has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
      {children}
    </label>
  );
}

function Group({ legend, hint, children }: { legend: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-bold text-fg">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
      {hint ? <p className="text-sm text-fg-muted">{hint}</p> : null}
    </fieldset>
  );
}

function radiusLabel(meters: number): string {
  return meters >= 1000 ? `${meters / 1000} km` : `${meters} m`;
}

/** Today in Vienna as `YYYY-MM-DD` (default for "eigenes Datum"). */
function todayIsoDate(now: Date): string {
  const p = viennaParts(now);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

export type FilterDialogProps = {
  filters: MapFilters;
  resultCount: number;
  now: Date;
  onDistrictChange: (district: number | null) => void;
  onPeriodChange: (period: PeriodFilter) => void;
  /** Called with a radius or `null`; the page asks for the position first when it is missing. */
  onRadiusChange: (radius: number | null) => void;
  onReset: () => void;
  onClose: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
};

/** Panel with the filters that do not fit the bar: district, distance, period. */
export function FilterDialog({
  filters,
  resultCount,
  now,
  onDistrictChange,
  onPeriodChange,
  onRadiusChange,
  onReset,
  onClose,
  returnFocusRef,
}: FilterDialogProps) {
  const id = useId();
  const districtId = `${id}-district`;
  const dateId = `${id}-date`;
  const period = filters.period;

  return (
    <Dialog
      title="Filter"
      onClose={onClose}
      returnFocusRef={returnFocusRef}
      footer={
        <>
          <Button variant="secondary" onClick={onReset}>
            Zurücksetzen
          </Button>
          <Button onClick={onClose}>
            {resultCount === 1 ? '1 Ort anzeigen' : `${resultCount} Orte anzeigen`}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={districtId} className="text-sm font-bold text-fg">
            Bezirk
          </label>
          <select
            id={districtId}
            data-autofocus
            value={filters.district ?? ''}
            onChange={(event) =>
              onDistrictChange(event.target.value === '' ? null : Number(event.target.value))
            }
            className="min-h-12 w-full rounded-lg border-2 border-border-strong bg-surface-raised px-3 text-base text-fg"
          >
            <option value="">Alle Bezirke</option>
            {VIENNA_DISTRICTS.map((district) => (
              <option key={district.number} value={district.number}>
                {district.number}. {district.name}
              </option>
            ))}
          </select>
        </div>

        <Group
          legend="Entfernung"
          hint="Dafür brauchen wir einmalig deinen Standort. Er wird nicht gespeichert."
        >
          <Choice
            name={`${id}-radius`}
            value=""
            checked={filters.radiusMeters === null}
            onChange={() => onRadiusChange(null)}
          >
            Aus
          </Choice>
          {RADIUS_OPTIONS.map((meters) => (
            <Choice
              key={meters}
              name={`${id}-radius`}
              value={String(meters)}
              checked={filters.radiusMeters === meters}
              onChange={() => onRadiusChange(meters)}
            >
              {radiusLabel(meters)}
            </Choice>
          ))}
        </Group>

        <Group
          legend="Zeitraum"
          hint="Der Zeitraum filtert Events. Feste Orte bleiben immer sichtbar."
        >
          <Choice
            name={`${id}-period`}
            value="all"
            checked={period.kind === 'all'}
            onChange={() => onPeriodChange({ kind: 'all' })}
          >
            Alle
          </Choice>
          <Choice
            name={`${id}-period`}
            value="today"
            checked={period.kind === 'today'}
            onChange={() => onPeriodChange({ kind: 'today' })}
          >
            Heute
          </Choice>
          <Choice
            name={`${id}-period`}
            value="weekend"
            checked={period.kind === 'weekend'}
            onChange={() => onPeriodChange({ kind: 'weekend' })}
          >
            Dieses Wochenende
          </Choice>
          <Choice
            name={`${id}-period`}
            value="date"
            checked={period.kind === 'date'}
            onChange={() => onPeriodChange({ kind: 'date', date: todayIsoDate(now) })}
          >
            Eigenes Datum
          </Choice>
        </Group>

        {period.kind === 'date' ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={dateId} className="text-sm font-bold text-fg">
              Datum
            </label>
            <input
              id={dateId}
              type="date"
              value={period.date}
              min={todayIsoDate(now)}
              onChange={(event) => {
                if (event.target.value) onPeriodChange({ kind: 'date', date: event.target.value });
              }}
              className="min-h-12 w-full rounded-lg border-2 border-border-strong bg-surface-raised px-3 text-base text-fg"
            />
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
