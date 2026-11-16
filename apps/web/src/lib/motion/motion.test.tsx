import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useRef } from 'react';
import { setReducedMotion } from '../../test/matchMedia';
import { gsap, isReducedMotion, useMotion } from '.';

function Probe({ onSetup }: { onSetup: (reduced: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(({ reduced }) => onSetup(reduced), { scope: ref });
  return <div ref={ref} data-testid="probe" />;
}

describe('useMotion / gsap.matchMedia', () => {
  it('runs the setup with reduced=false for full motion', () => {
    const setup = vi.fn();
    render(<Probe onSetup={setup} />);
    expect(setup).toHaveBeenLastCalledWith(false);
    expect(isReducedMotion()).toBe(false);
  });

  it('runs the setup with reduced=true for reduced motion', () => {
    setReducedMotion(true);
    const setup = vi.fn();
    render(<Probe onSetup={setup} />);
    expect(setup).toHaveBeenLastCalledWith(true);
    expect(isReducedMotion()).toBe(true);
  });

  it('runs the setup again when the system setting changes', () => {
    const setup = vi.fn();
    render(<Probe onSetup={setup} />);
    expect(setup).toHaveBeenLastCalledWith(false);
    act(() => setReducedMotion(true));
    expect(setup).toHaveBeenLastCalledWith(true);
  });

  it('kills running tweens and restores styles on unmount', () => {
    let target: HTMLElement | null = null;
    function Mover() {
      const ref = useRef<HTMLDivElement>(null);
      useMotion(
        () => {
          target = ref.current;
          gsap.to(ref.current, { x: 500, opacity: 0.2, duration: 30 });
        },
        { scope: ref },
      );
      return <div ref={ref} />;
    }
    const { unmount } = render(<Mover />);
    expect(gsap.getTweensOf(target)).toHaveLength(1);
    expect(() => unmount()).not.toThrow();
    expect(gsap.getTweensOf(target)).toHaveLength(0);
  });
});
