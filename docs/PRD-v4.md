# Check Twice PRD v4: from tester notes to versions

**Builds on:** PRD-v3.md, agent-next-build.md, ui-study-life-rpg-textmas.md
**Written:** Sun 13 Dec 2026 · **Site:** check-twice.vercel.app · **Elf number:** +1 650 531 9005
**Challenge:** Merry Shipmas, Linq "One Text Away" · **Submit by:** Sat 19 Dec 23:59 PT (Sun 20 Dec 6:59 PM Melbourne)

---

## 0. What changed since v3 (read this first)

- **The plan is now driven by real notes.** Three outside testers wrote in on 13 Dec. Every version from here answers one named note.
- **One version a day**, not two. Each version = one tester note → one fix → commits → tag → publish on Merry Shipmas with the note linked.
- **Hero audience:** Aussie families (default AU), but it must work for US and UK people too, because testers are global.
- **Why it matters:** Progress across versions from feedback is 40 of 100 points and breaks ties. Works 20, verified outside users 20, craft 20.

---

## 1. The three notes (13 Dec)

| Time | Tester | Did it work? | What hurt | What they loved | Becomes |
| --- | --- | --- | --- | --- | --- |
| 11:42 | @conrs | "Yes, smooth" | A message they wrote themselves got "Not sure" | "Dead easy", the example buttons | **v2.3** |
| 12:22 | @elodie | Yes | A USPS $1.99 text cited Australia Post and Scamwatch; the Bin Chicken joke is too Aussie. Wants brand-matched sources, or to be asked their country once | Numbered inline highlights, the wax seal, the Stop it checklist | **v2.2** |
| 15:24 | @lyx | "Mostly" | A bank-lock text asking for password + card PIN at a lookalike domain got only NOT SURE, with just "URGENT" flagged. Reporting steps are AU-only | Parcel sample's inline flags, plain-English WHY, tickable checklist, dinner plans came back NICE | **v2.1** |

**Pattern:** the scan looks great and feels easy. The brain is the weak spot: it under-calls obvious scams (PIN request), over-calls "Not sure" on normal writing, and assumes everyone is Australian.

### How to answer each note on Merry Shipmas

- **Thanks**: tap it on all three now. It's a quick "I read this, thank you".
- **Hurts, but true**: tap it on @lyx and @elodie. Their notes found real bugs. It's an honest, friendly reaction and shows judges you took the hit.
- **Publish version with this note**: use it when that note's version is live (v2.1 for @lyx, v2.2 for @elodie, v2.3 for @conrs). This is what earns the "1/1" feedback credit.
- **Link an existing version in My Project**: only if you already shipped a fix for that note and forgot to link it.
- **Log fix only (no credit)**: avoid. It records the fix without the version credit.

### Ready-to-paste publish notes and replies

Fill the `<...>` bits after deploy. The publish note goes in the **Publish version with this note** box (the link is where you say what you fixed and how). The reply goes to the tester under REPLIES.

**@lyx → v2.1.0 "Lockdown"**

> **Publish note:** v2.1.0 Lockdown, from @lyx's note (13 Dec 15:24). A bank-lock text asking for a password and card PIN at a lookalike domain only got NOT SURE, with just "URGENT" flagged. Fixed: any request for a PIN, password, one-time code or card details is now always NAUGHTY and shown as flag #1 with the exact words quoted. Fake domains are named against the real one ("anz-secure-login.com is not anz.com.au"). Flags are ranked so urgency never hides a stronger reason. Added 11 bank-lock variants to our eval (score <N/M> on /trust) and US/UK reporting steps. Release: <github release link> · Commits: <compare link v2.0.0...v2.1.0>
>
> **Reply:** Thanks lyx, you were right: a PIN request should never be "not sure". Your exact text now comes back NAUGHTY with the PIN request flagged first and the fake domain named, and there are reporting steps outside Australia too. Could you give it one more try? check-twice.vercel.app 🎅

**@elodie → v2.2.0 "Right Country"**

