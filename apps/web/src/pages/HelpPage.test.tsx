import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_SPORTS,
  ELO_K_FACTOR_ESTABLISHED,
  ELO_K_FACTOR_PROVISIONAL,
  ELO_PROVISIONAL_GAMES,
  LEVEL_VERDICT_LABELS_DE,
  TIERS,
  TIER_LABELS_DE,
  sportSupportsResults,
} from '@gameradar/shared';
import { renderApp } from '../test/renderApp';

const SECTION_TITLES = [
  'Erste Schritte',
  'Karte und Orte',
  'Spielen und Verabreden',
  'Ergebnis und Ranking',
  'Konto und Datenschutz',
  'Benachrichtigungen',
  'Datenquellen und Lizenzen',
];

const scrollIntoView = vi.fn();

beforeEach(() => {
  scrollIntoView.mockClear();
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    value: scrollIntoView,
    configurable: true,
    writable: true,
  });
});

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
});

/** The text of one FAQ section (details content is in the DOM even while closed). */
async function sectionText(title: string): Promise<string> {
  const heading = await screen.findByRole('heading', { level: 2, name: title });
  return heading.closest('section')!.textContent ?? '';
}

describe('help page: route and structure', () => {
  it('is reachable as a guest with the right title and exactly one h1', async () => {
    renderApp('/hilfe');
    const h1 = await screen.findByRole('heading', { level: 1, name: 'Hilfe & FAQ' });
    expect(h1).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    await waitFor(() => expect(document.title).toBe('Hilfe & FAQ – GameRadar'));
    expect(screen.queryByText('Melde dich an')).toBeNull();
  });

  it('contains all seven sections as h2 headings', async () => {
    renderApp('/hilfe');
    await screen.findByRole('heading', { level: 1, name: 'Hilfe & FAQ' });
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(SECTION_TITLES);
  });

  it('uses native details/summary entries that open on activation', async () => {
    renderApp('/hilfe');
    const summary = await screen.findByText('Was ist GameRadar?');
    const details = summary.closest('details')!;
    expect(details.tagName).toBe('DETAILS');
    expect(summary.closest('summary')).not.toBeNull();
    expect(details.open).toBe(false);
    // Enter/Space on a focused summary is the browser's click on `summary`.
    fireEvent.click(summary);
    expect(details.open).toBe(true);
    expect(document.querySelectorAll('details').length).toBeGreaterThan(20);
  });
});

describe('help page: jump marks', () => {
  it('lists every section in a navigation and jumps to it', async () => {
    const { router } = renderApp('/hilfe');
    const nav = await screen.findByRole('navigation', { name: 'Abschnitte' });
    for (const title of SECTION_TITLES) {
      expect(within(nav).getByRole('link', { name: title })).toBeInTheDocument();
    }

    fireEvent.click(within(nav).getByRole('link', { name: 'Datenquellen und Lizenzen' }));
    expect(router.state.location.hash).toBe('#datenquellen');
    const heading = screen.getByRole('heading', { level: 2, name: 'Datenquellen und Lizenzen' });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it('opens an entry that is addressed by its anchor', async () => {
    renderApp('/hilfe#datenquellen-haftung');
    const summary = await screen.findByText(/Sind die Angaben zu den Orten/);
    await waitFor(() => expect(summary.closest('details')!.open).toBe(true));
  });

  it('every jump mark has a matching section id', async () => {
    renderApp('/hilfe');
    const nav = await screen.findByRole('navigation', { name: 'Abschnitte' });
    for (const link of within(nav).getAllByRole('link')) {
      const id = link.getAttribute('href')!.split('#')[1]!;
      expect(document.getElementById(id)?.tagName).toBe('SECTION');
    }
  });
});

describe('help page: ranking section', () => {
  it('names all four tiers from TIER_LABELS_DE', async () => {
    renderApp('/hilfe');
    const text = await sectionText('Ergebnis und Ranking');
    expect(TIERS).toHaveLength(4);
    for (const tier of TIERS) expect(text).toContain(TIER_LABELS_DE[tier]);
    expect(text).toContain('40 Ränge');
  });

  it('states the K-factors and the number of provisional games from the constants', async () => {
    renderApp('/hilfe');
    const text = await sectionText('Ergebnis und Ranking');
    expect(text).toContain(
      `${ELO_K_FACTOR_PROVISIONAL} für deine ersten ${ELO_PROVISIONAL_GAMES} gewerteten Spiele`,
    );
    expect(text).toContain(`danach ${ELO_K_FACTOR_ESTABLISHED}`);
  });

  it('quotes the verdict texts and the level examples', async () => {
    renderApp('/hilfe');
    const text = await sectionText('Ergebnis und Ranking');
    for (const label of Object.values(LEVEL_VERDICT_LABELS_DE)) expect(text).toContain(label);
    expect(text).toContain('Anfänger 10 → Fortgeschritten 1');
    expect(text).toContain('Fortgeschritten 1 → Anfänger 10');
    expect(text).toContain('1516');
    expect(text).toContain('1484');
  });

  it('classifies every default sport as team, level-based single or ELO single', async () => {
    renderApp('/hilfe');
    await sectionText('Ergebnis und Ranking');
    const lists = {
      team: screen.getByRole('list', { name: 'Teamsportarten', hidden: true }),
      level: screen.getByRole('list', { name: 'Einzelsportarten mit Level', hidden: true }),
      elo: screen.getByRole('list', { name: 'Einzelsportarten mit ELO', hidden: true }),
    };
    for (const sport of DEFAULT_SPORTS) {
      const expected = !sportSupportsResults(sport)
        ? 'team'
        : sport.scaleType === 'ELO'
          ? 'elo'
          : 'level';
      for (const [kind, list] of Object.entries(lists)) {
        const found = within(list).queryByText(sport.nameDe) !== null;
        expect(found, `${sport.nameDe} in ${kind}`).toBe(kind === expected);
      }
    }
  });
});

describe('help page: content rules', () => {
  it('mentions the data sources with their attribution texts and licenses', async () => {
    renderApp('/hilfe');
    const text = await sectionText('Datenquellen und Lizenzen');
    expect(text).toContain('Datenquelle: Stadt Wien – data.wien.gv.at');
    expect(text).toContain('CC BY 4.0');
    expect(text).toContain('© OpenStreetMap-Mitwirkende');
    expect(text).toContain('ODbL');
    expect(text).toContain('keine Haftung');
  });

  it('keeps optional features and vague promises out of the text', async () => {
    renderApp('/hilfe');
    await screen.findByRole('heading', { level: 1, name: 'Hilfe & FAQ' });
    const text = document.body.textContent ?? '';
    for (const word of ['Season Pass', 'Wetter', 'Freundesliste', 'bald', 'geplant']) {
      expect(text).not.toContain(word);
    }
  });

  it('links to the privacy policy', async () => {
    renderApp('/hilfe');
    await screen.findByRole('heading', { level: 1, name: 'Hilfe & FAQ' });
    const links = screen.getAllByRole('link', { name: 'Datenschutzerklärung', hidden: true });
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link).toHaveAttribute('href', '/datenschutz');
  });

  it('keeps the bottom navigation at five entries', async () => {
    renderApp('/hilfe');
    const nav = await screen.findByRole('navigation', { name: 'Hauptnavigation' });
    expect(within(nav).getAllByRole('link')).toHaveLength(5);
  });
});
