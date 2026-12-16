import { afterEach, describe, expect, it, vi } from "vitest";
import { askBrain } from "@/lib/ask-brain";
import { checkMessageRules } from "@/lib/brain";
import { checksFor } from "@/components/CheckTheElf";
import { KEY, NOTES, PARTS } from "@/lib/story";
import { existsSync, readFileSync } from "node:fs";

const LOTTERY = "You have won $10000 from the christmas lottery.Respond by the end of the day to claim";
afterEach(() => vi.unstubAllGlobals());
const server = (status: number, body: unknown) => vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));

describe("v3.18.0 the Elf never refuses", () => {
  it.each([429, 500, 503])("answers in the browser when the server says %i", async (status) => {
    server(status, { error: "busy" });
    expect((await askBrain({ text: LOTTERY, country: "AU" })).verdict).toBe("NAUGHTY");
  });
  it("answers when there is no connection at all", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("offline"))));
    expect((await askBrain({ text: "See you at 6 for dinner", country: "AU" })).verdict).toBe("NICE");
  });
  it("a picture still needs the server and says so", async () => {
    server(422, { error: "The Elf couldn't read that screenshot" });
    await expect(askBrain({ image: "data:image/png;base64,AA" })).rejects.toThrow(/screenshot/);
  });
  it("the lottery text is NAUGHTY and lottery.Respond is not called a link", () => {
    const r = checkMessageRules(LOTTERY, { country: "AU" });
    expect(r.verdict).toBe("NAUGHTY");
    expect(JSON.stringify(r.flags)).not.toMatch(/lottery\.respond/i);
    expect(checkMessageRules("I won $20 at trivia last night", { country: "AU" }).verdict).not.toBe("NAUGHTY");
  });
  it("you check the Elf with the real result", () => {
    const list = checksFor(checkMessageRules(LOTTERY, { country: "AU" }));
    expect(list).toHaveLength(4);
    expect(list[1]).toMatch(/I can see it too/);
  });
});

describe("v3.18.0 Progress by the marking key", () => {
  it("uses the official four questions and they add up to 100", () => {
    expect(KEY.reduce((a, k) => a + k.points, 0)).toBe(100);
    expect(KEY.map((k) => k.ask)).toEqual(["How far did you move?", "Does it work?", "Do real people use it?", "Do I remember it?"]);
  });
  it("keeps outside people. builders and own tests apart with a real picture for each", () => {
    expect(PARTS.map((p) => p.id)).toEqual(["outside", "builder", "own"]);
    for (const n of NOTES) {
      if (n.who.startsWith("@")) expect(n.part).toBe("builder");
      for (const f of n.shots ?? []) if (f) expect(existsSync(`public/progress/story/${f}.jpg`), f).toBe(true);
    }
    expect(readFileSync("src/app/progress/page.tsx", "utf8")).toContain("data-part={p.id}");
  });
});
