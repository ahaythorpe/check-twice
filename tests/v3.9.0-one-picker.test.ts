import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// A tester on Merry Shipmas. 16 Dec: "two similar pickers at the top (theme + country)
// confused me. the page is very long. and the verdict lands below the fold after scanning."
const read = (p: string) => readFileSync(p, "utf8");
const switcher = read("src/components/ThemeSwitcher.tsx");

describe("v3.9.0 One Picker", () => {
  it("asks where you are once and one tap sets the country and the look together", () => {
    expect(switcher.match(/Where are you\?/g)?.length).toBeGreaterThan(0);
    expect(switcher).not.toMatch(/What country are you in\?/);
    expect(switcher).not.toMatch(/export function CountryQuestion/);
    expect(switcher).toMatch(/saveCountry\(c\);\s*saveTheme\(c\);/);
  });

  it("keeps the country choice in one line that opens (v3.11.0). with no emoji", () => {
    expect(switcher).toMatch(/<details data-theme-switcher data-country-question/);
    expect(switcher).toMatch(/data-country-info/);
    expect(switcher).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it("folds the twelve sample cards under their heading so the page is shorter", () => {
    const gallery = read("src/components/DemoGallery.tsx");
    expect(gallery).toMatch(/<details data-demo-drop/);
    expect(gallery).toMatch(/<summary>[\s\S]*Try a fake scam text[\s\S]*<\/summary>/);
  });

  it("brings the verdict to the top of the screen when it lands. with no glide for Reduce Motion", () => {
    const scan = read("src/components/ScanBox.tsx");
    expect(scan).toMatch(/verdictAt\.current\?\.scrollIntoView\(\{ behavior: calm \? "auto" : "smooth", block: "start" \}\)/);
    expect(scan).toMatch(/data-verdict-at/);
  });
});
