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

// Bit by bit (Bella. 21 Dec: "the whole workflow comes at once"). One long reply becomes short messages: the sample if it is a demo,
// the verdict, what to do now, the clues, then the question. What to do comes before why, because a worried person needs it first.
// The full reply text is unchanged, so /api/brain and the public mirror say the same as before.
export function sections(reply: string): string[] {
  const parts = reply.split(/\n\n(?=🔴 |🟡 |Warning signs:|Do this now:|See for yourself:|🤔 )/);
  const now = parts.findIndex((p) => p.startsWith("Do this now:"));
  const why = parts.findIndex((p) => p.startsWith("Warning signs:"));
  if (now > why && why >= 0) parts.splice(why, 0, ...parts.splice(now, 1));
  // The official pages belong with the clues they back up, so they are not one more message.
  const see = parts.findIndex((p) => p.startsWith("See for yourself:"));
  const clues = parts.findIndex((p) => p.startsWith("Warning signs:"));
  if (see > clues && clues >= 0) parts[clues] += `\n\n${parts.splice(see, 1)[0]}`;
  // Each message opens with its own heading on its own line, so it is clear what it is at a glance.
  return parts.map((p) => p.replace(/^Do this now: ?/, "👉 Do this now:\n\n").replace(/^Warning signs:/, "🔎 Warning signs:"));
}
// Time to read one message before the next lands (Bella. 21 Dec: too fast). Longer message, longer wait.
export const readMs = (text: string, most = 4500): number => Math.min(most, Math.max(2500, 1500 + text.length * 16));
export const isVerdictPart = (part: string) => /^(🔴|🟡) /.test(part);

// The same plan as chat bubbles in the order they are sent.
export function elfMessages(result: Checked): Bubble[] {
  const plan = elfPlan(result);
  const out: Bubble[] = [];
  const parts = plan.seal ? sections(plan.words) : [plan.words];
  const sealAfter = Math.max(0, parts.findIndex(isVerdictPart)); // the seal lands with the verdict
  parts.forEach((text, i) => {
    out.push({ kind: "text", text });
    if (i !== sealAfter) return;
    if (plan.seal) out.push({ kind: "image", ...plan.seal });
    if (plan.sticker) out.push({ kind: "image", ...plan.sticker });
  });
  if (plan.santa) out.push({ kind: "text", text: plan.santa });
  return out;
}

// The numbered options both chats offer after a warning. In iMessage you type
// them. On the web they are buttons that send the same word.
export const QUICK_REPLIES = [
  { send: "1", label: "Write my report" },
  { send: "2", label: "Real number" },
  { send: "3", label: "Warn my family" },
  { send: "BLOCK", label: "Block them" },
  { send: "DEMO", label: "DEMO" },
] as const;
