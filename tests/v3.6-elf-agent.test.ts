import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";
import { hasCommaOrDash } from "../src/lib/plain-words";
import { planAgent } from "../src/lib/plan-agent";

const parcel = checkMessageRules("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay");
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("v3.6 Elf Agent: the Plan Elf", () => {
  it("runs three visible tool steps then gives a numbered plan", () => {
    const p = planAgent(parcel)!;
    expect(p.tools.map((t) => t.id)).toEqual(["read", "country", "bank"]);
    expect(p.plan.map((s) => s.key)).toEqual(["dont", "block", "report", "real", "paid"]);
    expect(p.tools[0].found).toMatch(/Australia Post/);
  });

  it("puts the bank call first when you already paid", () => {
    expect(planAgent(parcel, { paid: true })!.plan[0].key).toBe("paid");
  });

  it("links the report step straight to the official form", () => {
    expect(planAgent(parcel)!.plan.find((s) => s.key === "report")?.href).toBe("https://portal.scamwatch.gov.au/report-a-scam/");
  });

  it("uses the right country", () => {
    const us = planAgent({ ...parcel, country: "US" })!;
    expect(us.tools[1].found).toMatch(/United States/);
  });

  it("gives no plan after a NICE verdict", () => {
    expect(planAgent(checkMessageRules("Running 10 min late, see you soon"))).toBeUndefined();
  });

  it("follows Plain Words: no commas or dashes in anything the Elf says", () => {
    for (const country of ["AU", "US", "UK", "OTHER"] as const) {
      for (const paid of [false, true]) {
        const p = planAgent({ ...parcel, country }, { paid })!;
        const all = [p.intro, ...p.tools.flatMap((t) => [t.label, t.found]), ...p.plan.flatMap((s) => [s.title, s.line])];
        for (const line of all) expect(hasCommaOrDash(line), line).toBe(false);
      }
    }
  });

  it("never touches the Linq webhook and needs no AI key", () => {
    const src = read("src/lib/plan-agent.ts");
    expect(src).not.toMatch(/llm|fetch\(|process\.env/);
  });

  it("3D Elf loads three.js late and keeps a still fallback", () => {
    const src = read("src/components/Elf3D.tsx");
    expect(src).toMatch(/await import\("three"\)/);
    expect(src).toMatch(/prefers-reduced-motion: reduce/);
    expect(src).toMatch(/webglOk/);
    expect(src).not.toMatch(/^import .* from "three"/m);
  });
});
