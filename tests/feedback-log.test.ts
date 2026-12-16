import { afterEach, expect, it } from "vitest";
import { parseFeedback, publicNotes } from "../src/lib/feedback-form";
import { setKvForTests, type Kv } from "../src/lib/redis";

afterEach(() => setKvForTests(undefined));

it("shows only notes whose sender was told they appear on the site", async () => {
  const sent = parseFeedback({ score: 5, note: "Lovely. Ring 0412 345 678" });
  if (!sent.ok) throw new Error("not parsed");
  const older = { at: "2026-12-15T00:00:00Z", score: 4, note: "from before", mayShow: true };
  setKvForTests({ lrange: async () => [JSON.stringify(sent.note), older] } as unknown as Kv);
  const notes = await publicNotes();
  expect(notes.map((n) => n.note)).toEqual([sent.note.note]);
  expect(notes[0].note).not.toContain("0412 345 678");
});
