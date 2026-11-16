import { TriangleAlert } from 'lucide-react';
import { DRAFT_NOTICE_TEXT, SHOW_DRAFT_NOTICE } from './draftNoticeConfig';

/** Prominent "draft, not legally reviewed" box. Hidden when `SHOW_DRAFT_NOTICE` is false. */
export function DraftNotice() {
  if (!SHOW_DRAFT_NOTICE) return null;
  return (
    <div
      role="note"
      className="mt-6 flex gap-3 rounded-xl border-2 border-warning bg-warning-soft p-4 text-warning"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-6 shrink-0" />
      <p className="font-bold">{DRAFT_NOTICE_TEXT}</p>
    </div>
  );
}
