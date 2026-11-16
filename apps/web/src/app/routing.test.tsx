import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/renderApp';

// The map page loads venues; development fixtures keep these routing tests off the network.
beforeEach(() => {
  vi.stubEnv('VITE_USE_FIXTURES', 'true');
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe('navigation', () => {
  it('shows exactly five entries in the specified order', async () => {
    renderApp('/');
    await screen.findByRole('heading', { level: 1, name: 'Spielorte in Wien' });
    const nav = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      'Karte',
      'Meine Spiele',
      'Chats',
      'Lieblingsplätze',
      'Profil',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/spiele',
      '/chats',
      '/favoriten',
      '/profil',
    ]);
  });

  it('marks only the active entry with aria-current="page"', async () => {
    renderApp('/chats');
    await screen.findByRole('heading', { level: 1, name: 'Chats' });
    const nav = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    const current = within(nav)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent('Chats');
  });

  it('updates aria-current after navigating', async () => {
    renderApp('/');
    await screen.findByRole('heading', { level: 1, name: 'Spielorte in Wien' });
    const nav = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    expect(within(nav).getByRole('link', { name: 'Karte' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    fireEvent.click(within(nav).getByRole('link', { name: 'Profil' }));
    await screen.findByRole('heading', { level: 1, name: 'Profil' });
    expect(within(nav).getByRole('link', { name: 'Profil' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Karte' })).not.toHaveAttribute('aria-current');
  });

  it('offers a skip link and a main landmark', async () => {
    renderApp('/');
    await screen.findByRole('main');
    expect(screen.getByRole('link', { name: 'Zum Inhalt springen' })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
  });
});

describe('routing for guests', () => {
  it('shows the map page with search and filters on / for guests', async () => {
    renderApp('/');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Spielorte in Wien' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Ortsnamen suchen' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Filter' })).toBeVisible();
  });

  it.each([
    ['/spiele', 'Meine Spiele'],
    ['/chats', 'Chats'],
    ['/favoriten', 'Lieblingsplätze'],
    ['/profil', 'Profil'],
  ])('shows the sign-in empty state on %s', async (path, title) => {
    renderApp(path);
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: 'Melde dich an' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Anmelden' })).toHaveAttribute('href', '/anmelden');
  });

  it('reaches the settings from the guest profile view', async () => {
    renderApp('/profil');
    expect(await screen.findByRole('link', { name: /Einstellungen/ })).toHaveAttribute(
      'href',
      '/einstellungen',
    );
  });

  it('shows placeholder pages for sign-in and registration', async () => {
    renderApp('/anmelden');
    expect(await screen.findByText('Die Anmeldung folgt')).toBeVisible();
  });

  it('shows the 404 page for unknown routes', async () => {
    renderApp('/gibt-es-nicht');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Seite nicht gefunden' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Zur Karte' })).toHaveAttribute('href', '/');
  });
});
