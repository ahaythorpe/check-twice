import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Bella. 16 Dec: "a big tab bar in candy cane stripes and bubble writing. something different and fun".
const read = (p: string) => readFileSync(p, "utf8");
const css = read("src/app/globals.css");
const tabs = read("src/components/ThemeSwitcher.tsx");

describe("v3.10.0 Candy Cane Tabs", () => {
  it("is one bar with five bubbles: Home and the four pages", () => {
    for (const label of ["Home", "What we learned", "Progress", "Naughty List", "Trust"]) expect(tabs).toContain(`label: "${label}"`);
    expect(tabs).toMatch(/className="candy-bar/);
    expect(tabs).toMatch(/aria-current=\{t\.href === current \? "page" : undefined\}/);
  });

  it("is on the home page and on every other page. each marking itself", () => {
    expect(read("src/app/page.tsx")).toMatch(/<TopTabs \/>/);
    for (const p of ["learned", "progress", "wall", "trust"]) expect(read(`src/app/${p}/page.tsx`)).toContain(`<TopTabs current="/${p}" />`);
  });

  it("has candy cane stripes. bubble writing and tabs big enough to tap", () => {
    expect(css).toMatch(/\.candy-bar \{[^}]*repeating-linear-gradient\(135deg, #d4142f/);
    expect(css).toMatch(/\.candy-tab \{[^}]*min-height: 54px[^}]*var\(--font-fredoka\)/);
    expect(css).toMatch(/max-width: 380px\) \{ \.candy-tab \{[^}]*min-height: 48px/);
  });

  it("stops turning for Reduce Motion and has no emoji", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.candy-bar \{ animation: none; \}/);
    expect(tabs).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
