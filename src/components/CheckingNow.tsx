"use client";
// Shown in the answer's place the moment a check starts, until the card lands.
import { useEffect, useState } from "react";
import { earlyLook } from "@/lib/early-look";
import { useMood } from "@/lib/joke-mood";
import { checkingLines } from "@/lib/tour-guide";
import { castFor } from "@/lib/villains";
import { useTheme } from "./CountryPill";

const LINE_MS = 1500;
let checks = 0; // a quick check only shows one line, so each check starts on the next one

export function CheckingNow({ text }: { text: string }) {
  const look = earlyLook(text);
  const mood = useMood();
  const lines = checkingLines(castFor(useTheme() ?? "OTHER").villains[0].name);
  const [first] = useState(() => checks++);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTurn((n) => n + 1), LINE_MS);
    return () => window.clearInterval(t);
  }, []);
  return (
    <section data-checking-now role="status" aria-live="polite" className="rounded-2xl bg-[#fbefc9] p-4 text-ink ring-2 ring-ink">
      <p className="flex items-center gap-2 text-[18px] font-extrabold">
        <span aria-hidden className="flex gap-1">
          <i className="typing-dot" />
          <i className="typing-dot [animation-delay:0.15s]" />
          <i className="typing-dot [animation-delay:0.3s]" />
        </span>
        {turn ? "Still checking" : "The Elf is checking it"}
      </p>
      <p data-checking-warn className="mt-1 text-[16px] leading-snug font-bold">Don&apos;t tap any link or reply while it checks.</p>
      {/* A funny line while you wait. Not read out loud by screen readers: it changes every 1.5 s. */}
      {mood === "jokes" && (
        <p aria-hidden data-checking-gag key={turn} className="gag-line mt-1.5 text-[16px] leading-snug font-semibold text-[#5a4a36] italic">
          {lines[(first + turn) % lines.length]}
        </p>
      )}
      {look.worried && (
        <div data-first-look className="mt-2">
          <p className="text-xs font-bold tracking-wider text-ink/70 uppercase">First look. More is coming</p>
          <ul className="mt-1 flex flex-col gap-1 text-[16px] leading-snug font-semibold">
            {look.signs.map((s) => (
              <li key={s} className="flex gap-2">
                <span aria-hidden>⚠️</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
