// One Elf brain for both chats. This is the single place that decides what the
// Elf sends after a check and in what order: the words. The seal. The villain's
// sticker. Then Santa's pick. The Linq handler (src/lib/handle.ts) and the web
// chat (/chat and the home page preview) both build their bubbles from here so
// the two can never say different things.
import type { CheckResult } from "./brain";

export type Bubble = { kind: "text"; text: string } | { kind: "image"; src: string; alt: string };

export const SEAL = {
  NAUGHTY: { file: "seal-naughty.gif", alt: "Wax seal stamped NAUGHTY" },
  NICE: { file: "seal-nice.gif", alt: "Wax seal stamped NICE" },
  NOT_SURE: { file: "seal-not-sure.gif", alt: "Wax seal stamped NOT SURE" },
} as const;

type Checked = Pick<CheckResult, "verdict" | "reply" | "command" | "santa" | "villain">;

// A follow up (1 2 3 BLOCK and so on) is words only. A verdict gets its seal.
// DEMO and the answer to "Do you know who sent this?" are verdicts too.
export const isVerdict = (result: Pick<CheckResult, "command">) => !result.command || result.command === "DEMO" || result.command === "KNOWN" || result.command === "UNKNOWN";

export interface ElfPlan {
  words: string;
  seal?: { src: string; alt: string }; // site path like /art/gif/seal-naughty.gif
  sticker?: { src: string; alt: string };
  santa?: string;
}

export function elfPlan(result: Checked): ElfPlan {
  if (!isVerdict(result)) return { words: result.reply };
  const seal = SEAL[result.verdict];
  return {
    words: result.reply,
    seal: { src: `/art/gif/${seal.file}`, alt: seal.alt },
    ...(result.villain?.sticker ? { sticker: { src: `/art/sticker/${result.villain.sticker}`, alt: `${result.villain.name}, caught` } } : {}),
    ...(result.santa ? { santa: result.santa } : {}),
  };
}

// The same plan as chat bubbles in the order they are sent.
export function elfMessages(result: Checked): Bubble[] {
  const plan = elfPlan(result);
  const out: Bubble[] = [{ kind: "text", text: plan.words }];
  if (plan.seal) out.push({ kind: "image", ...plan.seal });
  if (plan.sticker) out.push({ kind: "image", ...plan.sticker });
  if (plan.santa) out.push({ kind: "text", text: plan.santa });
  return out;
}

// The numbered options both chats offer after a warning. In iMessage you type
// them. On the web they are buttons that send the same word.
export const QUICK_REPLIES = [
  { send: "1", label: "1 Report" },
  { send: "2", label: "2 Real number" },
  { send: "3", label: "3 Warn family" },
  { send: "BLOCK", label: "BLOCK" },
  { send: "DEMO", label: "DEMO" },
] as const;
