import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules, moneyGuard } from "@/lib/brain";
import { MESSAGE_MAX } from "@/lib/limits";
import { SAMPLE_SCAMS, SAMPLE_SCAMS_UK, SAMPLE_SCAMS_US, SAMPLE_SCAMS_WORLD } from "@/lib/samples";

const v = (t: string) => checkMessageRules(t, { country: "AU" }).verdict;
const SHANE = "Hi i am speeking with you as i heard you were an astute investor. I have limited spaces in a venture that will quadruple your money in 2 months. Are you interested?";

describe("v3.16.1 scam misses", () => {
  it.each([SHANE, "You won a $500 gift card prize", "$500 gift card prize waiting for you, claim now"])("NAUGHTY: %s", (t) => {
    expect(v(t)).toBe("NAUGHTY");
    expect(moneyGuard("NICE", t)).not.toBe("NICE");
  });

  it("names the pitch as an investment offer with a villain and a licensed adviser", () => {
    const r = checkMessageRules(SHANE, { country: "AU" });
    expect(r.scam_type).toBe("investment");
    expect(r.villain).toBeTruthy();
    expect(r.next_step).toMatch(/licensed adviser/);
  });

  it("leaves ordinary messages alone", () => {
    expect(v("Our book club voted. The $20 gift card prize for best review goes to Sam")).not.toBe("NAUGHTY");
    for (const t of ["Dad returns in 2 months", "Yoga has limited spots left, $20 each", "Our new venture launches Friday, come for drinks"]) expect(v(t), t).toBe("NICE");
  });
});

describe("v3.16.1 bonus emails", () => {
  it.each(["£2500 bonus, confirm now", "Dear customer, your bonus of €8973.39 is ready. Please confirm your details.", "Your bonus: 8.973,39 EUR. Claim it today", "You have a ₹50,000 bonus. Verify to release", "CHF 900 bonus. Accept it here"])("NAUGHTY in any currency: %s", (t) => expect(v(t)).toBe("NAUGHTY"));

  it("does not flag a real bonus or payslip", () => {
    for (const t of ["Your December payslip is ready. It includes your $1,500 bonus.", "Great work this year! You're getting a $2,000 bonus in January"]) expect(v(t), t).toBe("NICE");
    expect(v("Payroll: the $1,500 bonus is in your salary on Friday. Please confirm your bank details in the staff portal")).not.toBe("NAUGHTY");
  });

  it("reads a whole long email. the bonus can be at the very end", () => {
    const long = `${"Thank you for being part of our team this year. ".repeat(80)}\nYour €8973.39 bonus is approved. Confirm today.`;
    expect(long.length).toBeGreaterThan(3500);
    expect(long.length).toBeLessThan(MESSAGE_MAX);
    expect(v(long)).toBe("NAUGHTY");
    for (const f of ["src/components/ScanBox.tsx", "src/components/ElfChat.tsx", "src/lib/handle.ts", "src/app/api/brain/route.ts"]) expect(readFileSync(f, "utf8")).toContain("MESSAGE_MAX");
  });

  it("has a Bonus email sample in every country", () => {
    for (const set of [SAMPLE_SCAMS, SAMPLE_SCAMS_US, SAMPLE_SCAMS_UK, SAMPLE_SCAMS_WORLD]) expect(v(set.find((s) => s.label === "Bonus email")!.text)).toBe("NAUGHTY");
  });

  it("leaves a blank line between every section and sign and never two", () => {
    const { reply, santa } = checkMessageRules(SAMPLE_SCAMS[3].text, { country: "AU" });
    expect(reply).toMatch(/\n\nWarning signs:\n\n1\) .+\n\n2\) /);
    expect(reply).toMatch(/\n\nDo this now: /);
    for (const t of [reply, santa!]) expect(t.replace(/\n\n/g, "")).not.toContain("\n");
  });
});
