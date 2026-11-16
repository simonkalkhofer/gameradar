import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';

/** Props that FormField hands to the control it wraps. */
export type FieldControlProps = {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  'aria-required'?: true;
};

export type FormFieldProps = {
  label: string;
  /** Helper text below the label. */
  hint?: string;
  /** Error message; marks the control invalid and is announced to screen readers. */
  error?: string;
  required?: boolean;
  className?: string;
  /** Render prop: spread the given props onto the control, e.g. `<Input {...props} />`. */
  children: (props: FieldControlProps) => ReactNode;
};

export function FormField({
  label,
  hint,
  error,
  required = false,
  className = '',
  children,
}: FormFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      <label htmlFor={id} className="text-sm font-semibold text-fg">
        {label}
        {required ? <span className="text-fg-muted"> (Pflichtfeld)</span> : null}
      </label>
      {hint ? (
        <p id={hintId} className="text-sm text-fg-muted">
          {hint}
        </p>
      ) : null}
      {children({
        id,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
        'aria-required': required ? true : undefined,
      })}
      {error ? (
        <p id={errorId} role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export type InputProps = ComponentPropsWithRef<'input'>;

export function Input({ className = '', type = 'text', ...rest }: InputProps) {
  return (
    <input
      {...rest}
      type={type}
      className={`min-h-12 w-full rounded-lg border-2 border-border-strong bg-surface-raised px-4 text-base text-fg placeholder:text-fg-muted aria-[invalid=true]:border-danger disabled:cursor-not-allowed disabled:opacity-60 ${className}`.trim()}
    />
  );
}
