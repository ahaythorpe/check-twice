// Check Twice videos. Builds a Hyperframes project from video/edit/videos.json.
// The JSON is the only thing you edit. This script writes video/out/<cut>/ every time.
//
//   node scripts/video-build.mjs demo60      60 s submission demo
//   node scripts/video-build.mjs demo95      95 s long walkthrough
//   node scripts/video-build.mjs progress    progress across versions
//   node scripts/video-build.mjs learned     what we learned
//   add --ready to leave out scenes that are not filmed yet
//
// Then in video/out/<cut>:  npx --yes hyperframes@0.10.46 check
//                           npx --yes hyperframes@0.10.46 preview
//                           npx --yes hyperframes@0.10.46 render -o ../<cut>.mp4 --quality delivery
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const EDIT = join(ROOT, "video/edit/videos.json");
const cutName = process.argv[2];
const data = JSON.parse(readFileSync(EDIT, "utf8"));
const all = data.cuts[cutName];
// --ready leaves out any scene whose clip is not filmed yet so you always have a film to watch.
const pics = (s) => [s.media, s.before, s.after, ...(s.tiles ?? [])].map((m) => m?.src).filter(Boolean);
const waiting = (all ?? []).filter((id) => pics(data.scenes[id] ?? {}).some((p) => !existsSync(join(ROOT, p))));
const cut = all && (process.argv.includes("--ready") ? all.filter((id) => !waiting.includes(id)) : all);
if (!cut) {
  console.error(`Unknown cut "${cutName}". Pick one of: ${Object.keys(data.cuts).join(" ")}`);
  process.exit(1);
}

// ---------- copy rules (Jay: no commas and no em dashes on screen. never the word safe) ----------
const problems = [];
function onScreen(text, where) {
  if (!text) return "";
  const s = String(text);
  if (/[,—–]/.test(s)) problems.push(`${where}: comma or dash in "${s}"`);
  if (/\bsafe\b/i.test(s)) problems.push(`${where}: the word safe in "${s}"`);
  return s;
}
const quoted = (text) => (text ? String(text) : ""); // a tester's exact words are exempt

// ---------- version badge ----------
let version = data.version || "";
if (!version && existsSync(join(ROOT, "package.json"))) {
  version = "v" + JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
}
const fill = (s) => String(s ?? "").replaceAll("{version}", version);

// ---------- output folder ----------
const OUT = join(ROOT, "video/out", cutName);
rmSync(join(OUT, "compositions"), { recursive: true, force: true });
mkdirSync(join(OUT, "compositions"), { recursive: true });
mkdirSync(join(OUT, "assets"), { recursive: true });
const W = data.canvas?.width ?? 1920;
const H = data.canvas?.height ?? 1080;
const FPS = data.canvas?.fps ?? 30;

const missing = [];
function asset(rel) {
  if (!rel) return "";
  const from = join(ROOT, rel);
  if (!existsSync(from)) {
    missing.push(rel);
    return "";
  }
  const name = rel.replace(/^\/+/, "").replace(/[\\/]/g, "-");
  copyFileSync(from, join(OUT, "assets", name));
  return `assets/${name}`;
}
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isVideo = (p) => [".mp4", ".mov", ".webm", ".m4v"].includes(extname(p).toLowerCase());
const r2 = (n) => Math.round(n * 100) / 100;
// length of a sound file in seconds (needs ffprobe. it comes with FFmpeg)
function seconds(rel) {
  try {
    return r2(Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(ROOT, rel)]).toString().trim()));
  } catch {
    return 0;
  }
}

