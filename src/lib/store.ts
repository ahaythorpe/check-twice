// Per-chat state, webhook dedupe and the public turns mirror.
// In-memory for now: this resets on every cold start and is not shared between
// server instances. Swap for Redis (Upstash) before relying on it in production.
import type { CheckContext } from "./brain";

export interface Turn {
  at: string;
  direction: "in" | "out";
  text: string; // already redacted for public view
  verdict?: string;
  latency_ms?: number;
}

const MAX_TURNS = 5;
const DEDUPE_TTL_MS = 2 * 60 * 60 * 1000; // Linq retries for up to 1 hour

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
  const now = Date.now();
  for (const [k, t] of mem.seen) if (now - t > DEDUPE_TTL_MS) mem.seen.delete(k);
  if (mem.seen.has(id)) return false;
  mem.seen.set(id, now);
  return true;
}

// True the first time we hear from a sender (their first reply must have no links).
export async function isFirstContact(sender: string): Promise<boolean> {
  if (mem.known.has(sender)) return false;
  mem.known.add(sender);
  return true;
}

export async function getLast(sender: string) {
  return mem.chats.get(sender);
}

export async function setLast(sender: string, last: NonNullable<CheckContext["last"]>) {
  mem.chats.set(sender, last);
}

export async function addTurn(turn: Turn) {
  mem.turns.push(turn);
  if (mem.turns.length > MAX_TURNS) mem.turns.splice(0, mem.turns.length - MAX_TURNS);
}

export async function lastTurns(): Promise<Turn[]> {
  return [...mem.turns];
}

export function resetStore() {
  mem.seen.clear();
  mem.chats.clear();
  mem.turns.length = 0;
  mem.known.clear();
}
