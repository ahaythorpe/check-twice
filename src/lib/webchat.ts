// The web chat (/chat) runs the same conversation as iMessage. Two small jobs:
// check the "what we last talked about" note the browser sends back with each
// message, and turn a brain result into the bubbles the Elf sends, in the same
// order as src/lib/handle.ts: the words, the seal, the villain's sticker, then
// Santa's pick.
import { BRANDS, LABELS, checkMessageRules, type CheckContext, type CheckResult } from "./brain";
import { isCountry } from "./country";

type Last = NonNullable<CheckContext["last"]>;
const VERDICTS = ["NAUGHTY", "NICE", "NOT_SURE"];
const SIGN = /^[\p{L}\p{N} ,'’()\/-]{1,60}$/u; // no dots: a sign is a plain label, never an address

// The browser keeps the last verdict so "1", "2", "3", BLOCK and STOP IT mean
// something. It is untrusted: anything that is not exactly the shape the brain
// produced is dropped, and the message is then checked as a fresh one.
export function parseLast(input: unknown): Last | undefined {
  if (!input || typeof input !== "object") return undefined;
  const { verdict, scam_type, brand, signs, country } = input as Record<string, unknown>;
  if (typeof verdict !== "string" || !VERDICTS.includes(verdict)) return undefined;
  if (typeof scam_type !== "string" || !Object.hasOwn(LABELS, scam_type)) return undefined;
  if (brand !== undefined && (typeof brand !== "string" || !Object.hasOwn(BRANDS, brand))) return undefined;
  if (signs !== undefined && (!Array.isArray(signs) || signs.length > 5 || !signs.every((s) => typeof s === "string" && SIGN.test(s)))) return undefined;
  return { verdict: verdict as Last["verdict"], scam_type: scam_type as Last["scam_type"], ...(brand ? { brand } : {}), ...(signs ? { signs: signs as string[] } : {}), ...(isCountry(country) ? { country } : {}) };
}

export type Bubble = { kind: "text"; text: string } | { kind: "image"; src: string; alt: string };

const SEAL = {
  NAUGHTY: { file: "seal-naughty.gif", alt: "Wax seal stamped NAUGHTY" },
  NICE: { file: "seal-nice.gif", alt: "Wax seal stamped NICE" },
  NOT_SURE: { file: "seal-not-sure.gif", alt: "Wax seal stamped NOT SURE" },
} as const;

export function chatBubbles(result: Pick<CheckResult, "verdict" | "reply" | "command" | "santa" | "villain">): Bubble[] {
  const bubbles: Bubble[] = [{ kind: "text", text: result.reply }];
  const restamped = result.command === "KNOWN" || result.command === "UNKNOWN"; // the answer to "Do you know who sent this?"
  if (result.command && !restamped) return bubbles; // a follow-up is words only, as in iMessage
  bubbles.push({ kind: "image", src: `/art/gif/${SEAL[result.verdict].file}`, alt: SEAL[result.verdict].alt });
  if (result.villain?.sticker) bubbles.push({ kind: "image", src: `/art/sticker/${result.villain.sticker}`, alt: `${result.villain.name}, caught` });
  if (result.santa) bubbles.push({ kind: "text", text: result.santa });
  return bubbles;
}

// What the browser should remember after a reply: a new verdict replaces the
// note, a follow-up leaves it alone.
export function nextLast(result: Pick<CheckResult, "verdict" | "scam_type" | "brand" | "signs" | "command" | "country">, last?: Last): Last | undefined {
  if (result.command === "KNOWN" || result.command === "UNKNOWN") return last && { ...last, verdict: result.verdict };
  if (result.command) return last;
  return { verdict: result.verdict, scam_type: result.scam_type, ...(result.brand ? { brand: result.brand } : {}), ...(result.signs ? { signs: result.signs } : {}), ...(result.country ? { country: result.country } : {}) };
}

// The home page phone shows a real conversation, not a mock-up: these are the
// exact bubbles the Elf sends for START and then a forwarded parcel-fee text,
// worked out by the same brain, so the preview can never drift from the chat.
export const PREVIEW_SCAM = "AusPost: your parcel is on hold. Pay the $1.99 redelivery fee within 24h: auspost-redeliver.help/pay";
export type PreviewLine = Bubble & { from: "me" | "elf" };
export function previewScript(): PreviewLine[] {
  const elf = (b: Bubble): PreviewLine => ({ ...b, from: "elf" });
  return [
    { from: "me", kind: "text", text: "START" },
    ...chatBubbles(checkMessageRules("START", { noLinks: true })).map(elf), // first reply in a chat: no links
    { from: "me", kind: "text", text: PREVIEW_SCAM },
    ...chatBubbles(checkMessageRules(PREVIEW_SCAM)).map(elf),
  ];
}
