// A tester, 19 Dec: text is small in the embed, and the gift card samples were hidden.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";
import { SAMPLE_SCAMS, SAMPLE_SCAMS_UK, SAMPLE_SCAMS_US, SAMPLE_SCAMS_WORLD } from "@/lib/samples";

describe("bigger type in an embed", () => {
  it("flags the page when it is inside a frame", () => {
    const f = readFileSync("src/components/EmbedFlag.tsx", "utf8");
    expect(f).toContain("window.self !== window.top");
    expect(f).toContain('dataset.embedded = "1"');
    expect(readFileSync("src/app/layout.tsx", "utf8")).toContain("<EmbedFlag />");
  });
  it("lifts the small sizes only when embedded", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css).toContain(':root[data-embedded="1"] [class*="text-[12px]"]');
    expect(css).toMatch(/\[class\*="text-\[14px\]"\] \{ font-size: 16px;/);
  });
});

describe("a visible gift card sample", () => {
  for (const [name, set] of [["AU", SAMPLE_SCAMS], ["US", SAMPLE_SCAMS_US], ["UK", SAMPLE_SCAMS_UK], ["world", SAMPLE_SCAMS_WORLD]] as const) {
    it(`${name} has a Gift cards pill that is a scam`, () => {
      const s = set.find((x) => x.label === "Gift cards");
      expect(s).toBeTruthy();
      expect(checkMessageRules(s!.text, { country: name === "world" ? "OTHER" : name }).verdict).toBe("NAUGHTY");
    });
  }
});
