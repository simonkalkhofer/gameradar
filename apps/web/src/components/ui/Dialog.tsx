import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { DISTANCE, DURATION, EASE, gsap, useMotion } from '../../lib/motion';
import { IconButton } from './IconButton';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export type DialogProps = {
  /** Visible title; also the accessible name of the dialog. */
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Optional footer with the main actions. */
  footer?: ReactNode;
  /** Where focus goes after closing. Default: the element that was focused when the dialog opened. */
  returnFocusRef?: RefObject<HTMLElement | null>;
};

/**
 * Modal dialog (render it only while it is open). Bottom sheet on phones, centered from `sm`.
 * Keyboard: focus moves into the dialog, Tab stays inside, Esc and the close button close it and
 * focus returns to the opener. The entrance uses `useMotion` (transform/opacity only).
 */
export function Dialog({ title, onClose, children, footer, returnFocusRef }: DialogProps) {
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Focus handling: remember the opener, move focus in, hand it back on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const firstField = panel?.querySelector<HTMLElement>('[data-autofocus]');
    (firstField ?? panel)?.focus({ preventScroll: true });
    return () => {
      const target = returnFocusRef?.current ?? opener;
      if (target && target.isConnected) target.focus({ preventScroll: true });
    };
  }, [returnFocusRef]);

  useMotion(
    ({ reduced }) => {
      if (!backdropRef.current || !panelRef.current) return;
      gsap.from(backdropRef.current, { opacity: 0, duration: DURATION.fade, ease: EASE.out });
      gsap.from(
        panelRef.current,
        reduced
          ? { opacity: 0, duration: DURATION.fade, ease: EASE.out }
          : { opacity: 0, y: DISTANCE.step, duration: DURATION.base, ease: EASE.out },
      );
    },
    { scope: rootRef },
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      // Marks the event as handled so other Esc listeners (e.g. the preview card) ignore it.
      event.preventDefault();
      onCloseRef.current();
      return;
    }
    if (event.key !== 'Tab' || !panelRef.current) return;
    const focusable = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (element) => element.getAttribute('aria-hidden') !== 'true',
    );
    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panelRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div
      ref={rootRef}
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
    >
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => onCloseRef.current()}
        className="absolute inset-0 bg-fg/50"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-xl border border-border bg-surface pb-[var(--safe-bottom)] shadow-raised sm:max-w-lg sm:rounded-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
          <h2 id={titleId} className="text-xl font-extrabold tracking-tight">
            {title}
          </h2>
          <IconButton aria-label="Schließen" onClick={() => onCloseRef.current()}>
            <X aria-hidden="true" className="size-6" />
          </IconButton>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer ? (
          <div className="flex flex-wrap justify-end gap-3 border-t border-border px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
