type Listener = (event: { matches: boolean; media: string }) => void;

const state = { reduce: false, dark: false };
const listeners = new Set<{ query: string; callback: Listener }>();

function matchesQuery(query: string): boolean {
  if (query.includes('prefers-reduced-motion: no-preference')) return !state.reduce;
  if (query.includes('prefers-reduced-motion: reduce')) return state.reduce;
  if (query.includes('prefers-color-scheme: dark')) return state.dark;
  return false;
}

/** Minimal `window.matchMedia` (jsdom has none), driven by `setReducedMotion`. */
function createMatchMedia(): typeof window.matchMedia {
  return ((query: string) => {
    const media = {
      media: query,
      get matches() {
        return matchesQuery(query);
      },
      onchange: null,
      addEventListener: (_type: string, callback: Listener) => {
        listeners.add({ query, callback });
      },
      removeEventListener: (_type: string, callback: Listener) => {
        for (const item of listeners) if (item.callback === callback) listeners.delete(item);
      },
      addListener: (callback: Listener) => media.addEventListener('change', callback),
      removeListener: (callback: Listener) => media.removeEventListener('change', callback),
      dispatchEvent: () => false,
    };
    return media as unknown as MediaQueryList;
  }) as typeof window.matchMedia;
}

/**
 * Switches the emulated `prefers-reduced-motion` setting (installing the `matchMedia` stub when
 * missing) and notifies listeners, like a real system setting change would.
 */
export function setReducedMotion(reduce: boolean): void {
  if (!window.matchMedia) window.matchMedia = createMatchMedia();
  const changed = state.reduce !== reduce;
  state.reduce = reduce;
  if (!changed) return;
  for (const item of [...listeners]) {
    item.callback({ matches: matchesQuery(item.query), media: item.query });
  }
}

/** Switches the emulated system color scheme and fires "change" for dark-scheme listeners. */
export function setSystemColorScheme(scheme: 'light' | 'dark'): void {
  if (!window.matchMedia) window.matchMedia = createMatchMedia();
  const dark = scheme === 'dark';
  if (state.dark === dark) return;
  state.dark = dark;
  for (const item of [...listeners]) {
    if (item.query.includes('prefers-color-scheme: dark')) {
      item.callback({ matches: dark, media: item.query });
    }
  }
}
