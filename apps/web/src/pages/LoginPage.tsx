import { Link } from 'react-router';
import { KeyRound } from 'lucide-react';
import { PRIVACY_PATH } from '../app/paths';
import { buttonStyles } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';

export function LoginPage() {
  return (
    <div className="mx-auto max-w-3xl p-5 pt-8">
      <PageHeader title="Anmelden" />
      <EmptyState
        icon={KeyRound}
        title="Die Anmeldung folgt"
        description="Anmelden mit E-Mail oder Google-Konto ist noch nicht verfügbar. Du kannst die Karte als Gast ansehen."
        actions={
          <>
            <Link to="/" className={buttonStyles('secondary', 'md')}>
              Zur Karte
            </Link>
            <Link to={PRIVACY_PATH} className={buttonStyles('ghost', 'md')}>
              Datenschutzerklärung
            </Link>
          </>
        }
      />
    </div>
  );
}
