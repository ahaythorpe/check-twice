import { beforeEach, describe, expect, it } from "vitest";
import { POST } from "../src/app/api/brain/route";
import { checkMessage, checkMessageRules } from "../src/lib/brain";
import { handleInbound } from "../src/lib/handle";
import { hasCommaOrDash } from "../src/lib/plain-words";
import { planAgent } from "../src/lib/plan-agent";
import { lastTurns, resetStore } from "../src/lib/store";

process.env.HASH_SECRET = "test-hash-secret";

// Jay's own test on 15 Dec: this came back NICE with "No request for money" while it asks for $10.
const JAY = "I got a parcel from Sagawa for $1.99 and need to pay $10 for return parcel.";
const SCAMS = [
  JAY,
  "Sagawa: your parcel is waiting. Please pay 300 yen to return it to you.",
  "Australia Post: we could not deliver your package. Pay $2.95 to rebook delivery.",
  "Your parcel is at the depot. Please pay $10 redelivery fee to get it today.",
  "Your package is stuck at customs. Pay the $4.50 customs fee to release it.",
];
const GENUINE = ["Your Australia Post parcel was delivered to your front door today.", "Thanks for the $20. I will drop the parcel at your place tomorrow."];
const PAY_REASON = /pay money to get or return a parcel|small. unexpected fee/i;

describe("v3.6.2 a parcel that asks you to pay is never NICE", () => {
  it.each(SCAMS)("NAUGHTY with a money reason: %s", (text) => {
    const r = checkMessageRules(text);
    expect(r.verdict).toBe("NAUGHTY");
    expect(r.scam_type).toBe("parcel_fee");
    expect(r.reasons.some((x) => PAY_REASON.test(x))).toBe(true);
    expect(r.reasons.join(" ")).not.toMatch(/No request for money/);
    expect(r.flags[0].quote && text.toLowerCase().includes(r.flags[0].quote.toLowerCase())).toBeTruthy();
    for (const x of r.reasons) expect(hasCommaOrDash(x)).toBe(false);
  });

  it.each(GENUINE)("a real parcel message stays NICE: %s", (text) => {
    expect(checkMessageRules(text).verdict).toBe("NICE");
  });

  it("a NICE that names money never claims there was no request for money", () => {
    expect(checkMessageRules(GENUINE[1]).reasons.join(" ")).not.toMatch(/No request for money/);
  });

  it("the full check with the AI layer path gives the same verdict", async () => {
    expect((await checkMessage(JAY)).verdict).toBe("NAUGHTY");
  });

  it("the Plan Elf shows for it", () => {
    const plan = planAgent(checkMessageRules(JAY));
    expect(plan).toBeDefined();
    expect(plan!.plan.length).toBeGreaterThan(0);
    expect(plan!.intro).toBe("Here is your plan. Do step 1 now.");
  });
});

describe("v3.6.2 the same text on every path", () => {
  beforeEach(() => resetStore());

  it("/api/brain (the web tester) says NAUGHTY", async () => {
    const res = await POST(new Request("http://x/api/brain", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": "10.9.9.2" }, body: JSON.stringify({ text: JAY }) }));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.verdict).toBe("NAUGHTY");
    expect(body.reasons[0]).toMatch(PAY_REASON);
  });

  it("a Linq text says NAUGHTY and /api/turns shows NAUGHTY", async () => {
    const sent: string[] = [];
    const send = async (_c: string, text: string) => (sent.push(text), { ok: true, status: 200 });
    await handleInbound({ eventId: "p1", chatId: "chat_p", sender: "+61400111333", text: JAY, isGroup: false }, send, undefined, async () => {});
    expect(sent.join("\n")).toMatch(/NAUGHTY/);
    const turns = await lastTurns();
    expect(JSON.stringify(turns)).toMatch(/NAUGHTY/);
    expect(JSON.stringify(turns)).not.toMatch(/"NICE"/);
  });
});
