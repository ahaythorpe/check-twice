"use client";
// The local rascal shows you around: a joke with a real tip in it, then three ways to go. Tap the character for another joke.
import { useState } from "react";
import { GUIDE_JOKES } from "@/lib/tour-guide";
import { castFor } from "@/lib/villains";
import { CharacterArt } from "./CharacterArt";
import { useTheme } from "./CountryPill";

// The same round button that sits on every page opens the Elf agents, so there is one way in and not two.
export const openAgents = () => document.querySelector<HTMLButtonElement>("[data-ask-elf]")?.click();

export function TourGuide() {
  const country = useTheme() ?? "OTHER";
  const guide = castFor(country).villains[0];
  const jokes = GUIDE_JOKES[country];
  const [n, setN] = useState(0);
  const learn = () => {
    const lesson = document.querySelector<HTMLDetailsElement>("#lesson");
    if (!lesson) return;
    lesson.open = true;
    lesson.scrollIntoView({ block: "start" });
  };
  return (
    <section data-tour-guide aria-labelledby="tour-heading" className="tour-guide">
      <div className="flex items-end gap-2">
        <button type="button" data-tour-joke aria-label={`${guide.name}. Tell me another one`} onClick={() => setN(n + 1)} className="tour-rascal shrink-0">
          <span key={`${country}-${n}`} className="tour-hop">
            <CharacterArt slug={guide.key} name={guide.name} size={112} />
          </span>
        </button>
        <div className="tour-bubble">
          <h2 id="tour-heading" className="text-[16px] font-extrabold text-naughty">
            {guide.name} shows you around
          </h2>
          <p aria-live="polite" className="display text-[19px] leading-snug font-bold">
            {jokes[n % jokes.length]}
          </p>
          <p className="text-[16px] font-semibold text-[#5a4a36]">Tap me for another one</p>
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
            <b>🧝 Ask the Elf agents</b> Tapped or paid already
          </button>
        </li>
      </ul>
    </section>
  );
}
