import type { ComponentPropsWithRef } from 'react';

/** Static placeholder block (no animation). Decorative: hidden from assistive technology. */
export function Skeleton({ className = '', ...rest }: ComponentPropsWithRef<'div'>) {
  return (
    <div
      {...rest}
      aria-hidden="true"
      className={`rounded-md bg-surface-raised ${className}`.trim()}
    />
  );
}

/** Route-level loading placeholder with a polite status message for screen readers. */
export function PageSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4 p-5">
      <span className="sr-only">Seite wird geladen …</span>
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-5/6" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
