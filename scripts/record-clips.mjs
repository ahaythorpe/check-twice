// Records the phone clips for the videos from the live site (v3.16.7). It
// drives a real Chrome at 390 x 844 and saves to video/clips/. Nothing is
// typed over or mocked: what you see is what the site did.
//
//   node scripts/record-clips.mjs              every clip
//   node scripts/record-clips.mjs d-guide      only the names that match
//   SITE=http://localhost:3000 node scripts/record-clips.mjs
//
// Needs Google Chrome and FFmpeg. Clips from a phone (iMessage) are still filmed by hand.
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const SITE = process.env.SITE ?? "https://check-twice.vercel.app";
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const only = process.argv.slice(2);
const OUT = "video/clips";
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tmp = mkdtempSync(join(tmpdir(), "clips-"));

// ---------- a small Chrome driver ----------
const port = 9500 + Math.floor(Math.random() * 400);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${join(tmp, "chrome")}`, "--hide-scrollbars", "--no-first-run", "about:blank"], { stdio: "ignore" });
let ws;
for (let i = 0; i < 60 && !ws; i++) {
  try {
    const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    ws = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
  } catch {
    await sleep(200);
  }
}
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
let frames = [];
let filming = false;
const send = (method, params = {}) => new Promise((r) => (waiting.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) return waiting.get(d.id)?.(d.result ?? d);
  if (d.method !== "Page.screencastFrame") return;
  if (filming) {
    const f = join(tmp, `${String(frames.length).padStart(5, "0")}.jpg`);
    writeFileSync(f, Buffer.from(d.params.data, "base64"));
    frames.push([f, d.params.metadata.timestamp]);
  }
  send("Page.screencastFrameAck", { sessionId: d.params.sessionId });
};
const js = async (code) => {
  const r = await send("Runtime.evaluate", { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? "page error");
  return r.result?.value;
};
await send("Page.enable");
await send("Emulation.setFocusEmulationEnabled", { enabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

// ---------- things a hand does ----------
let pre;
async function open(path = "/", { country = "AU", scene = "globe", calm = false } = {}) {
  if (pre) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: pre });
  pre = (await send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("nn-theme","${country}");localStorage.setItem("nn-country","${country}");localStorage.setItem("nn-scene","${scene}");localStorage.setItem("nn-met-elf","1");localStorage.setItem("nn-fun","${calm ? 0 : 1}");sessionStorage.clear()` })).identifier;
  await send("Page.navigate", { url: "about:blank" });
  await send("Page.navigate", { url: SITE + path });
  await sleep(4500);
  await js(`const s=document.createElement("style");s.textContent="[data-ask-elf]{visibility:hidden}";document.head.append(s);const d=document.createElement("i");d.id="tapdot";d.style.cssText="position:fixed;z-index:999;width:44px;height:44px;margin:-22px;border-radius:50%;background:rgb(255 255 255/.5);border:3px solid #13233d;opacity:0;pointer-events:none;transition:opacity .2s";document.body.append(d)`);
}
const find = (sel, text) => `[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.checkVisibility()&&(${JSON.stringify(text ?? "")}===""||e.textContent.trim().includes(${JSON.stringify(text ?? "")})))`;
async function tap(sel, text) {
  const [x, y] = await js(`const el=${find(sel, text)};let r=el.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight-20){el.scrollIntoView({block:"center",behavior:"instant"});r=el.getBoundingClientRect()}const x=r.left+r.width/2,y=r.top+r.height/2;const d=document.getElementById("tapdot");d.style.left=x+"px";d.style.top=y+"px";d.style.opacity=1;setTimeout(()=>d.style.opacity=0,450);return [x,y]`);
  await sleep(200);
  for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
}
const glide = (sel, at = 0.5, ms = 900) => js(`const e=document.querySelector(${JSON.stringify(sel)}),r=e.getBoundingClientRect(),f=scrollY,t=f+r.top-innerHeight*${at}+(${at}===0.5?r.height/2:0),s=performance.now();await new Promise(d=>{(function k(n){const p=Math.min(1,(n-s)/${ms}),q=p<.5?2*p*p:1-(2-2*p)**2/2;scrollTo({top:f+(t-f)*q,behavior:"instant"});p<1?requestAnimationFrame(k):d()})(s)})`);
const jump = (sel, at) => glide(sel, at, 1);
const type = (sel, words) => js(`const t=document.querySelector(${JSON.stringify(sel)});Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set.call(t,${JSON.stringify(words)});t.dispatchEvent(new Event("input",{bubbles:true}))`);
const until = async (code, ms = 12000) => {
  for (let t = 0; t < ms; t += 150) {
    if (await js(`return Boolean(${code})`)) return;
    await sleep(150);
  }
  throw new Error(`never happened: ${code}`);
};
const landed = () => until(`document.querySelector("[data-do-now]")`);
const verdict = () => js(`return document.querySelector(".scroll h3")?.previousElementSibling?.innerText ?? ""`);
async function expectVerdict(word) {
  const got = await verdict();
  if (!got.includes(word)) throw new Error(`expected ${word} and got "${got}". Do not film this: it is a bug to fix first`);
}
async function check(words) {
  await type("#chat-msg", words);
  await tap("button[aria-label=Send]");
  await landed();
}
const sample = (label) => tap("[aria-label='Sample scams'] button[data-sample]", label);

