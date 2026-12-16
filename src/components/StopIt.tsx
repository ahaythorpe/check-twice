"use client";
// The "Stop it" checklist under a NAUGHTY or NOT SURE result. Tick each step
// off as you go. Everything opens in place: no pop-ups, no sign-in.
import { WithTel } from "./Tel";
import { PaidPath } from "./PaidPath";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { CheckResult } from "@/lib/brain";
import { isTicked, usePlanProgress } from "@/lib/plan-progress";
import { stopSteps, type StopStep } from "@/lib/stopit";

function CopyButton({ copy }: { copy: NonNullable<StopStep["copy"]> }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-1.5 flex flex-col items-start gap-1.5">
      <p className="rounded-lg bg-snow p-2 text-[13px] ring-1 ring-line">
        {copy.text}
      </p>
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

export function StopIt({
  result,
  id,
}: {
  result: Pick<CheckResult, "verdict" | "scam_type" | "brand" | "country">;
  id: string;
}) {
  const steps = stopSteps(result);
  const { done: ticked, set } = usePlanProgress(id); // the same list as the Plan Elf (v3.16.4)
  const done = new Set(steps.filter((s) => isTicked(ticked, s.key)).map((s) => s.key));
  const calm = useReducedMotion();
  if (!steps.length) return null;
  // Santa's action buttons: the four things you can do right now. They pop in
  // last, one after another, and each jumps to its step below.
  const ACTIONS = [
    { key: "block", label: "Block it", icon: "🚫" },
    { key: "report", label: "Report it", icon: "📣" },
    { key: "real", label: "Real number", icon: "📞" },
    { key: "warn", label: "Warn family", icon: "👪" },
  ].filter((a) => steps.some((s) => s.key === a.key));
  const jumpTo = (key: string) => {
    const row = document.getElementById(`stop-row-${key}`);
    row?.scrollIntoView({
      behavior: calm ? "auto" : "smooth",
      block: "center",
    });
    row?.querySelector("details")?.setAttribute("open", "");
    row?.classList.add("stop-flash");
    setTimeout(() => row?.classList.remove("stop-flash"), 1200);
  };
  return (
    <section
      aria-labelledby="stop-heading"
      className="animate-rise border-t border-line pt-3 [animation-delay:2.4s]"
    >
      <h4
        id="stop-heading"
        className="display mb-2 flex items-baseline justify-between text-lg font-semibold"
      >
        Stop it
        <span data-stop-count className="font-sans text-xs font-semibold text-muted">
          {done.size === steps.length ? "All done" : `${done.size} of ${steps.length} done`}
        </span>
      </h4>
      <div
        className="mb-3 grid grid-cols-2 gap-2"
        role="group"
        data-stop-actions
        aria-label="Santa's action buttons"
      >
        {ACTIONS.map((a, i) => (
          <motion.button
            key={a.key}
            type="button"
            onClick={() => jumpTo(a.key)}
            className="chip justify-center border-ink bg-white px-2 text-[13px] shadow-[2px_2px_0_var(--ink)]"
            initial={calm ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 14,
              delay: calm ? 0 : 2.7 + i * 0.12,
            }}
          >
            <span aria-hidden>{a.icon}</span> {a.label}
          </motion.button>
        ))}
      </div>
      <ol className="flex flex-col gap-2.5">
        {steps.map((s) => {
          const id = `stop-${s.key}`;
          return (
            <li
              key={s.key}
              id={`stop-row-${s.key}`}
              className="flex items-start gap-2.5 rounded-lg text-[15px] transition-colors duration-500"
            >
              <input
                id={id}
                type="checkbox"
                checked={done.has(s.key)}
                onChange={(e) => set(s.key, e.target.checked)}
                className="mt-0.5 size-5 shrink-0 accent-[var(--nice-ink)]"
              />
              <div className="min-w-0 flex-1">
                <label
                  htmlFor={id}
                  className={`font-semibold ${done.has(s.key) ? "text-muted line-through" : ""}`}
                >
                  {s.title}
                </label>
                {s.elf && (
                  <span className="ml-1.5 rounded-full bg-nice/15 px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-nice-ink">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/art/web/elf-detective.webp" alt="" width={14} height={14} className="mr-1 inline-block size-3.5 rounded-full bg-nice-ink object-cover object-top align-[-2px]" />
                    {s.elf}
                  </span>
                )}
                <p className="text-[13px] text-muted">
                  {s.when && <strong className="text-ink">{s.when} </strong>}
                  <WithTel text={s.detail} />
                </p>
                {s.banks && <PaidPath banks={s.banks} unconfirmed={s.unconfirmed} />}
                {s.how && (
                  <details className="mt-1 text-[13px]">
                    <summary className="cursor-pointer font-semibold underline underline-offset-2">
                      How to block
                    </summary>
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
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2"
                      >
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
