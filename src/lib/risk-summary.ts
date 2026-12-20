// A big verdict badge and one plain line at the very top of a result (a tester, 20 Dec: lead with a big Likely scam badge)
// One plain sentence at the very top of a result (a tester, 20 Dec: "add a risk level summary above the result so older
// relatives understand it at a glance when it is forwarded").
import type { CheckResult } from "./brain";

export type RiskTone = "high" | "medium" | "low";

export function riskSummary(result: Pick<CheckResult, "verdict" | "score" | "flags">): { badge: string; level: string; line: string; tone: RiskTone } {
  const n = result.score?.signals.length ?? result.flags?.filter((f) => f.rule).length ?? 0;
  const signs = `${n} warning ${n === 1 ? "sign" : "signs"} found.`;
  if (result.verdict === "NAUGHTY") return { badge: "LIKELY SCAM", level: "HIGH RISK", line: n ? signs : "Treat it as a scam.", tone: "high" };
  if (result.verdict === "NOT_SURE") return { badge: "NOT SURE", level: "MEDIUM RISK", line: n ? `${signs} Check another way.` : "Not sure yet. Check another way.", tone: "medium" };
  return { badge: "LOOKS NICE", level: "LOW RISK", line: "No warning signs found.", tone: "low" };
}
