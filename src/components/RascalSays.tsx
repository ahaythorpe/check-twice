"use client";
// Verdict reactions, right after what to do. Each plays once when it is seen, after the seal has landed, in under 1.5 s.
//   NAUGHTY: the caught villain slumps and drops its loot, with a joke and a way to the Elf agents.
//   NICE: the villain shrugs, then crosses the card, stops, looks back for the last word and leaves its own way while the Elf hops. All five take turns.
//         It takes about 9 s and can be watched again (Bella. 21 Dec: only the Elf was left by the time the card was seen).
//   NOT SURE: the villain peeks in from the edge while the Elf lifts the magnifying glass.
// Transform and opacity only, and nothing here ever covers a button. Calm view, Reduce Motion: one 200 ms fade and a plain tip.
// After "I tapped" or "I paid" there is no joke at all, only the warm line.
import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Verdict } from "@/lib/brain";
import { useMood } from "@/lib/joke-mood";
import { exitFor, gaitFor, jokesFor, partingFor, tipFor, WARM } from "@/lib/tour-guide";
import { castFor, type CastCountry, type Villain } from "@/lib/villains";
import { gifOnce, villainSlug } from "@/lib/art";
import { CharacterArt } from "./CharacterArt";
import { ElfFace, openAgents } from "./ElfAgentsButton";

const SEAL_LANDED_MS = 1200; // the card unfurls, then the seal drops and settles
const STEPS = Array.from({ length: 24 }, (_, i) => i); // left foot. right foot
const beat = (even: number, odd: number) => [0, ...STEPS.map((i) => (i % 2 ? odd : even)), 0];
// Each way of moving: a small loop of steps, and where the exit goes (birds leave upwards).
const GAIT = {
  waddle: { move: { rotate: beat(-8, 8), y: beat(-6, 0) }, up: 0 },
  hop: { move: { y: beat(-22, 0), scaleY: beat(1.08, 0.86) }, up: 0 },
  slither: { move: { skewX: beat(-13, 13), scaleY: beat(0.9, 1.04) }, up: 0 },
  fly: { move: { y: beat(-12, -3), rotate: beat(-6, 4) }, up: -150 },
} as const;
const POP = [0.34, 1.56, 0.64, 1] as const;
const OUT_SOFT = [0.22, 1, 0.36, 1] as const;
const pick = (seed: string, n: number) => [...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0) % Math.max(1, n); // the same message always gets the same one

function Loot({ country }: { country: CastCountry }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (country === "OTHER") return <img src={gifOnce("krampus-sack")} alt="" width={54} height={54} />;
  return (
    <svg aria-hidden viewBox="0 0 40 36" width={34} height={31}>
      <rect x="2" y="6" width="36" height="28" rx="3" fill="#d9a05b" stroke="#2a120a" strokeWidth="2.5" />
      <path d="M2 14h36M20 6v28" stroke="#8a5a2b" strokeWidth="4" />
      <rect x="2" y="6" width="36" height="28" rx="3" fill="none" stroke="#2a120a" strokeWidth="2.5" />
    </svg>
  );
}

