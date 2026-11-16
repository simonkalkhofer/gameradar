import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../test/renderApp';
import { setReducedMotion } from '../../test/matchMedia';
import { ONBOARDING_STORAGE_KEY } from './storage';

const heading = (name: string) => screen.findByRole('heading', { level: 1, name });
const seen = () => window.localStorage.getItem(ONBOARDING_STORAGE_KEY) !== null;

async function openStep(target: 1 | 2 | 3 | 4) {
  renderApp('/willkommen');
  await heading('Spielorte finden');
  for (let step = 1; step < target; step += 1) {
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
  }
}

describe('first start redirect', () => {
  it('redirects the first visit of / to /willkommen', async () => {
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    renderApp('/');
    expect(await heading('Spielorte finden')).toBeInTheDocument();
    expect(screen.getByText('Schritt 1 von 4')).toBeInTheDocument();
    // The introduction has its own full-screen layout: no bottom navigation.
    expect(screen.queryByRole('navigation', { name: 'Hauptnavigation' })).not.toBeInTheDocument();
  });

  it('does not redirect / when the introduction was already seen', async () => {
    renderApp('/');
    expect(await heading('Spielorte in Wien')).toBeInTheDocument();
  });

  it('does not redirect direct visits of other routes', async () => {
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    renderApp('/spiele');
    expect(await heading('Meine Spiele')).toBeInTheDocument();
  });
});

