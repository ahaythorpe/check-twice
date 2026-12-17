// The score at a glance: the same points as the bars under "How the Elf decided". on one line
// that is always open (a tester. 18 Dec). Points and not a percentage: the Elf adds up warning
// signs and does not measure a chance.
import type { Score } from "@/lib/brain";

const FULL = 10; // the meter is full from here. twice what NAUGHTY needs

export function ScoreMeter({ score }: { score: Score }) {
  const colour = score.total >= 5 ? "bg-naughty" : score.total >= 2 ? "bg-unsure" : "bg-nice";
  return (
    <div data-score-meter className="rounded-xl bg-white p-3 ring-1 ring-line">
      <p className="flex items-baseline justify-between gap-2 text-[15px] font-bold">
        Risk score
        <span className="display text-2xl">{score.total} points</span>
      </p>
      <div aria-hidden className="relative mt-1 h-3 overflow-hidden rounded-full bg-[#eadfc4]">
        <span className={`block h-full rounded-full ${colour}`} style={{ width: `${Math.min(1, score.total / FULL) * 100}%` }} />
        {/* where NOT SURE and NAUGHTY begin */}
        {[2, 5].map((at) => (
          <span key={at} className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${(at / FULL) * 100}%` }} />
        ))}
      </div>
      <p className="mt-1 text-[12px] text-muted">2 or more is NOT SURE. 5 or more is NAUGHTY. The bars are under How the Elf decided.</p>
    </div>
  );
}
