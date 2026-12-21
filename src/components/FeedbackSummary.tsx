// All the internal feedback at a glance.
import { KIND_NAMES, THEMES, TOTAL_NOTES } from "@/lib/themes";

export function FeedbackSummary() {
  return (
    <section data-summary aria-labelledby="summary-heading" className="card flex flex-col gap-3 text-left">
      <h2 id="summary-heading" className="display text-2xl font-semibold">
        {TOTAL_NOTES} notes at a glance
      </h2>
      <ul className="flex flex-col gap-2">
        {THEMES.map((t) => (
          <li key={t.title} className="rounded-xl bg-white p-3 leading-snug ring-1 ring-line">
            <p className="flex items-baseline justify-between gap-2 text-[16px] font-bold">
              {t.title}
              <span className="shrink-0 rounded-full bg-nice/15 px-2 py-0.5 text-[13px] text-nice-ink">✓ {t.notes.length} done</span>
            </p>
            <p className="text-[14px]">{t.line}</p>
            <p className="mt-1 text-[12px] text-muted">{t.notes.map((n) => n.replace(/ (v[\d.]+)$/, " in $1")).join(" · ")}</p>
          </li>
        ))}
      </ul>
      <p className="text-[14px]">
        <strong>Kind words:</strong> {KIND_NAMES.join(" and ")}. <strong>Still open:</strong> a blank preview inside Merry Shipmas (@wenfeng and @liu-5) that I could not reproduce.
      </p>
    </section>
  );
}
