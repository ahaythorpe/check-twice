// Which country's sources, villains and reporting steps to use (tester note
// from @elodie, 13 Dec 2026: a USPS text cited Australia Post and Scamwatch).
// Order: what the person picked, then the brand in the message, then a soft
// hint (phone prefix or browser language), then Australia.
import au from "../../data/sources/au.json";
import us from "../../data/sources/us.json";
import uk from "../../data/sources/uk.json";
import other from "../../data/agents/other.json";
import { whichCorreos, BRAND_LIST, lookalike, type Brand } from "./lookalike";

// OTHER is everywhere else in the world: no one country's agencies. its own cast.
export const COUNTRIES = ["AU", "US", "UK", "OTHER"] as const;
export type Country = (typeof COUNTRIES)[number];
export const COUNTRY_NAME: Record<Country, string> = { AU: "Australia", US: "the United States", UK: "the United Kingdom", OTHER: "another country" };
export const isCountry = (x: unknown): x is Country => typeof x === "string" && (COUNTRIES as readonly string[]).includes(x);

// Brands used everywhere say nothing about where you are.
const GLOBAL = new Set(["Apple", "Amazon", "PayPal", "Netflix", "DHL", "DPD", "Santander", "HSBC"]);
const EXTRA: Record<string, RegExp> = {
  USPS: /\b(us postal service|postal service)\b/i,
  "the IRS": /\binternal revenue\b/i,
  HMRC: /\bhm revenue\b/i,
  "Australia Post": /\b(aus ?post)\b/i,
  CommBank: /\bcommonwealth bank\b/i,
  // A brand written in its own language still counts.
  "Sagawa Express": /佐川急便|佐川|sagawa/i,
  "Yamato Transport": /ヤマト運輸|クロネコヤマト|クロネコ|kuroneko/i,
  "Japan Post": /日本郵便|郵便局|ゆうパック/,
  "La Poste": /\bla poste\b/i,
  "Deutsche Post": /\bdeutsche post\b/i,
  "Canada Post": /\b(canada post|postes canada)\b/i,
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
  if (named) return whichCorreos(named, text);
  for (const m of text.matchAll(HOST_RE)) {
    const l = lookalike(m[1], text);
    if (l?.brand) return l.brand;
  }
  return undefined;
}

export function brandCountry(text: string): Country | undefined {
  const b = brandOf(text);
  if (b && !GLOBAL.has(b.name)) return isCountry(b.country) ? b.country : "OTHER"; // a Japanese or French brand: the rest of the world
  if (/£\s?\d/.test(text)) return "UK";
  return undefined;
}

// From a phone number we only ever keep these two letters.
export function phoneCountry(number: string | undefined): Country | undefined {
  const n = (number ?? "").replace(/[^\d+]/g, "");
  return n.startsWith("+61") ? "AU" : n.startsWith("+44") ? "UK" : n.startsWith("+1") ? "US" : n.startsWith("+") && n.length > 6 ? "OTHER" : undefined;
}
export function localeCountry(lang: string | undefined): Country | undefined {
  const l = (lang ?? "").toLowerCase();
  if (l === "en-au") return "AU";
  if (l === "en-us") return "US";
  if (l === "en-gb") return "UK";
  return /^[a-z]{2,3}-[a-z0-9]{2,}/.test(l) ? "OTHER" : undefined; // a region we know is not one of the three
}

// Where a browser most likely is. The clock's time zone first: many Australians
// have their browser set to British English. so language alone put them in the
// UK theme. Then the language's region. Undefined when there is nothing to go on.
export function browserCountry(): Country | undefined {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.startsWith("Australia/")) return "AU";
    if (/^Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)$/.test(tz)) return "UK";
    const byLanguage = localeCountry(navigator.language);
    if (tz.startsWith("America/") || tz.startsWith("US/") || tz === "Pacific/Honolulu") return byLanguage === "US" || byLanguage === undefined ? "US" : byLanguage === "UK" || byLanguage === "AU" ? "OTHER" : byLanguage;
    if (tz) return byLanguage === "US" || byLanguage === "UK" || byLanguage === "AU" ? "OTHER" : (byLanguage ?? "OTHER");
    return byLanguage;
  } catch {
    return undefined;
  }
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

// One file of official pages per country: data/sources/au.json, us.json, uk.json.
// Each source has a name, the exact url, the date we read it and the rules it backs.
export interface Source { name: string; url: string; checked: string; rules: string[]; title?: string; says?: string; brands?: string[] }
export const SOURCES: Record<Country, Source[]> = { AU: au.sources, US: us.sources, UK: uk.sources, OTHER: [] };
type Src = { source: string; url: string; title: string; says: string };
// Who names this warning sign in the US or UK. A case there never gets an Australian source.
export function sourceAbroad(rule: string, country: "US" | "UK", brandName?: string): Src {
  const list = SOURCES[country];
  const s = list.find((x) => x.rules.includes(rule) && (!x.brands || (brandName !== undefined && x.brands.includes(brandName)))) ?? list.find((x) => x.rules.includes("default"))!;
  return { source: s.name, url: s.url, title: s.title ?? s.name, says: s.says ?? "" };
}
// Australia: the page that backs a rule. What the rule says is in data/red-flags.json.
export function sourceAu(rule: string): { source: string; url: string } | undefined {
  const s = SOURCES.AU.find((x) => x.rules.includes(rule));
  return s && { source: s.name, url: s.url };
}

export interface ReportPlace { name: string; report: string; site: string; url: string; forward?: string; paid?: string }
export const REPORT_PLACE: Record<Country, ReportPlace> = { AU: au.report, US: us.report, UK: uk.report, OTHER: other.report as unknown as ReportPlace };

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
