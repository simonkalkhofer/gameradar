import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../../lib/color';
import tokensCss from '../../styles/tokens.css?raw';
import mapCss from './map.css?raw';

type Mode = 'light' | 'dark';

function parseTokens(): Record<Mode, Record<string, string>> {
  const tokens: Record<Mode, Record<string, string>> = { light: {}, dark: {} };
  const pattern =
    /--color-([a-z-]+):\s*light-dark\(\s*(#[0-9a-fA-F]{6})\s*,\s*(#[0-9a-fA-F]{6})\s*\)/g;
  for (const match of tokensCss.matchAll(pattern)) {
    tokens.light[match[1]!] = match[2]!.toLowerCase();
    tokens.dark[match[1]!] = match[3]!.toLowerCase();
  }
  return tokens;
}

const tokens = parseTokens();
const CSS_WITHOUT_COMMENTS = mapCss.replace(/\/\*[\s\S]*?\*\//g, '');

/** Declarations of all rules whose selector list contains the given selector (later rules win). */
function declarations(selector: string): Record<string, string> {
  const rules = [...CSS_WITHOUT_COMMENTS.matchAll(/([^{}]+){([^}]*)}/g)].filter((match) =>
    match[1]!
      .split(',')
      .map((part) => part.trim())
      .includes(selector),
  );
  expect(rules.length).toBeGreaterThan(0);
  const result: Record<string, string> = {};
  for (const rule of rules) {
    for (const line of rule[2]!.split(';')) {
      const [key, ...value] = line.split(':');
      if (key?.trim()) result[key.trim()] = value.join(':').trim();
    }
  }
  return result;
}

/** Token name behind `var(--color-xxx)`. */
function token(value: string | undefined): string {
  const match = /^var\(--color-([a-z-]+)\)$/.exec(value ?? '');
  expect(match, `"${value}" must be exactly one color token`).not.toBeNull();
  return match![1]!;
}

describe('map attribution (ODbL) colors', () => {
  const attribution = declarations('.maplibregl-ctrl.maplibregl-ctrl-attrib');
  const link = declarations('.maplibregl-ctrl-attrib a');
  const hover = declarations('.maplibregl-ctrl-attrib a:hover');
  const focus = declarations('.maplibregl-ctrl-attrib a:focus-visible');

  it('overrides the MapLibre default with the same specificity (two classes)', () => {
    expect(attribution['background-color']).toBeDefined();
  });

  it('uses only tokens, with an opaque surface and underlined links', () => {
    expect(token(attribution['background-color'])).toBe('surface');
    expect(token(attribution.color)).toBe('fg-muted');
    expect(token(link.color)).toBe('fg');
    expect(link['text-decoration']).toBe('underline');
    expect(CSS_WITHOUT_COMMENTS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
  });

  it.each(['light', 'dark'] as const)('is readable in the %s theme (>= 4.5:1)', (mode) => {
    const bg = tokens[mode][token(attribution['background-color'])]!;
    const text = contrastRatio(tokens[mode][token(attribution.color)]!, bg);
    const linkColor = contrastRatio(tokens[mode][token(link.color)]!, bg);
    const hoverColor = contrastRatio(tokens[mode][token(hover.color)]!, bg);
    const focusColor = contrastRatio(tokens[mode][token(focus.color)]!, bg);
    expect(text).toBeGreaterThanOrEqual(4.5);
    expect(linkColor).toBeGreaterThanOrEqual(4.5);
    expect(hoverColor).toBeGreaterThanOrEqual(4.5);
    expect(focusColor).toBeGreaterThanOrEqual(4.5);
    console.info(
      `${mode}: attribution text ${text.toFixed(2)}, link ${linkColor.toFixed(2)}, hover ${hoverColor.toFixed(2)}, focus ${focusColor.toFixed(2)}`,
    );
  });

  it.each(['light', 'dark'] as const)(
    'has a visible focus ring (>= 3:1) in the %s theme',
    (mode) => {
      expect(focus.outline).toContain('var(--color-focus-ring)');
      const bg = tokens[mode].surface!;
      const ring = contrastRatio(tokens[mode]['focus-ring']!, bg);
      expect(ring).toBeGreaterThanOrEqual(3);
    },
  );
});

describe('own map controls (zoom, my location)', () => {
  it.each(['light', 'dark'] as const)(
    'icons (fg) and borders (border-strong) on the surface reach 3:1 in the %s theme',
    (mode) => {
      const surface = tokens[mode].surface!;
      expect(contrastRatio(tokens[mode].fg!, surface)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(tokens[mode]['border-strong']!, surface)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(tokens[mode]['focus-ring']!, surface)).toBeGreaterThanOrEqual(3);
    },
  );
});
