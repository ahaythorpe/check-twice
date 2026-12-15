"use client";
// The Plan Elf (v3.6 Elf Agent). Tap "Ask the Elf for a plan": the 3D Elf
// thinks while it visibly runs three tool steps. then stamps and hands you a
// short numbered plan. Reduced motion: the steps and plan show at once.
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { CheckResult } from "@/lib/brain";
import { planAgent } from "@/lib/plan-agent";
import { Elf3D, type ElfMood } from "./Elf3D";

const STEP_MS = 650;

export function ElfPlan({ result }: { result: Pick<CheckResult, "verdict" | "scam_type" | "brand" | "country"> }) {
  const calm = useReducedMotion();
  const [paid, setPaid] = useState(false);
  const [ran, setRan] = useState(-1); // -1: not asked yet. 0..3: tool steps done
  const plan = planAgent(result, { paid });
  const toolCount = plan?.tools.length ?? 0;

  useEffect(() => {
    if (ran < 0 || ran >= toolCount) return;
    const t = setTimeout(() => setRan((n) => n + 1), calm ? 0 : STEP_MS);
    return () => clearTimeout(t);
  }, [ran, toolCount, calm]);

  if (!plan) return null;
  const done = ran >= plan.tools.length;
  const mood: ElfMood = ran < 0 ? "idle" : done ? "stamp" : "thinking";

  return (
    <section data-elf-plan aria-labelledby="plan-heading" className="rounded-xl bg-white/60 p-3 ring-1 ring-[#d9c08a]">
      <div className="flex items-center gap-3">
        <Elf3D size={84} mood={mood} />
        <div className="min-w-0 flex-1">
          <h4 id="plan-heading" className="display text-lg leading-tight font-semibold">
            The Plan Elf
          </h4>
          {ran < 0 ? (
            <div className="mt-1.5 flex flex-col items-start gap-1.5">
              <button type="button" data-ask-plan className="chip min-h-10 border-ink bg-gold/30 text-[14px] font-bold" onClick={() => setRan(0)}>
                Ask the Elf for a plan
              </button>
              <label className="flex items-center gap-1.5 text-[13px] font-semibold">
                <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} className="size-4" />
                I already paid or shared details
              </label>
            </div>
          ) : (
            <p className="text-[13px] font-semibold text-muted" aria-live="polite">
              {done ? plan.intro : "The Elf is working on it."}
            </p>
          )}
        </div>
      </div>

      {ran >= 0 && (
        <ol data-plan-tools className="mt-2 flex flex-col gap-1 text-[13px]">
          {plan.tools.map((t, i) => (
            <li key={t.id} className={`flex gap-2 ${i > ran ? "opacity-40" : ""}`}>
              <span aria-hidden className="w-4 shrink-0 text-center">{i < ran ? "✓" : i === ran ? "…" : "○"}</span>
              <span>
                <strong>{t.label}</strong>
                {i < ran && <span className="text-muted">: {t.found}</span>}
              </span>
            </li>
          ))}
        </ol>
      )}

      {done && (
        <ol data-plan className="animate-rise mt-2.5 flex list-none flex-col gap-2 border-t border-line pt-2.5">
          {plan.plan.map((p, i) => (
            <li key={p.key} className="flex gap-2.5">
              <span className="display flex size-6 shrink-0 items-center justify-center rounded-full bg-[#b3202a] text-[13px] font-bold text-white">{i + 1}</span>
              <span className="text-[14px] leading-snug">
                <strong>{/[.?!]$/.test(p.title) ? p.title : `${p.title}.`}</strong> {p.line}
                {p.href && (
                  <>
                    {" "}
                    <a href={p.href} target="_blank" rel="noopener noreferrer" className="font-bold underline">
                      {p.linkLabel}
                    </a>
                  </>
                )}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
