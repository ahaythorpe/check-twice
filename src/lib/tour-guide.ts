// The tour guide on Home (Bella. 21 Dec: more character and country humour. an Aussie Bin Chicken. lead people to the agents).
// Each country's parcel villain shows you around. All the jokes live in data/jokes.json so one test covers every line.
import bank from "../../data/jokes.json";
import cast from "../../data/cast.json";
import { villainSlug } from "./art";
import { CASTS, type CastCountry } from "./villains";

const JOKES = bank.characters as Record<string, string[]>;
const TIPS = bank.tips as Record<string, string>;
export const { warm: WARM, bonus: BONUS, christmas: CHRISTMAS, checking: CHECKING } = bank;

export const jokesFor = (key: string): string[] => JOKES[villainSlug(key)] ?? [];
// What a villain says as it walks off a NICE result. It never claims what is or is not in the message: NICE is not a promise.
export const exitFor = (key: string): string => (bank.exits as Record<string, string>)[villainSlug(key)] ?? "";
// The last word: half way out it stops, looks back and says this (Bella. 21 Dec: better animation and funnier sayings).
export const partingFor = (key: string): string => (bank.parting as Record<string, string>)[villainSlug(key)] ?? "";
// How each one moves. Birds fly out. The toad hops. The long ones slither. Everyone else waddles.
export type Gait = "waddle" | "hop" | "slither" | "fly";
const GAITS: Record<string, Gait> = { "dodgy-galah": "fly", "thieving-magpie": "fly", "dodgy-pigeon": "fly", "chip-thief-seagull": "fly", "cane-toad": "hop", "drop-bear": "hop", "parcel-gremlin": "hop", "wrong-number-imp": "hop", "jackpot-jester": "hop", "snake-oil-snake": "slither", "tax-croc": "slither", catfish: "slither", "card-shark": "slither", "tax-weasel": "slither", "tax-ferret": "slither" };
export const gaitFor = (key: string): Gait => GAITS[villainSlug(key)] ?? "waddle";
const forCountry = (c: CastCountry) => jokesFor(CASTS[c].villains[0].key);
export const GUIDE_JOKES: Record<CastCountry, string[]> = { AU: forCountry("AU"), US: forCountry("US"), UK: forCountry("UK"), OTHER: forCountry("OTHER") };

// The plain tip behind a villain's trick, for Calm view, Reduce Motion and anyone who wants no jokes.
export function tipFor(key: string): string {
  const c = (cast.characters as { slug: string; group?: string }[]).find((x) => x.slug === villainSlug(key));
  return TIPS[c?.group ?? "parcel"] ?? TIPS.parcel;
}

// The lines shown while the Elf checks. The sniffing is done by whoever lives in your country.
export const checkingLines = (rascal: string) => CHECKING.map((l) => l.replace("{rascal}", rascal));

export const isChristmas = (d: Date) => d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 25); // local date
