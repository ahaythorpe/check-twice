// The score at a glance, folded (Bella. 18 Dec): the points total shows on one line and a tap opens how
// the points add up. Each sign with its points, the total, and where NICE, NOT SURE and NAUGHTY begin.
// Points and not a percentage: the Elf adds up warning signs and does not measure a chance. The same
// points as the bars under "How the Elf decided".
import type { Score } from "@/lib/brain";

const FULL = 10; // the meter is full from here. twice what NAUGHTY needs
const BANDS = [
  { name: "NICE", range: "0 to 1", from: 0, to: 1, tone: "bg-nice" },
  { name: "NOT SURE", range: "2 to 4", from: 2, to: 4, tone: "bg-unsure" },
  { name: "NAUGHTY", range: "5 or more", from: 5, to: Infinity, tone: "bg-naughty" },
] as const;

export function ScoreMeter({ score }: { score: Score }) {
  const colour = score.total >= 5 ? "bg-naughty" : score.total >= 2 ? "bg-unsure" : "bg-nice";
  const signals = [...score.signals].sort((a, b) => b.points - a.points);
  return (
    <details data-score-meter className="group rounded-xl bg-white ring-1 ring-line">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 p-3">
        <span className="min-w-0 text-[15px] font-bold">
          Risk score
          <span className="block text-[12px] font-semibold text-muted">Tap to see how the points add up</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="display text-2xl">{score.total} points</span>
          <span aria-hidden className="text-[13px] font-bold text-muted group-open:rotate-180">
            ▼
          </span>
        </span>
      </summary>
      <div className="flex flex-col gap-3 border-t border-line p-3">
        <div aria-hidden className="relative h-3 overflow-hidden rounded-full bg-[#eadfc4]">
          <span className={`block h-full rounded-full ${colour}`} style={{ width: `${Math.min(1, score.total / FULL) * 100}%` }} />
          {/* where NOT SURE and NAUGHTY begin */}
          {[2, 5].map((at) => (
            <span key={at} className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${(at / FULL) * 100}%` }} />
          ))}
        </div>
        <div data-points-add-up>
          <p className="text-[12px] font-bold tracking-wider text-muted uppercase">How the points add up</p>
          <ul className="mt-1 flex flex-col gap-1 text-[14px] leading-snug">
            {signals.map((s) => (
              <li key={s.label} className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 break-words">{s.label.charAt(0).toUpperCase() + s.label.slice(1)}</span>
                <span className="shrink-0 font-bold">{s.points ? `+${s.points}` : "clue"}</span>
              </li>
            ))}
            <li className="mt-1 flex items-baseline justify-between gap-3 border-t border-line pt-1 font-bold">
              <span>Total</span>
              <span>{score.total} points</span>
            </li>
          </ul>
        </div>
        <div data-points-bands>
          <p className="text-[12px] font-bold tracking-wider text-muted uppercase">What the total means</p>
          <ul className="mt-1 flex flex-col gap-1 text-[14px]">
            {BANDS.map((b) => {
              const here = score.total >= b.from && score.total <= b.to;
              return (
                <li key={b.name} aria-current={here ? "true" : undefined} className={`flex items-center justify-between gap-3 rounded-lg px-2 py-1 ${here ? "bg-[#f3ecd8] font-bold ring-2 ring-ink" : ""}`}>
                  <span className="flex items-center gap-2">
                    <span aria-hidden className={`size-3 rounded-full ${b.tone}`} />
                    {b.name}
                  </span>
                  <span>{b.range}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="text-[12px] text-muted">The bars for each sign are also under How the Elf decided.</p>
      </div>
    </details>
  );
}