// ---------- one phone frame (image or video inside) ----------
// media: { src, in, crop: { top, bottom } } crop is a fraction of the clip height to hide (status bar etc)
function phone(id, media, dur, cls = "") {
  const src = asset(media?.src);
  const top = media?.crop?.top ?? 0;
  const bottom = media?.crop?.bottom ?? 0;
  const keep = Math.max(0.2, 1 - top - bottom);
  const style = `height:${r2(100 / keep)}%;top:${r2((-top / keep) * 100)}%`;
  // a src that is not found yet shows its file name so you know what to record. no src shows a blank screen
  let inner = media?.src ? `<div class="empty">${esc("Missing " + basename(media.src))}</div>` : "";
  if (src && isVideo(src)) {
    inner = `<video id="${id}-v" class="clip shot" src="${src}" data-start="0" data-duration="${dur}" data-media-start="${media.in ?? 0}"${media.rate ? ` data-playback-rate="${media.rate}"` : ""} muted playsinline style="${style}"></video>`;
  } else if (src) {
    // screenshots fit whole by default. set "fit": "cover" plus crop to fill the screen instead
    const fit = media.fit ?? (media.crop ? "cover" : "contain");
    inner = `<img id="${id}-i" class="shot" src="${src}" alt="" style="${fit === "cover" ? style : "height:100%;top:0"};object-fit:${fit}" />`;
  }
  return `<div id="${id}" class="phone ${cls}"><div class="screen">${inner}</div></div>`;
}

const SEALS = data.seals ?? {};
function seal(id, kind) {
  const src = asset(SEALS[kind]);
  return src ? `<img id="${id}" class="seal" src="${src}" alt="" />` : "";
}
function castImgs(sid, list = []) {
  return list
    .map((c, i) => {
      const src = asset(data.cast?.[c.who]?.art);
      if (!src) return "";
      const line = c.says ? `<p class="bubble">${esc(onScreen(c.says, `${sid} cast ${c.who}`))}</p>` : "";
      return `<div id="${sid}-c${i}" class="cast at-${c.at ?? "right"}"><img src="${src}" alt="" />${line}</div>`;
    })
    .join("");
}

