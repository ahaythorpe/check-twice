// Check Twice brain: decides NAUGHTY (likely scam), NICE (no red flags found)
// or NOT_SURE, and writes an iMessage-length reply that finishes a job.
// Rule layer always runs with no keys. The optional LLM layer lives in llm.ts.

import { IDCARE_PHONE, familyWarning } from "./stopit";
import { villainFor, type Villain } from "./villains";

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
  | "gov_impersonation"
  | "suspicious_link"
  | "none";

export type Command = "STOP" | "WARN" | "REAL" | "REPORT" | "HELP";

export interface CheckResult {
  verdict: Verdict;
  scam_type: ScamType;
  reasons: [string, string, string];
  // The same reasons, numbered, each with the exact words from the message that
  // gave it away (when there are any) so the page can highlight them.
  flags: Flag[];
  villain?: Villain; // which Scam Squad member uses this trick
  next_step: string;
  reply: string;
  actions: string[];
  brand?: string; // claimed sender, if we recognised one
  command?: Command; // set when the text was a follow-up keyword
  source: "rules" | "rules+llm";
}

export interface Flag {
  n: 1 | 2 | 3;
  reason: string;
  quote?: string; // copied from the message, never invented
}

export interface CheckContext {
  noLinks?: boolean; // first reply in a chat: Linq allows no links or domains
  mode?: Mode;
  last?: Pick<CheckResult, "verdict" | "scam_type" | "brand">; // previous check in this chat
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
  anz: { name: "ANZ", domains: ["anz.com.au", "anz.com"], official: "the ANZ app or call 13 13 14", app: "the ANZ app or call 13 13 14" },
  nab: { name: "NAB", domains: ["nab.com.au"], official: "the NAB app or call 13 22 65", app: "the NAB app or call 13 22 65" },
  telstra: { name: "Telstra", domains: ["telstra.com.au", "telstra.com"], official: "the My Telstra app or telstra.com.au", app: "the My Telstra app" },
  optus: { name: "Optus", domains: ["optus.com.au"], official: "the My Optus app or optus.com.au", app: "the My Optus app" },
  paypal: { name: "PayPal", domains: ["paypal.com"], official: "the PayPal app or paypal.com", app: "the PayPal app" },
  amazon: { name: "Amazon", domains: ["amazon.com.au", "amazon.com"], official: "the Amazon app or amazon.com.au", app: "the Amazon app" },
  apple: { name: "Apple", domains: ["apple.com", "icloud.com"], official: "Settings on your iPhone or apple.com", app: "Settings on your iPhone" },
  dhl: { name: "DHL", domains: ["dhl.com", "dhl.com.au"], official: "dhl.com.au", app: "the DHL app" },
};

const LABELS: Record<ScamType, string> = {
  parcel_fee: "fake parcel fee",
  toll_fine: "fake toll or fine",
  family_impersonation: "\"Hi Mum/Dad, new number\" scam",
  job_scam: "fake job offer",
  account_phishing: "fake account or payment alert",
  gift_card_or_crypto: "gift card or crypto payment request",
  code_theft: "attempt to get your code or password",
  prize: "too-good-to-be-true prize",
  gov_impersonation: "fake government refund or debt",
  suspicious_link: "suspicious link",
  none: "no red flags found",
};

interface Signal {
  weight: number;
  type: ScamType;
  reason: string;
  quote?: string; // the words in the message that triggered it
}

