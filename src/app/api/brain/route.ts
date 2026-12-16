// Web scan for judges and visitors: POST {text} or {image} -> brain result.
// {image} is a screenshot as a data URL; the AI copies out the words, then the
// same check runs. Nothing is sent to anyone and nothing is stored.
// The web chat also sends {last}: the verdict it was just given, so a follow-up
// like "1" or BLOCK gets the same answer it would in iMessage.
import { isCountry } from "@/lib/country";
import { checkMessage } from "@/lib/brain";
import { MESSAGE_MAX } from "@/lib/limits";
import { IMAGE_RE, MAX_IMAGE_CHARS } from "@/lib/llm";
import { readDataUrl } from "@/lib/ocr";
import { redact } from "@/lib/redact";
import { BRAIN_IP_LIMIT, HOUR, rateLimit } from "@/lib/ratelimit";
import { parseLast } from "@/lib/webchat";

const MAX_LEN = MESSAGE_MAX;

// First address in x-forwarded-for is the visitor on Vercel. Kept in memory only, never logged.
function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

export async function POST(request: Request) {
  const limit = await rateLimit(`ip:${clientIp(request)}`, BRAIN_IP_LIMIT, HOUR);
  if (!limit.ok) {
    return Response.json(
      { error: "Even the reindeer rest after 300 checks in an hour. Try again soon or text the Elf instead." },
      { status: 429, headers: { "retry-after": String(limit.retryAfterS) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON like {\"text\": \"...\"}" }, { status: 400 });
  }
  const image = (body as { image?: unknown })?.image;
  let text = (body as { text?: unknown })?.text;
  let scanned_text: string | undefined;
  if (image !== undefined) {
    if (typeof image !== "string" || !IMAGE_RE.test(image)) {
      return Response.json({ error: "\"image\" must be a PNG, JPEG or WebP data URL" }, { status: 400 });
    }
    if (image.length > MAX_IMAGE_CHARS) {
      return Response.json({ error: "That screenshot is bigger than the sack on the sleigh. Crop it to just the message and try again." }, { status: 413 });
    }
    // The same reader as a photo sent in iMessage (src/lib/ocr.ts). No key needed.
    scanned_text = await readDataUrl(image);
    if (!scanned_text) {
      return Response.json({ error: "The Elf couldn't read that screenshot through the snow. Type or paste the words from it instead." }, { status: 422 });
    }
    text = scanned_text;
  }
  if (typeof text !== "string" || !text.trim()) {
    return Response.json({ error: "\"text\" must be a non-empty string" }, { status: 400 });
  }
  if (text.length > MAX_LEN) {
    return Response.json({ error: `"text" must be ${MAX_LEN} characters or fewer` }, { status: 413 });
  }

  const started = Date.now();
  const last = parseLast((body as { last?: unknown })?.last);
  // Where the person is: their own pick, or a soft hint from the browser's language.
  const { country, hint } = body as { country?: unknown; hint?: unknown };
  const result = await checkMessage(text, { ...(last ? { last } : {}), ...(isCountry(country) ? { country } : {}), ...(isCountry(hint) ? { hint } : {}) });
  // Log only redacted text, never raw phone numbers or emails.
  console.log(JSON.stringify({ route: "brain", from: scanned_text ? "screenshot" : "text", verdict: result.verdict, ms: Date.now() - started, text: redact(text).slice(0, 200) }));
  return Response.json(scanned_text ? { ...result, scanned_text } : result, { status: 200 });
}
