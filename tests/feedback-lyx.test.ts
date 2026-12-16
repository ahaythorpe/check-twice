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
    expect(quotes).toEqual(["Verify your password and card PIN", "secure-bankverify-login.com", "URGENT"]);
    expect(r.flags[0]).toMatchObject({ rule: "R7", source: "myGov" });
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

// v2.1.1 "Lockdown": the rest of @lyx's note.
import { lookalike, notReal } from "../src/lib/lookalike";
import { evalSummary } from "../src/lib/evalscore";

describe("@lyx: hard rules always lead and always mean NAUGHTY", () => {
  it.each([
    "Read me back the code we just sent you",
    "Confirm your card number, expiry and CVV to release the payment.",
    "Your account is on hold. Verify your identity here: account-check-portal.com",
    "Reply with the one-time code to stop the transfer.",
  ])("NAUGHTY with the request as flag 1: %s", (t) => {
    const r = checkMessageRules(t);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.scam_type).toBe("code_theft");
    expect(r.flags[0].quote).toBeTruthy();
    expect(t.toLowerCase()).toContain(r.flags[0].quote!.toLowerCase());
  });
  it("the first chat reply leads with the password request, not URGENT", () => {
    const reply = checkMessageRules(LYX, { noLinks: true }).reply;
    expect(reply).toContain('1) "Verify your password and card PIN": asks for a password or PIN or code');
    expect(reply.indexOf("URGENT")).toBeGreaterThan(reply.indexOf("1) "));
  });
  it("family talk about a wifi password stays NICE", () => {
    expect(checkMessageRules("Can you send me the wifi password?").verdict).toBe("NICE");
  });
});

describe("@lyx: lookalike links are named against the real site", () => {
  it.each([
    ["anz-secure-login.com", "anz-secure-login.com is not anz.com.au"], // extra words
    ["usps.top", "usps.top is not usps.com"], // swapped ending
    ["paypa1.com", "paypa1.com is not paypal.com"], // digit swap
    ["westpec.com.au", "westpec.com.au is not westpac.com.au"], // typo
    ["anz.com.au.verify-id.net", "anz.com.au.verify-id.net is not anz.com.au"], // real address as a prefix
    ["royalmail-redelivery.co", "royalmail-redelivery.co is not royalmail.com"],
    ["chase-verify-account.com", "chase-verify-account.com is not chase.com"],
  ])("%s", (host, says) => {
    expect(notReal(lookalike(host)!)).toBe(says);
    const r = checkMessageRules(`Notice: please review at ${host}`);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.flags[0].reason).toContain(says);
  });
  it("look-alike letters (punycode) are caught", () => {
    expect(lookalike("xn--pypal-4ve.com")?.kind).toBe("punycode");
  });
  it.each(["anz.com.au", "www.usps.com", "tools.usps.com", "amazon.co.uk", "my.gov.au", "ups-and-downs.com", "example.com", "bbc.co.uk"])("%s is not a lookalike", (host) => {
    expect(lookalike(host)).toBeUndefined();
  });
});

describe("@lyx: the eval has the bank-lock variants and all are NAUGHTY", () => {
  it("11 added, none missed, no real message flagged", () => {
    const s = evalSummary();
    expect(s.total).toBeGreaterThanOrEqual(61);
    expect(s.caught.misses.filter((m) => m.id > 50 && m.id < 62)).toEqual([]);
    expect(s.flagged.misses.filter((m) => m.kind === "false alarm").map((m) => m.id)).toEqual([82]); // the one genuine money request: NOT SURE by rule since v3.6.5
    expect(s.correct).toBe(s.caught.tp + s.caught.tn - 1);
  });
});

describe("@lyx: reporting outside Australia names the real places", () => {
  it("US and UK", () => {
    expect(ABROAD).toContain("reportfraud.ftc.gov");
    expect(ABROAD).toContain("7726");
    expect(ABROAD).toContain("reportfraud.police.uk");
  });
});
