// A builder (19 Dec): after the verdict the full result card sat far below the samples. Put it right under the phone chat.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the result card sits right under the phone", () => {
  const home = readFileSync("src/components/HomeCheck.tsx", "utf8");
  it("comes before the sample pills, the paste button, the guide and the sample cards", () => {
    const card = home.indexOf("data-verdict-at");
    for (const later of ['aria-label="Sample scams"', "data-paste-check", "data-check-where", "{gallery}"]) expect(card, later).toBeLessThan(home.indexOf(later));
  });
  it("is the first thing after the phone on Home", () => {
    const page = readFileSync("src/app/page.tsx", "utf8");
    const at = page.indexOf("<PhoneStage>");
    expect(page.indexOf("<HomeCheck", at)).toBeGreaterThan(page.indexOf("</PhoneStage>", at));
    expect(page.slice(page.indexOf("</PhoneStage>", at), page.indexOf("<HomeCheck", at)).replace(/\s/g, "")).toBe("</PhoneStage>");
  });
});
