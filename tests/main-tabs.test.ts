// Bella. 20 Dec: Demo. Sleigh Run. Mail room and Feedback should be part of the main tabs.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TABS } from "@/components/ThemeSwitcher";

describe("the main tabs", () => {
  it("has Demo. Sleigh Run. Mail room and Feedback next to the old tabs", () => {
    expect(TABS.map((t) => t.label)).toEqual(["Home", "Demo", "Feedback", "Progress", "Naughty List", "Trust"]);
    expect(TABS.map((t) => t.label as string).includes("Games")).toBe(false); // the games are back on Home
  });
  it("lays them out three and three", () => {
    expect(readFileSync("src/app/globals.css", "utf8")).toContain(".candy-tabs { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr));");
    expect(readFileSync("src/app/globals.css", "utf8")).toContain(".candy-tab { grid-column: span 4; }");
  });
  it("drops the small chip row from Home", () => {
    expect(readFileSync("src/app/page.tsx", "utf8")).not.toContain("jump-chip");
  });
});

describe("the game nudge under every result", () => {
  it("asks the question and links to the Games tab", () => {
    const n = readFileSync("src/components/GameNudge.tsx", "utf8");
    expect(n).toContain("Stressed about your message? Want a holiday game?");
    expect(n).toContain('href="#sleigh"');
    expect(readFileSync("src/components/HomeCheck.tsx", "utf8")).toContain("<GameNudge />");
  });
});
describe("candy cane writing in the why strip", () => {
  it("uses the candy cane letters, not white writing", () => {
    expect(readFileSync("src/components/WhyWeBuiltIt.tsx", "utf8")).toContain("cane-letters cane-para");
  });
});

describe("room for the snow globe after Calm view", () => {
  it("has a spacer at the top of the check column that only the Christmas view shows", () => {
    expect(readFileSync("src/app/page.tsx", "utf8")).toContain("data-globe-room");
    expect(readFileSync("src/app/globals.css", "utf8")).toContain(':root[data-fun="1"] .globe-room { height: clamp(4.5rem, 18svh, 11rem); }');
  });
});

describe("the whole snow globe on a wide screen", () => {
  it("has a bigger gap on laptops and keeps the small one on phones", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toContain('@media (min-width: 900px) and (min-height: 820px) {\n  :root[data-fun="1"] .globe-room { height: clamp(7rem, 26svh, 20rem); }');
    expect(css).toContain(':root[data-fun="1"] .globe-room { height: clamp(4.5rem, 18svh, 11rem); }');
  });
});
