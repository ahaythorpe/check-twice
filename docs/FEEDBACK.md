# Feedback: every tester note and what it became

Real notes from outside testers, newest fix first. Formats are explained in `docs/TRACKING.md`.

## Scoreboard

| Day | Version | Notes in | Notes fixed | Outside testers (total) | Eval (strict) |
| --- | --- | --- | --- | --- | --- |
| Sun 13 Dec | v2.1.1 | 3 | 1 (@lyx) | 3 | 54/61 |

"Eval (strict)" counts a scam stamped NAUGHTY or a genuine message stamped NICE. Before @lyx's note it was 41/50. Linq texter counts are on `/api/turns`.

## Notes

| Timestamp (note) | Tester | Quote | Verdict before | Fix version | Commits | Verdict after | Before clip | After clip | Eval score | Published on Merry Shipmas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 13 Dec 15:24 | @lyx | "the verdict was only NOT SURE and the single highlighted red flag was the word 'URGENT'. I'd expect asking for a password/PIN to be flagged as NAUGHTY straight away." | NOT SURE, 1 flag ("URGENT") | v2.1.0 (first fix, PR #59), v2.1.1 "Lockdown" (PR #62) | [v2.0.0...v2.1.1](https://github.com/ahaythorpe/check-twice/compare/v2.0.0...v2.1.1), `fix(lyx):` | NAUGHTY, 3 flags: "Verify your password and card PIN", the link, "URGENT" | | | 41/50 → 54/61 | |
| 13 Dec 12:22 | @elodie | "I pasted a fake USPS "$1.99 redelivery fee" text an…" (full note still to be copied in) | NAUGHTY, but Australian sources on a US message | v2.2.0 (planned) | | | | | | |
| 13 Dec 11:42 | @conrs | A message they wrote themselves got "Not sure" (exact words still to be copied in) | NOT SURE | v2.3.0 (planned) | | | | | | |

Before screenshots for @lyx's message are in `docs/screens/v2.1.0` and on `/progress`. A before clip from the live site is no longer possible: the first fix went live on 13 Dec before PRD v4 asked for clips.
