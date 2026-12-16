import { readFileSync } from "node:fs";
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
