// Can the Elf actually read this message? The rules are written for English.
// A message in another language or another script can carry every warning sign
// and trip none of them, so "nothing found" is not the same as "nothing there".
// (Tester note, 14 Dec 2026: a Japanese fake delivery text came back NICE.)
// When the Elf cannot read it, it says so and the verdict is NOT SURE at best.

// The most common English words. A real English sentence is full of them.
const COMMON = new Set(
  "a about after again all also am an and any are as at back be been before but by call can come could day did do does done dont down for from get go going good got had has have he hello help her here hey hi him his home how i if im in is it its just know late let like love me more my need new no not now of off ok okay on one or our out over please see she so some soon sorry still take text than thank thanks that the their them then there they this time to today tomorrow tonight too up us want was we well were what when where which who why will with work would yes you your".split(" "),
);

export interface Reading {
  readable: boolean; // false: not English enough for the rules to mean anything
  why?: "script" | "language";
}

export function reading(text: string): Reading {
  // Links and numbers say nothing about the language.
  const words = text.replace(/\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}\S*/gi, " ");
  const letters = [...words].filter((c) => /\p{L}/u.test(c));
  if (letters.length < 4) return { readable: true }; // a link or a code on its own: nothing to misread
  const latin = letters.filter((c) => /\p{Script=Latin}/u.test(c)).length;
  if (latin / letters.length < 0.6) return { readable: false, why: "script" };
  const tokens = words.toLowerCase().replace(/[’']/g, "").match(/[a-z]+/g) ?? [];
  if (tokens.length < 6) return { readable: true }; // too short to judge: treat as English
  const known = tokens.filter((t) => COMMON.has(t)).length;
  return known / tokens.length < 0.12 ? { readable: false, why: "language" } : { readable: true };
}

// Web addresses on endings that cost almost nothing and are used far more for
// scams than for real companies. A real company can use one, so this alone only
// means "not sure".
export const CHEAP_ENDINGS = ["top", "xyz", "click", "icu", "cyou", "buzz", "vip", "monster", "rest", "cfd", "sbs", "quest", "bond", "shop", "online", "live", "link", "work", "support", "help", "info", "site", "store", "club", "loan", "win"];
export const cheapEnding = (host: string): string | undefined => {
  const end = host.toLowerCase().split(".").pop() ?? "";
  return CHEAP_ENDINGS.includes(end) ? end : undefined;
};
