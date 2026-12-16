import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Bella on 16 Dec: "animations of snow falling and waves rippling would be good. especially the snow in the snow globes".
const css = readFileSync("src/app/globals.css", "utf8");

describe("v3.14.0 Living Scenes", () => {
  it("puts a moving layer in each painted backdrop", () => {
    const hero = readFileSync("src/components/HeroScene.tsx", "utf8");
    for (const k of ["snow", "globe", "beach"]) {
      expect(hero).toContain(`<SceneLife kind="${k}" />`);
      expect(css).toContain(`:root[data-scene="${k}"] .scene-life[data-scene-life="${k}"]`);
    }
  });

  it("keeps the globe's snow inside the glass", () => {
    expect(css).toMatch(/\.globe-glass \{[^}]*overflow: hidden;[^}]*clip-path: ellipse/);
  });

  it("is still for Reduce Motion", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.scene-life \.fall, \.sea-glint[^}]*display: none; \} \.sea \{ animation: none; \}/);
  });
});

// Bella on 16 Dec: "cleaner not blurry" and "animation on the background instead of photo on a photo".
describe("v3.15.0 Clear Backdrops", () => {
  it("never blurs a backdrop and has a wide file for each painting", () => {
    expect(css).not.toMatch(/\.scene-img::before/);
    expect(css).not.toMatch(/blur\(26px\)/);
    for (const f of ["snow", "snow-globe", "beach-santa"]) {
      expect(existsSync(`public/art/scenes/${f}-wide.webp`)).toBe(true);
      expect(css).toContain(`/art/scenes/${f}-wide.webp`);
    }
  });

  it("draws the world from the globe picture and holds it still for Reduce Motion", () => {
    expect(existsSync("public/art/scenes/world-globe.webp")).toBe(true);
    expect(css).toMatch(/\.scene-life \.lit, \.world-globe \{ animation: none; \}/);
  });
});
