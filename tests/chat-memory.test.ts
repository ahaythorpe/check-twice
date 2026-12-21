// A refresh keeps the web chat (21 Dec), but only the exact shape we wrote, and never a person's own photo.
import { describe, expect, it } from "vitest";
import { packChat, unpackChat, type StoredLine } from "../src/lib/chat-memory";

const lines: StoredLine[] = [
  { id: 0, from: "elf", kind: "text", text: "Welcome" },
  { id: 1, from: "me", kind: "text", text: "Hi love, my phone fell in the sink" },
  { id: 2, from: "me", kind: "image", src: "data:image/jpeg;base64,AAAA", alt: "The photo you sent" },
  { id: 3, from: "elf", kind: "text", text: "NAUGHTY" },
  { id: 4, from: "elf", kind: "image", src: "/art/gif/seal-naughty.gif", alt: "Wax seal stamped NAUGHTY" },
];

describe("chat memory", () => {
  it("round trips text, the Elf's seals and the last verdict, and drops the person's photo", () => {
    const raw = packChat(lines, { verdict: "NAUGHTY", scam_type: "family_impersonation" });
    const back = unpackChat(raw)!;
    expect(back.lines.map((l) => l.id)).toEqual([0, 1, 3, 4]);
    expect(raw).not.toContain("base64");
    expect(back.last).toEqual({ verdict: "NAUGHTY", scam_type: "family_impersonation" });
  });
  it("keeps the unread note so Yes still cannot make an unreadable message NICE after a refresh", () => {
    const back = unpackChat(packChat(lines, { verdict: "NOT_SURE", scam_type: "none", unread: true }))!;
    expect(back.last?.unread).toBe(true);
  });
  it("keeps only the newest 60 lines", () => {
    const many = Array.from({ length: 90 }, (_, i): StoredLine => ({ id: i, from: "me", kind: "text", text: `m${i}` }));
    const back = unpackChat(packChat(many))!;
    expect(back.lines).toHaveLength(60);
    expect(back.lines[0].id).toBe(30);
  });
  it.each([
    ["nothing", null],
    ["not json", "{oops"],
    ["not an object", "5"],
    ["no lines", JSON.stringify({ lines: [] })],
    ["a bad line", JSON.stringify({ lines: [{ id: 1, from: "me", kind: "text", text: 5 }] })],
    ["a stranger as the speaker", JSON.stringify({ lines: [{ id: 1, from: "bot", kind: "text", text: "x" }] })],
    ["an image from outside the site", JSON.stringify({ lines: [{ id: 1, from: "elf", kind: "image", src: "https://evil.example/x.png", alt: "x" }] })],
    ["a script address", JSON.stringify({ lines: [{ id: 1, from: "elf", kind: "image", src: "javascript:alert(1)", alt: "x" }] })],
  ])("refuses %s", (_name, raw) => {
    expect(unpackChat(raw as string | null)).toBeUndefined();
  });
  it("drops a last verdict that is not exactly what the brain writes, but keeps the lines", () => {
    const back = unpackChat(JSON.stringify({ lines: [{ id: 0, from: "elf", kind: "text", text: "Hi" }], last: { verdict: "SAFE", scam_type: "none" } }))!;
    expect(back.lines).toHaveLength(1);
    expect(back.last).toBeUndefined();
  });
});
