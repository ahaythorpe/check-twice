import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { hashSender, isStableId } from "../src/lib/hash";
import { handleInbound } from "../src/lib/handle";
import { resetStore } from "../src/lib/store";

// docs/RELIABILITY.md: a broken or missing setting must never leave a texter without a reply.
const PHONE = "+61412345678";
const msg = (text: string, eventId = "evt_r1") => ({ eventId, chatId: "chat_r", sender: PHONE, text, isGroup: false });

describe("rule 8: a missing HASH_SECRET degrades instead of crashing", () => {
  const saved = process.env.HASH_SECRET;
  beforeEach(() => {
    resetStore();
    delete process.env.HASH_SECRET;
  });
  afterEach(() => {
    process.env.HASH_SECRET = saved;
  });

  it("still hashes, with a temporary id that is the same for the same sender", () => {
    const id = hashSender(PHONE);
    expect(id).toMatch(/^tmp_[0-9a-f]{24}$/);
    expect(hashSender("+61 412 345 678")).toBe(id);
    expect(id).not.toContain("412345678");
  });

  it("temporary ids never count as a real person for tracking", () => {
    expect(isStableId(hashSender(PHONE))).toBe(false);
    expect(isStableId(hashSender(PHONE, "a-real-secret"))).toBe(true);
  });

  it("the texter still gets a verdict", async () => {
    const sent: string[] = [];
    const out = await handleInbound(msg("AusPost: your parcel is on hold. Pay the $1.99 fee: auspost-redeliver.help/pay"), async (_chat, text) => {
      sent.push(text);
      return { ok: true, status: 200 };
    });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toContain("NAUGHTY");
    expect(out.who).toMatch(/^tmp_/);
  });
});
