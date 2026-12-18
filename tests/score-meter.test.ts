// A tester. 18 Dec: see the risk score at a glance.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the risk score", () => {
  it("is on the card above the details, with its points showing even when folded", () => {
    const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(card.indexOf("<ScoreMeter")).toBeGreaterThan(0);
    expect(card.indexOf("<ScoreMeter")).toBeLessThan(card.indexOf("<details"));
  });
  it("is folded and opens to show how the points add up and what the total means (Bella. 18 Dec)", () => {
    const meter = readFileSync("src/components/ScoreMeter.tsx", "utf8");
    expect(meter).toMatch(/<details data-score-meter/);
    expect(meter).toMatch(/<summary[\s\S]*\{score\.total\} points[\s\S]*<\/summary>/);
    for (const w of ["How the points add up", "What the total means", "NOT SURE", "NAUGHTY"]) expect(meter).toContain(w);
    expect(meter).not.toMatch(/<details data-score-meter[^>]*\bopen\b/);
  });
  it("shows points and not an invented percentage", () => {
    const meter = readFileSync("src/components/ScoreMeter.tsx", "utf8");
    expect(meter).toContain("{score.total} points");
    expect(meter).not.toContain("/100");
  });
});
