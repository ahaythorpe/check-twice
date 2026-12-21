// Bella. 21 Dec: more character and country humour. an Aussie Bin Chicken. lead people to the agents.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GUIDE_JOKES } from "@/lib/tour-guide";
import { CASTS } from "@/lib/villains";

describe("the tour guide", () => {
  it("is the local parcel villain in each country, the Bin Chicken in Australia", () => {
    expect(CASTS.AU.villains[0].key).toBe("bin-chicken");
    for (const c of Object.values(CASTS)) expect(c.villains[0].types).toContain("parcel_fee");
  });
  it("has four short jokes for each country in plain words", () => {
    for (const jokes of Object.values(GUIDE_JOKES)) {
      expect(jokes).toHaveLength(4);
      for (const j of jokes) {
        expect(j).not.toMatch(/[,—–]|\bsafe/i);
        expect(j.length).toBeLessThan(95);
      }
    }
  });
  it("leads to the check box, the lesson and the Elf agents", () => {
    const g = readFileSync("src/components/TourGuide.tsx", "utf8");
    expect(g).toContain('href="#scan-top"');
    expect(g).toContain('"#lesson"');
    expect(g).toContain("[data-ask-elf]");
  });
  it("comes after what to do on a result, never before it", () => {
    const c = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(c.indexOf("<DoNow")).toBeLessThan(c.indexOf("<RascalSays"));
  });
  it("holds still for Reduce Motion", () => {
    expect(readFileSync("src/app/globals.css", "utf8")).toContain("(prefers-reduced-motion: reduce) { .tour-hop { animation: none; }");
  });
});
