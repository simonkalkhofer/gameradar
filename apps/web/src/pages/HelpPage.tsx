import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { PageToc } from '../components/PageToc';
import { useHashTarget } from '../lib/useHashTarget';
import { FAQ_SECTIONS } from '../features/help/content';
import { PROSE_CLASS } from '../features/help/prose';

/** Help and FAQ (SRS 4.2.8, 5.7). Open to guests. Questions are native `<details>` elements. */
export function HelpPage() {
  useHashTarget();

  return (
    <div className="mx-auto max-w-3xl p-5 pt-8">
      <PageHeader
        title="Hilfe & FAQ"
        description="Antworten auf die häufigsten Fragen zu GameRadar."
      />
      <PageToc entries={FAQ_SECTIONS} label="Abschnitte" />
      {FAQ_SECTIONS.map((section) => (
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
          {section.intro ? (
            <div className={`mt-2 text-fg-muted ${PROSE_CLASS}`}>{section.intro}</div>
          ) : null}
          <div className="mt-4 flex flex-col gap-3">
            {section.items.map((item) => (
              <Card
                as="details"
                key={item.id}
                id={item.id}
                className="group scroll-mt-4 p-0 open:border-border-strong"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-5 py-3 font-bold [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-xl text-fg-muted group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className={`border-t border-border px-5 py-4 ${PROSE_CLASS}`}>
                  {item.answer}
                </div>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
