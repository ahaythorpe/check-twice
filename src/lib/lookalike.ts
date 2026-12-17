// Lookalike links: a web address built to look like a known brand's, but which
// is not that brand's real site (tester note from @lyx, 13 Dec 2026).
// Catches extra words (anz-secure-login.com), a swapped ending (usps.top),
// typos and digit swaps (paypa1.com, westpec.com.au), the real address used as
// a prefix (anz.com.au.verify-id.net) and look-alike letters (punycode, xn--).
import data from "../../data/brands.json";

export interface Brand {
  country: string;
  name: string;
  names: string[]; // how the brand shows up inside a web address
  domains: string[]; // real sites; the first is the one we name
}
export const BRAND_LIST = data.brands as Brand[];

export interface Lookalike {
  host: string;
  brand?: Brand; // unknown for look-alike letters
  real?: string;
  kind: "brand" | "punycode";
}

// Several post offices are called "Correos". Which one is meant comes from the message itself
// (a tester. 18 Dec: a Mexican scam was compared with Spain's correos.es). With no clue. or two.
// none is named.
const CORREOS = BRAND_LIST.filter((b) => b.names.includes("correos"));
const CLUES: Record<string, RegExp> = {
  MX: /m[eé]xico|\bmxn\b|\.mx\b|correos-?mx|mexpost|sepomex|\+52\b/i,
  CL: /\bchile\b|\bclp\b|\.cl\b/i,
  CR: /costa rica|\.cr\b|₡|\bcolones\b/i,
  ES: /espa[ñn]a|\beur\b|€|\.es\b/i,
};
export const ANY_CORREOS: Brand = { country: "", name: "Correos", names: ["correos"], domains: CORREOS.flatMap((b) => b.domains) };

export function whichCorreos(brand: Brand, context: string): Brand {
  if (!brand.names.includes("correos")) return brand;
  const hits = Object.keys(CLUES).filter((c) => CLUES[c].test(context));
  return (hits.length === 1 && CORREOS.find((b) => b.country === hits[0])) || ANY_CORREOS;
}

// Undo common character swaps (netf1ix, c0mmbank, arnazon).
export function deLeet(s: string): string {
  return s.replace(/1/g, "l").replace(/0/g, "o").replace(/3/g, "e").replace(/5/g, "s").replace(/rn/g, "m");
}

const clean = (host: string) => host.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
const under = (host: string, domain: string) => host === domain || host.endsWith("." + domain);

export function isRealSite(host: string): boolean {
  const h = clean(host);
  return BRAND_LIST.some((b) => b.domains.some((d) => under(h, d)));
}

// True when a and b differ by one typed, missing, extra or swapped letter.
function oneOff(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const rest = (x: number, y: number) => a.slice(i + x) === b.slice(i + y);
  return rest(1, 1) || rest(1, 0) || rest(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(2, 2));
}

// A three-letter name (ups, anz, nab) is also an ordinary word or part of one,
// so it only counts next to a word a fake site would use, or as the whole name.
const HINTS = ["secure", "security", "login", "signin", "verify", "verification", "track", "tracking", "delivery", "redelivery", "parcel", "package", "pay", "payment", "payments", "account", "alert", "alerts", "support", "refund", "id", "com", "au", "gov", "uk", "bank", "banking", "tax", "toll", "update", "help", "my", "online", "app", "auth", "confirm", "customs", "fee", "express", "post", "mail", "shipping", "customer", "service", "notice", "info", "portal", "web", "net"];

export const shortNameOk = (name: string, tokens: string[]) => name.length >= 4 || tokens.length === 2 || tokens.slice(0, -1).some((t) => HINTS.includes(t));

export function lookalike(rawHost: string, context = ""): Lookalike | undefined {
  const host = clean(rawHost);
  if (!host.includes(".") || isRealSite(host)) return undefined;
  if (host.split(".").some((l) => l.startsWith("xn--"))) return { host, kind: "punycode" };
  const plain = deLeet(host);
  const tokens = plain.split(/[.-]/);
  const joined = tokens.slice(0, -1).join("");
  for (const brand of BRAND_LIST)
    for (const name of brand.names) {
      const hit = name.length <= 4 ? tokens.includes(name) && shortNameOk(name, tokens) : joined.includes(name) || (name.length >= 6 && tokens.some((t) => oneOff(t, name)));
      if (hit) {
        const meant = whichCorreos(brand, `${context} ${host}`);
        return { host, brand: meant, ...(meant === ANY_CORREOS ? {} : { real: meant.domains[0] }), kind: "brand" };
      }
    }
  return undefined;
}

// "anz-secure-login.com is not anz.com.au"
export const notReal = (l: Lookalike) => (l.real ? `${l.host} is not ${l.real}` : l.brand ? `${l.host} is not a real ${l.brand.name} website` : `${l.host} uses look-alike letters`);
