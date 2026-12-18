// A tester (18 Dec): make the verdict and the safe reply visible without scrolling inside the embedded frame.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the result is easy to find in a short frame", () => {
  it("scrolls itself into view when it lands and is not already on screen", () => {
    const home = readFileSync("src/components/HomeCheck.tsx", "utf8");
    expect(home).toContain("scrollIntoView");
    expect(home).toMatch(/innerHeight \* 0\.55/);
    expect(home).toContain("prefers-reduced-motion: reduce"); // no glide for Reduce Motion
  });
  it("shows the safe reply to family as a visible bubble, not folded away", () => {
    const d = readFileSync("src/components/DoNow.tsx", "utf8");
    const bubble = d.indexOf("data-family-bubble");
    expect(bubble).toBeGreaterThan(d.indexOf("data-family-short"));
    expect(bubble).toBeLessThan(d.indexOf("<details data-family-more"));
  });
  it("hides the big seal and the small labels in a short frame so the reply for family fits", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toContain('[data-guide="stamp"] > *:first-child { display: none; }');
    expect(css).toContain("[data-do-now] > h4");
  });
  it("is more compact in a short frame", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toMatch(/@media \(max-height: 720px\) \{[^}]*\[data-card-title\], \[data-quip\], \[data-risk\] \{ display: none; \}/);
  });
});
