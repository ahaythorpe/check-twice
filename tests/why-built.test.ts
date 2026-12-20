// Bella. 20 Dec: add a little problem statement, a way we created it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WHY } from "@/components/WhyWeBuiltIt";

describe("why we built it", () => {
  it("states the problem and answers it in three steps", () => {
    expect(WHY.problem).toContain("Scam texts look real");
    expect(WHY.answer).toContain("Bella");
    expect(WHY.answer).not.toMatch(/\bwe\b/i);
    expect(WHY.steps).toHaveLength(3);
    expect(WHY.steps[2]).toContain("NAUGHTY or NICE");
    expect(`${WHY.problem} ${WHY.answer} ${WHY.steps.join(" ")}`).not.toMatch(/[—–]|\bsafe\b/i);
  });
  it("sits above the demo on Home", () => {
    const page = readFileSync("src/app/page.tsx", "utf8");
    expect(page.indexOf("<WhyWeBuiltIt />")).toBeGreaterThan(-1);
    expect(page.indexOf("<WhyWeBuiltIt />")).toBeLessThan(page.indexOf('id="demo"'));
  });
});
