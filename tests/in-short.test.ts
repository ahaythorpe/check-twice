// @jammyverse. 18 Dec: a concise summary with the details expandable.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KIND, NOTES } from "@/lib/story";
import { THEMES, TOTAL_NOTES } from "@/lib/themes";

describe("a short result", () => {
  const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
  it("shows the next step and the key risks and folds the rest", () => {
    expect(card.indexOf("<DoNow")).toBeLessThan(card.indexOf("data-in-short"));
    expect(card.indexOf("data-in-short")).toBeLessThan(card.indexOf("data-details"));
    expect(card.indexOf("data-details")).toBeLessThan(card.indexOf('data-guide="why"'));
    expect(card).toContain('open={result.verdict === "NICE"}');
  });
});

describe("the summary of all feedback", () => {
  it("counts every internal note once", () => {
    const listed = THEMES.flatMap((t) => t.notes).sort();
    const notes = NOTES.filter((n) => n.part === "builder").map((n) => `${n.who} ${n.tag}`).sort();
    expect(listed).toEqual(notes);
    expect(TOTAL_NOTES).toBe(listed.length + KIND.length);
  });
});
