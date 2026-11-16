import type { RouteObject } from 'react-router';
import { PageSkeleton } from '../components/ui/Skeleton';
import { AppShell } from './AppShell';
import { RouteErrorPage } from './AppErrorBoundary';

/** Every page is its own lazy chunk. Pages export their component by name. */
export const routes: RouteObject[] = [
  {
    path: '/',
    Component: AppShell,
    ErrorBoundary: RouteErrorPage,
    HydrateFallback: PageSkeleton,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('../pages/MapPage')).MapPage }),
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
