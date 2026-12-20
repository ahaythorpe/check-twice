// Bella. 20 Dec: more notes keep arriving. They go in one file and show on Progress. The videos are not made again.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import latest from "../data/latest-notes.json";

describe("the newest notes file", () => {
  it("is a list where every entry has who. date. words and fix", () => {
    expect(Array.isArray(latest.notes)).toBe(true);
    for (const n of latest.notes as { who: string; date: string; words: string; fix: string }[]) {
      for (const k of ["who", "date", "words", "fix"] as const) expect(typeof n[k]).toBe("string");
      expect(n.words.length).toBeGreaterThan(3);
    }
  });
  it("shows on the Progress page above the feedback", () => {
    const page = readFileSync("src/app/progress/page.tsx", "utf8");
    expect(page).toContain("<NewestNotes />");
    expect(readFileSync("src/components/NewestNotes.tsx", "utf8")).toContain("Newest notes. And counting.");
  });
  it("is explained in one short page", () => {
    expect(readFileSync("docs/ADD-A-NOTE.md", "utf8")).toContain("data/latest-notes.json");
  });
  it("the video says so far and counting and points to the Progress page", () => {
    const v = JSON.parse(readFileSync("video/edit/videos.json", "utf8"));
    expect(v.scenes["x-testers"].sub).toContain("And counting");
    expect(v.cuts.progress).toContain("x-live");
    expect(v.scenes["x-live"].sub).toContain("Progress page");
  });
});
