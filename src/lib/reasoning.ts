// What each Elf actually did on this check. in order (a tester. 18 Dec: "the actual thinking
// process is quite hidden and very sudden"). Every line is read from the real result.
import type { CheckResult } from "./brain";
import { COUNTRY_NAME } from "./country";

export interface Thought { face: string; who: string; line: string }

type Checked = Pick<CheckResult, "verdict" | "score" | "country">;
const STAMP = { NAUGHTY: "NAUGHTY", NOT_SURE: "NOT SURE", NICE: "NICE" } as const;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function reasoning(result: Checked): Thought[] {
  const signals = result.score?.signals ?? [];
  const found: Thought[] = signals.slice(0, 4).map((s) => ({ face: "detective-elf-au", who: "Detective Elf", line: `${cap(s.label)} ${s.points ? `(+${s.points})` : "(a clue)"}` }));
  const none = result.verdict === "NICE" ? "Looked for the warning signs and found none" : "Could not find enough to be sure";
  const total = result.score?.total ?? 0;
  return [
    { face: "postie-elf", who: "Front Door", line: "Read your message" },
    ...(found.length ? found : [{ face: "detective-elf-au", who: "Detective Elf", line: none }]),
    { face: "globe-elf", who: "Country Elf", line: result.country && result.country !== "OTHER" ? `Picked the report line for ${COUNTRY_NAME[result.country]}` : "Picked your part of the world" },
    { face: "sheriff-elf", who: "Stamp Elf", line: result.score ? `${total} points so the stamp is ${STAMP[result.verdict]}` : `The stamp is ${STAMP[result.verdict]}` },
  ];
}
