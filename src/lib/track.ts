// Merry Shipmas tracking: tell the hackathon that one more real person texted us.
// Only the hashed id is sent (u_<24 hex>), never a phone number or any message
// text. It runs after the reply has gone, has a 3 s cap, never throws, and each
// person is sent at most once a day. With no MS_INGEST_KEY it does nothing.
import { isStableId } from "./hash";
import { rateLimit } from "./ratelimit";

// The project's public id on Merry Shipmas. The same value is on the /u.js tag in the layout.
export const MS_PROJECT_ID = "check-twice-santa-s-scam-desk-d3cff3";
export const MS_USERS_URL = "https://app.merryshipmas.com/api/v1/public/users";
export const TRACK_TIMEOUT_MS = 3000;
const DAY = 24 * 60 * 60 * 1000;

export type Tracked = "sent" | "no_key" | "not_a_person" | "already_today" | "failed";

export async function trackLinqUser(who: string, key = process.env.MS_INGEST_KEY, post: typeof fetch = fetch): Promise<Tracked> {
  try {
    if (!key) return "no_key";
    // Temporary ids (no HASH_SECRET) and test ids are not people.
    if (!isStableId(who)) return "not_a_person";
    const first = await rateLimit(`tracked:${who}`, 1, DAY);
    if (!first.ok) return "already_today";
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
