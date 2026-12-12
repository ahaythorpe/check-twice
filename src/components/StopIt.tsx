"use client";
// The "Stop it" checklist under a NAUGHTY or NOT SURE result. Tick each step
// off as you go. Everything opens in place: no pop-ups, no sign-in.
import { useState } from "react";
import type { CheckResult } from "@/lib/brain";
import { stopSteps, type StopStep } from "@/lib/stopit";

function CopyButton({ copy }: { copy: NonNullable<StopStep["copy"]> }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-1.5 flex flex-col items-start gap-1.5">
      <p className="rounded-lg bg-snow p-2 text-[13px] ring-1 ring-line">{copy.text}</p>
      <button
        type="button"
        className="chip min-h-9 border-ink bg-white text-[13px]"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(copy.text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            // Clipboard blocked: the text is shown above to copy by hand.
          }
        }}
      >
        {copied ? "✓ Copied" : copy.label}
      </button>
    </div>
  );
}

export function StopIt({ result }: { result: Pick<CheckResult, "verdict" | "scam_type" | "brand"> }) {
  const steps = stopSteps(result);
  const [done, setDone] = useState<Set<string>>(new Set());
  if (!steps.length) return null;
  return (
    <section aria-labelledby="stop-heading" className="animate-rise border-t border-line pt-3 [animation-delay:1.2s]">
      <h4 id="stop-heading" className="display mb-2 flex items-baseline justify-between text-lg font-semibold">
        Stop it
        <span className="font-sans text-xs font-semibold text-muted">
          {done.size} of {steps.length} done
        </span>
      </h4>
      <ol className="flex flex-col gap-2.5">
        {steps.map((s) => {
          const id = `stop-${s.key}`;
          return (
            <li key={s.key} className="flex items-start gap-2.5 text-[15px]">
              <input
                id={id}
                type="checkbox"
                checked={done.has(s.key)}
                onChange={(e) => {
                  const next = new Set(done);
                  if (e.target.checked) next.add(s.key);
                  else next.delete(s.key);
                  setDone(next);
                }}
                className="mt-0.5 size-5 shrink-0 accent-[var(--nice-ink)]"
              />
              <div className="min-w-0 flex-1">
                <label htmlFor={id} className={`font-semibold ${done.has(s.key) ? "text-muted line-through" : ""}`}>
                  {s.title}
                </label>
                {s.elf && <span className="ml-1.5 rounded-full bg-nice/15 px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-nice-ink">🧝 {s.elf}</span>}
                <p className="text-[13px] text-muted">{s.detail}</p>
                {s.how && (
                  <details className="mt-1 text-[13px]">
                    <summary className="cursor-pointer font-semibold underline underline-offset-2">How to block</summary>
                    <p className="mt-1">
                      <strong>iPhone:</strong> {s.how.iphone}
                    </p>
                    <p className="mt-1">
                      <strong>Android:</strong> {s.how.android}
                    </p>
                  </details>
                )}
                {s.links && (
                  <p className="mt-1 flex flex-wrap gap-x-3 text-[13px] font-semibold">
                    {s.links.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                        {l.label} ↗
                      </a>
                    ))}
                  </p>
                )}
                {s.copy && <CopyButton copy={s.copy} />}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
