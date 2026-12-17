// Crowd signals (docs/NEXT_BUILD.md item 10): how many people sent the Elf the
// same scam today, the Naughty List wall, the money scams asked for this week,
// and the scam of the day. Counted from real iMessage checks only, never from
// the web box and never typed in by hand.
// Privacy: a person is only ever a hashed id inside a set that expires in two
// days. The wall holds no message text: just the kind of scam, the fake link
// (if any) and the amount asked.
import { BRANDS, LABELS, hasLink, type CheckResult, type ScamType, type Verdict } from "./brain";
import { isStableId } from "./hash";
import { tryKv } from "./redis";

export interface Fingerprint {
  key: string; // what repeats: "d:<fake domain>" or "t:<scam type>:<brand>"
  kind: "link" | "type";
  label: string; // for the wall, e.g. "auspost-redeliver[.]help" or "Australia Post"
}

export interface WallEntry {
  at: string;
  verdict: Verdict;
  scam_type: ScamType;
  what: string; // "fake parcel fee"
  villain?: string;
  label?: string;
  amount?: number;
}

export interface WallData {
  recent: WallEntry[];
  caughtThisWeek: number;
  askedThisWeek: number; // dollars scam messages asked for, each person and scam counted once a day
  scamOfDay?: { what: string; label?: string; people: number };
}

const DAY_S = 24 * 60 * 60;
const WALL_MAX = 30;
const WEEK_MS = 7 * DAY_S * 1000;

// The fake link is the best fingerprint; without one, the kind of scam and who it pretends to be.
export function fingerprint(result: Pick<CheckResult, "verdict" | "scam_type" | "brand" | "flags">): Fingerprint | undefined {
  if (result.verdict === "NICE" || result.scam_type === "none") return undefined;
  const fake = result.flags.find((f) => f.quote && (f.rule === "R1" || f.rule === "R8") && hasLink(f.quote) && !f.quote.includes("@"))?.quote;
  if (fake) {
    const host = fake.toLowerCase().replace(/^www\./, "");
    return { key: `d:${host}`, kind: "link", label: host.replace(/\./g, "[.]") }; // defanged: never a tappable link
  }
  return { key: `t:${result.scam_type}:${result.brand ?? ""}`, kind: "type", label: result.brand ? BRANDS[result.brand].name : "" };
}

// The first dollar amount a NAUGHTY message asks for. Capped so one odd message can't swamp the total.
export function askedAmount(text: string, verdict: Verdict): number | undefined {
  if (verdict !== "NAUGHTY") return undefined;
  const m = text.match(/\$\s?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?/);
  if (!m) return undefined;
  const n = Number(m[1].replace(/,/g, "") + (m[2] ?? ""));
  return n > 0 && n <= 10000 ? Math.round(n * 100) / 100 : undefined;
}

// "2026-12-13" in Melbourne, where the day rolls over for our users.
export const dayKey = (d = new Date()) => d.toLocaleDateString("en-CA", { timeZone: "Australia/Melbourne" });
const lastDays = (n: number, now: Date) => Array.from({ length: n }, (_v, i) => dayKey(new Date(now.getTime() - i * DAY_S * 1000)));

interface Mem {
  people: Map<string, Set<string>>;
  top: Map<string, Map<string, number>>;
  caught: Map<string, number>;
  asked: Map<string, number>;
  wall: WallEntry[];
  meta: Map<string, { what: string; label?: string }>;
}
const g = globalThis as unknown as { __ctCrowd?: Mem };
const mem: Mem = (g.__ctCrowd ??= { people: new Map(), top: new Map(), caught: new Map(), asked: new Map(), wall: [], meta: new Map() });

export function resetCrowd() {
  mem.people.clear();
  mem.top.clear();
  mem.caught.clear();
  mem.asked.clear();
  mem.wall.length = 0;
  mem.meta.clear();
}

