// Country agents: for each country, where to report and how to reach your bank
// (data/agents/au.json, us.json, uk.json, other.json). Every number and link in
// those files was read on the official site saved next to it. A bank we could
// not confirm is left out and falls back to "the number on the back of your card".
import au from "../../data/agents/au.json";
import us from "../../data/agents/us.json";
import uk from "../../data/agents/uk.json";
import other from "../../data/agents/other.json";
import type { Country } from "./country";

export interface Bank { id: string; name: string; aliases: string[]; fraud: string; note?: string; abroad?: string; freeze?: string; source: string; freeze_source?: string; checked: string }
export interface ReportPlace2 { name: string; label: string; url: string; phone?: string; source: string; checked: string }
export interface Agent { country: string; name: string; report: { when: string; forward: string | null; places: ReportPlace2[] }; banks: Bank[]; unconfirmed: string[]; help?: { name: string; phone: string; url: string } }

export const AGENTS: Record<Country, Agent> = { AU: au as Agent, US: us as Agent, UK: uk as Agent, OTHER: other as Agent };
export const OTHER_AGENT = other as Agent;
export const agentFor = (country: Country = "AU") => AGENTS[country];
export const ALL_BANKS: (Bank & { country: Country })[] = (["AU", "US", "UK"] as const).flatMap((c) => AGENTS[c].banks.map((b) => ({ ...b, country: c })));

// A bank named in a short reply ("ANZ", "wells fargo", "my bank is HSBC").
export function bankNamed(text: string): (Bank & { country: Country }) | undefined {
  const t = ` ${text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim()} `;
  if (t.length > 42) return undefined; // a short answer, never a forwarded message
  return ALL_BANKS.find((b) => [b.name, ...b.aliases].some((n) => t.includes(` ${n.toLowerCase()} `)));
}

// A bank we know of but could not confirm ("Lloyds"). It gets the Other bank steps, never a guess.
export function unconfirmedBankNamed(text: string): boolean {
  const t = ` ${text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim()} `;
  if (t.length > 42) return false;
  return (["AU", "US", "UK"] as const).some((c) => AGENTS[c].unconfirmed.some((n) => t.includes(` ${n.toLowerCase().replace(/ bank$/, "")} `)));
}

// A phone number as a tel: link target. "0044 ..." and "+44 ..." both dial from abroad.
export function telHref(number: string): string {
  const digits = number.replace(/[^\d+]/g, "").replace(/^00/, "+");
  return `tel:${digits}`;
}

export const OTHER_BANK = "Call the number on the back of your card. Do not use a number from the message.";
export const SAY_TO_BANK = "I think I have been scammed. Please stop my card and check my account.";

// What to do if you already paid. Plain words for the chat (numbers written plain so the phone makes them tappable).
export function bankReply(bank: Bank | undefined): string {
  if (!bank) return `🏦 ${OTHER_BANK} Say: "${SAY_TO_BANK}" Then reply 1 to report it and 3 to warn family.`;
  const lines = [`🏦 ${bank.name}. Call ${bank.fraud} now.${bank.note ? ` ${bank.note}` : ""}`, `Say: "${SAY_TO_BANK}"`];
  if (bank.abroad) lines.push(`From overseas call ${bank.abroad}.`);
  if (bank.freeze) lines.push(bank.freeze);
  lines.push(`This number is from the bank's own website. Then reply 1 to report it and 3 to warn family.`);
  return lines.join("\n");
}
export function whichBankReply(country: Country): string {
  const names = AGENTS[country].banks.map((b) => b.name);
  if (!names.length) return bankReply(undefined); // no bank list for this part of the world: the card itself
  return `🏦 Call your bank now. Which bank is it? Reply with its name: ${names.join(". ")}. Or reply OTHER.`;
}
