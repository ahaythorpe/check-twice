// Our own count of who has used the site, for /progress. Merry Shipmas keeps
// its own count from the same random browser id but gives us no way to read
// it back, so we count here too. What is kept: a scrambled copy of a random id
// that lives in the visitor's browser. No name. No number. No address.
// Counts are only shown when the shared store answered. A guess is never shown.
import { createHash } from "node:crypto";
import { dayKey } from "./crowd";
import { tryKv } from "./redis";

const DAY_S = 24 * 60 * 60;
const KEEP_DAYS = 40;
const ID_OK = /^[a-z]_[A-Za-z0-9-]{8,64}$/; // the shape the browser makes (b_<uuid>)
const BOT = /bot|crawl|spider|preview|headless|lighthouse|pingdom|uptime|monitor/i;

export const visitorKey = (id: string) => "v_" + createHash("sha256").update(id).digest("hex").slice(0, 24);
const lastDays = (n: number, now: Date) => Array.from({ length: n }, (_v, i) => dayKey(new Date(now.getTime() - i * DAY_S * 1000)));

export type Recorded = "counted" | "bad_id" | "bot" | "no_store";

export async function recordVisit(id: unknown, userAgent = "", now = new Date()): Promise<Recorded> {
  if (typeof id !== "string" || !ID_OK.test(id)) return "bad_id";
  if (BOT.test(userAgent)) return "bot";
  const who = visitorKey(id);
  const day = dayKey(now);
  const done = await tryKv(async (r) => {
    await r.sadd(`visitors:${day}`, who);
    await r.expire(`visitors:${day}`, KEEP_DAYS * DAY_S);
    await r.sadd("visitors:all", who);
    await r.set("visitors:since", day, { nx: true });
    return true;
  });
  return done.ok ? "counted" : "no_store";
}

export interface UseCounts {
  visitorsToday: number;
  daily: { day: string; n: number }[]; // the last 7 days since counting began. oldest first
  visitorsWeek: number; // the sum of each day's visitors over the last 7 days
  visitorsAll: number;
  since: string; // the first day counted (Melbourne)
  texters: number; // people who have texted the Elf (scrambled ids)
  caughtWeek: number; // messages stamped NAUGHTY in iMessage this week
}

// Undefined when the shared store did not answer: the page then shows no numbers.
export async function siteCounts(now = new Date()): Promise<UseCounts | undefined> {
  const days = lastDays(7, now);
  const read = await tryKv(async (r) => {
    const [perDay, all, since, caught] = await Promise.all([
      Promise.all(days.map((d) => r.scard(`visitors:${d}`))),
      r.scard("visitors:all"),
      r.get<string>("visitors:since"),
      r.mget<(number | string | null)[]>(...days.map((d) => `caught:${d}`)),
    ]);
    let texters = 0;
    let cursor = "0";
    let pages = 0;
    do {
      const page = await r.scan(cursor, { match: "known:u_*", count: 500 });
      cursor = String(page[0]);
      texters += page[1].length;
    } while (cursor !== "0" && ++pages < 20);
    return { perDay, all, since, caught, texters };
  });
  if (!read.ok) return undefined;
  const v = read.value;
  const sum = (xs: (number | string | null)[]) => xs.reduce<number>((a, x) => a + (Number(x) || 0), 0);
  const since = v.since ?? dayKey(now);
  const daily = days.map((day, i) => ({ day, n: Number(v.perDay[i]) || 0 })).filter((d) => d.day >= since).reverse();
  return { daily, visitorsToday: v.perDay[0] ?? 0, visitorsWeek: sum(v.perDay), visitorsAll: v.all ?? 0, since: v.since ?? dayKey(now), texters: v.texters, caughtWeek: sum(v.caught ?? []) };
}