// ---------- scene layouts ----------
function sceneHtml(sid, s) {
  const dur = s.dur;
  const cap = esc(onScreen(fill(s.caption), `${sid} caption`));
  const sub = esc(onScreen(fill(s.sub), `${sid} sub`));
  const quote = s.quote ? `<p class="quote">&ldquo;${esc(quoted(s.quote))}&rdquo;</p>` : "";
  const who = s.who ? `<p class="who">${esc(onScreen(s.who, `${sid} who`))}</p>` : "";
  const tl = [];
  let body = "";
  switch (s.layout) {
    case "title":
    case "card":
    case "end": {
      body = `<div class="center">
  <h1 id="${sid}-h">${cap}</h1>
  ${sub ? `<p id="${sid}-s" class="sub">${sub}</p>` : ""}
</div>${seal(`${sid}-seal`, s.seal)}`;
      // the title is already on screen at 0 s (first frame is the thumbnail). it settles in
      tl.push(`tl.fromTo("#${sid}-h",{scale:1.12},{scale:1,duration:0.6,ease:"back.out(1.6)"},0);`);
      if (sub) tl.push(`tl.fromTo("#${sid}-s",{opacity:0},{opacity:1,duration:0.5},0.8);`);
      break;
    }
    case "phone": {
      body = `${phone(`${sid}-p`, s.media, dur, "left")}
<div class="side">
  <h2 id="${sid}-h">${cap}</h2>${who}${quote}
  ${sub ? `<p id="${sid}-s" class="sub">${sub}</p>` : ""}
</div>${seal(`${sid}-seal`, s.seal)}`;
      tl.push(`tl.fromTo("#${sid}-p",{opacity:0,x:-80},{opacity:1,x:0,duration:0.5,ease:"power3.out"},0);`);
      tl.push(`tl.fromTo("#${sid}-h",{opacity:0,y:30},{opacity:1,y:0,duration:0.4},0.25);`);
      if (sub) tl.push(`tl.fromTo("#${sid}-s",{opacity:0},{opacity:1,duration:0.4},0.7);`);
      break;
    }
    case "split": {
      const bl = esc(onScreen(s.before?.label ?? "BEFORE", `${sid} before label`));
      const al = esc(onScreen(s.after?.label ?? "AFTER", `${sid} after label`));
      const flip = s.flipAt ?? r2(dur / 2);
      body = `<div class="split">
  <div class="half"><p class="tag before">${bl}</p>${phone(`${sid}-b`, s.before, dur)}${seal(`${sid}-bs`, s.before?.seal)}</div>
  <div class="half"><p class="tag after">${al}</p>${phone(`${sid}-a`, s.after, dur)}${seal(`${sid}-as`, s.after?.seal)}</div>
</div>
<div class="bar"><h2 id="${sid}-h">${cap}</h2>${who}${quote}</div>`;
      tl.push(`tl.fromTo("#${sid}-b",{opacity:0,y:40},{opacity:1,y:0,duration:0.45},0);`);
      tl.push(`tl.fromTo("#${sid}-a",{opacity:0,y:40},{opacity:${s.compare ? 1 : 0.25},y:0,duration:0.45},0.1);`);
      // compare: true shows both at full strength (two reviews side by side). else BEFORE dims when AFTER lands
      if (!s.compare) tl.push(`tl.to("#${sid}-b",{opacity:0.35,duration:0.3},${flip});`);
      if (!s.compare) tl.push(`tl.to("#${sid}-a",{opacity:1,duration:0.3},${flip});`);
      if (s.before?.seal) tl.push(`tl.fromTo("#${sid}-bs",{opacity:0,scale:2.4,rotation:-20},{opacity:1,scale:1,rotation:-8,duration:0.3,ease:"power4.in"},0.7);`);
      if (s.after?.seal) tl.push(`tl.fromTo("#${sid}-as",{opacity:0,scale:2.4,rotation:-20},{opacity:1,scale:1,rotation:-8,duration:0.3,ease:"power4.in"},${flip + 0.4});`);
      tl.push(`tl.fromTo("#${sid}-h",{opacity:0},{opacity:1,duration:0.4},0.2);`);
      break;
    }
    case "grid4": {
      body = `<div class="grid4">${(s.tiles ?? [])
        .map((t, i) => `<div class="tile">${phone(`${sid}-g${i}`, t, dur, "small")}<p class="tag">${esc(onScreen(t.label, `${sid} tile`))}</p></div>`)
        .join("")}</div><div class="bar"><h2 id="${sid}-h">${cap}</h2></div>`;
      (s.tiles ?? []).forEach((_, i) =>
        tl.push(`tl.fromTo("#${sid}-g${i}",{opacity:0,scale:0.8},{opacity:1,scale:1,duration:0.35,ease:"back.out(1.5)"},${r2(i * (s.stagger ?? 0.25))});`),
      );
      break;
    }
    case "diagram": {
      body = `<div class="center"><h2 id="${sid}-h">${cap}</h2>
<div class="flow">${(s.boxes ?? [])
        .map((b, i) => `${i ? '<span class="arrow">→</span>' : ""}<div id="${sid}-x${i}" class="box">${esc(onScreen(b, `${sid} box`))}</div>`)
        .join("")}</div>${sub ? `<p id="${sid}-s" class="sub">${sub}</p>` : ""}</div>`;
      tl.push(`tl.fromTo("#${sid}-h",{opacity:0},{opacity:1,duration:0.4},0);`);
      (s.boxes ?? []).forEach((_, i) =>
        tl.push(`tl.fromTo("#${sid}-x${i}",{opacity:0,y:30},{opacity:1,y:0,duration:0.35},${r2(0.4 + i * (s.stagger ?? 0.6))});`),
      );
      break;
    }
    default:
      throw new Error(`${sid}: unknown layout "${s.layout}"`);
  }
  body += castImgs(sid, s.cast);
  (s.cast ?? []).forEach((c, i) => {
    if (!body.includes(`id="${sid}-c${i}"`)) return; // art not found: skip
    tl.push(`tl.fromTo("#${sid}-c${i}",{opacity:0,y:120},{opacity:1,y:0,duration:0.5,ease:"back.out(1.7)"},${c.in ?? 0.6});`);
  });
  // drop any tween whose element is not in the scene (missing art or seal)
  for (let i = tl.length - 1; i >= 0; i--) {
    const m = tl[i].match(/"#([^"]+)"/);
    if (m && !body.includes(`id="${m[1]}"`)) tl.splice(i, 1);
  }
  // slow push in on every phone so nothing sits dead still
  for (const m of body.matchAll(/<div id="([^"]+)" class="phone/g)) {
    tl.push(`tl.fromTo("#${m[1]} .screen",{scale:1},{scale:1.04,duration:${Math.max(1, dur - 0.6)},ease:"none"},0.3);`);
  }
  if (s.seal && ["title", "card", "end", "phone"].includes(s.layout) && body.includes(`id="${sid}-seal"`)) {
    tl.push(`tl.fromTo("#${sid}-seal",{opacity:0,scale:2.6,rotation:-25},{opacity:1,scale:1,rotation:-8,duration:0.32,ease:"power4.in"},${s.sealAt ?? 1.2});`);
  }
  // characters bob gently (finite repeats only. never repeat -1)
  (s.cast ?? []).forEach((c, i) => {
    if (body.includes(`id="${sid}-c${i}"`)) tl.push(`tl.fromTo("#${sid}-c${i} img",{y:0},{y:-14,duration:0.5,yoyo:true,repeat:${Math.max(1, Math.floor((dur - 1) / 0.5) - 1)},ease:"sine.inOut"},${(c.in ?? 0.6) + 0.5});`);
  });
  return `<template>
<style>
#root{position:absolute;inset:0;overflow:hidden}
</style>
<div id="root" data-composition-id="${sid}" data-width="${W}" data-height="${H}" data-layout-allow-overlap>
<div class="scene bg-${esc(s.bg ?? "globe")}">
${body}
</div>
</div>
<script>
const tl = gsap.timeline({ paused: true });
${tl.join("\n")}
window.__timelines["${sid}"] = tl;
</script>
</template>`;
}

