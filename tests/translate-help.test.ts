// @rafatsayed180 (17 Dec): help with a message the Elf cannot read.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("copy and open translator", () => {
  const src = readFileSync("src/components/TranslateHelp.tsx", "utf8");
  it("never puts the message in the address it opens", () => {
    expect(src).toContain('"https://translate.google.com/?sl=auto&tl=en&op=translate"');
    expect(src).not.toMatch(/text=|encodeURI/);
  });
  it("says that Google sees what you paste", () => {
    expect(src).toContain("Google sees what you paste.");
  });
  it("shows the 3D Elf in the workshop rooms", () => {
    expect(readFileSync("src/components/ElfWorkshop.tsx", "utf8")).toContain("<Elf3D size={150} mood={mood} />");
  });
});
