import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Makes `#anchor` links work inside the SPA: scrolls to the element with that id, opens it when it
 * is a `<details>` and moves keyboard focus to its heading (or summary). Runs after the route
 * change focus of the app shell (hence the zero timeout), so the anchor target keeps the focus.
 */
export function useHashTarget(): void {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash.length < 2) return;
    const timer = window.setTimeout(() => {
      let id = hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // keep the raw id
      }
      const target = document.getElementById(id);
      if (!target) return;
      if (target instanceof HTMLDetailsElement) target.open = true;
      target.scrollIntoView?.();
      const focusable =
        target instanceof HTMLDetailsElement
          ? target.querySelector<HTMLElement>('summary')
          : target.querySelector<HTMLElement>('h2');
      focusable?.focus({ preventScroll: true });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [hash]);
}
