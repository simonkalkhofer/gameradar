import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description?: ReactNode;
  /** Buttons/links shown below the text. */
  actions?: ReactNode;
  /** Heading level of the title; pages usually own the `h1`, so the default is `h2`. */
  headingLevel?: 1 | 2 | 3;
  className?: string;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  actions,
  headingLevel = 2,
  className = '',
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3';
  return (
    <div
      className={`mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-10 text-center ${className}`.trim()}
    >
      {Icon ? (
        <span className="flex size-16 items-center justify-center rounded-full bg-accent-soft text-accent">
          <Icon aria-hidden="true" className="size-8" />
        </span>
      ) : null}
      <Heading className="text-xl font-extrabold tracking-tight">{title}</Heading>
      {description ? <p className="text-fg-muted">{description}</p> : null}
      {actions ? <div className="mt-2 flex flex-wrap justify-center gap-3">{actions}</div> : null}
    </div>
  );
}
