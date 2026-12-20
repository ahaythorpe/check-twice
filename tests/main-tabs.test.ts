// Bella. 20 Dec: Demo. Sleigh Run. Mail room and Feedback should be part of the main tabs.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TABS } from "@/components/ThemeSwitcher";

describe("the main tabs", () => {
  it("has Demo. Sleigh Run. Mail room and Feedback next to the old tabs", () => {
    expect(TABS.map((t) => t.label)).toEqual(["Home", "Demo", "Games", "Feedback", "Progress", "Naughty List", "Trust"]);
    expect(TABS.find((t) => t.label === "Games")?.href).toBe("/games");
  });
  it("lays them out as four on top and three under", () => {
    expect(readFileSync("src/app/globals.css", "utf8")).toContain(".candy-tabs { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr));");
  });
  it("drops the small chip row from Home", () => {
    expect(readFileSync("src/app/page.tsx", "utf8")).not.toContain("jump-chip");
  });
});

describe("the game nudge under every result", () => {
  it("asks the question and links to the Games tab", () => {
    const n = readFileSync("src/components/GameNudge.tsx", "utf8");
    expect(n).toContain("Stressed about your message? Want a holiday game?");
    expect(n).toContain('href="/games"');
    expect(readFileSync("src/components/HomeCheck.tsx", "utf8")).toContain("<GameNudge />");
  });
});
describe("candy cane writing in the why strip", () => {
  it("uses the candy cane letters, not white writing", () => {
    expect(readFileSync("src/components/WhyWeBuiltIt.tsx", "utf8")).toContain("cane-letters cane-para");
  });
});