> **Publish note:** v2.2.0 Right Country, from @elodie's note (13 Dec 12:22). A USPS $1.99 text was correctly NAUGHTY but cited Australia Post and Scamwatch, and the Bin Chicken joke only made sense to Aussies. Fixed: sources now match the brand's country (USPS → USPS Inspection Service + FTC, Royal Mail → Action Fraud), we detect your country from the brand or your number and ask once if unsure (AU default), and US/UK users get their own villains and reporting steps. Added US and UK eval sets (<scores> on /trust), plus a cleanup pass (no console errors, Lighthouse <score>). Release: <link> · Commits: <compare link v2.1.0...v2.2.0>
>
> **Reply:** Thanks elodie, this was a great catch. Your USPS text now cites USPS and the FTC instead of Australia Post, the villain is one you'll actually get, and it asks your country once if it can't tell. The inline highlights, seal and Stop it checklist you liked are all still there. Would love your take on the new version!

**@conrs → v2.3.0 "Fewer Shrugs"**

> **Publish note:** v2.3.0 Fewer Shrugs, from @conrs's note (13 Dec 11:42). The examples were "dead easy", but a message they wrote themselves got NOT SURE. Fixed: ordinary messages with no link, money, code or urgent ask now come back NICE. When the Elf is still unsure, it says what would change its verdict and asks one follow-up question ("Do you know who sent this?"), then re-stamps. Added 20 everyday messages to the eval; NOT SURE on normal messages dropped from <x%> to <y%>. Release: <link> · Commits: <compare link v2.2.0...v2.3.0>
>
> **Reply:** Thanks conrs, glad the example buttons felt easy! You were right that the Elf shrugged too much on normal messages. Now a regular message comes back NICE, and if it's still unsure it tells you why and asks you one quick question. Try writing your own again and see if it does better?

---

## 2. Version roadmap

Every version follows the same five steps:

1. **Note**: pick one tester note. Record the BEFORE clip (section 5) before writing any code.
2. **Fix**: paste the version prompt (section 3) into the VS Code agent.
3. **Commits**: every commit for that note is prefixed `fix(<handle>):`, e.g. `fix(lyx): treat PIN requests as NAUGHTY`. Non-feedback work uses `feat:`, `chore:` or `docs:`.
4. **Tag**: `git tag -a v2.1.0 -m "v2.1.0 Lockdown: from @lyx"` then `git push --tags`, plus a GitHub Release with the note quoted.
5. **Publish**: deploy, record the AFTER clip, then on Merry Shipmas tap **Publish version with this note** on that tester's note. Paste the release link and one line: "You said X. We changed Y. Try it: Z."

| Version | Day (Melbourne) | Name | Tester note | Fix (headline) | Proof the judge sees |
| --- | --- | --- | --- | --- | --- |
| **v2.0.0** | Mon 14 | Seal Slam | Jay's own + @conrs "dead easy" (keep it) | Seal stamp slam, guided "NEXT 1/5 · Lead me ▸" first run, How it works + Under the hood section, public /api/health, verdict route, /trust page | Before/after of first visit; /api/health 200 |
| **v2.1.0** | Tue 15 | Lockdown | @lyx 15:24 | Hard NAUGHTY rules (password, PIN, OTP, card details), lookalike domains, flag ranking, eval +11 variants with score on /trust, non-AU reporting line | Same bank-lock text: NOT SURE → NAUGHTY with 3 ranked flags |
| **v2.2.0** | Wed 16 | Right Country | @elodie 12:22 | Brand/country-matched sources, ask country once (AU default), localised villains, US/UK eval, cleanup PR (dead code, console errors, mobile, Lighthouse 90+) | Same USPS text: AusPost/Scamwatch → USPS/FTC, US villain |
| **v2.3.0** | Thu 17 | Fewer Shrugs | @conrs 11:42 | Fewer NOT SUREs on hand-written messages: better reasoning, "what would change my mind", one follow-up question | Same hand-written text: NOT SURE → NICE or a clear follow-up |
| **v2.4.0** | Fri 18 | Notes from new testers | Whatever Thu's 2 new testers say | Smallest high-value fix from new notes | Before/after for that note |
| **Sat 19** | Submit day | Freeze + film | All open notes answered | Record the progress video and demo video, submit before the deadline | Video, CHANGELOG, FEEDBACK table |

