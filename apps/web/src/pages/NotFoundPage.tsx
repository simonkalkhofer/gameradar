import { Link } from 'react-router';
import { SearchX } from 'lucide-react';
import { buttonStyles } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl p-5 pt-8">
      <title>Seite nicht gefunden – GameRadar</title>
      <EmptyState
        icon={SearchX}
        headingLevel={1}
        title="Seite nicht gefunden"
        description="Diese Adresse gibt es bei GameRadar nicht. Vielleicht hat sie sich geändert."
        actions={
          <Link to="/" className={buttonStyles('primary', 'md')}>
            Zur Karte
          </Link>
        }
      />
    </div>
  );
}
