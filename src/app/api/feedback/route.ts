// The feedback form on the home page: POST {score, note, name?} keeps one note.
// GET gives only the count and the average score. never the notes themselves.
// Five notes an hour per address. Nothing a visitor wrote is logged.
import { feedbackSummary, parseFeedback, saveFeedback } from "@/lib/feedback-form";
import { HOUR, rateLimit } from "@/lib/ratelimit";

const MAX_BODY = 4000;
const FEEDBACK_IP_LIMIT = 5;

function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

export async function POST(request: Request) {
  const limit = await rateLimit(`fb:${clientIp(request)}`, FEEDBACK_IP_LIMIT, HOUR);
  if (!limit.ok) return Response.json({ error: "That is plenty of notes for one hour. Thank you. Try again later." }, { status: 429, headers: { "retry-after": String(limit.retryAfterS) } });
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return Response.json({ error: "That note is too long." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "The form did not send properly. Try again." }, { status: 400 });
  }
  const parsed = parseFeedback(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  const saved = await saveFeedback(parsed.note);
  console.log(JSON.stringify({ route: "feedback", saved, score: parsed.note.score, length: parsed.note.note.length }));
  if (!saved) return Response.json({ error: "The Elf's notebook is shut right now. Try again in a minute." }, { status: 503 });
  return Response.json({ ok: true });
}

export async function GET() {
  const summary = await feedbackSummary();
  return Response.json(summary ?? { unavailable: true });
}
