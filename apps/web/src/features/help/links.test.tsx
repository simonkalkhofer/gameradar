import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fixtureApi } from '../../dev/fixtures';
import { renderApp } from '../../test/renderApp';
import { ONBOARDING_STORAGE_KEY } from '../onboarding/storage';

beforeEach(() => {
  vi.stubEnv('VITE_USE_FIXTURES', 'true');
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    value: vi.fn(),
    configurable: true,
    writable: true,
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
});

describe('links to help and privacy', () => {
  it('settings link to the help page and the privacy policy', async () => {
    const { router } = renderApp('/einstellungen');
    const help = await screen.findByRole('link', { name: 'Hilfe & FAQ' });
    const privacy = screen.getByRole('link', { name: 'Datenschutz' });
    expect(help).toHaveAttribute('href', '/hilfe');
    expect(privacy).toHaveAttribute('href', '/datenschutz');
    fireEvent.click(help);
    expect(await screen.findByRole('heading', { level: 1, name: 'Hilfe & FAQ' })).toBeVisible();
    expect(router.state.location.pathname).toBe('/hilfe');
  });

  it('the last onboarding step has a subtle help link that marks the introduction as seen', async () => {
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    renderApp('/willkommen');
    await screen.findByRole('heading', { level: 1, name: 'Spielorte finden' });
    for (let step = 1; step < 4; step += 1) {
      fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    }
    await screen.findByRole('heading', { level: 1, name: "Los geht's" });
    const link = screen.getByRole('link', { name: 'Zur Hilfe' });
    expect(link).toHaveAttribute('href', '/hilfe');
    expect(link.parentElement).toHaveTextContent('Fragen? Zur Hilfe');
    fireEvent.click(link);
    expect(await screen.findByRole('heading', { level: 1, name: 'Hilfe & FAQ' })).toBeVisible();
    expect(window.localStorage.getItem(ONBOARDING_STORAGE_KEY)).not.toBeNull();
  });

  it('the guest view of the profile links to the privacy policy', async () => {
    renderApp('/profil');
    const link = await screen.findByRole('link', { name: 'Datenschutzerklärung' });
    expect(link).toHaveAttribute('href', '/datenschutz');
  });

  it.each([
    ['/anmelden', 'Anmelden'],
    ['/registrieren', 'Konto erstellen'],
  ])('%s links to the privacy policy', async (path, title) => {
    renderApp(path);
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Datenschutzerklärung' })).toHaveAttribute(
      'href',
      '/datenschutz',
    );
  });

  it('the venue detail page links its source note to the licenses section', async () => {
    const venue = fixtureApi.venues({}).items[0]!;
    const { router } = renderApp(`/orte/${venue.id}`);
    const link = await screen.findByRole('link', { name: 'Datenquellen und Lizenzen' });
    expect(link).toHaveAttribute('href', '/hilfe#datenquellen');
    expect(link.closest('p')).toHaveTextContent('Datenquelle:');
    fireEvent.click(link);
    expect(await screen.findByRole('heading', { level: 1, name: 'Hilfe & FAQ' })).toBeVisible();
    expect(router.state.location.hash).toBe('#datenquellen');
    const heading = screen.getByRole('heading', { level: 2, name: 'Datenquellen und Lizenzen' });
    await waitFor(() => expect(heading).toHaveFocus());
  });
});
