import { Link } from 'react-router';
import { Settings, UserRound } from 'lucide-react';
import { PRIVACY_PATH } from '../app/paths';
import { RequireAuth } from '../app/auth/RequireAuth';
import { buttonStyles } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';

function SettingsLink() {
  return (
    <Link to="/einstellungen" className={buttonStyles('ghost', 'md')}>
      <Settings aria-hidden="true" className="size-5" />
      Einstellungen
    </Link>
  );
}

function PrivacyLink() {
  return (
    <Link to={PRIVACY_PATH} className={buttonStyles('ghost', 'md')}>
      Datenschutzerklärung
    </Link>
  );
}

export function ProfilePage() {
  return (
    <RequireAuth
      title="Profil"
      reason="dein Profil, deine Level und deine Spielhistorie zu sehen."
      guestExtras={
        <>
          <SettingsLink />
          <PrivacyLink />
        </>
      }
    >
      <div className="mx-auto max-w-3xl p-5 pt-8">
        <PageHeader
          title="Profil"
          description="Dein Level je Sportart und deine Spielhistorie."
          actions={<SettingsLink />}
        />
        <EmptyState
          icon={UserRound}
          title="Dein Profil folgt"
          description="Hier pflegst du bald Nickname, Foto, Bezirk und bevorzugte Sportarten."
        />
      </div>
    </RequireAuth>
  );
}
