// Shared storage (Upstash Redis, added from the Vercel Marketplace). Used when
// its env vars are set; otherwise, and whenever Redis is slow or down, callers
// fall back to this server's memory. A storage problem must never cost a reply.
import { Redis } from "@upstash/redis";

// The few commands we use, so tests can pass in a fake.
export type Kv = Pick<Redis, "set" | "get" | "lpush" | "ltrim" | "lrange" | "incr" | "pexpire" | "sadd" | "scard" | "expire" | "zincrby" | "zrange" | "incrbyfloat" | "mget" | "scan" | "del">;

const TIMEOUT_MS = 1500;
let client: Kv | null | undefined;
let warned = false;

function kv(): Kv | null {
  if (client !== undefined) return client;
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  client = url && token ? new Redis({ url, token, retry: { retries: 1, backoff: () => 100 } }) : null;
  return client;
}

// Tests only: use a fake, or pass undefined to go back to the env vars.
export function setKvForTests(fake: Kv | null | undefined) {
  client = fake;
  warned = false;
}

export type Tried<T> = { ok: true; value: T } | { ok: false };

// Run one Redis operation with a 1.5 s cap. { ok: false } means "use memory".
export async function tryKv<T>(op: (r: Kv) => Promise<T>): Promise<Tried<T>> {
  const r = kv();
  if (!r) return { ok: false };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const slow = new Promise<never>((_resolve, reject) => (timer = setTimeout(() => reject(new Error("timeout")), TIMEOUT_MS)));
    return { ok: true, value: await Promise.race([op(r), slow]) };
  } catch {
    if (!warned) {
      warned = true;
      console.log(JSON.stringify({ route: "store", warning: "redis unavailable: using memory" }));
    }
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}
