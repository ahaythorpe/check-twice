"use client";
// Under the phone on Home (Bella. 18 Dec): the coloured sample buttons and the full result
// card. The phone does the checking. this shows everything about the answer: what to do. the
// key risks. the family copy and the warning link.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { askBrain } from "@/lib/ask-brain";
import type { CheckResult } from "@/lib/brain";
import { planId, startFresh } from "@/lib/plan-progress";
import { samplesFor } from "@/lib/samples";
import { nextLast } from "@/lib/webchat";
import { effectiveCountry, useTheme } from "./CountryPill";
import { VerdictCard } from "./VerdictCard";

// Say something to the phone above.
export const say = (text: string) => window.dispatchEvent(new CustomEvent("elf:say", { detail: text }));

export function HomeCheck({ gallery }: { gallery?: ReactNode }) {
  const country = useTheme(); // the samples match where you are
  const [shown, setShown] = useState<{ result: CheckResult; message: string } | null>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onCard = (e: Event) => {
      const next = (e as CustomEvent<{ result: CheckResult; message: string }>).detail;
      startFresh(planId(next.result.reply));
      setShown(next);
      window.dispatchEvent(new CustomEvent("elf:result", { detail: next.result.verdict })); // the guided tour listens
      // Bring the verdict into view when it lands. In a short frame it was below the fold and easy to miss
      // (a tester. 18 Dec). Only when it is not already comfortably on screen.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const el = card.current;
          if (!el) return;
          const top = el.getBoundingClientRect().top;
          if (top > innerHeight * 0.55 || top < 0) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        }),
      );
    };
    // the sample cards and the tour ask for a check by name
    const onScan = (e: Event) => say(String((e as CustomEvent<string>).detail ?? ""));
    window.addEventListener("elf:card", onCard);
    window.addEventListener("elf:scan", onScan);
    // a sample tapped while the page was still loading (@adams. 17 Dec)
    const w = window as Window & { __awake?: boolean; __sample?: string };
    w.__awake = true;
    const early = w.__sample;
    w.__sample = undefined;
    const run = early ? setTimeout(() => say(early), 100) : undefined;
    return () => {
      window.removeEventListener("elf:card", onCard);
      window.removeEventListener("elf:scan", onScan);
      clearTimeout(run);
    };
  }, []);

  // "Do you know who sent this?" The card is stamped again with the answer.
  async function answer(reply: "KNOWN" | "UNKNOWN") {
    if (!shown) return;
    const result = shown.result;
    try {
      const next = await askBrain({ text: reply, last: nextLast(result), country: effectiveCountry() });
      setShown({ ...shown, result: { ...result, verdict: next.verdict, scam_type: next.verdict === "NICE" ? "none" : result.scam_type, villain: undefined, ask: undefined, change: undefined, score: undefined, risk: undefined, ...(next.verdict === "NICE" ? { next_step: "If it asks for money or details check with them another way first." } : {}), followup: next.reply } });
    } catch {
      // the question stays up: nothing is lost
    }
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <p className="scene-note text-[14px] font-extrabold">Tap a sample. The Elf checks it at once. Watch the phone:</p>
      <div role="group" aria-label="Sample scams" className="flex flex-wrap justify-center gap-2">
        {samplesFor(country ?? undefined).map((s) => (
          <button key={s.label} type="button" data-sample={s.text} aria-label={`${s.label}. Checks it now`} onClick={() => say(s.text)} className="chip min-h-11 bg-white font-bold text-ink" style={{ borderColor: s.colour, boxShadow: `0 0 12px ${s.colour}55` }}>
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: s.colour }} />
            {s.label}
            <span aria-hidden className="text-[12px] opacity-70">▸ checks now</span>
          </button>
        ))}
      </div>
      {/* The twelve sample cards fold up right under the pills (Bella. 18 Dec). */}
      {gallery}
      <div ref={card} data-verdict-at className="w-full scroll-mt-3 text-left">
        {shown && <VerdictCard result={shown.result} message={shown.message} onAnswer={answer} />}
      </div>
    </div>
  );
}
