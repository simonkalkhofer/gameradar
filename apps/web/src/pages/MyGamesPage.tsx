import { CalendarDays } from 'lucide-react';
import { RequireAuth } from '../app/auth/RequireAuth';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';

export function MyGamesPage() {
  return (
    <RequireAuth
      title="Meine Spiele"
      reason="deine Spielzeiten, Einladungen und vereinbarten Spiele zu sehen."
    >
      <div className="mx-auto max-w-3xl p-5 pt-8">
        <PageHeader
          title="Meine Spiele"
          description="Deine Spielzeiten, Einladungen und Ergebnisse an einem Ort."
        />
        <EmptyState
          icon={CalendarDays}
          title="Noch keine Spiele"
          description="Sobald du eine Spielzeit ankündigst oder eine Einladung annimmst, erscheint sie hier."
        />
      </div>
    </RequireAuth>
  );
}
