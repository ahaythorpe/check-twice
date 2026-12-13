// The Scam Squad (docs/PRD.md, Update 4): cartoon Aussie villains, one per kind
// of trick. They are cute, never scary, and never stand for a real person or
// group. One joins per release: only villains with live: true are named yet.
import type { ScamType } from "./brain";

export interface Villain {
  key: "bin_chicken" | "dodgy_galah" | "drop_bear" | "cane_toad";
  name: string;
  trick: string; // "Classic Bin Chicken trick"
  excuse: string; // what they say when caught (web only)
  // The "caught" sticker: a file in public/art/sticker/. Left out until Bella has
  // drawn it, and then nothing is shown or sent for that villain.
  sticker?: string;
}

interface SquadMember extends Villain {
  types: ScamType[];
  joins: string; // the release they join in
  live: boolean;
}

export const SCAM_SQUAD: SquadMember[] = [
  {
    key: "bin_chicken",
    name: "Bin Chicken",
    trick: "Classic Bin Chicken trick",
    excuse: "I only wanted a chip.",
    types: ["parcel_fee", "toll_fine"],
    joins: "v2.1.0",
    live: true,
  },
  {
    key: "dodgy_galah",
    name: "Dodgy Galah",
    trick: "Classic Dodgy Galah trick",
    excuse: "Mum, it's me, your favourite galah.",
    types: ["family_impersonation"],
    joins: "v3.1.0",
    live: false,
  },
  {
    key: "drop_bear",
    name: "Drop Bear",
    trick: "Classic Drop Bear trick",
    excuse: "I dropped in to offer you a job.",
    types: ["job_scam", "gift_card_or_crypto", "prize"],
    joins: "v4.1.0",
    live: false,
  },
  {
    key: "cane_toad",
    name: "Cane Toad",
    trick: "Classic Cane Toad trick",
    excuse: "",
    types: ["gov_impersonation", "account_phishing", "code_theft"],
    joins: "v5.1.0",
    live: false,
  },
];

export function villainFor(type: ScamType): Villain | undefined {
  const v = SCAM_SQUAD.find((m) => m.live && m.types.includes(type));
  return v && { key: v.key, name: v.name, trick: v.trick, excuse: v.excuse, ...(v.sticker ? { sticker: v.sticker } : {}) };
}
