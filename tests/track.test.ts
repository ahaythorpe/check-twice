import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { catchUpUsers, MS_PROJECT_ID, MS_USERS_URL, trackLinqUser } from "@/lib/track";
import { setKvForTests, type Kv } from "@/lib/redis";
import { resetRateLimits } from "@/lib/ratelimit";

const PERSON = "u_0123456789abcdef01234567";
const ok = () => vi.fn(async () => new Response("{}", { status: 200 })) as unknown as typeof fetch;

// Merry Shipmas tracking: real people only, hashed ids only, and it can never cost a reply.
describe("Merry Shipmas tracking", () => {
  beforeEach(() => resetRateLimits());

  it("does nothing without a key", async () => {
    const post = ok();
    expect(await trackLinqUser(PERSON, undefined, post)).toBe("no_key");
    expect(post).not.toHaveBeenCalled();
  });

  it("never sends a temporary or test id", async () => {
    const post = ok();
    expect(await trackLinqUser("tmp_0123456789abcdef01234567", "k", post)).toBe("not_a_person");
    expect(await trackLinqUser("web", "k", post)).toBe("not_a_person");
    expect(post).not.toHaveBeenCalled();
  });

  it("sends the hashed id, the project and the channel, with the key in the header", async () => {
    const post = ok();
    expect(await trackLinqUser(PERSON, "secret-key", post)).toBe("sent");
    const [url, init] = (post as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe(MS_USERS_URL);
    expect(init.headers["X-MS-Ingest-Key"]).toBe("secret-key");
    expect(JSON.parse(init.body)).toEqual({ project_id: MS_PROJECT_ID, hashed_person_id: PERSON, channel: "linq" });
  });

  it("counts each person once a day", async () => {
    const post = ok();
    expect(await trackLinqUser(PERSON, "k", post)).toBe("sent");
    expect(await trackLinqUser(PERSON, "k", post)).toBe("already_today");
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("never throws when Merry Shipmas is down or says no", async () => {
    const down = vi.fn(async () => { throw new Error("network"); }) as unknown as typeof fetch;
    expect(await trackLinqUser(PERSON, "k", down)).toBe("failed");
    resetRateLimits();
    const no = vi.fn(async () => new Response("{}", { status: 401 })) as unknown as typeof fetch;
    expect(await trackLinqUser(PERSON, "k", no)).toBe("failed");
  });

  it("the visitor script is on every page with this project's id", () => {
    const layout = readFileSync("src/app/layout.tsx", "utf8");
    expect(layout).toContain("https://app.merryshipmas.com/u.js");
    expect(layout).toContain("data-project={MS_PROJECT_ID}");
  });
});

// People who texted before the key existed are reported once it does.
describe("Merry Shipmas catch-up", () => {
  const OTHER = "u_abcdef0123456789abcdef01";
  function fake() {
    const data = new Map<string, unknown>([[`known:${PERSON}`, 1], [`known:${OTHER}`, 1], ["known:tmp_0123456789abcdef01234567", 1]]);
    return {
      data,
      set: async (k: string, v: unknown, o?: { nx?: boolean }) => (o?.nx && data.has(k) ? null : (data.set(k, v), "OK")),
      del: async (k: string) => Number(data.delete(k)),
      scan: async (_c: string, o: { match: string }) => ["0", [...data.keys()].filter((k) => k.startsWith(o.match.slice(0, -1)))],
    } as unknown as Kv & { data: Map<string, unknown> };
  }
  afterEach(() => setKvForTests(undefined));

  it("waits for a key", async () => {
    const kv = fake();
    setKvForTests(kv);
    expect(await catchUpUsers(undefined, ok())).toBe(0);
    expect(kv.data.has("ms:caughtup")).toBe(false);
  });

  it("reports each real person once", async () => {
    setKvForTests(fake());
    const post = ok();
    expect(await catchUpUsers("k", post)).toBe(2);
    expect(await catchUpUsers("k", post)).toBe(0);
    expect(post).toHaveBeenCalledTimes(2);
  });

  it("tries again after a failure", async () => {
    setKvForTests(fake());
    const down = vi.fn(async () => new Response("", { status: 500 })) as unknown as typeof fetch;
    expect(await catchUpUsers("k", down)).toBe(0);
    expect(await catchUpUsers("k", ok())).toBe(2);
  });
});
