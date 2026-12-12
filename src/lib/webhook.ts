// The whole webhook decision, separate from Next.js so it can be tested.
// The only way a reply leaves is handleInbound -> sendText -> Linq API.
import { parseInbound, verifyWebhook } from "./linq";
import { markSeen } from "./store";
import { handleInbound, type Sender } from "./handle";

export async function processWebhook(
  raw: string,
  headers: { get(name: string): string | null },
  schedule: (task: () => Promise<unknown>) => void,
  send?: Sender,
): Promise<{ status: number; body: Record<string, unknown> }> {
  const check = verifyWebhook(raw, headers);
  if (!check.ok) {
    // One quiet log line (no body, no headers) and a 401, whatever the reason.
    // A missing LINQ_WEBHOOK_SECRET is our own misconfiguration, but it must never
    // surface as a 5xx: we cannot verify the request, so we refuse it.
    console.log(JSON.stringify({ route: "linq", rejected: check.reason }));
    return { status: 401, body: { error: "unauthorized" } };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return { status: 400, body: { error: "bad_json" } };
  }

  const eventId = (payload as { event_id?: string })?.event_id ?? headers.get("webhook-id")!;
  if (!(await markSeen(eventId))) return { status: 200, body: { received: true, duplicate: true } };
  const msg = parseInbound(payload);
  if (!msg) return { status: 200, body: { received: true, ignored: true } };
  if (msg.isGroup) return { status: 200, body: { received: true, ignored: "group" } }; // family mode comes later

  schedule(() => handleInbound(msg, send).catch(() => console.log(JSON.stringify({ route: "linq", error: "handler_failed" }))));
  return { status: 200, body: { received: true } };
}
