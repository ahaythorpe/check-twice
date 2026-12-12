# Check Twice PRD (Linq spec, Next.js)

Dec 13, 2026

Check Twice is a scam second opinion you text: forward a weird message to the Check Twice iMessage number and get a verdict in under 15 seconds, then a follow-up that finishes the job. Built on Next.js on Vercel for the Linq "One Text Away" challenge. Solo entry: Jay is the only person on the submission.

**Timing (rules effective 12 Dec):** the sprint started Sat 12 Dec 03:00 UTC (2 PM Melbourne), so day 1 is already running. Submit closes Sun 20 Dec 07:59 UTC (6:59 PM Melbourne). The rules' framing is "make someone care and pay", so every version should win a real user, and a tip is a bonus (First Dollar badge, recognition only).

**Entry:** Linq as Main; Power-Ups optional: Shelled AI ($700, build proof plus private note) and maybe Luxor Agent Cloud ($400, needs real Luxor Sandbox execution and a card). Pick a community for the Community Cup ($400/$300/$100). Solo entry, so no teammate is added in the app.

## Update 2: Santa's Scam Desk (from v2)

The vibe is "Santa vs the scammers": a challenge everyone can join. Check Twice becomes Santa's Scam Desk, where an Elf detective inspects every forwarded text and stamps it with a wax seal. As with Ghost Fees, the features grow version by version from feedback, mostly in code in the web app, and the design carries the story.

| Feature | What the user sees | First version | Rubric points |
| --- | --- | --- | --- |
| Elf inspects and stamps | In iMessage: "🔎 Elf inspecting..." then a NAUGHTY or NICE seal reply with 3 reasons | v2 | Works 20, Memorable 20 |
| Naughty List wall | Live wall of stamped scams, no personal details, newest sliding in on a parchment scroll | v4 (strip), v5 (full /wall) | Real users 20, Memorable 20 |
| Savings counter | "$X kept from scammers this week": the asked amount from each NAUGHTY text (e.g. $1.99 fee, $150 fine), counted once | v4 | Real users 20, Memorable 20 |
| Family guardian | Add Check Twice to the family group chat; anyone forwards a text and the Elf answers for everyone; "Warn my family" posts a short warning | v3 (warning text), v6 (group chat) | Works 20, Real users 20 |
| Santa vs the scammers | Shareable "I caught one" card with the scam type and the seal; weekly scammer leaderboard on /wall | v5 | Real users 20, Memorable 20 |
| What we learned | Each new feature on /learned with the tester note that caused it | every version | Progress 40 |

The challenge name and description on submission follow this: "Santa's Scam Desk: don't click it, text it. An Elf checks it twice."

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

| Requirement | Tracked signal | Where it lives |
| --- | --- | --- |
| Page opens with no sign-in; / and /api/health return 200 over HTTPS | companion\_url\_http\_200 | Vercel; /api/health returns {ok:true} |
| Linq number saved in Merry Shipmas; one-tap START button above the fold | linq\_phone\_e164 | Home hero button: sms:+1...?&body=START |
| Real user completes the task in iMessage | channel:linq | POST /api/linq/webhook to verdict to reply |
| 5 live turns with no personal details | sanitized\_turns\_mirror | GET /api/turns |
| Judges test replies online | (judge test) | POST /api/brain and a "Try it here" box on the page |
| HMAC-SHA256 sender IDs; hashed\_person\_id on channel linq for real inbound only | hashed\_person\_id | Server hash u\_<24 hex>; POST to app.merryshipmas.com/api/v1/public/users with MS\_INGEST\_KEY |
| /u.js on the public page | (visitor tracking) | Script tag in the root layout |
| Replies fast enough for judges (under 15 seconds) | median\_reply\_latency\_ms | Typing indicator at once; verdict target under 6 s |
| 1+ version, give 2, get 2, log 1 feedback change by Sat 19 Dec 23:59 PT | versions\_shipped, peer\_feedback\_gate\_221 | /learned page, GitHub releases |
| Optional first payment | first\_dollar\_verified | "Tip the Elves" link (Stripe payment link, no code) |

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

## Security: only what Linq requires

Cut to the items the Linq brief checks, so a broken one can't disqualify the entry. Claude Code writes each one from the [official example](https://github.com/linq-team/ai-agent-example); no custom security work beyond this.

| Item | What ships | Done when | Version |
| --- | --- | --- | --- |
| Webhook check | Verify the Standard Webhooks (whsec\_) signature; reject events older than 300 s | A forged request gets 401 | v2 |
| No repeats | Store event\_id; the same event is handled once | Re-sending an event does nothing | v2 |
| Fast ack | Return 200 at once, send the verdict after; never hang over 60 s | No Linq retries in logs | v2 |
| Hashed sender IDs | HMAC-SHA256(phone, HASH\_SALT) as u\_<24 hex>; raw numbers and message text never logged | No phone numbers in the database or logs | v3 |
| Merry Shipmas tracking | Send hashed\_person\_id on channel linq for real inbound only; a tracking failure never blocks a reply | Counter goes up after a real text | v3 |
| Clean turns | /api/turns hides phone numbers and emails with simple patterns | Spot check of the 5 turns shows none | v3 |
| Keys on the server | LINQ\_API\_KEY, LINQ\_WEBHOOK\_SECRET, HASH\_SALT, MS\_INGEST\_KEY only in Vercel env | Nothing secret in the repo | v1 |

