"use client";
// The Plan Elf (v3.6.3 Elf Guide). Tap "Walk me through it": the Elf asks two
// yes or no questions. runs its three checks. then walks you through one step
// at a time. Tap Done and it ticks off. After the last step the Elf throws a
// net over your region's villain. Reduced motion: no timers and a still catch.
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { CheckResult } from "@/lib/brain";
import { planAgent } from "@/lib/plan-agent";
import { GUIDE_PURPOSE, GUIDE_QUESTIONS, guideSteps, regionVillain, type GuideAnswers } from "@/lib/elf-guide";
import { Elf3D, type ElfMood } from "./Elf3D";

const STEP_MS = 550;
type Phase = "start" | "ask" | "check" | "steps" | "caught";

export function ElfPlan({ result }: { result: Pick<CheckResult, "verdict" | "scam_type" | "brand" | "country"> }) {
  const calm = !!useReducedMotion();
  const [phase, setPhase] = useState<Phase>("start");
  const [q, setQ] = useState(0);
  const [answers, setAnswers] = useState<GuideAnswers>({});
  const [ran, setRan] = useState(0);
  const [at, setAt] = useState(0);
  const plan = planAgent(result, { paid: answers.paid });
  const steps = guideSteps(result, answers);
  const villain = regionVillain(result.country ?? "AU");
  const toolCount = plan?.tools.length ?? 0;

  useEffect(() => {
    if (phase !== "check") return;
    const t = setTimeout(() => (ran >= toolCount ? setPhase("steps") : setRan((n) => n + 1)), calm ? 0 : STEP_MS);
    return () => clearTimeout(t);
  }, [phase, ran, toolCount, calm]);

  if (!plan || !steps.length) return null;

  const answer = (yes: boolean) => {
    const id = GUIDE_QUESTIONS[q].id;
    setAnswers((a) => ({ ...a, [id]: yes }));
    if (q + 1 < GUIDE_QUESTIONS.length) setQ(q + 1);
    else setPhase("check");
  };
  const done = () => (at + 1 < steps.length ? setAt(at + 1) : setPhase("caught"));
  const restart = () => {
    setPhase("start");
    setQ(0);
    setAnswers({});
    setRan(0);
    setAt(0);
  };

  const finished = phase === "caught";
  const doneCount = finished ? steps.length : at;
  const mood: ElfMood = finished ? "stamp" : phase === "check" ? "thinking" : "idle";
  const say =
    phase === "start" ? GUIDE_PURPOSE
    : phase === "ask" ? GUIDE_QUESTIONS[q].why
    : phase === "check" ? "The Elf is checking."
    : phase === "steps" ? `Step ${at + 1} of ${steps.length}. Tap Done when you have done it.`
    : "All done. This scam is stopped.";

  return (
    <section data-elf-plan aria-labelledby="plan-heading" className="rounded-xl bg-white/60 p-3 ring-1 ring-[#d9c08a]">
      <div className="flex items-center gap-3">
        <Elf3D size={84} mood={mood} />
        <div className="min-w-0 flex-1">
          <h4 id="plan-heading" className="display text-lg leading-tight font-semibold">
            The Plan Elf
          </h4>
          <p data-guide-say className="mt-0.5 text-[13px] font-semibold text-muted" aria-live="polite">
            {say}
          </p>
          {phase === "start" && (
            <button type="button" data-ask-plan className="chip mt-1.5 min-h-11 border-ink bg-gold/30 text-[14px] font-bold" onClick={() => setPhase("ask")}>
              Walk me through it
            </button>
          )}
        </div>
      </div>

      {phase === "ask" && (
        <div data-guide-question className="animate-rise mt-2.5 rounded-lg bg-[#fff8e6] p-3 ring-1 ring-[#e6cf9a]">
          <p className="text-[15px] leading-snug font-bold">{GUIDE_QUESTIONS[q].ask}</p>
          <div className="mt-2 flex gap-2">
            <button type="button" data-answer="yes" className="chip min-h-11 flex-1 justify-center border-ink bg-[#b3202a] text-[14px] font-bold text-white" onClick={() => answer(true)}>
              Yes
            </button>
            <button type="button" data-answer="no" className="chip min-h-11 flex-1 justify-center border-ink bg-white text-[14px] font-bold" onClick={() => answer(false)}>
              No
            </button>
          </div>
        </div>
      )}

      {phase === "check" && (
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

      {(phase === "steps" || finished) && (
        <>
          <div
            className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#eadfc4]"
            role="progressbar"
            aria-label="Steps done"
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-valuenow={doneCount}
          >
            <div className="h-full rounded-full bg-[#1f6b3a] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
          </div>
          <ol data-plan className="mt-2 flex list-none flex-col gap-1.5">
            {steps.map((s, i) => {
              const ticked = finished || i < at;
              const current = !finished && i === at;
              if (!ticked && !current) return null;
              if (ticked)
                return (
                  <li key={s.key} data-step={s.key} className="flex gap-2 text-[13px] text-muted">
                    <span aria-hidden className="w-4 shrink-0 text-center font-bold text-[#1f6b3a]">✓</span>
                    <span className="line-through decoration-1">{s.title}</span>
                  </li>
                );
              return (
                <li key={s.key} data-step={s.key} data-current className={`animate-rise rounded-lg p-3 ring-2 ${s.urgent ? "bg-[#fdecec] ring-[#b3202a]" : "bg-white ring-[#d9c08a]"}`}>
                  <p className="text-[15px] leading-snug font-bold">
                    {i + 1}. {s.title}
                  </p>
                  <p className="mt-1 text-[14px] leading-snug">{s.line}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {s.action && (
                      <a
                        href={s.action.href}
                        {...(s.action.href.startsWith("tel:") ? {} : { target: "_blank" })}
                        rel="noopener noreferrer"
                        className="chip min-h-11 border-ink bg-gold/30 text-[14px] font-bold underline"
                      >
                        {s.action.label}
                      </a>
                    )}
                    <button type="button" data-step-done className="chip min-h-11 border-ink bg-[#1f6b3a] text-[14px] font-bold text-white" onClick={done}>
                      Done
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}

      {finished && (
        <div data-caught={villain.slug} className="mt-3 flex flex-col items-center text-center">
          {villain.src ? (
            <div className={`catch-stage relative size-40 overflow-hidden rounded-xl bg-[#13233d] ${calm ? "" : "catch-play"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={villain.src} alt={villain.name} width={160} height={160} className="catch-villain absolute inset-0 size-full object-contain p-3" />
              <svg aria-hidden viewBox="0 0 100 100" className="catch-net absolute inset-0 size-full">
                <defs>
                  <pattern id="elf-net" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <path d="M0 0H9M0 0V9" stroke="#f3e2b3" strokeWidth="1.3" fill="none" />
                  </pattern>
                </defs>
                <path d="M6 4 Q50 -6 94 4 L90 92 Q50 104 10 92 Z" fill="url(#elf-net)" stroke="#f3e2b3" strokeWidth="2.5" />
              </svg>
              <span className="catch-stamp display absolute right-1.5 bottom-1.5 rotate-[-12deg] rounded border-2 border-[#ffd6d6] bg-[#b3202a] px-2 text-[15px] font-bold text-white">
                CAUGHT
              </span>
            </div>
          ) : (
            <div data-art-coming className="flex size-40 items-center justify-center rounded-xl bg-[#13233d] p-3 text-[13px] font-semibold text-[#f3e2b3]">
              Art coming for the {villain.name}
            </div>
          )}
          <p className="display mt-2 text-lg font-semibold">{villain.caught}</p>
          <button type="button" className="mt-1 min-h-11 text-[13px] font-semibold underline" onClick={restart}>
            Start again
          </button>
        </div>
      )}
    </section>
  );
}
