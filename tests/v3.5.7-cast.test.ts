import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hasCommaOrDash } from "../src/lib/plain-words";
import { CASTS, KRAMPUS } from "../src/lib/villains";

// Bella. 15 Dec: the characters introduce themselves. Villains together. good guys apart.
const src = readFileSync("src/components/VillainRow.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

describe("v3.5.7 meet the cast", () => {
  it("every cast has a first line for each villain and Krampus has his brags", () => {
    for (const c of Object.values(CASTS)) for (const v of c.villains) expect([v.name, Boolean(v.excuse)]).toEqual([v.name, true]);
    expect(KRAMPUS.brags).toHaveLength(6);
  });
  it("the lines written for the stage are Plain Words", () => {
    for (const line of ["I am the boss of this lot.", "And I stamp them all NAUGHTY.", "I am the Detective Elf and I check every text twice."]) expect([line, hasCommaOrDash(line)]).toEqual([line, false]);
    expect(src).toContain("I am the boss of this lot.");
    expect(src).toContain("And I stamp them all NAUGHTY.");
  });
  it("can be skipped and replayed. and the good side has its own row", () => {
    expect(src).toContain("Tap to skip");
    expect(src).toContain("Meet the cast again");
    expect(src.indexOf("Who the Elf is after")).toBeLessThan(src.indexOf("Who is on your side"));
  });
  it("does not play by itself for Reduce Motion", () => {
    expect(src).toMatch(/if \(calm\(\)\) return;/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.cast-hop, \.cast-slide, \.cast-thud, \.cast-stride \{ animation: none; \} \}/);
  });
});
