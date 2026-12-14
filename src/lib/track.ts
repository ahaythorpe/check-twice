// Merry Shipmas tracking: tell the hackathon that one more real person texted us.
// Only the hashed id is sent (u_<24 hex>), never a phone number or any message
// text. It runs after the reply has gone, has a 3 s cap, never throws, and each
// person is sent at most once a day. With no MS_INGEST_KEY it does nothing.
import { isStableId } from "./hash";
import { rateLimit } from "./ratelimit";
import { tryKv } from "./redis";

// The project's public id on Merry Shipmas. The same value is on the /u.js tag in the layout.
export const MS_PROJECT_ID = "check-twice-santa-s-scam-desk-d3cff3";
export const MS_USERS_URL = "https://app.merryshipmas.com/api/v1/public/users";
export const TRACK_TIMEOUT_MS = 3000;
const DAY = 24 * 60 * 60 * 1000;

export type Tracked = "sent" | "no_key" | "not_a_person" | "already_today" | "failed";

async function report(who: string, key: string, post: typeof fetch): Promise<"sent" | "failed"> {
  try {
    const res = await post(MS_USERS_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "X-MS-Ingest-Key": key },
      body: JSON.stringify({ project_id: MS_PROJECT_ID, hashed_person_id: who, channel: "linq" }),
      signal: AbortSignal.timeout(TRACK_TIMEOUT_MS),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

export async function trackLinqUser(who: string, key = process.env.MS_INGEST_KEY, post: typeof fetch = fetch): Promise<Tracked> {
  try {
    if (!key) return "no_key";
    // Temporary ids (no HASH_SECRET) and test ids are not people.
    if (!isStableId(who)) return "not_a_person";
    const first = await rateLimit(`tracked:${who}`, 1, DAY);
    if (!first.ok) return "already_today";
    return await report(who, key, post);
  } catch {
    return "failed";
  }
}

const CAUGHT_UP = "ms:caughtup";

// People who texted while there was no key are still remembered (known:<hashed id>,
// kept 60 days). Once a key exists, report each of them, one time. A failure drops
// the "done" mark so the next text tries again. Never throws.
export async function catchUpUsers(key = process.env.MS_INGEST_KEY, post: typeof fetch = fetch): Promise<number> {
  if (!key) return 0;
  const claim = await tryKv((r) => r.set(CAUGHT_UP, 1, { nx: true, ex: (60 * DAY) / 1000 }));
  if (!claim.ok || claim.value !== "OK") return 0; // already done, or no shared store
  const people: string[] = [];
  let cursor = "0";
  let complete = true;
  do {
    const page = await tryKv((r) => r.scan(cursor, { match: "known:u_*", count: 500 }));
    if (!page.ok) {
      complete = false;
      break;
    }
    cursor = String(page.value[0]);
    people.push(...page.value[1].map((k) => k.slice("known:".length)));
  } while (cursor !== "0");
  let sent = 0;
  for (let i = 0; i < people.length; i += 10) {
    const results = await Promise.all(people.slice(i, i + 10).filter(isStableId).map((who) => report(who, key, post)));
    sent += results.filter((r) => r === "sent").length;
    if (results.includes("failed")) complete = false;
  }
  if (!complete) await tryKv((r) => r.del(CAUGHT_UP));
  return sent;
}