Optional only if time is spare: a simple per-sender limit (20 checks an hour) and a one-screen /trust page listing the rows above for the Memorable points.

## Theme: Wax Seal, made in Claude Design

The Wax Seal look stays: evergreen #0F3D2E, snow #FAF7F2, verdict red #C8102E / green #1E8E5A / amber #E0A100, Fraunces headlines, Inter body, 16px rounded cards. Build the companion page and verdict card in Claude Design first, then port to Next.js. Full asset prompts are in the [rubric doc](https://claude.ai/artifact/SkLpD39dvUMA5E4go4xDT3).

### Patterns borrowed from Mobbin

| Pattern | Seen in | Use in Check Twice |
| --- | --- | --- |
| Calm result headline plus one "what to do" card, single retry button | Starling Scam Intelligence | NICE verdict: "No red flags found" plus "Still check in the official app" |
| Big icon, one-line warning, clear two-button choice | Binance scam warning | NAUGHTY verdict: seal on top, "Delete it" and "Warn my family" |
| Speech-bubble illustration that names the threat | Cash App scam warnings | Hero art: a sample scam bubble getting stamped NAUGHTY |
| Hand-drawn illustration, warm colour, one rule in plain words | Plenty of Fish safety tips | /wall tips and empty states with the Krampus mascot |
| Assistant intro: icon, 2 promises with small icons, one "Start chat" button | Zip's Zia intro | Above-the-fold START card: "Never opens your links" and "Answers in seconds" |
| Chat preview bubbles inside the onboarding card | ElevenReader | Show a 3-bubble iMessage preview right above the START button |
| Checklist of reasons with a single action | Zomato report fraud | "Report it" follow-up on the web: tick what happened, get the report text |

### Animations and 3D (craft, 20 points)

The aim is one moment a judge remembers. Keep the page light: / must still return 200 instantly, so 3D loads after the page is visible.

- **Seal stamp:** on every verdict the seal drops, squashes and leaves a ring (Framer Motion, about 400 ms). Reduced-motion users get a fade.
- **3D wax seal on the hero:** make the seal image in ChatGPT, turn it into a 3D model with an image-to-3D tool (Meshy or Tripo), export a GLB under 1 MB, and show it with the model-viewer web component. It slowly turns and tilts toward the cursor or phone.
- **3D mascot and Elf:** same pipeline for the Krampus mascot (/wall) and an Elf (/trust). Use a flat image if the model looks rough.
- **Live turns ticker:** new turns slide in with a small seal pop.
- **Counters:** numbers count up on load.
- **Budget:** 3D lazy-loaded below the hero text, static image placeholder first, total page under 2 MB, Lighthouse performance 90+ on mobile.

## Versions

Solo build: Jay does everything, with Claude Code writing the code. Small pull requests with plain titles, one CHECK\_LOG entry per change, a GitHub release per version (the Ghost Fees pattern).

Seven versions, one a day, Sun 13 to Sat 19 Dec (Melbourne). Sun 20 is for the video and submitting before 6:59 PM. Each version is tested by outside people before the next and tied to a named note on /learned.

| Version | Day | What ships | Who tests it |
| --- | --- | --- | --- |
| v1 "First seal" | Sun 13 | Companion page (hero, Try it box, START button placeholder), verdict card with seal stamp, /api/health, /api/brain, /learned stub, keys in Vercel env | 2 builders via tester link (Receive 2), 5 family members |
| v2 "Santa's Scam Desk" | Mon 14 | Linq live: START, Elf welcome, "Elf inspecting..." then NAUGHTY/NICE seal reply; webhook check, no repeats, fast ack; 3-bubble chat preview above the fold | 10 outside texters (family group, finance contacts) |
| v3 "Warn the family" | Tue 15 | Follow-ups: warn family, report it, real number; hashed IDs, Merry Shipmas tracking, clean /api/turns; first peer-feedback change (Ship 1) | 15 outside texters, 2 more builders |
| v4 "Live proof" | Wed 16 | Naughty List strip of live turns, savings counter, /u.js, 3D wax seal on the hero | Community group post, 25 texters |
| v5 "Santa vs the scammers" | Thu 17 | Full /wall on a parchment scroll with 3D Krampus, "I caught one" share card, weekly scammer leaderboard | Local Facebook and seniors groups |
| v6 "Family guardian" | Fri 18 | Check Twice in the family group chat, Elf desk preview, fixes from notes | Families from earlier versions |
| v7 "Polish" | Sat 19 | Fixes from notes, speed pass (median reply under 6 s), tip the Elves link, README "For judges" table | Everyone again; line up People's Choice votes for Sun 20 |

## Commit and PR plan (the Ghost Fees pattern)

Ghost Fees won with 868 commits and 200+ merged PRs in 10 days. Check Twice targets 700+ commits and 175+ PRs in 7 days. Every commit is real, small and readable; never pad with empty commits.