describe('onboarding steps', () => {
  it('moves forward and back and shows "Schritt x von 4"', async () => {
    await openStep(1);
    expect(screen.queryByRole('button', { name: /Zurück/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    expect(await heading('Verabreden')).toBeInTheDocument();
    expect(screen.getByText('Schritt 2 von 4')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', 'Schritt 2 von 4');

    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    expect(await heading('Dein Level')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    expect(await heading("Los geht's")).toBeInTheDocument();
    expect(screen.getByText('Schritt 4 von 4')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Weiter/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Zurück/ }));
    expect(await heading('Dein Level')).toBeInTheDocument();
    expect(screen.getByText('Schritt 3 von 4')).toBeInTheDocument();
  });

  it('offers "Überspringen" on every step', async () => {
    await openStep(1);
    for (let step = 1; step <= 4; step += 1) {
      expect(screen.getByRole('button', { name: 'Überspringen' })).toBeInTheDocument();
      if (step < 4) fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    }
  });

  it('moves focus to the new heading and announces the step', async () => {
    await openStep(1);
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    // Checked right after the click: the focus move is part of the same React commit.
    expect(screen.getByRole('heading', { level: 1, name: 'Verabreden' })).toHaveFocus();
    const announcers = screen
      .getAllByRole('status')
      .map((node) => node.textContent)
      .filter(Boolean);
    expect(announcers).toContain('Schritt 2 von 4: Verabreden');
  });

  it('skip sets the key and goes to /', async () => {
    await openStep(1);
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    fireEvent.click(screen.getByRole('button', { name: 'Überspringen' }));
    expect(seen()).toBe(true);
    expect(await heading('Spielorte in Wien')).toBeInTheDocument();
  });

  it('"Erst mal umsehen" finishes: sets the key and goes to /', async () => {
    await openStep(4);
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    fireEvent.click(screen.getByRole('link', { name: 'Erst mal umsehen' }));
    expect(seen()).toBe(true);
    expect(await heading('Spielorte in Wien')).toBeInTheDocument();
  });

  it('links to registration and sign-in in the last step', async () => {
    await openStep(4);
    expect(screen.getByRole('link', { name: 'Anmelden' })).toHaveAttribute('href', '/anmelden');
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    const register = screen.getByRole('link', { name: 'Konto erstellen' });
    expect(register).toHaveAttribute('href', '/registrieren');
    fireEvent.click(register);
    expect(seen()).toBe(true);
    expect(await heading('Konto erstellen')).toBeInTheDocument();
  });

  it('explains location and notifications without asking for permissions', async () => {
    const geolocation = { getCurrentPosition: vi.fn(), watchPosition: vi.fn() };
    Object.defineProperty(navigator, 'geolocation', { value: geolocation, configurable: true });
    await openStep(4);
    expect(
      screen.getByText(/Standort und Benachrichtigungen fragen wir erst später/),
    ).toBeInTheDocument();
    expect(geolocation.getCurrentPosition).not.toHaveBeenCalled();
    expect(geolocation.watchPosition).not.toHaveBeenCalled();
  });

  it('explains the ranking in step 3', async () => {
    await openStep(3);
    expect(
      screen.getByText(/4 Stufen: Anfänger, Fortgeschritten, Sehr gut und Profi/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Einstufungsanfrage/)).toBeInTheDocument();
    expect(screen.getByText(/Teamsportarten/)).toBeInTheDocument();
    expect(screen.getByText(/ELO-Zahl/)).toBeInTheDocument();
  });
});

describe('keyboard', () => {
  it('ArrowRight / ArrowLeft change the step', async () => {
    await openStep(1);
    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    expect(await heading('Verabreden')).toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
    expect(await heading('Spielorte finden')).toBeInTheDocument();
    // Not before the first step.
    fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
    expect(screen.getByText('Schritt 1 von 4')).toBeInTheDocument();
  });

  it('Enter goes to the next step but never hijacks a focused button', async () => {
    await openStep(1);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Überspringen' }), { key: 'Enter' });
    expect(screen.getByText('Schritt 1 von 4')).toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(await heading('Verabreden')).toBeInTheDocument();
  });

  it('Escape skips the introduction', async () => {
    await openStep(2);
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(seen()).toBe(true);
    expect(await heading('Spielorte in Wien')).toBeInTheDocument();
  });
});

describe('step 3: rank demo', () => {
  it('shows the promotion "Anfänger 10 → Fortgeschritten 1" for "zu niedrig eingestuft"', async () => {
    setReducedMotion(true);
    await openStep(3);
    expect(screen.getByText('Anfänger 10')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'zu niedrig eingestuft' }));
    const live = screen
      .getAllByRole('status')
      .find((node) => node.textContent?.includes('Aufstieg'));
    expect(live).toHaveTextContent('Anfänger 10 → Fortgeschritten 1 (Aufstieg)');
    const view = document.querySelector('[data-rank-new]');
    expect(view).toHaveTextContent('Fortgeschritten 1');
  });

  it('applies "richtig" and "zu hoch" to the current example rank', async () => {
    setReducedMotion(true);
    await openStep(3);
    fireEvent.click(screen.getByRole('button', { name: 'richtig eingestuft' }));
    expect(
      screen.getAllByRole('status').find((node) => node.textContent?.includes('unverändert')),
    ).toHaveTextContent('Anfänger 10 (unverändert)');

    fireEvent.click(screen.getByRole('button', { name: 'zu niedrig eingestuft' }));
    fireEvent.click(screen.getByRole('button', { name: 'zu hoch eingestuft' }));
    expect(
      screen.getAllByRole('status').find((node) => node.textContent?.includes('Abstieg')),
    ).toHaveTextContent('Fortgeschritten 1 → Anfänger 10 (Abstieg)');

    fireEvent.click(screen.getByRole('button', { name: 'Zurücksetzen' }));
    expect(screen.getByText('Dein Beispielrang:')).toBeInTheDocument();
  });

  it('also announces the promotion with full motion (live region does not depend on animation)', async () => {
    await openStep(3);
    fireEvent.click(screen.getByRole('button', { name: 'zu niedrig eingestuft' }));
    expect(
      screen.getAllByRole('status').find((node) => node.textContent?.includes('Aufstieg')),
    ).toHaveTextContent('Anfänger 10 → Fortgeschritten 1 (Aufstieg)');
  });
});

describe('reduced motion', () => {
  let errors: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    setReducedMotion(true);
    errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    errors.mockRestore();
  });

  it('shows all content at once without any running animation', async () => {
    await openStep(1);
    const title = await heading('Spielorte finden');
    expect(title).toBeVisible();
    expect(title.style.opacity).toBe('');
    for (const item of document.querySelectorAll<HTMLElement>('[data-motion-item]')) {
      expect(item.style.opacity).toBe('');
      expect(item.style.transform).toBe('');
    }
    expect(document.querySelector<HTMLElement>('main > div')?.style.opacity).toBe('');
    // Walk through all steps: no errors, nothing hidden.
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    expect(await heading("Los geht's")).toBeVisible();
    expect(screen.getByRole('link', { name: 'Konto erstellen' })).toBeVisible();
    expect(errors).not.toHaveBeenCalled();
  });
});

describe('cleanup', () => {
  it('does not throw when unmounted while animations are running', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const view = renderApp('/willkommen');
    await heading('Spielorte finden');
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    await heading('Verabreden');
    expect(() => act(() => view.unmount())).not.toThrow();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('finishes the running animation at once when the next step is requested', async () => {
    await openStep(1);
    // Clicks during an animation are never ignored: three quick clicks reach step 4.
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    fireEvent.click(screen.getByRole('button', { name: /Weiter/ }));
    expect(await heading("Los geht's")).toBeInTheDocument();
    expect(within(document.body).getByText('Schritt 4 von 4')).toBeInTheDocument();
  });
});
