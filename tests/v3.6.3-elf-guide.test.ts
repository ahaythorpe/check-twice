import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";
import { hasCommaOrDash } from "../src/lib/plain-words";
import { GUIDE_PURPOSE, GUIDE_QUESTIONS, guideSteps, regionVillain } from "../src/lib/elf-guide";

const parcel = checkMessageRules("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay");
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("v3.6.3 Elf Guide: the Plan Elf walks you through it", () => {
  it("says what it is for in one plain line", () => {
    expect(GUIDE_PURPOSE).toMatch(/step by step/);
    expect(read("src/components/ElfPlan.tsx")).toMatch(/Walk me through it/);
  });

  it("asks if you tapped and if you paid", () => {
    expect(GUIDE_QUESTIONS.map((q) => q.id)).toEqual(["tapped", "paid"]);
  });

  it("puts the bank and card freeze first when you paid", () => {
    const s = guideSteps(parcel, { tapped: true, paid: true });
    expect(s.slice(0, 3).map((x) => x.key)).toEqual(["bank", "freeze", "close"]);
    expect(s[0].urgent).toBe(true);
  });

  it("keeps it short when you did nothing yet", () => {
    expect(guideSteps(parcel, { tapped: false, paid: false }).map((x) => x.key)).toEqual(["dont", "block", "report", "real", "warn"]);
  });

  it("gives each country its own report link", () => {
    const link = (c: "AU" | "US" | "UK" | "OTHER") => guideSteps({ ...parcel, country: c }, {}).find((x) => x.key === "report")?.action?.href;
    expect(link("AU")).toBe("https://portal.scamwatch.gov.au/report-a-scam/");
    expect(link("US")).not.toBe(link("AU"));
    expect(link("UK")).not.toBe(link("US"));
  });

  it("catches the right villain in each region with real art", () => {
    expect(regionVillain("AU").slug).toBe("bin-chicken");
    expect(regionVillain("US").slug).toBe("porch-pirate");
    expect(regionVillain("UK").slug).toBe("chip-thief-seagull");
    expect(regionVillain("OTHER").slug).toBe("krampus");
    for (const c of ["AU", "US", "UK", "OTHER"] as const) expect(regionVillain(c).src).toBeTruthy();
  });

  it("no guide after a NICE verdict", () => {
    expect(guideSteps(checkMessageRules("Running 10 min late, see you soon"), {})).toEqual([]);
  });

  it("follows Plain Words in every line", () => {
    const lines = [GUIDE_PURPOSE, ...GUIDE_QUESTIONS.flatMap((q) => [q.ask, q.why])];
    for (const country of ["AU", "US", "UK", "OTHER"] as const)
      for (const tapped of [false, true])
        for (const paid of [false, true]) {
          for (const s of guideSteps({ ...parcel, country }, { tapped, paid })) lines.push(s.title, s.line);
          lines.push(regionVillain(country).caught);
        }
    for (const line of lines) expect(hasCommaOrDash(line), line).toBe(false);
  });

  it("needs no AI key and respects reduced motion", () => {
    expect(read("src/lib/elf-guide.ts")).not.toMatch(/llm|fetch\(|process\.env/);
    expect(read("src/components/ElfPlan.tsx")).toMatch(/useReducedMotion/);
    expect(read("src/app/globals.css")).toMatch(/catch-play/);
  });
});

describe("v3.6.3 Floaters and the scene window", () => {
  it("each theme's characters drift behind the page and stop for reduced motion", () => {
    const css = read("src/app/globals.css");
    expect(read("src/components/HeroScene.tsx")).toMatch(/<Floaters \/>/);
    expect(read("src/components/Floaters.tsx")).toMatch(/characterArt/);
    expect(css).toMatch(/\.floaters-au/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\n  \.floater \{ animation: none/);
  });
  it("leaves a clear window onto the scene on the home page", () => {
    expect(read("src/app/page.tsx").match(/data-scene-window/g)?.length).toBe(2);
  });
});
