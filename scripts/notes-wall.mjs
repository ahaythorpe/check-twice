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
// Three slides instead of one crowded one (Bella. 20 Dec: make it over 2-3 slides and show all the feedback).
// Two columns of seven big rows on each slide. Nothing is cut off.
const PER = 14;
const PAGES = Math.ceil(all.length / PER);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const card = (n, i) => `<li><b>${i + 1}</b><div><p class="who">${esc(n.who)} <em>${n.tag}</em></p><p>${esc(n.did)}</p></div></li>`;
const page = (rows, n, first, last) => `<style>
body{margin:0;width:1920px;height:1080px;background:#10263f;font-family:'Arial Rounded MT Bold',Arial,sans-serif;color:#1b1b1b}
h1{margin:0;padding:26px 0 6px;text-align:center;color:#fff8ec;font-size:54px}
h2{margin:0 0 14px;text-align:center;color:#ffd54a;font-size:30px;font-family:Arial,sans-serif}
ol{margin:0;padding:0 40px;list-style:none;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(7,118px);grid-auto-flow:column;gap:10px 28px}
li{display:flex;gap:18px;align-items:center;background:#fff8ec;border-radius:16px;padding:0 20px;overflow:hidden}
b{font-size:38px;color:#c8102e;min-width:56px}
p{margin:0;font-size:23px;line-height:1.15;font-family:Arial,sans-serif}
.who{font-weight:700;font-size:31px;margin-bottom:2px}
em{font-style:normal;color:#1f6b3a;font-size:26px;margin-left:10px}
</style><h1>All ${all.length} notes from internal testers</h1><h2>Page ${n} of ${PAGES}: notes ${first} to ${last}${n === PAGES ? ". One ask is still open: a blank preview inside Merry Shipmas. Not reproduced." : ""}</h2><ol>${rows}</ol>`;
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080 });
for (let n = 1; n <= PAGES; n++) {
  const from = (n - 1) * PER;
  const slice = all.slice(from, from + PER);
  await p.setContent(page(slice.map((x, i) => card(x, from + i)).join(""), n, from + 1, from + slice.length));
  const cut = await p.evaluate(() => [...document.querySelectorAll("li")].filter((l) => l.firstElementChild.nextElementSibling.scrollHeight > l.clientHeight).map((l) => l.innerText.slice(0, 60)));
  if (cut.length) console.error("CUT OFF. shorten the fix text:", cut);
  await p.screenshot({ path: out.replace(/\.jpg$/, `-${n}.jpg`), type: "jpeg", quality: 90 });
}
console.log("notes", all.length, "pages", PAGES);
await b.close();
