import { PageHeader } from '../components/ui/PageHeader';
import { PageToc } from '../components/PageToc';
import { useHashTarget } from '../lib/useHashTarget';
import { PROSE_CLASS } from '../features/help/prose';
import { DraftNotice } from '../features/legal/DraftNotice';
import { DRAFT_DATE_LABEL } from '../features/legal/draftNoticeConfig';
import { LEGAL_SECTIONS } from '../features/legal/content';
import { Placeholder } from '../features/legal/placeholders';

/** Privacy policy (DRAFT, SRS 5.7). Open to guests. Texts live in `features/legal/content.tsx`. */
export function PrivacyPage() {
  useHashTarget();

  return (
    <div className="mx-auto max-w-3xl p-5 pt-8">
      <PageHeader
        title="Datenschutzerklärung"
        description="Welche Daten GameRadar verarbeitet und welche Rechte du hast."
      />
      <DraftNotice />
      <p className="mt-4 text-sm text-fg-muted">
        Entwurfsstand: {DRAFT_DATE_LABEL}. Gültig ab:{' '}
        <Placeholder>Datum der Veröffentlichung</Placeholder>
      </p>
      <PageToc entries={LEGAL_SECTIONS} label="Abschnitte" />
      {LEGAL_SECTIONS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-heading`}
          className="mt-10 scroll-mt-4"
        >
          <h2
            id={`${section.id}-heading`}
            tabIndex={-1}
            className="text-2xl font-extrabold tracking-tight"
          >
            {section.title}
          </h2>
          <div className={`mt-3 ${PROSE_CLASS}`}>{section.body}</div>
        </section>
      ))}
    </div>
  );
}
