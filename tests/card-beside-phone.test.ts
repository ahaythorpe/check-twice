// Bella. 20 Dec: the side by side phone and card caused overlap when scrolling. The card sits under the phone again.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the answer sits under the phone", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  it("has no two column grid or sticky phone", () => {
    expect(css).not.toMatch(/#scan-top \{\s*display: grid/);
    expect(css).not.toContain("#scan-top > :first-child { position: sticky;");
    expect(css).not.toContain("#scan-top .animate-bob");
  });
  it("keeps the answer first under the phone with the samples after it", () => {
    const home = readFileSync("src/components/HomeCheck.tsx", "utf8");
    expect(home.indexOf("data-verdict-at")).toBeLessThan(home.indexOf("data-sample"));
  });
});
