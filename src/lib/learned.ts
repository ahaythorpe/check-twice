// What shipped in each version and the note that caused it. This is the data
// behind /learned. Only real notes go in FEEDBACK: never invent a quote.
export type NoteSource = "own testing" | "outside user" | "peer builder";

export interface Version {
  tag: string; // git tag, also the GitHub release
  name: string;
  date: string; // ISO day (Melbourne)
  shipped: string[];
  drivenBy: string; // the note behind the version, in plain words
  source: NoteSource;
}

export interface FeedbackFix {
  date: string; // ISO day
  who: string; // first name or role, with permission
  source: Exclude<NoteSource, "own testing">;
  words: string; // their words, quoted as said
  change: string; // what we changed
  pr: number;
}

export const REPO_URL = "https://github.com/ahaythorpe/check-twice";

// Newest first.
export const VERSIONS: Version[] = [
  {
    tag: "v1.1.0",
    name: "Show your working",
    date: "2026-12-13",
    shipped: [
      "This page: every version with what shipped and what drove it",
      "“You said, we changed” list, ready for the first tester notes",
      "README table for judges: each of the 100 points mapped to proof you can click",
    ],
    drivenBy: "Two jobs left over from version 1. Testers and judges need to see the proof before the look changes in version 2.",
    source: "own testing",
  },
  {
    tag: "v1.0.0",
    name: "First seal",
    date: "2026-12-13",
    shipped: [
      "Companion page: “Don't click it. Text it.” with a 3-bubble iMessage preview",
      "Try it here box with five sample scams",
      "Wax seal that stamps NAUGHTY, NOT SURE or NICE on every verdict",
      "Numbered follow-ups: warn my family, report it, find the real number",
      "Prompt-injection guard, rate limits and a 30-message eval set",
    ],
    drivenBy: "No testers yet. Built from the brief so the first testers have something real to break.",
    source: "own testing",
  },
];

// Newest first. Empty until a real tester says something.
export const FEEDBACK: FeedbackFix[] = [];

const DAY = new Intl.DateTimeFormat("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
// "2026-12-13" -> "Sun 13 Dec"
export const day = (iso: string) => DAY.format(new Date(`${iso}T00:00:00Z`)).replace(",", "");
