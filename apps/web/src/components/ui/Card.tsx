import type { ComponentPropsWithRef, ElementType } from 'react';

export type CardProps = ComponentPropsWithRef<'div'> & {
  /** Rendered element, e.g. `section` or `article`. */
  as?: ElementType;
  /** `raised` adds a stronger shadow (floating panels). */
  elevation?: 'flat' | 'card' | 'raised';
};

const ELEVATION = {
  flat: '',
  card: 'shadow-card',
  raised: 'shadow-raised',
} as const;

export function Card({
  as: Component = 'div',
  elevation = 'card',
  className = '',
  ...rest
}: CardProps) {
  return (
    <Component
      {...rest}
      className={`rounded-xl border border-border bg-surface p-5 ${ELEVATION[elevation]} ${className}`.trim()}
    />
  );
}
