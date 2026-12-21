"use client";
// Verdict reactions, right after what to do. Each plays once when it is seen, after the seal has landed, in under 1.5 s.
//   NAUGHTY: the caught villain slumps and drops its loot, with a joke and a way to the Elf agents.
//   NICE: the villain shrugs, says its exit line and walks off to the left while the Elf hops. All five take turns.
//   NOT SURE: the villain peeks in from the edge while the Elf lifts the magnifying glass.
// Transform and opacity only, and nothing here ever covers a button. Calm view, Reduce Motion: one 200 ms fade and a plain tip.
// After "I tapped" or "I paid" there is no joke at all, only the warm line.
import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Verdict } from "@/lib/brain";
import { useMood } from "@/lib/joke-mood";
import { exitFor, jokesFor, tipFor, WARM } from "@/lib/tour-guide";
import { castFor, type CastCountry, type Villain } from "@/lib/villains";
import { gifOnce, villainSlug } from "@/lib/art";
import { CharacterArt } from "./CharacterArt";
import { ElfFace, openAgents } from "./ElfAgentsButton";

const SEAL_LANDED_MS = 1200; // the card unfurls, then the seal drops and settles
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
  const seen = useInView(box, { once: true, amount: 0.4 });
  const [go, setGo] = useState(false);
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
              <motion.span className="absolute bottom-0 left-1" initial={{ opacity: 0 }} {...at({ opacity: 1, y: [0, -14, 0] }, 0.5, POP, 0.95)}>
                {elf}
              </motion.span>
              <motion.span className="absolute bottom-0 left-1" {...at({ y: [0, -7, 0, 0], x: ["0%", "0%", "0%", "-135%"], rotate: [0, 5, 0, -6] }, 1.45)}>
                {rascal}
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
      {verdict !== "NICE" && (
        <button type="button" data-rascal-agents onClick={openAgents} className="green-btn mt-3 w-full">
          <ElfFace />
          Ask the Elf agents for help
        </button>
      )}
    </motion.div>
  );
}
