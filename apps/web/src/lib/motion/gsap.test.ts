import { describe, expect, it, vi } from 'vitest';

const lagSmoothing = vi.hoisted(() => vi.fn());

vi.mock('gsap', () => ({ gsap: { registerPlugin: vi.fn(), ticker: { lagSmoothing } } }));
vi.mock('gsap/Observer', () => ({ Observer: {} }));
vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));

describe('central GSAP registration', () => {
  it('turns lag smoothing off so animations follow real time on throttled devices', async () => {
    await import('./gsap');
    expect(lagSmoothing).toHaveBeenCalledWith(0);
  });
});
