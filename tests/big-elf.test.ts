// Bella. 18 Dec: the 3D Elf was easy to miss. A big one while loading and a proper mail room.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the 3D Elf is hard to miss", () => {
  it("is big in the loading bar", () => {
    expect(readFileSync("src/components/ThinkingBar.tsx", "utf8")).toContain('<Elf3D size={210} mood="thinking" />');
  });
  it("has a 3D mail scene with a postbox and flying letters", () => {
    const scenes = readFileSync("src/components/ElfScene3D.tsx", "utf8");
    for (const part of ['scene === "mail"', "0xc8102e", "const post ="]) expect(scenes).toContain(part);
  });
});
