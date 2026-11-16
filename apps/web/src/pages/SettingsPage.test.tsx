import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp';

describe('SettingsPage', () => {
  it('offers to watch the introduction again', async () => {
    renderApp('/einstellungen');
    const link = await screen.findByRole('link', { name: 'Einführung erneut ansehen' });
    expect(link).toHaveAttribute('href', '/willkommen');
    fireEvent.click(link);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Spielorte finden' }),
    ).toBeVisible();
    expect(screen.getByText('Schritt 1 von 4')).toBeVisible();
  });
});
