import { describe, expect, it } from "vitest";
import { ABROAD, checkMessageRules } from "../src/lib/brain";
import { stopSteps } from "../src/lib/stopit";

// Tester note from @lyx (Merry Shipmas feedback inbox, 13 Dec 2026): a text asking
// to verify a password and card PIN at a lookalike domain only got NOT SURE, with
// "URGENT" as the single red flag.
const LYX = "URGENT: your bank account will be locked today. Verify your password and card PIN now at secure-bankverify-login.com";

describe("@lyx: asking for a password or PIN is NAUGHTY straight away", () => {
  const r = checkMessageRules(LYX);
  it("is NAUGHTY, as an attempt to get your code or password", () => {
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.scam_type).toBe("code_theft");
  });
  it("highlights the password request and the dressed-up link, not just URGENT", () => {
    const quotes = r.flags.map((f) => f.quote);
    expect(quotes).toContain("password");
    expect(quotes).toContain("secure-bankverify-login.com");
    expect(r.flags.find((f) => f.quote === "password")).toMatchObject({ rule: "R7", source: "myGov" });
  });
  it.each(["Please confirm your online banking password to continue.", "Enter your card PIN and CVV here to receive your refund: refunds-portal.co", "To keep your account open, provide your PIN."])("NAUGHTY on its own: %s", (t) => {
    expect(checkMessageRules(t).verdict).toBe("NAUGHTY");
  });
  it("a real notice telling you never to share a code is still NICE", () => {
    expect(checkMessageRules("Your CommBank NetCode is 482913. Never share this code with anyone, including bank staff.").verdict).toBe("NICE");
    expect(checkMessageRules("NAB: we will never ask for your password or codes.").verdict).toBe("NICE");
    expect(checkMessageRules("I forgot the wifi password again, what is it?").verdict).toBe("NICE");
  });
  it("NICE rows never claim an official source", () => {
    for (const f of checkMessageRules("Running late, see you soon").flags) expect(f.source).toBeUndefined();
  });
});

describe("@lyx: a note for people outside Australia", () => {
  const last = checkMessageRules(LYX);
  it("is in the chat steps, the report reply and the web checklist", () => {
    expect(checkMessageRules("STOP IT", { last }).reply).toContain(ABROAD);
    expect(checkMessageRules("1", { last }).reply).toContain(ABROAD);
    expect(stopSteps(last).find((s) => s.key === "report")!.detail).toContain("Not in Australia?");
  });
});
