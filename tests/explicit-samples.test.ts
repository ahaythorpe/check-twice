// @rexchen1126 (an AI-assisted test on their behalf). 18 Dec: make auto run explicit.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("a sample says it checks at once", () => {
  const src = readFileSync("src/components/HomeCheck.tsx", "utf8");
  it("labels every pill and the line above them", () => {
    expect(src).toContain("▸ checks now");
    expect(src).toContain("The Elf checks it at once.");
    expect(src).toContain("Checks it now");
  });
});
