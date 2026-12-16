import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setKvForTests, type Kv } from "../src/lib/redis";
import { feedbackSummary, parseFeedback, saveFeedback } from "../src/lib/feedback-form";
import { GET, POST } from "../src/app/api/feedback/route";
import { resetRateLimits } from "../src/lib/ratelimit";

// Bella. 16 Dec: "I like this. let's integrate a feedback form on my web" (a score. a note. a preview).
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

function fakeKv() {
  const lists = new Map<string, string[]>();
  const nums = new Map<string, number>();
  const kv = {
    lpush: async (k: string, v: string) => (lists.set(k, [v, ...(lists.get(k) ?? [])]), 1),
    ltrim: async () => "OK",
    incr: async (k: string) => (nums.set(k, (nums.get(k) ?? 0) + 1), nums.get(k)!),
    incrbyfloat: async (k: string, n: number) => (nums.set(k, (nums.get(k) ?? 0) + n), nums.get(k)!),
    mget: async (...ks: string[]) => ks.map((k) => nums.get(k) ?? null),
    pexpire: async () => 1,
  };
  return { kv: kv as unknown as Kv, lists, nums };
}
const post = (body: unknown, ip = "1.1.1.1") => POST(new Request("http://x/api/feedback", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) }));
afterEach(() => {
  setKvForTests(undefined);
  resetRateLimits();
});

describe("v3.8.0 Tell the Elf: the feedback form", () => {
  it("needs a score from 1 to 5 and a note", () => {
    expect(parseFeedback({ score: 0, note: "hi" }).ok).toBe(false);
    expect(parseFeedback({ score: 6, note: "hi" }).ok).toBe(false);
    expect(parseFeedback({ score: 4, note: "   " }).ok).toBe(false);
    expect(parseFeedback({ score: 4, note: "x".repeat(601) }).ok).toBe(false);
    expect(parseFeedback({ score: 4, note: "How to use is not clear" }).ok).toBe(true);
  });

  it("hides phone numbers and emails before a note is kept", () => {
    const p = parseFeedback({ score: 3, note: "Call me on 0412 345 678 or a@b.com", name: "Sam" });
    expect(p.ok && p.note.note).toBe("Call me on [phone] or [email]");
    expect(p.ok && p.note.name).toBe("Sam");
  });

  it("keeps the note and gives back only a count and an average", async () => {
    const f = fakeKv();
    setKvForTests(f.kv);
    expect((await post({ score: 4, note: "Great. add Spanish" })).status).toBe(200);
    expect((await post({ score: 1, note: "Not clear" })).status).toBe(200);
    expect(f.lists.get("feedback:web")?.length).toBe(2);
    expect(await feedbackSummary()).toEqual({ count: 2, average: 2.5 });
    const shown = JSON.stringify(await (await GET()).json());
    expect(shown).not.toMatch(/Spanish|Not clear/);
  });

  it("says so when the notebook is shut. so a note is never lost without a word", async () => {
    setKvForTests(null);
    expect(await saveFeedback({ at: "", score: 5, note: "hi" })).toBe(false);
    expect((await post({ score: 5, note: "hi" })).status).toBe(503);
    expect(await (await GET()).json()).toEqual({ unavailable: true });
  });

  it("stops at five notes an hour from one address and never errors on bad input", async () => {
    setKvForTests(fakeKv().kv);
    for (let i = 0; i < 5; i++) expect((await post({ score: 5, note: "n" }, "9.9.9.9")).status).toBe(200);
    expect((await post({ score: 5, note: "n" }, "9.9.9.9")).status).toBe(429);
    const bad = await POST(new Request("http://x/api/feedback", { method: "POST", headers: { "x-forwarded-for": "8.8.8.8" }, body: "not json" }));
    expect(bad.status).toBe(400);
  });

  it("is on the home page with a preview step. no emoji and no commas in its words", () => {
    expect(read("src/app/page.tsx")).toMatch(/<FeedbackForm \/>/);
    const form = read("src/components/FeedbackForm.tsx");
    expect(form).toMatch(/Preview my feedback/);
    expect(form).toMatch(/What should we improve or add\?/);
    const words = [...form.matchAll(/>\s*([A-Z][^<>{}]+)\s*</g)].map((m) => m[1]);
    for (const w of words) expect(w).not.toMatch(/,|—|\p{Extended_Pictographic}/u);
    expect(read("src/app/api/feedback/route.ts")).not.toMatch(/console\.log\([^)]*note\.note[^.]/);
  });
});

// Bella on 16 Dec: make it clear that feedback from the form goes to Feedback. with a link at the bottom.
describe("v3.15.2 where a note goes", () => {
  it("says so. links there and no longer promises a note is never shown", () => {
    const form = readFileSync("src/components/FeedbackForm.tsx", "utf8");
    expect(form).toContain('href="/learned#notes"');
    expect(form).toMatch(/show on this page under Feedback form logs as soon as you send it/);
    expect(form).not.toMatch(/never shown on the site/);
    expect(readFileSync("src/app/page.tsx", "utf8")).toMatch(/href="\/learned#notes" data-learned-link/);
    expect(readFileSync("src/app/learned/page.tsx", "utf8")).toContain('id="notes"');
  });
});