export function RascalSays({ verdict, villain, country, seed, message }: { verdict: Verdict; villain?: Villain; country: CastCountry; seed: string; message?: string }) {
  const mood = useMood();
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: verdict === "NICE" ? 0.7 : 0.4 });
  const [go, setGo] = useState(false);
  const [walk, setWalk] = useState(0); // which showing of the walk off this is
  const born = useRef(0);
  useEffect(() => {
    born.current ||= performance.now();
    if (!seen) return;
    const t = window.setTimeout(() => setGo(true), Math.max(0, SEAL_LANDED_MS - (performance.now() - born.current)));
    return () => window.clearTimeout(t);
  }, [seen]);

  const cast = castFor(country);
  const who = villain ?? cast.villains[verdict === "NICE" ? pick(message ?? seed, cast.villains.length) : 0];
  const plays = mood === "jokes";
  const gait = GAIT[gaitFor(who.key)];
  const own = jokesFor(who.key);
  const joke = own[pick(seed, own.length)] ?? tipFor(who.key)
  const elf = <CharacterArt slug={cast.elf.slug} name={cast.elf.name} size={84} />;
  const rascal = <CharacterArt slug={villainSlug(who.key)} name={who.name} size={84} />;
  const at = (to: Record<string, number | number[] | string | (string | number)[]>, duration: number, ease: readonly [number, number, number, number] = OUT_SOFT, delay = 0) => (plays && go ? { animate: to, transition: { duration, ease, delay } } : {});

  const title = mood === "warm" && verdict !== "NICE" ? "The Elf is with you" : verdict === "NAUGHTY" ? `${who.name} got caught` : verdict === "NICE" ? plays ? `${who.name} walks off` : "The Elf is happy" : `Is ${who.name} behind this one?`;
  const line =
    mood === "warm" && verdict !== "NICE" ? WARM
    : verdict === "NICE" ? "The Elf gives this one a thumbs up. If it ever asks for money ring them first."
    : verdict === "NOT_SURE" ? (plays ? jokesFor("nerd-elf")[0] : "Wait ten minutes and ask someone you trust.")
    : plays ? joke : tipFor(who.key);

  return (
    <motion.div ref={box} data-rascal data-verdict={verdict} data-mood={mood} data-played={go || undefined} className="overflow-hidden rounded-xl bg-[#fff1c9] p-3 ring-2 ring-gold" initial={plays ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      {verdict === "NICE" && plays && (
        <div key={walk} data-walk-off data-gait={gaitFor(who.key)} className="relative -mx-3 -mt-3 mb-3 h-[150px] overflow-hidden border-b-4 border-dotted border-[#d9b25f] bg-[#ffe9ad]">
          {/* The whole strip slides, so it crosses the full width on any screen. In, stop, last word, gone. Transform only. */}
          <motion.span aria-hidden className="absolute inset-0 flex items-end justify-end pr-2" {...(go ? { animate: { x: ["0%", "0%", "-54%", "-54%", "-125%"], y: [0, 0, 0, 0, gait.up] }, transition: { duration: 9.5, times: [0, 0.1, 0.42, 0.8, 1], ease: ["linear", "easeInOut", "linear", "easeIn"] } } : {})}>
            {/* The art faces right, so it is turned to face the way it walks, turns to you for the last word, then turns back. */}
            <motion.span initial={{ scaleX: -1 }} {...(go ? { animate: { scaleX: [-1, -1, 1, 1, -1, -1] }, transition: { duration: 9.5, times: [0, 0.43, 0.47, 0.76, 0.8, 1] } } : {})}>
              <motion.span className="block origin-bottom" {...at({ ...gait.move }, 9.5, [0, 0, 1, 1])}>
                <CharacterArt slug={villainSlug(who.key)} name={who.name} size={116} />
              </motion.span>
            </motion.span>
          </motion.span>
          {go && (
            <motion.span data-parting className="absolute top-3 right-3 max-w-[48%] rounded-2xl border-2 border-ink bg-white px-3 py-2 text-[16px] leading-snug font-bold text-ink" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 4.4, ease: POP }}>
              &ldquo;{partingFor(who.key)}&rdquo;
            </motion.span>
          )}
        </div>
      )}
      <div className="flex items-end gap-2">
        <div aria-hidden className="relative h-[92px] w-[96px] shrink-0">
          {mood === "warm" || !plays ? (
            <span className="absolute bottom-0 left-1">{elf}</span>
          ) : verdict === "NAUGHTY" ? (
            <>
              <motion.span className="absolute bottom-0 left-1 origin-bottom" {...at({ y: [0, -9, 0, 0], rotate: [0, 6, -7, -7], scaleY: [1, 1.05, 0.9, 0.92] }, 0.9, POP)}>
                {rascal}
              </motion.span>
              {go && (
                <motion.span data-loot className="absolute right-0 bottom-0" initial={{ y: -46, x: -22, opacity: 0, rotate: -20 }} animate={{ y: [-46, 0, -9, 0], x: [-22, 0, 3, 4], opacity: 1, rotate: [-20, 14, 8, 10] }} transition={{ duration: 0.75, delay: 0.35, ease: "easeIn" }}>
                  <Loot country={country} />
                </motion.span>
              )}
            </>
          ) : verdict === "NICE" ? (
            <>
              <motion.span key={walk} className="absolute bottom-0 left-1" {...at({ y: [0, -14, 0, -9, 0] }, 0.9, OUT_SOFT, 9)}>
                {elf}
              </motion.span>
            </>
          ) : (
            <>
              <motion.span className="absolute right-[-30px] bottom-0" initial={{ x: "70%" }} {...at({ x: ["70%", "18%", "18%", "34%"] }, 1.2)}>
                {rascal}
              </motion.span>
              <motion.span className="absolute bottom-0 -left-1 origin-bottom" {...at({ rotate: [0, -9, 6, 0], y: [0, -8, -4, 0] }, 1.1, OUT_SOFT, 0.2)}>
                {elf}
              </motion.span>
            </>
          )}
        </div>
        <p className="tour-bubble !py-2 text-[16px] leading-snug font-semibold">
          <b className={`block ${verdict === "NICE" ? "text-nice-ink" : mood === "warm" ? "text-nice-ink" : "text-naughty"}`}>{title}</b>
          {verdict === "NICE" && plays && (
            <span data-exit className="mb-1 block">
              &ldquo;{exitFor(who.key)}&rdquo;
            </span>
          )}
          {line}
        </p>
      </div>
      {verdict === "NICE" && plays && (
        <button type="button" data-walk-again disabled={!go} onClick={() => setWalk((n) => n + 1)} className="chip mt-3 min-h-11 w-full justify-center border-ink bg-white text-[16px] font-bold">
          ▶ Watch {who.name} walk off again
        </button>
      )}
      {verdict !== "NICE" && (
        <button type="button" data-rascal-agents onClick={openAgents} className="green-btn mt-3 w-full">
          <ElfFace />
          Ask the Elf agents for help
        </button>
      )}
    </motion.div>
  );
}
