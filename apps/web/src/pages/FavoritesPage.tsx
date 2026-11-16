import { Heart } from 'lucide-react';
import { RequireAuth } from '../app/auth/RequireAuth';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';

export function FavoritesPage() {
  return (
    <RequireAuth title="Lieblingsplätze" reason="deine Lieblingsplätze zu speichern.">
      <div className="mx-auto max-w-3xl p-5 pt-8">
        <PageHeader
          title="Lieblingsplätze"
          description="Orte, die du oft besuchst, auf einen Blick."
        />
        <EmptyState
          icon={Heart}
          title="Noch keine Lieblingsplätze"
          description="Markiere einen Ort auf der Karte mit dem Herz, dann findest du ihn hier wieder."
        />
      </div>
    </RequireAuth>
  );
}
