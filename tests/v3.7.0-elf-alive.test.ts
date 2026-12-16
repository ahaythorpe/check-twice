import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BLINK_S, CATCH, STAMP_S, THROW_S, blinkShut, easeOutBack, nextBlinkGap, spring, stampPose, throwPose } from "../src/lib/anim";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("v3.7.0 Elf Alive: motion maths", () => {
  it("the spring settles on its target and does not blow up on a long frame", () => {
    const s = { x: 0, v: 0 };
    for (let i = 0; i < 120; i++) spring(s, 1, 1 / 60);
    expect(s.x).toBeCloseTo(1, 2);
    const big = { x: 0, v: 0 };
    spring(big, 1, 5);
    expect(Number.isFinite(big.x)).toBe(true);
    expect(Math.abs(big.x)).toBeLessThan(2);
  });

  it("the spring gives the same pose at 30 and 120 frames a second", () => {
    const a = { x: 0, v: 0 };
    const b = { x: 0, v: 0 };
    for (let i = 0; i < 30; i++) spring(a, 1, 1 / 30);
    for (let i = 0; i < 120; i++) spring(b, 1, 1 / 120);
    expect(Math.abs(a.x - b.x)).toBeLessThan(0.02);
  });

  it("the stamp crouches first. hops up. lands with a squash. then rests", () => {
    expect(stampPose(0.1).lift).toBeLessThan(0);
    expect(stampPose(0.42).lift).toBeGreaterThan(0.3);
    expect(stampPose(0.57).squash).toBeLessThan(0.95);
    expect(stampPose(STAMP_S)).toEqual({ lift: 0, squash: 1, arm: 0, impact: false });
  });

  it("the throw winds back before it whips forward and follows through", () => {
    expect(throwPose(0.3).arm).toBeGreaterThan(2);
    expect(throwPose(0.44).arm).toBeLessThan(-1);
    expect(throwPose(THROW_S).arm).toBe(0);
  });

  it("blinks close fast and open slower at uneven gaps", () => {
    expect(blinkShut(0.06)).toBe(1);
    expect(blinkShut(BLINK_S + 0.01)).toBe(0);
    expect(nextBlinkGap(() => 0)).not.toBe(nextBlinkGap(() => 1));
    expect(easeOutBack(0.8)).toBeGreaterThan(1);
  });

  it("the catch beats are in order and under 3 seconds", () => {
    expect(CATCH.dodge < CATCH.windUp && CATCH.windUp < CATCH.release && CATCH.release < CATCH.netLand && CATCH.netLand < CATCH.stamp).toBe(true);
    expect(CATCH.end).toBeLessThanOrEqual(3000);
    // the 3D Elf's stamp lands 0.56 s after it starts. ElfPlan starts it that early
    expect(read("src/components/ElfPlan.tsx")).toMatch(/CATCH\.stamp - 560/);
  });
});

describe("v3.7.0 Elf Alive: kept light and kind", () => {
  it("adds no new packages beyond three", () => {
    const pkg = JSON.parse(read("package.json"));
    for (const name of ["gsap", "@react-three/fiber", "@react-three/drei", "lottie-web", "pixi.js"]) expect(pkg.dependencies?.[name]).toBeUndefined();
  });

  it("respects reduced motion everywhere it moves", () => {
    const css = read("src/app/globals.css");
    expect(css).toMatch(/\.catch-play, \.catch-play \* \{ animation: none !important; \}/);
    expect(css).toMatch(/\.hero-scene \.plx \{ transform: none; \}/);
    expect(css).toMatch(/\.floater-img \{ animation: none !important; \}/);
    for (const f of ["src/components/Elf3D.tsx", "src/components/ParallaxDriver.tsx", "src/components/FloaterScatter.tsx"]) expect(read(f)).toMatch(/prefers-reduced-motion: reduce/);
    expect(read("src/components/CatchScene.tsx")).toMatch(/calm \? "" : "catch-play"/);
  });

  it("keeps the drawn Elf as the fallback and can take a sculpted model", () => {
    const elf = read("src/components/Elf3D.tsx");
    expect(elf).toMatch(/NERD_ELF_SRC/);
    expect(elf).toMatch(/webglOk/);
    expect(elf).toMatch(/NEXT_PUBLIC_ELF_GLB/);
    expect(elf).toMatch(/GLTFLoader/);
  });

  it("scatters the floaters when a verdict lands", () => {
    expect(read("src/components/VerdictCard.tsx")).toMatch(/VERDICT_EVENT/);
    expect(read("src/components/Floaters.tsx")).toMatch(/<FloaterScatter \/>/);
  });

  it("gives every theme scene a far and a near layer", () => {
    const scene = read("src/components/HeroScene.tsx");
    expect(scene.match(/"plx plx-far"/g)?.length).toBe(4);
    expect(scene.match(/"plx plx-(near|mid)"/g)?.length).toBeGreaterThanOrEqual(4);
  });
});
