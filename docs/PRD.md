# Check Twice PRD (Linq spec, Next.js)

Dec 13, 2026 · solo build by Jay (Arabella Haythorpe)

Check Twice is a scam second opinion you text: forward a weird message to the Check Twice iMessage number and get a verdict in under 15 seconds, then a follow-up that finishes the job. Built on Next.js on Vercel for the Linq "One Text Away" challenge. Solo build: Jay owns everything, with Claude Code as the coding agent.

## Product

- **Problem:** parents and older adults get fake parcel fees, toll fines and "Hi Mum, new number" texts. They don't want an app; they want to ask someone.
- **User:** an everyday iPhone user in Australia, plus the family member who usually gets asked "is this real?".
- **One job:** forward the weird message, get NAUGHTY / NICE / NOT SURE with 3 reasons, then finish the job: warn the family, report it, or check the real number.
- **Hook:** "Don't click it. Text it."

**Judge test (must pass every time):** a judge opens the page with no login, taps the one-tap START button, sends 2 to 4 messages and gets each reply in under 15 seconds.

1. Judge taps "Text START" and gets a welcome plus a sample scam to try.
2. Judge forwards a scam text and gets a sealed verdict with 3 reasons.
3. Check Twice offers the follow-up: "Want me to write a warning for your family group?"
4. Judge replies "yes" and gets a ready-to-forward warning.

## Linq spec fit

Every item on Linq's "What you need to submit" list and Merry Shipmas's "What we track" list, with where it lives in Check Twice. The Linq prize needs a working integration; a simulation alone does not qualify, and the video is optional.

| Requirement | Tracked signal | Where it lives | Owner |
| --- | --- | --- | --- |
| Page opens with no sign-in; / and /api/health return 200 over HTTPS | companion\_url\_http\_200 | Vercel; /api/health returns {ok:true} | Jay |
| Linq number saved in Merry Shipmas; one-tap START button above the fold | linq\_phone\_e164 | Home hero button: sms:+1...?&body=START | Jay |
| Real user completes the task in iMessage | channel:linq | POST /api/linq/webhook to verdict to reply | Jay |
| 5 live turns with no personal details | sanitized\_turns\_mirror | GET /api/turns | Jay |
| Judges test replies online | (judge test) | POST /api/brain and a "Try it here" box on the page | Jay |
| HMAC-SHA256 sender IDs; hashed\_person\_id on channel linq for real inbound only | hashed\_person\_id | Server hash u\_<24 hex>; POST to app.merryshipmas.com/api/v1/public/users with MS\_INGEST\_KEY | Jay |
| /u.js on the public page | (visitor tracking) | Script tag in the root layout | Jay |
| Replies fast enough for judges (under 15 seconds) | median\_reply\_latency\_ms | Typing indicator at once; verdict target under 6 s | Jay |
| 1+ version, give 2, get 2, log 1 feedback change by Sat 19 Dec 23:59 PT | versions\_shipped, peer\_feedback\_gate\_221 | /learned page, GitHub releases | Jay |
| Optional first payment | first\_dollar\_verified | "Tip the Elves" link (Stripe payment link, no code) | Jay |

Outside users, peer testers and People's Choice voters are counted separately. Only real outside texters earn the 20 user points.

### Judges' 30-second test (from the Linq brief)

| Time | Step | Must happen |
| --- | --- | --- |
| 0 to 5 s | Open companion URL | HTTP 200 at once, no login wall or OAuth modal |
| 5 to 10 s | Tap the sms: START button | sms:+1...?&body=START starts the thread (avoids Error 2008) |
| 10 to 25 s | Send 1 real follow-up | Check Twice finishes the work in under 15 s |
| 25 to 30 s | Live demo | Redacted 5-turn mirror and /api/brain work |

What judges look for: "feels like texting a sharp human operator in iMessage that runs real work behind the scenes (API calls, state, confirmations) and finishes the job in 2-4 crisp messages under 15 seconds."

### What can disqualify Check Twice

- An echo bot or thin Q&A wrapper with no real workflow. Our answer: the follow-up finishes a job (family warning, report text, real number).
- A dead number or broken webhook: 4xx/5xx, failing the whsec\_ Standard Webhooks 300-second replay guard, or hanging over 60 s.
- Any login wall, OAuth gate or card prompt blocking the START button or the live mirror.
- Raw phone numbers, emails or personal data on /api/turns.
- Fake or bot traffic sent to /api/v1/public/users.
- Never ask for a phone number in a web form: sandbox numbers can't text first (Error 2008).

