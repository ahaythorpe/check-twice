// The videos follow the feedback (Bella. 18 Dec): a new note in story.ts changes the video numbers,
// the spoken lines and the all-notes wall by itself. Nothing about the notes is typed into videos.json.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KIND, NOTES } from "@/lib/story";

describe("videos follow the notes", () => {
  it("counts the notes the site shows", () => {
    execFileSync("node", ["scripts/video-numbers.mjs"]);
    const n = JSON.parse(readFileSync("video/edit/numbers.json", "utf8"));
    expect(n.internalNotes).toBe(NOTES.filter((x) => x.part === "builder").length + KIND.length);
    expect(n.outsideNotes).toBe(NOTES.filter((x) => x.part === "outside").length);
    expect(new Set(NOTES.filter((x) => x.part === "outside").map((x) => x.who)).size).toBe(n.outsideTesters);
  });
  it("uses placeholders for every note count in the scripts", () => {
    const v = JSON.parse(readFileSync("video/edit/videos.json", "utf8")).scenes;
    for (const id of ["x-testers", "x-all", "x-back"]) {
      expect(v[id].vo.text, id).toMatch(/\{\w+\}/);
      expect(v[id].vo.text, id).not.toMatch(/\d|twenty|thirty/i);
    }
    for (const c of [...v["x-testers"].counts, ...v["x-back"].counts]) expect(c.to).toMatch(/^\{\w+\}$/);
  });
  it("makes the wall for however many notes there are", () => {
    const wall = readFileSync("scripts/notes-wall.mjs", "utf8");
    expect(wall).not.toMatch(/!== \d+/);
    expect(wall).toContain("${all.length} notes");
  });
});
