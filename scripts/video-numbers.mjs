// Counts for the videos, read from the same notes the website shows (src/lib/story.ts), so a new
// note changes the video numbers by itself. Writes video/edit/numbers.json. Used by video-build.mjs
// and video-voice.py. Run on its own with: node scripts/video-numbers.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const src = readFileSync("src/lib/story.ts", "utf8");
const block = (start) => src.slice(src.indexOf(start), src.indexOf("\n];", src.indexOf(start)));
const str = (line, key) => (line.match(new RegExp(`${key}: "((?:[^"\\\\]|\\\\.)*)"`)) ?? [])[1] ?? "";
const rows = block("export const NOTES").split("\n").filter((l) => l.includes("part: \""))
  .map((l) => ({ part: str(l, "part"), who: str(l, "who"), back: /\bback: true\b/.test(l), dupe: /\bdupe: true\b/.test(l) }));
const kind = block("export const KIND").split("\n").filter((l) => l.includes('who: "')).map((l) => ({ part: "builder", who: str(l, "who"), back: false }));

const internal = [...rows.filter((r) => r.part === "builder"), ...kind];
const outside = rows.filter((r) => r.part === "outside");
const people = (list) => new Set(list.map((r) => r.who));
// Who came back. This mirrors repeatUsers() in src/components/CameBack.tsx line for line so the video
// and the website can never disagree: notes only (a kind word is not a round of testing) and a note
// sent twice is not coming back (@aratagandesblood sent the same note two minutes apart).
const byWho = new Map();
for (const r of rows.filter((x) => x.part !== "own" && x.who !== "A tester")) {
  const x = byWho.get(r.who) ?? { internal: r.part === "builder", notes: 0, back: false };
  if (!r.dupe) x.notes += 1;
  x.back ||= r.back;
  byWho.set(r.who, x);
}
const again = [...byWho.values()].filter((x) => x.notes > 1 || x.back);
const totals = existsSync("src/lib/version-commits.json") ? JSON.parse(readFileSync("src/lib/version-commits.json", "utf8")) : {};
const tags = (readFileSync("src/lib/learned.ts", "utf8").match(/^ {4}tag: "v/gm) ?? []).length;

const numbers = {
  internalNotes: internal.length,
  internalTesters: people(internal).size,
  outsideNotes: outside.length,
  outsideTesters: people(outside).size,
  cameBack: again.length,
  cameBackInternal: again.filter((x) => x.internal).length,
  cameBackOutside: again.filter((x) => !x.internal).length,
  versions: tags,
  commits: totals.commits,
  prs: totals.pullRequests,
};
writeFileSync("video/edit/numbers.json", JSON.stringify(numbers, null, 2) + "\n");
if (process.argv[1].endsWith("video-numbers.mjs")) console.log(numbers);
