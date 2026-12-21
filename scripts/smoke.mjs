// Smoke test for a running Check Twice (local or live). The Linq and judging rules, in one pass.
// Run:  BASE=https://check-twice.vercel.app node scripts/smoke.mjs      (default http://localhost:3000)
// Exits 1 if anything fails. Sends nothing to Linq. It only reads pages and POSTs test text to /api/brain.
const BASE = (process.env.BASE ?? "http://localhost:3000").replace(/\/$/, "");
const PAGES = ["/", "/chat", "/progress", "/trust", "/wall", "/learned", "/api/health", "/api/turns", "/api/counts"];
let failed = 0;
const ok = (pass, name, extra = "") => { console.log(`${pass ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); if (!pass) failed++; };
const timed = async (url, init) => { const t = Date.now(); const res = await fetch(url, init); const body = await res.text(); return { res, body, ms: Date.now() - t }; };

for (const p of PAGES) {
  const { res, body, ms } = await timed(BASE + p).catch((e) => ({ res: { status: 0 }, body: String(e), ms: 0 }));
  ok(res.status === 200, `GET ${p} is 200`, `${ms} ms`);
  ok(ms < 2000, `GET ${p} under 2 s`);
  if (!p.startsWith("/api")) ok(!/<input[^>]+type="(password|email)"|\bsend (me )?(a )?code\b|sign in (to|with) (continue|try|google)|log in to continue/i.test(body), `${p} has no sign in wall`); // a real wall asks for a password, an email or a code. The words "No sign in" are fine
}
const home = await timed(BASE + "/");
ok(/sms:\+?16505319005/.test(home.body.replace(/&amp;/g, "&")), "Home has the sms: START button for +1 650 531 9005");
ok(!/app\.merryshipmas\.com\/try/.test(home.body), "Home never links to the Merry Shipmas sign in page");

const turns = await timed(BASE + "/api/turns");
ok(!/\+?\d[\d\s().-]{8,}\d|[\w.+-]+@[\w-]+\.\w+/.test(turns.body.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, "")), "/api/turns shows no phone numbers or emails");
ok(!/"verdict":"NICE"[^}]*"text":"[^"]*(gift card|bitcoin|zelle|wire)/i.test(turns.body), "/api/turns shows no money scam marked NICE");

const ask = (text, last) => timed(BASE + "/api/brain", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, ...(last ? { last } : {}) }) }).then((r) => ({ ...r, json: JSON.parse(r.body) }));
const CASES = [
  ["investor pitch", "Hi i am speeking with you as i heard you were an astute investor. I have limited spaces in a venture that will quadruple your money in 2 months. Are you interested?", "NAUGHTY"],
  ["sink phone money ask", "Hi love, my phone fell in the sink so I am using a friend handset, could you move 450 pounds to this sort code and account before the landlord charges me, please do not ring my old number.", "NAUGHTY"],
  ["gift card prize", "Congratulations! You won a $500 gift card prize. Claim now", "NAUGHTY"],
  ["Dinner at 7?", "Dinner at 7?", "NICE"],
];
for (const [name, text, want] of CASES) {
  const r = await ask(text);
  ok(r.json.verdict === want, `/api/brain ${name} is ${want}`, `${r.ms} ms`);
  ok(r.ms < 15000, `/api/brain ${name} replies under 15 s`);
  ok(!/\bsafe\b/i.test(r.json.reply ?? ""), `/api/brain ${name} never says safe`);
}
const stop = await ask("STOP");
ok(stop.json.command === "OPTOUT", "STOP is an opt out, not a verdict");
const unread = await ask("KNOWN", { verdict: "NOT_SURE", scam_type: "none", unread: true });
ok(unread.json.verdict === "NOT_SURE", "KNOWN on an unreadable message stays NOT SURE");

const forged = await timed(BASE + "/api/linq/webhook?version=2026-02-03", { method: "POST", headers: { "content-type": "application/json", "webhook-id": "x", "webhook-timestamp": String(Math.floor(Date.now() / 1000)), "webhook-signature": "v1,AAAA" }, body: "{}" });
ok(forged.res.status === 401, "a forged webhook is 401");
console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
process.exit(failed ? 1 : 0);
