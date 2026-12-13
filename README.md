# Naughty or Nice? 🔏 Santa's Scam Desk (formerly Check Twice)

**Don't click it. Text it.**

Got a weird text about a parcel fee, a toll fine or "Hi Mum, new number"? Forward it to Check Twice in iMessage. An Elf checks it and stamps it **NAUGHTY**, **NOT SURE** or **NICE** with 3 plain reasons, then finishes the job: a warning for your family group, a ready-to-paste report, or the company's real contact details.

No app. No login. It never opens your links, and it never calls a message "safe" (NICE means "No red flags found").

Built for [Merry Shipmas 2026](https://merryshipmas.com), Linq "One Text Away" challenge. Solo entry by Bella ([@ahaythorpe](https://github.com/ahaythorpe)).

## How it works

1. Tap **Text START** on the page. iMessage opens with START typed in.
2. Forward the weird message.
3. Get a sealed verdict with the warning signs quoted from your message, each with its official source, and the one thing to do now. No links in the first reply.
4. Santa's pick follows: reply **1** and the Report Elf writes your Scamwatch report, **2** for the real number and the words to say, **3** for a warning to forward to your family, **BLOCK** for how to block the sender. **STOP IT** lists every step.

On Android or a laptop, the **Try it here** box on the page gives the same verdict.

## For judges

Each row is something you can click or run. Rows marked ⏳ need the live deploy and are filled in as they land; nothing here is a mock-up.

| Points | What to check | Where the proof is |
| --- | --- | --- |
| **40 Progress** | Versions shipped | [Releases](https://github.com/ahaythorpe/check-twice/releases) · [CHANGELOG](CHANGELOG.md) |
| | Small, readable PRs | [Merged PRs](https://github.com/ahaythorpe/check-twice/pulls?q=is%3Apr+is%3Amerged) · [commits](https://github.com/ahaythorpe/check-twice/commits/main) |
| | One log entry per change: what changed, how to test, which note drove it | [docs/CHECK_LOG.md](docs/CHECK_LOG.md) |
| | Each version tied to a tester's own words | `/learned` page ([data](src/lib/learned.ts)) |
| **20 Works** | Page opens with no login; `/` and `/api/health` return 200 | ⏳ live link · [health route](src/app/api/health/route.ts) |
| | One-tap `sms:` START button above the fold | ⏳ live number · [StartButton](src/components/StartButton.tsx) |
| | Test the replies online | Try it here box · `POST /api/brain` (example below) |
| | Webhook: `whsec_` signature, 300 s replay guard, handled once, 200 at once | [webhook.ts](src/lib/webhook.ts) · [tests](tests/linq.test.ts) |
| | Finishes a job, not an echo: warn family, report, real number | [follow-up tests](tests/followups.test.ts) |
| **20 Real users** | Last 5 live turns with phone numbers, emails and names removed | `GET /api/turns` · [redact.ts](src/lib/redact.ts) |
| | Senders stored only as HMAC-SHA256 hashes (`u_` + 24 hex) | [hash.ts](src/lib/hash.ts) |
| | Counts come from real texts only | ⏳ counters on the page once people text it |
| **20 Memorable** | The wax seal stamps every verdict | Tap a sample in the Try it here box |
| | "Don't click it. Text it." | First screen |

**How good is the checker?** `npm run eval` scores it on 50 labelled Australian messages (31 scams, 19 genuine). Rule layer today: every scam gets a warning (NAUGHTY or NOT SURE), no genuine message is flagged, and 67.7% of scams are stamped NAUGHTY outright with no false NAUGHTY. The live number and its limits are on the `/trust` page.

```bash
curl -s -X POST http://localhost:3000/api/brain \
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
