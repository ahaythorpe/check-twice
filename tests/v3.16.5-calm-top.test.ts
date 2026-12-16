import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Shane: "8 buttons at the very top" was daunting. Delia: "Maybe info overload with the tabs."
const read = (p: string) => readFileSync(p, "utf8");
const calm = read("src/components/CalmTop.tsx");
const css = read("src/app/globals.css");

describe("v3.16.5 Calm Top", () => {
  it("has exactly four plain buttons with no emoji", () => {
    expect(calm.match(/className="calm-btn"/g)).toHaveLength(4);
    for (const label of ["Check a message", "Naughty List", "Progress", "More"]) expect(calm).toContain(label);
    expect(calm).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(css).toMatch(/\.calm-btn \{[^}]*min-height: 48px[^}]*font-size: 17px/);
  });

  it("is one link away. The candy cane bar is what everyone sees first (Bella. 17 Dec)", () => {
    expect(css).toMatch(/\.fun-top \{ display: none;/);
    expect(css).toMatch(/:root\[data-fun="1"\] \.fun-top \{ display: flex; \}/);
    expect(read("src/app/layout.tsx")).toContain('localStorage.getItem("nn-fun")==="0"');
    expect(read("src/app/page.tsx")).toMatch(/<CalmTop \/>\s*<div className="fun-top">\s*<TopTabs \/>/);
    expect(read("src/app/layout.tsx")).toContain('data-fun="1"');
    expect(calm).toContain("Calm view");
  });
});
