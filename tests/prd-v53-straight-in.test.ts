// PRD v53, Fix 2 "Straight In": a tester must never meet a sign in wall on the way to Check Twice.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));

describe("Straight In", () => {
  it("the home page says No app. No sign in. Text START to try it.", () => {
    expect(readFileSync("src/app/page.tsx", "utf8")).toContain("No app. No sign in. Text START to try it.");
  });
  it("no page or share link in the app points to the Merry Shipmas sign in page", () => {
    for (const f of walk("src").filter((p) => /\.(tsx?|json)$/.test(p))) expect([f, /merryshipmas\.com\/(try|login|signin)/i.test(readFileSync(f, "utf8"))]).toEqual([f, false]);
    expect(readFileSync("README.md", "utf8")).not.toMatch(/merryshipmas\.com\/(try|login|signin)/i);
  });
  it("the README judges line gives the live link and the Linq number", () => {
    const readme = readFileSync("README.md", "utf8");
    const top = readme.slice(readme.indexOf("## For judges"), readme.indexOf("### Test it in 30 seconds"));
    expect(top).toContain("https://check-twice.vercel.app");
    expect(top).toContain("+1 650 531 9005");
  });
  it("the copy rule holds on the new line: no commas and no em dashes", () => {
    expect("No app. No sign in. Text START to try it.").not.toMatch(/[,—]/);
  });
});
