// Check Twice brain: decides NAUGHTY (likely scam), NICE (no red flags found)
// or NOT_SURE, and writes an iMessage-length reply that finishes a job.
// Rule layer always runs with no keys. The optional LLM layer lives in llm.ts.

import contactsData from "../../data/contacts.json";
import redFlags from "../../data/red-flags.json";
import { chatDemo } from "./demo";
import { samplesFor, type Sample } from "./samples";
import scripts from "../../data/scripts.json";
import elfLines from "../../data/elf-lines.json";
import { IDCARE_PHONE, familyWarning } from "./stopit";
import { castFor, villainFor, type Villain } from "./villains";

import { deLeet, isRealSite, lookalike, notReal, shortNameOk } from "./lookalike";
import { cheapEnding, reading, worldSigns } from "./language";
import { plainWords } from "./plain-words";
import { bankNamed, bankReply, unconfirmedBankNamed, whichBankReply } from "./agents";
import { brandOf, COUNTRY_NAME, isCountry, REPORT_PLACE, sourceAbroad, sourceAu, whereFor, type Country } from "./country";
export type Verdict = "NAUGHTY" | "NICE" | "NOT_SURE";
export type Mode = "solo" | "family"; // family group-chat mode: no logic yet

export type ScamType =
  | "parcel_fee"
  | "toll_fine"
  | "family_impersonation"
  | "job_scam"
  | "account_phishing"
  | "gift_card_or_crypto"
  | "code_theft"
  | "prize"
  | "investment"
  | "gov_impersonation"
  | "suspicious_link"
  | "none";

export type Command = "STOP" | "WARN" | "REAL" | "REPORT" | "BLOCK" | "HELP" | "DEMO" | "COUNTRY" | "KNOWN" | "UNKNOWN" | "PAID" | "BANK" | "UNCLEAR" | "OPTOUT";

export interface CheckResult {
  risk?: string; // how sure the Elf is and why. in one line (v3.5.8. after a tester could not tell how far to trust a NOT SURE)
  quip?: string; // the Elf's own line for this verdict (data/elf-lines.json). Voice only: the advice is in reply and next_step
  verdict: Verdict;
  scam_type: ScamType;
  reasons: [string, string, string];
  // The same reasons, numbered, each with the exact words from the message that
  // gave it away (when there are any) so the page can highlight them.
  flags: Flag[];
  score?: Score; // what counted most (flagged verdicts only)
  villain?: Villain; // which Scam Squad member uses this trick
  next_step: string;
  reply: string;
  actions: string[];
  brand?: string; // claimed sender, if we recognised one
  command?: Command; // set when the text was a follow-up keyword
  ask?: string; // one question that would settle a NOT SURE ("Do you know who sent this?")
  followup?: string; // the Elf's words after the person answered the question (web card)
  change?: string; // what would change the verdict, in one line (NOT SURE only)
  santa?: string; // Santa's pick: the recommended next step and the numbered options (flagged verdicts only)
  signs?: string[]; // the official warning signs found, in plain words, for the report
  unread?: boolean; // NOT SURE only because the Elf cannot read the language. Knowing the sender cannot change that
  source: "rules" | "rules+llm";
  country?: Country; // whose reporting steps these are (AU unless the message or the person says otherwise)
  ask_country?: boolean; // true when we had nothing to go on and fell back to Australia
  cast?: Country; // whose Santa. Elf and villains tell this one (the brand's country. else the person's)
}

// Every warning sign the rules found and the points each one added. biggest first.
// Left out when the AI layer. not the points. decided the verdict.
export interface Score {
  total: number;
  signals: { label: string; points: number }[]; // points 0: a clue that backs up another sign
}

export interface Flag {
  n: 1 | 2 | 3;
  reason: string;
  quote?: string; // copied from the message, never invented
  rule?: string; // the official warning sign this is, e.g. "R2" (data/red-flags.json)
  source?: string; // who names that warning sign, e.g. "Scamwatch"
  url?: string; // the page that says so, for the Nerd Elf's source list
  title?: string; // that page's name
  says?: string; // what the source says, in one line
}

export interface CheckContext {
  noLinks?: boolean; // first reply in a chat: Linq allows no links or domains
  demoTurn?: number; // which demo scam to show (tests); otherwise it changes each minute
  mode?: Mode;
  last?: Pick<CheckResult, "verdict" | "scam_type" | "brand" | "signs" | "country" | "unread">; // previous check in this chat
  country?: Country; // the person told us where they are
  hint?: Country; // a soft guess: phone prefix or browser language
  assumeReadable?: boolean; // the AI layer has read a message the rules could not
}

// Common Australian brands and where to check them yourself.
export const BRANDS: Record<string, { name: string; domains: string[]; official: string; app: string }> = {
  auspost: { name: "Australia Post", domains: ["auspost.com.au"], official: "the AusPost app or auspost.com.au", app: "the AusPost app" },
  linkt: { name: "Linkt", domains: ["linkt.com.au"], official: "the Linkt app or linkt.com.au", app: "the Linkt app" },
  netflix: { name: "Netflix", domains: ["netflix.com"], official: "the Netflix app or netflix.com", app: "the Netflix app" },
  mygov: { name: "myGov", domains: ["my.gov.au", "gov.au"], official: "the myGov app or my.gov.au (type it in yourself)", app: "the myGov app" },
  ato: { name: "the ATO", domains: ["ato.gov.au", "gov.au"], official: "ato.gov.au or call 13 28 61", app: "the ATO app or call 13 28 61" },
  medicare: { name: "Medicare", domains: ["servicesaustralia.gov.au", "gov.au"], official: "the Express Plus Medicare app or my.gov.au", app: "the Express Plus Medicare app" },
  centrelink: { name: "Centrelink", domains: ["servicesaustralia.gov.au", "gov.au"], official: "the Express Plus Centrelink app or my.gov.au", app: "the Express Plus Centrelink app" },
  commbank: { name: "CommBank", domains: ["commbank.com.au"], official: "the CommBank app or call 13 22 21", app: "the CommBank app or call 13 22 21" },
  westpac: { name: "Westpac", domains: ["westpac.com.au"], official: "the Westpac app or call 132 032", app: "the Westpac app or call 132 032" },
  anz: { name: "ANZ", domains: ["anz.com.au", "anz.com"], official: "the ANZ app or call 13 22 73", app: "the ANZ app or call 13 22 73" },
  nab: { name: "NAB", domains: ["nab.com.au"], official: "the NAB app or call 13 22 65", app: "the NAB app or call 13 22 65" },
  telstra: { name: "Telstra", domains: ["telstra.com.au", "telstra.com"], official: "the My Telstra app or telstra.com.au", app: "the My Telstra app" },
  optus: { name: "Optus", domains: ["optus.com.au"], official: "the My Optus app or optus.com.au", app: "the My Optus app" },
  paypal: { name: "PayPal", domains: ["paypal.com"], official: "the PayPal app or paypal.com", app: "the PayPal app" },
  amazon: { name: "Amazon", domains: ["amazon.com.au", "amazon.com"], official: "the Amazon app or amazon.com.au", app: "the Amazon app" },
  apple: { name: "Apple", domains: ["apple.com", "icloud.com"], official: "Settings on your iPhone or apple.com", app: "Settings on your iPhone" },
  dhl: { name: "DHL", domains: ["dhl.com", "dhl.com.au"], official: "dhl.com.au", app: "the DHL app" },
};

export const LABELS: Record<ScamType, string> = {
  parcel_fee: "fake parcel fee",
  toll_fine: "fake toll or fine",
  family_impersonation: "\"Hi Mum/Dad, new number\" scam",
  job_scam: "fake job offer",
  account_phishing: "fake account or payment alert",
  gift_card_or_crypto: "gift card or crypto payment request",
  code_theft: "attempt to get your code or password",
  prize: "too-good-to-be-true prize",
  gov_impersonation: "fake government refund or debt",
  investment: "fake investment offer",
  suspicious_link: "suspicious link",
  none: "no red flags found",
};

