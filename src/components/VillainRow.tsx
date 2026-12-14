"use client";
// This country's Scam Squad on the home page: the five villains the Elf is
// after. one per kind of scam. with that country's Santa keeping watch.
import { castFor } from "@/lib/villains";
import { CharacterArt } from "./CharacterArt";
import { useCountry } from "./CountryPill";

const TRICK: Record<string, string> = { parcel: "Fake parcel fees", bank: "Bank and PIN scams", family: "“Hi Mum” new number scams", tax: "Fake tax refunds", prize: "Fake jobs and prizes" };

export function VillainRow() {
  const cast = castFor(useCountry() ?? "AU");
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
