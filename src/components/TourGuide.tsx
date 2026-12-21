"use client";
// The local rascal shows you around: a joke with a real tip in it, then three ways to go. Tap the character for another joke.
// Five fast taps: one spin and a bonus line, once a visit. On 24 and 25 Dec it wears a Santa hat.
import { useRef, useState, useSyncExternalStore } from "react";
import { useMood } from "@/lib/joke-mood";
import { BONUS, CHRISTMAS, GUIDE_JOKES, isChristmas, tipFor, WARM } from "@/lib/tour-guide";
import { castFor } from "@/lib/villains";
import { CharacterArt } from "./CharacterArt";
import { useScene, useTheme } from "./CountryPill";
import { ElfFace, openAgents } from "./ElfAgentsButton";

const EGG_KEY = "nn-egg";
const HAT_AT = { AU: "50%", US: "46%", UK: "66%", OTHER: "36%" } as const; // where each head is
const never = () => () => {};

function SantaHat({ left }: { left: string }) {
  return (
    <svg data-santa-hat aria-hidden viewBox="0 0 60 44" width={50} height={37} className="absolute -top-4" style={{ left, transform: "translateX(-50%) rotate(-8deg)" }}>
      <path d="M8 34C12 12 28 2 50 14c-6 2-6 8-4 20z" fill="#d4142f" stroke="#2a120a" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="4" y="30" width="46" height="11" rx="5.5" fill="#fff" stroke="#2a120a" strokeWidth="2.5" />
      <circle cx="51" cy="15" r="6" fill="#fff" stroke="#2a120a" strokeWidth="2.5" />
    </svg>
  );
}

export function TourGuide() {
  const country = useTheme() ?? "OTHER";
  const guide = castFor(country).villains[0];
  const mood = useMood();
  const xmas = useSyncExternalStore(never, () => isChristmas(new Date()), () => false);
  const scene = useScene();
  // On Bin Night the Bin Chicken opens with his red bin line. It is the last one in his list, so it goes first.
  const own = scene === "bins" && country === "AU" ? [GUIDE_JOKES.AU[GUIDE_JOKES.AU.length - 1], ...GUIDE_JOKES.AU.slice(0, -1)] : GUIDE_JOKES[country];
  const jokes = xmas ? [CHRISTMAS, ...own] : own;
  const [n, setN] = useState(0);
  const [egg, setEgg] = useState(false);
  const taps = useRef<number[]>([]);

  const tap = (at: number) => {
    setEgg(false);
    setN(n + 1);
    taps.current = [...taps.current, at].filter((t) => at - t < 2000);
    if (taps.current.length < 5) return;
    taps.current = [];
    try {
      if (sessionStorage.getItem(EGG_KEY)) return;
      sessionStorage.setItem(EGG_KEY, "1");
    } catch {
      // private mode: it can be found again
    }
    setEgg(true);
  };
  const learn = () => {
    const lesson = document.querySelector<HTMLDetailsElement>("#lesson");
    if (!lesson) return;
    lesson.open = true;
    lesson.scrollIntoView({ block: "start" });
  };
  const line = mood === "warm" ? WARM : mood === "tips" ? tipFor(guide.key) : egg ? BONUS : jokes[n % jokes.length];
  return (
    <section data-tour-guide data-mood={mood} aria-labelledby="tour-heading" className="tour-guide">
      <div className="flex items-end gap-2">
        <button type="button" data-tour-joke disabled={mood !== "jokes"} aria-label={`${guide.name}. Tell me another one`} onClick={(e) => tap(e.timeStamp)} className="tour-rascal relative shrink-0">
          <span key={`${country}-${n}-${egg}`} className={`relative block ${mood === "jokes" ? (egg ? "tour-spin" : "tour-hop") : ""}`}>
            <CharacterArt slug={guide.key} name={guide.name} size={112} />
            {xmas && <SantaHat left={HAT_AT[country]} />}
          </span>
        </button>
        <div className="tour-bubble">
          <h2 id="tour-heading" className="text-[16px] font-extrabold text-naughty">
            {guide.name} shows you around
          </h2>
          <p data-tour-line aria-live="polite" className="display text-[19px] leading-snug font-bold">
            {line}
          </p>
          {mood === "jokes" && <p className="text-[16px] font-semibold text-[#5a4a36]">Tap me for another one</p>}
        </div>
      </div>
      <ul className="tour-ways">
        <li>
          <a href="#scan-top" className="tour-way">
            <b>🔎 Check a message</b> Got a weird one right now
          </a>
        </li>
        <li>
          <button type="button" className="tour-way" onClick={learn}>
            <b>🎓 Learn the four clues</b> Spot the next one yourself
          </button>
        </li>
        <li>
          <button type="button" data-tour-agents className="tour-way" onClick={openAgents}>
            <b>
              <ElfFace />
              Ask the Elf agents
            </b>{" "}
            Tapped or paid already
          </button>
        </li>
      </ul>
    </section>
  );
}
