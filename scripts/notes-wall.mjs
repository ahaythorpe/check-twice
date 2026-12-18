import puppeteer from "puppeteer-core";
import { readFileSync } from "node:fs";
const out = process.argv[2] ?? "public/progress/story/all-notes.jpg";
const src = readFileSync("src/lib/story.ts", "utf8");
const block = (start) => src.slice(src.indexOf(start), src.indexOf("\n];", src.indexOf(start)));
const str = (line, key) => (line.match(new RegExp(`${key}: "((?:[^"\\\\]|\\\\.)*)"`)) ?? [])[1]?.replace(/\\"/g, '"') ?? "";
const notes = block("export const NOTES")
  .split("\n")
  .filter((l) => l.includes('part: "builder"'))
  .map((l) => ({ who: str(l, "who"), date: str(l, "date"), time: str(l, "time"), did: str(l, "fix"), tag: str(l, "tag") }));
const kind = block("export const KIND")
  .split("\n")
  .filter((l) => l.includes('who: "'))
  .map((l) => ({ who: str(l, "who"), date: "2026-12-17", time: str(l, "time"), did: "Kind words. No change asked.", tag: "" }));
const all = [...notes, ...kind].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
const ROWS = Math.ceil(all.length / 2); // two columns. more notes make smaller rows. nothing is cut off
const ROW = Math.min(54, Math.floor(820 / ROWS) - 5);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const card = (n, i) => `<li><b>${i + 1}</b><div><p class="who">${esc(n.who)} <em>${n.tag}</em></p><p>${esc(n.did)}</p></div></li>`;
const html = `<style>
body{margin:0;width:1920px;height:1080px;background:#10263f;font-family:'Arial Rounded MT Bold',Arial,sans-serif;color:#1b1b1b}
h1{margin:0;padding:22px 0 16px;text-align:center;color:#fff8ec;font-size:44px}
ol{margin:0;padding:0 36px;list-style:none;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(${ROWS},${ROW}px);grid-auto-flow:column;gap:5px 24px}
li{display:flex;gap:14px;align-items:center;background:#fff8ec;border-radius:12px;padding:0 14px;overflow:hidden}
b{font-size:24px;color:#c8102e;min-width:34px}
p{margin:0;font-size:17px;line-height:1.15;font-family:Arial,sans-serif}
.who{font-weight:700;font-size:21px}
em{font-style:normal;color:#1f6b3a;font-size:17px;margin-left:8px}
</style><h1>All ${all.length} notes from internal testers</h1><p style="margin:-10px 0 10px;text-align:center;color:#ffd54a;font-size:19px">One ask is still open: a blank preview inside Merry Shipmas (@wenfeng and @liu-5). Not reproduced.</p><ol>${all.map(card).join("")}</ol>`;
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080 });
await p.setContent(html);
await p.screenshot({ path: out, type: "jpeg", quality: 90 });
console.log("notes", all.length);
await b.close();
