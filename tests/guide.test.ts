import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { FRESH, GUIDE_STEPS, SHARE_TEXT, advance, parseGuide } from "../src/lib/guide";

describe("guided first run", () => {
  it("has the five steps in Bella's order", () => {
    expect(GUIDE_STEPS.map((s) => s.label)).toEqual(["Try a sample scam", "See the stamp", "Read why", "Text the Elf", "Share with family"]);
  });

  it("starts fresh from empty, broken or out-of-range storage", () => {
    for (const raw of [null, "", "not json", '{"step":99}', '{"step":-1}', '{"step":"2"}']) expect(parseGuide(raw)).toEqual(FRESH);
    expect(parseGuide('{"step":3,"dismissed":true}')).toEqual({ step: 3, dismissed: true });
  });

  it("only ever moves forward, and stops at 5 of 5", () => {
    let s = advance(FRESH, 0);
    expect(s.step).toBe(1);
    s = advance(s, 2);
    expect(s.step).toBe(3);
    expect(advance(s, 0).step).toBe(3); // redoing step 1 does not undo step 3
    expect(advance(s, 4).step).toBe(5);
    expect(advance({ step: 5, dismissed: false }, 4).step).toBe(5);
  });

  it("the share text never says 'safe' and carries no number", () => {
    expect(SHARE_TEXT).not.toMatch(/\bsafe\b|\d{4}/i);
  });

  it("the bar can be dismissed, is labelled for screen readers, and saves only in the browser", () => {
    const src = readFileSync("src/components/GuideBar.tsx", "utf8");
    expect(src).toContain('aria-label="Close the guided tour"');
    expect(src).toContain('aria-label="Guided tour"');
    expect(src).toContain("localStorage");
    expect(src).not.toMatch(/fetch\(/);
  });
});
