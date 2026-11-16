import { redirect, type RouteObject } from 'react-router';
import { isOnboardingDone } from '../features/onboarding/storage';
import { PageSkeleton } from '../components/ui/Skeleton';
import { AppShell } from './AppShell';
import { RouteErrorPage } from './AppErrorBoundary';

/** Every page is its own lazy chunk. Pages export their component by name. */
export const routes: RouteObject[] = [
  {
    // Full-screen introduction without the app shell (no bottom navigation).
    path: '/willkommen',
    ErrorBoundary: RouteErrorPage,
    HydrateFallback: PageSkeleton,
    lazy: async () => ({
      Component: (await import('../features/onboarding/OnboardingPage')).OnboardingPage,
    }),
  },
  {
    path: '/',
    Component: AppShell,
    ErrorBoundary: RouteErrorPage,
    HydrateFallback: PageSkeleton,
    children: [
      {
        index: true,
        // First start: send people to the introduction once (until it was finished or skipped).
        // Only the index route redirects; direct visits of other routes are never redirected.
        loader: () => (isOnboardingDone() ? null : redirect('/willkommen')),
        lazy: async () => ({ Component: (await import('../pages/MapPage')).MapPage }),
      },
      {
        path: 'orte/:id',
        lazy: async () => ({
          Component: (await import('../pages/VenueDetailPage')).VenueDetailPage,
        }),
      },
      {
        path: 'spiele',
        lazy: async () => ({ Component: (await import('../pages/MyGamesPage')).MyGamesPage }),
      },
      {
        path: 'chats',
        lazy: async () => ({ Component: (await import('../pages/ChatsPage')).ChatsPage }),
      },
      {
        path: 'favoriten',
        lazy: async () => ({ Component: (await import('../pages/FavoritesPage')).FavoritesPage }),
      },
      {
        path: 'profil',
        lazy: async () => ({ Component: (await import('../pages/ProfilePage')).ProfilePage }),
      },
      {
        path: 'anmelden',
        lazy: async () => ({ Component: (await import('../pages/LoginPage')).LoginPage }),
      },
      {
        path: 'registrieren',
        lazy: async () => ({ Component: (await import('../pages/RegisterPage')).RegisterPage }),
      },
      {
        path: 'hilfe',
        lazy: async () => ({ Component: (await import('../pages/HelpPage')).HelpPage }),
      },
      {
        path: 'datenschutz',
        lazy: async () => ({ Component: (await import('../pages/PrivacyPage')).PrivacyPage }),
      },
      {
        path: 'einstellungen',
        lazy: async () => ({ Component: (await import('../pages/SettingsPage')).SettingsPage }),
      },
      {
        path: '*',
        lazy: async () => ({ Component: (await import('../pages/NotFoundPage')).NotFoundPage }),
      },
    ],
  },
];
