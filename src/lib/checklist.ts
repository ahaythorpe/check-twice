// The checklist a person copies and sends to family (v3.12.0. a tester on 16 Dec).
// Plain text so it pastes into any chat. It never carries a link from the scam:
// only the official places to report it and our own page.
import { LABELS, stripLinks, type CheckResult } from "./brain";
import { plainWords } from "./plain-words";
import { regionVillain } from "./elf-guide";
import { SCAM_WORDS, stopSteps } from "./stopit";

export const CHECKLIST_HOME = "https://check-twice.vercel.app";

export function familyChecklist(result: Pick<CheckResult, "verdict" | "scam_type" | "brand" | "country" | "next_step" | "score">): string {
  if (result.verdict === "NICE") return "";
  const what = result.scam_type === "none" ? "" : ` Looks like a ${LABELS[result.scam_type].replace(/^attempt/, "scam attempt")}.`;
  const steps = stopSteps(result)
    .filter((s) => s.key !== "warn")
    .map((s) => {
      if (s.key === "report") return `[ ] ${[s.title, ...(s.links ?? []).map((l) => `${l.label} ${l.href}`)].join("\n    ")}`;
      return s.key === "real" || s.key === "paid" ? `[ ] ${s.title.replace(/[^?.]$/, "$&.")} ${s.detail}` : `[ ] ${s.title}`;
    });
  const signs = (result.score?.signals ?? []).slice(0, 4).map((x) => `- ${stripLinks(x.label)}`);
  return [
    `Scam check: ${result.verdict === "NAUGHTY" ? "NAUGHTY" : "NOT SURE"}.${plainWords(what)}`,
    `Do this now: ${result.next_step}`,
    `Checklist:\n${steps.join("\n")}`,
    ...(signs.length ? [`What gave it away:\n${signs.join("\n")}`] : []),
    `A second opinion. Not a guarantee. Check your own message: ${CHECKLIST_HOME}`,
  ].join("\n\n");
}

// The short warning the Plan Elf writes for the family chat (v3.16.4). Your region's villain is in it. The scam's link never is.
export function familyNote(result: Pick<CheckResult, "scam_type" | "country" | "villain">): string {
  const kind = result.scam_type === "none" ? "a dodgy text" : `a fake ${SCAM_WORDS[result.scam_type]} text`;
  const villain = result.villain?.name ?? regionVillain(result.country ?? "AU").name;
  return plainWords(`Heads up family. I got ${kind} today. Classic ${villain}. If you get one do not tap the link. Block it and report it. Checked with Check Twice.`);
}
