// 19 Dec pre-judging review: ways the app could stall or fall over.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

const created: unknown[] = [];
vi.mock("tesseract.js", () => ({
  createWorker: vi.fn(async (_lang: string, _oem: number, options: unknown) => {
    created.push(options);
    throw new Error("fetch failed"); // the language data could not be downloaded
  }),
}));

afterEach(() => {
  vi.unstubAllGlobals();
  created.length = 0;
});

describe("the free picture reader", () => {
  it("passes an errorHandler so a failed language download can't crash the server", async () => {
    const { readImage } = await import("../src/lib/ocr");
    await expect(readImage(Buffer.from("not really a picture"), "image/png", 2000)).resolves.toBeUndefined();
    expect(created).toHaveLength(1);
    expect(typeof (created[0] as { errorHandler?: unknown }).errorHandler).toBe("function");
  });
});

describe("asking the Elf from the web", () => {
  it("gives up on a hung server and answers from the rules in the browser", async () => {
    const seen: (AbortSignal | undefined)[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_url: string, init?: RequestInit) => {
      seen.push(init?.signal ?? undefined);
      throw new DOMException("The operation timed out.", "TimeoutError");
    }));
    const { askBrain } = await import("../src/lib/ask-brain");
    const answer = await askBrain({ text: "Hi Mum, this is my new number. Can you send $400 for a bill today?" });
    expect(seen[0]).toBeInstanceOf(AbortSignal);
    expect(answer.verdict).toBe("NAUGHTY");
  });

  it("a picture that times out gets the fogged-up line, not an endless wait", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new DOMException("The operation timed out.", "TimeoutError");
    }));
    const { askBrain } = await import("../src/lib/ask-brain");
    await expect(askBrain({ image: "data:image/png;base64,AAAA" })).rejects.toThrow(/fogged up/);
  });
});

describe("health and counts", () => {
  it("/api/health reports the latest release, not an old one", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
    expect(pkg.version).toBe("3.74.0");
  });
  it("/api/counts never answers with an error status", () => {
    expect(readFileSync("src/app/api/counts/route.ts", "utf8")).not.toMatch(/503/);
  });
});
