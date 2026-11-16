import type { ReactNode } from 'react';

/** Marks a gap that must be filled in before publication. Contains no real personal data. */
export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded bg-warning-soft px-1 font-semibold text-warning">[{children}]</mark>
  );
}
