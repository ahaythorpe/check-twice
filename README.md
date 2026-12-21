# Check Twice: Santa's Scam Desk 🔏

**Try it: https://check-twice.vercel.app** (no login. On an iPhone tap **Text START**. On anything else use the chat on the page.)

Text START to +1 650 531 9005

**Scam text? Text the Elf.**

**Why Bella built it:** scam texts look real, and people tap before they think, so Bella made a second pair of eyes that checks twice.

Got a weird text about a parcel fee, a toll fine or "Hi Mum, new number"? Forward it to Check Twice in iMessage. An Elf checks it and stamps it **NAUGHTY**, **NOT SURE** or **NICE** with 3 plain reasons, then finishes the job: a warning for your family group, a ready-to-paste report, or the company's real contact details.

No app. No sign in. It never opens your links, and it never calls a message "safe" (NICE means "No red flags found").

Built for [Merry Shipmas 2026](https://merryshipmas.com), Linq "One Text Away" challenge. Solo entry by Bella ([@ahaythorpe](https://github.com/ahaythorpe)).

## How it works

1. Tap **Text START** on the page. iMessage opens with START typed in.
2. Forward the weird message (or send DEMO to watch one get caught). On the web: paste it into the phone for one verdict, or tap **Paste and check**. Nothing to download.
3. Get a sealed verdict with the warning signs quoted from your message, each with its official source, and the one thing to do now. No links in the first reply.
4. Santa's pick follows: reply **1** and the Report Elf writes your Scamwatch report, **2** for the real number and the words to say, **3** for a warning to forward to your family, **BLOCK** for how to block the sender. **STOP IT** lists every step.

On Android or a laptop, the **Try it here** box on the page gives the same verdict.

## For judges

Live: **https://check-twice.vercel.app** · iMessage: text START to **+1 650 531 9005** (or tap **Text START** on that page). Nothing below is a mock-up; rows marked ⏳ are not done yet and say why.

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
| Merry Shipmas tracking (`hashed_person_id`) and `/u.js` | [track.ts](https://github.com/ahaythorpe/check-twice/blob/main/src/lib/track.ts) · [layout.tsx](https://github.com/ahaythorpe/check-twice/blob/main/src/app/layout.tsx) |

### The rubric, mapped to what is here

| Points | What earns them | Where to look |
| --- | --- | --- |
| **40 Progress** | Dozens of releases from 13 Dec, each with what drove it | [/progress](https://check-twice.vercel.app/progress) · [Releases](https://github.com/ahaythorpe/check-twice/releases) · [SHIP-LOG](SHIP-LOG.md) |
| | 52 notes from 48 internal testers (other hackathon builders), every one linked to the version that answered it or marked kind words (0 unresolved). One blank embedded preview could not be reproduced. **New on 19 Dec:** @ilgassq, @aratagandesblood (two notes), @joy, @w1281683192, @tcx and @talos-ii, answered in v3.51.0 and v3.59.0 to v3.62.0 | [Every note](docs/PLATFORM-NOTES.md) · [/learned](https://check-twice.vercel.app/learned) |
| | 4 testers outside the hackathon, their words and before and after pictures | [/progress](https://check-twice.vercel.app/progress) · [FEEDBACK](docs/FEEDBACK.md) |
| **20 Works** | Text START in iMessage, or paste or screenshot on the web. Warning signs quoted with official sources | Home page · [red-flags.json](https://github.com/ahaythorpe/check-twice/blob/main/data/red-flags.json) |
| | Replies 1, 2, 3, BLOCK. A score, a family message, a warning link to share | Tap **Parcel fee** on the home page |
| **20 Real users** | Counts from real visits and real iMessage checks, hashed ids, nothing typed in by hand | [/api/counts](https://check-twice.vercel.app/api/counts) · [/wall](https://check-twice.vercel.app/wall) |
| **20 Memorable** | The wax seal, a villain for each country, a 3D Elf, Santa's Mail room, a playable **Sleigh Run** that teaches the red flags | Tap a sample, then **Visit Santa's Mail room**. Or open **/sleigh** and dodge the scam traps |

**How good is the checker?** `npm run eval` scores it on 134 labelled messages (83 scams, 51 genuine). Rule layer today: every scam gets a warning (NAUGHTY or NOT SURE), no genuine message is stamped NAUGHTY, and one genuine message is NOT SURE on purpose: it asks for money, and a money request is never waved through. The live number and its limits are on the `/trust` page.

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

## Built with (disclosure)

Made by **Arabell Haythorpe** ([@ahaythorpe](https://github.com/ahaythorpe) on GitHub, @arabella on Merry Shipmas).

Built during Merry Shipmas: the first commit is 13 Dec 2026 and every change since is in the git history.

- **AI tools used to build it:** Claude Code (most code, tests and docs, with the prompts in `docs/BUILD_PROMPT.md` and `docs/prompts/`), Claude Design (the look, `docs/design/`), ChatGPT for the art (each image and its prompt is listed in `public/art/README.md`), Kokoro TTS for the draft video voice.
- **AI inside the app:** an optional OpenAI model as a second opinion and to read screenshots. Without a key, or if it is slow or down, the rule layer answers alone, so the app never depends on it.
- **Services:** Linq (iMessage), Vercel (hosting), Upstash Redis (dedupe, rate limits, counts; falls back to memory if it is down).
- **Open-source libraries:** Next.js, React, three.js, Tesseract.js (free screenshot reading), motion, canvas-confetti, Tailwind CSS. Licences are in `package-lock.json`.

## Privacy

- Phone numbers are hashed before anything is stored or logged. Raw numbers and message text are never logged.
- The public turns mirror removes phone numbers, emails and names.
- Links in forwarded messages are read as text. They are never opened.

Check Twice gives a second opinion, not a guarantee. If money has already moved, call your bank first.
