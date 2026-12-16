# Naughty or Nice? 🔏 Santa's Scam Desk (formerly Check Twice)

**Try it: https://check-twice.vercel.app** (no login. On an iPhone tap **Text START**. On anything else use the chat on the page.)

Text START to +1 650 531 9005

**Don't click it. Text it.**

Got a weird text about a parcel fee, a toll fine or "Hi Mum, new number"? Forward it to Check Twice in iMessage. An Elf checks it and stamps it **NAUGHTY**, **NOT SURE** or **NICE** with 3 plain reasons, then finishes the job: a warning for your family group, a ready-to-paste report, or the company's real contact details.

No app. No login. It never opens your links, and it never calls a message "safe" (NICE means "No red flags found").

Built for [Merry Shipmas 2026](https://merryshipmas.com), Linq "One Text Away" challenge. Solo entry by Bella ([@ahaythorpe](https://github.com/ahaythorpe)).

## How it works

1. Tap **Text START** on the page. iMessage opens with START typed in.
2. Forward the weird message (or send DEMO to watch one get caught).
3. Get a sealed verdict with the warning signs quoted from your message, each with its official source, and the one thing to do now. No links in the first reply.
4. Santa's pick follows: reply **1** and the Report Elf writes your Scamwatch report, **2** for the real number and the words to say, **3** for a warning to forward to your family, **BLOCK** for how to block the sender. **STOP IT** lists every step.

On Android or a laptop, the **Try it here** box on the page gives the same verdict.

## For judges

Live: **https://check-twice.vercel.app** · iMessage: tap **Text START** on that page. Nothing below is a mock-up; rows marked ⏳ are not done yet and say why.

### Test it in 30 seconds

1. **0 to 5 s:** open https://check-twice.vercel.app. No login, no pop-up.
2. **5 to 10 s:** on an iPhone, tap the red **Text START to the Elf** button. iMessage opens with START typed in. Send it.
3. **10 to 25 s:** send `DEMO`, or forward any scam text. You get the verdict with the warning signs quoted, the wax seal, then Santa's pick. Reply `1` and the Report Elf writes your Scamwatch report.
4. **25 to 30 s:** open [/wall](https://check-twice.vercel.app/wall) for the live, redacted chat, or [/api/turns](https://check-twice.vercel.app/api/turns) for the last 5 turns as JSON.

No iPhone? Tap a sample on the home page, or use [/chat](https://check-twice.vercel.app/chat): same brain, same replies.

### Every Linq requirement, with proof

| Requirement | Proof you can click |
| --- | --- |
| Page opens with no sign-in; `/` and `/api/health` return 200 | [Home](https://check-twice.vercel.app) · [/api/health](https://check-twice.vercel.app/api/health) · [health route](https://github.com/ahaythorpe/check-twice/blob/main/src/app/api/health/route.ts) |
| One-tap `sms:` START button above the fold | [StartButton.tsx](https://github.com/ahaythorpe/check-twice/blob/main/src/components/StartButton.tsx) · [home at 375px](https://github.com/ahaythorpe/check-twice/blob/main/docs/screens/v2.1.0/after-home-375.png) |
| A real user finishes a task in iMessage, not an echo bot | Report, bank number with script, family warning, block steps: [follow-up tests](https://github.com/ahaythorpe/check-twice/blob/main/tests/followups.test.ts) · [contacts](https://github.com/ahaythorpe/check-twice/blob/main/data/contacts.json) |
| Webhook: `whsec_` signature, 300 s replay guard, never 5xx | [linq.ts](https://github.com/ahaythorpe/check-twice/blob/main/src/lib/linq.ts) · [webhook.ts](https://github.com/ahaythorpe/check-twice/blob/main/src/lib/webhook.ts) · [tests](https://github.com/ahaythorpe/check-twice/blob/main/tests/linq.test.ts) |
| Each event handled once; 200 at once, work after | [store.ts](https://github.com/ahaythorpe/check-twice/blob/main/src/lib/store.ts) (`markSeen`) · [reliability tests](https://github.com/ahaythorpe/check-twice/blob/main/tests/reliability.test.ts) |
| Every reply under 15 s, with a fallback if anything fails | 6 s + 6 s budgets and the "fogged up" reply: [RELIABILITY.md](https://github.com/ahaythorpe/check-twice/blob/main/docs/RELIABILITY.md) |
| No links or media in the first reply | [imessage tests](https://github.com/ahaythorpe/check-twice/blob/main/tests/imessage.test.ts) · [report tests](https://github.com/ahaythorpe/check-twice/blob/main/tests/report.test.ts) |
| 5 live turns with no personal details | [/api/turns](https://check-twice.vercel.app/api/turns) · [redact.ts](https://github.com/ahaythorpe/check-twice/blob/main/src/lib/redact.ts) |
| Sender ids are HMAC-SHA256 hashes (`u_` + 24 hex); raw numbers never stored | [hash.ts](https://github.com/ahaythorpe/check-twice/blob/main/src/lib/hash.ts) · [store tests](https://github.com/ahaythorpe/check-twice/blob/main/tests/store.test.ts) |
| Replies can be tested online | `POST /api/brain` (example below) · [/chat](https://check-twice.vercel.app/chat) |
| Merry Shipmas tracking (`hashed_person_id`) and `/u.js` | ⏳ Not built: waiting on the ingest key |

### The rubric, mapped to what is here

| Points | What earns them | Where to look |
| --- | --- | --- |
| **40 Progress** | Four releases so far (v1.0.0 to v2.1.0), with before and after screenshots | [/progress](https://check-twice.vercel.app/progress) · [Releases](https://github.com/ahaythorpe/check-twice/releases) · [CHANGELOG](CHANGELOG.md) |
| | More than 60 small merged PRs, one log entry each: what changed, how to test, which note drove it | [Merged PRs](https://github.com/ahaythorpe/check-twice/pulls?q=is%3Apr+is%3Amerged) · [CHECK_LOG](docs/CHECK_LOG.md) |
| | A version tied to a tester's own words | [/learned](https://check-twice.vercel.app/learned): @lyx's note and [the fix](https://github.com/ahaythorpe/check-twice/pull/59) |
| **20 Works** | Scan a text, email, link or screenshot; warning signs quoted with official sources | Home page · [red-flags.json](https://github.com/ahaythorpe/check-twice/blob/main/data/red-flags.json) |
| | Santa's pick and replies 1, 2, 3, BLOCK; full report page from the chat | [/r/ report page](https://github.com/ahaythorpe/check-twice/blob/main/docs/screens/report-onetap-375.png) |
| | How good is it? 50 labelled messages, score worked out at build | [/trust](https://check-twice.vercel.app/trust) · `npm run eval` |
| **20 Real users** | Counts from real iMessage checks only, hashed ids, honest zeros | [/wall](https://check-twice.vercel.app/wall) · [crowd.ts](https://github.com/ahaythorpe/check-twice/blob/main/src/lib/crowd.ts) |
| **20 Memorable** | The wax seal that slams with a sparkle burst; "Don't click it. Text it." | Tap **Parcel fee** on the home page |
| | Guided first run, the demo gallery, the Elf chat in an iPhone frame | **Lead me ▸** on the home page · [/chat](https://check-twice.vercel.app/chat) |

**How good is the checker?** `npm run eval` scores it on 127 labelled messages (78 scams, 49 genuine). Rule layer today: every scam gets a warning (NAUGHTY or NOT SURE), no genuine message is stamped NAUGHTY, and one genuine message is NOT SURE on purpose: it asks for money, and a money request is never waved through. The live number and its limits are on the `/trust` page.

```bash
curl -s -X POST https://check-twice.vercel.app/api/brain \
  -H 'content-type: application/json' \
  -d '{"text":"Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info"}'
# {"verdict":"NAUGHTY","scam_type":"toll_fine","reasons":[...3 reasons...],"next_step":"..."}
```

## Run it

Everything runs locally with no keys (the rule layer needs none).

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests
npm run eval     # precision and recall on data/eval.json
npm run build
```

| Route | Method | What it does |
| --- | --- | --- |
| `/` | GET | Companion page: START button, Try it here box |
| `/learned` | GET | Version timeline with the notes that drove each one |
| `/progress` | GET | Each version with real before and after screenshots and what drove it |
| `/trust` | GET | The eval score, where it falls short, and what happens to your message |
| `/wall` | GET | The Naughty List: scams caught this week from real chats, and the latest chat, with no personal details |
| `/r/[id]` | GET | One report, opened from the link the Elf sends; kept 7 days |
| `/api/health` | GET | `200 {"ok":true}`, no database call |
| `/api/brain` | POST | `{"text":"..."}` in, verdict JSON out (no message is sent) |
| `/api/linq/webhook` | POST | Linq inbound: verify, dedupe, verdict, reply |
| `/api/turns` | GET | Last 5 turns, personal details removed |

Going live with Linq and Vercel: [docs/SETUP.md](docs/SETUP.md). Keys go in `.env.local` and Vercel only (copy `.env.example`); never in the repo.

## Docs

- [docs/PRD.md](docs/PRD.md): the plan, including the core scan flow and the Scam Squad vs Elf Crew
- [docs/RELIABILITY.md](docs/RELIABILITY.md): rules every PR follows so the server stays up
- [docs/NEXT_BUILD.md](docs/NEXT_BUILD.md): the current build list and what is done
- [docs/BUILD_PROMPT.md](docs/BUILD_PROMPT.md): the full build plan and PR order for Claude Code
- [docs/STORYLINE.md](docs/STORYLINE.md): how the project evolved, and the before/after capture rule
- [docs/design/claude-design-redesign-prompt.md](docs/design/claude-design-redesign-prompt.md): the Claude Design redesign brief
- [docs/design/design-prompts.md](docs/design/design-prompts.md): the look and image prompts 1–54
- [docs/prompts/claude-code-ui-restyle-prompt.md](docs/prompts/claude-code-ui-restyle-prompt.md): the UI restyle brief
- [public/art/README.md](public/art/README.md): the art made so far and which prompt made each image

## Privacy

- Phone numbers are hashed before anything is stored or logged. Raw numbers and message text are never logged.
- The public turns mirror removes phone numbers, emails and names.
- Links in forwarded messages are read as text. They are never opened.

Check Twice gives a second opinion, not a guarantee. If money has already moved, call your bank first.
