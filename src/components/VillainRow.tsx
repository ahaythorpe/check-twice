"use client";
// Meet the cast (v3.5.7): a small stage where each character comes on and says one line.
// Under it the cast in two groups. The bad side: this theme's five
// villains and Krampus their boss. Then the good side on its own: the Elf and Santa.
import { useEffect, useRef, useState } from "react";
import { castFor, KRAMPUS } from "@/lib/villains";
import { CharacterArt } from "./CharacterArt";
import { GoodGuys } from "./GoodGuys";
import { useTheme } from "./CountryPill";

const TRICK: Record<string, string> = { parcel: "Fake parcel fees", bank: "Bank and PIN scams", family: "“Hi Mum” new number scams", tax: "Fake tax refunds", prize: "Fake jobs and prizes" };

const STEPS = ["Reads it", "Finds warning signs", "Picks your country", "Plans what to do", "Replies"];

type Who = { slug: string; name: string; line: string; side: "good" | "bad"; move: string };

// A new theme is a new cast: the key starts the stage afresh.
export function VillainRow() {
  const theme = useTheme();
  return <Cast key={theme ?? "none"} theme={theme} />;
}

const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Cast({ theme }: { theme: ReturnType<typeof useTheme> }) {
  const cast = castFor(theme ?? "OTHER");
  // Meet the cast: the Elf. each villain. Krampus. then Santa. One at a time on a small stage.
  const lineup: Who[] = [
    { slug: cast.elf.slug, name: cast.elf.name, line: `I am the ${cast.elf.name} and I check every text twice.`, side: "good", move: "cast-hop" },
    ...cast.villains.map((v): Who => ({ slug: v.key, name: v.name, line: v.excuse, side: "bad", move: "cast-slide" })),
    { slug: KRAMPUS.slug, name: KRAMPUS.name, line: "I am the boss of this lot.", side: "bad", move: "cast-thud" },
    { slug: cast.santa.slug, name: cast.santa.name, line: "And I stamp them all NAUGHTY.", side: "good", move: "cast-stride" },
  ];
  const last = lineup.length - 1;
  const stage = useRef<HTMLDivElement>(null);
  // -1: not started. Otherwise who is on the stage. For Reduce Motion the cast is in place from the start and a tap shows each line.
  const [at, setAt] = useState(() => (theme && calm() ? last : -1));
  const [started, setPlaying] = useState(false);
  const playing = started && at < last; // Santa has the last word and stays
  const [run, setRun] = useState(0); // goes up on every entrance so the same character can come on again

  // Plays once when the stage scrolls into view. Not for Reduce Motion.
  useEffect(() => {
    if (!theme) return;
    const el = stage.current;
    if (!el) return;
    if (calm()) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        setAt(0);
        setRun((r) => r + 1);
        setPlaying(true);
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [theme]);
  // The next character comes on after a beat.
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      setAt((x) => x + 1);
      setRun((r) => r + 1);
    }, at === 0 ? 6500 : 4200); // slow enough to read (Bella. 17 Dec). The Elf stays longer while the agent works.
    return () => clearTimeout(t);
  }, [playing, at]);

  const show = (slug: string) => {
    setPlaying(false);
    setAt(lineup.findIndex((w) => w.slug === slug));
    setRun((r) => r + 1);
    stage.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const again = () => {
    setAt(0);
    setRun((r) => r + 1);
    setPlaying(true);
  };
  const on = at >= 0 ? lineup[Math.min(at, last)] : undefined;
  const tile = (slug: string, name: string, note: string, good = false) => (
    <button type="button" data-cast-tile={slug} aria-label={`${name}. ${note}. Tap to hear from them.`} onClick={() => show(slug)} className={`card cast-tile flex h-full w-full flex-col items-center gap-1.5 !p-3 text-center ${good ? "ring-2 ring-gold" : ""} ${on?.slug === slug ? "cast-on" : ""}`}>
      <CharacterArt slug={slug} name={name} size={84} />
      <span className="display text-[16px] leading-tight font-bold">{name}</span>
      <span className="text-[12px] leading-snug text-muted">{note}</span>
    </button>
  );

  return (
    <section aria-labelledby="villain-heading" data-villain-row className="flex w-full max-w-xl flex-col gap-3">
      <h2 id="cast-heading" className="display sticker text-center text-[1.7rem] leading-tight font-bold">
        Meet the cast
      </h2>
      {/* The stage: one character at a time with one line. A tap skips to the end. */}
      <div ref={stage} data-cast-stage data-cast-at={at} role="group" aria-label="Meet the cast" onClick={() => playing && (setPlaying(false), setAt(last), setRun((r) => r + 1))} className={`card flex min-h-[8.5rem] items-center gap-3 !p-3 ring-2 ${on?.side === "bad" ? "ring-naughty" : "ring-gold"}`}>
        {on ? (
          <>
            <span key={`a${run}`} className={`${on.move} shrink-0`}>
              {on.slug === "santa" ? <span role="img" aria-label={on.name} className="sprite-santa block" style={{ height: 104 }} /> : <CharacterArt slug={on.slug} name={on.name} size={104} />}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-[11px] font-extrabold tracking-wider uppercase">
                <span className={`mr-1.5 rounded px-1.5 py-0.5 text-white ${on.side === "bad" ? "bg-naughty" : "bg-[#1c5a43]"}`}>{on.side === "bad" ? "Scam Squad" : "On your side"}</span>
                {on.name}
              </span>
              <span key={`l${run}`} aria-live="polite" data-cast-line className="speech speech-left animate-pop !max-w-none text-[14px] leading-snug font-semibold">
                “{on.line}”
              </span>
              {on.slug === cast.elf.slug && (
                // The Elf introduces the agent by showing it at work: one step lights after another.
                <span key={`w${run}`} data-elf-working className="flex flex-col gap-1.5">
                  <span className="flex flex-wrap gap-1" aria-label="How the Elf agent works">
                    {STEPS.map((s, i) => (
                      <span key={s} className="elf-step" style={{ animationDelay: `${0.6 + i * 0.9}s` }}>
                        {s}
                      </span>
                    ))}
                  </span>
                  <button type="button" data-cast-agent onClick={(e) => (e.stopPropagation(), setPlaying(false), document.querySelector<HTMLButtonElement>("[data-ask-elf]")?.click())} className="chip min-h-11 self-start border-ink bg-[#f6e3a6] text-[14px] font-bold">
                    Ask the Elf agent
                  </button>
                </span>
              )}
              {!playing && (
                <button type="button" data-cast-again onClick={(e) => (e.stopPropagation(), again())} className="self-start text-[13px] font-bold underline underline-offset-4">
                  Meet the cast again
                </button>
              )}
              {playing && <span className="text-[11px] font-semibold text-muted">Tap to skip</span>}
            </span>
          </>
        ) : (
          <span className="m-auto text-[14px] font-semibold text-muted">The cast is on its way.</span>
        )}
      </div>

      <h2 id="villain-heading" className="display sticker mt-3 text-center text-[1.7rem] leading-tight font-bold">
        Who the Elf is after
      </h2>
      {/* The bad side together: five villains and their boss. */}
      <ul className="flex flex-wrap justify-center gap-2.5">
        {cast.villains.map((v) => (
          <li key={v.key} className="w-[calc(50%-0.32rem)] sm:w-[calc(33.333%-0.42rem)]">
            {tile(v.key, v.name, TRICK[(v as { group?: string }).group ?? ""] ?? TRICK[groupOf(v.types)])}
          </li>
        ))}
      </ul>
      <KrampusCard santa={cast.santa.name} />
      {/* The good side. on its own (Bella. 15 Dec). */}
      <h2 id="good-heading" data-good-side className="display sticker mt-4 text-center text-[1.7rem] leading-tight font-bold">
        Who is on your side
      </h2>
      <ul aria-labelledby="good-heading" className="grid grid-cols-2 gap-2.5">
        <li>{tile(cast.elf.slug, cast.elf.name, "Checks every text twice", true)}</li>
        <li>{tile(cast.santa.slug, cast.santa.name, "Stamps them all NAUGHTY", true)}</li>
      </ul>
      <GoodGuys />
    </section>
  );
}

