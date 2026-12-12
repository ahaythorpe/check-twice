// The verdict card shown on the web. Each verdict has a word and an icon,
// never colour alone. NICE never says "safe".
import type { CheckResult, Verdict } from "@/lib/brain";

export const VERDICT_STYLE: Record<Verdict, { word: string; icon: string; fill: string; ink: string; headline: string }> = {
  NAUGHTY: { word: "NAUGHTY", icon: "✕", fill: "bg-naughty text-white", ink: "text-naughty", headline: "Likely a scam" },
  NOT_SURE: { word: "NOT SURE", icon: "?", fill: "bg-unsure text-evergreen", ink: "text-unsure-ink", headline: "Something looks off" },
  NICE: { word: "NICE", icon: "✓", fill: "bg-nice-ink text-white", ink: "text-nice-ink", headline: "No red flags found" },
};

export function VerdictCard({ result }: { result: CheckResult }) {
  const s = VERDICT_STYLE[result.verdict];
  return (
    <article className="card flex flex-col gap-3 text-left" aria-live="polite">
      <div className="flex items-center gap-3">
        <span className={`grid size-12 place-items-center rounded-full text-xl font-bold ${s.fill}`} aria-hidden>
          {s.icon}
        </span>
        <div>
          <p className={`text-sm font-bold tracking-wide ${s.ink}`}>{s.word}</p>
          <h3 className="display text-xl font-semibold">{s.headline}</h3>
        </div>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-[15px]">
        {result.reasons.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <p className="rounded-xl bg-snow p-3 text-[15px]">
        <strong>What to do now: </strong>
        {result.next_step}
      </p>
      {result.verdict === "NICE" && <p className="text-sm text-muted">Still check in the official app if it asks for money or details.</p>}
    </article>
  );
}
