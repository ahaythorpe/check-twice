// The big line at the very top of a result (a tester, 18 Dec: "a big Do not pay / do not tap line at the
// top would help panicked users"). It says the one thing to NOT do, in words that fit the scam. A real
// message gets no line. A NOT SURE gets a calmer one.
import type { CheckResult } from "./brain";

export interface StopLine {
  line: string;
  tone: "stop" | "pause";
}

const BY_TYPE: Partial<Record<CheckResult["scam_type"], string>> = {
  code_theft: "DO NOT SHARE ANY CODE.",
  family_impersonation: "DO NOT SEND MONEY.",
  gift_card_or_crypto: "DO NOT SEND MONEY.",
  investment: "DO NOT SEND MONEY.",
  job_scam: "DO NOT REPLY. DO NOT PAY.",
  account_phishing: "DO NOT TAP. DO NOT LOG IN.",
  gov_impersonation: "DO NOT TAP. DO NOT SHARE DETAILS.",
};

export function stopLine(result: Pick<CheckResult, "verdict" | "scam_type">): StopLine | null {
  if (result.verdict === "NAUGHTY") return { line: BY_TYPE[result.scam_type] ?? "DO NOT TAP. DO NOT PAY.", tone: "stop" };
  if (result.verdict === "NOT_SURE") return { line: "STOP. CHECK ANOTHER WAY FIRST.", tone: "pause" };
  return null;
}
