// "What to do now" as a short checklist, for stressed people
// (a tester, 19 Dec: don't click, report, contact the courier through the official app).
import { BRANDS, type CheckResult } from "@/lib/brain";
import { plainWords } from "@/lib/plain-words";

export type NowStep = { key: "dont" | "real" | "report" | "paid"; title: string; detail: string };

type In = Pick<CheckResult, "verdict" | "brand">;

export function nowChecklist(result: In): NowStep[] {
  if (result.verdict === "NICE") return [];
  const brand = result.brand ? BRANDS[result.brand] : undefined;
  const steps: NowStep[] = [
    { key: "dont", title: "Don't tap the link or reply", detail: "Never pay. Replying tells them your number is live." },
    brand
      ? { key: "real", title: `Check with the real ${brand.name.replace(/^the /, "")}`, detail: `Use ${brand.app}. Type it in yourself. Never use a link from the message.` }
      : { key: "real", title: "Contact the real company yourself", detail: "Use their official app or the number on your card or their website. Never one from the message." },
    { key: "report", title: "Report it", detail: "The Report it button below copies the summary for you." },
  ];
  if (result.verdict === "NAUGHTY") steps.push({ key: "paid", title: "Already tapped or paid? Call your bank now", detail: "Use the number on the back of your card." });
  return steps.map((s) => ({ ...s, title: plainWords(s.title), detail: plainWords(s.detail) }));
}
