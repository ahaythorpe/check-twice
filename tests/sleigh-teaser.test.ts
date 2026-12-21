// Bella (19 Dec): "where are the beautiful 3D animations we planned, like Santa's sleigh?" The sleigh now flies by
// itself on Home so it can be seen without a click. It must never take the keys or the touch from the page.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the sleigh on Home", () => {
  const home = readFileSync("src/app/page.tsx", "utf8");
  const game = readFileSync("src/components/SleighRun3D.tsx", "utf8");
  it("is a live preview below the result and never above START", () => {
    expect(home).toContain("data-sleigh-teaser");
    expect(home).toContain("<SleighRun3D attract />");
    expect(home.indexOf("data-sleigh-teaser")).toBeGreaterThan(home.indexOf("<StartButton />"));
    expect(home.indexOf("data-sleigh-teaser")).toBeGreaterThan(home.indexOf("<HomeCheck"));
    expect(home).toContain('href="/sleigh"');
  });
  it("flies itself, loads three.js only when it is on screen and leaves the page's keys and touch alone", () => {
    expect(game).toContain("attract = false");
    expect(game).toMatch(/waitFor = new IntersectionObserver/);
    expect(game).toMatch(/if \(!attract\) \{\s*addEventListener\("keydown", key\);/);
    expect(game).toContain("pointer-events-none");
    expect(game).toContain('data-sleigh-attract');
  });
  it("is a still picture with Reduce Motion", () => {
    expect(game).toMatch(/mode === "still" && \(\s*\/\/ eslint-disable-next-line @next\/next\/no-img-element\s*<img src="\/art\/chatgpt\/father-christmas\.png"/);
  });
});

describe("Santa's Mail room on Home", () => {
  const home = readFileSync("src/app/page.tsx", "utf8");
  it("is a live 3D scene below the sleigh that loads only when scrolled to", () => {
    expect(home).toContain("data-mail-teaser");
    expect(home).toMatch(/<InView[^>]*>\s*<ElfScene3D scene="mail"/);
    expect(home.indexOf("data-mail-teaser")).toBeGreaterThan(home.indexOf("data-sleigh-teaser"));
    expect(home.indexOf("data-mail-teaser")).toBeGreaterThan(home.indexOf("<StartButton />"));
    expect(readFileSync("src/components/InView.tsx", "utf8")).toContain("IntersectionObserver");
  });
  it("has a way to send it your own message", () => {
    expect(home).toContain('href="#scan-top" data-mail-link');
  });
});
