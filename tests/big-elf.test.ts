// Bella. 18 Dec: the 3D Elf was easy to miss. A big one while loading and a proper mail room.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the 3D Elf is hard to miss", () => {
  it("is big in the loading bar", () => {
    expect(readFileSync("src/components/ThinkingBar.tsx", "utf8")).toContain('<Elf3D size={210} mood="thinking" />');
  });
  it("has a mail room scene with a counter. a postbox and letters", () => {
    const room = readFileSync("src/components/ElfWorkshop.tsx", "utf8");
    for (const part of ["data-mail-scene", "mail-counter", "mail-box", "mail-letter"]) expect(room).toContain(part);
  });
});