// Record one flagged check. Returns how many different people sent this same
// scam today (including this one). Never throws; a storage problem returns 1.
export async function recordCheck(who: string, text: string, result: CheckResult, now = new Date()): Promise<{ people: number; fp?: Fingerprint }> {
  const fp = fingerprint(result);
  if (!fp || !isStableId(who)) return { people: 1, fp }; // only real, stable ids count as people
  const day = dayKey(now);
  const amount = askedAmount(text, result.verdict);
  const what = LABELS[result.scam_type];
  const entry: WallEntry = { at: now.toISOString(), verdict: result.verdict, scam_type: result.scam_type, what, ...(result.villain ? { villain: result.villain.name } : {}), ...(fp.label ? { label: fp.label } : {}), ...(amount ? { amount } : {}) };

  const shared = await tryKv(async (r) => {
    const fresh = await r.sadd(`fp:${day}:${fp.key}`, who); // 1 the first time this person sends this scam today
    await r.expire(`fp:${day}:${fp.key}`, 2 * DAY_S);
    if (fresh) {
      await r.zincrby(`top:${day}`, 1, fp.key);
      await r.expire(`top:${day}`, 2 * DAY_S);
      await r.set(`fpmeta:${fp.key}`, { what, label: fp.label }, { ex: 2 * DAY_S });
    }
    // A catch is counted once per person and scam a day. with its own mark: a NOT SURE of the same
    // kind earlier in the day used to use up the slot so the NAUGHTY was never counted (17 Dec).
    if (result.verdict === "NAUGHTY" && (await r.sadd(`hit:${day}:${fp.key}`, who))) {
        await r.expire(`hit:${day}:${fp.key}`, 2 * DAY_S);
        await r.incr(`caught:${day}`);
        await r.expire(`caught:${day}`, 14 * DAY_S);
        if (amount) {
          await r.incrbyfloat(`asked:${day}`, amount);
          await r.expire(`asked:${day}`, 14 * DAY_S);
        }
        await r.lpush("wall", entry);
        await r.ltrim("wall", 0, WALL_MAX - 1);
    }
    return r.scard(`fp:${day}:${fp.key}`);
  });
  if (shared.ok) return { people: Math.max(1, Number(shared.value) || 1), fp };

  const set = mem.people.get(`${day}:${fp.key}`) ?? new Set<string>();
  const fresh = !set.has(who);
  set.add(who);
  mem.people.set(`${day}:${fp.key}`, set);
  if (fresh) {
    const top = mem.top.get(day) ?? new Map<string, number>();
    top.set(fp.key, (top.get(fp.key) ?? 0) + 1);
    mem.top.set(day, top);
    mem.meta.set(fp.key, { what, label: fp.label });
  }
  const hits = mem.people.get(`hit:${day}:${fp.key}`) ?? new Set<string>();
  if (result.verdict === "NAUGHTY" && !hits.has(who)) {
    mem.people.set(`hit:${day}:${fp.key}`, hits.add(who));
    mem.caught.set(day, (mem.caught.get(day) ?? 0) + 1);
    if (amount) mem.asked.set(day, (mem.asked.get(day) ?? 0) + amount);
    mem.wall.unshift(entry);
    mem.wall.length = Math.min(mem.wall.length, WALL_MAX);
  }
  return { people: set.size, fp };
}

// The line added to a reply when other people sent the same scam today.
export function crowdLine(people: number, fp?: Fingerprint): string | undefined {
  if (!fp || people < 2) return undefined;
  return `👥 ${people} people sent me this same ${fp.kind === "link" ? "fake link" : "kind of scam"} today.`;
}

// Everything the wall page shows. Never throws: on any problem it is simply empty.
export async function wallData(now = new Date()): Promise<WallData> {
  const days = lastDays(7, now);
  const today = days[0];
  const fresh = (e: WallEntry) => now.getTime() - Date.parse(e.at) < WEEK_MS;
  const shared = await tryKv(async (r) => {
    const [wall, caught, asked, top] = await Promise.all([
      r.lrange<WallEntry>("wall", 0, WALL_MAX - 1),
      r.mget<(number | string | null)[]>(...days.map((d) => `caught:${d}`)),
      r.mget<(number | string | null)[]>(...days.map((d) => `asked:${d}`)),
      r.zrange<(string | number)[]>(`top:${today}`, 0, 0, { rev: true, withScores: true }),
    ]);
    const key = top?.[0] as string | undefined;
    const meta = key ? await r.get<{ what: string; label?: string }>(`fpmeta:${key}`) : null;
    return { wall, caught, asked, key, people: Number(top?.[1] ?? 0), meta };
  });
  const sum = (xs: (number | string | null)[]) => xs.reduce<number>((a, x) => a + (Number(x) || 0), 0);
  if (shared.ok) {
    const v = shared.value;
    return {
      recent: (v.wall ?? []).filter(fresh),
      caughtThisWeek: sum(v.caught ?? []),
      askedThisWeek: Math.round(sum(v.asked ?? []) * 100) / 100,
      ...(v.key && v.meta && v.people >= 2 ? { scamOfDay: { what: v.meta.what, label: v.meta.label || undefined, people: v.people } } : {}),
    };
  }
  const top = [...(mem.top.get(today) ?? new Map<string, number>())].sort((a, b) => b[1] - a[1])[0];
  const meta = top ? mem.meta.get(top[0]) : undefined;
  return {
    recent: mem.wall.filter(fresh),
    caughtThisWeek: days.reduce((a, d) => a + (mem.caught.get(d) ?? 0), 0),
    askedThisWeek: Math.round(days.reduce((a, d) => a + (mem.asked.get(d) ?? 0), 0) * 100) / 100,
    ...(top && meta && top[1] >= 2 ? { scamOfDay: { what: meta.what, label: meta.label || undefined, people: top[1] } } : {}),
  };
}

export async function safeWall(read: () => Promise<WallData> = wallData): Promise<WallData> {
  try {
    return await read();
  } catch {
    console.log(JSON.stringify({ route: "wall", error: "read_failed" }));
    return { recent: [], caughtThisWeek: 0, askedThisWeek: 0 };
  }
}