**Rule:** if a day's testers find a worse bug than the planned one, swap it in. The roadmap is a default, not a promise.

### What "done" means for each version

- [ ] The tester's exact message (or a close copy) now gets the right result on web AND on iMessage via Linq
- [ ] The eval score went up or stayed the same, and is shown on /trust
- [ ] BEFORE and AFTER clips are saved with the right names
- [ ] CHECK_LOG, CHANGELOG and FEEDBACK rows are filled
- [ ] Tag, GitHub Release, deploy, and Merry Shipmas publish with the note linked
- [ ] 2 new outside testers have the tester link for the next day

---

## 3. Paste-ready agent prompts

Paste one whole block into the VS Code Claude Code agent. Each one starts with the same rules block so you can paste it standalone.

### 3.0 Shared rules (already inside every prompt below)

```
RULES FOR THIS VERSION
- Pull main first. Work on a branch named v<version>-<handle>.
- Small commits. Every commit that answers the tester note starts with fix(<handle>): and says what changed in plain words.
- Never use the word "safe". NICE reads: "No red flags found. Still check in the official app."
- Reliability: webhook answers 200 fast, fallback reply on any error, reply under 15 s, never a 500, no phone numbers stored or shown, /api/health and /api/turns stay up.
- Linq: no links in the first reply, START sms: button above the fold, no login.
- No AI key needed for the core flow; any LLM step must have a rules-only fallback.
- Add tests for every rule you add. Run the eval (npm run eval) and print the score.
- Append to docs/CHECK_LOG.md, CHANGELOG.md and docs/FEEDBACK.md (formats in docs/TRACKING.md).
- At the end print: the commit list (git log --oneline main..HEAD), the eval score before and after, and the exact test message I should use for my AFTER clip.
```

### 3.1 v2.0.0 "Seal Slam" (first run + under the hood)

```
You are working on Check Twice (Santa's Scam Desk), Next.js on Vercel, Linq iMessage live at +1 650 531 9005.
Version: v2.0.0 "Seal Slam". Branch: v2.0-seal-slam.

[paste RULES FOR THIS VERSION here]

Goal: make the first 10 seconds unforgettable and make the craft visible to judges. Keep the example buttons (tester @conrs called them "dead easy").

Build:
1. Seal slam. When a verdict lands, the wax seal (public/art/gif/seal-naughty.gif, seal-nice.gif, seal-not-sure.gif) drops from above, squashes on impact, throws a small dust puff and a 6px screen shake. Under 1.2 s. Reduced motion: simple fade. Commit as feat(seal): ...
2. Guided first run, like a game coach bar: "NEXT · 1/5 · <step> · Lead me ▸ · ✕". Steps: 1 tap an example, 2 watch the scan, 3 read the WHY flags, 4 tick the Stop it checklist, 5 text the Elf (sms: link). "Lead me" scrolls and highlights the target. Skippable, remembered in localStorage, never blocks the START button.
3. "How it works" section: three numbered beats 01 Paste or text it · 02 The Elf checks it against official red flags · 03 Santa stamps it and tells you what to do. One line each.
4. "Under the hood" section for judges: links to /api/health, /api/turns, the verdict route (/api/brain or /api/check, whichever exists), and /trust. One line on how a reply is split into iMessage bubbles. One line on privacy: we store a one-way hash of your number, never the number.
5. Make /api/health public and return {ok, version, uptime_s, last_reply_ms}. version comes from package.json.
6. /trust page: what we check, the official sources, the eval score (placeholder until v2.1), what we store and for how long, how to report a wrong verdict.
7. Remove the repeated how-to blocks so the page has one how-to only.

Test: Lighthouse mobile 90+, 375px looks right, reduced motion works.
Tag v2.0.0 when done.
```

