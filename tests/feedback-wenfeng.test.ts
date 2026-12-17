// @wenfeng's note. 17 Dec: the preview was white and a warning line was cut off ("Real couriers don't text yo").
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("@wenfeng: warnings are whole and the first paint is not white", () => {
  const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
  it("never wipes a warning in from the side", () => {
    expect(card).not.toContain("inset(0 100% 0 0)");
  });
  it("paints the page dark green before the style sheets load", () => {
    expect(readFileSync("src/app/layout.tsx", "utf8")).toContain("html{background:#0b2a20}");
  });
});
