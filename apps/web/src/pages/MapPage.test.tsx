import { useEffect } from 'react';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MapViewProps } from '../features/map/MapView';
import { fixtureApi } from '../dev/fixtures';
import { setSystemColorScheme } from '../test/matchMedia';
import { renderApp } from '../test/renderApp';
import { config } from '../app/config';
import { periodToRange } from '../features/map/filters';

/** MapLibre needs WebGL (not in jsdom): a stand-in lists the markers as buttons. */
vi.mock('../features/map/MapView', () => ({
  default: function MapViewStandIn({ collection, onSelect, onReady, styleUrl }: MapViewProps) {
    useEffect(() => {
      onReady({ zoomIn: () => undefined, zoomOut: () => undefined, flyTo: () => undefined });
      return () => onReady(null);
    }, [onReady]);
    return (
      <ul aria-label="Marker" data-style-url={styleUrl}>
        {collection.features.map((feature) => (
          <li key={feature.properties.id}>
            <button type="button" onClick={() => onSelect(feature.properties.id)}>
              {`Marker ${feature.properties.name}`}
            </button>
          </li>
        ))}
      </ul>
    );
  },
}));

const originalStyleUrl = config.mapStyleUrl;
const originalDarkStyleUrl = config.mapStyleUrlDark;
const FIXTURE_ALL = fixtureApi.venues({}).items;
const sports = fixtureApi.sports().items;
const idOf = (key: string) => sports.find((sport) => sport.key === key)!.id;

type GeoCallback = (position: { coords: { latitude: number; longitude: number } }) => void;
type GeoErrorCallback = (error: { code: number }) => void;

function mockGeolocation(behaviour: 'granted' | 'denied' | 'timeout') {
  const getCurrentPosition = vi.fn((ok: GeoCallback, fail: GeoErrorCallback) => {
    if (behaviour === 'granted') {
      ok({ coords: { latitude: 48.2082, longitude: 16.3738 } });
    } else {
      fail({ code: behaviour === 'denied' ? 1 : 3 });
    }
  });
  Object.defineProperty(navigator, 'geolocation', {
    value: { getCurrentPosition },
    configurable: true,
  });
  return getCurrentPosition;
}

/** Same wording as the page: singular for exactly one venue. */
function countText(count: number): string {
  return count === 1 ? '1 Ort gefunden' : `${count} Orte gefunden`;
}

function listItems() {
  return screen.getAllByRole('listitem').filter((item) => item.querySelector('h2'));
}

beforeEach(() => {
  vi.stubEnv('VITE_USE_FIXTURES', 'true');
  config.mapStyleUrl = 'https://tiles.test/style.json';
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  config.mapStyleUrl = originalStyleUrl;
  config.mapStyleUrlDark = originalDarkStyleUrl;
});

