import { useRef } from 'react';
import { DURATION, EASE, gsap, useMotion } from '../../lib/motion';

export type AnimatedNumberProps = {
  /** Value shown before the count starts. */
  from: number;
  /** Final value; this is also what the unanimated text shows. */
  to: number;
  /** Text for a (possibly fractional) value; the default shows whole numbers. */
  format?: (value: number) => string;
  /** Seconds; keep <= 0.5. */
  duration?: number;
  className?: string;
};

const defaultFormat = (value: number) => String(Math.round(value));

/**
 * Small GSAP counter (React Bits "Counter"/"CountUp" need the `motion` package, which is not
 * allowed). The React child always holds the final value, so it is correct without animation.
 * With reduced motion nothing counts. Purely visual: wrap it in `aria-hidden` and announce
 * changes through a live region elsewhere.
 */
export function AnimatedNumber({
  from,
  to,
  format = defaultFormat,
  duration = DURATION.large,
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useMotion(
    ({ reduced }) => {
      // Write into React's own text node so React can keep updating it later.
      const node = ref.current?.firstChild;
      if (reduced || from === to || !node) return;
      const counter = { value: from };
      node.nodeValue = format(from);
      gsap.to(counter, {
        value: to,
        duration,
        ease: EASE.out,
        onUpdate: () => {
          node.nodeValue = format(counter.value);
        },
      });
      return () => {
        node.nodeValue = format(to);
      };
    },
    { scope: ref, dependencies: [from, to, duration] },
  );

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ''}`.trim()}>
      {format(to)}
    </span>
  );
}
