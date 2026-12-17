// A warning page anyone can be sent (a tester. 18 Dec: "a shareable verdict link would help people warn
// family members"). The address holds only the verdict. the kind of scam and the country: never the
// message. its link or who sent it. and nothing is stored. There is no NICE link so nobody can use
// one to tell family that a message is fine.
import type { ScamType } from "./brain";
import type { Country } from "./country";
import { SCAM_WORDS } from "./stopit";

const SURE = { naughty: "NAUGHTY", unsure: "NOT_SURE" } as const;
const COUNTRIES: Record<string, Country> = { au: "AU", us: "US", uk: "UK", world: "OTHER" };
const kindSlug = (t: ScamType) => t.replace(/_/g, "-");
const KINDS = Object.keys(SCAM_WORDS) as ScamType[];

export const SITE = "https://check-twice.vercel.app";
export interface Warning { verdict: "NAUGHTY" | "NOT_SURE"; scam_type: ScamType; country: Country }

export function warnPath(r: { verdict: string; scam_type: ScamType; country?: Country }): string | undefined {
  if (r.verdict !== "NAUGHTY" && r.verdict !== "NOT_SURE") return undefined;
  const country = Object.keys(COUNTRIES).find((k) => COUNTRIES[k] === (r.country ?? "OTHER"));
  return `/warn/${r.verdict === "NAUGHTY" ? "naughty" : "unsure"}.${kindSlug(r.scam_type)}.${country}`;
}

export function parseWarning(slug: string): Warning | undefined {
  const [sure, kind, country, extra] = slug.split(".");
  const scam_type = KINDS.find((k) => kindSlug(k) === kind);
  if (extra !== undefined || !(sure in SURE) || !scam_type || !(country in COUNTRIES)) return undefined;
  return { verdict: SURE[sure as keyof typeof SURE], scam_type, country: COUNTRIES[country] };
}

export const allWarnings = () => Object.keys(SURE).flatMap((s) => KINDS.flatMap((k) => Object.keys(COUNTRIES).map((c) => ({ slug: `${s}.${kindSlug(k)}.${c}` }))));
export const warningTitle = (w: Warning) => (w.scam_type === "none" ? "A dodgy text" : `A fake ${SCAM_WORDS[w.scam_type]} text`);
