// Show me how (Bella. 17 Dec): each step of the guide has its own Elf and the
// short instructions for doing it. The words for blocking and reporting are the
// same checked ones the Stop it list uses. No commas and no new numbers here.
import type { CheckResult } from "./brain";
import type { GuideStep } from "./elf-guide";
import { stopSteps } from "./stopit";

export interface How { face: string; elf: string; steps: string[]; links: { label: string; href: string }[] }

const ELF: Record<string, [face: string, name: string]> = {
  bank: ["globe-elf", "Country Elf"],
  freeze: ["globe-elf", "Country Elf"],
  close: ["detective-elf-au", "Detective Elf"],
  dont: ["detective-elf-au", "Detective Elf"],
  block: ["sheriff-elf", "Guide Elf"],
  report: ["sheriff-elf", "Guide Elf"],
  real: ["globe-elf", "Country Elf"],
  warn: ["nerd-elf", "Scribe Elf"],
};

export function howTo(result: CheckResult, step: GuideStep): How {
  const [face, elf] = ELF[step.key] ?? ELF.dont;
  const list = stopSteps(result);
  const block = list.find((s) => s.key === "block")?.how;
  const report = list.find((s) => s.key === "report");
  const steps: Record<string, string[]> = {
    bank: ["Turn your card over and find the phone number.", "Ring it yourself. Never use a number from the message.", step.line],
    freeze: ["Open your bank app.", "Find your card and choose lock or freeze.", "You can unlock it later."],
    close: ["Close the page or the tab.", "Do not type anything into it.", "Typed a password? Change it in the real app or website."],
    dont: ["Do not tap the link.", "Do not reply. Not even STOP.", "Leave the message there until you have reported it."],
    block: block ? [`iPhone: ${block.iphone}`, `Android: ${block.android}`] : [step.line],
    report: [report?.detail ?? step.line, "Open the official page below.", "Paste your summary and send it yourself."],
    real: ["Close the message.", step.line, "Ask them if the message was theirs."],
    warn: ["Copy the warning the Elf wrote.", "Open your family chat.", "Paste it and send it yourself."],
  };
  const links = [step.action, step.more, ...(step.key === "report" ? (report?.links ?? []) : [])].filter((a): a is { label: string; href: string } => !!a && !a.href.startsWith("#"));
  return { face, elf, steps: steps[step.key] ?? [step.line], links: links.filter((a, i) => links.findIndex((b) => b.href === a.href) === i) };
}
