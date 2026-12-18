// Which 3D villain appears and what it snatches. from the check itself.
import type { CheckResult } from "./brain";

const BIRDS = /chicken|pigeon|galah|seagull|magpie/;
const COLOURS: Record<string, number> = { bin_chicken: 0xf2efe6, dodgy_pigeon: 0x8e93a3, dodgy_galah: 0xe06f95, chip_thief_seagull: 0xf4f4f8, thieving_magpie: 0x2e2e38, porch_pirate: 0x6b6f78, parcel_fox: 0xd9702b, parcel_gremlin: 0x5aa05a, cane_toad: 0x7d8a3a, drop_bear: 0x8a7a6a };

export function heist(result: Pick<CheckResult, "scam_type" | "villain">) {
  const key = (result.villain?.key ?? "").replace(/-/g, "_");
  const loot = result.scam_type === "parcel_fee" ? ("parcel" as const) : result.scam_type === "prize" ? ("gift" as const) : ("money" as const);
  const what = loot === "parcel" ? "parcel" : loot === "gift" ? "prize" : "money";
  const who = result.villain?.name ?? "A sneaky scammer";
  return { loot, what, who, sneak: BIRDS.test(key) || !key ? ("bird" as const) : ("beast" as const), colour: COLOURS[key] ?? 0x8e8e9a };
}
