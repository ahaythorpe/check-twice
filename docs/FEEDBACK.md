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
| 18 Dec (passed on by Bella) | A tester (name to add) | "I love how it looks it very easy to use and welcoming, however if i were to change one thing it would be that the actual thinking process is quite hidden and very sudden. You could maybe add like a fun little loading bar there." | The answer appeared after a short stamp with no working shown | v3.25.0 "Show the Thinking" | `feat:` | Loading bar with each finding. in the box. the chat and the Elf agent | `public/progress/v3.25.0/before-checking.jpg` (18 Dec 9:25 am) | `after-checking.jpg` (18 Dec 9:27 am) | 120/127 (no change) | |
| 18 Dec (passed on by Bella) | A tester (name to add) | "The Parcel fee sample was excellent: a clear 92/100 risk score, the exact red flags highlighted in the message, and concrete next steps like going to the official app instead of tapping the link. One suggestion: add a one-tap copy button for the safe reply, since users will want to paste it into a family chat." (the app shows points and not a score out of 100) | The score was inside a closed drop-down | v3.24.0 "Score in Sight". copy button from v3.23.0 | `feat:` | Score on its own line | `public/progress/v3.24.0/before-score.jpg` (18 Dec 9:13 am) | `after-score.jpg` (18 Dec 9:14 am) | 120/127 (no change) | |
| 17 Dec 17:00 | @duc-34 | "Suggestion: highlight the exact risky phrases inside the pasted text, and add a one-tap copy for the family reply so older users do not have to select text manually." | Risky words marked but unlabelled. Family checklist copy only | v3.23.0 "One Tap Copy" | `fix(duc-34):` | Short family message with its own copy button. Marks labelled | `public/progress/v3.23.0/before-family.jpg` (18 Dec 5:38 am) | `after-family.jpg` (18 Dec 5:39 am) | 120/127 (no change) | |
| 17 Dec 15:13 | @rafatsayed180 | "Two ideas: a real bank code text got NICE, but it should add \"If you did not ask for this code, someone may be trying to log in.\" And a \"Hi Mom\" scam in Dari was called Arabic and Not sure. Immigrant parents get these, so a Translate and check button would help families like mine." | Code text: no warning. Dari scam: NOT SURE and called Arabic | v3.19.8 "Codes and Dari" | `fix(rafatsayed180):` | Code warning added. Dari scam NAUGHTY. Translate button not built | `public/progress/v3.19.8/before-dari.jpg` (17 Dec 7:17 pm) | `after-dari.jpg` (17 Dec 7:18 pm) | 120/127 (no change) | |
| 17 Dec 15:11 | @adams | "But my first tap on Parcel fee + Check it twice said 'paste a message first' with an empty box — confusing. Make every sample fill + auto-check the same way, and put Calm view nearer the paste box for parents." | Reproduced: a tap before the page woke was lost, then "Paste a message first" | v3.19.7 "First Tap" | `fix(adams):` | The early tap is checked. Calm view under the box | `public/progress/v3.19.7/before-tap.jpg` (17 Dec 7:06 pm) | `after-tap.jpg` (17 Dec 7:07 pm) | 120/127 (no change) | |
| 17 Dec 14:34 | @mauribntz | "3 quick tweaks: add a down-arrow on Home to jump to the next section (matching the back-to-top button), swap Calm view's bright white for a softer/darker green, and keep the 5 top nav buttons the same size across sections." | Near white Calm view. No down arrow. Tabs 106 to 188px wide by page | v3.19.6 "Three Tweaks" | `fix(mauribntz):` | Soft green. Arrow on Home. Tabs 106px on all five pages | `public/progress/v3.19.6/before-calm.jpg` (17 Dec 6:31 pm) | `after-calm.jpg` (17 Dec 6:32 pm) | 120/127 (no change) | |
| 17 Dec 14:13 | @wenfeng | "Issues: the embedded Shipmas preview was white, so I had to open a new tab; and one warning line is cut off ('Real couriers don't text yo')." | A warning caught half way stopped mid word. White preview not reproduced | v3.19.5 "Whole Words" | `fix(wenfeng):` | Warnings whole. Dark green while loading | `public/progress/v3.19.5/before-why.jpg` (17 Dec 6:22 pm) | `after-why.jpg` (17 Dec 6:22 pm) | 120/127 (no change) | |
| 17 Dec 13:13 | @li-ning | "Caught two tiny bugs: 1) Hi Mum said \"4 warning signs found\" but listed 3 red flags; 2) the benign text returned APPROVE: NICE (\"No red flags found\"), yet still marked \"Hey mum\" as red flag 1 with the New number reason." | "4 warning signs found" over 3 listed. A NICE with "Hey mum" marked | v3.19.4 "Count Matches" | `fix(li-ning):` | "4 warning signs found. The top 3 are listed." Nothing marked on a NICE | `public/progress/v3.19.4/before-milk.jpg`, `before-himum.jpg` (17 Dec 5:36 pm) | `after-milk.jpg`, `after-himum.jpg` (17 Dec 5:44 pm) | 120/127 (no change) | |
| 17 Dec | A builder (wrote in Chinese) | Translated: "Calm view near the footer is not noticeable enough, put it at the top. After copying the report, say which country's reporting channel to send it to." Original in docs/proof/feedback-17dec-chinese.md | Calm view was a link at the foot of the page. The copied message named no reporting line | v3.19.3 (Calm view at the top) and pull request #148 (country line) | `fix(tester):` | "Paste it into the form at Scamwatch (Australia)" | | | | |
| 15 Dec (time to add) | tester 1 (name held until they agree to be quoted) | Passed on by Bella. not word for word: they tried a fake myGov and ATO email. It was not flagged. They expected a scam verdict | Checked on the live site 15 Dec 11:44 am with an email rebuilt from the description of their screenshots: NOT SURE with the sender address. NICE with only the body | v3.5.2 "Sender Check" | `fix(tester):` | NAUGHTY: "The sender says it is myGov. But the address ends in cbboxing.com". Body only: NOT SURE | | | 106/113 (no change. no new false alarms) | |
| 15 Dec (time to add) | tester 2 (name held) | Passed on by Bella. not word for word: the number was not clear and they could not send the text | The number was only inside the START button's link | v3.5.2 | `fix(tester):` | The number is written under the START button as a tap to text link. Whether their text reached Linq is unknown: Linq has only ever received texts from one phone | `public/progress/v3.5.2/before-start.jpg` | `after-start.jpg` | | |
| 15 Dec (time to add) | tester 3 (name held) | Passed on by Bella. not word for word: they did not know what was supposed to work | No steps by the START button | v3.5.2 | `fix(tester):` | One line under the button: "Text START. Then paste your scam." | | `after-start.jpg` | | |
| 16 Dec | Shane | "8 buttons at the very top" felt daunting. "a bit vertigo in a tech way" | 8 and more buttons above the title | v3.16.5 "Calm Top" | `fix(tester):` | Four plain buttons | | | | |
| 16 Dec | Delia | "Maybe info overload with the tabs." | Five tabs and four theme pictures | v3.16.5 "Calm Top" | `fix(tester):` | Four plain buttons | | | | |
| 16 Dec | Delia (came back) | A fake Aramex courier text: 'Send "Y" to receive the link' | NICE with no signs | v3.16.2 "Unknown Means Careful" | `fix(tester):` | NAUGHTY | | | 113/120 → 120/127 | |
| 17 Dec | A builder (swap for Exam Cram) | "+2pts for 'Chinese, I read English best' punishes language itself; a legit Chinese notice could tip to NOT SURE." | NAUGHTY on a Chinese scam but 2 of its 6 points were for the language | v3.16.8 "Any Language" | `fix(tester):` | NAUGHTY on its own signs. A real notice gets 0 points and says no warning signs found | | | 120/127 (no change) | |
| 17 Dec | Bella | Her own inbox: a bonus email asking her to confirm | NOT SURE. A short version came back NICE | v3.16.1 "Elf Desk" | `fix(tester):` | NAUGHTY in any currency. A real payslip stays NICE | | | 106/113 → 113/120 | |
| 16 Dec | @dlong | Typed "You won a $500 gift card prize" | NOT SURE | v3.16.1 "Elf Desk" | `fix(tester):` | NAUGHTY | | | 106/113 → 113/120 | |
| 16 Dec | Shane | Sent their own investor pitch ("quadruple your money in 2 months") | NICE | v3.16.1 "Elf Desk" | `fix(tester):` | NAUGHTY. fake investment offer | | | 106/113 → 113/120 | |
| 14 Dec 16:14 | @taiga (on v3. a peer builder) | "A non-English scam slipped through… I'd show "not sure" instead of NICE, since a wrong NICE is the costly mistake." | APPROVE: NICE on a Japanese Sagawa scam | v3.2.1 "Honest Doubt" (PR #79) | [v3.2.0...v3.2.1](https://github.com/ahaythorpe/check-twice/compare/v3.2.0...v3.2.1), `fix(tester):` | NAUGHTY. "sagawa-redeliver.top is not sagawa-exp.co.jp". Unreadable messages are NOT SURE | `docs/proof/v3.2.1/before-sagawa.jpg` (14 Dec 6:26 pm) | `after-sagawa.jpg` (14 Dec 6:29 pm) | 90/97 → 96/103 | |
| 13 Dec 15:24 | @lyx | "the verdict was only NOT SURE and the single highlighted red flag was the word 'URGENT'. I'd expect asking for a password/PIN to be flagged as NAUGHTY straight away." | NOT SURE, 1 flag ("URGENT") | v2.1.0 (first fix, PR #59), v2.1.1 "Lockdown" (PR #62) | [v2.0.0...v2.1.1](https://github.com/ahaythorpe/check-twice/compare/v2.0.0...v2.1.1), `fix(lyx):` | NAUGHTY, 3 flags: "Verify your password and card PIN", the link, "URGENT" | | | 41/50 → 54/61 | |
| 13 Dec 12:22 | @elodie | "I pasted a fake USPS "$1.99 redelivery fee" text an…" (cut off in the inbox preview) | NAUGHTY, but citing Scamwatch and Australia Post, with the Bin Chicken | v2.2.0 "Right Country" (PR #64) | [v2.1.1...v2.2.0](https://github.com/ahaythorpe/check-twice/compare/v2.1.1...v2.2.0), `fix(elodie):` | NAUGHTY, citing FTC [1] and USPS Inspection Service [2], Porch Pirate, US reporting steps | `public/progress/v2.2.0/before-usps.jpg` (13 Dec 6:07 pm) | `public/progress/v2.2.0/after-usps.jpg` (13 Dec 6:15 pm) | 54/61 → 70/77 (US 10/10, UK 10/10) | |
| 13 Dec 11:42 | @conrs | The inbox preview shows one word, "Nothing"; as Bella passed it on: the examples were "dead easy" but a message they wrote themselves got "Not sure" | NOT SURE on an ordinary message; NAUGHTY on "Hello dad, can you help me…" | v2.3.0 "Fewer Shrugs" (PR #65) | [v2.2.0...v2.3.0](https://github.com/ahaythorpe/check-twice/compare/v2.2.0...v2.3.0), `fix(conrs):` | NICE; and a real NOT SURE now asks "Do you know who sent this?" and stamps again | `public/progress/v2.3.0/before-urgent.jpg`, `before-dad.jpg` (13 Dec 6:07 pm) | `after-urgent.jpg`, `after-dad.jpg`, `after-ask.jpg` (13 Dec 6:18 pm) | 85/97 → 90/97; everyday false alarms 5/20 → 0/20 | |

## Received 17 Dec. not built yet

Six more notes arrived on 17 Dec after the one above. @wenfeng's and @mauribntz's are now built. They are recorded here word for word (from the Merry Shipmas inbox, "What works" line left out). One note is one version, so each waits its turn.

| Time | Who | Their words | Where it stands |
| --- | --- | --- | --- |

## Kind words. no change asked

| Time | Who | Their words |
| --- | --- | --- |
| 17 Dec 15:07 | @geerken | "I thought the idea was lovely and really clear. This was one of my favorite experiences!" |

## Tester confirmed

| Replied | Tester | Version tried | Their words | Picture |
| --- | --- | --- | --- | --- |
| 13 Dec 18:48 | @elodie | v2.2.0 (we replied 18:35) | "Love it: a US scam text should name US agencies, and the neutral Porch Pirate is perfect." | `public/progress/v2.2.0/elodie-reply.jpg` |

Before screenshots for @lyx's message are in `docs/screens/v2.1.0` and on `/progress`. A before clip from the live site is no longer possible: the first fix went live on 13 Dec before PRD v4 asked for clips.
