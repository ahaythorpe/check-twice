// A tester, 20 Dec: show the flagged phrases highlighted inside the original message.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the marked message is open on the card", () => {
  const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
  it("sits in the first section, before the reasons and before the folded details", () => {
    expect(card.indexOf("data-marked-label")).toBeGreaterThan(card.indexOf("data-in-short"));
    expect(card.indexOf("data-marked-label")).toBeLessThan(card.indexOf("data-reasons"));
    expect(card.indexOf("data-marked-label")).toBeLessThan(card.indexOf("data-details"));
  });
  it("is there once, not also inside the folded details", () => {
    expect(card.split("data-marked-label").length).toBe(2);
  });
});
