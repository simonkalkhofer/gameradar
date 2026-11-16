import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { LogIn } from 'lucide-react';
import { buttonStyles } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageHeader } from '../../components/ui/PageHeader';
import { useAuth } from './AuthProvider';

export type RequireAuthProps = {
  /** Page title (also the `h1`) shown to guests. */
  title: string;
  /** Sentence completing "Melde dich an, um ...". */
  reason: string;
  /** Extra links for guests (e.g. settings). */
  guestExtras?: ReactNode;
  children: ReactNode;
};

/** Shows the page to signed-in users; guests get a friendly prompt with a link to `/anmelden`. */
export function RequireAuth({ title, reason, guestExtras, children }: RequireAuthProps) {
  const { status } = useAuth();
  if (status === 'authenticated') return <>{children}</>;

  return (
    <div className="mx-auto max-w-3xl p-5 pt-8">
      <PageHeader title={title} />
      <EmptyState
        icon={LogIn}
        title="Melde dich an"
        description={`Melde dich an, um ${reason}`}
        actions={
          <>
            <Link to="/anmelden" className={buttonStyles('primary', 'md')}>
              Anmelden
            </Link>
            <Link to="/registrieren" className={buttonStyles('secondary', 'md')}>
              Konto erstellen
            </Link>
            {guestExtras}
          </>
        }
      />
    </div>
  );
}
