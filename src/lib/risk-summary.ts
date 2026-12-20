// One plain sentence at the very top of a result (a tester, 20 Dec: "add a risk level summary above the result so older
// relatives understand it at a glance when it is forwarded").
import type { CheckResult } from "./brain";

export type RiskTone = "high" | "medium" | "low";

export function riskSummary(result: Pick<CheckResult, "verdict" | "score" | "flags">): { level: string; line: string; tone: RiskTone } {
  const n = result.score?.signals.length ?? result.flags?.filter((f) => f.rule).length ?? 0;
  const signs = `${n} warning ${n === 1 ? "sign" : "signs"} found.`;
  if (result.verdict === "NAUGHTY") return { level: "HIGH RISK", line: n ? signs : "Treat it as a scam.", tone: "high" };
  if (result.verdict === "NOT_SURE") return { level: "MEDIUM RISK", line: n ? `${signs} Check another way.` : "Not sure yet. Check another way.", tone: "medium" };
  return { level: "LOW RISK", line: "No warning signs found.", tone: "low" };
}
