import { Link } from 'react-router';
import { UserPlus } from 'lucide-react';
import { buttonStyles } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';

export function RegisterPage() {
  return (
    <div className="mx-auto max-w-3xl p-5 pt-8">
      <PageHeader title="Konto erstellen" />
      <EmptyState
        icon={UserPlus}
        title="Die Registrierung folgt"
        description="Ein Konto zu erstellen ist noch nicht möglich. Du kannst die Karte als Gast ansehen."
        actions={
          <Link to="/" className={buttonStyles('secondary', 'md')}>
            Zur Karte
          </Link>
        }
      />
    </div>
  );
}
