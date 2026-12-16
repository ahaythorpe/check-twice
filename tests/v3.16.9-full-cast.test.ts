import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { characterArt } from "@/lib/art";
import { HELLO, HELLO_LINES, HELLO_SHORT } from "@/lib/elf-hello";
import { CASTS } from "@/lib/villains";

const read = (p: string) => readFileSync(p, "utf8");

describe("v3.16.9 Full Cast", () => {
  it("every Santa. Elf and villain in every country has a picture", () => {
    for (const cast of Object.values(CASTS)) for (const c of [cast.santa, cast.elf, ...cast.villains]) expect(characterArt((c as { slug?: string; key?: string }).slug ?? (c as { key: string }).key.replace(/_/g, "-")), c.name).toBeTruthy();
  });

  it("the Elf says hello once and introduces itself in plain words", () => {
    const b = read("src/components/AskElf.tsx");
    expect(b).toContain("data-elf-hello");
    expect(b).toContain("localStorage.setItem(MET_KEY");
    expect(read("src/components/AskElfPanel.tsx")).toContain("data-elf-intro");
    for (const t of [HELLO, HELLO_SHORT, ...HELLO_LINES]) expect(t).not.toMatch(/[,—]|\bsafe\b/);
    expect(read("src/app/globals.css")).toMatch(/reduce\) \{ \.elf-hello, \.ask-elf-wave, \.elf-intro-pic/);
  });

  it("nothing runs off the bottom of the globe on a laptop", () => {
    expect(read("src/app/globals.css")).toMatch(/\.scene-img-globe \{ inset: 0; transform: none; \}/);
  });
});
