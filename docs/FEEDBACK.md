# Feedback: every tester note and what it became

Real notes from outside testers, newest fix first. Formats are explained in `docs/TRACKING.md`.

## Scoreboard

| Day | Version | Notes in | Notes fixed | Outside testers (total) | Eval (strict) |
| --- | --- | --- | --- | --- | --- |
| Sun 13 Dec | v2.1.1 | 3 | 1 (@lyx) | 3 | 54/61 |
| Sun 13 Dec | v2.2.0 | 3 | 2 (@lyx, @elodie) | 3 | 70/77 |
| Sun 13 Dec | v2.3.0 | 3 | 3 (@lyx, @elodie, @conrs) | 3 | 90/97 |

"Eval (strict)" counts a scam stamped NAUGHTY or a genuine message stamped NICE. Before @lyx's note it was 41/50. Linq texter counts are on `/api/turns`.

## Notes

| Timestamp (note) | Tester | Quote | Verdict before | Fix version | Commits | Verdict after | Before clip | After clip | Eval score | Published on Merry Shipmas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 14 Dec (time and handle to add) | outside tester | "A non-English scam slipped through… I'd show "not sure" instead of NICE, since a wrong NICE is the costly mistake." | APPROVE: NICE on a Japanese Sagawa scam | v3.2.1 "Honest Doubt" (PR #79) | [v3.2.0...v3.2.1](https://github.com/ahaythorpe/check-twice/compare/v3.2.0...v3.2.1), `fix(tester):` | NAUGHTY. "sagawa-redeliver.top is not sagawa-exp.co.jp". Unreadable messages are NOT SURE | `docs/proof/v3.2.1/before-sagawa.jpg` (14 Dec 6:26 pm) | `after-sagawa.jpg` (14 Dec 6:29 pm) | 90/97 → 96/103 | |
| 13 Dec 15:24 | @lyx | "the verdict was only NOT SURE and the single highlighted red flag was the word 'URGENT'. I'd expect asking for a password/PIN to be flagged as NAUGHTY straight away." | NOT SURE, 1 flag ("URGENT") | v2.1.0 (first fix, PR #59), v2.1.1 "Lockdown" (PR #62) | [v2.0.0...v2.1.1](https://github.com/ahaythorpe/check-twice/compare/v2.0.0...v2.1.1), `fix(lyx):` | NAUGHTY, 3 flags: "Verify your password and card PIN", the link, "URGENT" | | | 41/50 → 54/61 | |
| 13 Dec 12:22 | @elodie | "I pasted a fake USPS "$1.99 redelivery fee" text an…" (cut off in the inbox preview) | NAUGHTY, but citing Scamwatch and Australia Post, with the Bin Chicken | v2.2.0 "Right Country" (PR #64) | [v2.1.1...v2.2.0](https://github.com/ahaythorpe/check-twice/compare/v2.1.1...v2.2.0), `fix(elodie):` | NAUGHTY, citing FTC [1] and USPS Inspection Service [2], Porch Pirate, US reporting steps | `public/progress/v2.2.0/before-usps.jpg` (13 Dec 6:07 pm) | `public/progress/v2.2.0/after-usps.jpg` (13 Dec 6:15 pm) | 54/61 → 70/77 (US 10/10, UK 10/10) | |
| 13 Dec 11:42 | @conrs | The inbox preview shows one word, "Nothing"; as Bella passed it on: the examples were "dead easy" but a message they wrote themselves got "Not sure" | NOT SURE on an ordinary message; NAUGHTY on "Hello dad, can you help me…" | v2.3.0 "Fewer Shrugs" (PR #65) | [v2.2.0...v2.3.0](https://github.com/ahaythorpe/check-twice/compare/v2.2.0...v2.3.0), `fix(conrs):` | NICE; and a real NOT SURE now asks "Do you know who sent this?" and stamps again | `public/progress/v2.3.0/before-urgent.jpg`, `before-dad.jpg` (13 Dec 6:07 pm) | `after-urgent.jpg`, `after-dad.jpg`, `after-ask.jpg` (13 Dec 6:18 pm) | 85/97 → 90/97; everyday false alarms 5/20 → 0/20 | |

## Tester confirmed

| Replied | Tester | Version tried | Their words | Picture |
| --- | --- | --- | --- | --- |
| 13 Dec 18:48 | @elodie | v2.2.0 (we replied 18:35) | "Love it: a US scam text should name US agencies, and the neutral Porch Pirate is perfect." | `public/progress/v2.2.0/elodie-reply.jpg` |

Before screenshots for @lyx's message are in `docs/screens/v2.1.0` and on `/progress`. A before clip from the live site is no longer possible: the first fix went live on 13 Dec before PRD v4 asked for clips.
