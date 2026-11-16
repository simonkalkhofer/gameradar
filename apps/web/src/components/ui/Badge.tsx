import type { ComponentPropsWithRef } from 'react';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

/** Text color and `-soft` fill come from token pairs whose contrast is tested. */
const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-surface-raised text-fg border-border',
  accent: 'bg-accent-soft text-accent border-transparent',
  success: 'bg-success-soft text-success border-transparent',
  warning: 'bg-warning-soft text-warning border-transparent',
  danger: 'bg-danger-soft text-danger border-transparent',
  info: 'bg-info-soft text-info border-transparent',
};

export type BadgeProps = ComponentPropsWithRef<'span'> & { tone?: BadgeTone };

export function Badge({ tone = 'neutral', className = '', ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold ${TONES[tone]} ${className}`.trim()}
    />
  );
}
