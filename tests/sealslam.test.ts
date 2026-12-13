import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

// Seal slam: the stamp must settle in under 1.2 s, on the web and in the GIF.
// A GIF's frame delays sit in its Graphic Control Extension blocks (21 F9 04 ..).
function gifFrameDelaysMs(file: string): number[] {
  const b = readFileSync(file);
  const out: number[] = [];
  for (let i = 0; i < b.length - 7; i++) if (b[i] === 0x21 && b[i + 1] === 0xf9 && b[i + 2] === 0x04 && b[i + 7] === 0x00) out.push((b[i + 4] | (b[i + 5] << 8)) * 10);
  return out;
}

describe("seal slam", () => {
  it.each(["naughty", "nice", "not-sure"])("the %s GIF settles in under 1.2 s, then holds", (name) => {
    const delays = gifFrameDelaysMs(`public/art/gif/seal-${name}.gif`);
    expect(delays.length).toBe(9); // drop, squash, three sparkle frames, rest
    expect(delays.slice(0, -1).reduce((a, d) => a + d, 0)).toBeLessThan(1200);
    expect(delays.at(-1)).toBeGreaterThanOrEqual(1000);
  });

  it("the web stamp has a sparkle burst, a fade for reduced motion, and stays under 1.2 s", () => {
    const src = readFileSync("src/components/SealStamp.tsx", "utf8");
    expect(src).toContain("data-seal-spark");
    expect(src).toMatch(/if \(reduce\) \{[\s\S]*opacity: 0[\s\S]*opacity: 1/);
    const drop = Number(src.match(/const DROP_S = ([\d.]+)/)![1]);
    const longest = Math.max(...[...src.matchAll(/duration: ([\d.]+)/g)].map((m) => Number(m[1])));
    expect(drop + longest).toBeLessThan(1.2);
  });
});
