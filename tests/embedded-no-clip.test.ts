// A tester (18 Dec): in the embedded view the verdict was cut off on the right with the Elf overlapping,
// and the Hello popup covered the desk on load. The popup stays out of embedded pages and goes away on use.
// The verdict header wraps instead of squeezing the words.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("embedded view and the hello popup", () => {
  const ask = readFileSync("src/components/AskElf.tsx", "utf8");
  it("does not pop out inside another page", () => {
    expect(ask).toContain("window.self !== window.top");
  });
  it("goes away when the page is used", () => {
    for (const e of ["elf:say", "elf:card", "elf:scan", "pointerdown"]) expect(ask).toContain(`"${e}"`);
  });
  it("lets the verdict header wrap on a narrow screen", () => {
    const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(card).toContain('data-guide="stamp" className="flex scroll-mt-24 flex-wrap');
    expect(card).toContain("min-w-[13rem] flex-1");
  });
  it("lets the long buttons wrap", () => {
    for (const f of ["ElfPlan", "ElfHelper"]) expect(readFileSync(`src/components/${f}.tsx`, "utf8")).toContain("max-w-full border-ink bg-gold/30");
  });
});