### 3.2 v2.1.0 "Lockdown" (from @lyx)

```
You are working on Check Twice (Santa's Scam Desk), Next.js on Vercel, Linq iMessage live.
Version: v2.1.0 "Lockdown". Branch: v2.1-lyx. Commit prefix for this note: fix(lyx):

[paste RULES FOR THIS VERSION here]

Tester note (@lyx, 13 Dec 15:24): "Mostly". A bank-lock text asking for their password and card PIN at a lookalike domain got only NOT SURE, with only "URGENT" flagged. They expect any PIN or password request to be NAUGHTY. Reporting steps are Australia-only. They loved the inline flags, the plain-English WHY, the tickable checklist, and that dinner plans came back NICE. Keep all of those.

Fix:
1. Hard NAUGHTY rules (override everything else, no LLM can soften them):
   - asks for a password, passcode, PIN, card number, CVV, expiry, one-time code / OTP / verification code, or "verify your identity" via a link
   - asks you to read back or forward a code
   - link domain looks like a known brand but isn't its real domain
   Each hard rule shows as flag #1 with the quoted words, e.g. 1 "enter your card PIN": real banks never ask for your PIN by text (Scamwatch / FTC / Action Fraud).
2. Lookalike domain check in lib/lookalike.ts: compare link hosts against data/brands.json (real domains for 40 brands: AU banks, AusPost, myGov, ATO, Linkt, Telstra; US USPS, UPS, FedEx, IRS, Chase, Bank of America, Wells Fargo, Apple, Amazon, PayPal; UK Royal Mail, Evri, DVLA, HMRC, Barclays, HSBC, Lloyds, Monzo). Catch: extra words (anz-secure-login.com), swapped TLD (.co, .info, .top, .xyz), typos and digit swaps (paypa1), subdomain tricks (anz.com.au.verify-id.net), punycode. Quote it as: "anz-secure-login.com is not anz.com.au".
3. Flag ranking: hard rules first, then lookalike link, then money/fee, then urgency, then tone. Show the top 3 only. "URGENT" alone must never be the only reason when a stronger flag exists.
4. Eval: add 11 variants to data/eval/cases.json, all NAUGHTY: lyx's bank-lock text and 10 rewordings (PIN, password, OTP, "verification code", "confirm card details", lookalike only, plus 2 US and 2 UK versions). Keep the dinner-plans case NICE. Show the score on /trust as "Eval: N/M correct (updated <date>)".
5. Non-AU reporting line: after the AU steps add "Not in Australia? US: reportfraud.ftc.gov · UK: forward to 7726 and report at actionfraud.police.uk". (v2.2 will localise fully.)
6. Same fix in iMessage replies: message 1 must lead with the hard-rule flag.

Print my AFTER test message: lyx's original bank-lock text.
Tag v2.1.0 when done.
```

### 3.3 v2.2.0 "Right Country" (from @elodie)

