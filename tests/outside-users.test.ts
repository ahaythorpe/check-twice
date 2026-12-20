// Bella. 20 Dec: count the outside users up and make the repeat customers clear.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { outsideUsers } from "@/components/OutsideUsers";

describe("the outside users", () => {
  const o = outsideUsers();
  it("counts the four people and says who came back", () => {
    expect(o.people.map((p) => p.name)).toEqual(["Shane", "Delia", "Ragen", "Shri"]);
    expect(o.back).toBe(o.people.filter((p) => p.back).length);
    expect(o.people.find((p) => p.name === "Shane")?.back).toBe(true);
    expect(o.people.find((p) => p.name === "Delia")?.back).toBe(true);
    expect(o.people.find((p) => p.name === "Ragen")?.back).toBe(false);
    expect(o.people.every((p) => p.rounds >= 1)).toBe(true);
  });
  it("is shown at the top of the outside people section", () => {
    const page = readFileSync("src/app/progress/page.tsx", "utf8");
    expect(page.indexOf("<OutsideUsers />")).toBeGreaterThan(page.indexOf("{p.title}"));
    expect(page).toContain("↩ Came back");
  });
});
