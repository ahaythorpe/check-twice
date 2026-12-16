import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";
import { familyNote } from "@/lib/checklist";
import { guideSteps } from "@/lib/elf-guide";
import { HOW_AGENTS, HOW_STEPS, PROMISES, TEXT_FIRST } from "@/lib/how-it-works";
import { isTicked, tick } from "@/lib/plan-progress";
import { stopSteps } from "@/lib/stopit";

const read = (p: string) => readFileSync(p, "utf8");
const MYGOV = checkMessageRules("myGov: your tax refund of $412.60 is ready. Claim now: mygov-refund-claim.com", { country: "AU" });

// Bella on 16 Dec: the Plan Elf said "Step 4 of 4" while Stop it said "0 of 6 done".
describe("v3.16.4 One List", () => {
  it("every Elf step ticks a Stop it item and every path can finish", () => {
    for (const country of ["AU", "US", "UK", "OTHER"] as const)
      for (const tapped of [true, false])
        for (const paid of [true, false]) {
          const r = { ...MYGOV, country };
          let done: ReadonlySet<string> = new Set();
          if (!paid) done = tick(done, "paid"); // the Elf ticks it when you say you did not pay
          for (const s of guideSteps(r, { tapped, paid })) done = tick(done, s.key);
          expect(stopSteps(r).filter((s) => !isTicked(done, s.key)), `${country} ${tapped} ${paid}`).toEqual([]);
        }
  });

  it("works both ways and unticks cleanly", () => {
    let done = tick(new Set<string>(), "block");
    expect(isTicked(done, "block")).toBe(true);
    done = tick(done, "paid");
    expect(isTicked(done, "bank") && isTicked(done, "freeze")).toBe(true);
    done = tick(done, "paid", false);
    expect(isTicked(done, "bank") || isTicked(done, "paid")).toBe(false);
    expect(isTicked(tick(new Set<string>(), "bank"), "paid")).toBe(false); // the freeze is still to do
    for (const f of ["ElfPlan", "StopIt"]) expect(read(`src/components/${f}.tsx`)).toContain("usePlanProgress(id)");
  });

  it("every action is a real link. a phone link or a row on the page", () => {
    for (const country of ["AU", "US", "UK", "OTHER"] as const) for (const s of guideSteps({ ...MYGOV, country }, { tapped: true, paid: true })) for (const a of [s.action, s.more]) if (a) expect(a.href).toMatch(/^(https:\/\/|tel:\+?\d+$|#stop-row-(block|paid)$)/);
  });

  it("writes the family warning with the villain and never the scam's link", () => {
    const note = familyNote(MYGOV);
    expect(note).toContain(MYGOV.villain!.name);
    expect(note).not.toMatch(/mygov-refund|https?:|,|—/);
    expect(read("src/components/FamilyWarning.tsx")).toMatch(/if \(!navigator\.share\) return copy/);
  });

  it("How it works opens from home and from the Ask panel", () => {
    for (const f of ["src/app/page.tsx", "src/components/AskElfPanel.tsx"]) expect(read(f)).toContain("<HowItWorksSheet");
    expect(HOW_STEPS).toHaveLength(3);
    expect(HOW_AGENTS).toHaveLength(5);
    for (const t of [...HOW_STEPS, TEXT_FIRST, PROMISES]) expect(t).not.toMatch(/[,—]|\bsafe\b/);
  });
});