```
You are working on Check Twice (Santa's Scam Desk), Next.js on Vercel, Linq iMessage live.
Version: v2.2.0 "Right Country". Branch: v2.2-elodie. Commit prefix for this note: fix(elodie):

[paste RULES FOR THIS VERSION here]

Tester note (@elodie, 13 Dec 12:22): a USPS $1.99 text was NAUGHTY fast and they loved the numbered inline highlights, the wax seal and the Stop it checklist. But it cited Australia Post and Scamwatch for a USPS message, and the Bin Chicken joke is too Aussie. They want sources that match the brand, or to be asked their country once.

Fix:
1. Country: AU is the default. Detect in this order: brand in the message (USPS → US, Royal Mail → UK, AusPost → AU), then phone number prefix on Linq (+1, +44, +61), then browser locale. If still unsure, ask once: "Where are you? 🇦🇺 AU · 🇺🇸 US · 🇬🇧 UK · Other". Web: small pill under the scan box, saved in localStorage. iMessage: reply AU / US / UK, saved against the hashed id only.
2. Brand-matched sources: each flag cites the source for the brand's country. data/sources.json: AU Scamwatch, ACMA, AusPost, myGov; US FTC, USPS Inspection Service, IRS; UK Action Fraud, NCSC, Royal Mail. Never cite an AU source for a non-AU brand.
3. Localised reporting and Stop it checklist: AU Scamwatch + bank; US reportfraud.ftc.gov + forward to 7726 (SPAM); UK forward to 7726 + Action Fraud. Bank numbers only from data/contacts.json with verified numbers.
4. Localised villains: keep the Aussie Scam Squad for AU (Bin Chicken etc). Add a neutral line-up for US/UK, e.g. "The Porch Pirate" (parcel fees), "The Fake Banker" (bank/PIN), "The Taxman Impostor" (IRS/HMRC), "The Wrong-Number Friend" (Hi Mum/romance). Jokes must make sense without Aussie slang.
5. Eval: add US and UK sets (at least 8 each, NAUGHTY and NICE). Show score per country on /trust.
6. Cleanup PR (separate branch v2.2-cleanup, prefix chore:): remove dead code and unused files, zero console errors on / and /r/[id], 375px fixes, Lighthouse mobile 90+ on Performance, Accessibility, Best Practices, SEO. Paste the Lighthouse scores in the PR.

Print my AFTER test message: elodie's USPS $1.99 text.
Tag v2.2.0 when done.
```

### 3.4 v2.3.0 "Fewer Shrugs" (from @conrs)

```
You are working on Check Twice (Santa's Scam Desk), Next.js on Vercel, Linq iMessage live.
Version: v2.3.0 "Fewer Shrugs". Branch: v2.3-conrs. Commit prefix for this note: fix(conrs):

[paste RULES FOR THIS VERSION here]

Tester note (@conrs, 13 Dec 11:42): "Yes, smooth". Loved the example buttons ("dead easy"). But a message they wrote themselves got "Not sure". Hand-written, normal messages should not shrug.

Fix:
1. Diagnose first: run 20 ordinary hand-written messages (dinner plans, "running late", a parent asking about pick-up, a work reminder, a friend sharing a real link) and log why each got NOT SURE. Put them in data/eval/cases.json as NICE.
2. Better reasoning: NOT SURE only when there is a real mixed signal (e.g. an unknown link but no ask, or money talk from an unknown number). No red flags + no link + no money/code/urgency ask = NICE.
3. "What would change my verdict": every NOT SURE shows one line: "I'd say NAUGHTY if it asks for money, a code or a login. I'd say NICE if you know the sender and the link goes to the real site."
4. One follow-up question instead of a shrug: "Do you know who sent this?" with buttons Yes / No / Not sure (web) and reply 1 / 2 / 3 (iMessage). The answer re-runs the verdict and the seal re-stamps.
5. Eval: NOT SURE rate on NICE cases must drop; print before/after. No NAUGHTY case may drop to NICE.

Print my AFTER test message: a hand-written message like conrs's (ask Jay for theirs if saved).
Tag v2.3.0 when done.
```

### 3.5 v2.4.0+ (template for new notes)

```
You are working on Check Twice (Santa's Scam Desk), Next.js on Vercel, Linq iMessage live.
Version: v2.<n>.0 "<short name>". Branch: v2.<n>-<handle>. Commit prefix: fix(<handle>):

[paste RULES FOR THIS VERSION here]

Tester note (@<handle>, <date time>): "<their exact words>"
What they loved (keep it): <...>
Smallest change that fixes it: <...>
Proof: the same input that failed now gives <expected result> on web and iMessage. Add it to the eval.
Tag v2.<n>.0 when done.
```

---

## 4. Progress tracking system

Three files in the repo, one row per change. Paste this prompt once to set them up:

