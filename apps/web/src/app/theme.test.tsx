import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp';
import { THEME_STORAGE_KEY, applyTheme, readStoredTheme } from './theme';

function addThemeMetas() {
  for (const media of ['(prefers-color-scheme: light)', '(prefers-color-scheme: dark)']) {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.media = media;
    document.head.append(meta);
  }
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

afterEach(() => {
  document.head.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.remove());
});

describe('theme selection', () => {
  it('sets data-theme and stores the choice', async () => {
    renderApp('/einstellungen');
    await screen.findByRole('heading', { level: 1, name: 'Einstellungen' });

    expect(screen.getByRole('radio', { name: /System/ })).toBeChecked();

    fireEvent.click(screen.getByRole('radio', { name: /Dunkel/ }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.getByRole('radio', { name: /Dunkel/ })).toBeChecked();

    fireEvent.click(screen.getByRole('radio', { name: /Hell/ }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('returns to "system" and clears the stored value', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    renderApp('/einstellungen');
    expect(await screen.findByRole('radio', { name: /Dunkel/ })).toBeChecked();

    fireEvent.click(screen.getByRole('radio', { name: /System/ }));
    expect(document.documentElement.dataset.theme).toBe('system');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('ignores invalid stored values', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'pink');
    expect(readStoredTheme()).toBe('system');
  });

  it('keeps the theme-color metas in sync', () => {
    addThemeMetas();
    const [light, dark] = Array.from(
      document.head.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
    );
    applyTheme('dark');
    expect([light!.content, dark!.content]).toEqual(['#060b16', '#060b16']);
    applyTheme('system');
    expect([light!.content, dark!.content]).toEqual(['#edf1f7', '#060b16']);
  });
});
