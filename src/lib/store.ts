// Per-chat state, webhook dedupe and the public turns mirror.
// Kept in Redis (Upstash) so it survives restarts and is shared between server
// instances. Every function falls back to this server's memory when Redis is
// not configured (local dev, tests) or not answering.
// Nothing here ever holds a raw phone number: senders are hashed ids and turn
// text is already redacted.
import { MESSAGE_MAX } from "./limits";
import type { CheckContext, CheckResult } from "./brain";
import { redactForPublic } from "./redact";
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
  results: Map<string, StoredResult>;
}

// A finished check, kept for 7 days so its report page can be opened from the
// chat. It holds no phone number and no sender id: only the message with
// personal details removed, and what the Elf found.
export interface StoredResult {
  id: string;
  at: string; // ISO time of the check
  text: string; // the message, redacted
  result: CheckResult;
}
export const RESULT_TTL_S = 7 * 24 * 60 * 60;
const g = globalThis as unknown as { __ct?: Mem };
const mem: Mem = (g.__ct ??= { seen: new Map(), chats: new Map(), turns: [], known: new Set(), results: new Map() });
mem.known ??= new Set(); // survives a hot reload of an older shape
mem.results ??= new Map();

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
  await tryKv((r) => r.set(`last:${sender}`, { verdict: last.verdict, scam_type: last.scam_type, brand: last.brand, signs: last.signs, country: last.country, unread: last.unread }, { ex: LAST_TTL_S }));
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

// Save a check for its report page. Returns the id for /r/[id], or undefined if
// it could not be saved (then no link is sent). The id is random and long
// enough that it cannot be guessed.
export async function saveResult(text: string, result: CheckResult, now = new Date()): Promise<string | undefined> {
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  const clean = (s: string) => redactForPublic(s);
  const stored: StoredResult = {
    id,
    at: now.toISOString(),
    text: clean(text).slice(0, MESSAGE_MAX),
    result: { ...result, reasons: result.reasons.map(clean) as CheckResult["reasons"], flags: result.flags.map((f) => ({ ...f, reason: clean(f.reason), ...(f.quote ? { quote: clean(f.quote) } : {}) })), ...(result.score ? { score: { ...result.score, signals: result.score.signals.map((s) => ({ ...s, label: clean(s.label) })) } } : {}) },
  };
  const shared = await tryKv((r) => r.set(`r:${id}`, stored, { ex: RESULT_TTL_S }));
  if (shared.ok) return id;
  if (process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL) return undefined; // Redis is set up but down: a link would not open on another instance
  mem.results.set(id, stored);
  return id;
}

export async function getResult(id: string): Promise<StoredResult | undefined> {
  if (!/^[a-f0-9]{16}$/.test(id)) return undefined;
  const shared = await tryKv((r) => r.get<StoredResult>(`r:${id}`));
  const found = shared.ok ? (shared.value ?? undefined) : mem.results.get(id);
  if (!found || Date.now() - Date.parse(found.at) > RESULT_TTL_S * 1000) return undefined;
  return found;
}

export function resetStore() {
  mem.results.clear();
  mem.seen.clear();
  mem.chats.clear();
  mem.turns.length = 0;
  mem.known.clear();
}

// Where the person said they are ("US", "UK" or "AU"), and whether we have
// already asked. Two letters against the hashed id; nothing else is kept.
export interface Prefs {
  country?: "AU" | "US" | "UK" | "OTHER";
  asked?: boolean;
}
const prefsMem = new Map<string, Prefs>();
const PREFS_TTL_S = 30 * 24 * 60 * 60;
export async function getPrefs(sender: string): Promise<Prefs> {
  const shared = await tryKv((r) => r.get<Prefs>(`prefs:${sender}`));
  return (shared.ok ? shared.value : undefined) ?? prefsMem.get(sender) ?? {};
}
export async function setPrefs(sender: string, prefs: Prefs) {
  prefsMem.set(sender, prefs);
  await tryKv((r) => r.set(`prefs:${sender}`, prefs, { ex: PREFS_TTL_S }));
}
