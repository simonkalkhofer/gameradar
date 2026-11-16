import { describe, expect, it } from 'vitest';
import { DEFAULT_SPORTS, FALLBACK_SPORT_COLOR } from '@gameradar/shared';
import { contrastRatio, pickOnColor } from '../lib/color';
import { THEME_COLORS } from '../app/theme';
import tokensCss from './tokens.css?raw';
import indexHtml from '../../index.html?raw';

type Mode = 'light' | 'dark';

/** Parses `--color-x: light-dark(#aaaaaa, #bbbbbb);` from the single token file. */
function parseTokens(css: string): Record<Mode, Record<string, string>> {
  const tokens: Record<Mode, Record<string, string>> = { light: {}, dark: {} };
  const pattern =
    /--color-([a-z-]+):\s*light-dark\(\s*(#[0-9a-fA-F]{6})\s*,\s*(#[0-9a-fA-F]{6})\s*\)/g;
  for (const match of css.matchAll(pattern)) {
    tokens.light[match[1]!] = match[2]!.toLowerCase();
    tokens.dark[match[1]!] = match[3]!.toLowerCase();
  }
  return tokens;
}

const tokens = parseTokens(tokensCss);
const MODES: Mode[] = ['light', 'dark'];
const SURFACES = ['bg', 'surface', 'surface-raised'] as const;
const STATUS = ['success', 'warning', 'danger', 'info'] as const;

const measured: string[] = [];

/** Asserts a minimum ratio and records the measured value for the report. */
function expectContrast(mode: Mode, fgName: string, bgName: string, min: number) {
  const fg = tokens[mode][fgName]!;
  const bg = tokens[mode][bgName]!;
  expect(fg, `${fgName} missing in ${mode}`).toBeDefined();
  expect(bg, `${bgName} missing in ${mode}`).toBeDefined();
  const ratio = contrastRatio(fg, bg);
  measured.push(`${mode.padEnd(5)} ${fgName} on ${bgName}: ${ratio.toFixed(2)}:1 (min ${min})`);
  expect(ratio, `${mode}: ${fgName} on ${bgName}`).toBeGreaterThanOrEqual(min);
}

describe('contrast helper', () => {
  it('matches known WCAG values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 1);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
  });
});

describe('design tokens', () => {
  it('parses both themes from tokens.css', () => {
    expect(Object.keys(tokens.light).sort()).toEqual(Object.keys(tokens.dark).sort());
    expect(Object.keys(tokens.light).length).toBeGreaterThanOrEqual(20);
  });

  describe.each(MODES)('%s theme', (mode) => {
    it('primary and muted text reach 4.5:1 on all surfaces', () => {
      for (const surface of SURFACES) {
        expectContrast(mode, 'fg', surface, 4.5);
        expectContrast(mode, 'fg-muted', surface, 4.5);
      }
    });

    it('accent button text reaches 4.5:1 on the accent', () => {
      expectContrast(mode, 'on-accent', 'accent', 4.5);
    });

    it('danger button text reaches 4.5:1 on danger', () => {
      expectContrast(mode, 'on-danger', 'danger', 4.5);
    });

    it('accent and status colors work as text on all surfaces (4.5:1)', () => {
      for (const surface of SURFACES) {
        expectContrast(mode, 'accent', surface, 4.5);
        for (const status of STATUS) expectContrast(mode, status, surface, 4.5);
      }
    });

    it('badge text reaches 4.5:1 on its soft fill', () => {
      expectContrast(mode, 'accent', 'accent-soft', 4.5);
      expectContrast(mode, 'fg-muted', 'accent-soft', 4.5);
      for (const status of STATUS) expectContrast(mode, status, `${status}-soft`, 4.5);
    });

    it('focus ring and control borders reach 3:1 against all surfaces', () => {
      for (const surface of SURFACES) {
        expectContrast(mode, 'focus-ring', surface, 3);
        expectContrast(mode, 'border-strong', surface, 3);
      }
    });

    it('sport colors: icon on sport color >= 3:1 (surface contrast reported only)', () => {
      const colors = [...DEFAULT_SPORTS.map((s) => s.color), FALLBACK_SPORT_COLOR];
      for (const color of colors) {
        const onColor = pickOnColor(color);
        const iconRatio = contrastRatio(onColor, color);
        measured.push(
          `${mode.padEnd(5)} icon ${onColor} on ${color}: ${iconRatio.toFixed(2)}:1 (min 3)`,
        );
        expect(iconRatio, `icon on ${color}`).toBeGreaterThanOrEqual(3);
        // Informational only: the fill is never the sole carrier of information (the sport name
        // and icon shape are always shown), so WCAG 1.4.11 does not require 3:1 against the
        // surface. Some sport colors are below 3:1 there (e.g. green on light bg 2.91); map
        // markers in later tasks need an outline for that reason.
        for (const surface of SURFACES) {
          const ratio = contrastRatio(color, tokens[mode][surface]!);
          measured.push(`${mode.padEnd(5)} ${color} on ${surface}: ${ratio.toFixed(2)}:1 (info)`);
        }
      }
    });
  });

  it('keeps the browser theme-color in sync with the bg tokens', () => {
    expect(THEME_COLORS.light).toBe(tokens.light.bg);
    expect(THEME_COLORS.dark).toBe(tokens.dark.bg);
    expect(indexHtml).toContain(
      `content="${tokens.light.bg}" media="(prefers-color-scheme: light)"`,
    );
    expect(indexHtml).toContain(`content="${tokens.dark.bg}" media="(prefers-color-scheme: dark)"`);
    expect(indexHtml).toContain(`'${tokens.light.bg}'`);
    expect(indexHtml).toContain(`'${tokens.dark.bg}'`);
  });

  it('reports the measured ratios', () => {
    // Printed so the numbers show up in the test output (run vitest with --reporter=verbose).
    console.info(`Measured contrast ratios:\n${[...new Set(measured)].join('\n')}`);
    expect(measured.length).toBeGreaterThan(0);
  });
});
