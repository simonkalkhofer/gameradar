import { useEffect, useRef, type MouseEvent } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { APP_NAME } from '@gameradar/shared';
import { Radar } from 'lucide-react';
import { NAV_ITEMS } from './navigation';

const MAIN_ID = 'main-content';

/**
 * App frame: skip link, navigation and the main landmark.
 * Mobile: fixed bottom bar. From 1024 px (`lg`): left rail with the same entries.
 */
export function AppShell() {
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  // After a route change, move focus to the content so keyboard and screen reader users start there.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  const skipToContent = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    mainRef.current?.focus();
  };

  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <a
        href={`#${MAIN_ID}`}
        onClick={skipToContent}
        className="fixed top-2 left-2 z-[100] -translate-y-[200%] rounded-lg bg-accent px-4 py-3 font-semibold text-on-accent focus:translate-y-0"
      >
        Zum Inhalt springen
      </a>

      <nav
        aria-label="Hauptnavigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[var(--safe-bottom)] pl-[var(--safe-left)] pr-[var(--safe-right)] lg:sticky lg:top-0 lg:h-dvh lg:border-t-0 lg:border-r lg:px-3 lg:py-6"
      >
        <div className="mb-8 hidden items-center gap-3 px-3 lg:flex">
          <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-on-accent">
            <Radar aria-hidden="true" className="size-6" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">{APP_NAME}</span>
        </div>
        <ul className="flex lg:flex-col lg:gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to} className="flex-1 lg:flex-none">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `group relative flex min-h-[var(--nav-height)] min-w-11 flex-col items-center justify-center gap-1 px-1 text-xs font-semibold transition-colors duration-150 lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-base ${
                    isActive
                      ? 'text-accent lg:bg-accent-soft'
                      : 'text-fg-muted hover:text-fg lg:hover:bg-surface-raised'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={`absolute top-0 h-1 w-10 rounded-b-full bg-accent lg:hidden ${isActive ? '' : 'hidden'}`}
                    />
                    <Icon aria-hidden="true" className="size-6 shrink-0" />
                    <span className="text-center leading-tight">{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <main
        id={MAIN_ID}
        ref={mainRef}
        tabIndex={-1}
        className="min-w-0 pb-[var(--nav-block)] pl-[var(--safe-left)] pr-[var(--safe-right)]"
      >
        <Outlet />
      </main>
    </div>
  );
}
