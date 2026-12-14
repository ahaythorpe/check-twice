import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MS_PROJECT_ID, MS_USERS_URL, trackLinqUser } from "@/lib/track";
import { resetRateLimits } from "@/lib/ratelimit";

const PERSON = "u_0123456789abcdef01234567";
const ok = () => vi.fn(async () => new Response("{}", { status: 200 })) as unknown as typeof fetch;

// Merry Shipmas tracking: real people only, hashed ids only, and it can never cost a reply.
describe("Merry Shipmas tracking", () => {
  beforeEach(() => resetRateLimits());

  it("does nothing without a key", async () => {
    const post = ok();
    expect(await trackLinqUser(PERSON, undefined, post)).toBe("no_key");
    expect(post).not.toHaveBeenCalled();
  });

  it("never sends a temporary or test id", async () => {
    const post = ok();
    expect(await trackLinqUser("tmp_0123456789abcdef01234567", "k", post)).toBe("not_a_person");
    expect(await trackLinqUser("web", "k", post)).toBe("not_a_person");
    expect(post).not.toHaveBeenCalled();
  });

  it("sends the hashed id, the project and the channel, with the key in the header", async () => {
    const post = ok();
    expect(await trackLinqUser(PERSON, "secret-key", post)).toBe("sent");
    const [url, init] = (post as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe(MS_USERS_URL);
    expect(init.headers["X-MS-Ingest-Key"]).toBe("secret-key");
    expect(JSON.parse(init.body)).toEqual({ project_id: MS_PROJECT_ID, hashed_person_id: PERSON, channel: "linq" });
  });

  it("counts each person once a day", async () => {
    const post = ok();
    expect(await trackLinqUser(PERSON, "k", post)).toBe("sent");
    expect(await trackLinqUser(PERSON, "k", post)).toBe("already_today");
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("never throws when Merry Shipmas is down or says no", async () => {
    const down = vi.fn(async () => { throw new Error("network"); }) as unknown as typeof fetch;
    expect(await trackLinqUser(PERSON, "k", down)).toBe("failed");
    resetRateLimits();
    const no = vi.fn(async () => new Response("{}", { status: 401 })) as unknown as typeof fetch;
    expect(await trackLinqUser(PERSON, "k", no)).toBe("failed");
  });

  it("the visitor script is on every page with this project's id", () => {
    const layout = readFileSync("src/app/layout.tsx", "utf8");
    expect(layout).toContain("https://app.merryshipmas.com/u.js");
    expect(layout).toContain("data-project={MS_PROJECT_ID}");
  });
});
