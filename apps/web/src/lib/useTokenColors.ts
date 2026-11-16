import { useEffect, useState } from 'react';

/**
 * Resolves design tokens (`--color-*`, declared with `light-dark()`) to concrete `rgb()` strings for
 * canvas code that cannot read CSS variables. Follows theme changes (`data-theme` on `<html>` and the
 * system color scheme). Returns `null` for a token that cannot be resolved (e.g. in jsdom).
 */
export function useTokenColors<T extends string>(names: readonly T[]): Record<T, string | null> {
  const key = names.join('|');
  const [colors, setColors] = useState<Record<string, string | null>>({});

  useEffect(() => {
    const list = key.split('|');
    const resolve = () => {
      const probe = document.createElement('span');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.display = 'none';
      document.documentElement.appendChild(probe);
      const next: Record<string, string | null> = {};
      for (const name of list) {
        probe.style.color = `var(${name})`;
        next[name] = getComputedStyle(probe).color || null;
      }
      probe.remove();
      setColors(next);
    };
    resolve();

    const observer = new MutationObserver(resolve);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    const scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
    scheme?.addEventListener?.('change', resolve);
    return () => {
      observer.disconnect();
      scheme?.removeEventListener?.('change', resolve);
    };
  }, [key]);

  return Object.fromEntries(names.map((name) => [name, colors[name] ?? null])) as Record<
    T,
    string | null
  >;
}
