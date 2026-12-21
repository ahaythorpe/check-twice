// The web chat lives in one tab. A refresh used to wipe it (a tester, 21 Dec: refresh cleared the chat). It is now kept in
// sessionStorage: it survives a refresh, it never leaves the browser, and it is gone when the tab closes. Whatever is read
// back is untrusted, so only the exact shape we wrote is accepted. A photo someone sent is never kept (too big, and private).
import type { CheckContext } from "./brain";
import type { Bubble } from "./elf-replies";
import { parseLast } from "./webchat";

export const CHAT_KEY = "ct:chat:v1";
const MAX_LINES = 60;
const MAX_TEXT = 5000;

export type StoredLine = Bubble & { id: number; from: "me" | "elf" };
export interface SavedChat {
  lines: StoredLine[];
  last?: CheckContext["last"];
}

export function packChat(lines: (StoredLine & { checked?: unknown })[], last?: CheckContext["last"]): string {
  const keep = lines
    .filter((l) => l.kind === "text" || /^\/(art|examples)\//.test(l.src)) // the Elf's seals and stickers stay. The person's own photo goes
    .slice(-MAX_LINES)
    .map((l) => (l.kind === "text" ? { id: l.id, from: l.from, kind: "text", text: l.text.slice(0, MAX_TEXT) } : { id: l.id, from: l.from, kind: "image", src: l.src, alt: l.alt }));
  return JSON.stringify({ lines: keep, ...(last ? { last } : {}) });
}

export function unpackChat(raw: string | null | undefined): SavedChat | undefined {
  if (!raw || raw.length > 400_000) return undefined;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (!data || typeof data !== "object") return undefined;
  const { lines, last } = data as { lines?: unknown; last?: unknown };
  if (!Array.isArray(lines) || !lines.length || lines.length > MAX_LINES) return undefined;
  const out: StoredLine[] = [];
  for (const l of lines) {
    if (!l || typeof l !== "object") return undefined;
    const { id, from, kind, text, src, alt } = l as Record<string, unknown>;
    if (!Number.isInteger(id) || (from !== "me" && from !== "elf")) return undefined;
    if (kind === "text" && typeof text === "string" && text.length <= MAX_TEXT) out.push({ id: id as number, from, kind, text });
    else if (kind === "image" && typeof src === "string" && /^\/(art|examples)\/[\w./-]+$/.test(src) && typeof alt === "string" && alt.length <= 200) out.push({ id: id as number, from, kind, src, alt });
    else return undefined;
  }
  const parsed = last === undefined ? undefined : parseLast(last);
  return { lines: out, ...(parsed ? { last: parsed } : {}) };
}
