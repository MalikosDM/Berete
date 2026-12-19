/*
 * The history of a commission (data-project-section="history", 19/12/2026, direction B): every decision of the commission in one
 * human sentence with its date, newest first: a version published, a change asked, the design approved, a quotation sent or
 * accepted, a payment received, the order accepted, the making authorised, a step reached, a moment of the atelier. They left the
 * conversation, which keeps only what was written by him and by the house.
 */
import { useMemo } from "react";
import { useI18n } from "@/i18n";
import { day, type Project, type ThreadEvent } from "@/lib/atelier";
import { useEventText } from "./Messages";

export function HistorySection({ p }: { p: Project }) {
  const { t, intl } = useI18n();
  const c = t.privateAtelier.commission;
  const text = useEventText();
  const events = useMemo(
    () =>
      p.thread
        .filter((m): m is ThreadEvent => m.type === "event")
        .map((e) => ({ e, text: text(e) }))
        .filter((x): x is { e: ThreadEvent; text: string } => Boolean(x.text))
        .reverse(),
    [p.thread, text],
  );
  if (events.length === 0) return null;
  return (
    <section id="history" data-project-section="history" className="scroll-mt-24" aria-labelledby="history-title">
      <h2 id="history-title" className="sp-h2">
        {c.sections.history}
      </h2>
      <ol className="history-list mt-5" data-history>
        {events.map(({ e, text }) => (
          <li key={e.id} className="history-row" data-history-event={e.kind}>
            <span className="history-dot" aria-hidden="true" />
            <p className="min-w-0 text-base leading-snug text-white">{text}</p>
            <time dateTime={e.at} className="shrink-0 text-base text-mist">
              {day(e.at, intl, "short")}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}