**How one change becomes proof:** one idea = one branch = one PR with 3 to 6 small commits (the sub-commits) = one CHECK\_LOG entry. Each version ends with a git tag, a GitHub Release and a CHANGELOG entry.

| Version | Commits | PRs | Tag and release | Example PR titles |
| --- | --- | --- | --- | --- |
| v1 | 90 | 22 | v1.0.0 "First seal" | 🎨 Wax Seal colours and fonts · 🔏 Seal stamp animation on verdict · 🩺 /api/health returns 200 |
| v2 | 110 | 28 | v2.0.0 "Santa's Scam Desk" | 💬 START button opens iMessage · 🔐 Verify Linq webhook signature · ⏱ Reply at once, verdict after |
| v3 | 110 | 28 | v3.0.0 "Warn the family" | 👪 Warn my family follow-up · 🧂 Hash sender IDs (HMAC-SHA256) · 📝 Fix from peer note: clearer next step |
| v4 | 100 | 25 | v4.0.0 "Live proof" | 📡 Live turns strip · 🧊 3D wax seal, lazy-loaded · 🔢 Counters count up |
| v5 | 100 | 25 | v5.0.0 "Santa vs the scammers" | 📋 Naughty list from real checks · 😈 3D Krampus on /wall · 🖼 Share card |
| v6 | 100 | 25 | v6.0.0 "Family guardian" | 🧝 Elf desk preview · 🛡 /trust page · 📝 Fix from tester note: bigger START button |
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
- [ ] **Turns:** /api/turns shows 5 live turns, no phone numbers or emails
- [ ] **Brain:** POST /api/brain returns a verdict from the web page
- [ ] **Speed:** median reply latency under 6 s, never over 15 s
- [ ] **Signals:** hashed\_person\_id sent to Merry Shipmas for real inbound only
- [ ] **Mobile:** page looks right at 375px; Lighthouse mobile 90+
- [ ] **Proof:** tag, GitHub Release, CHANGELOG, CHECK\_LOG and /learned entry done
- [ ] **People:** new outside users counted, notes logged, at least one note turned into a fix
- [ ] **Screenshots:** before/after for the progress video
- [ ] **ms\_next\_step:** check the Merry Shipmas MCP for anything missing

## Rubric tracker (100 points)

Every action mapped to the points it earns, from the [Builder Rules](https://merryshipmas.com/rules). Tick as you go; the proof column is what a judge clicks.

| Points | Action | Proof the judge sees |
| --- | --- | --- |
| **40 Progress** (tie-break) | 7 versions shipped, one a day | 7 GitHub Releases, /learned timeline |
|  | 700+ small commits, 175+ PRs with readable titles | Closed PRs list, linked from README |
|  | Every version tied to a named note | Feedback-to-fix log |
|  | Before/after screenshots and journey video | Video on / and /learned |
| **20 Works** | Page and /api/health 200, no login | Live link |
|  | Judge flow: 2 to 4 messages, each reply under 15 s | Their own iPhone test |
|  | Linq integration live (no simulation) | Real iMessage replies; /api/turns |
|  | /api/brain for online testing | Try it box |
| **20 Real users** | Outside users text it (not peers, builders or voters) | Merry Shipmas counts hashed\_person\_id; counters on / |
|  | Outreach: family groups, finance contacts, seniors and community groups | Named quotes (with permission) on /learned |
| **20 Memorable** | Seal stamp, 3D seal, "Don't click it. Text it." | First 10 seconds on the page |
| **Gate (pass/fail)** | Give 2: test 2 other builders' projects for 45 s+ each via the tester link, concrete notes | Merry Shipmas app |
|  | Receive 2: v1 live so 2 builders can test it | Merry Shipmas app |
|  | Ship 1: a version tied to peer feedback, change explained | v3 release notes |
| **People's Choice** ($500) | Ask real users to vote in ASI:One, Sun 20 Dec 08:00 to Wed 23 Dec 23:59 UTC (Sun 20 7 PM to Thu 24 11 AM Melbourne); 3 votes per account; no fake or bought votes | ASI:One |
| **Linq prize** | Working iMessage integration; video optional | Live number |

Judging runs Mon 21 to Wed 23 Dec; keep the Linq number, Vercel and the database live until scores lock Thu 24 Dec 12:00 UTC (11 PM Melbourne).

## Out of scope and open questions

**Out of scope:** logins, PDF or screenshot parsing, heavy data masking, custom ML models, scam-score evals, Android app, teammates.

- [ ] Does the Linq sandbox number stay live through judging? Yes per the brief: the sandbox runs to 1 Jan 2027 PT. Register early.
- [ ] Exact webhook signature header and format: check the [Linq iMessage docs](https://docs.linqapp.com/channel/imessage/llms.txt) or run npx @linqapp/cli.
- [ ] Check the submission in app.merryshipmas.com lists only Bella (@arabella), no teammate.
- [ ] Is a "tip the Elves" payment worth it for the First Dollar badge (recognition only), or skip? Is Luxor Agent Cloud worth a card for a $400 Power-Up?
