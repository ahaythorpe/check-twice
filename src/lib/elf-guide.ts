// The Elf Guide (v3.6.2). The Plan Elf now walks you through what to do. one
// step at a time. It asks two yes or no questions first (did you tap the link?
// did you pay or share a code?) and builds your path from the answers. Each
// step has one real action for your country. When every step is done the Elf
// catches your region's villain. Pure and instant: no AI key. no fetch. never
// touches the Linq webhook.
import { BRANDS, contactFor, type CheckResult } from "./brain";
import type { Country } from "./country";
import { agentFor, SAY_TO_BANK, telHref } from "./agents";
import { characterArt } from "./art";
import { plainWords } from "./plain-words";

type About = Pick<CheckResult, "verdict" | "scam_type" | "brand" | "country">;

export const GUIDE_PURPOSE = "The Elf goes step by step with you until this scam is stopped.";

export interface GuideQuestion { id: "tapped" | "paid"; ask: string; why: string }
export const GUIDE_QUESTIONS: GuideQuestion[] = [
  { id: "tapped", ask: "Did you tap the link or reply?", why: "So the Elf knows if your phone or password needs care." },
  { id: "paid", ask: "Did you pay or share a code or card number?", why: "If yes your bank comes first." },
];

export interface GuideAnswers { tapped?: boolean; paid?: boolean }
export interface GuideAction { label: string; href: string }
export interface GuideStep { key: string; title: string; line: string; action?: GuideAction; more?: GuideAction; urgent?: boolean } // an href that starts with #stop-row- opens that row of the Stop it list

export interface Villain { slug: string; name: string; src?: string; caught: string }
const VILLAINS: Record<Country, { slug: string; name: string }> = {
  AU: { slug: "bin-chicken", name: "Bin Chicken" },
  US: { slug: "porch-pirate", name: "Porch Pirate" },
  UK: { slug: "chip-thief-seagull", name: "Chip-Thief Seagull" },
  OTHER: { slug: "krampus", name: "Krampus" },
};

export function regionVillain(country: Country = "AU"): Villain {
  const v = VILLAINS[country] ?? VILLAINS.OTHER;
  return { ...v, src: characterArt(v.slug), caught: `Caught! The ${v.name} is in the net.` };
}

export function guideSteps(about: About, answers: GuideAnswers): GuideStep[] {
  if (about.verdict === "NICE") return [];
  const country = about.country ?? "AU";
  const agent = agentFor(country);
  const brand = about.brand ? BRANDS[about.brand] : undefined;
  const place = agent.report.places[0];
  const call = country === "AU" ? contactFor(about.brand)?.call : undefined; // the checked numbers are Australian
  const steps: GuideStep[] = [];

  if (answers.paid) {
    steps.push({
      key: "bank",
      urgent: true,
      title: "Call your bank now",
      line: `Use the number on the back of your card. Say "${SAY_TO_BANK}"`,
      action: { label: "Find my bank's number", href: "#stop-row-paid" },
      ...(agent.help ? { more: { label: `Free help: ${agent.help.name}`, href: telHref(agent.help.phone) } } : {}),
    });
    steps.push({ key: "freeze", urgent: true, title: "Freeze your card", line: "Open your bank app and lock the card. You can unlock it later." });
  }
  if (answers.tapped) {
    steps.push({ key: "close", title: "Close that page", line: "Do not type anything else into it. If you typed a password change it on the real site or app." });
  } else {
    steps.push({ key: "dont", title: "Leave the link alone", line: "Do not tap it or reply. A reply tells them your number is live." });
  }
  steps.push({ key: "block", title: "Block the sender", line: "Press and hold the message. Then tap Block or Report junk.", action: { label: "How to block", href: "#stop-row-block" } });
  steps.push({
    key: "report",
    title: "Report it",
    line: agent.report.when,
    ...(place ? { action: { label: `Open ${place.name}`, href: place.url } } : {}),
  });
  steps.push({
    key: "real",
    title: brand ? `Check with the real ${brand.name.replace(/^the /, "")}` : "Check with the real company",
    line: brand ? `Use ${brand.official}. Type it in yourself.` : "Find their real app or number yourself. Never use one from the message.",
    ...(call ? { action: { label: `Call ${call}`, href: telHref(call) } } : {}),
  });
  steps.push({ key: "warn", title: "Warn your family", line: "The Elf wrote it for you. Copy it or share it." });
  return steps.map((s) => ({ ...s, title: plainWords(s.title), line: plainWords(s.line) }));
}
