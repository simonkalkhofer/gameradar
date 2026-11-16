/** Theme preference handling: "system" (default), "light" or "dark", persisted in localStorage. */

export const THEME_STORAGE_KEY = 'gameradar-theme';

export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export const THEME_LABELS_DE: Readonly<Record<ThemePreference, string>> = {
  system: 'System',
  light: 'Hell',
  dark: 'Dunkel',
};

/**
 * Browser UI colors (`<meta name="theme-color">`). Must equal `--color-bg` in
 * src/styles/tokens.css and the values in index.html; a test guards this.
 */
export const THEME_COLORS = { light: '#edf1f7', dark: '#060b16' } as const;

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && (THEME_PREFERENCES as readonly string[]).includes(value);
}

export function readStoredTheme(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

export function storeTheme(preference: ThemePreference): void {
  try {
    if (preference === 'system') window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage can be blocked (private mode); the theme still applies for this session.
  }
}

/** Sets `data-theme` on <html> and keeps the theme-color metas in sync. */
export function applyTheme(preference: ThemePreference): void {
  document.documentElement.dataset.theme = preference;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    if (preference !== 'system') {
      meta.content = THEME_COLORS[preference];
    } else {
      meta.content = meta.media.includes('dark') ? THEME_COLORS.dark : THEME_COLORS.light;
    }
  });
}
