// Per-chat state, webhook dedupe and the public turns mirror.
// Kept in Redis (Upstash) so it survives restarts and is shared between server
// instances. Every function falls back to this server's memory when Redis is
// not configured (local dev, tests) or not answering.
// Nothing here ever holds a raw phone number: senders are hashed ids and turn
// text is already redacted.
import type { CheckContext } from "./brain";
import { tryKv } from "./redis";

export interface Turn {
  at: string;
  direction: "in" | "out";
  text: string; // already redacted for public view
  verdict?: string;
  latency_ms?: number;
}

const MAX_TURNS = 5;
const DEDUPE_TTL_MS = 2 * 60 * 60 * 1000; // Linq retries for up to 1 hour
const KNOWN_TTL_S = 60 * 24 * 60 * 60; // remember a sender for 60 days
const LAST_TTL_S = 24 * 60 * 60; // a follow-up makes sense for a day

interface Mem {
  seen: Map<string, number>;
  chats: Map<string, NonNullable<CheckContext["last"]>>;
  turns: Turn[];
  known: Set<string>;
}
const g = globalThis as unknown as { __ct?: Mem };
const mem: Mem = (g.__ct ??= { seen: new Map(), chats: new Map(), turns: [], known: new Set() });
mem.known ??= new Set(); // survives a hot reload of an older shape

// Returns true the first time an id is seen, false for duplicates.
export async function markSeen(id: string): Promise<boolean> {
  // SET NX answers "OK" only for the first writer, on every instance at once.
  const shared = await tryKv((r) => r.set(`seen:${id}`, 1, { nx: true, ex: DEDUPE_TTL_MS / 1000 }));
  if (shared.ok) return shared.value === "OK";
  const now = Date.now();
  for (const [k, t] of mem.seen) if (now - t > DEDUPE_TTL_MS) mem.seen.delete(k);
  if (mem.seen.has(id)) return false;
  mem.seen.set(id, now);
  return true;
}

// True the first time we hear from a sender (their first reply must have no links).
export async function isFirstContact(sender: string): Promise<boolean> {
  const shared = await tryKv((r) => r.set(`known:${sender}`, 1, { nx: true, ex: KNOWN_TTL_S }));
  if (shared.ok) return shared.value === "OK";
  if (mem.known.has(sender)) return false;
  mem.known.add(sender);
  return true;
}

type Last = NonNullable<CheckContext["last"]>;

export async function getLast(sender: string): Promise<Last | undefined> {
  const shared = await tryKv((r) => r.get<Last>(`last:${sender}`));
  if (shared.ok) return shared.value ?? undefined;
  return mem.chats.get(sender);
}

export async function setLast(sender: string, last: Last) {
  mem.chats.set(sender, last); // memory too, so a Redis blip mid-chat still finds it
  await tryKv((r) => r.set(`last:${sender}`, { verdict: last.verdict, scam_type: last.scam_type, brand: last.brand }, { ex: LAST_TTL_S }));
}

export async function addTurn(turn: Turn) {
  mem.turns.push(turn);
  if (mem.turns.length > MAX_TURNS) mem.turns.splice(0, mem.turns.length - MAX_TURNS);
  // Newest first in Redis, trimmed to the last 5.
  await tryKv(async (r) => {
    await r.lpush("turns", turn);
    await r.ltrim("turns", 0, MAX_TURNS - 1);
  });
}

// Oldest first, like a chat.
export async function lastTurns(): Promise<Turn[]> {
  const shared = await tryKv((r) => r.lrange<Turn>("turns", 0, MAX_TURNS - 1));
  if (shared.ok) return [...shared.value].reverse();
  return [...mem.turns];
}

export function resetStore() {
  mem.seen.clear();
  mem.chats.clear();
  mem.turns.length = 0;
  mem.known.clear();
}
