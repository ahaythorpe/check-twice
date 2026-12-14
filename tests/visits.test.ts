import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { setKvForTests, type Kv } from "../src/lib/redis";
import { recordVisit, siteCounts, visitorKey } from "../src/lib/visits";

// Bella, 14 Dec: "want to see the tracking counts" on the Progress page.
function fakeKv() {
  const sets = new Map<string, Set<string>>();
  const vals = new Map<string, unknown>();
  const kv = {
    sadd: async (k: string, v: string) => (sets.set(k, (sets.get(k) ?? new Set()).add(v)), 1),
    scard: async (k: string) => sets.get(k)?.size ?? 0,
    expire: async () => 1,
    set: async (k: string, v: unknown, o?: { nx?: boolean }) => (o?.nx && vals.has(k) ? null : (vals.set(k, v), "OK")),
    get: async (k: string) => vals.get(k) ?? null,
    mget: async (...ks: string[]) => ks.map((k) => vals.get(k) ?? null),
    scan: async () => ["0", [...vals.keys()].filter((k) => k.startsWith("known:u_"))],
  };
  return { kv: kv as unknown as Kv, sets, vals };
}
afterEach(() => setKvForTests(undefined));
const NOW = new Date("2026-12-14T03:00:00Z");

describe("visit counts for /progress", () => {
  it("counts a browser once a day and once in the total, and keeps only a scrambled id", async () => {
    const f = fakeKv();
    setKvForTests(f.kv);
    expect(await recordVisit("b_11111111-2222-4333-8444-555555555555", "Mozilla/5.0", NOW)).toBe("counted");
    expect(await recordVisit("b_11111111-2222-4333-8444-555555555555", "Mozilla/5.0", NOW)).toBe("counted");
    expect(await recordVisit("b_aaaaaaaa-2222-4333-8444-555555555555", "Mozilla/5.0", NOW)).toBe("counted");
    const c = (await siteCounts(NOW))!;
    expect([c.visitorsToday, c.visitorsWeek, c.visitorsAll]).toEqual([2, 2, 2]);
    expect(c.since).toBe("2026-12-14");
    expect(JSON.stringify([...f.sets.values()].map((s) => [...s]))).not.toContain("11111111");
    expect(visitorKey("b_11111111-2222-4333-8444-555555555555")).toMatch(/^v_[0-9a-f]{24}$/);
  });
  it("texters and NAUGHTY stamps come from the real records", async () => {
    const f = fakeKv();
    f.vals.set("known:u_aaaaaaaaaaaaaaaaaaaaaaaa", 1);
    f.vals.set("known:u_bbbbbbbbbbbbbbbbbbbbbbbb", 1);
    f.vals.set("caught:2026-12-14", 3);
    f.vals.set("caught:2026-12-13", "2");
    setKvForTests(f.kv);
    const c = (await siteCounts(NOW))!;
    expect(c.texters).toBe(2);
    expect(c.caughtWeek).toBe(5);
  });
  it("bots, made-up ids and anything that is not an id are not counted", async () => {
    setKvForTests(fakeKv().kv);
    expect(await recordVisit("b_11111111-2222-4333-8444-555555555555", "Googlebot/2.1", NOW)).toBe("bot");
    expect(await recordVisit("<script>", "Mozilla/5.0", NOW)).toBe("bad_id");
    expect(await recordVisit(undefined, "Mozilla/5.0", NOW)).toBe("bad_id");
    expect((await siteCounts(NOW))!.visitorsAll).toBe(0);
  });
  it("with no shared store there are no numbers at all, never a guess", async () => {
    setKvForTests(null);
    expect(await recordVisit("b_11111111-2222-4333-8444-555555555555", "Mozilla/5.0", NOW)).toBe("no_store");
    expect(await siteCounts(NOW)).toBeUndefined();
    expect(readFileSync("src/app/progress/page.tsx", "utf8")).toContain("No number is shown rather than a guess.");
  });
});
