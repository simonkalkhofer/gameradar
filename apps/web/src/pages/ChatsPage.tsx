import { MessagesSquare } from 'lucide-react';
import { RequireAuth } from '../app/auth/RequireAuth';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';

export function ChatsPage() {
  return (
    <RequireAuth title="Chats" reason="dich mit Mitspielenden abzustimmen.">
      <div className="mx-auto max-w-3xl p-5 pt-8">
        <PageHeader title="Chats" description="Stimme Zeit und Ort mit deinen Mitspielenden ab." />
        <EmptyState
          icon={MessagesSquare}
          title="Noch keine Chats"
          description="Ein Chat öffnet sich, sobald eine Einladung angenommen wird oder du an einem Event teilnimmst."
        />
      </div>
    </RequireAuth>
  );
}
