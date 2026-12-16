"use client";
// The Naughty List as a real scroll (Bella. 17 Dec). The names are written on
// one at a time. each with its country and something cheeky. Reduced motion:
// the whole list is simply there.
import { useEffect, useRef, useState } from "react";
import cast from "../../data/cast.json";

const PLACES = [
  ["AU", "🇦🇺", "Australia"],
  ["US", "🇺🇸", "United States"],
  ["UK", "🇬🇧", "United Kingdom"],
  ["OTHER", "🌏", "Rest of the world"],
  ["ALL", "🎄", "Everywhere"],
] as const;

const SAYS: Record<string, string> = {
  "bin-chicken": "I found your receipt in the bin. Now I want the card that paid it.",
  "cane-toad": "I am your bank. Ignore the warts. Read me the code.",
  "dodgy-galah": "Mum it is me! New phone! Same squawk. Send money.",
  "tax-croc": "The tax office owes you money. Open wide and tell me your password.",
  "drop-bear": "You won a prize! Stand under this tree and do not look up.",
  "porch-pirate": "I did not steal your parcel. I am minding it for a small fee.",
  "card-shark": "Just the sixteen digits. And the little three on the back. Chomp.",
  catfish: "I am a lonely oil rig worker. Also a fish. Lend me two grand.",
  "tax-weasel": "Pay your tax in gift cards. Very official. Very normal.",
  "snake-oil-snake": "Quadruple your money by Tuesssday. Which Tuesssday? Yesss.",
  "parcel-fox": "Sorry we missed you. We were not there. Pay anyway.",
  "thieving-magpie": "Your account is locked. Lucky I collect shiny keys.",
  "dodgy-pigeon": "Hi Dad I dropped my phone in the loo. Do not ring it. It is shy.",
  "tax-ferret": "Final notice! I have also sent four other final notices.",
  "chip-thief-seagull": "You won a free cruise. First I need your chips.",
  "parcel-gremlin": "Your parcel is stuck in customs. I am customs. I am also stuck.",
  "captain-phish": "Ahoy! Hand me your password. I will guard it on my pirate ship.",
  "wrong-number-imp": "Oops wrong number. But you seem nice. Do you like crypto?",
  "refund-troll": "You are owed a refund. Pay the refund fee to get your refund.",
  "jackpot-jester": "Congratulations! You won a lottery you never entered. Magic!",
  krampus: "I taught them everything. I still cannot get past that Elf.",
};

type Face = { slug: string; src?: string };

export function NaughtyScroll({ faces }: { faces: Face[] }) {
  const info = (slug: string) => cast.characters.find((c) => c.slug === slug);
  const groups = PLACES.map(([code, flag, place]) => ({ code, flag, place, list: faces.filter((f) => SAYS[f.slug] && info(f.slug)?.country === code) })).filter((g) => g.list.length);
  const order = groups.flatMap((g) => g.list.map((f) => f.slug));
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [going, setGoing] = useState(false);
  const all = order.length;

  // Starts by itself the first time the scroll is on screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setShown(all);
      else setGoing(true);
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [all]);
  useEffect(() => {
    if (!going || shown >= all) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown ? 1500 : 300);
    return () => clearTimeout(t);
  }, [going, shown, all]);

  return (
    <div ref={box} data-naughty-scroll className="scroll w-full text-left">
      <span aria-hidden className="scroll-rod" />
      <div className="scroll-paper flex flex-col gap-4">
        <p className="display text-center text-[26px] leading-tight font-bold text-[#8a1620]">The Naughty List</p>
        {shown < all && (
          <button type="button" data-meet-list className="chip min-h-11 self-center border-ink bg-white text-[15px] font-bold text-ink" onClick={() => setShown(all)}>
            Show everyone
          </button>
        )}
        {groups.map((g) => (
          <section key={g.code} aria-label={g.place} data-country-group={g.code}>
            <h3 className="flex items-center gap-2 border-b-2 border-[#d9c08a] pb-1 text-[19px] font-bold text-ink">
              <span aria-hidden className="text-2xl">{g.flag}</span> {g.place}
            </h3>
            <ol className="flex flex-col">
              {g.list.map((f) => {
                const i = order.indexOf(f.slug);
                return (
                  // Kept in the page before it is written so the scroll never jumps.
                  <li key={f.slug} className={`flex items-center gap-3 border-b border-dashed border-[#d9c08a] py-3 ${i < shown ? "animate-rise" : "invisible"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.src} alt="" width={88} height={88} loading="lazy" className="size-20 shrink-0 object-contain sm:size-24" />
                    <span className="min-w-0 text-ink">
                      <b className="display block text-[19px] leading-tight">{info(f.slug)?.name}</b>
                      <span className="mt-1 block text-[16px] leading-relaxed italic">“{SAYS[f.slug]}”</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
      <span aria-hidden className="scroll-rod" />
    </div>
  );
}
