// Which of Bella's pictures to show where. The list of files that exist is
// written by scripts/art-manifest.mjs before every build, so a picture dropped
// into public/art/chatgpt/ shows up with no code change and the page never
// asks for a file that is not there.
import files from "./art-files.json";

const HAS = new Set(files as string[]);
export const hasArt = (path: string) => HAS.has(path);

// Characters by slug. Looked for in public/art/chatgpt first, then public/art, then the stickers.
export const CHARACTERS = {
  "aussie-santa": "Aussie Santa",
  santa: "Santa",
  "father-christmas": "Father Christmas",
  "world-santa": "Santa",
  "nerd-elf": "Nerd Elf",
  "detective-elf-au": "Detective Elf",
  "sheriff-elf": "Sheriff Elf",
  "postie-elf": "Postie Elf",
  "globe-elf": "Globe Elf",
  "bin-chicken": "Bin Chicken",
  "dodgy-galah": "Dodgy Galah",
  "drop-bear": "Drop Bear",
  "cane-toad": "Cane Toad",
  "porch-pirate": "Porch Pirate",
  "tax-croc": "Tax Croc",
  "card-shark": "Card Shark",
  catfish: "Catfish",
  "tax-weasel": "Tax Weasel",
  "snake-oil-snake": "Snake Oil Snake",
  "parcel-fox": "Parcel Fox",
  "thieving-magpie": "Thieving Magpie",
  "dodgy-pigeon": "Dodgy Pigeon",
  "tax-ferret": "Tax Ferret",
  "chip-thief-seagull": "Chip-Thief Seagull",
  "parcel-gremlin": "Parcel Gremlin",
  "captain-phish": "Captain Phish",
  "wrong-number-imp": "Wrong-Number Imp",
  "refund-troll": "Refund Troll",
  "jackpot-jester": "Jackpot Jester",
  krampus: "Krampus",
} as const;
export type CharacterSlug = keyof typeof CHARACTERS;

export function characterArt(slug: string): string | undefined {
  for (const dir of ["/art/chatgpt", "/art", "/art/sticker"]) for (const ext of ["png", "webp"]) if (HAS.has(`${dir}/${slug}.${ext}`)) return `${dir}/${slug}.${ext}`;
  return undefined;
}
// A villain's key in the brain is snake case (bin_chicken). Its picture is kebab case.
export const villainSlug = (key: string) => key.replace(/_/g, "-");

// The Nerd Elf reads the sources. Until Bella's picture arrives the Detective Elf stands in.
export const NERD_ELF_STAND_IN = "/art/elf-detective.png";
export const NERD_ELF_SRC = characterArt("nerd-elf") ?? NERD_ELF_STAND_IN;

// Bella's GIFs loop for ever as uploaded. On the page we use the play-once copy
// and, for people who prefer reduced motion, a still of the last frame
// (made by scripts/gif_once.py).
const SEAL_NAME = { NAUGHTY: "seal-naughty", NICE: "seal-nice", NOT_SURE: "seal-not-sure" } as const;
export type SealVerdict = keyof typeof SEAL_NAME;
export const gifOnce = (name: string) => `/art/gif/${name}-once.gif`;
export const gifStill = (name: string) => `/art/gif/${name}-still.png`;
export const sealOnce = (verdict: SealVerdict) => gifOnce(SEAL_NAME[verdict]);
export const sealStill = (verdict: SealVerdict) => gifStill(SEAL_NAME[verdict]);
// A chat bubble's looping seal (what iMessage gets) as its web copy: once, or still.
export function webGif(src: string, calm: boolean): string {
  const m = src.match(/^\/art\/gif\/([a-z-]+)\.gif$/);
  return m && hasArt(gifOnce(m[1])) ? (calm ? gifStill(m[1]) : gifOnce(m[1])) : src;
}