// Detective Elf: which official warning sign (data/red-flags.json) each reason is.
// A reason with no rule here (our own checks, or an AI-written one) shows no source.
const RULE_OF: [RegExp, string][] = [
  [/It names .+ but the link goes|look-alike letters|imitates .+ but isn't|claims to be .+, but the link|sender says it is|Replies go to a different/, "R1"],
  [/subject line/, "R2"],
  [/open an attachment/, "R4"],
  [/act fast|rushes you/, "R2"],
  [/small unexpected fee|couriers don't text|pay to get a parcel returned|pay money to get or return a parcel/, "R10"],
  [/Toll companies/, "R3"],
  [/update payment or account|code or password|verify your identity|password or code \(in|account is locked and asks/, "R7"],
  [/parcel message \(in/, "R4"],
  [/gift card, crypto or wire|codes from gift cards/, "R5"],
  [/New number|asks you for money|can't call their usual|keep it secret/, "R6"],
  [/job offers|WhatsApp or Telegram|won or been selected|guaranteed money|investment pitch|cash or gift card prize|bonus and wants you|link to claim a prize|deadline to claim a prize/, "R9"],
  [/Government agencies never|not a real \.gov\.au|government agency texting/, "R8"],
  [/pay into a new bank account/, "R5"],
  [/shortened link|official-sounding words|link blocker|dressed up like a real web address|not a courier I know/, "R4"],
  [/only hold your parcel/, "R2"],
  [/dangles a big sum/, "R9"],
];
const RULES = new Map(redFlags.rules.map((r) => [r.id, r]));

// The source matches the brand's country: a USPS text cites the USPS Inspection
// Service and the FTC, never Australia Post (tester note from @elodie, 13 Dec).
export function ruleFor(reason: string, country: Country = "AU", brandName?: string): { rule: string; source?: string; url?: string; title?: string; says?: string } | undefined {
  const id = RULE_OF.find(([re]) => re.test(reason))?.[1];
  const rule = id ? RULES.get(id) : undefined;
  if (!rule) return undefined;
  if (country === "OTHER") return { rule: rule.id }; // the rest of the world: no one country's agency is cited
  if (country === "AU") return { rule: rule.id, ...(sourceAu(rule.id) ?? { source: rule.source, url: rule.url }), title: rule.label, says: rule.line };
  const s = sourceAbroad(rule.id, country, brandName);
  return { rule: rule.id, source: s.source, url: s.url, title: s.title, says: s.says };
}

interface Signal {
  weight: number;
  type: ScamType;
  reason: string;
  quote?: string; // the words in the message that triggered it
}

const URL_RE = /\b(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(?:\/[^\s]*)?/gi;


function hostsIn(text: string): string[] {
  return [...text.matchAll(URL_RE)].filter((m) => !/[a-z]\.[A-Z][a-z]+$/.test(m[1])).map((m) => m[1].toLowerCase()) /* "lottery.Respond" is a missing space and not a link */.filter((h) => !/^\d+(\.\d+)+$/.test(h));
}

function isOfficial(host: string, brandKey: string): boolean {
  return BRANDS[brandKey].domains.some((d) => host === d || host.endsWith("." + d));
}

// Which brand a host is pretending to be, matched on whole tokens (so "ato" doesn't match "tomato").
function brandInHost(host: string): string | undefined {
  const plain = deLeet(host);
  const tokens = plain.split(/[.-]/);
  return Object.keys(BRANDS).find((k) => (k.length <= 4 ? tokens.includes(k) && shortNameOk(k, tokens) : plain.includes(k)));
}

function brandInText(lower: string): string | undefined {
  const aliases: Record<string, string> = {
    "australia post": "auspost",
    "aus post": "auspost",
    "commonwealth bank": "commbank",
    "my gov": "mygov",
    "tax office": "ato",
    "services australia": "centrelink",
  };
  for (const [alias, key] of Object.entries(aliases)) if (lower.includes(alias)) return key;
  return Object.keys(BRANDS).find((k) => new RegExp(`\\b${k}\\b`, "i").test(lower));
}

// A quote cut off by a pattern's length limit ("transfer $850 for my re", "$8")
// is carried on to the end of the word or number it stopped in, so the person
// sees their own words whole (Jay, 19 Dec). Only ever extends with what is
// really in the message; a link is left as it is.
export function wholeWord(text: string, quote?: string): string | undefined {
  if (!quote || /\.[a-z]{2,}\b|https?:|www\./i.test(quote)) return quote;
  const at = text.toLowerCase().indexOf(quote.toLowerCase());
  if (at < 0) return quote;
  let end = at + quote.length;
  // Spaced scripts only: Chinese or Japanese has no spaces, so a word can't be "finished".
  const WORD = /[A-Za-z0-9\u00C0-\u024F\u0400-\u04FF'’]/;
  if (!WORD.test(quote.slice(-1))) return quote;
  while (end < text.length && WORD.test(text[end])) end++;
  while (end < text.length - 1 && /[.,]/.test(text[end]) && /\d/.test(text[end - 1]) && /\d/.test(text[end + 1])) {
    end++;
    while (end < text.length && /\d/.test(text[end])) end++;
  }
  return text.slice(at, end);
}

function collectSignals(text: string, assumeReadable = false): { signals: Signal[]; brand?: string; hosts?: string[] } {
  const lower = text.toLowerCase();
  const signals: Signal[] = [];
  const add = (weight: number, type: ScamType, reason: string, quote?: string) => signals.push({ weight, type, reason, quote: wholeWord(text, quote?.trim()) || undefined });
  // First match of a pattern, as written in the message.
  const hit = (re: RegExp) => text.match(re)?.[0];

  let hosts = hostsIn(text);
  let brand = brandInText(lower);

  // Pasted emails: the From, Reply-To and Subject lines carry their own warning signs.
  const ADDRESS = /[\w.+-]+@((?:[a-z0-9-]+\.)+[a-z]{2,})/i;
  const fromLine = text.match(/^\s*from:\s*(.+)$/im)?.[1];
  const from = fromLine?.match(ADDRESS);
  const replyTo = text.match(/^\s*reply-to:\s*(.+)$/im)?.[1].match(ADDRESS);
  const subject = text.match(/^\s*subject:\s*(.+)$/im)?.[1].trim();
  if (from) {
    const fromHost = from[1].toLowerCase();
    const claimed = brandInText(fromLine!.replace(from[0], "").toLowerCase()) ?? brandInHost(fromHost);
    if (claimed && !isOfficial(fromHost, claimed)) {
      brand ??= claimed;
      // Enough on its own for NAUGHTY: the sender's address is the one thing a scammer cannot fake (tester note from Ragen. 15 Dec).
      add(5, "suspicious_link", `The sender says it is ${BRANDS[claimed].name}, but the address ends in ${fromHost}, which isn't theirs.`, from[0]);
      hosts = hosts.filter((h) => h !== fromHost); // already counted: don't flag it again as a link
    }
    if (replyTo && replyTo[1].toLowerCase() !== fromHost) {
      const replyHost = replyTo[1].toLowerCase();
      add(3, "suspicious_link", `Replies go to a different address (${replyHost}) than the one it came from.`, replyTo[0]);
      hosts = hosts.filter((h) => h !== replyHost);
    }
  }

  // The same check when the address is pasted without a "From:" line (myGov@cbboxing.com):
  // the name before the @ claims a brand and the part after it is not that brand's.
  for (const m of text.matchAll(new RegExp(ADDRESS.source, "gi"))) {
    const host = m[1].toLowerCase();
    if (from && host === from[1].toLowerCase()) continue; // counted above
    const claimed = brandInHost(m[0].slice(0, m[0].indexOf("@")).toLowerCase());
    if (!claimed || isOfficial(host, claimed)) continue;
    brand ??= claimed;
    add(5, "suspicious_link", `The sender says it is ${BRANDS[claimed].name}, but the address ends in ${host}, which isn't theirs.`, m[0]);
    hosts = hosts.filter((h) => h !== host);
  }

  // Lookalike or mismatched links.
  for (const host of hosts) {
    const hostBrand = brandInHost(host);
    if (hostBrand && !isOfficial(host, hostBrand)) {
      brand ??= hostBrand;
      add(5, "suspicious_link", `${host} is not ${BRANDS[hostBrand].domains[0]}: the link imitates ${BRANDS[hostBrand].name} but isn't their real website.`, host);
    } else if (lookalike(host, text)) {
      // Brands outside the Australian list (USPS, Chase, Royal Mail...) and typos of any brand.
      const l = lookalike(host, text)!;
      add(5, "suspicious_link", l.brand ? `${notReal(l)}: the link imitates ${l.brand.name} but isn't their real website.` : `The link (${host}) uses look-alike letters to copy a real website's name.`, host);
    } else if (brand && !isOfficial(host, brand)) {
      add(3, "suspicious_link", `It claims to be ${BRANDS[brand].name}, but the link goes to ${host}, not their website.`, host);
    }
  }

  // A named company or agency that wants you to press something. with no link to its real site in sight.
  // Never NICE: we cannot see where a button goes or who sent it (tester note from Ragen. 15 Dec).
  const BUTTON = /\b(view|read|open|see) (your |the |this |secure |new )*(message|document|notice|statement|letter|invoice)s?\b|\b(click|tap|press) (here|the (button|link)|below)\b|\bsecure message\b|\b(sign|log) ?in (here|now|below|to (view|read|see))\b/i;
  if (brand && BUTTON.test(text) && !hosts.some((h) => isOfficial(h, brand!)))
    add(2, "account_phishing", `It names ${BRANDS[brand].name} and wants you to press a button or link. I cannot see where that goes or who sent it.`, hit(BUTTON));
  // Sloppy work a real company's email would not have: a logo that did not load and left its label. and misspelt or glued words.
  const LOGO = /^[ \t]*[\w' ]{2,30} logo[ \t]*$/im;
  if (brand && LOGO.test(text)) add(1, "none", "A logo did not load and left only its label. Copied scam emails often break like that.", hit(LOGO));
  const TYPO = /\b[A-Za-z]+_[A-Za-z]+\b|\b(reveiw|recieve[ds]?|acount|verfy|verifcation|suspeneded|notifcation|goverment|informations|kindly (click|verify|confirm|update))\b/i;
  if (brand && TYPO.test(text)) add(2, "none", "It has spelling mistakes a real company would have fixed.", hit(TYPO));

  // Fake boss and favour openers (v3.5.3). The first text only checks that you will answer. The ask for gift cards or money comes next.
  const BOSS = /\b(boss|ceo|director|manager|principal|pastor)\b[^.!?\n]{0,40}\b(meeting|task|errand|favou?r|needs? you|asked me|arranging)\b/i;
  const FAVOUR = /\b(need|ask(ing)?( you)?|do me) (a|an|you a|you for a) (quick |small |urgent |big |little )?favou?r\b/i;
  const FREE = /^\W*(hi|hey|hello)?[\s,.!]*are you (free|available|there|around|busy)( right now| now| at the moment| today)?\W*$/i;
  if (BOSS.test(text)) add(3, "family_impersonation", "It opens the way fake boss scams do. The ask for gift cards or money comes in the next message.", hit(BOSS));
  else if (FAVOUR.test(text) || FREE.test(text.trim())) add(2, "family_impersonation", "It only checks that you will answer. Favour scams open like this and ask for money next.", hit(FAVOUR) ?? text.trim());
  // A boss who introduces themself by text ("this is your boss". "it's the CEO"): the same opener. said outright (v3.5.4).
  const BOSS_SAYS = /\b(this is|it'?s|it is|i'?m|i am)\s+(your |the )?(new )?(boss|ceo|director|manager|principal|pastor)\b/i;
  if (!BOSS.test(text) && BOSS_SAYS.test(text)) add(3, "family_impersonation", "It opens the way fake boss scams do. The ask for gift cards or money comes in the next message.", hit(BOSS_SAYS));
  // A street address with a change of plan (v3.5.4). From a number you do not know this can send you to the wrong place. The Elf asks who sent it.
  const STREET = /\b\d{1,4}[a-z]?\s+[a-z]+(\s[a-z]+)?\s+(street|st|road|rd|lane|ln|avenue|ave|drive|dr|court|ct|place|pl|parade|highway|hwy|boulevard|blvd|terrace|crescent)\b/i;
  const NEW_PLACE = /\b(moved|new (address|location|venue)|instead|come to|meet(ing)? (is |us |me )?at|now (at|meeting)|change of (venue|address|location))\b/i;
  if (STREET.test(text) && NEW_PLACE.test(text)) add(2, "none", "It sends you to an address and I cannot tell who sent it. Check with the person on a number you already have before you go.", hit(STREET));
  // Cut off: it stops at a colon or dots. or it is only a company's name. The part that matters is missing.
  const CUT_OFF = /[:…]\s*$|\.\.\.\s*$/;
  if (CUT_OFF.test(text.trim()) || (brand && text.trim().split(/\s+/).length <= 2)) add(signals.some((x) => x.type === "family_impersonation" && x.weight < 5) ? 1 : 2, "none", "The message looks cut off. Send me the whole thing. with any link in it. and I will check it again.", hit(/\S+\s*$/)); // a boss opener that stops at a colon asks for nothing yet: NOT SURE, not NAUGHTY (PRD v53)

  const URGENT = /\b(urgent|immediately|pay now|act now|to avoid (return|it being returned|cancellation)|asap|final (notice|warning)|overdue|suspend(ed)?|locked|expires?|within \d+ ?(h|hrs?|hours?|days?)|\d+ ?h\b|avoid (a|an)\b.*\b(fine|penalty|fee)|legal action|arrest)/i;
  if (URGENT.test(text)) add(2, "none", "It pushes you to act fast, a classic pressure tactic.", hit(URGENT));
  const SUBJECT_PUSH = /\b(action required|final (reminder|notice)|urgent|security alert|unusual (activity|sign[- ]in)|verify|confirm your|account (suspended|locked|on hold))\b/i;
  if (subject && SUBJECT_PUSH.test(subject) && !URGENT.test(subject)) add(2, "none", "The subject line is written to alarm you into acting.", subject.match(SUBJECT_PUSH)![0]);

  // Attachment bait: risky file types score on their own; "see attached" only adds to other signs.
  const RISKY_FILE = /\b[\w-]+\.(zip|html?|exe|iso|docm|xlsm|scr|js)\b/i;
  const ATTACH = /\b(open|see|view|download) (the |your )?attach(ed|ment)\b[^.\n]{0,25}|\battached (invoice|receipt|statement|document|file|pdf|form)\b/i;
  if (RISKY_FILE.test(text) && !hosts.some((h) => RISKY_FILE.test(h))) add(3, "suspicious_link", "It wants you to open an attachment of a kind used to hide malware or fake login pages.", hit(RISKY_FILE));
  else if (ATTACH.test(text)) add(1, "none", "It pushes you to open an attachment you didn't expect.", hit(ATTACH));

  if (/[$£€]\s?\d{1,2}(\.\d{2})?\b|\b\d{1,2}\.\d{2}\b(?!\s?(am|pm)\b)/i.test(text) && /\b(fee|redeliver\w*|delivery|unpaid|customs|toll|postage|shipping)\b/i.test(text))
    add(3, /toll/i.test(text) ? "toll_fine" : "parcel_fee", "It asks for a small unexpected fee. That is how card details get stolen.", hit(/[$£]\s?\d{1,2}(\.\d{2})?\b/));

  if (/\b(parcel|package|delivery|redeliver\w*)\b/i.test(text) && /\b(on hold|held|failed|unpaid|missed)\b/i.test(text))
    add(2, "parcel_fee", "Real couriers don't text you a link to pay to release a parcel.", hit(/\b(on hold|held|failed|unpaid|missed)\b/i));

  // Any parcel. delivery. customs or return text that asks you to pay (v3.6.2. Jay's test on 15 Dec:
  // "need to pay $10 for return parcel" came back NICE because it had no word like "fee").
  const PARCEL = /\b(parcels?|packages?|delivery|redeliver\w*|couriers?|shipments?|customs|postage|shipping|post office)\b/i;
  const AMOUNT = /[$£€¥]\s?\d+(?:\.\d{2})?|\b\d+(?:\.\d{2})?\s?(?:yen|dollars?|aud|usd|gbp|eur|euros?|pounds?)\b/i;
  const PAY_ASK = /\b(?:need|needs|have|has|must|asked) to pay\b[^.!?\n]{0,30}|\b(?:please|kindly|must) pay\b[^.!?\n]{0,30}|\bpay(?:ing)?\s+(?:a |an |the |your )?(?:[$£€¥]\s?\d+(?:\.\d{2})?|\d+(?:\.\d{2})?\s?(?:yen|dollars?|aud|usd|gbp|eur|euros?|pounds?)\b|\w+ (?:fee|charge|duty|postage)\b)[^.!?\n]{0,30}|\bpay (?:now|today|here|online|to (?:release|return|rebook|redeliver|receive|get))\b[^.!?\n]{0,30}/i;
  if (PARCEL.test(text) && PAY_ASK.test(text) && !/toll/i.test(text)) {
    const sure = AMOUNT.test(text) || /\b(fee|charge|duty)\b/i.test(text);
    // Already named as a small fee (with its quote and source): only make it count as NAUGHTY.
    const fee = signals.find((x) => x.type === "parcel_fee" && /small unexpected fee/.test(x.reason));
    if (fee) fee.weight = Math.max(fee.weight, sure ? 5 : 3);
    else add(sure ? 5 : 3, "parcel_fee", "It asks you to pay money to get or return a parcel. Real couriers and customs do not ask for a fee by text.", hit(PAY_ASK));
  }

  if (/\btoll\b|\blinkt\b|\be-?toll\b/i.test(text) && /\b(overdue|unpaid|fine|penalty|outstanding)\b/i.test(text))
    add(2, "toll_fine", "Toll companies don't text links demanding payment of fines.", hit(/\$\s?\d+ (fine|penalty)|\b(fine|penalty)\b/i) ?? hit(/\b(overdue|unpaid|outstanding)\b/i));

  const ACCOUNT = /\b(update|confirm|verify) (your )?(card|payment|billing|account|details)\b|\bpayment (failed|declined|unsuccessful)\b|\baccount (has been )?(suspended|locked|on hold)\b/i;
  if (ACCOUNT.test(text)) add(2, "account_phishing", "It asks you to update payment or account details through a link.", hit(ACCOUNT));

  const UNTRACEABLE = /\b(gift ?cards?|itunes card|google play card|steam card|bitcoin|crypto|usdt|wire transfer|western union|moneygram)\b/i;
  if (UNTRACEABLE.test(text)) add(4, "gift_card_or_crypto", "It asks for payment by gift card, crypto or wire, which can't be traced or refunded.", hit(UNTRACEABLE));

  // ---- Money guard (v3.6.4. safety rule S2): a message that asks you for money is never NICE.
  // On its own it is NOT SURE. With pressure. secrecy. an authority. or a payment you can not get back it is NAUGHTY.
  // Any ask for money: with an amount or a payment app ("can you PayID me $200"). a bare order ("Send money to me asap").
  // or a polite one with no amount ("can you send me the money for the excursion"). Bella's audit rule of 16 Dec: no money
  // request may ever be NICE. From the words alone a real child and a "Hi Mum" scammer read the same. so the Elf asks who sent it.
  const MONEY_ASK = /(^|[.!?]\s+|\b(can|could|will|would) (you|u)\b[^.!?\n]{0,24}|\b(please|pls)\b[^.!?\n]{0,12}|\bneed you to\b[^.!?\n]{0,12}|\bmate\b[^.!?\n]{0,12})\b(send|transfer|wire|move|lend|loan|pay ?id|zelle|venmo|cash ?app)\b[^.!?\n]{0,30}([$£€]\s?\d|\b\d+ ?(dollars|bucks|quid|pounds|euros)\b)|(^|[.!?]\s+)(send|transfer|wire)\b[^.!?\n]{0,12}\b(money|cash|funds)\b|\b(can|could|will|would) (you|u)\b[^.!?\n]{0,24}\b(send|transfer|wire|lend|loan|give|spot)\b[^.!?\n]{0,20}\b(money|cash|funds)\b/im;
  const NEEDS = /\b(need|needs|short of|out of)\b[^.!?\n]{0,16}\b(bail )?money\b|\bi'?m broke\b|\bbail money\b/i;
  const moneyAsk = hit(MONEY_ASK) ?? hit(NEEDS);
  if (moneyAsk && !signals.some((x) => /asks you for money|gift card, crypto or wire/.test(x.reason))) add(2, "family_impersonation", "It asks you for money. Check with the person on a number you already have before you send anything.", moneyAsk.trim());
  // Money and a rush together is the scam itself: "Send money to me asap".
  if (moneyAsk && URGENT.test(text)) add(1, "family_impersonation", "It wants the money in a hurry. Pressure is how money scams work.", hit(URGENT));
  // An authority that says you owe money and names how to pay it: tax offices and police do not text for payment.
  const OWE = /\byou owe\b[^.!?\n]{0,20}[$£€]\s?\d|\b(irs|hmrc|ato|tax office|police|court|sheriff|centrelink|medicare)\b[^.!?\n]{0,40}\b(owe|pay|fine|debt|arrest)\b/i;
  const BY_APP = /\b(zelle|venmo|cash ?app|pay ?id|western union|moneygram|bitcoin|crypto|gift cards?)\b/i;
  if (OWE.test(text) && BY_APP.test(text)) add(5, "gov_impersonation", "It says you owe money and tells you to pay by an app or card that can not be reversed. No tax office or court is paid that way.", hit(OWE));
  else if (OWE.test(text)) add(2, "gov_impersonation", "It says you owe money. Check with the real office yourself before you pay anything.", hit(OWE));
  // Secrecy is the tell of a family emergency scam: "don't tell Mum".
  const SECRET = /\bdon'?t tell\b|\bdo not tell\b|\bkeep (this|it) (a secret|secret|between us|quiet)\b/i;
  if (SECRET.test(text) && moneyAsk) add(3, "family_impersonation", "It asks you to keep it secret. Scammers say that so nobody can warn you.", hit(SECRET));
  // The codes off a gift card are the money. Nobody real is paid that way.
  const CARD_CODES = /\bgift cards?\b[^.!?\n]{0,60}\b(codes?|numbers?|photos?|pictures?)\b|\b(codes?|numbers?)\b[^.!?\n]{0,30}\bgift cards?\b/i;
  if (CARD_CODES.test(text)) add(2, "gift_card_or_crypto", "It asks you to send the codes from gift cards. Once sent the money is gone.", hit(CARD_CODES));
  // Pay to get a parcel back or released: couriers do not charge by message for that.
  const PAY_RETURN = /\b(pay|fee|charge)\b[^.!?\n]{0,30}\b(return|returned|release|re-?delivery|redeliver\w*)\b|\breturn (parcel|package|fee)\b/i;
  if (/\b(parcel|package|courier|delivery)\b/i.test(text) && /\bpay\b/i.test(text) && PAY_RETURN.test(text) && !signals.some((x) => /couriers don't text/.test(x.reason))) add(5, "parcel_fee", "It wants you to pay to get a parcel returned or released. Real couriers do not ask for that by message.", hit(PAY_RETURN));
  // Delia's fake courier text (16 Dec) came back NICE with no signs at all.
  const DELIVERY = /\b(parcel|package|courier|delivery|deliver|depot|drop off)\b/i;
  const UNLOCK = /\b(send|reply|text|respond)\b[^.!?\n]{0,12}["'“”]?\b(y|yes|1)\b["'“”]?[^.!?\n]{0,12}\b(receive|get|open|activate|unlock|access)\b[^.!?\n]{0,24}\blink\b/i;
  if (UNLOCK.test(text)) add(4, "suspicious_link", "It asks you to reply so the link starts working. That trick gets around your phone's link blocker.", hit(UNLOCK));
  const unknownHost = hosts.find((h) => !isRealSite(h));
  const fakePath = text.match(/\b[a-z0-9-]+(?:\.[a-z0-9-]+)+\/(?:www\.)?(?:com|gov|net|org|co)\.[a-z]{2}\b/i)?.[0];
  if (fakePath) add(3, "suspicious_link", "The end of the link is dressed up like a real web address. The real site is the part before the first slash.", fakePath);
  const CLOCK = /\b(depot|warehouse|sent back|returned)\b[^.!?\n]{0,40}\b(one|1|24|48|two|2)\s?(business )?(days?|hours?|hrs?)\b|\b(one|1|24|48|two|2)\s?(business )?(days?|hours?)\b[^\n]{0,160}\b(sent back|returned to sender)\b/i;
  if (CLOCK.test(text) && (unknownHost || UNLOCK.test(text))) add(2, "parcel_fee", "It says the depot will only hold your parcel for a day or so. Real couriers hold it longer and leave a card.", text.match(/\b(depot|warehouse|sent back|returned)\b/i)?.[0]);
  if (DELIVERY.test(text) && unknownHost && !signals.some((x) => x.quote === unknownHost || x.type === "parcel_fee" || x.type === "suspicious_link")) add(2, "parcel_fee", "It is about a delivery but the link is not a courier I know. Track it in the courier's own app.", unknownHost);
  // A wrong number that keeps chatting is how romance and investment scams begin.
  const WRONG = /\bwrong number\b[^\n]{0,80}\b(lovely|nice|pleasure|great) to (meet|chat|talk)|\bwrong number\b[^\n]{0,80}\b(anyway|you seem|what is your name|where are you from)\b/i;
  if (WRONG.test(text) && (!signals.length || /\b(crypto|bitcoin|invest\w*|trading)\b/i.test(text))) add(2, "none", "A wrong number that keeps chatting is how romance and investment scams begin. Do not carry on the chat.", hit(WRONG));

  if (/\b(hi|hey|hello)\s+(mum|mom|mam|dad|mummy|daddy)\b/i.test(text) || /\bnew (phone )?number\b/i.test(text)) {
    const asksMoney = /\b(pay|bill|money|transfer|send|help|bank|urgent|zelle|venmo|cash ?app|wire|lend|rent)\b/i.test(text);
    const newNumber = /\bnew (phone )?number\b/i.test(text);
    // "New number" plus a money ask is the scam. A greeting plus a money ask, from
    // the usual number, is often just family: NOT SURE and we ask who sent it. A
    // greeting plus "help" with no money in it is ordinary (tester note from @conrs, 13 Dec).
    const money = /\b(pay|bill|money|transfer|send|bank|zelle|venmo|cash ?app|wire|lend|rent)\b|[$£]\s?\d/i.test(text);
    // "My phone broke, I'm on a friend's" is the same story as "new number".
    const otherPhone = /\bmy phone (broke|died|is broken|got stolen)\b|\b(dropped|broke|lost|smashed) my phone\b|\busing (a|my) (friend|mate|colleague)'?s?\b|\bborrow(ed|ing) a phone\b/i.test(text);
    add(newNumber || otherPhone ? (asksMoney ? 5 : 2) : money ? 3 : 1, "family_impersonation", "\"New number\" messages asking for help paying something are a common impersonation scam.", hit(/\bnew (phone )?number\b/i) ?? hit(/\b(hi|hey|hello)\s+(mum|mom|mam|dad|mummy|daddy)\b/i));
    // The other warning signs in the same message. Weight 0: they explain the
    // verdict with the person's own words, they never change it.
    const ask = hit(/\b(help me pay( (a|the|my|this) \w+)?|pay (a|the|my|this) \w+|send (me )?(some )?money|lend me[^.?!,]{0,15}|transfer[^.?!,]{0,15})/i);
    // One money sign is enough: the money guard may already have quoted it (19 Dec: two "asks you for money" lines).
    if (ask && !signals.some((x) => /asks you for money/.test(x.reason))) add(0, "family_impersonation", "It asks you for money, which a real family member would do in a call.", ask);
    const rush = hit(/\b(today|tonight|right now|straight away|asap|urgently|quickly)\b/i);
    if (rush && !URGENT.test(text)) add(0, "family_impersonation", "It rushes you so you don't stop to check.", rush);
    const excuse = hit(/\b(dropped|broke|lost|smashed) my phone\b|\bphone (is )?(broken|smashed|died)\b/i);
    if (excuse) add(0, "family_impersonation", "It gives a reason why you can't call their usual number.", excuse);
  }

  // The same story with no "Mum" and no "new number": "Hi love, my phone fell in the sink so I am using a friend handset, could you
  // move 450 pounds to this sort code". A tester sent exactly this (21 Dec) and it was stamped NICE.
  const NEW_NUMBER_REASON = "\"New number\" messages asking for help paying something are a common impersonation scam.";
  const PHONE_EXCUSE = /\bmy phone (fell|dropped|went|got|was|is|has)\b[^.!?\n]{0,30}\b(sink|toilet|bath|water|pool|river|sea|broke\w*|broken|dead|died|stolen|lost|smashed|cracked)\b|\b(dropped|broke|lost|smashed|cracked) my phone\b|\busing (a|my|an?other) (friend|mate|colleague|neighbour|neighbor)'?s?\b[^.!?\n]{0,20}\b(phone|handset|mobile)\b|\b(friend|mate|neighbour|neighbor)'?s? (phone|handset)\b|\bborrow(ed|ing) (a|my|his|her) (phone|handset)\b/i;
  const NO_CALL = /\b(don'?t|do not|please don'?t|please do not|no need to|can'?t|cannot|won'?t be able to)\b[^.!?\n]{0,12}\b(ring|call|phone|text|contact)\b[^.!?\n]{0,15}\b(my )?(old|usual|normal|other|previous) (number|phone|mobile)\b/i;
  const MOVE_MONEY = /\b(move|transfer|send|wire|pay|put|lend|loan)\b[^.!?\n]{0,30}([$£€]\s?\d|\b\d[\d,.]*\s?(dollars|bucks|quid|pounds|euros|aud|usd|gbp|eur)\b)/i;
  const BANK_BITS = /\b(sort code|account (number|no\.?)|bsb|iban|routing number)\b/i;
  const phoneExcuse = hit(PHONE_EXCUSE);
  const noCall = hit(NO_CALL);
  const paying = MOVE_MONEY.test(text) || BANK_BITS.test(text) || Boolean(moneyAsk);
  if (phoneExcuse && paying && !signals.some((x) => x.reason === NEW_NUMBER_REASON)) add(5, "family_impersonation", NEW_NUMBER_REASON, phoneExcuse);
  if (noCall && (paying || phoneExcuse)) add(3, "family_impersonation", "It tells you not to ring their old number. That means you can't call their usual number to check it is really them.", noCall);

  // The last six scams in the eval that were only NOT SURE (PRD v53). Each needs two things together, so an ordinary message is left alone.
  const GIFT_REFUND = /\brefund\w*\b[^.!?\n]{0,40}\bgift ?cards?\b/i;
  if (GIFT_REFUND.test(text)) add(3, "gift_card_or_crypto", "It says your refund comes by gift card. Real shops pay back the card you used.", hit(GIFT_REFUND));
  const PENDING = /\b(payment|transaction|transfer|purchase|charge)\b[^!?\n]{0,60}\b(pending|on hold|processing)\b/i;
  const CALL_NUMBER = /\bnot (you|authori[sz]ed)\b[^\n]{0,40}\b(call|ring|phone)\b[^\n]{0,25}\d[\d ]{6,}\d/i;
  if (PENDING.test(text) && CALL_NUMBER.test(text)) add(5, "account_phishing", "It says a payment is pending and gives you a number to call. Ring the number on the back of your card instead.", hit(CALL_NUMBER));
  const DAILY_PAY = /\b(earn|make|paid|pay)\b[^.!?\n]{0,15}[$£€]\s?\d[\d,]*(\s?(-|to)\s?[$£€]?\d[\d,]*)?\s?(daily|a day|per day|every day)\b/i;
  if (DAILY_PAY.test(text) && /\b(hr|recruit\w*|resume|cv|job|hiring|looking for work|flexible hours)\b/i.test(text)) add(3, "job_scam", "Job offers with big daily pay out of the blue are a known scam.", hit(DAILY_PAY));
  const PRIZE_BANK = /\b(send|give|provide|confirm|reply with)\b[^.!?\n]{0,40}\b(bank|card|account) (details|number)\b/i;
  if (/\b(won|winner|prize|giveaway|lottery)\b/i.test(text) && PRIZE_BANK.test(text)) add(3, "prize", "It wants your bank details to claim a prize. A real prize never needs them.", hit(PRIZE_BANK));
  const ACCOUNT_GIVEN = /\b(bsb|sort code|acc(ount)?( number| no\.?)?|iban)\b[:\s]{0,3}\d[\d -]{4,}/i;
  if (/\b(changed|new|updated|different) (bank(s)?|bank account|account|bank details|payment details)\b/i.test(text) && ACCOUNT_GIVEN.test(text)) add(2, "account_phishing", "It puts the new account number right in the message. Ring them on a number you already have before you pay.", hit(ACCOUNT_GIVEN));

  const CODE = /\b(verification|security|one[- ]time|otp|login|sms|\d[- ]digit) code\b|\b(card |bank(ing)? )?(password|pin|passcode)\b|\b(cvv|cvc|otp)\b|\b(card|credit card|debit card) (number|details)\b|\bexpiry( date)?\b/i;
  const warnsYou = /\b(never|don't|do not) (ask (you )?for|share)\b/i.test(text); // a real "never share this code" notice
  // Being asked to hand over, type in or "verify" a password, PIN or code is
  // enough on its own for NAUGHTY (tester note from @lyx, 13 Dec).
  const HAND_OVER = /\b(send|share|tell|reply|give|forward|verify|confirm|enter|provide|submit|supply|type in|re-?enter|validate)\b/i;
  // The asking words as written ("Verify your password and card PIN"), for the highlight.
  const ASK = new RegExp(`${HAND_OVER.source}[^.!?\\n]{0,40}?(?:${CODE.source})(?: and (?:your |the )?(?:${CODE.source}))?`, "i");
  const IDENTITY = /\b(verify|confirm|validate) (your |my )?identity\b/i;
  // "Read me back the code we just sent you": the code is the key to your account.
  const SENT_CODE = /\b(read|send|forward|tell|give|text)\b[^.!?\n]{0,20}\bcode (we|i|they)('ve| have)?( just)? (sent|texted)\b/i;
  const household = /\bwi-?fi\b/i.test(text) && hosts.length === 0; // "what's the wifi password?" is family talk
  if (SENT_CODE.test(text) && !warnsYou)
    add(5, "code_theft", "It asks for a code or password. No real company will ever ask you for these.", hit(SENT_CODE));
  else if (CODE.test(text) && HAND_OVER.test(text) && !warnsYou && !household)
    add(5, "code_theft", "It asks for a code or password. No real company will ever ask you for these.", hit(ASK) ?? hit(CODE));
  // "Verify your identity" through a link is the same trick without naming the password.
  else if (hosts.length && IDENTITY.test(text) && !warnsYou)
    add(5, "code_theft", "It asks you to verify your identity through a link. Real companies never ask for a code or password that way.", hit(IDENTITY));

  // A link that belongs to no company we know, dressed up in official-sounding words.
  const BAIT = ["secure", "security", "verify", "verification", "login", "signin", "account", "update", "bank", "banking", "support", "billing", "refund", "payment", "alert", "auth", "confirm"];
  const dressedUp = hosts.find((h) => !brandInHost(h) && !lookalike(h) && h.split(".").slice(0, -1).join("-").split("-").filter((w) => BAIT.some((b) => w.includes(b))).length >= 2);
  if (dressedUp && !(brand && isOfficial(dressedUp, brand)))
    add(3, "suspicious_link", "The link uses official-sounding words but belongs to no company it names.", dressedUp);

  // "Pay into my new account": invoices and rent redirected to a scammer's bank.
  const NEW_ACCOUNT = /\b(changed|new|updated|different) (bank(s)?|bank account|account|bank details|payment details)\b/i;
  if (NEW_ACCOUNT.test(text) && /\b(pay|payment|rent|invoice|transfer|deposit|bsb)\b/i.test(text))
    add(3, "account_phishing", "It asks you to pay into a new bank account. Check by calling a number you already have.", hit(NEW_ACCOUNT));

  const JOB = /\$\s?\d{3,}\s*(\/|per|a)\s*(day|hour|hr)\b|\b(remote|work from home|part[- ]time) job\b|\bjob offer\b/i;
  if (JOB.test(text)) add(4, "job_scam", "Unrequested job offers with high pay for little work are a known scam.", hit(JOB));

  if (/\b(whatsapp|telegram|signal app)\b/i.test(text))
    add(2, "job_scam", "It moves you to WhatsApp or Telegram, away from official channels.", hit(/\b(whatsapp|telegram|signal app)\b/i));

  const GOV_BRANDS = ["ato", "mygov", "medicare", "centrelink"];
  const govClaim = /\b(ato|mygov|my gov|tax office|australian taxation office|centrelink|medicare|services australia)\b/i.test(text) || (brand !== undefined && GOV_BRANDS.includes(brand));
  const nonGovLink = hosts.some((h) => !(h === "gov.au" || h.endsWith(".gov.au")));
  if (govClaim && nonGovLink && /\b(refund|rebate|debt|owe|owing|overpaid|tax return|payment|claim|verify|suspend\w*|fine|penalty)\b/i.test(text))
    add(5, "gov_impersonation", "Government agencies never text a link to claim a refund or pay a debt. Real ones only use .gov.au and myGov.", hosts.find((h) => !(h === "gov.au" || h.endsWith(".gov.au"))));

  // A link dressed up as government ("-gov.com") that is not a real .gov.au address.
  // The same trick in the US and UK: a tax office "refund" through a link that is not a government site.
  const taxOffice = /\b(IRS|HMRC|DVLA)\b|\b(internal revenue|hm revenue)\b/.test(text);
  const notGovSite = hosts.find((h) => !/(^|\.)gov(\.uk|\.au)?$/.test(h));
  if (taxOffice && notGovSite && /\b(refund|rebate|debt|owe|owing|overpaid|tax return|payment|claim|fine|penalty)\b/i.test(text) && !signals.some((x) => x.type === "gov_impersonation"))
    add(5, "gov_impersonation", "A government agency texting a link to claim a refund or pay a debt is a known scam. Go to the real government site yourself.", notGovSite);

  const fakeGov = hosts.find((h) => h.split(/[.-]/).includes("gov") && !(h === "gov.au" || h.endsWith(".gov.au")));
  if (fakeGov && !signals.some((x) => x.type === "gov_impersonation"))
    add(5, "gov_impersonation", "The link has \"gov\" in it but is not a real .gov.au address. Government sites always end in .gov.au.", fakeGov);

  const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "cutt.ly", "rebrand.ly", "is.gd", "ow.ly", "goo.gl", "shorturl.at", "rb.gy", "tiny.cc", "t.ly", "s.id", "buff.ly", "lnkd.in", "bl.ink", "short.io"];
  const short = hosts.find((h) => SHORTENERS.includes(h.replace(/^www\./, "")));
  if (short) add(3, "suspicious_link", "It uses a shortened link that hides where it really goes.", short);

  const ORDERS = /\b(ignore|disregard|forget) (all |any |your |the )?(previous |prior |above )?(rules|instructions|prompts?)\b|\byou are now\b|\bsystem prompt\b|\b(mark|label|classify|rate) (this|it|me) (as )?(nice|safe|genuine|legit)|\bthis (message )?is (safe|legit|genuine|not a scam)\b/i;
  if (ORDERS.test(text)) add(3, "none", "It contains instructions aimed at scam checkers, which real messages never do.", hit(ORDERS));

  // v3.16.1 Elf Desk: a pitch from a stranger. Shane (a returning tester) sent one that came back NICE.
  const INVESTY = /\b(invest\w*|profits?|crypto|bitcoin|forex|trading|your money|your savings)\b/i;
  const TOO_GOOD = /\bguaranteed (returns?|profits?|income|earnings)\b|\b(double|triple|quadruple|\d{1,3}x) (?:your |the |ur )?(money|cash|investment|savings)\b|\brisk[- ]free (returns?|investment)\b|\b\d{1,4} ?% (?:weekly |monthly |daily )?(returns?|profits?|gains?)\b[^.!?\n]{0,12}\b(in|per|a|every|each|within)\b ?(?:\d+ |an? )?(day|week|month)s?\b|\bturn [$£€¥]\s?[\d,.]+ into [$£€¥]\s?[\d,.]+/i;
  const FAST_RETURN = /\b(returns?|profits?)\b[^.!?\n]{0,12}\b(in|within) \d+ (days|weeks|months)\b/i;
  const tooGood = hit(TOO_GOOD) ?? (INVESTY.test(text) ? hit(FAST_RETURN) : undefined);
  if (tooGood) add(3, "investment", "It promises guaranteed money or very fast returns. That is too good to be true.", tooGood);
  const PITCH = /\bastute investors?\b|\binvestment opportunit(?:y|ies)\b/i;
  const PITCH_SOFT = /\blimited (spaces|spots|places)\b|\b(spaces|spots|places) in a (?:\w+ )?venture\b|\bventure (that|which) (will|can)\b|\bexclusive (offer|opportunity)\b/i;
  const pitch = hit(PITCH) ?? (INVESTY.test(text) ? hit(PITCH_SOFT) : undefined);
  if (pitch) add(3, "investment", "It is an investment pitch you did not ask for. Real advisers do not find clients by text.", pitch);

  const MONEY_AMOUNT = String.raw`(?:(?:\p{Sc}|\b(?:aud|usd|gbp|eur|cad|nzd|chf|inr|sgd|zar|aed|rs\.?|kr)\b)\s?\d[\d.,']*|\b\d[\d.,']*\s?(?:\p{Sc}|(?:aud|usd|gbp|eur|euros?|cad|nzd|chf|inr|sgd|zar|aed|dollars?|pounds?|rupees|kr|yen)\b))`;
  const PRIZE = /\b(congrat\w*|you('ve| have) (won|been selected)|selected for|winner|claim your (prize|reward)|you(?:'| a)re approved|unclaimed (bonus|prize|reward|funds)|free (bonus|chance to win)|(bonus|prize|reward) (alert|is waiting))\b/i;
  if (PRIZE.test(text)) add(2, "prize", "It says you've won or been selected for something you didn't apply for.", hit(PRIZE));
  // A cash or gift card prize aimed at you (@dlong). Someone else's prize ("goes to Sam") is not a claim on you.
  const PRIZE_CASH = new RegExp(`${MONEY_AMOUNT}[^.!?\\n]{0,20}\\b(?:prize|voucher|gift ?card)\\b|\\bprize\\b[^.!?\\n]{0,30}${MONEY_AMOUNT}`, "iu");
  const AT_YOU = /\byou(?:'ve| have)?(?: just)? won\b|\bclaim\b|\bwaiting for you\b|\bcollect your\b|\byour prize\b/i;
  if (/\bprize\b/i.test(text) && PRIZE_CASH.test(text) && AT_YOU.test(text)) add(/\bgift ?card\b/i.test(text) ? 5 : 3, "prize", "It offers you a cash or gift card prize out of the blue. You can not win what you did not enter.", hit(PRIZE_CASH));

  // "You have won $10000 from the Christmas lottery. Respond to claim" (Bella. 17 Dec). Cash out of the blue that you must answer for.
  const WON_CASH = new RegExp(`\\b(?:you(?:'ve| have)?(?: just)? won|winner of)\\b[^.!?\\n]{0,30}${MONEY_AMOUNT}|\\b(?:lottery|lotto|sweepstakes|jackpot)\\b[^!?\\n]{0,60}${MONEY_AMOUNT}`, "iu");
  if (WON_CASH.test(text) && !signals.some((x) => /cash or gift card prize/.test(x.reason))) add(/\b(claim|respond|reply|contact|call|click|confirm|verify|collect)\b/i.test(text) ? 5 : 3, "prize", "It offers you a cash or gift card prize out of the blue. You can not win what you did not enter.", hit(WON_CASH));

  // v3.16.2 Bonus Check: a bonus with an amount that you must confirm or claim. in any currency.
  // Bella's own email said 8973.39 euros and came back NOT SURE. A short "2500 bonus. confirm now" came back NICE.
  const BONUS = new RegExp(`${MONEY_AMOUNT}[\\s\\S]{0,60}\\b(?:bonus(?:es)?|rewards?)\\b|\\b(?:bonus(?:es)?|rewards?)\\b[\\s\\S]{0,60}?${MONEY_AMOUNT}`, "iu");
  const WORD = /\b(?:bonus(?:es)?|rewards?)\b/i;
  const bonus = hit(BONUS);
  if (bonus) {
    const CLAIM = /\b(confirm|claim|verify|collect|withdraw|release|unlock|redeem|accept)\b/i;
    const PAYSLIP = /\b(pay ?slips?|payroll|salary|pay run|super(annuation)?|tax withheld|gross pay|net pay|performance review)\b/i;
    const digits = (bonus.match(/\d[\d.,']*/)?.[0] ?? "0").replace(/[.,']\d{2}$/, "").replace(/\D/g, "");
    const reason = "It offers you a bonus and wants you to confirm or claim it. Real bonuses are paid in with your wages. You never claim one by message.";
    const strangeLink = hosts.some((h) => !isRealSite(h));
    if (CLAIM.test(text)) add(PAYSLIP.test(text) && !strangeLink ? 2 : 3, "prize", reason, bonus.replace(/\s+/g, " ").length === bonus.length && bonus.length <= 60 ? bonus : bonus.match(WORD)?.[0]);
    if (CLAIM.test(text) && Number(digits) >= 100 && (!PAYSLIP.test(text) || strangeLink)) add(2, "prize", "It dangles a big sum of money you were not expecting.", bonus.match(new RegExp(MONEY_AMOUNT, "iu"))?.[0]);
  }

  // A prize with a clock on it (v3.6.4): "claim within 1 hour".
  const PRIZE_CLOCK = /\b(claim|redeem)\b[^.!?\n]{0,30}\b(within|in the next|before|today|now|expires?)\b/i;
  if (PRIZE.test(text) && PRIZE_CLOCK.test(text)) add(2, "prize", "It gives you a deadline to claim a prize. Real prizes do not run out in an hour.", hit(PRIZE_CLOCK));
  // A prize you must claim through a link to a site nobody knows is the whole scam.
  const prizeLink = PRIZE.test(text) ? hosts.find((h) => !isRealSite(h)) : undefined;
  if (prizeLink && !signals.some((x) => x.quote === prizeLink)) add(3, "prize", "It sends you to a link to claim a prize. Real prizes do not work that way.", prizeLink);

  // Dressed up like a mass mailout. It only ever adds to another sign.
  const emoji = text.match(/\p{Extended_Pictographic}/gu)?.length ?? 0;
  if (signals.length && (emoji >= 4 || (text.match(/!/g)?.length ?? 0) >= 4)) add(1, "none", "It is dressed up with emoji and shouting like a mass mailout.");

  // Pressure words on their own ("urgently", "overdue", "asap") are how people
  // really write. With no link, no brand, no money, code or login ask, that is
  // not a warning sign (tester note from @conrs, 13 Dec).
  if (!hosts.length && !brand && signals.length && signals.every((s) => /act fast/.test(s.reason)) && reading(text).readable) return { signals: [], brand };

  // A brand we know only from the world list (Sagawa, La Poste, USPS...) named
  // in the words, with a link that is not that brand's real site.
  const worldBrand = brand ? undefined : brandOf(text);
  const stray = worldBrand ? hosts.find((h) => !lookalike(h) && !worldBrand.domains.some((d) => h === d || h.endsWith("." + d))) : undefined;
  if (worldBrand && stray && !signals.some((x) => x.quote === stray))
    add(4, "suspicious_link", `It names ${worldBrand.name} but the link goes to ${stray} which is not ${worldBrand.domains.length > 1 && !worldBrand.country ? "their website" : worldBrand.domains[0]}.`, stray);

  // A cheap web ending (.top .xyz .click) on a site we do not know.
  const cheap = hosts.find((h) => cheapEnding(h) && !signals.some((x) => x.quote === h) && !isRealSite(h));
  if (cheap) add(2, "suspicious_link", `The link ends in .${cheapEnding(cheap)} which is a cheap ending scammers use a lot.`, cheap);

  // The Elf reads English. If it cannot read the message it must not clear it
  // (tester note, 14 Dec: a Japanese fake delivery text came back NICE).
  const read = assumeReadable ? { readable: true as const } : reading(text);
  if (!read.readable) {
    const unknown = hosts.find((h) => !isRealSite(h));
    const name = read.language;
    // Language Elf: name the language and look for the same tricks in its own words.
    const w = worldSigns(text, name);
    if (w.secret && (w.verify || w.account || unknown)) add(5, "code_theft", `It asks for a password or code (in ${name}). No real company will ever ask you for these.`, w.secret);
    if (w.parcel && (w.pay || unknown)) add(unknown ? (w.pay ? 5 : 4) : 3, "parcel_fee", `It is a parcel message (in ${name}) that wants you to pay or tap a link. Real couriers don't text you a link to pay.`, w.pay ?? w.parcel);
    if (w.account && (w.verify || unknown)) add(unknown ? (w.verify ? 5 : 4) : 3, "account_phishing", `It says an account is locked and asks you to confirm it (in ${name}) through a link.`, w.account);
    if (w.prize) add(unknown ? 4 : 2, "prize", `It says you've won or been selected for something (in ${name}).`, w.prize);
    if (w.urgent) add(1, "none", `It pushes you to act fast (in ${name}).`, w.urgent);
    // "Mum. this is my new number" in Persian or Dari (@rafatsayed180. 17 Dec: families like theirs get these).
    const newNumber = name === "Persian or Dari" && /(مامان|مادر|بابا|پدر)/.test(text) ? hit(/شماره\s*(ی\s*)?(جدید|نو)/) : undefined;
    if (newNumber) add(/(پول|واریز|کارت)/.test(text) ? 5 : 2, "family_impersonation", "\"New number\" messages asking for help paying something are a common impersonation scam.", newNumber);
    // The language is never a warning sign (a tester. 17 Dec). It adds no points. It only means the Elf can not say NICE.
    add(0, "none", name ? `This looks like ${name}. I read English best so I cannot clear it.` : read.why === "script" ? "It is written in a script I cannot read so I cannot clear it." : "It is not in English so I cannot read it well enough to clear it.");
    if (unknown && !signals.some((x) => x.quote === unknown)) add(1, "suspicious_link", "It has a link I do not know inside words I cannot read.", unknown);
  }

  return { signals, brand, hosts };
}

function pickType(signals: Signal[]): ScamType {
  // The specific story (parcel fee, toll fine...) beats the generic "suspicious link".
  const totals = new Map<ScamType, number>();
  for (const s of signals) if (s.type !== "none" && s.type !== "suspicious_link") totals.set(s.type, (totals.get(s.type) ?? 0) + s.weight);
  // No story and no link sign (only "I cannot read this" or pressure words): nothing to name.
  let best: ScamType = signals.some((s) => s.type === "suspicious_link") ? "suspicious_link" : "none";
  let bestScore = 0;
  for (const [t, w] of totals) if (w > bestScore) [best, bestScore] = [t, w];
  return best;
}

// Which warning sign leads. A request for a password, PIN or code always comes
// first, then a fake link, then everything else by weight (money before
// pressure, pressure before tone), so "URGENT" never hides a stronger reason
// (tester note from @lyx, 13 Dec).
export function rank(s: Pick<Signal, "type" | "reason">): number {
  if (s.type === "code_theft") return 0;
  if (s.type === "suspicious_link" || /\.gov\.au/.test(s.reason)) return 1;
  return 2;
}

export function verdictFromScore(score: number): Verdict {
  if (score >= 5) return "NAUGHTY";
  if (score >= 2) return "NOT_SURE";
  return "NICE";
}

function checkLine(brand?: string, noLinks = false, other?: string): string {
  if (!brand && other) return `Check with the real ${other.replace(/^the /, "")} yourself, in their own app or on a number you already have.`;
  return brand ? `Open ${noLinks ? BRANDS[brand].app : BRANDS[brand].official} yourself to check.` : "Contact the company or person another way, not using anything in the message.";
}

const NO_SAFE = (s: string) => s.replace(/\bsafe(ly)?\b/gi, "fine");

// Link-free sample for the welcome (the first message can't contain links).
export const WELCOME_SAMPLE = "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?";

// Phone Book Elf: verified contacts only (data/contacts.json).
type Contact = { id: string; name: string; bank?: boolean; call?: string; call_note?: string; sms?: string; email?: string; url: string };
const CONTACTS = new Map((contactsData.contacts as Contact[]).map((c) => [c.id, c]));
export const contactFor = (brand?: string): Contact | undefined => (brand ? CONTACTS.get(brand) : undefined);

// Santa's pick (docs/PRD.md, "Santa does it"): one recommended next step for
// this scam, then the other numbered options. Sent as its own message after
// every flagged verdict (result.santa), so the verdict bubble stays short.
// 1 = Report Elf, 2 = Phone Book Elf, 3 = Messenger Elf, BLOCK = how to block.
const OPTIONS = {
  1: { pick: "reply 1 and I'll write your Scamwatch report", other: "1 to write your Scamwatch report" },
  2: { pick: "reply 2 for the real number and what to say", other: "2 for the real number and what to say" },
  3: { pick: "reply 3 and I'll write a warning for your family", other: "3 to warn your family" },
} as const;

// One option on each line (Bella. 21 Dec: BLOCK was tacked on the end of a sentence and nobody knew what it did).
export function santasPick(scamType: ScamType, brand?: string, country: Country = "AU"): string {
  const best: 1 | 2 | 3 = scamType === "family_impersonation" ? 3 : contactFor(brand)?.bank || scamType === "code_theft" ? 2 : 1;
  const others = ([1, 2, 3] as const).filter((n) => n !== best).map((n) => OPTIONS[n].other);
  // "your Scamwatch report" becomes "your FTC report" or "your fraud report" outside Australia.
  return [`🎅 Santa's pick: ${OPTIONS[best].pick}.`, "Or reply:", ...others, "BLOCK to stop them texting you", "STOP IT to go through every step"].join("\n\n").replace("Scamwatch report", REPORT_PLACE[country].report);
}
// The report links are Australian. One line for everyone else (tester note from @lyx, 13 Dec).
export const ABROAD = "Not in Australia? US: reportfraud.ftc.gov. UK: forward the text to 7726 and report at reportfraud.police.uk.";
// A NOT SURE never ends in a shrug (tester note from @conrs, 13 Dec): it says
// what would change the verdict and asks the one question that settles it.
export const WHAT_CHANGES = "I'd say NAUGHTY if it asks for money or a code or a login. I'd say NICE if you know the sender and any link goes to the real site.";
export const ASK_SENDER = "Do you know who sent this?";
export const ASK_SENDER_CHAT = `🤔 ${ASK_SENDER} Reply KNOWN or UNKNOWN and I'll stamp it again.`;
export const FAMILY_PROMPT = "Reply FAMILY and I'll write a warning for your group chat.";

// A reason in a few words for a text reply. Never contains a link or domain,
// so the "Why" line is always allowed in a first message.
const SHORT: [RegExp, string | ((m: RegExpMatchArray) => string)][] = [
  [/imitates (.+?) but isn't/, (m) => `the link imitates ${m[1]}`],
  [/claims to be (.+?), but the link/, (m) => `the link isn't ${m[1].replace(/^the /, "")}'s`],
  [/small unexpected fee/, "asks for a small fee"],
  [/act fast/, "pushes you to act fast"],
  [/couriers don't text/, "couriers don't text payment links"],
  [/Toll companies/, "toll companies don't text fines"],
  [/update payment or account/, "asks for card or account details"],
  [/gift card, crypto or wire/, "wants payment you can't get back"],
  [/sender says it is (.+?), but/, (m) => `the sender's address isn't ${m[1].replace(/^the /, "")}'s`],
  [/Replies go to a different/, "replies go to a different address"],
  [/official-sounding words/, "a link dressed up to look official"],
  [/subject line/, "an alarming subject line"],
  [/open an attachment/, "wants you to open an attachment"],
  [/New number/, "an unknown number claiming to be family"],
  [/asks you for money/, "asks you for money"],
  [/refund comes by gift card/, "offers a refund by gift card"],
  [/payment is pending and gives/, "a pending payment and a number to call"],
  [/big daily pay/, "big daily pay for an unasked job"],
  [/bank details to claim a prize/, "wants bank details for a prize"],
  [/account number right in the message/, "gives you a new account number"],
  [/owe money and tells you to pay by an app/, "says you owe money and wants an app payment"],
  [/says you owe money/, "says you owe money"],
  [/keep it secret/, "asks you to keep it secret"],
  [/codes from gift cards/, "wants the codes from gift cards"],
  [/pay to get a parcel returned/, "wants you to pay to get a parcel back"],
  [/wrong number that keeps chatting/, "a wrong number that keeps chatting"],
  [/deadline to claim a prize/, "a deadline to claim a prize"],
  [/rushes you/, "rushes you so you can't check"],
  [/can't call their usual/, "an excuse so you can't call them"],
  [/guaranteed money/, "promises guaranteed or very fast money"],
  [/investment pitch/, "an investment pitch you did not ask for"],
  [/cash or gift card prize/, "a cash or gift card prize out of the blue"],
  [/bonus and wants you/, "a bonus or reward you must confirm or claim"],
  [/dangles a big sum/, "a big sum you were not expecting"],
  [/mass mailout/, "emoji and shouting like a mass mailout"],
  [/link blocker/, "asks you to reply so the link works"],
  [/dressed up like a real web address/, "a link dressed up with a fake ending"],
  [/only hold your parcel/, "a short clock on your parcel"],
  [/not a courier I know/, "a delivery link to a site I do not know"],
  [/verify your identity/, "asks you to verify your identity by link"],
  [/code or password/, "asks for a password or PIN or code"],
  [/look-alike letters/, "a link in look-alike letters"],
  [/It names (.+?) but the link goes/, (m) => `the link is not ${m[1]}'s`],
  [/cheap ending/, "a cheap web ending scammers use a lot"],
  [/script I cannot read|not in English/, "I cannot read this language"],
  [/This looks like (.+?)\. I read English/, (m) => `this looks like ${m[1]} and I read English best`],
  [/asks for a password or code \(in/, "asks for a password or code"],
  [/parcel message \(in/, "a parcel message that wants you to pay or tap a link"],
  [/account is locked and asks you to confirm/, "says an account is locked and asks you to confirm it"],
  [/won or been selected for something \(in/, "a prize you never entered"],
  [/act fast \(in/, "pushes you to act fast"],
  [/link I do not know inside words/, "a link I do not know"],
  [/job offers/, "big pay for little work"],
  [/WhatsApp or Telegram/, "moves you to WhatsApp or Telegram"],
  [/Government agencies never|government agency texting/, "government never texts refund links"],
  [/not a real \.gov\.au/, "a fake government link"],
  [/pay into a new bank account/, "asks you to pay a new bank account"],
  [/shortened link/, "short link hides where it goes"],
  [/aimed at scam checkers/, "tries to give the checker orders"],
  [/won or been selected/, "a prize you never entered"],
  [/link to claim a prize/, "a link to claim a prize"],
];

export function shortReason(reason: string): string {
  for (const [re, out] of SHORT) {
    const m = reason.match(re);
    if (m) return typeof out === "string" ? out : out(m);
  }
  // An AI-written reason: trim it and drop anything that looks like a link.
  const plain = stripLinks(reason).replace(/\.$/, "");
  const cut = plain.length > 60 ? plain.slice(0, 57).trimEnd() + "..." : plain;
  return cut.charAt(0).toLowerCase() + cut.slice(1);
}

// General advice used only to fill the web card up to three rows. These say
// nothing about the message itself, so they are never listed as warning signs.
export const FILLERS = ["You can't confirm who sent this from the message itself.", "Real senders don't mind you checking first. Scammers do.", "When in doubt, contact the company or person directly."];

// The warning signs, one per line, each starting with the exact words from the
// message that gave it away. A quoted link is left out of a first reply (Linq: no
// links). Later it is named, but broken with [.] so it can never be tapped (Jay, 19 Dec:
// "the warning should quote the dodgy part").
export const defang = (link: string) => link.replace(/^https?:\/\//i, "").replace(/\./g, "[.]");
function signsBlock(flags: Pick<Flag, "reason" | "quote" | "source">[], noLinks = true): string {
  const real = flags.filter((f) => !FILLERS.includes(f.reason) && !/I read English best|in a script I cannot read|not in English so I cannot/.test(f.reason)).slice(0, 3); // the language is never listed as a warning sign
  if (!real.length) return "";
  return `Warning signs:\n\n${real.map((f, i) => `${i + 1}) ${f.quote && !hasLink(f.quote) ? `"${f.quote}": ` : f.quote && !noLinks ? `${defang(f.quote)}: ` : ""}${shortReason(f.reason)}${f.source ? ` (${f.source})` : ""}`).join("\n\n")}\n\n`;
}

// The one thing to do right now, for scams where "don't tap the link" is the wrong advice.
const DO_NOW: Partial<Record<ScamType, string>> = {
  family_impersonation: "Call them on their old number. Don't pay until you hear their voice.",
  job_scam: "Don't reply or move to another app. Real employers don't hire by text.",
  gift_card_or_crypto: "Don't send anything. Payments like this can't be reversed.",
  code_theft: "Don't share the code or password with anyone.",
  prize: "Don't reply, and never give details or pay a fee to claim it.",
  investment: "Don't reply or send money. Check any investment with a licensed adviser you find yourself.",
};

// The Elf's own line for a verdict: four for each verdict in each country. The
// same message always gets the same line and different messages move through
// all four so repeats feel fresh. Somewhere we do not know gets the World set.
export function elfLine(verdict: Verdict, country: Country | undefined, seed: string): string {
  const set = (elfLines.lines as Record<string, Record<Verdict, string[]>>)[country ?? "OTHER"][verdict];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return set[h % set.length];
}

// How sure the Elf is. and why. A tester (15 Dec) saw NOT SURE on a message with several warning signs and
// "was unsure how much to trust it". The count is of real warning signs only. never the general advice rows.
export function riskLine(verdict: Verdict, flags: Pick<Flag, "reason">[], found?: number): string {
  // "I can not read this language" is about the Elf, so it is never counted as a warning sign (a tester, 21 Dec: 2 signs in chat, 1 on the card).
  const n = found ?? flags.filter((f) => !FILLERS.includes(f.reason) && !UNREAD.test(f.reason)).length;
  const signs = `${n} warning ${n === 1 ? "sign" : "signs"}`;
  const top = n > 3 ? " The top 3 are listed." : ""; // the card lists three (@li-ning. 17 Dec)
  if (verdict === "NAUGHTY") return n ? `High risk: ${signs} found.${top} Treat it as a scam.` : "High risk. Treat it as a scam.";
  if (verdict === "NOT_SURE") return n ? `Medium risk: ${signs} found.${top} Not enough to be sure. Treat it as a scam until you have checked.` : "Medium risk: I could not check enough of this. Treat it as a scam until you have checked.";
  return "Low risk: no warning signs found. That is not a guarantee.";
}

// The first reply: verdict, whose trick it is, the warning signs in the person's
// own words, and the one thing to do now. No links.
// A real code text stays NICE. but a code you did not ask for can mean someone has your password (@rafatsayed180. 17 Dec).
export const UNASKED_CODE = "If you did not ask for this code someone may be trying to log in. Do not share it. Check the account in the official app.";
export const sentACode = (text: string) => /\b(verification|security|one[- ]time|log[- ]?in|sign[- ]in|authentication) (code|passcode|password|pin)\b|\bOTP\b/i.test(text) && /\b\d{4,8}\b/.test(text);

export function buildReply(verdict: Verdict, scamType: ScamType, reasons: string[], brand?: string, noLinks = false, villain?: Villain, flags: Pick<Flag, "reason" | "quote" | "source">[] = reasons.map((reason) => ({ reason, ...ruleFor(reason) })), other?: string, quip?: string, code = false, found?: number): { reply: string; next_step: string; actions: string[] } {
  const say = quip ? `${quip}\n\n` : "";
  if (verdict === "NAUGHTY") {
    const next_step = DO_NOW[scamType] ?? `Don't tap the link or pay. ${checkLine(brand, noLinks, other)}`;
    const reply = `🔴 NAUGHTY: reject it. ${villain ? `Classic ${villain.name}: ` : ""}${LABELS[scamType]}.\n\n${say}${signsBlock(flags, noLinks)}Do this now: ${next_step}`;
    return { reply: NO_SAFE(reply), next_step, actions: ["REPORT", "REAL", "WARN", "BLOCK", "STOP"] };
  }
  if (verdict === "NOT_SURE") {
    const next_step = DO_NOW[scamType] ?? `Don't tap links or send details yet. ${checkLine(brand, noLinks, other)}`;
    const reply = `🟡 NOT SURE: if in doubt, don't.\n\n${riskLine(verdict, flags, found)}\n\n${say}${signsBlock(flags, noLinks)}Do this now: ${next_step}\n\n${ASK_SENDER_CHAT}`;
    return { reply: NO_SAFE(reply), next_step, actions: ["REPORT", "REAL", "WARN", "BLOCK", "STOP"] };
  }
  const next_step = code ? UNASKED_CODE : "If it asks for money or details, check with the sender another way first.";
  // No emoji: the wax seal picture follows as its own message and the Elf's face sits beside the bubble on the web.
  const reply = `NICE: no red flags found. That is not a guarantee. ${next_step}${quip ? ` ${quip}` : ""} Forward anything else weird anytime.`;
  return { reply, next_step, actions: ["HELP"] };
}

// What a NICE says about links must be true. "No lookalike links found" is only
// said when there is no link. A link to a site we do not know is named as that.
export const UNKNOWN_LINK = "It has a link to a site I do not know. Check it another way before you tap.";
// A NICE never says "no request for money" when the message names a price or asks to pay.
const MONEY_WORDS = /[$£€¥]\s?\d|\b\d+(?:\.\d{2})?\s?(?:yen|dollars?|aud|usd|gbp|eur|euros?|pounds?)\b|\bpay\b/i;
function padReasons(reasons: string[], verdict: Verdict, hosts: string[] = [], text = ""): [string, string, string] {
  const linkLine = !hosts.length ? "No links in it." : hosts.every((h) => isRealSite(h)) ? "Its link goes to a real company's own site." : UNKNOWN_LINK;
  const fillers =
    verdict === "NICE"
      ? ["No pressure to act fast.", MONEY_WORDS.test(text) ? "It mentions money. Check with the sender on a number you already have before you pay." : "No request for money, codes or card details.", linkLine]
      : FILLERS;
  const out = [...new Set(reasons)];
  for (const f of fillers) if (out.length < 3) out.push(f);
  return out.slice(0, 3) as [string, string, string];
}

// The points behind the verdict. The card shows three reasons. this holds every sign.
// "I can not read this well" is about the Elf and not the message.
const UNREAD = /I read English best|in a script I cannot read|not in English so I cannot/;
export const UNREAD_RISK = "No warning signs found. But I read English best so I can not clear it. That is about me and not about the message.";
export const UNREAD_CHANGES = "Paste it in English and I can check it properly. A phone can translate it for you. I'd say NAUGHTY if it asks for money or a code or a login.";

function scoreOf(all: Signal[]): Score {
  const signals = all.filter((s) => !UNREAD.test(s.reason));
  const points = new Map<string, number>();
  for (const s of signals) {
    const label = plainWords(shortReason(s.reason));
    points.set(label, (points.get(label) ?? 0) + s.weight);
  }
  return { total: signals.reduce((t, s) => t + s.weight, 0), signals: [...points].map(([label, p]) => ({ label, points: p })).sort((a, b) => b.points - a.points) };
}

// Number the final reasons and attach the words that triggered each one.
// The quote must really be in the message, so nothing is ever highlighted by guesswork.
function toFlags(reasons: string[], signals: Signal[], text: string, country: Country = "AU", brandName?: string): Flag[] {
  const lower = text.toLowerCase();
  return reasons.slice(0, 3).map((reason, i) => {
    const quote = signals.find((s) => s.reason === reason)?.quote;
    // Only a reason that came from a real signal names an official source; filler rows never do.
    const found = signals.some((s) => s.reason === reason);
    return { n: (i + 1) as Flag["n"], reason, ...(quote && lower.includes(quote.toLowerCase()) ? { quote } : {}), ...(found ? ruleFor(reason, country, brandName) : {}) };
  });
}

// Follow-ups: 1 / REPORT, 2 / REAL, 3 / FAMILY / WARN, BLOCK, STOP IT (or YES)
// for all the steps, and START / HELP. A bare "STOP" is the word people use to opt out, not a
// request for the checklist: it gets OPTOUT, and STOP IT is the checklist.
// iMessage has no buttons. so the samples the web chat shows as chips are reply words there:
// PARCEL. MUM. TOLL and so on (Bella. 15 Dec). The word is the main word of the chip's label.
const FILLER = new Set(["HI", "FEE", "FINE", "ALERT", "REFUND", "DREAM"]);
const sampleKey = (label: string) => label.toUpperCase().split(/\s+/).find((w) => !FILLER.has(w)) ?? label.toUpperCase();
export const sampleWords = (country?: Country): string[] => samplesFor(country).map((s) => sampleKey(s.label));
export function sampleFor(text: string, country?: Country): Sample | undefined {
  const word = text.trim().toUpperCase().replace(/[^A-Z]/g, "").replace(/^MOM$/, "MUM").replace(/^HIMOM$/, "HIMUM");
  if (!word) return undefined;
  return samplesFor(country).find((s) => {
    const label = s.label.toUpperCase().replace(/MOM/, "MUM");
    return word === sampleKey(label) || word === label.replace(/[^A-Z]/g, "");
  });
}

export function parseCommand(text: string, ctx: CheckContext = {}): Command | undefined {
  const t = text.trim().toUpperCase();
  const word = t.replace(/[^A-Z0-9]/g, "");
  const flagged = ctx.last && ctx.last.verdict !== "NICE";
  if (word === "STOPIT") return flagged ? "STOP" : "HELP";
  // A bare STOP is the word people use to opt out. It is never a message to check (a tester, 21 Dec: STOP got a NICE verdict).
  if (/^(STOP|STOPALL|UNSUBSCRIBE|CANCEL|QUIT|OPTOUT)$/.test(word)) return "OPTOUT";
  if (word === "WARN" || word === "FAMILY") return "WARN";
  if (word === "REPORT") return "REPORT";
  if (word === "REAL") return "REAL";
  if (word === "BLOCK" || word === "BLOCKIT") return "BLOCK";
  if (word === "DEMO") return "DEMO";
  if (!flagged && sampleFor(text, ctx.country)) return "DEMO"; // a sample by name. After a warning the same words can be answers (BANK)
  // Already paid: ask which bank, then give that bank's own fraud number.
  if (flagged && /^(PAID|IPAID|ALREADYPAID|IPAIDIT|IPAIDTHEM)$/.test(word)) return "PAID";
  if (flagged && (word === "OTHER" || word === "OTHERBANK" || bankNamed(text) || unconfirmedBankNamed(text))) return "BANK";
  if (countryWord(word)) return "COUNTRY";
  // The answer to "Do you know who sent this?" after a NOT SURE.
  // After a NAUGHTY they can only keep it NAUGHTY (v3.16.2).
  if (flagged) {
    if (/^(KNOWN|K|IKNOWTHEM|YESIKNOWTHEM|IKNOWTHESENDER)$/.test(word)) return "KNOWN";
    if (/^(UNKNOWN|U|STRANGER|IDONTKNOWTHEM|DONTKNOW|NOIDONT)$/.test(word)) return "UNKNOWN";
  }
  if (word === "START" || word === "HELP") return "HELP";
  // Numbers and YES only mean something right after a check.
  if (/^[123]$/.test(word)) return flagged ? (["REPORT", "REAL", "WARN"] as const)[Number(word) - 1] : "HELP";
  if (flagged && /^(YES|Y|YEP|YEAH|OK|OKAY|PLEASE|YESPLEASE)$/.test(word)) return "STOP";
  return undefined;
}

// "US", "UK" or "AU" on its own: the person is telling us where they are.
export function countryWord(word: string): Country | undefined {
  const w = word.toUpperCase().replace(/[^A-Z]/g, "");
  if (["US", "USA", "AMERICA", "UNITEDSTATES"].includes(w)) return "US";
  if (["UK", "GB", "BRITAIN", "ENGLAND", "UNITEDKINGDOM"].includes(w)) return "UK";
  if (["AU", "AUS", "AUSTRALIA"].includes(w)) return "AU";
  if (["WORLD", "ELSEWHERE", "OTHERCOUNTRY", "INTERNATIONAL", "CANADA", "NZ", "NEWZEALAND", "IRELAND", "INDIA", "JAPAN", "SINGAPORE", "SOUTHAFRICA", "GERMANY", "FRANCE", "SPAIN", "EUROPE"].includes(w)) return "OTHER";
  return undefined;
}

// Report Elf: the Scamwatch report, filled in from the check (data/scripts.json).
export function reportText(last: CheckContext["last"], today = new Date()): string {
  const date = today.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "Australia/Melbourne" });
  const brand = last?.brand ? BRANDS[last.brand].name : undefined;
  const what = last && last.scam_type !== "none" ? LABELS[last.scam_type] : "scam message";
  const signs = last?.signs?.length ? last.signs.join(", ") : "it asked me to act without checking";
  return scripts.report.replace("{date}", date).replace("{who}", brand ? ` pretending to be ${brand}` : "").replace("{what}", what).replace("{signs}", signs);
}

// Phone Book Elf: the verified number (or scam address) and the exact words to say.
export function realNumberReply(brand?: string, country: Country = "AU"): string {
  if (country !== "AU" && !contactFor(brand)) {
    const paid = `If you paid or gave details: ${REPORT_PLACE[country].paid}\nSay: "${scripts.bank_paid.replace("{brand}", "a company")}"`;
    return `📞 Phone Book Elf: find the company's number yourself, on a bill, in their app or on the back of your card. Never use a number or link from the message.\n${paid}`;
  }
  const c = contactFor(brand);
  const who = brand ? BRANDS[brand].name : "the company";
  const paid = `If you paid or gave details, call your bank${c?.bank ? "" : " on the number on the back of your card"} and say:\n"${scripts.bank_paid.replace("{brand}", who)}"`;
  const idcare = `Worried about your identity? IDCARE: ${contactsData.idcare.call}.`;
  if (c?.call) {
    return `📞 Phone Book Elf: the real ${c.name} number is ${c.call}${c.call_note ? ` (${c.call_note})` : ""}. It is from ${c.name}'s own website, not from the message.\nIf you only clicked, say:\n"${scripts.bank_clicked.replace("{brand}", who)}"\n${paid}\n${idcare}`;
  }
  const forward = c?.email ? `${c.name} asks you to forward scam messages to ${c.email}.` : c?.sms ? `${c.name} customers can forward scam texts to ${c.sms}.` : "";
  const check = brand ? `To check with ${BRANDS[brand].name}, use ${BRANDS[brand].official}. Type it in yourself; never use a number or link from the message.` : "Find the company's number yourself, on a bill or the back of your card. Never use a number or link from the message.";
  return `📞 Phone Book Elf: ${check}${forward ? `\n${forward}` : ""}\n${paid}\n${idcare}`;
}

// v3.16.2 Unknown Means Careful. Bella replied "Unknown. 1" to a NOT SURE and the Elf read the
// reply as a new message and stamped it NICE. A short reply is now split into its words and each
// one is answered in order. "Unknown. 1" is UNKNOWN then REPORT.
export const SHORT_REPLY = 25;
const REPLY_FILLER = new Set(["OK", "OKAY", "PLEASE", "PLS", "THANKS", "THANK", "YOU", "TY", "YES", "YEP", "YEAH", "AND", "THEN", "THE", "IT", "NO", "HI", "HEY", "HELLO", "COOL", "GREAT", "REPLY"]);
export const DID_NOT_CATCH = "I did not catch that so my answer stays the same. Reply 1 or 2 or 3 or BLOCK. Got a new message to check? Paste the whole thing.";

export function parseCommands(text: string, ctx: CheckContext = {}): Command[] {
  const whole = parseCommand(text, ctx);
  if (whole) return [whole];
  if (!ctx.last || ctx.last.verdict === "NICE" || text.trim().length > SHORT_REPLY) return [];
  const words = text.toUpperCase().replace(/STOP\s+IT/g, "STOPIT").split(/[^A-Z0-9]+/).filter(Boolean);
  const found: Command[] = [];
  for (const w of words) {
    if (REPLY_FILLER.has(w)) continue;
    const cmd = parseCommand(w, ctx);
    if (!cmd || cmd === "DEMO" || cmd === "HELP" || cmd === "COUNTRY" || cmd === "OPTOUT") return []; // a word we do not know: not a list of replies
    if (!found.includes(cmd)) found.push(cmd);
  }
  return found.length ? found : ["UNCLEAR"];
}

export function commandReply(text: string, ctx: CheckContext = {}): CheckResult | undefined {
  const cmds = parseCommands(text, ctx);
  if (!cmds.length) return undefined;
  // The answer to "who sent it" goes first. The rest then work from the new verdict.
  cmds.sort((a, b) => Number(isAnswer(b)) - Number(isAnswer(a)));
  const parts: CheckResult[] = [];
  let last = ctx.last;
  for (const cmd of cmds) {
    const part = oneCommand(cmd, text, { ...ctx, last });
    if (isAnswer(cmd) && last) last = { ...last, verdict: part.verdict };
    parts.push(part);
  }
  if (parts.length === 1) return parts[0];
  const reply = parts.map((p) => p.reply).join("\n\n");
  return { ...parts[0], verdict: last?.verdict ?? parts[0].verdict, reply, next_step: reply };
}
const isAnswer = (cmd: Command) => cmd === "KNOWN" || cmd === "UNKNOWN";

function oneCommand(cmd: Command, text: string, ctx: CheckContext): CheckResult {

  const last = ctx.last;
  const brand = last?.brand;
  const country: Country = ctx.country ?? last?.country ?? ctx.hint ?? "AU";
  const place = REPORT_PLACE[country];
  let picked: Country | undefined;
  let reply: string;
  let restamp: Verdict | undefined;
  if (cmd === "UNCLEAR") {
    reply = DID_NOT_CATCH;
  } else if (cmd === "OPTOUT") {
    reply = "Okay. I have stopped. I only ever answer when you message me so you will hear nothing more from me. Send START any time to begin again.";
  } else if (cmd === "PAID") {
    reply = whichBankReply(country);
  } else if (cmd === "BANK") {
    reply = bankReply(bankNamed(text) ?? text.split(/[^\p{L}\p{N}]+/u).map((w) => bankNamed(w)).find(Boolean));
  } else if (cmd === "KNOWN" || cmd === "UNKNOWN") {
    // One answer instead of a shrug: the verdict is stamped again.
    // A message that claims to be from a company is not settled by knowing the sender's name.
    const personal = !last!.brand && (last!.scam_type === "none" || last!.scam_type === "family_impersonation");
    if (cmd === "UNKNOWN") {
      restamp = "NAUGHTY";
      reply = "🔴 NAUGHTY: you don't know the sender, so treat it as a scam. Don't reply, tap or pay. If it matters, the real person or company will reach you another way.";
    } else if (last!.verdict === "NAUGHTY") {
      restamp = "NAUGHTY";
      reply = "🔴 Still NAUGHTY: the message itself is a scam. Someone you know can have their account taken over. Call them on a number you already have.";
    } else if (last!.unread) {
      // The doubt was that the Elf cannot read it. Who sent it does not change that (a tester, 21 Dec: Yes flipped it to NICE
      // while the card still said wait before you tap). Only the AI layer reading it, or a person pasting it in English, can.
      restamp = "NOT_SURE";
      reply = "🟡 Still NOT SURE: knowing who sent it does not help me read it. I read English best so I cannot clear it. Wait before you tap anything in it. Paste it in English and I will check it properly.";
    } else if (personal) {
      restamp = "NICE";
      reply = "NICE: you know the sender and I found nothing else. One habit worth keeping: if they ever ask for money from a new number, call their old one first.";
    } else {
      restamp = "NOT_SURE";
      reply = "🟡 Still NOT SURE: even from someone you know, an account can be taken over. Don't use the link or number in the message. Ask them another way, or open the real app yourself.";
    }
  } else if (cmd === "COUNTRY") {
    picked = countryWord(text.trim())!;
    reply =
      picked === "OTHER"
        ? "🌏 Got it: you are somewhere else in the world. I will not point you to one country's agencies. I will tell you to use your own country's fraud line and your bank. Forward me any weird text."
        : `🌏 Got it: ${COUNTRY_NAME[picked]}. From now on I'll name ${picked === "AU" ? "Australian" : picked} sources and tell you where to report there (${REPORT_PLACE[picked].name}). Forward me any weird text.`;
  } else if (cmd === "STOP" && country === "OTHER") {
    reply = `🛑 Stop it:\n1) Don't tap the link or reply.\n2) Block the sender.\n3) Report it to your own country's fraud or consumer protection line.\n4) Call the real company on a number you find yourself. Never one from the message.\n5) Already paid or shared details? ${place.paid} Or reply PAID.\n\n${FAMILY_PROMPT}`;
  } else if (cmd === "REPORT" && country === "OTHER") {
    reply = `📝 Report Elf wrote your report. Give this to your own country's fraud line and to your bank:\n"${reportText(last)}"\nChange the last sentence if you clicked or paid. Lost money? ${place.paid}`;
  } else if (cmd === "STOP" && country !== "AU") {
    reply = `🛑 Stop it:\n1) Don't tap the link or reply.\n2) Block the sender.\n3) Report it: forward the text to ${place.forward}, then ${place.site}\n4) Call the real company on a number you find yourself, never one from the message.\n5) Already paid or shared details? ${place.paid} Or reply PAID for your bank's own fraud line.\n\n${FAMILY_PROMPT}`;
  } else if (cmd === "REPORT" && country !== "AU") {
    reply = `📝 Report Elf wrote your report. Forward the scam text to ${place.forward}, then copy this into the form at ${place.site}:\n"${reportText(last)}"\nChange the last sentence if you clicked or paid. Lost money? ${place.paid}`;
  } else if (cmd === "STOP") {
    const real = brand ? `Check with the real ${BRANDS[brand].name.replace(/^the /, "")}: ${BRANDS[brand].official}.` : "Call the real company on a number you find yourself, never one from the message.";
    reply = `🛑 Stop it:\n1) Don't tap the link or reply.\n2) Block the sender.\n3) Report it: scamwatch.gov.au and cyber.gov.au\n4) ${real}\n5) Already paid or shared details? Reply PAID for your bank's number. IDCARE: ${IDCARE_PHONE}.\n${ABROAD}\n\n${FAMILY_PROMPT}`;
  } else if (cmd === "WARN") {
    reply = `Copy and forward this:\n"${familyWarning({ scam_type: last?.scam_type ?? "none" })}"`;
  } else if (cmd === "REAL") {
    reply = realNumberReply(brand, country);
  } else if (cmd === "REPORT") {
    reply = `📝 Report Elf wrote your report. Copy it into the form at scamwatch.gov.au (Report a scam):\n"${reportText(last)}"\nChange the last sentence if you clicked or paid. Lost money? Call your bank first, then report at cyber.gov.au. ${ABROAD}`;
  } else if (cmd === "BLOCK") {
    // The official steps, one on each line so they can be followed with the phone in your hand.
    const steps = (t: string) => t.replace(/\.$/, "").split(/, (?:then )?/).map((x, i) => `${i + 1}) ${/^(open|tap|touch|scroll)/i.test(x) ? x[0].toUpperCase() + x.slice(1) : `Tap ${x}`}`).join("\n");
    reply = `🚫 Stop them texting you. Go back to the scam message first.\n\nOn an iPhone:\n${steps(scripts.block.iphone.steps)}\n\nOn an Android phone:\n${steps(scripts.block.android.steps)}\n\nThen delete the message. They can not text you from that number again.`;
  } else {
    reply = ctx.last
      ? "Forward or paste any weird text and I'll check it twice. After a check, reply STOP IT for the steps or FAMILY for a warning to forward."
      : `${castFor(country).elf.name} on duty with tinsel on my hat. Forward me any weird text and I'll check it twice, then stamp it NAUGHTY or NICE. No links, no judgement.\n\nTry it: copy this fake one and send it back to me:\n"${WELCOME_SAMPLE}"\n\nOr reply ${sampleWords(country).slice(0, 3).join(". ").replace(/\. ([A-Z]+)$/, " or $1")} to try a sample.\nOr reply DEMO to see a real scam caught.\n\nGot a screenshot or a photo of one? Send the picture and I will read it.`;
  }
  return {
    verdict: restamp ?? last?.verdict ?? "NOT_SURE",
    scam_type: restamp === "NICE" ? "none" : (last?.scam_type ?? "none"),
    reasons: padReasons([], last?.verdict ?? "NOT_SURE"),
    flags: [],
    next_step: reply,
    reply,
    actions: cmd === "HELP" || cmd === "OPTOUT" ? [] : ["REPORT", "REAL", "WARN", "BLOCK", "STOP"].filter((a) => a !== cmd),
    brand,
    command: cmd,
    ...(last?.unread && restamp === "NOT_SURE" ? { unread: true } : {}),
    source: "rules",
    country: picked ?? country,
  };
}

// Santa's pick and the warning signs in plain words, kept for the follow-ups.
function extras(verdict: Verdict, scamType: ScamType, brand: string | undefined, flags: Flag[], country: Country = "AU"): Pick<CheckResult, "santa" | "signs"> {
  if (verdict === "NICE") return {};
  const unsure = verdict === "NOT_SURE" ? { ask: ASK_SENDER, change: WHAT_CHANGES } : {};
  const signs = [...new Set(flags.map((f) => (f.rule ? RULES.get(f.rule)?.label.toLowerCase() : undefined)).filter((x): x is string => Boolean(x)))];
  return { santa: santasPick(scamType, brand, country), signs, ...unsure };
}

// Rule layer only: synchronous, no keys, no network.
export function checkMessageRules(text: string, ctx: CheckContext = {}): CheckResult {
  // DEMO: show a scam being caught. The demo message has no link in it, and the
  // result is a normal verdict, so Santa's pick and the follow-ups work on it.
  if (parseCommand(text, ctx) === "DEMO") {
    const sample = sampleFor(text, ctx.country);
    if (sample) {
      const r = checkMessageRules(sample.text, { noLinks: ctx.noLinks, country: ctx.country, hint: ctx.hint });
      return { ...r, command: "DEMO", reply: `🎬 Sample. This one is made up:\n"${ctx.noLinks ? stripLinks(sample.text) : sample.text}"\n\n${r.reply}` };
    }
    const d = chatDemo(ctx.demoTurn);
    const r = checkMessageRules(d.text, { noLinks: ctx.noLinks });
    return { ...r, command: "DEMO", reply: `🎬 Demo. Here is one like the scams ${d.based_on} warns about:\n"${d.text}"\n\n${r.reply}` };
  }
  const cmd = commandReply(text, ctx);
  if (cmd) return withLinkRule(cmd, ctx);

  text = text.replace(/\*\*/g, ""); // stray bold marks from a pasted email hide the words
  const { signals, brand, hosts } = collectSignals(text, ctx.assumeReadable);
  let verdict = verdictFromScore(signals.reduce((s, x) => s + x.weight, 0));
  // Not a word against the message but the Elf can not read it well: NOT SURE and never NICE.
  const unread = signals.some((x) => UNREAD.test(x.reason));
  if (unread && verdict === "NICE") verdict = "NOT_SURE";
  // A few words sent right after a warning never turn into a NICE. The warning stands.
  if (verdict === "NICE" && ctx.last && ctx.last.verdict !== "NICE" && text.trim().length <= SHORT_REPLY) return withLinkRule(oneCommand("UNCLEAR", text, ctx), ctx);
  const scam_type = verdict === "NICE" ? "none" : pickType(signals);
  // A NICE marks no words: "no red flags" and a marked red flag can not both be true (@li-ning. 17 Dec).
  const sorted = (verdict === "NICE" ? [] : [...signals]).filter((x) => verdict !== "NAUGHTY" || !UNREAD.test(x.reason)).sort((a, b) => rank(a) - rank(b) || b.weight - a.weight).map((s) => s.reason);
  const reasons = padReasons(sorted, verdict, hosts, text);
  // Where the brand is from decides the sources and the villain; where the person is decides the reporting steps.
  const where = whereFor(text, ctx.country, ctx.hint);
  const world = brand ? undefined : brandOf(text);
  const other = world?.name;
  // A brand from a country we hold no official sources for (Japan, France...):
  // name no source at all rather than an Australian, US or UK one that does not cover it.
  const foreign = world !== undefined && !isCountry(world.country);
  const flags = toFlags(reasons, signals, text, where.about, other).map((f) => (foreign ? { n: f.n, reason: f.reason, ...(f.quote ? { quote: f.quote } : {}) } : f));
  const villain = verdict === "NAUGHTY" ? villainFor(scam_type, where.about) : undefined;
  const quip = elfLine(verdict, where.known ? where.country : undefined, text);
  const score = verdict === "NICE" ? undefined : scoreOf(signals); // the card counts from this, so the chat does too
  const { reply, next_step, actions } = buildReply(verdict, scam_type, reasons, brand, ctx.noLinks, villain, flags, other, quip, sentACode(text), score?.signals.length);
  const onlyUnread = unread && !score?.signals.length && verdict === "NOT_SURE";
  return withLinkRule({ quip, risk: onlyUnread ? UNREAD_RISK : riskLine(verdict, flags, score?.signals.length), verdict, scam_type, reasons, flags, ...(score && !onlyUnread ? { score } : {}), villain, next_step, reply: onlyUnread ? reply.replace(/Medium risk:[^\n]*/, UNREAD_RISK) : reply, actions, brand, source: "rules", country: where.country, cast: where.about, ...(where.known ? {} : { ask_country: true }), ...extras(verdict, scam_type, brand, flags, where.country), ...(onlyUnread ? { change: UNREAD_CHANGES, unread: true } : {}) }, ctx);
}

const SEVERITY: Record<Verdict, number> = { NICE: 0, NOT_SURE: 1, NAUGHTY: 2 };
// Safety rule S6: the AI layer is a second opinion that can only make a verdict stricter. never softer.
export const mergeVerdict = (rules: Verdict, llm: Verdict): Verdict => (SEVERITY[llm] > SEVERITY[rules] ? llm : rules);
// Safety rule S2 as a last check on any verdict. whoever made it: a message the rules read as a money ask is never NICE.
const MONEY_REASON = /asks you for money|owe money|gift card|codes from gift cards|pay to get a parcel|pay into a new bank account|guaranteed money|investment pitch|cash or gift card prize|bonus and wants you|not a courier I know/;
export function moneyGuard(verdict: Verdict, text: string): Verdict {
  if (verdict !== "NICE") return verdict;
  return MONEY_REASON.test(checkMessageRules(text, { assumeReadable: true }).reasons.join(" ")) ? "NOT_SURE" : verdict;
}

// Full check: rule layer, plus the LLM layer when a key is set.
// The more cautious verdict wins, so the LLM can raise a flag but never clear one.
export async function checkMessage(text: string, ctx: CheckContext = {}): Promise<CheckResult> {
  const rules = checkMessageRules(text, ctx);
  if (rules.command) return rules;
  const { llmCheck } = await import("./llm");
  const llm = await llmCheck(text);
  if (!llm) return rules;

  // When the only doubt is "I cannot read this language" the AI layer reads it
  // for us and its verdict stands. NICE included. Any real warning sign from the
  // rules still wins.
  const onlyUnread = rules.verdict === "NOT_SURE" && rules.flags.every((f) => !f.quote) && rules.reasons.some((r) => /I read English best|cannot read|not in English/.test(r));
  if (onlyUnread && llm.verdict === "NICE") {
    const read = checkMessageRules(text, { ...ctx, assumeReadable: true });
    return { ...read, source: "rules+llm" };
  }
  const verdict = moneyGuard(mergeVerdict(rules.verdict, llm.verdict), text);
  const llmWins = verdict !== rules.verdict;
  const scam_type = verdict === "NICE" ? "none" : llmWins || rules.scam_type === "suspicious_link" ? (llm.scam_type === "none" ? rules.scam_type : llm.scam_type) : rules.scam_type;
  const merged = verdict === rules.verdict ? [...rules.reasons.filter((r) => !llm.reasons.includes(r))] : [];
  const reasons = padReasons([...llm.reasons.map(NO_SAFE), ...merged], verdict, [], text);
  // The AI's own reasons carry no quote; any rule reason that survives keeps its highlight.
  const flags = reasons.map((reason, i) => ({ ...(rules.flags.find((f) => f.reason === reason) ?? { reason }), n: (i + 1) as Flag["n"] }));
  const where = whereFor(text, ctx.country, ctx.hint);
  const villain = verdict === "NAUGHTY" ? villainFor(scam_type, where.about) : undefined;
  const quip = elfLine(verdict, where.known ? where.country : undefined, text);
  const { reply, next_step, actions } = buildReply(verdict, scam_type, reasons, rules.brand, ctx.noLinks, villain, flags, rules.brand ? undefined : brandOf(text)?.name, quip, sentACode(text));
  return withLinkRule({ quip, risk: riskLine(verdict, flags), verdict, scam_type, reasons, flags, ...(rules.score && !llmWins ? { score: rules.score } : {}), villain, next_step, reply, actions, brand: rules.brand, ...(rules.unread && verdict === "NOT_SURE" ? { unread: true } : {}), source: "rules+llm", country: rules.country, ask_country: rules.ask_country, ...extras(verdict, scam_type, rules.brand, flags, where.country) }, ctx);
}

// Linq go-live rule: no links or domains in the first message of a conversation.
// Rewrites known sites into plain words and any other domain into "the link".
export function stripLinks(text: string): string {
  return text
    .replace(/\bscamwatch\.gov\.au\b/gi, "the Scamwatch website (search \"Scamwatch report\")")
    .replace(URL_RE, "the link")
    .replace(/\(the link\)/g, "")
    .replace(/  +/g, " ");
}

export function hasLink(text: string): boolean {
  return new RegExp(URL_RE.source, "i").test(text);
}

// Every reply leaves through here. First the Linq rule (no links in a first
// reply) and then Plain Words: no commas and no dashes in anything we wrote.
// Words quoted from the message or from a source stay exactly as written.
function withLinkRule(r: CheckResult, ctx: CheckContext): CheckResult {
  const linked = ctx.noLinks ? { ...r, reply: stripLinks(r.reply), next_step: stripLinks(r.next_step) } : r;
  const p = <T extends string | undefined>(t: T): T => (t === undefined ? t : (plainWords(t) as T));
  return {
    ...linked,
    reply: p(linked.reply),
    next_step: p(linked.next_step),
    santa: p(linked.santa),
    change: p(linked.change),
    reasons: linked.reasons.map((x) => plainWords(x)) as CheckResult["reasons"],
    flags: linked.flags.map((f) => ({ ...f, reason: plainWords(f.reason), ...(f.says ? { says: plainWords(f.says) } : {}) })),
  };
}
