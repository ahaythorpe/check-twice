# System tests and ways to improve Check Twice

Written 21 Dec 2026 after the v3.72.1 to v3.73.1 work. Everything under "What exists" was run and passes today. Everything under "Add next" is a proposal, in order of value.

## What exists today

| Layer | How to run | What it proves | Today |
| --- | --- | --- | --- |
| Rule and copy tests | `npm test` | 124 files. The brain, replies, follow ups, copy rules (never "safe", plain words), reliability, redaction, hashing, webhook signing | 1332 pass |
| Labelled eval | `npm run eval` | 134 messages (83 scams, 51 genuine). No genuine message is ever NAUGHTY. Every scam gets a warning | 127/134, 0 false NAUGHTY, 100% flagged |
| PRD miss list | `npx vitest run tests/prd-v53-miss-list.test.ts` | Each case the PRD names gets the verdict it must get, and Unknown. 1 never becomes NICE | pass |
| Straight In | `npx vitest run tests/prd-v53-straight-in.test.ts` | No sign in link, the hero line, the judges line | pass |
| Live smoke | `BASE=https://check-twice.vercel.app node scripts/smoke.mjs` | Every page is 200 and under 2 s, no sign in wall, the sms: START button, /api/turns has no contact details, 4 brain cases, STOP, a forged webhook is 401 | all checks pass locally |
| Types, lint, build | `npx tsc --noEmit`, `npx eslint`, `npm run build` | The app compiles and prerenders | pass |

## Add next: tests

1. **Invariant tests over the whole eval set.** Today each rule has its own example. Add a few laws that must hold for every message: a money ask is never NICE, an unreadable language is never NICE, the word "safe" never appears, a reply never counts the language as a warning sign, the card count equals the chat count. The v3.72.1 bugs were all broken laws. A loop over `data/eval.json` plus a list of paraphrases catches the next one before a tester does.
2. **Paraphrase fuzzing for the big scam families.** The sink phone message slipped past because it had no "Mum" and no "new number". Generate variants (greeting, phone excuse, amount, currency, payee detail, "do not call") and assert none is NICE. Same for investor pitches, prizes and parcel fees.
3. **Browser end to end tests (Playwright).** Nothing drives the real page today. Cover: START opens `sms:` at 375 px, paste then verdict, Yes on an unreadable message stays NOT SURE, STOP shows the opt out, a refresh keeps the chat, closing the tab clears it, the card and chat show the same count. The refresh fix is only unit tested.
4. **API contract test.** Lock the `/api/brain` JSON shape (verdict, reasons, flags, score, unread, command) so the card, the chat and the store cannot drift apart.
5. **Webhook load and failure tests.** 200 events at once, a replayed event, an old timestamp, Redis down (falls back to memory), the AI layer slow (6 s fallback). Some exist in `reliability.test.ts`. Add a timed run against a preview.
6. **Languages.** One harmless and one scam message per supported language, asserting the harmless one is NOT SURE with the right language named and the scam is caught in its own words. Indonesian was named Italian until this week.
7. **Accessibility and layout.** axe checks and screenshots at 375, 390 and desktop for Home, a NAUGHTY result and Progress. Tap targets 44 px and text 16 px.
8. **Smoke in CI.** Run `scripts/smoke.mjs` against each Vercel preview before merge, as the pre-merge checklist in RELIABILITY.md already asks by hand.

## Add next: ways to improve the app

**Catch more real scams (biggest gap).** The six scams still only NOT SURE in the eval are the most common real ones: a fake order confirmation (#15), a fake recruiter (#35), a pending bank payment (#36), a wrong number romance opener (#38), a giveaway prize (#40) and a landlord who changed banks (#43). Fix those first. They are the texts a parent will actually get.

**Make an unreadable message more useful.** The Elf says it cannot read a language and stops. Offer a one tap "paste the English" path, and let the AI layer read it when a key exists, still with the rule that the AI can only make a verdict stricter.

**Real opt out on iMessage.** STOP now replies correctly but nothing is stored, so the Elf would answer a later message. It only ever replies, so this is honest today. If the Elf ever sends first, add a stored opt out flag in `handle.ts`.

**One source of truth for versions.** `package.json` said 3.62.0 while the changelog was at 3.72, so `/api/health` lied. The `VERSIONS`, `NOTES`, `themes` and `version-commits.json` lists are all kept by hand and their tests fail when one is forgotten. Generate them from git tags and the notes file.

**Shrink the big files.** `brain.ts` is about 1150 lines of regular expressions and `learned.ts` about 1500 lines of data. Move the rules into `data/*.json` like `red-flags.json` already is, one file per scam family, so each family has its own tests and a tester note maps to one file.

**Show people why it is NOT SURE.** Say what would settle it in one line on the card (the Elf already has `change`), and track how often NOT SURE is later turned to NAUGHTY by the "who sent it" answer.

**Keep proof fresh.** The videos show note counts as of the render. Notes now flow from `story.ts`, and `npm run video:refresh` rebuilds them, but the disk was at 98% so the render failed before. Free space first, and render once after the last note.

**Feedback intake.** The Merry Shipmas inbox has 52 notes and the repo has 50. Pull the inbox into `story.ts` with one script so a note cannot be missing from the counts.

## Open items from the PRD that need a person

- Re-test on a real iPhone (PRD section 3) and send the outreach texts (section 4).
- Press **Ship v53** in Merry Shipmas.
- `/study` does not exist in this repo or any branch, so its checklist cannot be run here.
- The WhatsApp tester's exact words are not in the repo. `docs/FEEDBACK.md` needs them before it can quote them.
