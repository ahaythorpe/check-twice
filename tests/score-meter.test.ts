// A tester. 18 Dec: see the risk score at a glance.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the risk score", () => {
  it("is on the card outside any drop-down", () => {
    const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(card.indexOf("<ScoreMeter")).toBeGreaterThan(0);
    expect(card.indexOf("<ScoreMeter")).toBeLessThan(card.indexOf("<details"));
  });
  it("shows points and not an invented percentage", () => {
    const meter = readFileSync("src/components/ScoreMeter.tsx", "utf8");
    expect(meter).toContain("{score.total} points");
    expect(meter).not.toContain("/100");
  });
});
