import { lazy, Suspense } from 'react';
import { useTokenColors } from '../../lib/useTokenColors';

// Own chunk: the text and buttons appear first, the decorative grid follows.
const ShapeGrid = lazy(() => import('../../components/reactbits/ShapeGrid/ShapeGrid'));

const TOKENS = ['--color-border', '--color-accent'] as const;

/**
 * Calm decorative background (React Bits ShapeGrid): a faint, slowly drifting grid that lights up
 * softly around the pointer. Colors come from the design tokens (resolved for the current theme).
 * With reduced motion the grid is static. It never receives focus or clicks and hides from
 * assistive technology; text sits on opaque surfaces, so contrast is not affected.
 */
export function OnboardingBackground() {
  const colors = useTokenColors(TOKENS);
  const lineColor = colors['--color-border'];
  const hoverColor = colors['--color-accent'];
  if (!lineColor || !hoverColor) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <Suspense fallback={null}>
        <ShapeGrid
          shape="square"
          cellSize={44}
          lineWidth={1}
          direction="diagonal"
          speed={0.12}
          lineColor={lineColor}
          hoverColor={hoverColor}
          fillOpacity={0.12}
          glow={0.2}
          clickCascade={false}
          intro={false}
          fade={0.6}
        />
      </Suspense>
    </div>
  );
}
