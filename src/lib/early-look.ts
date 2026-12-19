// A first look while the Elf is still checking (a tester, 20 Dec: "verdict took a while, a progress hint or
// partial signals would help, since anxious people may click the bad link while waiting").
// It is the same rule check the Elf starts with, so nothing here is made up: the full answer can only add to it.
import { checkMessageRules, FILLERS, shortReason } from "@/lib/brain";

export type EarlyLook = { signs: string[]; worried: boolean };

export function earlyLook(text: string): EarlyLook {
  if (!text.trim()) return { signs: [], worried: false };
  const r = checkMessageRules(text, { noLinks: true });
  if (r.verdict === "NICE") return { signs: [], worried: false };
  const signs = (r.flags ?? [])
    .filter((f) => !FILLERS.includes(f.reason) && !/I read English best|in a script I cannot read|not in English so I cannot/.test(f.reason))
    .slice(0, 3)
    .map((f) => {
      const s = shortReason(f.reason);
      return s.charAt(0).toUpperCase() + s.slice(1);
    });
  return { signs, worried: signs.length > 0 };
}
