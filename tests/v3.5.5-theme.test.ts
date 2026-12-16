import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { characterArt } from "../src/lib/art";
import { reportLine } from "../src/lib/handle";
import { hasCommaOrDash } from "../src/lib/plain-words";

// Bella. 15 Dec: a theme switcher at the very top. the page tabs under it. then "What country are you in?".
const switcher = readFileSync("src/components/ThemeSwitcher.tsx", "utf8");
const page = readFileSync("src/app/page.tsx", "utf8");
const layout = readFileSync("src/app/layout.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

describe("v3.5.5 theme switcher", () => {
  it("sits at the very top: theme. then tabs. then the country question. all before the hero", () => {
    const at = (s: string) => page.indexOf(s);
    expect(at("<TopTabs />")).toBeGreaterThan(0);
    expect(at("<TopTabs />")).toBeLessThan(at("<ThemeSwitcher />")); // tabs moved to the very top on 16 Dec
    expect(at("<ThemeSwitcher />")).toBeLessThan(at("<CountryQuestion />"));
    expect(at("<CountryQuestion />")).toBeLessThan(at("<StartButton />"));
  });
  it("has four themes. each with art from public/art or an Art coming chip. never an emoji", () => {
    for (const label of ["Australia", "US", "UK", "Other"]) expect(switcher).toContain(`label: "${label}"`);
    for (const slug of ["bin-chicken", "chip-thief-seagull", "father-christmas", "world-santa"]) expect([slug, Boolean(characterArt(slug))]).toEqual([slug, true]);
    expect(switcher).toContain("data-art-coming");
    expect(switcher).not.toMatch(/\p{Extended_Pictographic}/u);
  });
  it("chips are at least 44 px tall", () => {
    expect(css).toMatch(/\.theme-chip \{[^}]*min-height: 64px/);
  });
  it("remembers the theme. reads it from a link. and falls back to World", () => {
    expect(layout).toContain('get("theme")');
    expect(layout).toContain('localStorage.getItem("nn-theme")');
    expect(layout).toMatch(/l==="en-au"\?"au":"world"/);
    expect(layout).toContain('dataset.theme="world"');
    expect(reportLine("https://example.test", "abc", "UK")).toBe("📜 Your full report with one-tap buttons: https://example.test/r/abc?theme=uk");
    expect(reportLine("https://example.test", "abc")).toMatch(/\/r\/abc$/);
  });
  it("its tips have no commas or dashes and keep the advice", () => {
    const tips = [...switcher.matchAll(/"(Elf tip: [^"]+)"/g)].map((m) => m[1]);
    expect(tips).toHaveLength(4);
    for (const t of tips) expect([t, hasCommaOrDash(t), /never texts you a fee/.test(t)]).toEqual([t, false, true]);
  });
  it("loops stop for Reduce Motion and the guide never floats over the page", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.shimmer \{ animation: none; \}/);
    expect(readFileSync("src/components/GuideBar.tsx", "utf8")).not.toMatch(/data-guide-bar className="fixed/);
    expect(css).toMatch(/\.hero-scene \{ z-index: -1; \}/);
  });
  it("keeps the tracking snippet", () => {
    expect(layout).toContain("app.merryshipmas.com/u.js");
  });
});
