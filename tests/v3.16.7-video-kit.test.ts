import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

interface Media { src?: string; label?: string }
interface Scene { dur: number; caption?: string; sub?: string; who?: string; media?: Media; before?: Media; after?: Media; tiles?: Media[]; cast?: { who: string; says?: string }[]; vo?: { text: string } }
const v = JSON.parse(readFileSync("video/edit/videos.json", "utf8")) as { scenes: Record<string, Scene>; cuts: Record<string, string[]>; maxSeconds: Record<string, number>; cast: Record<string, { art: string }>; seals: Record<string, string> };

describe("v3.16.7 Video Kit", () => {
  it("every character and seal in the videos is a real picture", () => {
    for (const p of [...Object.values(v.cast).map((c) => c.art), ...Object.values(v.seals)]) expect(existsSync(p), p).toBe(true);
    for (const s of Object.values(v.scenes)) for (const c of s.cast ?? []) expect(v.cast[c.who], c.who).toBeTruthy();
  });

  it("every cut names real scenes and fits its limit", () => {
    for (const [name, ids] of Object.entries(v.cuts)) {
      for (const id of ids) expect(v.scenes[id], id).toBeTruthy();
      expect(ids.reduce((t, id) => t + v.scenes[id].dur, 0)).toBeLessThanOrEqual(v.maxSeconds[name]);
    }
  });

  it("the words follow the copy rules and every before picture in the repo is there", () => {
    for (const [id, s] of Object.entries(v.scenes)) {
      for (const t of [s.caption, s.sub, s.who, s.before?.label, s.after?.label, s.vo?.text, ...(s.cast ?? []).map((c) => c.says), ...(s.tiles ?? []).map((x) => x.label)]) if (t) expect(t, id).not.toMatch(/[,—–]|\bsafe\b/i);
      for (const m of [s.media, s.before, s.after]) if (m?.src && !m.src.startsWith("video/clips/")) expect(existsSync(m.src), m.src).toBe(true);
    }
  });

  it("does not say Shane tried the fix until it is true", () => {
    expect(v.scenes["p-shane-back"].caption).not.toMatch(/tried it again/);
  });
});
