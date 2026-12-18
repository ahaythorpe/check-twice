// An old note (14 Dec demo video): the two halves of the recipient's own email address were read as links.
// It is fixed. This keeps it fixed.
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";

describe("the recipient's own email address", () => {
  const r = checkMessageRules("Hi sam.lee@gmail.com, your account is locked. Verify now at secure-login-help.net/verify within 24h.");
  it("is not quoted as a link", () => {
    const quotes = r.flags.map((f) => f.quote ?? "");
    expect(quotes).toContain("secure-login-help.net");
    expect(quotes.join(" ")).not.toMatch(/gmail\.com|sam\.lee/);
  });
  it("is not named in the reasons", () => {
    expect(r.reasons.join(" ")).not.toMatch(/gmail\.com|sam\.lee/);
  });
  it("still lets a plain email with no link be judged on its words", () => {
    expect(checkMessageRules("Hi sam.lee@gmail.com, see you at lunch on Tuesday.").verdict).not.toBe("NAUGHTY");
  });
});
