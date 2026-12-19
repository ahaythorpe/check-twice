// "What to do now" as a short checklist, for stressed people
// (a tester, 19 Dec: don't click, report, contact the courier through the official app).
import { BRANDS, type CheckResult } from "@/lib/brain";
import { plainWords } from "@/lib/plain-words";

export type NowStep = { key: "dont" | "real" | "report" | "paid"; title: string; detail: string };

type In = Pick<CheckResult, "verdict" | "brand"> & Partial<Pick<CheckResult, "scam_type">>;

// Scams that pretend to be a person, not a company: there is no real company to check with.
const PERSON = ["gift_card_or_crypto", "family_impersonation"];

export function nowChecklist(result: In): NowStep[] {
  if (result.verdict === "NICE") return [];
  const brand = result.brand ? BRANDS[result.brand] : undefined;
  const person = !!result.scam_type && PERSON.includes(result.scam_type);
  const steps: NowStep[] = [
    person
      ? { key: "dont", title: "Don't reply or send anything", detail: "No money. No gift card codes. Replying tells them your number is live." }
      : { key: "dont", title: "Don't tap the link or reply", detail: "Never pay. Replying tells them your number is live." },
    person
      ? { key: "real", title: "Call them on a number you already have", detail: "Not the number or chat this came from. Ask them if it is really them." }
      : brand
      ? { key: "real", title: `Check with the real ${brand.name.replace(/^the /, "")}`, detail: `Use ${brand.app}. Type it in yourself. Never use a link from the message.` }
      : { key: "real", title: "Contact the real company yourself", detail: "Use their official app or the number on your card or their website. Never one from the message." },
    { key: "report", title: "Report it", detail: "The Report it button below copies the summary for you." },
  ];
  if (result.verdict === "NAUGHTY") steps.push({ key: "paid", title: "Already tapped or paid? Call your bank now", detail: "Use the number on the back of your card." });
  return steps.map((s) => ({ ...s, title: plainWords(s.title), detail: plainWords(s.detail) }));
}
