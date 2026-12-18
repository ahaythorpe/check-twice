// The Mail room: the first room of the Elf's Workshop. 17 Dec.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Santa's Mail room", () => {
  const room = readFileSync("src/components/ElfWorkshop.tsx", "utf8");
  it("stays behind a button and under the verdict", () => {
    expect(room).toContain("Visit Santa&apos;s Workshop");
    const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(card.indexOf("<DoNow")).toBeLessThan(card.indexOf("<ElfWorkshop"));
  });
  it("is left out for less motion and in Calm view", () => {
    expect(room).toContain("if (still || !message) return null;");
    expect(readFileSync("src/app/globals.css", "utf8")).toContain(':root:not([data-fun="1"]) [data-workshop] { display: none; }');
  });
  it("has all five rooms open. each with a 3D scene", () => {
    expect(room).toContain("<ElfScene3D key={stop.key} scene={stop.key}");
    expect(room).not.toContain("More rooms are opening");
  });
});