describe('map page: list view', () => {
  it('announces the number of results in a polite live region', async () => {
    renderApp('/?ansicht=liste');
    const count = await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
    expect(count).toHaveAttribute('role', 'status');
    expect(count).toHaveAttribute('aria-live', 'polite');
    expect(listItems()).toHaveLength(FIXTURE_ALL.length);
  });

  it('sorts alphabetically without a position', async () => {
    renderApp('/?ansicht=liste');
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
    const names = listItems().map((item) => within(item).getByRole('heading').textContent!);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'de')));
  });

  it('sport chips filter the list (aria-pressed, multiple selection)', async () => {
    renderApp('/?ansicht=liste');
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
    const basketball = await screen.findByRole('button', { name: 'Basketball' });
    expect(basketball).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(basketball);
    const expected = fixtureApi.venues({ sportIds: [idOf('basketball')] }).items.length;
    await screen.findByText(`${expected} Orte gefunden`);
    expect(screen.getByRole('button', { name: 'Basketball' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(expected).toBeGreaterThan(0);
    expect(expected).toBeLessThan(FIXTURE_ALL.length);

    fireEvent.click(screen.getByRole('button', { name: 'Schach' }));
    const both = fixtureApi.venues({ sportIds: [idOf('basketball'), idOf('chess')] }).items.length;
    await screen.findByText(`${both} Orte gefunden`);

    fireEvent.click(screen.getByRole('button', { name: 'Basketball' }));
    fireEvent.click(screen.getByRole('button', { name: 'Schach' }));
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
  });

  it('searches venue names (debounced) and can clear the search', async () => {
    const { router } = renderApp('/?ansicht=liste');
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
    const box = screen.getByRole('searchbox', { name: 'Ortsnamen suchen' });
    fireEvent.change(box, { target: { value: 'Favoriten' } });

    await waitFor(() => expect(router.state.location.search).toContain('q=Favoriten'));
    const matches = FIXTURE_ALL.filter((venue) => venue.name.includes('Favoriten')).length;
    await screen.findByText(countText(matches));
    for (const item of listItems()) {
      expect(within(item).getByRole('heading').textContent).toContain('Favoriten');
    }

    fireEvent.click(screen.getByRole('button', { name: 'Suche löschen' }));
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
    expect(router.state.location.search).not.toContain('q=');
  });

  it('filters by district in the filter dialog and counts the active filters', async () => {
    const { router } = renderApp('/?ansicht=liste');
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));

    const dialog = await screen.findByRole('dialog', { name: 'Filter' });
    fireEvent.change(within(dialog).getByLabelText('Bezirk'), { target: { value: '10' } });

    const inDistrict = fixtureApi.venues({ district: 10 }).items.length;
    expect(inDistrict).toBeGreaterThan(0);
    await waitFor(() => expect(router.state.location.search).toContain('bezirk=10'));
    await screen.findByText(countText(inDistrict));
    for (const item of listItems()) {
      expect(item.textContent).toContain('Favoriten (10. Bezirk)');
    }

    fireEvent.keyDown(dialog, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: /^Filter, 1 aktiv$/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Filter/ })).toHaveFocus();
  });

  it('keeps the filter state in the URL and restores it on load', async () => {
    renderApp('/?ansicht=liste&sport=chess&bezirk=15');
    await screen.findByRole('button', { name: 'Schach' });
    expect(screen.getByRole('button', { name: 'Schach' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Liste' })).toHaveAttribute('aria-pressed', 'true');
    const expected = fixtureApi.venues({ sportIds: [idOf('chess')], district: 15 }).items.length;
    await screen.findByText(countText(expected));
  });

  it('filters events by period and keeps fixed venues', async () => {
    renderApp('/?ansicht=liste&zeit=heute');
    const range = periodToRange({ kind: 'today' }, new Date())!;
    const expected = fixtureApi.venues({
      from: range.from.toISOString(),
      to: range.to.toISOString(),
    }).items;
    const fixed = FIXTURE_ALL.filter((venue) => venue.type === 'FIXED').length;
    expect(expected.length).toBeGreaterThanOrEqual(fixed);
    expect(expected.length).toBeLessThan(FIXTURE_ALL.length); // far-away events are hidden
    await screen.findByText(countText(expected.length));
    expect(listItems()).toHaveLength(expected.length);
  });

  it('shows an empty state with a reset button', async () => {
    renderApp('/?ansicht=liste&q=zzzzzz');
    expect(await screen.findByText('Keine Orte gefunden', { selector: 'h2' })).toBeInTheDocument();
    expect(screen.getByText('0 Orte gefunden')).toHaveAttribute('aria-live', 'polite');
    fireEvent.click(screen.getByRole('button', { name: 'Filter zurücksetzen' }));
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
  });

  it('shows an error state and retries', async () => {
    vi.stubEnv('VITE_USE_FIXTURES', 'false');
    let failing = true;
    const fetchMock = vi.fn((input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('/venues') && failing) return Promise.reject(new TypeError('offline'));
      const body = url.includes('/sports')
        ? { items: sports }
        : { items: fixtureApi.venues({}).items };
      return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
    });
    vi.stubGlobal('fetch', fetchMock);

    renderApp('/?ansicht=liste');
    expect(
      await screen.findByText('Orte konnten nicht geladen werden', {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    failing = false;
    fireEvent.click(screen.getByRole('button', { name: 'Erneut versuchen' }));
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`, {}, { timeout: 5000 });
  }, 15_000);

  it('rejects API answers that do not match the contract', async () => {
    vi.stubEnv('VITE_USE_FIXTURES', 'false');
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL | Request) =>
        Promise.resolve(
          new Response(
            JSON.stringify(
              String(input).includes('/sports') ? { items: sports } : { items: [{ name: 'x' }] },
            ),
            { status: 200 },
          ),
        ),
      ),
    );
    renderApp('/?ansicht=liste');
    expect(
      await screen.findByText('Orte konnten nicht geladen werden', {}, { timeout: 5000 }),
    ).toBeInTheDocument();
  }, 15_000);
});

describe('map page: location', () => {
  it('asks the explanation first and the browser only after confirmation', async () => {
    const getCurrentPosition = mockGeolocation('granted');
    const { router } = renderApp('/?ansicht=liste');
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);

    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));
    const dialog = await screen.findByRole('dialog', { name: 'Filter' });
    fireEvent.click(within(dialog).getByLabelText('1 km'));

    const explanation = await screen.findByRole('dialog', { name: 'Standort verwenden?' });
    expect(explanation).toHaveTextContent('Wozu?');
    expect(explanation).toHaveTextContent('Dein Standort wird nicht gespeichert');
    expect(getCurrentPosition).not.toHaveBeenCalled();

    fireEvent.click(within(explanation).getByRole('button', { name: 'Standort freigeben' }));
    await waitFor(() => expect(getCurrentPosition).toHaveBeenCalledTimes(1));

    // radius applied: only venues within 1 km remain, each with a distance
    const near = { lat: 48.2082, lng: 16.3738 };
    const expected = fixtureApi.venues({ near, radiusMeters: 1000 }).items.length;
    await screen.findByText(countText(expected));
    expect(expected).toBeLessThan(FIXTURE_ALL.length);
    for (const item of listItems())
      expect(item.textContent).toMatch(/(unter 100 m|\d+ m|\d,?\d* km) entfernt/);

    // sorted by distance (nearest first)
    const distances = listItems().map((item) => item.textContent!.match(/(\d+) m entfernt/)?.[1]);
    const numeric = distances.filter(Boolean).map(Number);
    expect(numeric).toEqual([...numeric].sort((a, b) => a - b));

    // the position is neither stored nor in the URL
    const stored =
      JSON.stringify({ ...window.localStorage }) + JSON.stringify({ ...window.sessionStorage });
    expect(stored).not.toMatch(/48\.2|16\.37/);
    expect(router.state.location.search).not.toMatch(/48\.2|16\.37|lat|lng/);
  });

  it('turns the distance filter off again when the position is denied', async () => {
    const getCurrentPosition = mockGeolocation('denied');
    renderApp('/?ansicht=liste');
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);

    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));
    const dialog = await screen.findByRole('dialog', { name: 'Filter' });
    fireEvent.click(within(dialog).getByLabelText('500 m'));
    fireEvent.click(
      within(await screen.findByRole('dialog', { name: 'Standort verwenden?' })).getByRole(
        'button',
        {
          name: 'Standort freigeben',
        },
      ),
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Dein Standort wurde nicht freigegeben');
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Filter$/ })).toBeInTheDocument(); // no active filter
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
  });

  it('reports a timeout in plain words', async () => {
    mockGeolocation('timeout');
    renderApp('/');
    fireEvent.click(await screen.findByRole('button', { name: 'Mein Standort' }));
    fireEvent.click(
      within(await screen.findByRole('dialog', { name: 'Standort verwenden?' })).getByRole(
        'button',
        {
          name: 'Standort freigeben',
        },
      ),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('zu lange gedauert');
  });

  it('does not ask the browser when the explanation is cancelled', async () => {
    const getCurrentPosition = mockGeolocation('granted');
    renderApp('/');
    const locate = await screen.findByRole('button', { name: 'Mein Standort' });
    fireEvent.click(locate);
    const explanation = await screen.findByRole('dialog', { name: 'Standort verwenden?' });
    fireEvent.click(within(explanation).getByRole('button', { name: 'Abbrechen' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(locate).toHaveFocus();
  });
});

describe('map page: map view and preview card', () => {
  it('opens the preview for a marker, links to the detail page and closes with Esc', async () => {
    renderApp('/');
    const marker = await screen.findByRole('button', { name: 'Marker Testplatz Landstraße 1' });
    marker.focus();
    fireEvent.click(marker);

    const card = await screen.findByRole('region', { name: 'Testplatz Landstraße 1' });
    const target = FIXTURE_ALL.find((venue) => venue.name === 'Testplatz Landstraße 1')!;
    expect(within(card).getByRole('link', { name: 'Details' })).toHaveAttribute(
      'href',
      `/orte/${target.id}`,
    );
    expect(card).toHaveTextContent('Landstraße (3. Bezirk)');
    expect(card).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('region', { name: /Testplatz/ })).toBeNull());
    expect(marker).toHaveFocus();
  });

  it('closes with the close button', async () => {
    renderApp('/');
    fireEvent.click((await screen.findAllByRole('button', { name: /^Marker Testplatz/ }))[0]!);
    const card = await screen.findByRole('region');
    fireEvent.click(within(card).getByRole('button', { name: 'Vorschau schließen' }));
    await waitFor(() => expect(screen.queryByRole('region')).toBeNull());
  });

  it('shows title and Vienna time for events', async () => {
    renderApp('/');
    const event = FIXTURE_ALL.find((venue) => venue.type === 'EVENT')!;
    fireEvent.click(await screen.findByRole('button', { name: `Marker ${event.name}` }));
    const card = await screen.findByRole('region', { name: event.name });
    expect(card).toHaveTextContent(event.event!.title);
    expect(card).toHaveTextContent(/\d{2}:\d{2}/);
    expect(within(card).getByText('Event', { selector: 'span' })).toBeInTheDocument();
  });

  it('explains the missing map when no style URL is configured, the list stays usable', async () => {
    config.mapStyleUrl = '';
    renderApp('/');
    expect(await screen.findByText('Die Karte ist noch nicht eingerichtet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Zur Liste' }));
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
  });

  it('gives the map the dark style when the system color scheme changes to dark (and back)', async () => {
    config.mapStyleUrlDark = 'https://tiles.test/dark.json';
    renderApp('/');
    const styleOf = async () =>
      (await screen.findByRole('list', { name: 'Marker' })).getAttribute('data-style-url');
    expect(await styleOf()).toBe('https://tiles.test/style.json');

    act(() => setSystemColorScheme('dark'));
    await waitFor(async () => expect(await styleOf()).toBe('https://tiles.test/dark.json'));

    act(() => setSystemColorScheme('light'));
    await waitFor(async () => expect(await styleOf()).toBe('https://tiles.test/style.json'));
  });

  it('keeps the light style for dark systems when no dark style is configured', async () => {
    setSystemColorScheme('dark');
    renderApp('/');
    expect(
      (await screen.findByRole('list', { name: 'Marker' })).getAttribute('data-style-url'),
    ).toBe('https://tiles.test/style.json');
  });

  it('switches between map and list with the buttons', async () => {
    const { router } = renderApp('/');
    await screen.findAllByRole('button', { name: /^Marker/ });
    expect(screen.getByRole('button', { name: 'Karte' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Liste' }));
    await screen.findByText(`${FIXTURE_ALL.length} Orte gefunden`);
    expect(router.state.location.search).toContain('ansicht=liste');
    fireEvent.click(screen.getByRole('button', { name: 'Karte' }));
    await screen.findAllByRole('button', { name: /^Marker/ });
  });
});

describe('venue detail page', () => {
  it('TS-02: finds a basketball venue with the filter, opens the details; guests see no playtimes', async () => {
    renderApp('/');
    fireEvent.click(await screen.findByRole('button', { name: 'Basketball' }));

    const basketballVenues = fixtureApi.venues({ sportIds: [idOf('basketball')] }).items;
    const first = basketballVenues.find((venue) => venue.type === 'FIXED')!;
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Marker Testplatz Landstraße 1' })).toBeNull(),
    );
    fireEvent.click(await screen.findByRole('button', { name: `Marker ${first.name}` }));
    fireEvent.click(
      within(await screen.findByRole('region', { name: first.name })).getByRole('link', {
        name: 'Details',
      }),
    );

    expect(await screen.findByRole('heading', { level: 1, name: first.name })).toBeInTheDocument();
    expect(screen.getByText('Basketball', { selector: 'span' })).toBeInTheDocument();
    // guest: no playtimes, no waiting list, no persons - only the sign-in note
    expect(
      screen.getByText(/Spielzeiten und Warteliste sind nach der Anmeldung sichtbar/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Spielzeit/i })).toBeNull();
    expect(screen.queryByRole('heading', { name: /Warteliste/i })).toBeNull();
    expect(screen.queryByText(/Teilnehmende|Mitspieler/i)).toBeNull();
    expect(screen.getByRole('link', { name: 'Anmelden' })).toHaveAttribute('href', '/anmelden');
    // the back link returns to the map with the same filter
    expect(screen.getByRole('link', { name: /Zurück zur Karte/ })).toHaveAttribute(
      'href',
      '/?sport=basketball',
    );
  });

  it('shows a not-found message for unknown venues', async () => {
    renderApp('/orte/00000000-0000-4000-8000-000000000000');
    expect(await screen.findByRole('heading', { name: 'Ort nicht gefunden' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Zur Karte' })).toHaveAttribute('href', '/');
  });
});
