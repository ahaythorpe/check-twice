# Check Twice PRD v6 (short, current)

**This is the one current PRD.** It replaces PRD-v5.1 as the build order. v5.1 was never run, so its rows are folded in below. Anything not repeated here (country config table, US eval samples, Plain Words rules, Nerd Elf art prompt, cut-off fixes, publish note format) stays in PRD-v5.1 and is linked by section.

**Site:** check-twice.vercel.app · **Elf:** +1 (650) 531-9005 (Linq) · **Stack:** Lovable plus Vercel, built with the VS Code agent, Jay pastes
**Submit by:** Sat 19 Dec 23:59 PT = **Sun 20 Dec 6:59 PM Melbourne**
**Rubric:** progress across versions 40 (tie-break) · works 20 · verified outside users 20 · craft 20
**Budget:** at most half of the weekly Claude limit for the whole week. Each version has its own slice (section 3).

Jay's screenshots from the update doc are in `prd/v6-screens/` (image1 to image11). Drop them in the repo as `docs/proof/<ver>/before-*.png` for the BEFORE side.

---

## 1. Day plan (Melbourne time, one version per day, value order)

Every version ships live and gets tested by at least 2 outside people before the next one starts. A worse bug from a tester replaces the next row (swap rule).

| Day | Version | What ships | Why this order | Model and slice |
| --- | --- | --- | --- | --- |
| Mon 14 AM | **v2.9 Use My Art** | Every emoji or placeholder swapped for Jay's GIFs and ChatGPT images (`public/art/chatgpt/`). New UI from `design/live-screen.html` ported where missing. Missing art gets a placeholder card and a ChatGPT prompt in `docs/art-requests.md`. Before and after screenshots. Prompt: `prd/v2.9-use-my-art-prompt.md` | The live app ignores Jay's art. Craft 20 and every later demo clip need it | Sonnet. 6% |
| Mon 14 PM | **v3.0 It Works** | Photo upload in iMessage fixed. Web Elf chat with the same buttons, jokes, photo upload and sample scams as iMessage. Nerd Elf picture plus clickable source list (AU US UK) | Works 20 and the Linq demo both break without the photo. Every later version builds on the shared chat | Sonnet. 10% |
| Tue 15 | **v3.1 Right Country** | US uses Porch Pirate and US sources only. UK and AU get their own. Phone numbers tap to dial. Report links go straight to the report form and say when. Big 4 bank steps per country plus Other. Already paid path | Fixes the tester note (@elodie USPS cited AusPost). Biggest trust bug | Opus for country logic. Sonnet for data rows. 12% |
| Wed 16 | **v3.2 Craft** | NAUGHTY scroll not cut off. Gold circles on info boxes. No commas or dashes in any app copy. Animated villain duels: Aussie Santa vs Bin Chicken, Santa vs Porch Pirate, with varied phrases. Remaining motion moments 2 3 6 7 | Craft 20. Needs the country villains from v3.1 | Sonnet. 6% |
| Thu 17 | **v3.3 Family Warning** | Warning message: they nearly got scammed, signs they spotted, what they already did, what family can do. Helper Elves walk the user through report, check, lock, delete, call bank, or send to family to step in | Best Consumer Flow ($300) and the strongest demo moment | Sonnet. 8% |
| Fri 18 | **v3.4 Tester Fixes** | Smallest high value fix per new tester note (template v5.1 §6.7). Pull Lockdown and Fewer Shrugs rows from v5.1 §6.1 and §6.3 only if testers hit them | Progress 40 rewards visible feedback loops | Sonnet. 2% |
| Sat 19 | **Progress videos** | Animated progress video with the characters. Record AFTER clips per version | Video won last time. Fable costs the most so it runs last and once | Fable 5.2. 6% |
| Sun 20 by 5 PM | **Submit** | Freeze code. Pin the best version. Judges' 30 second test on a real iPhone. Submit with 2 hours spare | Only the final submission counts | No agent. 0% |

Total about 50%. If usage hits 40% before Fri, skip v3.4 and go straight to videos.

---

## 2. Version specs (numbered items the agent copies into CHECK_LOG)

### v2.9 Use My Art (Jay 14 Dec: "the UI is not using my generated images")
Full items in `prd/v2.9-use-my-art-prompt.md`. Inventory every image and emoji. Swap in Jay's GIFs and ChatGPT images by screen and verdict. Make play once copies and still frames. Nothing cropped. Port the new UI from `design/live-screen.html` where missing, with motion moments 1, 4 and 5 (other moments in v3.2). Any missing character gets a placeholder card plus a ChatGPT prompt for Jay in `docs/art-requests.md`, never an emoji. Before and after screenshots.

### v3.0 It Works (Jay's phone test 13 to 14 Dec)
Prompt: `prd/v3.0-works-prompt.md` (paste ready). Items:
1. iMessage photo upload reads the screenshot again (Linq inbound media). Holding reply if the read takes long.
2. One shared Elf reply builder used by iMessage and the web chat. Same buttons (1 2 3 BLOCK DEMO), jokes, photo upload and sample scams on both.
3. Web chat looks like iMessage inside the site design. Real iMessage can't be embedded on a web page, so the page mirrors it and the "Text the Elf" START button still opens the real thing.
4. Nerd Elf picture in the sources panel and the loading state (art prompt v5.1 §11.1). Every cited source is a tappable link to the exact official page, AU US UK.

