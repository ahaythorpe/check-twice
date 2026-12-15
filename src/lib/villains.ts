// The cast: good versus bad for each country (data/cast.json). Every country
// has its own Santa. its own Elf. and five villains: one per kind of scam.
// Australia has the Bin Chicken and friends. The US. the UK and the rest of
// the world ("OTHER") each have a line-up whose jokes land there. They are
// cute. never scary. and never stand for a real person or group.
import cast from "../../data/cast.json";
import type { ScamType } from "./brain";

export type CastCountry = "AU" | "US" | "UK" | "OTHER";
interface Character { slug: string; country: string; role: string; name: string; group?: string; scam_types?: string[] }
const CHARACTERS = cast.characters as Character[];
const PHRASES = cast.phrases as { character: string; kind: string; text: string }[];
const lines = (slug: string, kind: string) => PHRASES.filter((p) => p.character === slug && p.kind === kind).map((p) => p.text);

export interface Villain {
  key: string; // the character's slug. also the name of its picture
  name: string;
  trick: string; // "Classic Bin Chicken trick"
  excuse: string; // what it says when caught (the first of its lines)
  excuses?: string[]; // all of its lines. The page picks one at random
  sticker?: string; // an older sticker file in public/art/sticker. if one was drawn
}

export interface Cast {
  country: CastCountry;
  santa: { slug: string; name: string; comebacks: string[] };
  elf: { slug: string; name: string };
  villains: (Villain & { types: ScamType[] })[];
}

function build(country: CastCountry): Cast {
  const mine = CHARACTERS.filter((c) => c.country === country);
  const santa = mine.find((c) => c.role === "santa")!;
  const elf = mine.find((c) => c.role === "elf")!;
  return {
    country,
    santa: { slug: santa.slug, name: santa.name, comebacks: lines(santa.slug, "comeback") },
    elf: { slug: elf.slug, name: elf.name },
    villains: mine
      .filter((c) => c.role === "villain")
      .map((c) => {
        const excuses = lines(c.slug, "excuse");
        return { key: c.slug, name: c.name, trick: `Classic ${c.name} trick`, excuse: excuses[0] ?? "", excuses, types: (c.scam_types ?? []) as ScamType[] };
      }),
  };
}
// Krampus: the guest boss of every Scam Squad. He is on the home page in every theme.
export const KRAMPUS = { slug: "krampus", name: "Krampus", brags: lines("krampus", "excuse") };
export const CASTS: Record<CastCountry, Cast> = { AU: build("AU"), US: build("US"), UK: build("UK"), OTHER: build("OTHER") };
export const castFor = (country: CastCountry = "AU") => CASTS[country];

// Kept for older imports: Australia's villains and everyone else's.
export const SCAM_SQUAD = CASTS.AU.villains.map((v) => ({ ...v, live: true }));
export const ABROAD_SQUAD = CASTS.US.villains.map((v) => ({ ...v, live: true }));

export function villainFor(type: ScamType, country: CastCountry = "AU"): Villain | undefined {
  const v = CASTS[country].villains.find((m) => m.types.includes(type));
  return v && { key: v.key, name: v.name, trick: v.trick, excuse: v.excuse, excuses: v.excuses };
}