### Build rules from the brief

1. **Merry Shipmas MCP first:** connect it at [app.merryshipmas.com/mcp](https://app.merryshipmas.com/mcp) and call ms\_next\_step before building and again before submitting.
2. **Copy the official example:** start from [linq-team/ai-agent-example](https://github.com/linq-team/ai-agent-example) and the [Linq iMessage docs](https://docs.linqapp.com/channel/imessage/llms.txt).
3. **Local test with no credentials first:** "Forward this AusPost text" returns NAUGHTY with 3 reasons; the same event sent twice is handled once. Show the passing test before connecting Linq.
4. **Test line before your own number:** npx @linqapp/cli gives a shared line; register for the live number at [linqapp.com/s/events/merry-shipmas](https://linqapp.com/s/events/merry-shipmas) (sandbox runs 11 Dec 2026 to 1 Jan 2027 PT, so it covers judging).
5. **Tracking:** get the snippet and MS\_INGEST\_KEY from My Project > Connect your app. Keep it separate from the Linq key, on the server only. Send only verified, deduplicated inbound from real users. Mock tracking in tests. A tracking failure must never block a reply.
6. **Never log raw numbers or message text.** Never paste keys in chat; put them in Vercel env.
7. **Real replies only after you text first** and switch real replies on yourself.

## Core flows

**iMessage (the main flow)**

1. User taps "Text START" on the page; iMessage opens with START typed in.
2. Check Twice replies: welcome, one line on what to send, and "Try it: forward me any weird text."
3. User forwards a message. Typing indicator shows at once.
4. Reply: sealed verdict (NAUGHTY / NICE / NOT SURE), 3 short reasons, one "what to do now" line.
5. Follow-up that finishes the job, offered as numbered options: "1 Warn my family  2 Report it  3 Find the real number".
6. User replies 1, 2 or 3 and gets the finished thing: a forwardable family warning, the official reporting link (Scamwatch / ReportCyber) with a pre-filled summary, or the company's official contact page.

**Web (for judges and people on Android)**

- "Try it here" box on the home page calls POST /api/brain and shows the same verdict card, plus the START button.
- Live strip of the last 5 turns from /api/turns, so judges see real use.

**Rules for every reply:** never say "safe" (NICE = "No red flags found"); never open links; no links in the first message; under 3 short bubbles per reply.

## Stack and routes

Next.js (App Router) on Vercel, built with Claude Code. Postgres on Vercel (Neon) or Supabase, whichever is quicker to set up on day 1. One LLM call per verdict with JSON output.

| Route | Method | What it does |
| --- | --- | --- |
| / | GET | Companion page: START button, Try it box, live turns, counters |
| /api/health | GET | Returns 200 {ok:true} with no database call |
| /api/linq/webhook | POST | Linq inbound: verify, dedupe, verdict, reply |
| /api/brain | POST | Judge test: text in, same verdict JSON out (no Linq send) |
| /api/turns | GET | Last 5 live turns, personal details removed |
| /learned | GET | Version timeline with tester notes |
| /wall | GET | This week's naughty list from real checks |

**Tables:** turns (id, created\_at, hashed\_person\_id, channel, inbound\_clean, verdict, scam\_type, reply, latency\_ms), feedback (id, created\_at, turn\_id, text), events (event\_id, received\_at) for dedupe.

**Secrets (Vercel env):** LINQ\_API\_KEY, LINQ\_WEBHOOK\_SECRET, HASH\_SALT, MS\_INGEST\_KEY (separate from the Linq key), LLM key.

## Security

A small, visible security layer that judges can see on a /trust page. Each item ships in one day, is on by v4, and never blocks Jay's UI work. Jay's rule still holds for the UI side: no heavy masking or PDF tools.

| Item | What ships | Done when | Day |
| --- | --- | --- | --- |
| Webhook signature | Verify Linq's webhook signature on every POST to /api/linq/webhook; reject with 401 if it fails | A forged request gets 401 in a test | Mon 14 |
| Replay guard | Standard Webhooks (whsec\_) check: reject events older than 300 s; store event\_id and drop repeats | Re-sending the same event does nothing | Mon 14 |
| Fast ack | Return 200 within 10 s, do the verdict after | No Linq retries in logs | Mon 14 |
| HMAC sender IDs | HMAC-SHA256(phone, HASH\_SALT) as u\_<24 hex>; raw numbers never stored or logged | turns table has no phone numbers | Tue 15 |
| Ingest to Merry Shipmas | POST hashed\_person\_id on channel linq, real inbound only, with MS\_INGEST\_KEY | Platform shows the count | Tue 15 |
| Clean turns | /api/turns strips phone numbers, emails and names with simple patterns before returning | Spot check of 20 turns shows none | Tue 15 |
| Rate limits | Per hashed sender: 20 checks/hour; per IP on /api/brain: 30/hour; friendly "slow down" reply | Load test hits the limit cleanly | Wed 16 |
| Prompt-injection guard | Treat the forwarded text as data only; fixed JSON schema; reject replies that break it | "Ignore your rules" messages still get a verdict | Wed 16 |
| Scam eval | 100 labelled messages (60 scam, 40 real) from Scamwatch examples and team inboxes; score precision and recall each version | Score shown on /learned per version | Thu 17, then daily |
| /trust page | Plain-English list of the above, plus the eval score | Page live | Fri 18 |

**Bounds:** one pull request per row, each merged the same day. No new services, no custom ML model, no dashboards beyond the eval score. If a row slips a day, it drops to "later"; the UI and user work never waits on it.

## Theme: Wax Seal, made in Claude Design

The Wax Seal look stays: evergreen #0F3D2E, snow #FAF7F2, verdict red #C8102E / green #1E8E5A / amber #E0A100, Fraunces headlines, Inter body, 16px rounded cards. Build the companion page and verdict card in Claude Design first, then port to Next.js. Full asset prompts are in the [rubric doc](https://claude.ai/artifact/SkLpD39dvUMA5E4go4xDT3).

### Patterns borrowed from Mobbin

| Pattern | Seen in | Use in Check Twice |
| --- | --- | --- |
| Calm result headline plus one "what to do" card, single retry button | [Starling Scam Intelligence](https://mobbin.com/screens/93e80ddb-4c09-4057-b50e-562564436041) | NICE verdict: "No red flags found" plus "Still check in the official app" |
| Big icon, one-line warning, clear two-button choice | [Binance scam warning](https://mobbin.com/screens/6d4118f2-2d78-404f-a716-210fa683984d) | NAUGHTY verdict: seal on top, "Delete it" and "Warn my family" |
| Speech-bubble illustration that names the threat | [Cash App scam warnings](https://mobbin.com/screens/1b58d10a-e494-4fb7-a03f-1dcf1c8acdf5) | Hero art: a sample scam bubble getting stamped NAUGHTY |
| Hand-drawn illustration, warm colour, one rule in plain words | [Plenty of Fish safety tips](https://mobbin.com/screens/df433289-f4e7-4eb0-917c-a3bb6658e6df) | /wall tips and empty states with the Krampus mascot |
| Assistant intro: icon, 2 promises with small icons, one "Start chat" button | [Zip's Zia intro](https://mobbin.com/screens/0de02327-ea76-4fb6-8ff0-8b63bc7a5591) | Above-the-fold START card: "Never opens your links" and "Answers in seconds" |
| Chat preview bubbles inside the onboarding card | [ElevenReader](https://mobbin.com/screens/23d3c77d-9d77-4627-ac64-c1cedc9d0c81) | Show a 3-bubble iMessage preview right above the START button |
| Checklist of reasons with a single action | [Zomato report fraud](https://mobbin.com/screens/7e347cae-8ae5-4048-9193-e0d7dc700070) | "Report it" follow-up on the web: tick what happened, get the report text |

### Animations and 3D (craft, 20 points)

The aim is one moment a judge remembers. Keep the page light: / must still return 200 instantly, so 3D loads after the page is visible.

- **Seal stamp:** on every verdict the seal drops, squashes and leaves a ring (Framer Motion, about 400 ms). Reduced-motion users get a fade.
- **3D wax seal on the hero:** make the seal image in ChatGPT, turn it into a 3D model with an image-to-3D tool (Meshy or Tripo), export a GLB under 1 MB, and show it with the model-viewer web component. It slowly turns and tilts toward the cursor or phone.
- **3D mascot and Elf:** same pipeline for the Krampus mascot (/wall) and an Elf (/trust). Use a flat image if the model looks rough.
- **Live turns ticker:** new turns slide in with a small seal pop.
- **Counters:** numbers count up on load.
- **Budget:** 3D lazy-loaded below the hero text, static image placeholder first, total page under 2 MB, Lighthouse performance 90+ on mobile.

## Team and versions

**Jay (solo):** everything: UI, theme, Linq, security table, scam eval, users, /learned, video, submission. Small pull requests with plain titles, one CHECK\_LOG entry per change, a GitHub release per version (the Ghost Fees pattern).

Seven versions, one a day, Sun 13 to Sat 19 Dec (Melbourne). Sun 20 is for the video and submitting before 6:59 PM. Each version is tested by outside people before the next and tied to a named note on /learned.

| Version | Day | UI ships | Security/eval ships | Who tests it |
| --- | --- | --- | --- | --- |
| v1 "First seal" | Sun 13 | Companion page (hero, Try it box, START button placeholder), verdict card with seal stamp, /api/health, /api/brain, /learned stub | Repo setup, env secrets, eval set (first 30 messages) | 2 builders via tester link (Receive 2), 5 family members |
| v2 "Text it" | Mon 14 | Linq live: START, welcome, verdict reply in iMessage; real number on the button; 3-bubble chat preview above the fold | Webhook signature, replay guard, fast 200 ack | 10 outside texters (family group, finance contacts) |
| v3 "Finish the job" | Tue 15 | Follow-ups: 1 warn family, 2 report it, 3 real number; first peer-feedback change shipped (Ship 1) | HMAC IDs, Merry Shipmas ingest, clean /api/turns | 15 outside texters, 2 more builders |
| v4 "Live proof" | Wed 16 | Live turns strip, counters, /u.js, 3D wax seal on the hero | Rate limits, prompt-injection guard | Community group post, 25 texters |
| v5 "Naughty list" | Thu 17 | /wall with real scam counts and 3D Krampus, shareable OG card | Eval score v1 on /learned | Share card in local Facebook and seniors groups |
| v6 "Elves" | Fri 18 | Elf desk preview, /trust page design, fixes from notes | /trust content, eval v2 | Security friends as Elves |
| v7 "Polish" | Sat 19 | Fixes from notes, tip the Elves link, README "For judges" table | Speed pass: median reply under 6 s, final eval | Everyone again; ask outside users for People's Choice votes from Sun 20 |

## Commit and PR plan (the Ghost Fees pattern)

Ghost Fees won with 868 commits and 200+ merged PRs in 10 days. Check Twice targets 700+ commits and 175+ PRs in 7 days. Every commit is real, small and readable; never pad with empty commits.

**How one change becomes proof:** one idea = one branch = one PR with 3 to 6 small commits (the sub-commits) = one CHECK\_LOG entry. Each version ends with a git tag, a GitHub Release and a CHANGELOG entry.

| Version | Commits | PRs | Tag and release | Example PR titles |
| --- | --- | --- | --- | --- |
| v1 | 90 | 22 | v1.0.0 "First seal" | 🎨 Wax Seal colours and fonts · 🔏 Seal stamp animation on verdict · 🩺 /api/health returns 200 |
| v2 | 110 | 28 | v2.0.0 "Text it" | 💬 START button opens iMessage · 🔐 Verify Linq webhook signature · ⏱ Reply within 10 s, verdict after |
| v3 | 110 | 28 | v3.0.0 "Finish the job" | 👪 Warn my family follow-up · 🧂 Hash sender IDs (HMAC-SHA256) · 📝 Fix from peer note: clearer next step |
| v4 | 100 | 25 | v4.0.0 "Live proof" | 📡 Live turns strip · 🧊 3D wax seal, lazy-loaded · 🚦 Rate limit per sender |
| v5 | 100 | 25 | v5.0.0 "Naughty list" | 📋 Naughty list from real checks · 😈 3D Krampus on /wall · 📊 Eval score on /learned |
| v6 | 100 | 25 | v6.0.0 "Elves" | 🧝 Elf desk preview · 🛡 /trust page · 📝 Fix from tester note: bigger START button |
| v7 | 100 | 25 | v7.0.0 "Polish" | ✨ Final polish from notes · 💝 Tip the Elves link · 📖 README: For judges |
| **Total** | **710** | **178** | 7 releases |  |

**Example sub-commits inside one PR** ("🔏 Seal stamp animation on verdict"):

1. 🔏 Add Seal component with red, green, amber variants
2. 🎞 Stamp drop and squash with Framer Motion
3. ♿ Fade instead of stamp for reduced motion
4. 📱 Fix seal size at 375px
5. 📝 CHECK\_LOG: seal stamp, how to test

**Every CHECK\_LOG entry (3 lines):** What changed · How to test · Which note drove it (tester name or "own testing").

**Feedback-to-fix log** (on /learned and in the README; first row is an example):

| Date | Who said it (outside / peer) | Their words | What we changed | PR |
| --- | --- | --- | --- | --- |
| Mon 14 | Peer builder (tester link) | "I didn't know what to do after the red seal" | Added "What to do now" line | #31 |

## Daily checks

Run these every evening before tagging the release.

- [ ] **Judge flow on a real iPhone:** open page with no login, tap START, send 2 to 4 messages, every reply under 15 s
- [ ] **Health:** / and /api/health return 200 over HTTPS
- [ ] **Turns:** /api/turns shows 5 live turns, no phone numbers, emails or names
- [ ] **Brain:** POST /api/brain returns a verdict from the web page
- [ ] **Speed:** median reply latency logged; under 6 s target, never over 15 s
- [ ] **Signals:** hashed\_person\_id sent to Merry Shipmas for real inbound only
- [ ] **Mobile:** page looks right at 375px; Lighthouse mobile 90+
- [ ] **Proof:** tag, GitHub Release, CHANGELOG, CHECK\_LOG and /learned entry done
- [ ] **People:** new outside users counted, notes logged, at least one note turned into a fix
- [ ] **Screenshots:** before/after for the progress video

## Rubric tracker (100 points)

Every action mapped to the points it earns, from the [Builder Rules](https://merryshipmas.com/rules).

| Points | Action | Proof the judge sees |
| --- | --- | --- |
| **40 Progress** (tie-break) | 7 versions shipped, one a day | 7 GitHub Releases, /learned timeline |
|  | 700+ small commits, 175+ PRs with readable titles | Closed PRs list, linked from README |
|  | Every version tied to a named note | Feedback-to-fix log |
|  | Before/after screenshots and journey video | Video on / and /learned |
|  | Eval score rising version to version | Score per version on /learned |
| **20 Works** | Page and /api/health 200, no login | Live link |
|  | Judge flow: 2 to 4 messages, each reply under 15 s | Their own iPhone test |
|  | Linq integration live (no simulation) | Real iMessage replies; /api/turns |
|  | /api/brain for online testing | Try it box |
| **20 Real users** | Outside users text it (not peers, builders or voters) | Merry Shipmas counts hashed\_person\_id; counters on / |
|  | Outreach: family groups, finance contacts, seniors and community groups | Named quotes (with permission) on /learned |
| **20 Memorable** | Seal stamp, 3D seal, "Don't click it. Text it." | First 10 seconds on the page |
|  | /trust page with real security | /trust |
| **Gate (pass/fail)** | Give 2: test 2 other builders' projects for 45 s+ each via the tester link, concrete notes | Merry Shipmas app |
|  | Receive 2: v1 live so 2 builders can test it | Merry Shipmas app |
|  | Ship 1: a version tied to peer feedback, change explained | v3 release notes |
| **People's Choice** ($500) | Ask real users to vote in ASI:One, Sun 20 Dec 08:00 to Wed 23 Dec 23:59 UTC; 3 votes per account; no fake or bought votes | ASI:One |
| **Linq prize** | Working iMessage integration; video optional | Live number |

Judging runs Mon 21 to Wed 23 Dec; keep the Linq number, Vercel and the database live until scores lock Thu 24 Dec 12:00 UTC (11 PM Melbourne).

## Out of scope and open questions

**Out of scope:** logins, PDF or screenshot parsing, heavy data masking, custom ML models, Android app, any feature that blocks UI work.

- [ ] Does the Linq sandbox number stay live through judging? Yes per the brief: the sandbox runs to 1 Jan 2027 PT.
- [ ] Exact webhook signature header and format: check the Linq iMessage docs or run npx @linqapp/cli.
- [x] Team: solo. No teammate is added to Merry Shipmas, the repo or the submission.
- [ ] Is a "tip the Elves" payment worth it for first\_dollar\_verified, or skip?
