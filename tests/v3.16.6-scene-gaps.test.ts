import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import files from "@/lib/art-files.json";
import { castFor } from "@/lib/villains";

const read = (p: string) => readFileSync(p, "utf8");
const page = read("src/app/page.tsx");
const css = read("src/app/globals.css");

// Bella on 16 Dec: she wants to see the snow globe and the trees.
describe("v3.16.6 Room for the Globe", () => {
  it("has four sheets with three clear gaps between them and no words in a gap", () => {
    expect(page.match(/className="scene-sheet /g)).toHaveLength(4);
    const gaps = page.match(/<div data-scene-gap[^>]*>/g)!;
    expect(gaps).toHaveLength(3);
    for (const g of gaps) expect(g.endsWith("/>")).toBe(true);
  });

  it("fits the whole globe on a phone and draws the rim without a picture", () => {
    expect(css).toMatch(/max-aspect-ratio: 1\/1\) \{[\s\S]*--gw: min\(100cqw - 24px/);
    expect(css).not.toContain("phone-silver-frame.png");
  });

  it("every country's chat has its own Elf with a picture. named in the first words", () => {
    for (const c of ["AU", "US", "UK", "OTHER"] as const) expect(files as string[]).toContain(`/art/chatgpt/${castFor(c).elf.slug}.png`);
    expect(read("src/components/ElfChat.tsx")).toMatch(/Elf\(\?= on duty\)\/, elf\.name/);
  });

  it("every scene picture named in the styles is a real file", () => {
    const have = new Set(readdirSync("public/art/scenes"));
    for (const [, f] of css.matchAll(/\/art\/scenes\/([\w-]+\.webp)/g)) expect(have.has(f), f).toBe(true);
  });
});
