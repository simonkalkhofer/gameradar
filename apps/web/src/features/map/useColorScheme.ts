import { useSyncExternalStore } from 'react';
import { useTheme } from '../../app/ThemeProvider';

const DARK_QUERY = '(prefers-color-scheme: dark)';

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.(DARK_QUERY).matches === true;
}

/**
 * Subscribes to the system color scheme. The MediaQueryList is held by this closure (so it stays
 * referenced as long as somebody listens), and the value is re-read when the page becomes
 * visible or focused again: a change that happened while the page was in the background (or
 * whose event got lost) is then picked up as well.
 */
function subscribeToSystemScheme(onChange: () => void): () => void {
  const query = window.matchMedia?.(DARK_QUERY);
  query?.addEventListener?.('change', onChange);
  window.addEventListener('focus', onChange);
  document.addEventListener('visibilitychange', onChange);
  return () => {
    query?.removeEventListener?.('change', onChange);
    window.removeEventListener('focus', onChange);
    document.removeEventListener('visibilitychange', onChange);
  };
}

/** The scheme actually shown: the chosen theme, or the live system setting for "system". */
export function useColorScheme(): 'light' | 'dark' {
  const { preference } = useTheme();
  const systemDark = useSyncExternalStore(subscribeToSystemScheme, systemPrefersDark, () => false);
  if (preference === 'system') return systemDark ? 'dark' : 'light';
  return preference;
}

/** Style URL for the scheme; the dark style is optional and falls back to the light one. */
export function pickStyleUrl(
  scheme: 'light' | 'dark',
  urls: { mapStyleUrl: string; mapStyleUrlDark: string },
): string {
  return scheme === 'dark' && urls.mapStyleUrlDark ? urls.mapStyleUrlDark : urls.mapStyleUrl;
}
