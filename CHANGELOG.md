# Changelog

## v1.1.0 "Show your working" - 2026-12-13

The two v1 leftovers, so judges and testers can see the proof before v2 changes the look.

**Shipped**
- 📜 /learned page: version timeline (what shipped, what drove it, link to the release) and a "You said, we changed" list that stays empty until a real tester says something (#9)
- 🧑‍⚖️ README "For judges" table: each of the 100 points mapped to a link you can click, plus run steps, routes and privacy (#10)

**Numbers:** 108 tests passing. Eval unchanged from v1.0.0.

**Checks passed locally:** / 200, /learned 200, /api/health 200, /api/turns 200 and clean, POST /api/brain returns a verdict, no sideways scroll at 375px, build, lint, tests.

**Still pending (need live setup):** keys in .env.local, Vercel deploy, Linq webhook, Merry Shipmas tracking and /u.js.

## v1.0.0 "First seal" - 2026-12-13

The scam checker you text, with its companion page. Everything below runs locally with no keys.

**Shipped**
- 🎨 Wax Seal theme: evergreen and snow, red/amber/green verdicts with AA-checked text, Fraunces + Inter (#1)
- 🏠 Companion page above the fold: "Don't click it. Text it.", 3-bubble iMessage preview, START button (greyed until the Linq number is set), two promises (#2)
- 🧪 Try it here: paste or tap one of five sample scams, get the verdict card from POST /api/brain (#3)
- 🔏 Seal stamp on every verdict: drop, squash and ring in ~400ms; fade for reduced motion; no screen ever says "safe" (#4)
- 👪 Numbered follow-ups: 1 / YES warn my family, 2 report it (Scamwatch summary, 7226, ReportCyber), 3 find the real number; START welcomes with a link-free sample (#5)
- 🛡 Prompt-injection guard: forwarded text fenced as data, fixed JSON schema for LLM output, injection attempts are a red flag (#6)
- 🚦 Rate limits: 20 checks/hour per hashed sender, 30/hour per IP on /api/brain (#7)
- 📊 Eval set: 30 labelled AU messages and `npm run eval` (#8)
- Earlier on main: rule-based brain, optional OpenAI layer, Linq webhook (Standard Webhooks signature, 300s replay guard, dedupe, fast 200 ack), HMAC-SHA256 sender IDs, redacted 5-turn /api/turns, no links in the first reply

**Numbers:** 99 tests passing. Eval (rule layer, 30 messages): caught 100% precision / 77.8% recall; flagged 94.4% / 94.4%.

**Daily checks passed locally:** / 200, /api/health 200, /api/turns 200 and clean, POST /api/brain returns a verdict, 375px layout, build, lint, tests, eval.

**Pending (need live setup):** judge flow on a real iPhone, Vercel HTTPS, Linq number live on the START button, Merry Shipmas ingest (hashed_person_id) and /u.js, /learned page, README "For judges" table.

## v0 - 2026-12-13: project scaffold

## v0.1 - 2026-12-13: scam-check brain (rule layer + optional OpenAI layer), WARN/REAL/REPORT/HELP replies, POST /api/brain, tests

## v0.2 - 2026-12-13: Linq webhook (Standard Webhooks signature, 300s replay guard, dedupe), replies via Linq API, hashed senders, redacted 5-turn /api/turns, docs/SETUP.md

## v0.2.1 - 2026-12-13: no placeholder SMS button (shows only once LINQ_PHONE_E164 is set); "would send" log when LINQ_API_KEY is missing; tests that a retried webhook replies once with the verdict once

## v0.2.2 - 2026-12-13: first reply in each chat (and START/HELP) has no links or domains, per Linq go-live rules; sandbox number in SETUP

## v0.2.3 - 2026-12-13: fake ATO/myGov/Centrelink refund or debt texts with non-gov links are NAUGHTY; short links (bit.ly, tinyurl...) are a red flag

## Eval v1 - 2026-12-13 (rule layer, 30 messages: 18 scam, 12 real)
- Caught (NAUGHTY): precision 100.0%, recall 77.8% (TP 14, FP 0, FN 4, TN 12)
- Flagged (NAUGHTY or NOT SURE): precision 94.4%, recall 94.4% (TP 17, FP 1, FN 1, TN 11)
- Misses to fix next: "bank fraud team, reply with the code" (NICE), new-payee and fake-order alerts (NOT SURE), crypto investment (NOT SURE); false alarm: a real "Hi Mum, pick me up" text (NOT SURE).
