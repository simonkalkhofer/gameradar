import { Link } from 'react-router';
import { Card } from './ui/Card';

export type TocEntry = { id: string; title: string };

/** "Sprungmarken": table of contents with anchor links to the sections of a long page. */
export function PageToc({
  entries,
  label = 'Inhalt',
}: {
  entries: readonly TocEntry[];
  label?: string;
}) {
  return (
    <Card as="nav" aria-label={label} className="mt-6">
      <p className="text-sm font-bold text-fg-muted">{label}</p>
      <ol className="mt-2 flex flex-col">
        {entries.map((entry) => (
          <li key={entry.id}>
            <Link
              to={{ hash: `#${entry.id}` }}
              className="flex min-h-11 items-center font-semibold text-accent underline"
            >
              {entry.title}
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}
