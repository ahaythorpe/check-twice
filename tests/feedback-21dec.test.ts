// Three bugs a tester found on 21 Dec, and the one-word STOP:
// 1. "Hi love, my phone fell in the sink..." asking for 450 pounds was stamped NICE.
// 2. A harmless Indonesian message is NOT SURE (the Elf cannot read it). Answering Yes to
//    "Do you know who sent this?" flipped it to NICE while the card still said wait.
// 3. An Indonesian parcel scam showed 1 warning sign on the card and 2 in the chat, with the
//    language itself counted. It was also called Italian.
// 4. STOP got a NICE verdict. It is an opt out.
import { describe, expect, it } from "vitest";
import { checkMessageRules, moneyGuard, parseCommand, riskLine } from "../src/lib/brain";
import { riskSummary } from "../src/lib/risk-summary";
import { reading } from "../src/lib/language";
import { nextLast, parseLast } from "../src/lib/webchat";

const SINK =
  "Hi love, my phone fell in the sink so I am using a friend handset, could you move 450 pounds to this sort code and account before the landlord charges me, please do not ring my old number.";
const ID_BENIGN = "Halo Budi, besok kita makan siang jam 12 ya. Nanti aku kabari lagi kalau ada perubahan.";
const ID_SCAM = "Halo, paket Anda sudah tiba di gudang. Biaya pengiriman Rp 15.000 belum dibayar. Bayar sekarang di bit.ly/xyz sebelum paket dikembalikan.";

describe("1. a phone excuse plus a money ask is never NICE", () => {
  it("the sink message is NAUGHTY, as a family impersonation", () => {
    const r = checkMessageRules(SINK);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.scam_type).toBe("family_impersonation");
    expect(r.flags.some((f) => f.quote && /phone fell in the sink|friend handset/i.test(f.quote))).toBe(true);
  });
  it("it needs no Mum and no new number", () => {
    expect(checkMessageRules("Hey you, I smashed my phone so I'm on my mate's. Can you transfer $300 to this account? BSB 062-000 acc 12345678").verdict).toBe("NAUGHTY");
  });
  it("a bare money ask with bank details and no phone story is at least NOT SURE", () => {
    expect(checkMessageRules("Could you move 450 pounds to this sort code 20-00-00 account 12345678 please").verdict).not.toBe("NICE");
  });
  it("the money guard also refuses NICE for it", () => {
    expect(moneyGuard("NICE", SINK)).not.toBe("NICE");
  });
  it("ordinary talk about phones and money stays NICE", () => {
    expect(checkMessageRules("My phone fell in the sink lol. Dinner at 7?").verdict).toBe("NICE");
    expect(checkMessageRules("Thanks for lunch, I paid the 20 pounds back to your account yesterday.").verdict).toBe("NICE");
  });
});

describe("2. knowing the sender cannot make an unreadable message NICE", () => {
  const first = checkMessageRules(ID_BENIGN);
  it("starts NOT SURE and says the Elf could not read it", () => {
    expect(first.verdict).toBe("NOT_SURE");
    expect(first.unread).toBe(true);
  });
  it("KNOWN keeps it NOT SURE, and the card's wait-before-you-tap stays true", () => {
    const known = checkMessageRules("KNOWN", { last: first });
    expect(known.verdict).toBe("NOT_SURE");
    expect(known.unread).toBe(true);
    expect(known.reply).toContain("Wait before you tap");
  });
  it("the web chat carries the flag between turns, and it survives a round trip", () => {
    const last = nextLast(first);
    expect(last?.unread).toBe(true);
    const back = parseLast(JSON.parse(JSON.stringify(last)));
    expect(checkMessageRules("KNOWN", { last: back }).verdict).toBe("NOT_SURE");
    // KNOWN leaves the flag on, so a second KNOWN or a 1 / 2 / 3 later cannot lose it
    const again = nextLast(checkMessageRules("KNOWN", { last: back }), back);
    expect(again?.unread).toBe(true);
  });
  it("a note that is not exactly true is dropped, never trusted", () => {
    expect(parseLast({ verdict: "NOT_SURE", scam_type: "none", unread: "yes" })?.unread).toBeUndefined();
  });
  it("UNKNOWN still makes it NAUGHTY", () => {
    expect(checkMessageRules("UNKNOWN", { last: first }).verdict).toBe("NAUGHTY");
  });
  it("a readable NOT SURE from someone you know still behaves as before", () => {
    const r = checkMessageRules("Mum can you send me the money for the excursion, its due today");
    expect(r.unread).toBeUndefined();
  });
});

describe("3. the card and the chat count the same warning signs, and the language is not one", () => {
  // Only a short link is wrong here. The language is the Elf's problem, not a warning sign, so there is exactly 1.
  const LINK_ONLY = "Halo, lihat foto liburan kita di bit.ly/abc123 ya. Nanti aku kabari lagi.";
  const r = checkMessageRules(LINK_ONLY);
  it("the Elf names Indonesian, not Italian", () => {
    expect(reading(ID_SCAM).language).toBe("Indonesian");
    expect(reading(ID_BENIGN).language).toBe("Indonesian");
  });
  it("chat, risk line and card all say the same number", () => {
    expect(r.verdict).toBe("NOT_SURE");
    expect(r.score!.signals).toHaveLength(1);
    expect(r.reply).toContain("1 warning sign found");
    expect(r.risk).toContain("1 warning sign found");
    expect(riskSummary(r).line).toContain("1 warning sign found");
    expect(r.reply).not.toContain("2 warning signs");
  });
  it("the language is never counted when the count is worked out from the flags", () => {
    const flags = [{ reason: "It uses a shortened link that hides where it really goes." }, { reason: "This looks like Indonesian. I read English best so I cannot clear it." }];
    expect(riskLine("NOT_SURE", flags)).toContain("1 warning sign found");
  });
  it("a message with no real sign at all never says it found one", () => {
    const b = checkMessageRules(ID_BENIGN);
    expect(b.reply).not.toMatch(/\d warning signs? found/);
  });
  it("an Indonesian parcel scam with a link to pay is caught in its own words, NAUGHTY", () => {
    const scam = checkMessageRules(ID_SCAM);
    expect(scam.verdict).toBe("NAUGHTY");
    expect(scam.scam_type).toBe("parcel_fee");
  });
});

describe("4. STOP is an opt out", () => {
  it.each(["STOP", "stop", "Stop.", "UNSUBSCRIBE", "cancel", "QUIT"])("%s is OPTOUT with no verdict seal", (word) => {
    expect(parseCommand(word)).toBe("OPTOUT");
    const r = checkMessageRules(word);
    expect(r.command).toBe("OPTOUT");
    expect(r.reply).toMatch(/I have stopped/);
    expect(r.reply).toMatch(/START/);
    expect(r.actions).toEqual([]);
  });
  it("it is the same after a warning, and the chat forgets what it was talking about", () => {
    const scam = checkMessageRules("Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info");
    const last = nextLast(scam);
    const out = checkMessageRules("STOP", { last });
    expect(out.command).toBe("OPTOUT");
    expect(nextLast(out, last)).toBeUndefined();
  });
  it("STOP IT is still the checklist, and a sentence with stop in it is still checked", () => {
    const scam = checkMessageRules("Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info");
    expect(checkMessageRules("STOP IT", { last: nextLast(scam) }).command).toBe("STOP");
    expect(checkMessageRules("Stop by the shop later? Need milk").command).toBeUndefined();
  });
  it("the opt out never says safe", () => {
    expect(checkMessageRules("STOP").reply).not.toMatch(/\bsafe/i);
  });
});