// ---------- assemble the cut ----------
let t = 0;
const hosts = [];
const sounds = [];
const voWindows = [];
const timings = [];
for (const sid of cut) {
  const s = data.scenes[sid];
  if (!s) throw new Error(`Cut ${cutName} names scene "${sid}" which is not in scenes`);
  writeFileSync(join(OUT, "compositions", `${sid}.html`), sceneHtml(sid, s));
  hosts.push(
    `<div id="${sid}" data-composition-id="${sid}" data-composition-src="compositions/${sid}.html" data-start="${r2(t)}" data-duration="${s.dur}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`,
  );
  onScreen(s.vo?.text, `${sid} voice line`);
  if (s.vo?.file) {
    const src = asset(s.vo.file);
    if (src) {
      const at = r2(t + (s.vo.at ?? 0.3));
      sounds.push(`<audio id="vo-${sid}" class="clip" src="${src}" data-start="${at}" data-duration="${r2(Math.min(seconds(s.vo.file) || 99, s.dur - (s.vo.at ?? 0.3)))}" data-track-index="3" data-volume="1"></audio>`);
      voWindows.push([at, r2(at + Math.min(seconds(s.vo.file) || 99, s.dur - (s.vo.at ?? 0.3)))]);
    }
  }
  for (const [i, fx] of (s.sfx ?? []).entries()) {
    const src = asset(data.sfx?.[fx.kind]);
    if (src) sounds.push(`<audio id="fx-${sid}-${i}" class="clip" src="${src}" data-start="${r2(t + fx.at)}" data-duration="${r2(Math.min(seconds(data.sfx[fx.kind]) || 1.5, fx.len ?? 99))}" data-track-index="4" data-volume="${fx.volume ?? 0.8}"></audio>`);
  }
  timings.push(`${String(r2(t)).padStart(6)}s  ${String(s.dur).padStart(4)}s  ${sid}`);
  t += s.dur;
}
const total = r2(t);