function groupOf(types: string[]): string {
  if (types.includes("parcel_fee")) return "parcel";
  if (types.includes("code_theft")) return "bank";
  if (types.includes("family_impersonation")) return "family";
  if (types.includes("gov_impersonation")) return "tax";
  return "prize";
}

// Krampus: the boss of every Scam Squad. He hops in once. then sways with his
// sack and brags. A tap makes him hop and brag again. The Elf has the last word.
function KrampusCard({ santa }: { santa: string }) {
  const [n, setN] = useState(0);
  const [hop, setHop] = useState(0);
  // A new brag every few seconds. Not for people who prefer reduced motion: they tap for the next one.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setN((x) => x + 1), 6000);
    return () => clearInterval(t);
  }, []);
  const brag = KRAMPUS.brags[n % KRAMPUS.brags.length];
  return (
    <button
      type="button"
      data-krampus
      aria-label={`Krampus says: ${brag} Tap for another.`}
      onClick={() => {
        setN((x) => x + 1);
        setHop((x) => x + 1);
      }}
      className="card flex w-full items-center gap-3 !p-3 text-left ring-2 ring-naughty"
    >
      <span key={hop} className="krampus-hop shrink-0">
        <CharacterArt slug={KRAMPUS.slug} name={KRAMPUS.name} size={96} className="krampus-sway" />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="display text-[17px] leading-tight font-bold">Krampus. The boss of the Scam Squad</span>
        <span key={n} className="speech speech-left animate-pop !max-w-none text-[13px] leading-snug font-semibold italic">“{brag}”</span>
        <span className="text-[12px] leading-snug font-bold">The Elf says: check twice and his sack stays empty. {santa} agrees.</span>
      </span>
    </button>
  );
}
