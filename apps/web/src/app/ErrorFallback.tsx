import { TriangleAlert } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

/** Full-page German error message with a reload button. */
export function ErrorFallback({ onReload }: { onReload?: () => void }) {
  return (
    <div role="alert" className="flex min-h-dvh items-center justify-center bg-bg p-5">
      <EmptyState
        icon={TriangleAlert}
        headingLevel={1}
        title="Hier ist etwas schiefgelaufen"
        description="Die Seite konnte nicht angezeigt werden. Lade sie neu. Wenn das Problem bleibt, versuche es später noch einmal."
        actions={<Button onClick={onReload ?? (() => window.location.reload())}>Neu laden</Button>}
      />
    </div>
  );
}
