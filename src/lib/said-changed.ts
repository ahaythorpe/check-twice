// The "You said, we changed" cards. FEEDBACK (learned.ts) was a second list kept by hand and it stopped at 18 Dec, so about two dozen
// quoted notes had no card (21 Dec). The rest now come from NOTES (story.ts), so a note with words always gets one.
import { FEEDBACK } from "./learned";
import { NOTES } from "./story";

export interface SaidChanged {
  date: string;
  who: string;
  whose: "internal tester" | "outside user";
  words: string;
  change: string;
  pr?: number;
  tag?: string; // the release, when the pull request number is not on file
}

export function saidChanged(): SaidChanged[] {
  const byHand: SaidChanged[] = FEEDBACK.map((f) => ({ date: f.date, who: f.who, whose: f.source === "peer builder" ? "internal tester" : f.source, words: f.words, change: f.change, pr: f.pr }));
  const rest = NOTES.filter((n) => n.part !== "own" && n.words && !n.dupe && !FEEDBACK.some((f) => f.pr === n.pr || (f.who === n.who && f.date === n.date))).map(
    (n): SaidChanged => ({ date: n.date, who: n.who, whose: n.part === "outside" ? "outside user" : "internal tester", words: n.words!, change: n.fix, ...(n.pr ? { pr: n.pr } : {}), tag: n.tag }),
  );
  return [...byHand, ...rest].sort((a, b) => b.date.localeCompare(a.date));
}
