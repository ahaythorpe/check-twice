import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkMessageRules } from "../src/lib/brain";
import { handleInbound } from "../src/lib/handle";
import { RESULT_TTL_S, getResult, lastTurns, resetStore, saveResult } from "../src/lib/store";

// docs/NEXT_BUILD.md item 9: report pages opened from a link in the chat.
const PARCEL = "AusPost: your parcel is on hold. Pay the $1.99 fee within 24h: auspost-redeliver.help/pay";
const from = (text: string, eventId: string) => ({ eventId, chatId: "c1", sender: "+61400111222", text, isGroup: false, service: "iMessage" as const });
const quiet = async () => undefined;

describe("saved reports", () => {
  beforeEach(() => resetStore());

  it("can be read back by id, and the id cannot be guessed", async () => {
    const id = (await saveResult(PARCEL, checkMessageRules(PARCEL)))!;
    expect(id).toMatch(/^[a-f0-9]{16}$/);
    const back = await getResult(id);
    expect(back?.result.verdict).toBe("NAUGHTY");
    expect(back?.text).toContain("auspost-redeliver.help");
    expect(await getResult("0000000000000000")).toBeUndefined();
    expect(await getResult("../etc/passwd")).toBeUndefined();
  });

  it("holds no phone number, email or sender id", async () => {
    const text = `${PARCEL} Call Sarah Jones on 0412 345 678 or sarah@example.com`;
    const id = (await saveResult(text, checkMessageRules(text)))!;
    const json = JSON.stringify(await getResult(id));
    expect(json).not.toMatch(/0412|345 678|sarah@example\.com|u_[a-f0-9]{24}|61400111222/);
  });

  it("expires after 7 days", async () => {
    const eightDaysAgo = new Date(Date.now() - (RESULT_TTL_S + 86400) * 1000);
    const id = (await saveResult(PARCEL, checkMessageRules(PARCEL), eightDaysAgo))!;
    expect(await getResult(id)).toBeUndefined();
  });
});

describe("the report link in the chat", () => {
  beforeEach(() => {
    resetStore();
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "example.test";
  });
  afterEach(() => {
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
  });

  it("is never sent in the first reply of a chat", async () => {
    const sent: string[] = [];
    await handleInbound(from(PARCEL, "r1"), async (_c, t) => (sent.push(t), { ok: true, status: 202 }), undefined, quiet);
    expect(sent.join("\n")).not.toContain("/r/");
    expect(sent.join("\n")).not.toContain("example.test");
  });

  it("follows Santa's pick from the second check on, and opens the saved report", async () => {
    const sent: string[] = [];
    const send = async (_c: string, t: string) => (sent.push(t), { ok: true, status: 202 });
    await handleInbound(from("START", "r1"), send, undefined, quiet);
    await handleInbound(from(PARCEL, "r2"), send, undefined, quiet);
    const santa = sent.find((t) => t.startsWith("🎅 Santa's pick"))!;
    const id = santa.match(/https:\/\/example\.test\/r\/([a-f0-9]{16})\?theme=au$/)?.[1]; // the link keeps the look for the person's country (v3.5.5)
    expect(id).toBeDefined();
    expect(sent[1]).not.toContain("/r/"); // the verdict bubble itself has no report link
    expect((await getResult(id!))?.result.scam_type).toBe("parcel_fee");
  });

  it("is not sent for NICE, for follow-ups, or when the site address is unknown", async () => {
    const sent: string[] = [];
    const send = async (_c: string, t: string) => (sent.push(t), { ok: true, status: 202 });
    await handleInbound(from("START", "r1"), send, undefined, quiet);
    await handleInbound(from("Running late, see you soon", "r2"), send, undefined, quiet);
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    await handleInbound(from(PARCEL, "r3"), send, undefined, quiet);
    await handleInbound(from("1", "r4"), send, undefined, quiet);
    expect(sent.join("\n")).not.toContain("/r/");
  });

  it("the private link never shows on the public turns mirror", async () => {
    const send = async () => ({ ok: true, status: 202 });
    await handleInbound(from("START", "r1"), send, undefined, quiet);
    await handleInbound(from(PARCEL, "r2"), send, undefined, quiet);
    expect(JSON.stringify(await lastTurns())).not.toContain("/r/");
  });
});
