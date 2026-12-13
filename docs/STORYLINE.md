# Storyline: how Check Twice evolved

## Why this file exists

Progress is 40 of the 100 points and breaks ties. The progress video has to show Check Twice changing because real people told us something. This file is the script for that video and the rule the build agent follows so the shots exist when we need them.

Hook for every shot: **"Don't click it. Text it."**

## The story, release by release

Melbourne days. "Before" is what the previous release looked like or did. Tester notes come from the PRD's "Answers feedback" column: a note marked *placeholder until a real quote* must be replaced with a real tester's words (with permission) before it goes on /learned or in the video. Never invent a name or a quote.

| Version | Day | Before | Tester note that caused it | After | Shot list |
| --- | --- | --- | --- | --- | --- |
| v1.0.0 "First seal" | Sun 13 | Nothing: empty repo | Own testing (starting point) | Plain cream page, Try it box, verdict card with the wax seal stamp | Already saved: `docs/screens/v1-home-375.png`, `docs/screens/v1-home-1280.png`. Still to take: a NAUGHTY result at 375 and 1280 |
| v1.1.0 "Show your working" | Sun 13 | No proof page | Own testing: judges need to see the proof before the look changes | /learned timeline, README "For judges" table | /learned at 375; README table scroll |
| v2.0.0 "Santa's Scam Desk" | Mon 14 AM | Plain page, demo you can't use on your own message | "UI too plain, the demo is useless: let me scan my own message and tell me how to stop it" (Jay) | Real scan box, red flags highlighted, REJECT/APPROVE seal, Santa's one-tap actions; Linq live in iMessage | Plain page vs night desk; paste AusPost sample, seal stamps; first real iMessage reply on an iPhone |
| ↳ v2.0.0 released | Sun 13 | | | [Release v2.0.0](https://github.com/ahaythorpe/check-twice/releases/tag/v2.0.0), a day early | Saved in `docs/screens/v2.0.0/`: before and after, home and result, 375 and 1280 |
| v2.1.0 "The Elf speaks" | Mon 14 PM | Dry robot replies | "Felt like a robot" (placeholder until a real quote) | Comedy voice, "Elf inspecting..." typing, Bin Chicken joins | Dry reply vs Elf reply side by side; typing bubble |
| ↳ v2.1.0 released as "Seal Slam" | Sun 13 | | "I'd expect asking for a password/PIN to be flagged as NAUGHTY straight away" (@lyx, peer builder: a real quote) | [Release v2.1.0](https://github.com/ahaythorpe/check-twice/releases/tag/v2.1.0) | Saved in `docs/screens/v2.1.0/`. Shot: paste @lyx's message, NOT SURE before vs NAUGHTY after |
| v3.0.0 "Warn the family" | Tue 15 AM | Verdict with no next step | "OK, now what?" (placeholder until a real quote) | Warn my family, Report it, Find the real number | Verdict alone vs 3 action chips; tap Report, form opens with text copied |
| v3.1.0 "Rate the Elf" | Tue 15 PM | No way to say it was wrong | Peer note from the tester link (Ship 1 gate; placeholder until the real note) | 👍/👎 rating, "Tell the Elf what happened", Dodgy Galah joins | Tapback in iMessage; rating on /learned |
| v4.0.0 "Live proof" | Wed 16 AM | Empty page, no sign of use | "Is anyone using this?" (placeholder until a real quote) | Live Naughty List strip, savings counter from real checks | Empty page vs live list; counter counting up |
| v4.1.0 "Lookalike links" | Wed 16 PM | Vague "suspicious link" reason | "Why is it fake?" (placeholder until a real quote) | "This isn't auspost.com.au" reason row, Drop Bear joins | Vague reason vs named domain |
| v5.0.0 "Santa vs the scammers" | Thu 17 AM | Flat list | "Make it shareable" (placeholder until a real quote) | Full /wall scroll, weekly leaderboard, 3D seal | Flat list vs scroll; 3D seal turning |
| v5.1.0 "I caught one" | Thu 17 PM | Nothing to share | Share requests (placeholder until a real quote) | "I caught a scam" share card, Cane Toad joins | Share sheet opening with the card |
| v6.0.0 "Family guardian" | Fri 18 AM | 1:1 chat only | "Can it watch Mum's texts?" (placeholder until a real quote) | Check Twice in a family group chat | 1:1 chat vs family group on an iPhone |
| v6.1.0 "Elf tips" | Fri 18 PM | Verdict only | "Teach me what to look for" (placeholder until a real quote) | One tip per scam type, repeat-scam line, Krampus with the Nordic look | Verdict vs verdict + tip card |
| v7.0.0 "Polish" | Sat 19 AM | Rough edges | All open notes | Speed pass, reduced-motion check, README "For judges" final | v1 vs v7 side by side |
| v7.1.0 "Thank-you" | Sat 19 PM | No credit for testers | People's Choice ask | /learned thank-you wall, optional tip link | Credits roll on /learned |

When a release is tagged, add its GitHub Release link under its row here (and the real quote, replacing the placeholder).

## Capture rule (every PR that changes what users see, and every tag)

1. **Before you change anything**, on the current main (or the Vercel production URL) save:
   - `docs/screens/<version>/before-home-375.png`
   - `docs/screens/<version>/before-home-1280.png`
   - `docs/screens/<version>/before-result-375.png`
   - `docs/screens/<version>/before-result-1280.png`
   The result shots use a NAUGHTY result from the AusPost sample.
2. **After the change**, on the PR's Vercel preview, save the same four as `after-*`.
3. **In the PR body**, write a 10-second screen-recording shot list: paste the sample, the Elf scans, the seal stamps, Santa's button. Bella records it on her phone or Mac.
4. **Feedback-to-fix log** (PRD and /learned): add the tester quote that drove the change and the PR link. Own testing is fine; say so.
5. **On a tag**, add the GitHub Release link to the storyline row above.

Use Playwright (it's installed) or the browser screenshot tool. If neither works, list the shots in the PR body for Bella to take. Backend-only PRs (webhook, tests) skip screenshots but still note what changed for the video, e.g. "first real iMessage reply".

## Progress page (suggestion)

A simple `/progress` page, or extend `/learned`, like Ghost Fees' /progress:

- one card per version, newest first: before/after thumbnails (copied from `docs/screens/<version>/` to `public/progress/<version>/`), the tester quote, what changed, PR and release links;
- a running count of versions and merged PRs, taken from real data (`src/lib/learned.ts` or the GitHub API), never typed in by hand;
- honest labels only: no fake quotes, no made-up counts, placeholders hidden until a real quote exists.

## Final video (Sun 20)

60 to 90 seconds, in this order:

1. 0-5 s: hook on screen, "Don't click it. Text it."
2. 5-15 s: v1.0.0 plain page, the starting point.
3. 15-60 s: one beat per release: tester quote on screen, then the before/after pair, then the 10-second clip.
4. 60-75 s: live iPhone run: tap START, forward the AusPost text, seal reply, reply 1, report text arrives.
5. 75-90 s: v1 vs latest side by side, then the live link and the Linq number.
