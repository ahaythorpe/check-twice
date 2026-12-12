// Web test of the reply logic for judges: POST {text} -> brain result.
import { checkMessage } from "@/lib/brain";
import { redact } from "@/lib/redact";
import { BRAIN_IP_LIMIT, HOUR, rateLimit } from "@/lib/ratelimit";

const MAX_LEN = 2000;

// First address in x-forwarded-for is the visitor on Vercel. Kept in memory only, never logged.
function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

export async function POST(request: Request) {
  const limit = await rateLimit(`ip:${clientIp(request)}`, BRAIN_IP_LIMIT, HOUR);
  if (!limit.ok) {
    return Response.json(
      { error: "Slow down a little: that's 30 checks this hour. Try again soon, or text us instead." },
      { status: 429, headers: { "retry-after": String(limit.retryAfterS) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON like {\"text\": \"...\"}" }, { status: 400 });
  }
  const text = (body as { text?: unknown })?.text;
  if (typeof text !== "string" || !text.trim()) {
    return Response.json({ error: "\"text\" must be a non-empty string" }, { status: 400 });
  }
  if (text.length > MAX_LEN) {
    return Response.json({ error: `"text" must be ${MAX_LEN} characters or fewer` }, { status: 413 });
  }

  const started = Date.now();
  const result = await checkMessage(text);
  // Log only redacted text, never raw phone numbers or emails.
  console.log(JSON.stringify({ route: "brain", verdict: result.verdict, ms: Date.now() - started, text: redact(text).slice(0, 200) }));
  return Response.json(result, { status: 200 });
}