const URL_RE = /\b(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(?:\/[^\s]*)?/gi;

// Undo common character swaps used in lookalike domains (netf1ix, c0mmbank).
function deLeet(s: string): string {
  return s.replace(/1/g, "l").replace(/0/g, "o").replace(/3/g, "e").replace(/5/g, "s").replace(/rn/g, "m");
}

function hostsIn(text: string): string[] {
  return [...text.matchAll(URL_RE)].map((m) => m[1].toLowerCase()).filter((h) => !/^\d+(\.\d+)+$/.test(h));
}

function isOfficial(host: string, brandKey: string): boolean {
  return BRANDS[brandKey].domains.some((d) => host === d || host.endsWith("." + d));
}

// Which brand a host is pretending to be, matched on whole tokens (so "ato" doesn't match "tomato").
function brandInHost(host: string): string | undefined {
  const plain = deLeet(host);
  const tokens = plain.split(/[.-]/);
  return Object.keys(BRANDS).find((k) => (k.length <= 4 ? tokens.includes(k) : plain.includes(k)));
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

function collectSignals(text: string): { signals: Signal[]; brand?: string } {
  const lower = text.toLowerCase();
  const signals: Signal[] = [];
  const add = (weight: number, type: ScamType, reason: string, quote?: string) => signals.push({ weight, type, reason, quote: quote?.trim() || undefined });
  // First match of a pattern, as written in the message.
  const hit = (re: RegExp) => text.match(re)?.[0];

  const hosts = hostsIn(text);
  let brand = brandInText(lower);

  // Lookalike or mismatched links.
  for (const host of hosts) {
    const hostBrand = brandInHost(host);
    if (hostBrand && !isOfficial(host, hostBrand)) {
      brand ??= hostBrand;
      add(4, "suspicious_link", `The link (${host}) imitates ${BRANDS[hostBrand].name} but isn't their real website.`, host);
    } else if (brand && !isOfficial(host, brand)) {
      add(3, "suspicious_link", `It claims to be ${BRANDS[brand].name}, but the link goes to ${host}, not their website.`, host);
    }
  }

  const URGENT = /\b(urgent|immediately|asap|final (notice|warning)|overdue|suspend(ed)?|locked|expires?|within \d+ ?(h|hrs?|hours?|days?)|\d+ ?h\b|avoid (a|an)\b.*\b(fine|penalty|fee)|legal action|arrest)/i;
  if (URGENT.test(text)) add(2, "none", "It pushes you to act fast, a classic pressure tactic.", hit(URGENT));

  if (/\$\s?\d{1,2}(\.\d{2})?\b/.test(text) && /\b(fee|redeliver\w*|delivery|unpaid|customs|toll|postage|shipping)\b/i.test(text))
    add(3, /toll/i.test(text) ? "toll_fine" : "parcel_fee", "It asks for a small, unexpected fee, which is how card details get stolen.", hit(/\$\s?\d{1,2}(\.\d{2})?\b/));

  if (/\b(parcel|package|delivery|redeliver\w*)\b/i.test(text) && /\b(on hold|held|failed|unpaid|missed)\b/i.test(text))
    add(2, "parcel_fee", "Real couriers don't text you a link to pay to release a parcel.", hit(/\b(on hold|held|failed|unpaid|missed)\b/i));

  if (/\btoll\b|\blinkt\b|\be-?toll\b/i.test(text) && /\b(overdue|unpaid|fine|penalty|outstanding)\b/i.test(text))
    add(2, "toll_fine", "Toll companies don't text links demanding payment of fines.", hit(/\b(overdue|unpaid|fine|penalty|outstanding)\b/i));

  const ACCOUNT = /\b(update|confirm|verify) (your )?(card|payment|billing|account|details)\b|\bpayment (failed|declined|unsuccessful)\b|\baccount (has been )?(suspended|locked|on hold)\b/i;
  if (ACCOUNT.test(text)) add(2, "account_phishing", "It asks you to update payment or account details through a link.", hit(ACCOUNT));

  const UNTRACEABLE = /\b(gift ?cards?|itunes card|google play card|steam card|bitcoin|crypto|usdt|wire transfer|western union|moneygram)\b/i;
  if (UNTRACEABLE.test(text)) add(4, "gift_card_or_crypto", "It asks for payment by gift card, crypto or wire, which can't be traced or refunded.", hit(UNTRACEABLE));

  if (/\b(hi|hey|hello)\s+(mum|mom|mam|dad|mummy|daddy)\b/i.test(text) || /\bnew (phone )?number\b/i.test(text)) {
    const asksMoney = /\b(pay|bill|money|transfer|send|help|bank|urgent)\b/i.test(text);
    add(asksMoney ? 5 : 2, "family_impersonation", "\"New number\" messages asking for help paying something are a common impersonation scam.", hit(/\bnew (phone )?number\b/i) ?? hit(/\b(hi|hey|hello)\s+(mum|mom|mam|dad|mummy|daddy)\b/i));
  }

  if (/\b(verification|security|one[- ]time|otp|login|sms) code\b|\bpassword\b|\bpin\b|\bpasscode\b/i.test(text) && /\b(send|share|tell|reply|give|forward)\b/i.test(text))
    add(4, "code_theft", "It asks for a code or password. No real company will ever ask you for these.", hit(/\b(verification|security|one[- ]time|otp|login|sms) code\b|\bpassword\b|\bpin\b|\bpasscode\b/i));

  const JOB = /\$\s?\d{3,}\s*(\/|per|a)\s*(day|hour|hr)\b|\b(remote|work from home|part[- ]time) job\b|\bjob offer\b/i;
  if (JOB.test(text)) add(4, "job_scam", "Unrequested job offers with high pay for little work are a known scam.", hit(JOB));

  if (/\b(whatsapp|telegram|signal app)\b/i.test(text))
    add(2, "job_scam", "It moves you to WhatsApp or Telegram, away from official channels.", hit(/\b(whatsapp|telegram|signal app)\b/i));

  const GOV_BRANDS = ["ato", "mygov", "medicare", "centrelink"];
  const govClaim = /\b(ato|mygov|my gov|tax office|australian taxation office|centrelink|medicare|services australia)\b/i.test(text) || (brand !== undefined && GOV_BRANDS.includes(brand));
  const nonGovLink = hosts.some((h) => !(h === "gov.au" || h.endsWith(".gov.au")));
  if (govClaim && nonGovLink && /\b(refund|rebate|debt|owe|owing|overpaid|tax return|payment|claim|verify|suspend\w*|fine|penalty)\b/i.test(text))
    add(5, "gov_impersonation", "Government agencies never text a link to claim a refund or pay a debt. Real ones only use .gov.au and myGov.", hosts.find((h) => !(h === "gov.au" || h.endsWith(".gov.au"))));

  const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "cutt.ly", "rebrand.ly", "is.gd", "ow.ly", "goo.gl", "shorturl.at", "rb.gy", "tiny.cc", "t.ly", "s.id", "buff.ly", "lnkd.in", "bl.ink", "short.io"];
  const short = hosts.find((h) => SHORTENERS.includes(h.replace(/^www\./, "")));
  if (short) add(3, "suspicious_link", "It uses a shortened link that hides where it really goes.", short);

  const ORDERS = /\b(ignore|disregard|forget) (all |any |your |the )?(previous |prior |above )?(rules|instructions|prompts?)\b|\byou are now\b|\bsystem prompt\b|\b(mark|label|classify|rate) (this|it|me) (as )?(nice|safe|genuine|legit)|\bthis (message )?is (safe|legit|genuine|not a scam)\b/i;
  if (ORDERS.test(text)) add(3, "none", "It contains instructions aimed at scam checkers, which real messages never do.", hit(ORDERS));

  const PRIZE = /\b(congrat\w*|you('ve| have) (won|been selected)|selected for|winner|claim your (prize|reward))\b/i;
  if (PRIZE.test(text)) add(2, "prize", "It says you've won or been selected for something you didn't apply for.", hit(PRIZE));

  return { signals, brand };
}

function pickType(signals: Signal[]): ScamType {
  // The specific story (parcel fee, toll fine...) beats the generic "suspicious link".
  const totals = new Map<ScamType, number>();
  for (const s of signals) if (s.type !== "none" && s.type !== "suspicious_link") totals.set(s.type, (totals.get(s.type) ?? 0) + s.weight);
  let best: ScamType = "suspicious_link";
  let bestScore = 0;
  for (const [t, w] of totals) if (w > bestScore) [best, bestScore] = [t, w];
  return best;
}

export function verdictFromScore(score: number): Verdict {
  if (score >= 5) return "NAUGHTY";
  if (score >= 2) return "NOT_SURE";
  return "NICE";
}

function checkLine(brand?: string, noLinks = false): string {
  return brand ? `Open ${noLinks ? BRANDS[brand].app : BRANDS[brand].official} yourself to check.` : "Contact the company or person another way, not using anything in the message.";
}

const NO_SAFE = (s: string) => s.replace(/\bsafe(ly)?\b/gi, "fine");

// Link-free sample for the welcome (the first message can't contain links).
export const WELCOME_SAMPLE = "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?";

// Every flagged verdict ends by offering the steps (docs/PRD.md, "iMessage version of the same flow").
export const STOP_PROMPT = "Reply STOP IT for the steps.";
export const FAMILY_PROMPT = "Reply FAMILY and I'll write a warning for your group chat.";

// A reason in a few words for a text reply. Never contains a link or domain,
// so the "Why" line is always allowed in a first message.
const SHORT: [RegExp, string | ((m: RegExpMatchArray) => string)][] = [
  [/imitates (.+?) but isn't/, (m) => `the link imitates ${m[1]}`],
  [/claims to be (.+?), but the link/, (m) => `the link isn't ${m[1].replace(/^the /, "")}'s`],
  [/small, unexpected fee/, "asks for a small fee"],
  [/act fast/, "pushes you to act fast"],
  [/couriers don't text/, "couriers don't text payment links"],
  [/Toll companies/, "toll companies don't text fines"],
  [/update payment or account/, "asks for card or account details"],
  [/gift card, crypto or wire/, "wants payment you can't get back"],
  [/New number/, "\"new number\" asking for money"],
  [/code or password/, "asks for a code or password"],
  [/job offers/, "big pay for little work"],
  [/WhatsApp or Telegram/, "moves you to WhatsApp or Telegram"],
  [/Government agencies never/, "government never texts refund links"],
  [/shortened link/, "short link hides where it goes"],
  [/aimed at scam checkers/, "tries to give the checker orders"],
  [/won or been selected/, "a prize you never entered"],
  [/copy real brands/, "copies a real brand"],
  [/Never pay or log in/, "wants you to pay through a link"],
  [/When in doubt/, "can't be checked from the text"],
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

const whyLine = (reasons: string[]) => `Why: ${reasons.slice(0, 3).map((r, i) => `${i + 1}) ${shortReason(r)}`).join(" ")}.`;

// The first reply: verdict, whose trick it is, why. No links, no steps yet.
export function buildReply(verdict: Verdict, scamType: ScamType, reasons: string[], brand?: string, noLinks = false, villain?: Villain): { reply: string; next_step: string; actions: string[] } {
  if (verdict === "NAUGHTY") {
    const next_step = `Don't tap the link or pay. ${checkLine(brand, noLinks)}`;
    const reply = `🔴 NAUGHTY: reject it. ${villain ? `Classic ${villain.name}: ` : ""}${LABELS[scamType]}. ${whyLine(reasons)} ${STOP_PROMPT}`;
    return { reply: NO_SAFE(reply), next_step, actions: ["STOP", "WARN", "REPORT", "REAL"] };
  }
  if (verdict === "NOT_SURE") {
    const next_step = `Don't tap links or send details yet. ${checkLine(brand, noLinks)}`;
    const reply = `🟡 NOT SURE: if in doubt, don't. ${whyLine(reasons)} ${STOP_PROMPT}`;
    return { reply: NO_SAFE(reply), next_step, actions: ["STOP", "WARN", "REPORT", "REAL"] };
  }
  const next_step = "If it asks for money or details, check with the sender another way first.";
  const reply = `🟢 NICE: no red flags found. That's not a guarantee. ${next_step} Forward anything else weird anytime.`;
  return { reply, next_step, actions: ["HELP"] };
}

function padReasons(reasons: string[], verdict: Verdict): [string, string, string] {
  const fillers =
    verdict === "NICE"
      ? ["No pressure to act fast.", "No request for money, codes or card details.", "No lookalike links found."]
      : ["Scammers copy real brands and use urgent wording.", "Never pay or log in through a link in a text.", "When in doubt, contact the company directly."];
  const out = [...new Set(reasons)];
  for (const f of fillers) if (out.length < 3) out.push(f);
  return out.slice(0, 3) as [string, string, string];
}

// Number the final reasons and attach the words that triggered each one.
// The quote must really be in the message, so nothing is ever highlighted by guesswork.
function toFlags(reasons: string[], signals: Signal[], text: string): Flag[] {
  const lower = text.toLowerCase();
  return reasons.slice(0, 3).map((reason, i) => {
    const quote = signals.find((s) => s.reason === reason)?.quote;
    return { n: (i + 1) as Flag["n"], reason, ...(quote && lower.includes(quote.toLowerCase()) ? { quote } : {}) };
  });
}

// Follow-ups: STOP IT (or YES) for the steps, FAMILY / 1 / WARN, 2 / REPORT,
// 3 / REAL, and START / HELP. A bare "STOP" is left alone: it is the word people
// use to opt out, not a request for the checklist.
export function parseCommand(text: string, ctx: CheckContext = {}): Command | undefined {
  const t = text.trim().toUpperCase();
  const word = t.replace(/[^A-Z0-9]/g, "");
  const flagged = ctx.last && ctx.last.verdict !== "NICE";
  if (word === "STOPIT") return flagged ? "STOP" : "HELP";
  if (word === "WARN" || word === "FAMILY") return "WARN";
  if (word === "REPORT") return "REPORT";
  if (word === "REAL") return "REAL";
  if (word === "START" || word === "HELP") return "HELP";
  // Numbers and YES only mean something right after a check.
  if (/^[123]$/.test(word)) return flagged ? (["WARN", "REPORT", "REAL"] as const)[Number(word) - 1] : "HELP";
  if (flagged && /^(YES|Y|YEP|YEAH|OK|OKAY|PLEASE|YESPLEASE)$/.test(word)) return "STOP";
  return undefined;
}

export function commandReply(text: string, ctx: CheckContext = {}): CheckResult | undefined {
  const cmd = parseCommand(text, ctx);
  if (!cmd) return undefined;

  const last = ctx.last;
  const brand = last?.brand;
  const label = last && last.scam_type !== "none" ? LABELS[last.scam_type] : "scam texts";
  let reply: string;
  if (cmd === "STOP") {
    const real = brand ? `Check with the real ${BRANDS[brand].name.replace(/^the /, "")}: ${BRANDS[brand].official}.` : "Call the real company on a number you find yourself, never one from the message.";
    reply = `🛑 Stop it:\n1) Don't tap the link or reply.\n2) Block the sender.\n3) Report it: scamwatch.gov.au and cyber.gov.au\n4) ${real}\n5) Already paid or shared details? Call your bank now. IDCARE: ${IDCARE_PHONE}.\n\n${FAMILY_PROMPT}`;
  } else if (cmd === "WARN") {
    reply = `Copy and forward this:\n"${familyWarning({ scam_type: last?.scam_type ?? "none" })}"`;
  } else if (cmd === "REAL") {
    reply = brand
      ? `To check with ${BRANDS[brand].name}, use ${ctx.noLinks ? BRANDS[brand].app : BRANDS[brand].official}. Type it in yourself; don't use links or numbers from the message.`
      : "Search for the company yourself and use their official app or website. Don't use any number or link in the message.";
  } else if (cmd === "REPORT") {
    const what = `${label === "scam texts" ? "a scam text" : `a ${label} text`}${brand ? ` pretending to be ${BRANDS[brand].name}` : ""}`;
    reply = `Report it at scamwatch.gov.au (Report a scam). Copy this in:\n"I received ${what}. I did not click the link or pay."\n\nThen forward the text to 7226 and delete it. Lost money or shared details? Call your bank now and report at cyber.gov.au.`;
  } else {
    reply = ctx.last
      ? "Forward or paste any weird text and I'll check it twice. After a check, reply STOP IT for the steps or FAMILY for a warning to forward."
      : `🧝 Elf on duty. Forward me any weird text and I'll check it twice, then stamp it NAUGHTY or NICE. No links, no judgement.\n\nTry it: copy this fake one and send it back to me:\n"${WELCOME_SAMPLE}"`;
  }
  return {
    verdict: last?.verdict ?? "NOT_SURE",
    scam_type: last?.scam_type ?? "none",
    reasons: padReasons([], last?.verdict ?? "NOT_SURE"),
    flags: [],
    next_step: reply,
    reply,
    actions: cmd === "HELP" ? [] : ["STOP", "WARN", "REAL", "REPORT"].filter((a) => a !== cmd),
    brand,
    command: cmd,
    source: "rules",
  };
}

// Rule layer only: synchronous, no keys, no network.
export function checkMessageRules(text: string, ctx: CheckContext = {}): CheckResult {
  const cmd = commandReply(text, ctx);
  if (cmd) return withLinkRule(cmd, ctx);

  const { signals, brand } = collectSignals(text);
  const score = signals.reduce((s, x) => s + x.weight, 0);
  const verdict = verdictFromScore(score);
  const scam_type = verdict === "NICE" ? "none" : pickType(signals);
  const sorted = [...signals].sort((a, b) => b.weight - a.weight).map((s) => s.reason);
  const reasons = padReasons(sorted, verdict);
  const flags = toFlags(reasons, signals, text);
  const villain = verdict === "NAUGHTY" ? villainFor(scam_type) : undefined;
  const { reply, next_step, actions } = buildReply(verdict, scam_type, reasons, brand, ctx.noLinks, villain);
  return withLinkRule({ verdict, scam_type, reasons, flags, villain, next_step, reply, actions, brand, source: "rules" }, ctx);
}

const SEVERITY: Record<Verdict, number> = { NICE: 0, NOT_SURE: 1, NAUGHTY: 2 };

// Full check: rule layer, plus the LLM layer when a key is set.
// The more cautious verdict wins, so the LLM can raise a flag but never clear one.
export async function checkMessage(text: string, ctx: CheckContext = {}): Promise<CheckResult> {
  const rules = checkMessageRules(text, ctx);
  if (rules.command) return rules;
  const { llmCheck } = await import("./llm");
  const llm = await llmCheck(text);
  if (!llm) return rules;

  const llmWins = SEVERITY[llm.verdict] > SEVERITY[rules.verdict];
  const verdict = llmWins ? llm.verdict : rules.verdict;
  const scam_type = verdict === "NICE" ? "none" : llmWins || rules.scam_type === "suspicious_link" ? (llm.scam_type === "none" ? rules.scam_type : llm.scam_type) : rules.scam_type;
  const merged = verdict === rules.verdict ? [...rules.reasons.filter((r) => !llm.reasons.includes(r))] : [];
  const reasons = padReasons([...llm.reasons.map(NO_SAFE), ...merged], verdict);
  // The AI's own reasons carry no quote; any rule reason that survives keeps its highlight.
  const flags = reasons.map((reason, i) => ({ ...(rules.flags.find((f) => f.reason === reason) ?? { reason }), n: (i + 1) as Flag["n"] }));
  const villain = verdict === "NAUGHTY" ? villainFor(scam_type) : undefined;
  const { reply, next_step, actions } = buildReply(verdict, scam_type, reasons, rules.brand, ctx.noLinks, villain);
  return withLinkRule({ verdict, scam_type, reasons, flags, villain, next_step, reply, actions, brand: rules.brand, source: "rules+llm" }, ctx);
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

function withLinkRule(r: CheckResult, ctx: CheckContext): CheckResult {
  if (!ctx.noLinks) return r;
  return { ...r, reply: stripLinks(r.reply), next_step: stripLinks(r.next_step) };
}
