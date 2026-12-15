"use client";
// This country's Scam Squad on the home page: the five villains the Elf is
// after. one per kind of scam. with that country's Santa keeping watch.
import { useEffect, useState } from "react";
import { castFor, KRAMPUS } from "@/lib/villains";
import { CharacterArt } from "./CharacterArt";
import { useTheme } from "./CountryPill";

const TRICK: Record<string, string> = { parcel: "Fake parcel fees", bank: "Bank and PIN scams", family: "“Hi Mum” new number scams", tax: "Fake tax refunds", prize: "Fake jobs and prizes" };

export function VillainRow() {
  const cast = castFor(useTheme() ?? "OTHER");
  return (
    <section aria-labelledby="villain-heading" data-villain-row className="flex w-full max-w-xl flex-col gap-3">
      <h2 id="villain-heading" className="display sticker text-center text-[1.7rem] leading-tight font-bold">
        Who the Elf is after
      </h2>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {cast.villains.map((v) => (
          <li key={v.key} className="card flex flex-col items-center gap-1.5 !p-3 text-center">
            <CharacterArt slug={v.key} name={v.name} size={84} />
            <span className="display text-[16px] leading-tight font-bold">{v.name}</span>
            <span className="text-[12px] leading-snug text-muted">{TRICK[(v as { group?: string }).group ?? ""] ?? TRICK[groupOf(v.types)]}</span>
          </li>
        ))}
        <li className="card flex flex-col items-center gap-1.5 !p-3 text-center ring-2 ring-gold">
          <CharacterArt slug={cast.santa.slug} name={cast.santa.name} size={84} />
          <span className="display text-[16px] leading-tight font-bold">{cast.santa.name}</span>
          <span className="text-[12px] leading-snug text-muted">Stamps them all NAUGHTY</span>
        </li>
      </ul>
      <KrampusCard santa={cast.santa.name} />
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