```
Create docs/TRACKING.md explaining the three logs below, and create the files with headers.
1. docs/FEEDBACK.md: one table, one row per tester note.
2. docs/CHECK_LOG.md: one entry per PR.
3. CHANGELOG.md: one section per version (Keep a Changelog style).
Add an npm script "log:commits" that prints: git log --since="<arg>" --date=format:"%d %b %H:%M" --pretty="%ad  %h  %s"
Commit as docs: add progress tracking.
```

### docs/FEEDBACK.md (the master table: judges read this)

| Timestamp (note) | Tester | Quote | Verdict before | Fix version | Commits | Verdict after | Before clip | After clip | Eval score | Published on Merry Shipmas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 13 Dec 15:24 | @lyx | "Mostly… expected PIN request to be NAUGHTY" | NOT SURE, 1 flag | v2.1.0 | fix(lyx) ×N, link | NAUGHTY, 3 flags | v2.1_lyx_before_phone.mov | v2.1_lyx_after_phone.mov | 31/42 → 42/42 | ✅ link |
| 13 Dec 12:22 | @elodie | "Cited Australia Post for a USPS text" | AusPost/Scamwatch | v2.2.0 | fix(elodie) ×N | USPS/FTC | … | … | … | … |
| 13 Dec 11:42 | @conrs | "Wrote one and got Not sure" | NOT SURE | v2.3.0 | fix(conrs) ×N | NICE or follow-up | … | … | … | … |

### docs/CHECK_LOG.md (per PR, 3 lines)

```
## 2026-12-15 14:10 · PR #41 · fix(lyx): hard NAUGHTY rule for PIN/password/OTP
What changed: any request for a PIN, password, OTP or card details is NAUGHTY and ranked flag #1.
How to test: paste lyx's bank-lock text on / or text it to the Elf → NAUGHTY with "enter your card PIN" flagged first.
Driven by: @lyx, 13 Dec 15:24 (outside tester).
```

### CHANGELOG.md (per version)

```
## [2.1.0] Lockdown · 2026-12-15
Driven by: @lyx (13 Dec 15:24) "Mostly… expected a PIN request to be NAUGHTY"
### Fixed
- PIN, password, OTP and card-detail requests are always NAUGHTY (fix(lyx))
- Lookalike domains named against the real one (fix(lyx))
### Added
- Eval +11 bank-lock variants; score on /trust: 42/42
- Reporting line for US and UK
Clips: clips/v2.1/
```

### A tiny daily scoreboard (top of FEEDBACK.md)

| Day | Version | Notes in | Notes fixed | Outside testers (total) | Linq texters (total) | Eval |
| --- | --- | --- | --- | --- | --- | --- |
| Sun 13 | v1.x | 3 | 0 | 3 | ? | ? |

---

## 5. Recording instructions (step by step)

You need two clips per version: **BEFORE** (the bug, before you code) and **AFTER** (the fix, after deploy). Each on **phone** (iMessage via Linq) and **web**. That's 4 short clips per version, 10 to 20 seconds each.

### One-time setup (10 min)

