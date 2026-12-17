// Bella. 17 Dec: texted scams did not show in the Naughty count.
// One cause in the code: NOT SURE then UNKNOWN stamps NAUGHTY and was never counted.
import { beforeEach, describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";
import { recordCheck, resetCrowd, wallData } from "@/lib/crowd";
import { handleInbound } from "@/lib/handle";
import { resetStore } from "@/lib/store";

const MAYBE = "You have a new message from myGov you need to pay money you owe the government";
let n = 0;
const text = (words: string) => handleInbound({ eventId: `e${++n}`, chatId: "c1", sender: "+61400000000", text: words, isGroup: false }, async () => ({ ok: true, status: 200 }), async (t, ctx) => checkMessageRules(t, ctx), async () => undefined);

describe("a catch made by answering UNKNOWN is counted", () => {
  beforeEach(() => {
    resetCrowd();
    resetStore();
    process.env.HASH_SECRET = "test-secret";
  });
  it("counts once when NOT SURE becomes NAUGHTY", async () => {
    expect(checkMessageRules(MAYBE).verdict).toBe("NOT_SURE");
    await text(MAYBE);
    expect((await wallData()).caughtThisWeek).toBe(0);
    await text("UNKNOWN");
    expect((await wallData()).caughtThisWeek).toBe(1);
    await text("UNKNOWN");
    expect((await wallData()).caughtThisWeek).toBe(1);
  });
  it("does not count KNOWN", async () => {
    await text(MAYBE);
    await text("KNOWN");
    expect((await wallData()).caughtThisWeek).toBe(0);
  });
});

describe("a NOT SURE does not use up the slot", () => {
  beforeEach(() => resetCrowd());
  it("counts a later NAUGHTY of the same kind from the same person", async () => {
    const who = `u_${"1".repeat(24)}`;
    const sure = checkMessageRules("Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?");
    await recordCheck(who, "x", { ...sure, verdict: "NOT_SURE" });
    expect((await wallData()).caughtThisWeek).toBe(0);
    await recordCheck(who, "x", sure);
    expect((await wallData()).caughtThisWeek).toBe(1);
    await recordCheck(who, "x", sure);
    expect((await wallData()).caughtThisWeek).toBe(1);
  });
});
