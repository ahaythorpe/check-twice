"use client";
// The Naughty List as a row of the naughty characters (Bella. 20 Dec: move it before the phone and just have the list of
// naughty characters). This theme's villains and Krampus their boss. A tap goes to the full Naughty List.
import Link from "next/link";
import { castFor, KRAMPUS } from "@/lib/villains";
import { CharacterArt } from "./CharacterArt";
import { useTheme } from "./CountryPill";

export function NaughtyCast() {
  const cast = castFor(useTheme() ?? "OTHER");
  const bad = [...cast.villains.map((v) => ({ slug: v.key, name: v.name })), { slug: KRAMPUS.slug, name: KRAMPUS.name }];
  return (
    <section data-naughty-cast aria-labelledby="naughty-heading" className="flex w-full max-w-xl flex-col items-center gap-1.5 rounded-3xl bg-[#fbefc9] px-3 py-3 text-ink ring-2 ring-[#d9c08a]">
      <h2 id="naughty-heading" className="display text-[1.25rem] leading-tight font-bold">
        The Naughty List
      </h2>
      <ul className="flex flex-wrap items-start justify-center gap-x-2 gap-y-1">
        {bad.map((c) => (
          <li key={c.slug} className="flex w-[4.6rem] flex-col items-center text-center">
            <CharacterArt slug={c.slug} name={c.name} size={56} />
            <span className="text-[12px] leading-tight font-bold">{c.name}</span>
          </li>
        ))}
      </ul>
      <Link href="/wall" className="green-btn no-underline">
        See the full list
      </Link>
    </section>
  );
}
