// @rafatsayed180's note. 17 Dec: warn about a code you did not ask for. and a Hi Mom scam in Dari was called Arabic.
import { describe, expect, it } from "vitest";
import { checkMessageRules, UNASKED_CODE } from "@/lib/brain";

describe("@rafatsayed180: codes and Dari", () => {
  it("keeps a real code text NICE and warns about a code you did not ask for", () => {
    const r = checkMessageRules("Your CommBank security code is 482913. Never share it with anyone.");
    expect(r.verdict).toBe("NICE");
    expect(r.next_step).toBe(UNASKED_CODE);
    expect(checkMessageRules("Running late. The gate is 4821").next_step).not.toBe(UNASKED_CODE);
  });
  it("names Persian or Dari and catches the new number trick in it", () => {
    const r = checkMessageRules("سلام مامان، گوشیم خراب شده، این شماره جدیدم است. لطفا پول بفرست");
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.scam_type).toBe("family_impersonation");
    const hello = checkMessageRules("سلام مامان، امشب دیر میرسم خانه. چیزی لازم داری بگیرم؟");
    expect(hello.verdict).toBe("NOT_SURE");
    expect(hello.reasons.join(" ")).toContain("Persian or Dari");
  });
});

describe("@rafatsayed180: Persian and Dari scams with no translating", () => {
  it.each([
    "بسته شما متوقف شده است. برای دریافت هزینه را پرداخت کنید: post-pay.top",
    "حساب بانکی شما مسدود شد. برای تأیید اینجا کلیک کنید: bank-check.xyz",
    "برنده شدید! جایزه خود را فوری دریافت کنید: prize-now.top",
  ])("stamps a scam NAUGHTY: %s", (text) => {
    expect(checkMessageRules(text).verdict).toBe("NAUGHTY");
  });
  it.each(["فردا بسته را برایت می‌آورم", "امشب شام خانه ما بیا", "پول نان را من پرداخت کردم"])("does not stamp an everyday message NAUGHTY: %s", (text) => {
    expect(checkMessageRules(text).verdict).not.toBe("NAUGHTY");
  });
});