// music bed: full level. ducks under each voice line
let music = "<!-- No music yet: put the track at the path in music.file -->";
const msrc = asset(data.music?.file);
if (msrc) {
  const full = data.music.volume ?? 0.6;
  const duck = data.music.duckTo ?? 0.35;
  const pts = [{ t: 0, v: 1 }];
  for (const [a, b] of voWindows) {
    pts.push({ t: r2(Math.max(0, a - 0.3)), v: 1 }, { t: a, v: duck }, { t: b, v: duck }, { t: r2(b + 0.3), v: 1 });
  }
  const auto = esc(JSON.stringify({ version: 1, lanes: [{ target: "volume", points: pts }] }));
  music = `<audio id="music" class="clip" src="${msrc}" data-start="0" data-duration="${total}" data-media-start="${data.music.in ?? 0}" data-track-index="2" data-volume="${full}" data-fade-in="${data.music.fadeIn ?? 1}" data-fade-out="${data.music.fadeOut ?? 2}" data-automation="${auto}"></audio>`;
}

const badgeText = esc(onScreen(fill(data.badge), "badge"));
const badge = badgeText && data.badgeOn?.includes(cutName)
  ? `<div id="badge" class="clip" data-start="0" data-duration="${total}" data-track-index="5"><span id="badge-in">${badgeText}</span></div>`
  : "";

const css = readFileSync(join(ROOT, "video/edit/look.css"), "utf8");
const html = `<!doctype html>
<!-- MADE BY scripts/video-build.mjs FROM video/edit/videos.json. Do not edit here: edit the JSON and build again. -->
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${W}, height=${H}" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
${css}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${W}" data-height="${H}" data-fps="${FPS}">
${hosts.join("\n")}
${badge}
${music}
${sounds.join("\n")}
</div>
<script>
const tl = gsap.timeline({ paused: true });
${badge ? `tl.fromTo("#badge-in",{opacity:0,y:-20},{opacity:1,y:0,duration:0.4},0.3);` : ""}
window.__timelines["main"] = tl;
</script>
</body>
</html>`;
writeFileSync(join(OUT, "index.html"), html);
for (const f of ["hyperframes.json", "meta.json"]) {
  const p = join(OUT, f);
  if (!existsSync(p)) {
    writeFileSync(
      p,
      f === "meta.json"
        ? JSON.stringify({ id: `check-twice-${cutName}`, name: `Check Twice ${cutName}` })
        : JSON.stringify({ $schema: "https://hyperframes.heygen.com/schema/hyperframes.json", paths: { blocks: "compositions", components: "compositions/components", assets: "assets" }, media: { autoProxy: true } }, null, 2),
    );
  }
}

console.log(`\n${cutName}: ${cut.length} scenes. ${total} s total. badge ${version || "(none)"}\n`);
console.log(timings.join("\n"));
if (process.argv.includes("--ready") && waiting.length) console.log(`\nLeft out until filmed: ${waiting.join(" ")}`);
if (missing.length) console.log(`\nStill to record or find (shows a placeholder):\n  ${[...new Set(missing)].join("\n  ")}`);
const limit = data.maxSeconds?.[cutName];
if (limit && total > limit) problems.push(`${cutName} is ${total} s. The limit is ${limit} s`);
if (problems.length) {
  console.error(`\nFix before render:\n  ${problems.join("\n  ")}`);
  process.exit(2);
}
console.log(`\nNext: cd video/out/${cutName} && npx --yes hyperframes@0.10.46 check`);
