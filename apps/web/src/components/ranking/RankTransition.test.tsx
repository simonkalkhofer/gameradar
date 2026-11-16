import { act, render, screen } from '@testing-library/react';
import { applyLevelVerdict, type LevelVerdict, type SkillRank } from '@gameradar/shared';
import { describe, expect, it, vi } from 'vitest';
import { setReducedMotion } from '../../test/matchMedia';
import { EloTransition } from './EloTransition';
import { RankTransition } from './RankTransition';

const verdict = (rank: SkillRank, kind: LevelVerdict) => applyLevelVerdict(rank, kind);
const live = () => screen.getByRole('status');

describe('RankTransition', () => {
  it('promotion: Anfänger 10 → Fortgeschritten 1 (Aufstieg)', () => {
    render(<RankTransition result={verdict({ tier: 'BEGINNER', level: 10 }, 'TOO_LOW')} />);
    expect(live()).toHaveTextContent('Anfänger 10 → Fortgeschritten 1 (Aufstieg)');
    expect(document.querySelector('[data-rank-change]')).toHaveAttribute(
      'data-rank-change',
      'promotion',
    );
    expect(screen.getByText('Aufstieg in die nächste Stufe!')).toBeInTheDocument();
  });

  it('demotion: Fortgeschritten 1 → Anfänger 10 (Abstieg)', () => {
    render(<RankTransition result={verdict({ tier: 'ADVANCED', level: 1 }, 'TOO_HIGH')} />);
    expect(live()).toHaveTextContent('Fortgeschritten 1 → Anfänger 10 (Abstieg)');
    expect(document.querySelector('[data-rank-change]')).toHaveAttribute(
      'data-rank-change',
      'demotion',
    );
  });

  it('level change inside a tier has no tier suffix', () => {
    render(<RankTransition result={verdict({ tier: 'BEGINNER', level: 3 }, 'TOO_LOW')} />);
    expect(live()).toHaveTextContent('Anfänger 3 → Anfänger 4');
    expect(live().textContent).not.toMatch(/Aufstieg|Abstieg/);
  });

  it('unchanged rank shows a calm note', () => {
    render(<RankTransition result={verdict({ tier: 'VERY_GOOD', level: 5 }, 'FITTING')} />);
    expect(live()).toHaveTextContent('Sehr gut 5 (unverändert)');
    expect(screen.getByText('Dein Rang bleibt gleich.')).toBeInTheDocument();
  });

  it('boundary: lowest and highest rank stay', () => {
    const { unmount } = render(
      <RankTransition result={verdict({ tier: 'BEGINNER', level: 1 }, 'TOO_HIGH')} />,
    );
    expect(live()).toHaveTextContent('Anfänger 1 (unverändert, niedrigster Rang)');
    unmount();
    render(<RankTransition result={verdict({ tier: 'PRO', level: 10 }, 'TOO_LOW')} />);
    expect(live()).toHaveTextContent('Profi 10 (unverändert, höchster Rang)');
  });

  it('shows the final level at once with reduced motion', () => {
    setReducedMotion(true);
    render(<RankTransition result={verdict({ tier: 'BEGINNER', level: 3 }, 'TOO_LOW')} />);
    expect(document.querySelector('[data-rank-new]')).toHaveTextContent('Anfänger 4');
    expect(document.querySelector<HTMLElement>('[data-rank-new]')?.style.opacity).toBe('');
  });

  it('keeps the ring decoration hidden without a promotion', () => {
    setReducedMotion(true);
    render(<RankTransition result={verdict({ tier: 'BEGINNER', level: 10 }, 'TOO_LOW')} />);
    expect(document.querySelector<HTMLElement>('[data-rank-ring]')?.style.visibility).toBe(
      'hidden',
    );
  });

  it('can be unmounted while animating and replayed with a new key', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const first = verdict({ tier: 'BEGINNER', level: 10 }, 'TOO_LOW');
    const second = verdict(first.newRank, 'TOO_HIGH');
    const { rerender, unmount } = render(<RankTransition key={1} result={first} />);
    rerender(<RankTransition key={2} result={second} />);
    expect(live()).toHaveTextContent('Fortgeschritten 1 → Anfänger 10 (Abstieg)');
    expect(() => act(() => unmount())).not.toThrow();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});

describe('EloTransition', () => {
  it('announces old and new ELO with the change', () => {
    setReducedMotion(true);
    render(<EloTransition previousElo={1500} newElo={1516} />);
    expect(live()).toHaveTextContent('ELO 1500 → 1516 (+16)');
  });

  it('announces a loss and an unchanged value', () => {
    const { unmount } = render(<EloTransition previousElo={1500} newElo={1484} />);
    expect(live()).toHaveTextContent('ELO 1500 → 1484 (−16)');
    unmount();
    render(<EloTransition previousElo={100} newElo={100} />);
    expect(live()).toHaveTextContent('ELO 100 → 100 (±0)');
  });
});
