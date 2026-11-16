import { render, screen } from '@testing-library/react';
import * as lucide from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SPORTS, FALLBACK_SPORT_COLOR, FALLBACK_SPORT_ICON_KEY } from '@gameradar/shared';
import { LevelBadge } from './LevelBadge';
import { SportBadge } from './SportBadge';
import { SPORT_ICONS } from './sportIcons';

describe('sport icon mapping', () => {
  it.each(DEFAULT_SPORTS.map((sport) => [sport.key, sport.iconKey]))(
    'maps the iconKey of %s (%s) to a lucide icon',
    (_key, iconKey) => {
      expect(SPORT_ICONS[iconKey!]).toBeDefined();
      expect((lucide as Record<string, unknown>)[iconKey!]).toBe(SPORT_ICONS[iconKey!]);
    },
  );

  it('contains the fallback icon', () => {
    expect(SPORT_ICONS[FALLBACK_SPORT_ICON_KEY]).toBeDefined();
  });
});

describe('SportBadge', () => {
  it('shows the name, icon and color of a known sport', () => {
    const football = DEFAULT_SPORTS.find((sport) => sport.key === 'football')!;
    const { container } = render(<SportBadge sport={football} />);
    expect(screen.getByText('Fußball')).toBeInTheDocument();
    const marker = container.querySelector('[data-icon-key]') as HTMLElement;
    expect(marker.dataset.iconKey).toBe(football.iconKey);
    expect(marker.style.getPropertyValue('--sport-color')).toBe(football.color);
  });

  it('uses the fallback icon and color for an unknown icon key', () => {
    const { container } = render(
      <SportBadge sport={{ nameDe: 'Curling', iconKey: 'Gibtsnicht' }} />,
    );
    const marker = container.querySelector('[data-icon-key]') as HTMLElement;
    expect(marker.dataset.iconKey).toBe(FALLBACK_SPORT_ICON_KEY);
    expect(marker.style.getPropertyValue('--sport-color')).toBe(FALLBACK_SPORT_COLOR);
    expect(screen.getByText('Curling')).toBeInTheDocument();
  });

  it('falls back for an invalid color', () => {
    const { container } = render(<SportBadge sport={{ nameDe: 'Curling', color: 'red' }} />);
    const marker = container.querySelector('[data-icon-key]') as HTMLElement;
    expect(marker.style.getPropertyValue('--sport-color')).toBe(FALLBACK_SPORT_COLOR);
  });
});

describe('LevelBadge', () => {
  it('shows the tier and level for level sports', () => {
    render(<LevelBadge scaleType="LEVEL" rank={{ tier: 'ADVANCED', level: 5 }} />);
    expect(screen.getByText('Fortgeschritten 5')).toBeInTheDocument();
  });

  it('shows the ELO value for ELO sports', () => {
    render(<LevelBadge scaleType="ELO" elo={1500} />);
    expect(screen.getByText('ELO 1500')).toBeInTheDocument();
  });

  it('shows "nicht eingestuft" without a rating', () => {
    render(
      <>
        <LevelBadge scaleType="LEVEL" rank={null} />
        <LevelBadge scaleType="ELO" />
      </>,
    );
    expect(screen.getAllByText('nicht eingestuft')).toHaveLength(2);
  });
});
