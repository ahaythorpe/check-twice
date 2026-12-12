// Split a message into plain and flagged pieces so the page can highlight the
// exact red-flag words and number them to match the "Why" rows.
import type { Flag } from "./brain";

export interface Piece {
  text: string;
  n?: Flag["n"]; // set when this piece is red flag number n
}

export function highlight(message: string, flags: Flag[]): Piece[] {
  const lower = message.toLowerCase();
  const spans: { start: number; end: number; n: Flag["n"] }[] = [];
  for (const f of flags) {
    if (!f.quote) continue;
    const start = lower.indexOf(f.quote.toLowerCase());
    if (start < 0) continue;
    const end = start + f.quote.length;
    // First flag wins where two would overlap.
    if (spans.some((s) => start < s.end && end > s.start)) continue;
    spans.push({ start, end, n: f.n });
  }
  spans.sort((a, b) => a.start - b.start);

  const pieces: Piece[] = [];
  let at = 0;
  for (const s of spans) {
    if (s.start > at) pieces.push({ text: message.slice(at, s.start) });
    pieces.push({ text: message.slice(s.start, s.end), n: s.n });
    at = s.end;
  }
  if (at < message.length) pieces.push({ text: message.slice(at) });
  return pieces;
}
