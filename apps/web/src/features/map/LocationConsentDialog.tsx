import type { RefObject } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';

export type LocationConsentDialogProps = {
  /** What the position is needed for, shown in the explanation. */
  purpose: 'locate' | 'radius';
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
};

/**
 * Explanation shown BEFORE the browser's own permission dialog (SRS 4.2: location only when
 * needed, with a reason). The browser dialog opens only after "Standort freigeben".
 */
export function LocationConsentDialog({
  purpose,
  busy,
  onConfirm,
  onCancel,
  returnFocusRef,
}: LocationConsentDialogProps) {
  return (
    <Dialog
      title="Standort verwenden?"
      onClose={onCancel}
      returnFocusRef={returnFocusRef}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Abbrechen
          </Button>
          <Button onClick={onConfirm} loading={busy} data-autofocus>
            Standort freigeben
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3 text-fg">
        <p>
          <strong>Wozu?</strong>{' '}
          {purpose === 'radius'
            ? 'Damit wir Orte in deiner Nähe finden und die Entfernung zu jedem Ort anzeigen können.'
            : 'Damit wir die Karte auf deinen Standort zentrieren und die Entfernung zu den Orten anzeigen können.'}
        </p>
        <p>
          Dein Standort wird nicht gespeichert. Er bleibt nur so lange im Browser, bis du die Seite
          schließt.
        </p>
        <p className="text-sm text-fg-muted">
          Nach dem Klick fragt dich dein Browser, ob er den Standort weitergeben darf.
        </p>
      </div>
    </Dialog>
  );
}
