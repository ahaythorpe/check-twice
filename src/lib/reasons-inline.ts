// The reasons behind a verdict, written so they can be read out to family
// (a tester, 19 Dec: "showing the verdict reasons inline would help me explain it to family").
import { FILLERS, shortReason } from "@/lib/brain";

export type ReasonRow = { n: number; label: string; why: string; quote?: string };

type FlagIn = { n: number; reason: string; quote?: string };

// Any web address, whatever it ends in. Links are never repeated back (no links in a family chat).
const hasLink = (s: string) => /https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}\b/i.test(s);

export function reasonRows(flags: FlagIn[]): ReasonRow[] {
  return flags
    .filter((f) => !FILLERS.includes(f.reason))
    .slice(0, 3)
    .map((f) => {
      const label = shortReason(f.reason);
      const quote = f.quote && f.quote.length <= 70 && !hasLink(f.quote) ? f.quote : undefined;
      return {
        n: f.n,
        label: label.charAt(0).toUpperCase() + label.slice(1),
        why: hasLink(f.reason) ? "" : f.reason,
        quote,
      };
    });
}

// Plain text for a family chat: the verdict, then each reason on its own line.
export function reasonsText(headline: string, rows: ReasonRow[]): string {
  if (!rows.length) return headline;
  const lines = rows.map((r, i) => `${i + 1}) ${r.label}${r.quote ? ` ("${r.quote}")` : ""}`);
  return `${headline}\nWhy:\n${lines.join("\n")}`;
}
