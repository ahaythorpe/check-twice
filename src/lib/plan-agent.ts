// The Plan Elf (v3.6 Elf Agent): after a NAUGHTY or NOT SURE verdict the Elf
// runs three visible tool steps (read the message. check the country. find the
// bank line) and hands back a short numbered plan. Pure and instant: it reuses
// the checked country and bank data in data/agents. so it needs no AI key and
// never touches the Linq webhook.
import { BRANDS, type CheckResult } from "./brain";
import { COUNTRY_NAME } from "./country";
import { agentFor } from "./agents";
import { plainWords } from "./plain-words";
import { SCAM_WORDS, stopSteps, type StopStep } from "./stopit";

export interface AgentTool { id: "read" | "country" | "bank"; label: string; found: string }
export interface PlanItem { key: StopStep["key"]; title: string; line: string; href?: string; linkLabel?: string }
export interface ElfPlan { intro: string; tools: AgentTool[]; plan: PlanItem[] }

type About = Pick<CheckResult, "verdict" | "scam_type" | "brand" | "country">;

const short = (s: string) => s.split(/(?<=\.)\s/)[0]; // the first sentence only

export function planAgent(about: About, opts: { paid?: boolean } = {}): ElfPlan | undefined {
  const steps = stopSteps(about);
  if (!steps.length) return undefined;
  const country = about.country ?? "AU";
  const agent = agentFor(country);
  const brand = about.brand ? BRANDS[about.brand]?.name.replace(/^the /, "") : undefined;
  const kind = SCAM_WORDS[about.scam_type ?? "none"] ?? "scam";
  const place = agent.report.places[0];

  const tools: AgentTool[] = [
    { id: "read", label: "Read the message", found: brand ? `A fake ${kind} text pretending to be ${brand}` : `Looks like a ${kind} text` },
    { id: "country", label: "Check where you are", found: country === "OTHER" ? "Outside Australia the US and the UK" : `${COUNTRY_NAME[country]}. Report at ${place?.name ?? "your fraud line"}` },
    { id: "bank", label: "Find your bank fraud line", found: agent.banks.length ? `${agent.banks.length} bank lines checked on their own sites` : "Use the number on the back of your card" },
  ];

  const order: StopStep["key"][] = opts.paid ? ["paid", "dont", "block", "report", "real"] : ["dont", "block", "report", "real", "paid"];
  const byKey = new Map(steps.map((s) => [s.key, s]));
  const plan: PlanItem[] = order
    .map((k) => byKey.get(k))
    .filter((s): s is StopStep => Boolean(s))
    .map((s) => {
      const link = s.links?.[0];
      const line =
        s.key === "paid" ? (opts.paid ? "Call your bank now on the number on your card." : "Call your bank on the number on your card.")
        : s.key === "report" ? `${agent.report.when} The summary to paste is below.`
        : short(s.detail);
      return { key: s.key, title: s.title, line, ...(link ? { href: link.href, linkLabel: link.label } : {}) };
    });

  const intro = about.verdict === "NAUGHTY" ? "Here is your plan. Do step 1 now." : "Not sure is still worth a plan. Start with step 1.";
  return {
    intro: plainWords(intro),
    tools: tools.map((t) => ({ ...t, label: plainWords(t.label), found: plainWords(t.found) })),
    plan: plan.map((p) => ({ ...p, title: plainWords(p.title), line: plainWords(p.line) })),
  };
}