async function film(name, act) {
  frames = [];
  filming = true;
  await send("Page.startScreencast", { format: "jpeg", quality: 88, maxWidth: 780, maxHeight: 1688 });
  await act();
  filming = false;
  await send("Page.stopScreencast");
  const list = frames.map(([f, t], i) => `file '${f}'\nduration ${(i + 1 < frames.length ? Math.max(0.005, frames[i + 1][1] - t) : 0.4).toFixed(3)}`).join("\n") + `\nfile '${frames.at(-1)[0]}'\n`;
  writeFileSync(join(tmp, "list.txt"), list);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(tmp, "list.txt"), "-vf", "fps=30,scale=780:1688:force_original_aspect_ratio=increase,crop=780:1688", "-c:v", "libx264", "-crf", "20", "-g", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${OUT}/${name}.mp4`]);
  for (const [f] of frames) rmSync(f, { force: true });
}
async function still(name) {
  const s = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(s.data, "base64"));
}
const toCard = () => jump(".scroll", 0.02);

// ---------- the clips ----------
const SHANE = "Hi i am speeking with you as i heard you were an astute investor. I have limited spaces in a venture that will quadruple your money in 2 months. Are you interested?";
const BONUS = "💰 Please Confirm Your €8973.39 Bonus Immediately\n✅ You're Approved! ✅\nCongratulations! 🎉 You've been selected for a **FREE chance to win €8973.39**! 💰\n🎉 Free Bonus Alert! 🎉\nYou have an **unclaimed bonus** waiting for you! Confirm now to unlock your €8973.39 prize opportunity!\n📝 Please confirm your bonus receipt below 📝\nPayment Confirmation\nYou have received a direct deposit";
const FAKE_GOV = "From: myGov <myGov@cbboxing.com>\nSubject: You have a new message\n\nYou have a new tax message from the ATO in your myGov inbox. Please review it today.";
const COURIER = `Parcel Delivery Alert. We attempted to drop off your parcel on 3 December but couldn't leave it as someone was required to sign for the delivery. https://aramex-en.qpon/com.au Send "Y" to receive the link. Your item will stay at the depot for one business day.`;
const REAL_GOV = "myGov: You have a new message in your Inbox. Go to my.gov.au to read it.";
const SAGAWA = "Sagawa Express. Your parcel could not be delivered. Please pay $10 for return parcel.";
const NICE = ["Dinner at 6? I'll bring dessert", "Reminder: your dentist appointment is Tues 10am. Reply Y to confirm", "Our boxing day sale starts Friday. See you in store"];
const REGIONS = { au: "AU", us: "US", uk: "UK", other: "OTHER" };

async function guideTo(steps) {
  await sleep(1500); // the card unfurls first
  await jump("[data-elf-plan]", 0.12);
  await tap("[data-ask-plan]");
  await sleep(500);
  await tap("[data-answer=no]");
  await sleep(500);
  await tap("[data-answer=no]");
  await until(`document.querySelector("[data-step-done]")`);
  for (let i = 0; i < steps; i++) {
    await sleep(450);
    await glide("[data-current]", 0.5, 250);
    await tap("[data-step-done]");
  }
}

const clips = {
  // Flip through the four Christmas themes on the home page.
  "d-themes": async (n) =>
    (await open("/", { scene: "" }),
    await film(n, async () => {
      await sleep(400);
      for (const id of await js(`return [...document.querySelectorAll(".fun-top [data-scene-card]")].map((e)=>e.dataset.sceneCard)`)) {
        await tap(`.fun-top [data-scene-card=${id}]`);
        await sleep(950);
      }
    })),
  // The first screen of the site: the slogan and the three iMessage steps (Bella. 20 Dec: the demo began mid way with no opening).
  "d-open": async (n) => (await open(), await film(n, async () => (await sleep(1700), await glide("#scan-top", 0.1, 2200), await sleep(1500)))),
  // Starts on the fresh phone, then the check: the first look shows at once and the card lands (Bella. 20 Dec: it began half way through the welcome).
  "d-paste": async (n) => (await open(), await jump("#scan-top", 0.12), await js(`const l=document.querySelector("[role=log]");if(l)l.scrollTop=0`), await film(n, async () => (await sleep(1500), await sample("Parcel fee"), await sleep(3600)))),
  // The camera button and a real upload: the made up myGov email goes in as a photo and the Elf reads it (Bella. 21 Dec).
  "d-photo": async (n) => {
    await open("/chat");
    await js(`document.querySelector("[data-elf-phone]").scrollIntoView({block:"center",behavior:"instant"})`);
    await send("Page.setInterceptFileChooserDialog", { enabled: true });
    await film(n, async () => {
      await sleep(900);
      await tap("[data-upload]");
      await sleep(700);
      const { root } = await send("DOM.getDocument");
      const { nodeId } = await send("DOM.querySelector", { nodeId: root.nodeId, selector: "#chat-photo" });
      const t = Date.now();
      await send("DOM.setFileInputFiles", { nodeId, files: [resolve("public/examples/fake-mygov-email.jpg")] });
      await until(`[...document.querySelectorAll("[role=log] p")].some((e)=>e.innerText.includes("NAUGHTY: reject"))`, 20000);
      console.log(`        NAUGHTY ${((Date.now() - t) / 1000).toFixed(1)} s after the upload`);
      await sleep(9000);
    });
    await send("Page.setInterceptFileChooserDialog", { enabled: false });
  },
  "d-inspect": async (n) => (await open(), await jump("#scan-top", 0.12), await sample("Parcel fee"), await film(n, async () => await sleep(1500))),
  // The verdict card from its top: the stop line and NAUGHTY first, then what to do, then the reasons and the score.
  // The check runs before filming so the clip starts on the card and matches the words (Bella. 19 Dec).
  "d-verdict": async (n) => (await open(), await jump("#scan-top", 0.12), await sample("Parcel fee"), await landed(), await sleep(2500), await jump("[data-verdict-at]", 0.03), await film(n, async () => (await sleep(3200), await glide("[data-do-now]", 0.1, 1400), await sleep(2600), await glide("[data-score-meter]", 0.3, 1300), await sleep(2000)))),
  "d-bonus-after": async (n) => (await open(), await jump("#scan-top", 0.12), await film(n, async () => (await check(BONUS), await expectVerdict("NAUGHTY"), await sleep(3000)))),
  "bonus-after": async (n) => (await open(), await check(BONUS), await expectVerdict("NAUGHTY"), await sleep(2500), await toCard(), await still(n)),
  "d-samples": async (n) =>
    (await open(),
    await film(n, async () => {
      for (const s of ["Parcel fee", "Hi Mum", "Toll fine"]) {
        await jump("#scan-top", 0.12);
        await sample(s);
        await until(`!document.querySelector("[data-do-now]")`, 1500).catch(() => undefined);
        await landed();
        await sleep(1500);
      }
    })),
  "d-nice": async (n) =>
    (await open(),
    await jump("#scan-top", 0.12),
    await film(n, async () => {
      for (const t of NICE) {
        await jump("#scan-top", 0.12);
        await check(t);
        await expectVerdict("NICE");
        await sleep(1700);
      }
    })),
  "d-mygov-real": async (n) => (await open(), await check(REAL_GOV), await expectVerdict("NICE"), await sleep(2500), await toCard(), await still(n)),
  "d-mygov-fake": async (n) => (await open(), await check(FAKE_GOV), await expectVerdict("NAUGHTY"), await sleep(2500), await toCard(), await still(n)),
  "shane-investor-after": async (n) => (await open(), await check(SHANE), await expectVerdict("NAUGHTY"), await sleep(2500), await toCard(), await still(n)),
  "sagawa-after": async (n) => (await open(), await check(SAGAWA), await expectVerdict("NAUGHTY"), await sleep(2500), await toCard(), await still(n)),
  "delia-courier-after": async (n) => (await open(), await check(COURIER), await expectVerdict("NAUGHTY"), await sleep(2500), await toCard(), await still(n)),
  "d-calm": async (n) =>
    (await open(), await film(n, async () => (await sleep(1200), await tap("[data-fun-switch]"), await sleep(2600)))),
  "ask-elf": async (n) =>
    (await open(),
    await js(`document.querySelector("style:last-of-type")?.remove()`),
    await film(n, async () => {
      await sleep(400);
      await js(`document.querySelector("[data-ask-elf]").click()`);
      await sleep(2600);
      await tap("[data-elf-helper] button", "I paid");
      await sleep(1400);
      await tap("[data-elf-helper] input[type=checkbox]");
      await sleep(1200);
      await js(`document.querySelector("[data-ask-panel] [data-show-me]").scrollIntoView({block:"center",behavior:"smooth"})`);
      await sleep(900);
      await tap("[data-ask-panel] [data-show-me]");
      await until(`document.querySelector("[data-ask-panel] [data-scene=snatch]")`);
      await js(`document.querySelector("[data-ask-panel] [data-scene=snatch]").scrollIntoView({block:"center",behavior:"smooth"})`);
      await sleep(6500);
    })),
  "unknown1-after": async (n) => {
    await open("/chat");
    for (const t of ["Congratulations! You have been selected for a reward", "Unknown. 1"]) {
      await type("#chat-msg", t);
      await sleep(200);
      await tap("button[aria-label=Send]");
      await sleep(7500);
    }
    if (!(await js(`return [...document.querySelectorAll("[role=log] p")].at(-1).innerText.includes("NAUGHTY")`))) throw new Error("Unknown. 1 is not NAUGHTY");
    await still(n);
  },
  "4-buttons-after": async (n) => (await open("/", { calm: true }), await still(n)),
  "a2-web-step": async (n) => (await open(), await sample("Parcel fee"), await landed(), await guideTo(1), await sleep(600), await still(n)),
  "plan-390": async (n) => (await open(), await sample("Parcel fee"), await landed(), await sleep(1500), await jump("[data-elf-plan]", 0.12), await sleep(900), await still(n)),
  "step-390": async (n) => (await open(), await sample("Parcel fee"), await landed(), await guideTo(2), await sleep(600), await still(n)),
  "d-mail": async (n) => (await open(), await sample("Parcel fee"), await landed(), await sleep(1500), await jump("[data-workshop]", 0.3), await film(n, async () => (await sleep(600), await tap("button[data-workshop]"), await sleep(900), await glide(".workshop", 0.5, 600), await sleep(5500)))),
  "d-guide": async (n) => (await open(), await sample("Parcel fee"), await landed(), await sleep(1500), await jump("[data-elf-plan]", 0.12), await film(n, async () => (await sleep(600), await guideTo(3), await sleep(900)))),
};
for (const [k, c] of Object.entries(REGIONS)) {
  // The catch: every step is done and the net comes down on that region's villain.
  clips[`d-caught-${k}`] = async (n) => (await open("/", { country: c }), await sample("Parcel fee"), await landed(), await js(`document.querySelectorAll("#scan-top details").forEach((d)=>(d.open=true))`), await guideTo(4), await sleep(500), await glide("[data-current]", 0.5, 250), await film(n, async () => (await tap("[data-step-done]"), await until(`document.querySelector("[data-caught]")`), await glide("[data-caught]", 0.5, 300), await sleep(3600))));
  // Where are you? one tap and the villains change.
  clips[`d-region-${k}`] = async (n) =>
    (await open("/", { country: c === "AU" ? "UK" : "AU", scene: "" }),
    await film(n, async () => {
      await sleep(300);
      await tap(".fun-top [data-country-question] > summary");
      await sleep(600);
      await tap(`.fun-top [data-theme-chip=${c}]`);
      await sleep(900);
      await tap(".fun-top [data-country-question] > summary");
      await sleep(1600);
    }));
}
clips["catch-frames-390"] = async (n) => execFileSync("ffmpeg", ["-v", "error", "-y", "-sseof", "-0.5", "-i", `${OUT}/d-caught-au.mp4`, "-frames:v", "1", `${OUT}/${n}.png`]);

const failed = [];
for (const [name, go] of Object.entries(clips)) {
  if (only.length && !only.some((o) => name.includes(o))) continue;
  try {
    await go(name);
    console.log(`ok      ${name}`);
  } catch (e) {
    failed.push(name);
    console.log(`FAILED  ${name}: ${e.message.split("\n")[0]}`);
  }
}
ws.close();
chrome.kill();
await sleep(400);
rmSync(tmp, { recursive: true, force: true });
process.exit(failed.length ? 1 : 0);
