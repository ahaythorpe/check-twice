// The five Elf agents and what each one did on a check (v3.16.3 Ask the Elf).
// Bella: the app has agents but nobody can see that. Every step here is read
// from the real result. Shared by the web and iMessage.
import type { CheckResult } from "./brain";
import { COUNTRY_NAME } from "./country";

export const ELF_AGENTS = [
  { id: "door", face: "postie-elf", name: "Front Door", does: "Takes your text or screenshot" },
  { id: "detective", face: "detective-elf-au", name: "Detective Elf", does: "Finds the warning signs" },
  { id: "country", face: "globe-elf", name: "Country Elf", does: "Picks your country's report line and bank" },
  { id: "guide", face: "sheriff-elf", name: "Guide Elf", does: "Walks you through what to do" },
  { id: "reply", face: "nerd-elf", name: "Scribe Elf", does: "Writes your answer in plain words" },
] as const;

export interface TraceStep { id: (typeof ELF_AGENTS)[number]["id"]; name: string; did: string; does: string }
type Checked = Pick<CheckResult, "verdict" | "score" | "country">;

export function agentTrace(result: Checked): TraceStep[] {
  const n = result.score?.signals.length ?? 0;
  const nice = result.verdict === "NICE";
  const did = {
    door: "read it",
    detective: n ? `found ${n} ${n === 1 ? "sign" : "signs"}` : nice ? "found no signs" : "could not be sure",
    country: result.country && result.country !== "OTHER" ? `picked ${COUNTRY_NAME[result.country]}` : "picked your part of the world",
    guide: nice ? "had nothing to stop" : "wrote your steps",
    reply: "sent",
  };
  return ELF_AGENTS.map((a) => ({ id: a.id, name: a.name, does: a.does, did: did[a.id] }));
}

export const traceLine = (result: Checked) => agentTrace(result).map((s) => `${s.name.replace(/ Elf$/, "")} ${s.did}`);
export const CHECKED_BY = "Checked by 5 Elf agents";
