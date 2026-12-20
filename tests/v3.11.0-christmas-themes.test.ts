import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Bella. 16 Dec: "choose your Christmas theme": snow. a snow globe. beach Santa and World Santa.
const read = (p: string) => readFileSync(p, "utf8");
const switcher = read("src/components/ThemeSwitcher.tsx");
const css = read("src/app/globals.css");

describe("v3.11.0 Christmas Themes", () => {
  it("has four cards under the tabs. with Bella's three paintings in the project", () => {
    for (const label of ["Snow", "Snow Globe", "Beach Santa", "World Santa"]) expect(switcher).toContain(`label: "${label}"`);
    for (const f of ["snow", "snow-globe", "beach-santa"]) for (const end of [".webp", "-thumb.webp"]) expect(existsSync(`public/art/scenes/${f}${end}`)).toBe(true);
    const page = read("src/app/page.tsx");
    // Bella. 18 Dec: the themes and the country sit under the tabs and above the Calm view switch
    expect(page.indexOf("<TopTabs")).toBeLessThan(page.indexOf("<ChristmasThemes />"));
    expect(page.indexOf("<ChristmasThemes />")).toBeLessThan(page.indexOf('id="scan-top"'));
    expect(switcher.indexOf("{above}")).toBeLessThan(switcher.indexOf('<FunSwitch className="view-switch" />'));
  });

  it("remembers the pick. sets it before the first paint and a second tap goes back", () => {
    expect(read("src/app/layout.tsx")).toContain('localStorage.getItem("nn-scene")');
    expect(switcher).toMatch(/saveScene\(scene === c\.s \? undefined : c\.s\)/);
  });

  it("downloads only the picked painting and holds still for Reduce Motion", () => {
    expect(css).toMatch(/:root\[data-scene="snow"\] \.scene-img-snow \{ --img: url\("\/art\/scenes\/snow\.webp"\); \}/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.scene-img \{ transform: none; transition: none; \}/);
    expect(switcher).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
