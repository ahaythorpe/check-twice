// Can the Elf actually read this message? The rules are written for English.
// A message in another language or another script can carry every warning sign
// and trip none of them, so "nothing found" is not the same as "nothing there".
// (Tester note, 14 Dec 2026: a Japanese fake delivery text came back NICE.)
// When the Elf cannot read it, it says so and the verdict is NOT SURE at best.

// The most common English words. A real English sentence is full of them.
const COMMON = new Set(
  "a about after again all also am an and any are as at back be been before but by call can come could day did do does done dont down for from get go going good got had has have he hello help her here hey hi him his home how i if im in is it its just know late let like love me more my need new no not now of off ok okay on one or our out over please see she so some soon sorry still take text than thank thanks that the their them then there they this time to today tomorrow tonight too up us want was we well were what when where which who why will with work would yes you your".split(" "),
);

import world from "../../data/world-signs.json";

export interface Reading {
  readable: boolean; // false: not English enough for the rules to mean anything
  why?: "script" | "language";
  language?: string; // the Language Elf's best name for it ("Japanese", "Spanish"), when it can tell
}

// Scripts that belong to one language or a small family.
const SCRIPTS: [RegExp, string][] = [
  [/[\p{Script=Hiragana}\p{Script=Katakana}]/u, "Japanese"],
  [/\p{Script=Hangul}/u, "Korean"],
  [/\p{Script=Han}/u, "Chinese"],
  [/\p{Script=Cyrillic}/u, "Russian"],
  [/[\u0679\u0688\u0691\u06BA\u06D2]/u, "Urdu"], // letters Arabic and Persian do not use
  [/[\u067E\u0686\u0698\u06AF\u06CC\u06A9]/u, "Persian or Dari"], // pe che zhe gaf and the Persian ye and kaf (@rafatsayed180. 17 Dec: Dari was called Arabic)
  [/\p{Script=Arabic}/u, "Arabic"],
  [/\p{Script=Devanagari}/u, "Hindi"],
  [/\p{Script=Thai}/u, "Thai"],
  [/\p{Script=Greek}/u, "Greek"],
  [/\p{Script=Hebrew}/u, "Hebrew"],
];
const EVERYDAY = world.everyday as Record<string, string[]>;

// Which Latin-script language this most looks like, from its commonest words.
function latinLanguage(tokens: string[]): string | undefined {
  let best: string | undefined;
  let bestHits = 1; // needs at least two of its everyday words
  for (const [name, words] of Object.entries(EVERYDAY)) {
    const hits = tokens.filter((t) => words.includes(t)).length;
    if (hits > bestHits) [best, bestHits] = [name, hits];
  }
  return best;
}

export function reading(text: string): Reading {
  // Links and numbers say nothing about the language.
  const words = text.replace(/\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}\S*/gi, " ");
  const letters = [...words].filter((c) => /\p{L}/u.test(c));
  if (letters.length < 4) return { readable: true }; // a link or a code on its own: nothing to misread
  const latin = letters.filter((c) => /\p{Script=Latin}/u.test(c)).length;
  if (latin / letters.length < 0.6) return { readable: false, why: "script", language: SCRIPTS.find(([re]) => re.test(words))?.[1] };
  const tokens = words.toLowerCase().replace(/[’']/g, "").match(/\p{L}+/gu) ?? [];
  if (tokens.length < 6) return { readable: true }; // too short to judge: treat as English
  const known = tokens.filter((t) => COMMON.has(t)).length;
  return known / tokens.length < 0.12 ? { readable: false, why: "language", language: latinLanguage(tokens) } : { readable: true };
}

// Language Elf: the same tricks, spotted in the message's own language.
export type WorldSign = "parcel" | "pay" | "account" | "verify" | "secret" | "prize" | "urgent";
const SIGNS = world.languages as Record<string, Record<WorldSign, string[]>>;
export const LANGUAGES_READ = Object.keys(SIGNS);

// The warning words found, each with the exact word from the message. Empty when
// the language is not one of the ten, or nothing matched.
export function worldSigns(text: string, language: string | undefined): Partial<Record<WorldSign, string>> {
  const pack = language ? SIGNS[language] : undefined;
  if (!pack) return {};
  const lower = text.toLowerCase();
  const found: Partial<Record<WorldSign, string>> = {};
  for (const [sign, words] of Object.entries(pack) as [WorldSign, string[]][]) {
    const hit = words.find((w) => lower.includes(w));
    if (hit) found[sign] = text.slice(lower.indexOf(hit), lower.indexOf(hit) + hit.length);
  }
  return found;
}

// Web addresses on endings that cost almost nothing and are used far more for
// scams than for real companies. A real company can use one, so this alone only
// means "not sure".
export const CHEAP_ENDINGS = ["top", "xyz", "click", "icu", "cyou", "buzz", "vip", "monster", "rest", "cfd", "sbs", "quest", "bond", "shop", "online", "live", "link", "work", "support", "help", "info", "site", "store", "club", "loan", "win"];
export const cheapEnding = (host: string): string | undefined => {
  const end = host.toLowerCase().split(".").pop() ?? "";
  return CHEAP_ENDINGS.includes(end) ? end : undefined;
};
