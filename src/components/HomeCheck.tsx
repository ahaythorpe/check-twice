"use client";
// Under the phone on Home (Bella. 18 Dec): the coloured sample buttons and the full result
// card. The phone does the checking. this shows everything about the answer: what to do. the
// key risks. the family copy and the warning link.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { askBrain } from "@/lib/ask-brain";
import type { CheckResult } from "@/lib/brain";
import { planId, startFresh } from "@/lib/plan-progress";
import { chipsFor } from "@/lib/samples";
import { nextLast } from "@/lib/webchat";
import { effectiveCountry, useTheme } from "./CountryPill";
import { VerdictCard } from "./VerdictCard";
import { CheckingNow } from "./CheckingNow";
import { GameNudge } from "./GameNudge";

// Say something to the phone above.
export const say = (text: string) => window.dispatchEvent(new CustomEvent("elf:say", { detail: text }));

export function HomeCheck({ gallery }: { gallery?: ReactNode }) {
  const country = useTheme(); // the samples match where you are
  const [shown, setShown] = useState<{ result: CheckResult; message: string } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState("");
  const [checking, setChecking] = useState<string | null>(null); // the message being checked, until the card lands

  useEffect(() => {
    const toView = () =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const el = card.current;
          if (!el) return;
          const top = el.getBoundingClientRect().top;
          if (top > innerHeight * 0.55 || top < 0) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        }),
      );
    const onChecking = (e: Event) => {
      setChecking(String((e as CustomEvent<string>).detail ?? ""));
      toView();
    };
    const onCheckingEnd = () => setChecking(null);
    const onCard = (e: Event) => {
      setChecking(null);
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
    window.addEventListener("elf:checking", onChecking);
    window.addEventListener("elf:checking-end", onCheckingEnd);
    window.addEventListener("elf:scan", onScan);
    // a sample tapped while the page was still loading (@adams. 17 Dec)
    const w = window as Window & { __awake?: boolean; __sample?: string };
    w.__awake = true;
    const early = w.__sample;
    w.__sample = undefined;
    const run = early ? setTimeout(() => say(early), 100) : undefined;
    return () => {
      window.removeEventListener("elf:card", onCard);
      window.removeEventListener("elf:checking", onChecking);
      window.removeEventListener("elf:checking-end", onCheckingEnd);
      window.removeEventListener("elf:scan", onScan);
      clearTimeout(run);
    };
  }, []);

  // One tap: read the copied message and check it (a builder. 18 Dec).
  async function pasteCheck() {
    setHint("");
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (!text) return setHint("Nothing copied yet. Copy the message first, then tap again.");
      say(text);
    } catch {
      setHint("Your browser would not let me read what you copied. Paste it into the phone above and it checks at once.");
      document.getElementById("chat-msg")?.focus();
    }
  }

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
      {/* The result sits right under the phone chat (a builder. 19 Dec: it was far below the samples). */}
      <div ref={card} data-verdict-at className="w-full scroll-mt-3 text-left">
        {checking !== null && <CheckingNow text={checking} />}
        {checking === null && shown && <VerdictCard result={shown.result} message={shown.message} onAnswer={answer} />}
      </div>
      {shown && checking === null && <GameNudge />}
      {/* The best moment to ask is right after an answer. */}
      {shown && checking === null && (
        <a href="/learned#feedback" data-result-feedback className="chip min-h-11 border-ink bg-white text-[16px] font-bold text-ink no-underline">
          ✍️ Did the Elf get it right? Send feedback
        </a>
      )}
      <p className="scene-note text-[14px] font-extrabold">Tap a sample. The Elf checks it at once. The answer lands right under the phone:</p>
      <div role="group" aria-label="Sample scams" className="flex flex-wrap justify-center gap-2">
        {chipsFor(country ?? undefined).map((s) => (
          <button key={s.label} type="button" data-sample={s.text} aria-label={`${s.label}. Checks it now`} onClick={() => say(s.text)} className="chip min-h-11 bg-white font-bold text-ink" style={{ borderColor: s.colour, boxShadow: `0 0 12px ${s.colour}55` }}>
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: s.colour }} />
            {s.label}
            <span aria-hidden className="text-[12px] opacity-70">▸ checks now</span>
          </button>
        ))}
      </div>
      <button type="button" data-paste-check onClick={pasteCheck} className="chip min-h-11 border-ink bg-white px-5 text-[15px] font-bold text-ink">
        📋 Paste and check
      </button>
      {hint && (
        <p role="status" className="max-w-sm text-center text-[13px] font-semibold text-fg">
          {hint}
        </p>
      )}
      <details data-check-where className="w-full max-w-md rounded-2xl bg-white/90 px-4 py-2 text-left text-ink ring-1 ring-line">
        <summary className="min-h-11 cursor-pointer py-2.5 text-[15px] font-bold">Check a message where it is</summary>
        <ul className="flex flex-col gap-2 pb-3 text-[14px] leading-snug">
          <li>
            <b>iPhone:</b> forward the text to the Elf in iMessage. Text START once first. Then touch and hold any odd message and forward it. No site, no copy and paste.
          </li>
          <li>
            <b>Anywhere:</b> copy the message, then tap Paste and check. Or paste it into the phone above. One paste, one verdict.
          </li>
        </ul>
      </details>
      {/* The twelve sample cards fold up right under the pills (Bella. 18 Dec). */}
      {gallery}
    </div>
  );
}
