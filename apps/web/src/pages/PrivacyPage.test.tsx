import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PARENTAL_CONSENT_MAX_AGE } from '@gameradar/shared';
import { THEME_STORAGE_KEY } from '../app/theme';
import { ONBOARDING_STORAGE_KEY } from '../features/onboarding/storage';
import { DRAFT_NOTICE_TEXT, SHOW_DRAFT_NOTICE } from '../features/legal/draftNoticeConfig';
import {
  BACKUP_RETENTION_DAYS,
  CHAT_RETENTION_DAYS,
  EXPIRED_ENTRIES_RETENTION_DAYS,
} from '../features/legal/retention';
import { renderApp } from '../test/renderApp';

async function openPage(): Promise<string> {
  renderApp('/datenschutz');
  await screen.findByRole('heading', { level: 1, name: 'Datenschutzerklärung' });
  return document.body.textContent ?? '';
}

describe('privacy page', () => {
  it('is reachable as a guest with the right title and exactly one h1', async () => {
    renderApp('/datenschutz');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Datenschutzerklärung' }),
    ).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    await waitFor(() => expect(document.title).toBe('Datenschutzerklärung – GameRadar'));
    expect(screen.queryByText('Melde dich an')).toBeNull();
  });

  it('shows the draft notice at the top', async () => {
    await openPage();
    expect(SHOW_DRAFT_NOTICE).toBe(true);
    const note = screen.getByRole('note');
    expect(note).toHaveTextContent(DRAFT_NOTICE_TEXT);
    expect(DRAFT_NOTICE_TEXT).toBe(
      'Entwurf – noch nicht rechtlich geprüft. Vor der Veröffentlichung prüfen lassen und die Platzhalter ergänzen.',
    );
    // The notice comes before the first section.
    const firstSection = screen.getAllByRole('heading', { level: 2 })[0]!;
    expect(
      note.compareDocumentPosition(firstSection) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('states the retention periods of SRS 4.1.2 exactly', async () => {
    const text = await openPage();
    expect([EXPIRED_ENTRIES_RETENTION_DAYS, CHAT_RETENTION_DAYS, BACKUP_RETENTION_DAYS]).toEqual([
      30, 90, 14,
    ]);
    expect(text).toContain('nach 30 Tagen gelöscht');
    expect(text).toContain('90 Tage nach dem Spiel gelöscht');
    expect(text).toContain('14 Tage aufbewahrt');
    expect(text).toContain('anonymisiert');
  });

  it('names the legal bases, the child rule and the supervisory authority', async () => {
    const text = await openPage();
    expect(text).toContain('§ 4 Abs. 4 DSG');
    expect(text).toContain('Datenschutzbehörde');
    for (const basis of ['lit. a', 'lit. b', 'lit. f']) expect(text).toContain(basis);
    expect(text).toContain(`höchstens ${PARENTAL_CONSENT_MAX_AGE} Jahre`);
    expect(text).toContain('nicht gespeichert');
  });

  it('lists the browser storage keys the app really uses', async () => {
    const text = await openPage();
    expect(text).toContain(THEME_STORAGE_KEY);
    expect(text).toContain(ONBOARDING_STORAGE_KEY);
    expect(text).toContain('Anmelde-Cookie');
  });

  it('has all main sections', async () => {
    await openPage();
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent ?? '');
    for (const part of [
      'Verantwortliche Stelle',
      'Welche Daten',
      'Zwecke und Rechtsgrundlagen',
      'Kinder und Jugendliche',
      'Standort',
      'Speicherung im Browser',
      'Empfänger',
      'Speicherdauer',
      'Deine Rechte',
      'Sicherheit',
    ]) {
      expect(
        headings.some((h) => h.includes(part)),
        part,
      ).toBe(true);
    }
  });

  it('contains only placeholders for the controller and no real e-mail address or person', async () => {
    const text = await openPage();
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+(\.[\w-]+)+/);
    for (const name of ['Kalkhofer', 'Spörk', 'Göttinger', 'Simon', 'Kajetan']) {
      expect(text).not.toContain(name);
    }
    const placeholders = Array.from(document.querySelectorAll('mark')).map((m) => m.textContent);
    expect(placeholders.length).toBeGreaterThanOrEqual(5);
    for (const placeholder of placeholders) expect(placeholder).toMatch(/^\[.+\]$/);
    expect(text).toContain('[Name der verantwortlichen Person oder Organisation]');
    expect(text).toContain('[E-Mail-Adresse für Datenschutzanfragen]');
  });
});
