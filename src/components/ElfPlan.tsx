"use client";
// The Plan Elf (v3.6.3 Elf Guide). Tap "Walk me through it": the Elf asks two
// yes or no questions. runs its three checks. then walks you through one step
// at a time. Tap Done and it ticks off. After the last step the Elf throws a
// net over your region's villain. Reduced motion: no timers and a still catch.
// v3.7.0 Elf Alive: the catch is its own scene (CatchScene) and the 3D Elf
// winds up. throws and stamps in time with it.
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { CheckResult } from "@/lib/brain";
import { planAgent } from "@/lib/plan-agent";
import { GUIDE_PURPOSE, GUIDE_QUESTIONS, guideSteps, regionVillain, type GuideAnswers } from "@/lib/elf-guide";
import { CATCH } from "@/lib/anim";
import { isTicked, usePlanProgress } from "@/lib/plan-progress";
import { noteHurt } from "@/lib/joke-mood";
import { stopSteps } from "@/lib/stopit";
import { howTo } from "@/lib/step-how";
import { ShowMeHow } from "./ShowMeHow";
import { CatchScene } from "./CatchScene";
import { FamilyWarning } from "./FamilyWarning";
import { Elf3D, type ElfMood } from "./Elf3D";

const STEP_MS = 550;
type Phase = "start" | "ask" | "check" | "steps";

// A step that points at the Stop it list opens that row.
function openRow(href: string) {
  const row = (document.querySelector("dialog[open]") ?? document).querySelector<HTMLElement>(href); // the Elf window has its own list
  row?.closest("details")?.setAttribute("open", "");
  row?.querySelector("details")?.setAttribute("open", "");
  row?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
}

export function ElfPlan({ result, id, autoStart = false }: { result: CheckResult; id: string; autoStart?: boolean }) {
  const calm = !!useReducedMotion();
  const [phase, setPhase] = useState<Phase>(autoStart ? "ask" : "start");
  const [q, setQ] = useState(0);
  const [answers, setAnswers] = useState<GuideAnswers>({});
  const [ran, setRan] = useState(0);
  const { done: ticked, set, clear } = usePlanProgress(id); // the same list as Stop it (v3.16.4)
  // v3.7.0: the Elf's part in the catch. it winds up and throws. then stamps as the CAUGHT lands.
  const [catchMood, setCatchMood] = useState<ElfMood>("idle");
  const plan = planAgent(result, { paid: answers.paid });
  const steps = guideSteps(result, answers);
  const villain = regionVillain(result.country ?? "AU");
  const toolCount = plan?.tools.length ?? 0;
  const items = stopSteps(result);
  const doneCount = items.filter((s) => isTicked(ticked, s.key)).length;
  const finished = items.length > 0 && doneCount === items.length;
  const at = steps.findIndex((s) => !isTicked(ticked, s.key));

  useEffect(() => {
    if (phase !== "check") return;
    const t = setTimeout(() => (ran >= toolCount ? setPhase("steps") : setRan((n) => n + 1)), calm ? 0 : STEP_MS);
    return () => clearTimeout(t);
  }, [phase, ran, toolCount, calm]);

  useEffect(() => {
    if (!finished || calm) return;
    const timers = [
      setTimeout(() => setCatchMood("idle"), 0),
      setTimeout(() => setCatchMood("throw"), CATCH.windUp),
      // the 3D stamp lands 0.56 s in. so it starts early to hit with the CAUGHT stamp
      setTimeout(() => setCatchMood("stamp"), CATCH.stamp - 560),
      setTimeout(() => navigator.vibrate?.(24), CATCH.stamp),
    ];
    return () => timers.forEach(clearTimeout);
  }, [finished, calm]);

  if (!plan || !steps.length) return null;

  const answer = (yes: boolean) => {
    const asked = GUIDE_QUESTIONS[q].id;
    if (yes) noteHurt(); // they tapped or paid: no more jokes this visit
    setAnswers((a) => ({ ...a, [asked]: yes }));
    if (asked === "paid") set("paid", !yes); // not paid: that item needs nothing. paid: the bank comes first
    if (q + 1 < GUIDE_QUESTIONS.length) setQ(q + 1);
    else setPhase("check");
  };
  const done = () => at >= 0 && set(steps[at].key);
  const restart = () => {
    setPhase("start");
    setQ(0);
    setAnswers({});
    setRan(0);
    clear();
  };

  const mood: ElfMood = finished ? (calm ? "stamp" : catchMood) : phase === "check" ? "thinking" : "idle";
  const say =
    finished ? "All done. This scam is stopped."
    : phase === "start" ? (doneCount ? `${doneCount} of ${items.length} done. The Elf can walk you through the rest.` : GUIDE_PURPOSE)
    : phase === "ask" ? GUIDE_QUESTIONS[q].why
    : phase === "check" ? "The Elf is checking."
    : `${doneCount} of ${items.length} done. Tap Done when you have done this one.`;

  return (
    <section data-elf-plan aria-labelledby="plan-heading" className="rounded-xl bg-white/60 p-3 ring-1 ring-[#d9c08a]">
      <div className="flex items-center gap-3">
        <Elf3D size={84} mood={mood} />
        <div className="min-w-0 flex-1">
          <h4 id="plan-heading" className="display text-lg leading-tight font-semibold">
            The Plan Elf
          </h4>
          <p data-guide-say className="mt-0.5 text-[14px] leading-relaxed font-semibold text-[#4a4436]" aria-live="polite">
            {say}
          </p>
          {phase === "start" && !finished && (
            <button type="button" data-ask-plan className="chip mt-1.5 min-h-11 max-w-full border-ink bg-[#f6e3a6] text-[14px] font-bold whitespace-normal" onClick={() => setPhase("ask")}>
              Walk me through it
            </button>
          )}
        </div>
      </div>

      {phase === "ask" && !finished && (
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

      {phase === "check" && !finished && (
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
            aria-valuemax={items.length}
            aria-valuenow={doneCount}
          >
            <div className="h-full rounded-full bg-[#1f6b3a] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(doneCount / items.length) * 100}%` }} />
          </div>
          <ol data-plan className="mt-2 flex list-none flex-col gap-1.5">
            {steps.map((s, i) => {
              const isDone = isTicked(ticked, s.key);
              const current = !finished && i === at;
              if (!isDone && !current) return null;
              if (isDone)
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
                  <ShowMeHow how={howTo(result, s)} title={s.title} />
                  {s.key === "warn" && <FamilyWarning result={result} />}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[s.action, s.more].map(
                      (a) =>
                        a && (
                          <a
                            key={a.href}
                            href={a.href}
                            {...(/^(tel:|#)/.test(a.href) ? {} : { target: "_blank" })}
                            rel="noopener noreferrer"
                            className="chip min-h-11 border-ink bg-[#f6e3a6] text-[14px] font-bold underline"
                            onClick={(e) => {
                              if (!a.href.startsWith("#")) return;
                              e.preventDefault();
                              openRow(a.href);
                            }}
                          >
                            {a.label}
                          </a>
                        ),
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
            <CatchScene src={villain.src} name={villain.name} calm={calm} />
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
