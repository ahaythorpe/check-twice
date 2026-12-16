// What counted most: every warning sign the Elf found with the points it added.
// biggest first (v3.12.0. a tester on 16 Dec). These are the real weights from
// src/lib/brain.ts. not a drawing of them.
import type { Score } from "@/lib/brain";

export function ScoreBars({ score }: { score: Score }) {
  const most = Math.max(1, ...score.signals.map((s) => s.points));
  return (
    <section data-score aria-labelledby="score-heading" className="mt-3 rounded-xl bg-white/70 px-3 py-2.5">
      <h4 id="score-heading" className="flex items-baseline justify-between gap-2 text-[14px] font-bold">
        What counted most
        <span data-score-total>{score.total} points</span>
      </h4>
      <ul className="mt-1.5 flex flex-col gap-1.5 text-[13px] leading-snug">
        {score.signals.map((s) => (
          <li key={s.label}>
            <span className="flex items-baseline justify-between gap-2">
              <span className="min-w-0 break-words">
                {s.label.charAt(0).toUpperCase() + s.label.slice(1)}
              </span>
              <span className="shrink-0 font-bold">{s.points ? `+${s.points}` : "clue"}</span>
            </span>
            <span aria-hidden className="mt-0.5 block h-1.5 overflow-hidden rounded-full bg-[#eadfc4]">
              <span className="block h-full rounded-full bg-ink" style={{ width: `${(s.points / most) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-[12px] text-muted">5 points or more is NAUGHTY. 2 to 4 is NOT SURE.</p>
    </section>
  );
}
