// Bin Night: Bella's sixth Christmas theme (21 Dec). The Bin Chicken's own street.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SCENES } from "@/components/CountryPill";
import { jokesFor } from "@/lib/tour-guide";

const read = (p: string) => readFileSync(p, "utf8");
const css = read("src/app/globals.css");

describe("the Bin Night theme", () => {
  it("is the sixth theme, with all five others kept", () => {
    expect([...SCENES]).toEqual(["snow", "globe", "beach", "world", "mail", "bins"]);
    for (const l of ["Snow", "Snow Globe", "Beach Santa", "World Santa", "Mail Room", "Bin Night"]) expect(read("src/components/ThemeSwitcher.tsx")).toContain(`label: "${l}"`);
    for (const f of ["bin-night", "bin-night-wide", "bin-night-thumb"]) expect(existsSync(`public/art/scenes/${f}.webp`)).toBe(true);
    expect(read("src/app/layout.tsx")).toContain("|mail|bins)");
  });
  it("lays six cards out in two rows of three on a phone", () => {
    expect(read("src/components/ThemeSwitcher.tsx")).toContain("grid-cols-3 gap-1.5 sm:grid-cols-6");
  });
  it("plays once, in front of the painting, and holds still for Reduce Motion", () => {
    expect(css).toMatch(/\.bin-stage \{ position: absolute; z-index: 1;/);
    for (const k of ["bin-pop", "bin-chip", "bin-blink"]) expect(css).not.toMatch(new RegExp(`animation:[^;]*${k}[^;,]*infinite`));
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.bin-bird/);
    expect(read("src/components/BinNightLife.tsx")).toContain("if (!on) return null;");
  });
  it("gives the Bin Chicken his red bin line", () => {
    expect(jokesFor("bin-chicken")).toContain("Into the red bin it goes. The scammer can sort through the rubbish.");
  });
});
