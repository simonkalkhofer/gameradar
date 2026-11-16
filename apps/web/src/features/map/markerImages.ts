/**
 * Canvas drawing of the map markers (MapLibre needs bitmaps for symbol layers).
 *
 * - FIXED venue: circle. EVENT: rounded square (clearly another shape).
 * - Fill = sport color; icon on top is black or white by contrast (never the sport color as text).
 * - Contour for contrast on any map color: inner ring in the surface token, outer ring in the
 *   text token (dark on light themes, light on dark themes).
 * - More than one sport: `drawBadge` adds a small count badge in the top right corner.
 *
 * Only called in the browser (needs canvas), therefore not unit tested; the data that feeds it
 * (`geojson.ts`) is.
 */
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { pickOnColor } from '../../lib/color';
import { resolveSportIcon } from '../../components/sportIcons';

/** Marker size in CSS pixels and the bitmap scale factor. */
export const MARKER_SIZE = 44;
export const PIXEL_RATIO = 2;

export type MarkerColors = {
  /** Contour ring on the outside (text color token). */
  outline: string;
  /** Contour ring on the inside (surface token). */
  halo: string;
  accent: string;
  onAccent: string;
  /** Own position dot (info blue), distinct from the green clusters. */
  position: string;
};

/** Resolves design tokens (`light-dark()` colors) to concrete `rgb()` strings. */
export function readMarkerColors(): MarkerColors {
  const probe = document.createElement('span');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.display = 'none';
  document.documentElement.appendChild(probe);
  const read = (token: string, fallback: string) => {
    probe.style.color = `var(${token})`;
    return getComputedStyle(probe).color || fallback;
  };
  const colors = {
    outline: read('--color-fg', 'rgb(10, 18, 36)'),
    halo: read('--color-surface', 'rgb(255, 255, 255)'),
    accent: read('--color-accent', 'rgb(0, 117, 58)'),
    onAccent: read('--color-on-accent', 'rgb(255, 255, 255)'),
    position: read('--color-info', 'rgb(11, 88, 204)'),
  };
  probe.remove();
  return colors;
}

function iconSvg(iconKey: string, color: string): string {
  const { Icon } = resolveSportIcon(iconKey);
  const host = document.createElement('div');
  const root = createRoot(host);
  flushSync(() => root.render(createElement(Icon, { size: 22, color, strokeWidth: 2.4 })));
  const markup = host.innerHTML;
  root.unmount();
  return markup;
}

async function loadSvg(markup: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  await image.decode();
  return image;
}

function newCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = MARKER_SIZE * PIXEL_RATIO;
  canvas.height = MARKER_SIZE * PIXEL_RATIO;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  ctx.scale(PIXEL_RATIO, PIXEL_RATIO);
  return { canvas, ctx };
}

function shapePath(ctx: CanvasRenderingContext2D, event: boolean, inset: number): void {
  const size = MARKER_SIZE - inset * 2;
  ctx.beginPath();
  if (event) ctx.roundRect(inset, inset, size, size, Math.max(4, 11 - inset));
  else ctx.arc(MARKER_SIZE / 2, MARKER_SIZE / 2, size / 2, 0, Math.PI * 2);
}

export async function drawMarker(
  spec: { iconKey: string; color: string; type: 'FIXED' | 'EVENT' },
  colors: MarkerColors,
): Promise<ImageData> {
  const { canvas, ctx } = newCanvas();
  const isEvent = spec.type === 'EVENT';
  const layers: [number, string][] = [
    [2, colors.outline],
    [3.5, colors.halo],
    [6.5, spec.color],
  ];
  for (const [inset, fill] of layers) {
    shapePath(ctx, isEvent, inset);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  // Rendering the icon with React (flushSync) must not happen while React is rendering or
  // committing; callers may be inside an effect, so wait for a fresh task first.
  await new Promise((resolve) => setTimeout(resolve, 0));
  const icon = await loadSvg(iconSvg(spec.iconKey, pickOnColor(spec.color)));
  const iconSize = 20;
  ctx.drawImage(
    icon,
    (MARKER_SIZE - iconSize) / 2,
    (MARKER_SIZE - iconSize) / 2,
    iconSize,
    iconSize,
  );
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/** Count badge (top right), same canvas size as the marker so both layers share one anchor. */
export function drawBadge(count: number, colors: MarkerColors): ImageData {
  const { canvas, ctx } = newCanvas();
  const cx = MARKER_SIZE - 9;
  const cy = 9;
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fillStyle = colors.halo;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = colors.accent;
  ctx.fill();
  ctx.fillStyle = colors.onAccent;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(count >= 9 ? '9+' : String(count), cx, cy + 0.5);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}
