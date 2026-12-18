// One paste. one verdict (a builder. 18 Dec: "shorten the flow: one paste. one verdict. or a share-sheet entry
// so forwarding is a single tap"). The small rules for that live here so they can be tested.
import { MESSAGE_MAX } from "./limits";

/** A paste into an empty box is checked at once when it looks like a whole message and not a word. */
export function shouldAutoCheck(pasted: string, draft = ""): boolean {
  return !draft.trim() && pasted.trim().length >= 20 && /\s/.test(pasted.trim());
}

/** The message that comes in from the phone's share sheet: the shared words, or the link if that is all there is. */
export function sharedMessage(fields: { title?: unknown; text?: unknown; url?: unknown }): string {
  const clean = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const text = clean(fields.text);
  const url = clean(fields.url);
  const title = clean(fields.title);
  const body = [text || title, url && !text.includes(url) ? url : ""].filter(Boolean).join("\n");
  return body.slice(0, MESSAGE_MAX);
}
