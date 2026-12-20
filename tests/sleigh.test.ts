// Sleigh Run (Bella. 18 Dec): the rules of the game, and the safety rules of its page.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import flags from "../data/red-flags.json";
import { FLAG_FOR, PAUSE_SECONDS, RUN_SECONDS, TRAPS, TRAVEL_SECONDS, clampLane, flagLine, makePlan, newRun, scoreCard, steer, step } from "@/lib/sleigh";

const lines = flags.rules.map((r) => r.line);

describe("lanes", () => {
  it("clamps at 0 and 2", () => {
    expect([clampLane(-3), clampLane(-0.4), clampLane(0), clampLane(1), clampLane(2), clampLane(2.6), clampLane(9)]).toEqual([0, 0, 0, 1, 2, 2, 2]);
  });
  it("steering never leaves the road", () => {
    const run = newRun();
    for (let i = 0; i < 5; i++) steer(run, -1);
    expect(run.lane).toBe(0);
    for (let i = 0; i < 5; i++) steer(run, 1);
    expect(run.lane).toBe(2);
  });
});

describe("a trap", () => {
  it("returns a red flag line from the checker's own list", () => {
    for (const k of TRAPS) {
      expect(lines).toContain(flagLine(k));
      expect(flags.rules.some((r) => r.id === FLAG_FOR[k])).toBe(true);
    }
  });
  it("pauses the run for two seconds and shows the line", () => {
    const run = newRun(7);
    run.plan = [{ at: 0.5, lane: 1, kind: "parcel" }];
    let hit: ReturnType<typeof step> = [];
    let guard = 0;
    while (!hit.some((e) => e.type === "hit") && guard++ < 400) hit = step(run, 0.05);
    expect(hit[0].flag).toBe(flagLine("parcel"));
    expect(run.pause).toBe(PAUSE_SECONDS);
    expect(run.flag).toBe(flagLine("parcel"));
    const t = run.t;
    for (let i = 0; i < 20; i++) step(run, 0.05); // one second of pause: the clock holds still
    expect(run.t).toBe(t);
    expect(run.pause).toBeCloseTo(1, 5);
    for (let i = 0; i < 21; i++) step(run, 0.05);
    expect(run.pause).toBe(0);
    expect(run.flag).toBe("");
  });
  it("is dodged when the sleigh is in another lane", () => {
    const run = newRun(7);
    run.plan = [{ at: 0.5, lane: 0, kind: "toll" }];
    const seen: string[] = [];
    while (!run.done) for (const e of step(run, 0.05)) seen.push(e.type);
    expect(seen).toEqual(["dodge"]);
    expect(run.dodged).toBe(1);
    expect(run.hit).toBe(0);
  });
});

describe("a whole run", () => {
  it("adds up: every gift and every trap is counted once", () => {
    for (const seed of [1, 2, 3]) {
      const run = newRun(seed);
      const gifts = run.plan.filter((s) => s.kind === "gift").length;
      const traps = run.plan.length - gifts;
      let guard = 0;
      while (!run.done && guard++ < 5000) step(run, 1 / 30);
      expect(run.done).toBe(true);
      expect(run.gifts + run.giftsMissed).toBe(gifts);
      expect(run.dodged + run.hit).toBe(traps);
      expect(scoreCard(run)).toBe(`Gifts saved ${run.gifts} · Scams dodged ${run.dodged}`);
    }
  });
  it("lasts 45 seconds of play and nothing appears too late to reach the sleigh", () => {
    expect(RUN_SECONDS).toBe(45);
    for (const s of makePlan(5)) expect(s.at + TRAVEL_SECONDS).toBeLessThanOrEqual(RUN_SECONDS);
  });
  it("is the same every time for the same seed", () => {
    expect(makePlan(9)).toEqual(makePlan(9));
    expect(makePlan(9)).not.toEqual(makePlan(10));
  });
});

describe("the page is safe", () => {
  const game = readFileSync("src/components/SleighRun3D.tsx", "utf8");
  it("loads three.js only when needed and caps the pixel ratio at 2", () => {
    expect(game).toContain('import("three")');
    expect(game).not.toMatch(/^import (?!type).* from "three"/m);
    expect(game).toContain("Math.min(window.devicePixelRatio || 1, 2)");
  });
  it("rests when scrolled away or the tab is hidden and has a still version", () => {
    expect(game).toContain("IntersectionObserver");
    expect(game).toContain("document.hidden");
    expect(game).toContain("prefers-reduced-motion: reduce");
    expect(game).toContain("data-sleigh-still");
  });
  it("is a link below the START button on Home and never above it", () => {
    const home = readFileSync("src/app/page.tsx", "utf8");
    expect(home.indexOf("data-sleigh-link")).toBeGreaterThan(home.indexOf("<StartButton"));
    expect(home.indexOf("data-sleigh-link")).toBeGreaterThan(home.indexOf("<HomeCheck"));
  });
  it("has its own page and leaves the brain and the health route alone", () => {
    expect(readFileSync("src/app/sleigh/page.tsx", "utf8")).toContain("<SleighRun3D sms={SMS_LINK} />");
    expect(game + readFileSync("src/lib/sleigh.ts", "utf8")).not.toMatch(/from "@\/lib\/brain"|\/api\/health/);
  });
});

describe("backing out of the Sleigh Run (Bella. 19 Dec)", () => {
  it("has a way back before, during and after the run", () => {
    expect(readFileSync("src/app/sleigh/page.tsx", "utf8")).toContain('href="/" data-sleigh-back');
    const game = readFileSync("src/components/SleighRun3D.tsx", "utf8");
    expect(game).toContain('href="/" data-sleigh-exit');
    expect(game).toContain('href="/" data-sleigh-home');
  });
});

describe("a message at the end of the run (Bella. 20 Dec)", () => {
  it("says send it to the Elf and offers iMessage and the web", () => {
    const g = readFileSync("src/components/SleighRun3D.tsx", "utf8");
    expect(g).toContain("Got an odd message? Send it to the Elf.");
    expect(g).toContain("data-sleigh-sms");
    expect(g).toContain("Check it here on the web");
    expect(readFileSync("src/app/sleigh/page.tsx", "utf8")).toContain("<SleighRun3D sms={SMS_LINK} />");
  });
});