### v3.1 Right Country (@elodie: "USPS $1.99 text cited Australia Post and Scamwatch. Bin Chicken is too Aussie.")
1. Country agents `data/agents/au|us|uk|other.json` per v5.1 §2 table. Detect from brand, then +1 +44 +61, then ask once.
2. US villain Porch Pirate. US samples never mention AusPost. Add the 10 US eval cases in v5.1 §2 plus 8 UK.
3. Every phone number is a `tel:` link on the web. In iMessage numbers are written plain so iOS makes them tappable.
4. Report buttons open the report form itself (not a home page) and say when: "Report it today. It takes about 10 minutes." AU ReportCyber and Scamwatch. US reportfraud.ftc.gov and 7726. UK Action Fraud and 7726.
5. Bank steps for the big 4 per country (AU CBA Westpac NAB ANZ. UK Lloyds Barclays HSBC NatWest. US Chase Bank of America Wells Fargo Citi). Each has the fraud number, how to freeze the card in the app, and the source URL.
6. Other bank: an in-app lookup agent (the app's own LLM with web search, not Claude Code) finds the official fraud page. It shows only results on the bank's own domain, caches them, and falls back to "Call the number on the back of your card".
7. Already paid path: asks which bank, then shows call and block steps from item 5 or 6, then report and family warning.
Agent rule: any number or URL must be checked on the official site with the source URL saved next to it. If it can't be checked it is left out.

### v3.2 Craft (Jay's screenshots)
1. NAUGHTY seal and heading never cut off on scroll (fixes in v5.1 §12 table). Check at 375 and 390.
2. Info boxes get a thin gold ring (#F2C14E) and soft glow.
3. Plain Words: no commas and no dashes in any app copy (v5.1 §10, including the `lib/plain-words.ts` rewrite and the failing test).
4. Villain duel animation after a NAUGHTY verdict: Aussie Santa vs Bin Chicken (AU) and Santa vs Porch Pirate (US UK). Under 2 s. Tap skips. Reduced motion shows one still. 6 or more phrases per villain picked at random, all Plain Words.
5. Uses the GIFs in `public/art/gif`. Any new character art comes from Jay (prompts in v5.1 §11.1 style). No emoji as characters.

### v3.3 Family Warning (Jay)
1. Warning text says the person almost got scammed, quotes the 2 or 3 signs they spotted, lists what they already did, and says what the family member can do. Under 300 characters. Preview before send. Never auto send.
2. Helper Elves checklist: Report, Check, Lock, Delete, Call bank. Each step can be done now or marked "Ask family to help", which adds it to the warning.
3. Sends by Web Share or multi recipient `sms:` on the web, and as reply 3 in iMessage, ready to forward. No link in the first iMessage.
4. Ends with "Want Santa to check your texts too? Text the Elf before you tap."

---

## 3. Token plan (keeps the week under half the weekly limit)

1. **Fresh session per version.** Open a new Claude Code chat or run `/clear` after each tag. Never carry yesterday's chat.
2. **Pick the model first.** `/model sonnet` for UI, copy, data rows and docs. Opus only for v3.1 detection and country logic. Fable only for the Sat videos.
3. **Compact early.** When context passes about 60%, run `/compact keep the CHECK_LOG checklist and file list`. Don't wait for auto compact.
4. **Check usage.** Run `/usage` before and after each session and write the number in `docs/CHECK_LOG.md`. Stop at the slice in section 1.
5. **Prompts live in the repo.** Save each prompt as `docs/prompts/v3.x.md` and say "Do docs/prompts/v3.x.md". Don't paste long text twice.
6. **Read less.** The agent reads `docs/HANDOFF.md` plus only the files its plan names. No whole repo scans.
7. **No background work.** No subagents, no background agents, no watchers, no `npm run dev` left running, no "loop until green".
8. **Tests.** Re-run only the failing tests while fixing. One full run at the end.
9. **Short replies.** Plan in 5 lines, then build without waiting. Final reply in 5 lines.
10. **Jay does by hand:** recording, deploy checks on the phone, publishing notes, tester replies.

---

## 4. Rules every version keeps

- Linq must haves (v5.1 §5): / and /api/health return 200, no login, START button above the fold at 375, signature check and dedupe, reply under 15 s with a fallback, no link or media in the first reply, 100 contact sandbox limit, hashed sender ids only, /api/turns redacted. Never send fake traffic.
- Never say "safe". NICE reads "No red flags found. Still check in the official app."
- App copy: no commas, no em dashes, no dashes used as punctuation. Quoted user text stays exact.
- Counter shows only real numbers or is hidden.
- Each version: `fix(<handle>):` or `feat(...):` commits, CHECK_LOG entry, tag `v3.x.0`, BEFORE and AFTER clips (v4 §5), published note (v5.1 §7 format), 2 new outside testers.

---

## 5. Done checklist (agent prints it with ✅ or ❌ and stops only when all are ✅)

```
DoD v3.x
[ ] npm test passes (only failing tests re-run while fixing. One full run at the end)
[ ] npm run build passes. Zero console errors at 375 and desktop
[ ] Plain Words test passes (0 commas or dashes in app copy)
[ ] Cut-off check at 375 and 390 if any UI changed
[ ] Linq: webhook 200 fast. Fallback reply on error. Reply under 15 s. No link in first message. START above fold
[ ] No secrets or phone numbers in code logs /api/turns or commits
[ ] prefers-reduced-motion respected for new animation
[ ] Every new number or URL has a source URL saved next to it
[ ] CHECK_LOG all ticked with commit hashes. Usage before and after written down
[ ] docs/proof/<ver>.md: quote, change, commits, AFTER test message
[ ] Tag v3.x.0 created (Jay deploys, tests on iPhone and publishes)
```

Jay's phone test after deploy: START text, one scam screenshot, one NICE text, reply 1 and 2, the same on the web chat.
