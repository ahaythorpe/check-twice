// A tester, 20 Dec: the verdict took a while, partial signals while checking would help anxious people.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { earlyLook } from "@/lib/early-look";

describe("the first look while checking", () => {
  it("shows real signs from the message for a scam", () => {
    const l = earlyLook("AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay");
    expect(l.worried).toBe(true);
    expect(l.signs.length).toBeGreaterThan(0);
    expect(l.signs.length).toBeLessThanOrEqual(3);
    for (const s of l.signs) expect(s).not.toMatch(/https?:|\.help/);
  });
  it("shows nothing alarming for a nice message", () => {
    expect(earlyLook("Hi Sam, Bright Smiles Dental confirming your cleaning on Tuesday at 3pm. Reply C to confirm.").worried).toBe(false);
    expect(earlyLook("   ").signs).toEqual([]);
  });
});

describe("the wiring", () => {
  const chat = readFileSync("src/components/ElfChat.tsx", "utf8");
  const home = readFileSync("src/components/HomeCheck.tsx", "utf8");
  it("starts the first look at once and lands the card before the phone tells its story", () => {
    expect(chat.indexOf('"elf:checking"')).toBeLessThan(chat.indexOf("await Promise.all"));
    expect(chat.indexOf('"elf:card"')).toBeLessThan(chat.indexOf("for (const t of reasoning(checked))"));
  });
  it("tells people not to tap while it checks and swaps for the card", () => {
    expect(readFileSync("src/components/CheckingNow.tsx", "utf8")).toContain("Don&apos;t tap any link or reply while it checks.");
    expect(home).toContain("<CheckingNow");
    expect(home).toContain("setChecking(null)");
  });
});

describe("Santa's Mail Room is the thinking sign in the phone", () => {
  it("shows in the phone chat a moment after a check starts, on Home only", () => {
    const c = readFileSync("src/components/ElfChat.tsx", "utf8");
    expect(c).toContain('<ElfScene3D scene="mail"');
    expect(c).toContain("data-mail-phone");
    expect(c).toContain("setMailIn(true), 500");
    expect(c).toContain("home && typing && mailIn");
    expect(readFileSync("src/components/CheckingNow.tsx", "utf8")).not.toContain("ElfScene3D");
  });
});
