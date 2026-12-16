import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const page = read("src/app/progress/page.tsx");
const home = read("src/app/page.tsx");
const css = read("src/app/globals.css");

// Bella on 17 Dec: "progress should be done as a nice candy cane pole with ornaments hanging off".
describe("v3.17.0 Candy Cane Timeline", () => {
  it("hangs every version on one pole as an ornament", () => {
    expect(page).toContain("VERSIONS.slice(0, ON_SHOW)");
    expect(page).toContain("VERSIONS.slice(ON_SHOW)");
    expect(css).toMatch(/\.cane::before \{[^}]*repeating-linear-gradient\(135deg, #d4142f/);
    expect(css).toMatch(/reduce\) \{ \.cane::before, \.cane-bauble, \.cane-who \{ animation: none; \}/);
  });

  it("links to GitHub near the top of Progress and on the home page", () => {
    expect(page.indexOf("data-github-card")).toBeLessThan(page.indexOf('data-use-counts') === -1 ? 0 : page.indexOf('data-marking-key'));
    expect(home).toContain("data-github-home");
  });

  it("says where each number comes from and gives the live data", () => {
    expect(page).toContain("data-count-proof");
    expect(page).toContain('href="/api/counts"');
    expect(existsSync("src/app/api/counts/route.ts")).toBe(true);
    expect(read("src/components/VisitBeacon.tsx")).toContain("Australia/Melbourne");
  });

  it("plays the demo on the home page and opens with the candy cane bar", () => {
    expect(home).toContain("/progress/demo-home.mp4");
    expect(existsSync("public/progress/demo-home.mp4")).toBe(true);
    expect(read("src/app/layout.tsx")).toContain('data-fun="1"');
  });
});
