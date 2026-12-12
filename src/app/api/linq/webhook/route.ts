// Linq inbound-message webhook. Verify, dedupe, answer 200 fast, reply after.
import { after } from "next/server";
import { parseInbound, verifyWebhook } from "@/lib/linq";
import { markSeen } from "@/lib/store";
import { handleInbound } from "@/lib/handle";

export async function POST(request: Request) {
  const raw = await request.text();
  const check = verifyWebhook(raw, request.headers);
  if (!check.ok) {
    console.log(JSON.stringify({ route: "linq", rejected: check.reason }));
    // no_secret is our misconfiguration: 500 so Linq retries once it's fixed.
    return Response.json({ error: check.reason }, { status: check.reason === "no_secret" ? 500 : 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return Response.json({ error: "bad_json" }, { status: 400 });
  }

  const msg = parseInbound(payload);
  const eventId = (payload as { event_id?: string })?.event_id ?? request.headers.get("webhook-id")!;
  if (!(await markSeen(eventId))) return Response.json({ received: true, duplicate: true });
  if (!msg) return Response.json({ received: true, ignored: true });
  if (msg.isGroup) return Response.json({ received: true, ignored: "group" }); // family mode comes later

  after(() => handleInbound(msg).catch(() => console.log(JSON.stringify({ route: "linq", error: "handler_failed" }))));
  return Response.json({ received: true });
}
