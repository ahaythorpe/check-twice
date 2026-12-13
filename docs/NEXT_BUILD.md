# Next build: the Elf Crew, result pages and live proof

Bella's build list from 13 Dec 2026, in the order to build it. One small PR per item with tests, a CHECK_LOG entry and before/after replies or screenshots. Follow docs/RELIABILITY.md on every PR. No AI key is needed for any of it: the Elf Crew are small built-in modules.

This file was put together from the items Bella pasted into the build chat (the attached file itself did not arrive). If the original differs, replace this file with it.

When items 1 to 6 are done: stop, tag v2.0.0 and post it for feedback.

| # | Item | Status |
| --- | --- | --- |
| 1 | Detective Elf | Done, PR #44 |
| 2 | Villain match | Done (live since PR #25; more villains join one per release) |
| 3 | Santa's pick | Done, PR #45 |
| 4 | Phone Book Elf, Report Elf, Messenger Elf | Done, PR #45 |
| 5 | iMessage reply format | Done, PR #45 |
| 6 | Email scams and screenshots | Done (emails and web screenshots). A picture sent in iMessage gets a "paste the words" reply; reading it there is not built |
| 7 | Elf images in replies | Seal GIF done in PR #45; web scanning GIF done. Villain sticker: the code is ready but switched off, because no Bin Chicken sticker has been drawn yet (design prompt 43). Add the picture to public/art/sticker/ and name it in src/lib/villains.ts to turn it on |
| 8 | Web chat in an iPhone frame | Done: /chat, linked from the home page. Same brain and follow-ups as iMessage. The "full report" link (item 9) is not sent in the web chat yet |
| 9 | Result pages with a rich preview card | Done: /r/[id], one-tap buttons, picture card. The link rides on Santa's pick; not yet seen on a real phone |
| 10 | Crowd signals, Naughty List wall, savings counter, Scam of the day, live chat mirror | Done: /wall. The counter shows the money scams asked for, not money "saved", because that is what can honestly be counted |
| – | "Try a real scam" demo gallery and the DEMO reply | Done: 12 cards on the home page that run the real check, and DEMO in the chat |

## The items, in Bella's words

1. **Detective Elf:** score the message against the official red-flag rules in data/red-flags.json (Scamwatch, ACMA, myGov, AusPost). Return the top 3 flags, each quoting the exact words from the message plus the source, e.g. "'pay $2.99 within 24h': urgency + small fee (Scamwatch)". Detect lookalike domains (auspost-redeliver.co vs auspost.com.au).
2. **Villain match:** name the Scam Squad villain and the scam type ("Classic Bin Chicken: fake parcel fee").
3. **Santa's pick:** one recommended action plus 3 numbered options. "Reply 1 to get your Scamwatch report written, 2 for your bank's real number and what to say, 3 to warn family, BLOCK for how to block."
4. **Phone Book Elf + Report Elf + Messenger Elf:** handle replies 1, 2, 3 and BLOCK from data/contacts.json and data/scripts.json, returning the pre-written report, the verified number with the word-for-word script, the family warning text and the block steps.
5. **iMessage reply format:** msg 1 is the verdict + 3 flags with quoted words (no links), msg 2 is the seal GIF, msg 3 is Santa's pick. Web result card shows the same, with the quoted words highlighted in the original message.
6. **Email scams:** handle pasted emails and screenshots. Check sender vs display name, lookalike domains, reply-to mismatch, urgent subject lines and attachment bait, and quote each red flag.
7. **Elf images in replies:** after the verdict, send the matching GIF (seal-naughty/nice/not-sure.gif, elf-stamp.gif while scanning on the web). Add the villain sticker when one matches.
8. **Web chat:** on the website, show the whole conversation as a beautiful iMessage-style chat inside an iPhone frame (Elf avatar, typing dots, bubbles rising in, GIFs inline), using the same brain as iMessage, so people without iPhones get the full experience.
9. **Result pages:** after each verdict, store the result (no phone number, use the hashed id) and send a follow-up message "Tap for your full report" linking to /r/[id]. That page shows the animated full report, Santa's one-tap actions (tel: links, pre-filled Scamwatch report with copy + open, Web Share for family warning, block steps), and a "Text the Elf" sms: button. Add a dynamic OG image per result (seal + verdict + villain) so the link shows as a rich card in iMessage. Never put a link in the first reply.
10. **Using the existing Upstash Redis:** store each check (hashed id, verdict, villain, scam fingerprint = normalised domain/number/phrase, est. amount; message text auto-expires after 7 days). Add "N people checked this today" to replies when a fingerprint repeats, a Naughty List wall, a real savings counter, and a Scam of the day. Add a live chat mirror page showing recent Linq conversations (redacted) in the iPhone-frame UI. Never store raw phone numbers.

**Demo gallery:** a "Try a real scam" gallery of 12 Australian examples (SMS, email and screenshot style) covering AusPost, Linkt toll, Hi Mum, myGov/ATO, CommBank alert, fake job, crypto, Netflix, Amazon, Medicare and 2 genuine NICE messages, stored in data/demo-scams.json. Each card runs the real scan flow. Add "Reply DEMO to see a real scam caught" to the iMessage START reply. The examples are written for the demo and modelled on scam types the official sources warn about; label them "based on", never as real people's messages.

## Decisions already made (13 Dec 2026)

- Merge each PR to main once tests and build pass, then check the live site.
- Screenshots are read with the free Tesseract reader, not a paid AI key.
- Privacy for item 10: hashed ids only, never a phone number; message text expires after 7 days; keys only in Vercel; rate limits stay on.
- Test with 10 real-style scams and 2 genuine messages, and show before/after replies.

## Queued next (added 13 Dec 2026, in Bella's words)

Same rules: small PRs, tests, RELIABILITY, CHECK_LOG, keep going without asking.

**Batch 2: proof and polish**

1. Merry Shipmas tracking snippet (once MS_INGEST_KEY is in Vercel). *Blocked until Bella adds the key and the /u.js snippet.*
2. /progress timeline page: each version with before/after screenshots and tester quotes, like Ghost Fees. *Done: /progress. Tester quotes show once there are real ones.*
3. Judges' README: a table of every Linq requirement with a link proving it, the rubric mapped to features, and a 30-second "how to test" section.
4. Tip the Elves: a Stripe Payment Link button in the footer (Bella creates the link), plus an /api/health status badge. *The button waits for Bella's link.*
5. Accessibility pass (WCAG AA, keyboard, screen reader) and a Lighthouse 90+ pass on mobile.
6. Expand the scam eval to 50 real-style AU messages and show the score on /trust. *Done: /trust.*
7. Then fix every item in CHECK_LOG marked as tester feedback, one PR each.

**Batch 3: learned from testing other projects** (log each in CHECK_LOG as "learned from testing other projects")

1. Try-before-trust: put the sample chips and "Try a real scam" demo right under the headline. The first check needs zero typing. *Done: chips in the scan box, gallery below it (PR #53).*
2. One-line value under the logo: "Forward a dodgy text. Get NAUGHTY or NICE in seconds. Free." *Done.*
3. Fear removers next to the buttons: "Free · No sign-up · Never opens links · Never stores your number". *Done.*
4. Tip the Elves only after a verdict, never before. Label it "Optional tip, the Elf works free".
5. Magic scan screen: night-sky gradient, gold star in a dashed glowing ring, "Elf inspecting... 77%" progress bar.
6. Scam Squad card collection: each scam type you catch unlocks that villain's card with a pack-opening animation (glow, card flip, sparkles). Show "3 / 5 villains caught".
7. Elf rank and badges: Trainee, Detective, Head Elf; badges "First catch", "Saved Mum". Stored per browser, no login.

All animations under 1.5 s and reduced-motion safe.

## Two sessions, one repo

On 13 Dec two Claude sessions worked on this repo at once and clashed in the same folder. Rule since then: each session works in its own git worktree (for example `git worktree add ../check-twice-wt2 -b my-branch origin/main`) and never switches branches in a folder another session is using. Both append to docs/CHECK_LOG.md, so on a conflict there, keep both entries.
