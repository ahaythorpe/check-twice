// v3.8.0 Tell the Elf: the feedback form on the home page. A visitor gives a
// score from 1 to 5 and a note. and a name if they like. Notes are kept in the
// shared store (Redis). Nothing goes on the site by itself: a person reads them
// and adds the ones we acted on to What we learned. Notes sent before v3.15.2
// were promised to stay private. so only notes marked mayShow can be used. Phone numbers. emails and links in a note are
// masked before it is kept. Nothing is kept when the store is down. and the
// visitor is told so. so a note is never lost without a word.
import { redact } from "./redact";
import { tryKv } from "./redis";

export const NOTE_MAX = 600;
export const NAME_MAX = 60;
const KEEP = 500;
const LIST = "feedback:web";

export interface FeedbackNote {
  at: string;
  score: number;
  note: string;
  name?: string;
  page?: string;
  mayShow?: true; // sent after the form said a note can appear in What we learned
  onSite?: true; // sent after the form said a note shows on the home page straight away
}

const tidy = (s: string) => s.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim();

export type Parsed = { ok: true; note: FeedbackNote } | { ok: false; error: string };

export function parseFeedback(body: unknown, now = new Date()): Parsed {
  const b = (body ?? {}) as { score?: unknown; note?: unknown; name?: unknown; page?: unknown };
  const score = Number(b.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) return { ok: false, error: "Pick a score from 1 to 5." };
  const note = typeof b.note === "string" ? tidy(b.note) : "";
  if (!note) return { ok: false, error: "Write a few words so the Elf knows what to fix." };
  if (note.length > NOTE_MAX) return { ok: false, error: `Keep it to ${NOTE_MAX} letters or fewer.` };
  const name = typeof b.name === "string" ? tidy(b.name).slice(0, NAME_MAX) : "";
  const page = typeof b.page === "string" && /^\/[a-z0-9/-]{0,40}$/.test(b.page) ? b.page : undefined;
  return { ok: true, note: { at: now.toISOString(), score, note: redact(note), ...(name ? { name: redact(name) } : {}), ...(page ? { page } : {}), mayShow: true, onSite: true } };
}

/** True when the note reached the shared store. */
export async function saveFeedback(note: FeedbackNote): Promise<boolean> {
  const done = await tryKv(async (r) => {
    await r.lpush(LIST, JSON.stringify(note));
    await r.ltrim(LIST, 0, KEEP - 1);
    await r.incr("feedback:web:count");
    await r.incrbyfloat("feedback:web:sum", note.score);
    return true;
  });
  return done.ok;
}

/** The notes for Feedback form logs, newest first. Only those whose sender was told they can appear (mayShow). Empty when the store did not answer. */
export async function publicNotes(limit = 20): Promise<FeedbackNote[]> {
  const read = await tryKv((r) => r.lrange<FeedbackNote | string>(LIST, 0, KEEP - 1));
  if (!read.ok) return [];
  return (read.value ?? [])
    .map((n) => (typeof n === "string" ? (JSON.parse(n) as FeedbackNote) : n))
    .filter((n) => n.mayShow)
    .slice(0, limit);
}

/** How many notes and the average score. Undefined when the store did not answer: no guess is shown. */
export async function feedbackSummary(): Promise<{ count: number; average: number } | undefined> {
  const read = await tryKv((r) => r.mget<(number | string | null)[]>("feedback:web:count", "feedback:web:sum"));
  if (!read.ok) return undefined;
  const count = Number(read.value[0] ?? 0);
  const sum = Number(read.value[1] ?? 0);
  return { count, average: count ? Math.round((sum / count) * 10) / 10 : 0 };
}
