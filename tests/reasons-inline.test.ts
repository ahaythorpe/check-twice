// A tester, 19 Dec: "showing the verdict reasons inline would help me explain it to family".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkMessageRules as check } from "@/lib/brain";
import { reasonRows, reasonsText } from "@/lib/reasons-inline";

describe("reasons shown inline", () => {
  const msg = "USPS: your parcel is held. Pay a $1.99 fee now at usps-track.top or it is returned.";
  it("lists each reason in plain words with a number", () => {
    const r = check(msg);
    const rows = reasonRows(r.flags ?? []);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThanOrEqual(3);
    for (const row of rows) expect(row.label.length).toBeGreaterThan(3);
  });
  it("never quotes a link", () => {
    const rows = reasonRows([{ n: 1, reason: "A link", quote: "usps-track.top" }]);
    expect(rows[0].quote).toBeUndefined();
  });
  it("builds a family message with the verdict first", () => {
    const text = reasonsText("Naughty", [{ n: 1, label: "Pay a fee", why: "x" }]);
    expect(text.startsWith("Naughty")).toBe(true);
    expect(text).toContain("1) Pay a fee");
  });
  it("shows the reasons before the folded details", () => {
    const card = readFileSync("src/components/VerdictCard.tsx", "utf8");
    expect(card.indexOf("data-reasons")).toBeLessThan(card.indexOf("data-details"));
    expect(card).toContain("<CopyReasons");
  });
});
