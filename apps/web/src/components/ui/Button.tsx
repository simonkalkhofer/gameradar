import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { LoaderCircle } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'inline-flex select-none items-center justify-center gap-2 rounded-lg font-semibold ' +
  'transition-colors duration-150 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 ' +
  'disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:brightness-110',
  secondary: 'border-2 border-border-strong bg-surface text-fg hover:bg-surface-raised',
  ghost: 'bg-transparent text-fg hover:bg-surface-raised',
  danger: 'bg-danger text-on-danger hover:brightness-110',
};

/** All sizes keep a touch target of at least 44 px (2.75rem). */
const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-4 text-sm',
  md: 'min-h-12 px-5 text-base',
  lg: 'min-h-14 px-6 text-lg',
};

/** Class names for anything that should look like a button (e.g. a router `<Link>`). */
export function buttonStyles(variant: ButtonVariant = 'primary', size: ButtonSize = 'md'): string {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]}`;
}

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a busy state and ignores clicks, but keeps keyboard focus on the button. */
  loading?: boolean;
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  type = 'button',
  className = '',
  children,
  onClick,
  disabled,
  ...rest
}: ButtonProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      className={`${buttonStyles(variant, size)} ${className}`.trim()}
    >
      {loading ? <LoaderCircle aria-hidden="true" className="size-5 shrink-0" /> : null}
      {children}
    </button>
  );
}
