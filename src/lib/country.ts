// Which country's sources, villains and reporting steps to use (tester note
// from @elodie, 13 Dec 2026: a USPS text cited Australia Post and Scamwatch).
// Order: what the person picked, then the brand in the message, then a soft
// hint (phone prefix or browser language), then Australia.
import data from "../../data/sources.json";
import { BRAND_LIST, lookalike, type Brand } from "./lookalike";

export const COUNTRIES = ["AU", "US", "UK"] as const;
export type Country = (typeof COUNTRIES)[number];
export const COUNTRY_NAME: Record<Country, string> = { AU: "Australia", US: "the United States", UK: "the United Kingdom" };
export const isCountry = (x: unknown): x is Country => typeof x === "string" && (COUNTRIES as readonly string[]).includes(x);

// Brands used everywhere say nothing about where you are.
const GLOBAL = new Set(["Apple", "Amazon", "PayPal", "Netflix", "DHL", "DPD", "Santander", "HSBC"]);
const EXTRA: Record<string, RegExp> = {
  USPS: /\b(us postal service|postal service)\b/i,
  "the IRS": /\binternal revenue\b/i,
  HMRC: /\bhm revenue\b/i,
  "Australia Post": /\b(aus ?post)\b/i,
  CommBank: /\bcommonwealth bank\b/i,
};
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The brand a message names in its words. Short names (UPS, ANZ, IRS) must be in capitals,
// so "ups and downs" and "nab a bargain" never count.
export function brandInMessage(text: string): Brand | undefined {
  return BRAND_LIST.find((b) => {
    const display = b.name.replace(/^the /, "");
    const re = display.length <= 4 ? new RegExp(`\\b${esc(display)}\\b`) : new RegExp(`\\b${esc(display).replace(/ /g, "\\s?")}\\b`, "i");
    return re.test(text) || EXTRA[b.name]?.test(text);
  });
}

const HOST_RE = /\b(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})/gi;
// The brand a message is about: named in the words, or copied by its link.
export function brandOf(text: string): Brand | undefined {
  const named = brandInMessage(text);
  if (named) return named;
  for (const m of text.matchAll(HOST_RE)) {
    const l = lookalike(m[1]);
    if (l?.brand) return l.brand;
  }
  return undefined;
}

export function brandCountry(text: string): Country | undefined {
  const b = brandOf(text);
  if (b && !GLOBAL.has(b.name) && isCountry(b.country)) return b.country;
  if (/£\s?\d/.test(text)) return "UK";
  return undefined;
}

// From a phone number we only ever keep these two letters.
export function phoneCountry(number: string | undefined): Country | undefined {
  const n = (number ?? "").replace(/[^\d+]/g, "");
  return n.startsWith("+61") ? "AU" : n.startsWith("+44") ? "UK" : n.startsWith("+1") ? "US" : undefined;
}
export function localeCountry(lang: string | undefined): Country | undefined {
  const l = (lang ?? "").toLowerCase();
  return l === "en-au" ? "AU" : l === "en-us" ? "US" : l === "en-gb" ? "UK" : undefined;
}

export interface Where {
  country: Country; // where the person is: drives the reporting steps
  about: Country; // where the brand is from: drives the sources and the villain
  known: boolean; // false when we fell back to Australia with nothing to go on
}
export function whereFor(text: string, pick?: Country, hint?: Country): Where {
  const brand = brandCountry(text);
  const country = pick ?? brand ?? hint ?? "AU";
  return { country, about: brand ?? country, known: Boolean(pick ?? brand ?? hint) };
}

type Src = { source: string; url: string; title: string; says: string; brands?: string[] };
const SOURCES = data as unknown as Record<"US" | "UK", Record<string, Src>>;
// Who names this warning sign in that country. Australia's are in data/red-flags.json.
export function sourceAbroad(rule: string, country: "US" | "UK", brandName?: string): Src {
  const s = SOURCES[country][rule];
  return s && (!s.brands || (brandName !== undefined && s.brands.includes(brandName))) ? s : SOURCES[country].default;
}

export interface ReportPlace { name: string; report: string; site: string; url: string; forward?: string; paid?: string }
export const REPORT_PLACE = data.report as Record<Country, ReportPlace>;

// Nerd Elf's source list: each page cited once, numbered in the order the
// warning signs appear, so the card can show [1], [2] next to each reason.
export interface Cite { n: number; source: string; title: string; url: string; says: string }
export function bibliography(flags: { source?: string; url?: string; title?: string; says?: string }[]): { cites: Cite[]; of: (number | undefined)[] } {
  const cites: Cite[] = [];
  const of = flags.map((f) => {
    if (!f.source || !f.url) return undefined;
    let c = cites.find((x) => x.url === f.url && x.title === f.title);
    if (!c) cites.push((c = { n: cites.length + 1, source: f.source, title: f.title ?? f.source, url: f.url, says: f.says ?? "" }));
    return c.n;
  });
  return { cites, of };
}
