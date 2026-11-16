import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { ButtonVariant } from './Button';

export type IconButtonProps = Omit<ComponentPropsWithRef<'button'>, 'aria-label' | 'children'> & {
  /** Required accessible name, since the button has no visible text. */
  'aria-label': string;
  /** The icon element, e.g. `<Sun aria-hidden="true" className="size-6" />`. */
  children: ReactNode;
  variant?: ButtonVariant;
};

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:brightness-110',
  secondary: 'border-2 border-border-strong bg-surface text-fg hover:bg-surface-raised',
  ghost: 'bg-transparent text-fg hover:bg-surface-raised',
  danger: 'bg-danger text-on-danger hover:brightness-110',
};

/** Square 44 x 44 px (minimum) icon-only button. */
export function IconButton({
  variant = 'ghost',
  type = 'button',
  className = '',
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`.trim()}
    >
      {children}
    </button>
  );
}
