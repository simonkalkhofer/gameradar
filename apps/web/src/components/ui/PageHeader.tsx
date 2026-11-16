import type { ReactNode } from 'react';

export type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  /** Optional controls on the right (e.g. an IconButton). */
  actions?: ReactNode;
  className?: string;
};

/** Page title block. Renders the page's single `h1` and sets the document title. */
export function PageHeader({ title, description, actions, className = '' }: PageHeaderProps) {
  return (
    <header className={`flex items-start justify-between gap-4 ${className}`.trim()}>
      <title>{`${title} – GameRadar`}</title>
      <div className="min-w-0">
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        {description ? <p className="mt-1 text-fg-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