1. **Folder:** on your Mac make `CheckTwice-clips/` with subfolders `v2.0`, `v2.1`, `v2.2`, `v2.3`, `v2.4`, `final`.
2. **iPhone:** Settings → Control Centre → add Screen Recording. Turn on Do Not Disturb so no personal notifications show. Long-press the record button and turn Microphone off (you'll add voice later).
3. **Mac:** Cmd+Shift+5 → "Record Selected Portion" → draw a box around a 1280×800 browser window. Options → Show Mouse Clicks on. Use a clean Chrome profile with no bookmarks bar.
4. **Test messages:** save each tester's exact message in Notes so you can paste the identical text before and after.

### File naming

```
<date>_<version>_<handle>_<before|after>_<phone|web>.mov
2026-12-14_v2.1_lyx_before_phone.mov
2026-12-15_v2.1_lyx_after_web.mov
2026-12-15_v2.1_commits_screen.mov
```

### BEFORE clip (record before you write any code)

1. Open the live site (or the Elf chat) in the version that has the bug.
2. **Web:** start recording → paste the tester's message → let the verdict land → hover the bad part (e.g. only "URGENT" flagged) for 2 seconds → stop.
3. **Phone:** start recording → open Messages to the Elf → paste and send → wait for every reply bubble → scroll slowly once → stop.
4. Rename both files right away using the naming rule.
5. Screenshot the tester's note on Merry Shipmas (handle + timestamp visible) → `<version>_<handle>_note.png`.

### AFTER clip (record after deploy, never on localhost)

1. Check the deploy: open check-twice.vercel.app/api/health and confirm the new `version` number shows. Record this for 3 seconds at the start of the web clip; it proves the fix is live.
2. **Web:** same message, same window size, same steps as BEFORE.
3. **Phone:** same message to the Elf, same steps.
4. **Commit list on screen:** open the VS Code terminal, font size 18, run:
   `git log v2.0.0..v2.1.0 --date=format:"%d %b %H:%M" --pretty="%ad  %h  %s" --grep="fix(lyx)"`
   Record 5 seconds of the list, slowly scrolling. Save as `<date>_<version>_commits_screen.mov`.
5. Record 3 seconds of the GitHub Release page for the tag.
6. Fill the FEEDBACK row with the clip names, then publish on Merry Shipmas.

### Tips

- Same message, same zoom, same window. The only change on screen should be the fix.
- Keep each clip under 20 s. Trim in Photos or QuickTime (Cmd+T).
- No real phone numbers on screen. Crop the top of the phone if your number shows.

---

## 6. Progress video (60 to 90 s)

**Goal:** show the 40-point story: real people said X, we shipped Y, here's proof.

| Time | On screen | Voice-over (Jay) |
| --- | --- | --- |
| 0–6 s | v1 page, then the current page, hard cut | "Check Twice on day one, and today. Every change came from a real tester." |
| 6–10 s | FEEDBACK.md table, scrolling | "Three testers, three notes, three versions." |
| 10–30 s | @lyx note screenshot → BEFORE web (NOT SURE, only URGENT) → AFTER phone (NAUGHTY, PIN flagged) → commits screen | "lyx sent a fake bank text asking for their PIN. We said 'not sure'. That's wrong. Now any PIN or password request is naughty, and we name the fake domain." |
| 30–50 s | @elodie note → BEFORE (Australia Post on a USPS text) → AFTER (USPS + FTC, US villain) → country pill | "elodie is in the US. We sent them to Australia Post. Now sources match the brand, and we ask your country once." |
| 50–65 s | @conrs note → BEFORE (NOT SURE on a normal text) → AFTER (NICE, or a follow-up question) | "conrs wrote their own message and we shrugged. Now we explain what would change our mind, or just ask." |
| 65–80 s | /trust eval score climbing (e.g. 31 → 42 → 58 → 70), tags list v2.0 to v2.4 | "Every fix is in our eval. The score's public on the trust page." |
| 80–90 s | Phone texting the Elf, seal slams NAUGHTY, end card: "Don't click it. Text it." + number | "Don't click it. Text it. Thanks lyx, elodie and conrs." |

Name the file `final/check-twice-progress.mp4`. Captions on (CapCut auto-captions or iMovie titles).

---

## 7. Demo video script (60 s)

| Time | On screen | Voice-over |
| --- | --- | --- |
| 0–5 s | A scary text arrives on an iPhone: "ANZ: your account is locked. Verify PIN at anz-secure-login.com" | "Your mum gets this text. Is it real?" |
| 5–10 s | Hero: "Don't click it. Text it." + START button | "Don't click it. Text it to the Elf." |
| 10–25 s | Forward to the Elf on iMessage → typing dots → reply bubbles: NAUGHTY, 3 quoted flags, seal GIF | "In seconds the Elf stamps it naughty and shows exactly why: it asks for your PIN, and that's not ANZ's real site." |
| 25–35 s | Santa's pick: "Reply 2 for ANZ's real number" → reply with 13 22 73 and what to say | "Then Santa tells you what to do next, with the real number." |
| 35–45 s | Web: paste a USPS text → country pill shows US → FTC + USPS sources | "It works in Australia, the US and the UK." |
| 45–52 s | Normal dinner-plans text → NICE seal | "And it won't cry wolf on your normal messages." |
| 52–60 s | /trust page eval score + end card with the number | "No app, no login. Text +1 650 531 9005. Check twice." |

---

## 8. Daily loop (one version a day)

| When (Melbourne) | Do this | Done when |
| --- | --- | --- |
| **Morning** | Read new notes on Merry Shipmas. Pick one. Tap Thanks (and Hurts, but true if earned). | One note chosen, row started in FEEDBACK.md |
| | Record the BEFORE clips (web + phone) and the note screenshot | 3 files saved |
| **Midday** | Paste the version prompt into the VS Code agent. Review each commit. | Branch has fix(handle): commits, eval passes |
| **Afternoon** | Merge, deploy, check /api/health shows the new version | Live |
| | **Linq phone test:** from your iPhone, text the Elf: START, the tester's message, one NICE message, and reply 1 / 2. Every reply under 15 s, no link in the first reply. | All 4 pass |
| | Record AFTER clips + commits screen + release page | 4 files saved |
| **Evening** | Tag, GitHub Release, CHANGELOG, CHECK_LOG, FEEDBACK row | All filled |
| | Publish on Merry Shipmas with the note linked; reply to the tester: "You said X, we changed Y, try it" | Published |
| | **Recruit 2 new outside testers** (family group chat, finance contacts, a parent or grandparent). Send the tester link + the Elf number. | 2 people said yes |

**Daily checks before tagging:** / and /api/health 200 · /api/turns shows live turns with no phone numbers · median reply under 6 s, never over 15 s · 375px looks right · Lighthouse mobile 90+ · the tester's message passes on both web and iMessage.

---

## 9. Rubric tracker (v4)

| Points | What we do | Proof |
| --- | --- | --- |
| **40 Progress** | 5 versions, each tied to a named note; fix(handle): commits; tags + releases | FEEDBACK.md, CHANGELOG, Merry Shipmas published versions, progress video |
| **20 Works** | Live site, /api/health, Linq iMessage replies under 15 s | Judge texts the Elf |
| **20 Outside users** | 2 new testers a day (target 10+ by Sat), plus real texters on Linq | Merry Shipmas counts, /api/turns |
| **20 Craft** | Seal slam, guided first run, inline numbered flags, localised villains, /trust eval score | First 10 seconds on the page |

## 10. Token budget (shared account, tight weekly limit)

Budget: about 6% today and 5% tomorrow (until 4 PM). Spend it on the fix, not on chat.

- **One version per agent session.** Start fresh, paste the prompt, stop at the tag. Then `/clear` before the next version.
- **`/compact` between tasks** inside a version (e.g. after the rules commit, before the eval). Run it as soon as a task is done, not when the context is already full.
- **Point to files, don't paste them.** Save each prompt as `docs/prompts/v2.1.md` and say "Do docs/prompts/v2.1.md". Never paste logs, whole files or screenshots unless asked.
- **Cheaper model for small fixes** (copy, CSS, one-line bugs): `/model` → Sonnet or Haiku. Keep the bigger model for the detection rules and eval only.
- **No autonomous loops.** No "keep going until everything passes", no subagents, no deep research, no repeated full test runs. Run the eval once at the end, and only the failing tests while fixing.
- **Stop at each tag.** Recording, tagging, publishing and replying to testers are done by you by hand, not by the agent.
- **Ask for short answers.** End prompts with "Reply in 5 lines max: commits, eval before/after, AFTER test message."
- **Batch small asks.** Collect small fixes in a list and send them together once, rather than one message each.
- **If the budget runs low:** skip v2.4, ship v2.1 → v2.3 well, and use Sat for recording only (no tokens needed).

## 11. Out of scope this week

Fetch.ai, 3D models (unless free time on Fri), family group chat, the Naughty List wall beyond what exists. If a tester asks for one of these, log it in FEEDBACK.md as "Later" with a reply that says so.
