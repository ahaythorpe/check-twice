# Check Twice PRD (Linq spec, Next.js)

Dec 13, 2026

Check Twice is a scam second opinion you text: forward a weird message to the Check Twice iMessage number and get a verdict in under 15 seconds, then a follow-up that finishes the job. Core flow: paste, upload or forward the message, the Elf explains why it's a scam, stamps REJECT or APPROVE, then Santa does the next step with one tap: writes the report, opens the official form, gives the exact number and script to call (see "Core flow"). Built on Next.js on Vercel for the Linq "One Text Away" challenge. Solo entry: Jay is the only person on the submission.

**Timing (rules effective 12 Dec):** the sprint started Sat 12 Dec 03:00 UTC (2 PM Melbourne), so day 1 is already running. Submit closes Sun 20 Dec 07:59 UTC (6:59 PM Melbourne). The rules' framing is "make someone care and pay", so every version should win a real user, and a tip is a bonus (First Dollar badge, recognition only).

**Entry:** Linq as Main; Power-Ups optional: Shelled AI ($700, build proof plus private note) and maybe Luxor Agent Cloud ($400, needs real Luxor Sandbox execution and a card). Pick a community for the Community Cup ($400/$300/$100). Solo entry, so no teammate is added in the app.

## Update 2: Santa's Scam Desk (from v2)

The vibe is "Santa vs the scammers": a challenge everyone can join. Check Twice becomes Santa's Scam Desk, where an Elf detective inspects every forwarded text and stamps it with a wax seal. As with Ghost Fees, the features grow version by version from feedback, mostly in code in the web app, and the design carries the story.

| Feature | What the user sees | First version | Rubric points |
| --- | --- | --- | --- |
| Elf inspects and stamps | In iMessage: "🔎 Elf inspecting..." then a NAUGHTY or NICE seal reply with 3 reasons | v2 | Works 20, Memorable 20 |
| Naughty List wall | Live wall of stamped scams, no personal details, newest sliding in on a parchment scroll | v4 (strip), v5 (full /wall) | Real users 20, Memorable 20 |
| Savings counter | "$X kept from scammers this week": the asked amount from each NAUGHTY text (e.g. $1.99 fee, $150 fine), counted once | v4 | Real users 20, Memorable 20 |
| Family guardian | Add Check Twice to the family group chat; anyone forwards a text and the Elf answers for everyone; "Warn my family" posts a short warning | v3 (warning text), v6 (group chat) | Works 20, Real users 20 |
| Santa vs the scammers | Shareable "I caught one" card with the scam type and the seal; weekly scammer leaderboard on /wall | v5 | Real users 20, Memorable 20 |
| What we learned | Each new feature on /learned with the tester note that caused it | every version | Progress 40 |

The challenge name and description on submission follow this: "Santa's Scam Desk: don't click it, text it. An Elf checks it twice."

## Update 3: the quirky comedy voice

Check Twice is funny but kind. The Elf is a cheerful, slightly over-serious detective; the Scam Squad (Bin Chicken and friends) keeps getting caught. We roast the scammer, never the person who asked. Every reply stays clear and fast: verdict first, joke second, one action last. No links in the first reply.

**Voice rules:** verdict word first (NAUGHTY / NICE / NOT SURE) · one joke at most per reply, never in the action line · never mock the user, their age or spelling · never joke on NOT SURE when money may already be gone (switch to calm help) · never say "safe".

| Where | Line |
| --- | --- |
| Welcome (after START) | "🧝 Elf on duty. Forward me any weird text and I'll check it twice, then stamp it NAUGHTY or NICE. No links, no judgement." |
| Typing | "🔎 Elf inspecting... (magnifying glass out, very serious face)" |
| NAUGHTY opener | "🔴 NAUGHTY. Stamped, sealed, sent straight to the Naughty List." |
| NAUGHTY parcel fee | "NAUGHTY: fake parcel fee. Real couriers don't hold your parcel hostage for $1.99." |
| NAUGHTY "Hi Mum" | "NAUGHTY: 'new number' scam. Your real kid can survive one phone call before you pay." |
| NAUGHTY toll fine | "NAUGHTY: fake toll fine. The only thing overdue here is this scammer's career change." |
| NAUGHTY dream job | "NAUGHTY: fake job. Real jobs don't pay $800 a day to 'like videos'." |
| NICE opener | "🟢 NICE. No red flags found. Still check in the official app, because Elves are thorough, not psychic." |
| NOT SURE opener | "🟡 NOT SURE. This one's wearing a disguise. Here's how to check it yourself." |
| NOT SURE, money gone | "Okay, no jokes for this one. Call your bank now on the number on your card. You've done nothing silly; these are built to fool people." |
| Action line | "Do this: delete it, then check in the official app." |
| Warn my family | "📌 Family heads-up from the Elf: a fake \[scam type\] text is going around. Don't tap the link. Forward it to Check Twice instead." |
| Report it | "Report it so the scammer gets coal: Scamwatch and ReportCyber. Want me to write the summary for you?" |
| Rate it | "Did the Elf earn a cookie? Reply 👍 or 👎." |
| Repeat scam | "Ah, this one again. The Bin Chicken is running out of ideas. 23 people sent me this exact scam this week." |
| Rate limit | "Easy, the Elf needs a cocoa break. Try again in a minute." |
| Error | "My magnifying glass fogged up. Send it again?" |
| Savings counter (UI) | "$1,284 kept out of the Bin Chicken's beak this week" |
| Naughty List empty (UI) | "Nobody on the Naughty List yet. The Scam Squad is suspiciously quiet." |
| Share card (UI) | "I caught a scam. The Elf stamped it. Don't click it, text it." |

## Similar products: what to steal

The big scam checkers either need an account and an app or only take reports without answering. Check Twice's gap: an instant answer in the app people already use, with no sign-up.

| Product | What people get | What we steal (small) |
| --- | --- | --- |
| [Bitdefender Scamio](https://www.bitdefender.com/en-au/consumer/scamio) | Free chatbot on web, WhatsApp, Messenger, Discord; accepts text, links, QR codes, screenshots or a description; asks you to rate the answer. Needs a Bitdefender sign-in once | 1. "Tell the Elf what happened": accept a plain description, not only a forwarded text. 2. Rate the answer with a 👍/👎 tapback; every 👎 becomes a note on /learned |
| [Norton Genie](https://us.norton.com/products/genie-scam-detector) | AI scam checks for texts and emails plus real-time tips; now part of paid Norton 360 plans | 3. One "Elf tip" line after each verdict, matched to the scam type |
| [UK 7726](https://ofcom.org.uk/phones-and-broadband/scam-calls-and-messages/7726-reporting-scam-texts-and-calls) | Forward a scam text to 7726 for free; the mobile provider can investigate and block the number | 4. The forward-a-text habit is our core flow; "Report it" also tells UK visitors about 7726 |
| [NZ 7726 (DIA)](https://www.dia.govt.nz/Spam-Report-TXT-Spam) | Forward to 7726; DIA texts back asking for the sender's number to complete the report | 5. After NAUGHTY, ask once: "Who sent it? Paste the number or name and I'll add it to your report summary." (kept on the server, never shown) |
| [ACMA / Scamwatch (AU)](https://www.acma.gov.au/phone-and-sms-scams) | Report to Scamwatch and ReportCyber; rule "If in doubt, don't"; list of common scam types | 6. Our scam types match ACMA's list (brand impersonation, "new phone" family, too good to be true, urgent pressure, gift card/crypto/PayID). 7. "If in doubt, don't" as the NOT SURE closing line |
| [ScamAdviser](https://www.scamadviser.com/articles/scamadviser-algorithm-explainer) | Trust score for websites and shops | 8. Lookalike check: compare a link's domain with a short list of 20 real AU brands (auspost.com.au, linkt.com.au, my.gov.au, the big 4 banks) and say "This isn't auspost.com.au" |

Not stolen (too heavy for this week): QR reading, deepfake video checks, paid plans, app downloads, accounts.

## Update 4: the Scam Squad vs the Elf Crew

Like Ghost Fees' team of ghost guides (one job each, shown in a "who does what" section), Check Twice has two small teams. The **Scam Squad** are cartoon Aussie villains, each a "scam agent" with a speciality; the **Elf Crew** are the helpers, each doing one job in the follow-up. The verdict names which villain's trick it was, so every NAUGHTY becomes a tiny story. Villains are cute, never scary, and never stand for a real person or group.

### The Scam Squad (villains, one rotates in per release)

| Villain | Speciality (scam types) | Personality | Joins in |
| --- | --- | --- | --- |
| Bin Chicken (lead) | Fake parcel fees, toll fines, "pay $1.99" | Steals your details like it steals chips; proud, greasy, always caught beak-first | v2.1.0 Mon PM |
| Dodgy Galah | "Hi Mum, new number", romance, fake friends | Loud "G'day mate!" con-bird who copies family voices badly | v3.1.0 Tue PM |
| Drop Bear | Fake jobs, crypto, "too good to be true" | Drops into your inbox from nowhere; as fake as its job offers | v4.1.0 Wed PM |
| Cane Toad | Fake bank, myGov and ATO texts | Puffs up to look official; poisonous if you touch the link | v5.1.0 Thu PM |
| Krampus (guest, Nordic theme only) | Card "update your payment" scams | Visiting from overseas, sulky, hopeless | v6.1.0 Fri PM, with the Nordic look |

### The Elf Crew (helpers, one job each)

| Elf | Job | Where it shows up |
| --- | --- | --- |
| Detective Elf (lead) | Inspects and stamps the verdict | Every reply |
| Messenger Elf | Writes the family warning | "Warn my family" |
| Report Elf | Writes the Scamwatch / ReportCyber summary | "Report it" |
| Phone Book Elf | Finds the company's official contact page | "Find the real number" |
| Coach Elf | One tip per scam type, runs Spot the scam | Tips and the game |

### How it shows in the product

- **Verdict line names the villain:** "🔴 NAUGHTY. Classic Bin Chicken: fake parcel fee. Real couriers don't hold your parcel hostage for $1.99."
- **Villain excuse (web only):** under each NAUGHTY, e.g. Bin Chicken: "I only wanted a chip." Galah: "Mum, it's me, your favourite galah." Drop Bear: "I dropped in to offer you a job."
- **Scoreboard:** "Elf Crew 41 : 0 Scam Squad" from real NAUGHTY counts, with the most-caught villain this week.
- **Who does what:** a section on / with both teams as small cards (like Ghost Fees' GhostTeam), new villain cards appearing as they join.
- **Themes:** 🏖 Aussie Summer is the default. World looks rotate in, one a day from Wed: ❄ Nordic Snow, 🪅 Mexican Posadas, 🍗 Japanese KFC Christmas, 🎉 UK Crackers. 📖 Story mode is a reading style over any theme. Themes change words, colours and art only, never iMessage replies or numbers.
- **Extras:** Spot the scam game (v6.1.0) and Scam of the day advent door (v7.0.0) stay as planned.

Each villain, Elf card and theme is 1 PR. Before/after for the video: each new villain's first catch on the Naughty List.

## Product

- **Problem:** parents and older adults get fake parcel fees, toll fines and "Hi Mum, new number" texts. They don't want an app; they want to ask someone.
- **User:** an everyday iPhone user in Australia, plus the family member who usually gets asked "is this real?".
- **One job:** forward the weird message, get NAUGHTY / NICE / NOT SURE with 3 reasons, then finish the job: warn the family, report it, or check the real number.
- **Hook:** "Don't click it. Text it."

**Judge test (must pass every time):** a judge opens the page with no login, taps the one-tap START button, sends 2 to 4 messages and gets each reply in under 15 seconds.

1. Judge taps "Text START" and gets a welcome plus a sample scam to try.
2. Judge forwards a scam text and gets a sealed verdict with 3 reasons.
3. Check Twice offers the follow-up: "Want me to write a warning for your family group?"
4. Judge replies "yes" and gets a ready-to-forward warning.

## Linq spec fit

Every item on Linq's "What you need to submit" list and Merry Shipmas's "What we track" list, with where it lives in Check Twice. The Linq prize needs a working integration; a simulation alone does not qualify, and the video is optional.

| Requirement | Tracked signal | Where it lives |
| --- | --- | --- |
| Page opens with no sign-in; / and /api/health return 200 over HTTPS | companion\_url\_http\_200 | Vercel; /api/health returns {ok:true} |
| Linq number saved in Merry Shipmas; one-tap START button above the fold | linq\_phone\_e164 | Home hero button: sms:+1...?&body=START |
| Real user completes the task in iMessage | channel:linq | POST /api/linq/webhook to verdict to reply |
| 5 live turns with no personal details | sanitized\_turns\_mirror | GET /api/turns |
| Judges test replies online | (judge test) | POST /api/brain and a "Try it here" box on the page |
| HMAC-SHA256 sender IDs; hashed\_person\_id on channel linq for real inbound only | hashed\_person\_id | Server hash u\_<24 hex>; POST to app.merryshipmas.com/api/v1/public/users with MS\_INGEST\_KEY |
| /u.js on the public page | (visitor tracking) | Script tag in the root layout |
| Replies fast enough for judges (under 15 seconds) | median\_reply\_latency\_ms | Typing indicator at once; verdict target under 6 s |
| 1+ version, give 2, get 2, log 1 feedback change by Sat 19 Dec 23:59 PT | versions\_shipped, peer\_feedback\_gate\_221 | /learned page, GitHub releases |
| Optional first payment | first\_dollar\_verified | "Tip the Elves" link (Stripe payment link, no code) |

Outside users, peer testers and People's Choice voters are counted separately. Only real outside texters earn the 20 user points.

### Judges' 30-second test (from the Linq brief)

| Time | Step | Must happen |
| --- | --- | --- |
| 0 to 5 s | Open companion URL | HTTP 200 at once, no login wall or OAuth modal |
| 5 to 10 s | Tap the sms: START button | sms:+1...?&body=START starts the thread (avoids Error 2008) |
| 10 to 25 s | Send 1 real follow-up | Check Twice finishes the work in under 15 s |
| 25 to 30 s | Live demo | Redacted 5-turn mirror and /api/brain work |

What judges look for: "feels like texting a sharp human operator in iMessage that runs real work behind the scenes (API calls, state, confirmations) and finishes the job in 2-4 crisp messages under 15 seconds."

### What can disqualify Check Twice

- An echo bot or thin Q&A wrapper with no real workflow. Our answer: the follow-up finishes a job (family warning, report text, real number).
- A dead number or broken webhook: 4xx/5xx, failing the whsec\_ Standard Webhooks 300-second replay guard, or hanging over 60 s.
- Any login wall, OAuth gate or card prompt blocking the START button or the live mirror.
- Raw phone numbers, emails or personal data on /api/turns.
- Fake or bot traffic sent to /api/v1/public/users.
- Never ask for a phone number in a web form: sandbox numbers can't text first (Error 2008).

### Build rules from the brief

1. **Merry Shipmas MCP first:** connect it at [app.merryshipmas.com/mcp](https://app.merryshipmas.com/mcp) and call ms\_next\_step before building and again before submitting.
2. **Copy the official example:** start from [linq-team/ai-agent-example](https://github.com/linq-team/ai-agent-example) and the [Linq iMessage docs](https://docs.linqapp.com/channel/imessage/llms.txt).
3. **Local test with no credentials first:** "Forward this AusPost text" returns NAUGHTY with 3 reasons; the same event sent twice is handled once. Show the passing test before connecting Linq.
4. **Test line before your own number:** npx @linqapp/cli gives a shared line; register for the live number at [linqapp.com/s/events/merry-shipmas](https://linqapp.com/s/events/merry-shipmas) (sandbox runs 11 Dec 2026 to 1 Jan 2027 PT, so it covers judging).
5. **Tracking:** get the snippet and MS\_INGEST\_KEY from My Project > Connect your app. Keep it separate from the Linq key, on the server only. Send only verified, deduplicated inbound from real users. Mock tracking in tests. A tracking failure must never block a reply.
6. **Never log raw numbers or message text.** Never paste keys in chat; put them in Vercel env.
7. **Real replies only after you text first** and switch real replies on yourself.

## Core flow: Scan it, explain it, stamp it, Santa does it

This is THE product. Everything else (themes, villains, counters) decorates it. A demo animation alone is not the product: the home page leads with the real scan box.

1. **Give it the suspicious thing.** Paste a text or email, paste a link, or upload a screenshot.
2. **Scan.** The Detective Elf inspects it: "🔎 Elf inspecting..." with the magnifying-glass animation, about 3 seconds.
3. **Explain why, using official red flags.** Up to 3 red flags from the official rule set below, each pointing at the exact words that gave it away (highlighted in the original text), each tagged with its source ("Scamwatch: urgency"), plus which Scam Squad villain uses this trick.
4. **Verdict.** A big wax seal stamps in:
   - 🔴 **REJECT: NAUGHTY** – "This is a scam. Don't click, don't pay."
   - 🟢 **APPROVE: NICE** – "No red flags found. Still check in the official app." (never the word "safe")
   - 🟡 **NOT SURE** – "Can't tell. If in doubt, don't."
5. **Santa does it.** No checklist. Santa picks the one best next step for this scam and shows it as a big button, with 2 or 3 smaller ones under it (see "Santa's one-tap actions" and "Santa's scripts"). Each tap does the work: writes the text, copies it, opens the right official place, or shows the number to call and what to say.

### Home page screen spec (top to bottom, 375px first)

| Block | Content |
| --- | --- |
| Header | Seal + "Check Twice", theme switcher, "Elf Crew 41 : 0 Scam Squad" |
| Hero scan box (above the fold) | Headline "Got a weird message? Let the Elf check it twice." Big drop zone: "Paste a text, email or link, or drop a screenshot" with a paste button, an upload button and sample chips (Parcel fee, Hi Mum, Toll fine, Dream job, Netflix). Primary button "Check it twice" |
| Or text it | Wax seal START button: "Prefer iMessage? Text START to the Elf" (sms: link, above the fold on mobile under the scan box) |
| Scanning state | Elf with magnifying glass over the pasted message, scan-line sweep, "Elf inspecting..." |
| Result card | 1) Seal stamps REJECT/APPROVE/NOT SURE; 2) one-line verdict; 3) the original message with red-flag words highlighted and numbered; 4) 3 "Why" rows matching the numbers; 5) villain sticker: "Classic Bin Chicken trick" + excuse; 6) Santa's pick as one big button (e.g. "Report to Scamwatch" or "Call NAB now") plus 2 or 3 smaller action buttons and a "Block it" how-to for the user's phone; 7) 👍/👎 "Did the Elf get it right?" |
| Live Naughty List | Last 5 stamped scams (no personal details), savings counter |
| Who does what | Elf Crew and Scam Squad cards |
| What we learned | Latest version and the note that caused it |

### iMessage version of the same flow (Linq)

No links in the first reply, so the steps come in the follow-up.

1. Reply 1 (no links): "🔴 NAUGHTY: reject it. Classic Bin Chicken: fake parcel fee. Why: 1) asks for a tiny fee 2) link isn't auspost.com.au 3) 24-hour pressure. Santa says: report it. Reply 1 and I'll write your report. 2 to warn your family. 3 if you already paid."
2. User replies 1, 2 or 3.
3. Reply 2 delivers the finished thing: the report text ready to paste plus the official link; or the family warning ready to forward; or the bank number and the exact words to say, then IDCARE.

**Rules for every reply:** verdict first, why second, one joke at most, never "safe", never open links, under 3 short bubbles per reply.

### Detection rules: official red flags

The Detective Elf only flags what an Australian government source names as a warning sign, and cites it. Each reason shown must map to one rule id.

| Rule | Red flag | Official source |
| --- | --- | --- |
| R1 Impersonation | Pretends to be your bank, the government, police, a business you use, or family | [Scamwatch: methods scammers use](https://www.scamwatch.gov.au/stop-check-protect/help-to-spot-and-avoid-scams/methods-scammers-use); [ACMA](https://www.acma.gov.au/phone-and-sms-scams) |
| R2 Urgency | Deadlines, countdowns, "act now", threats to close your account | [Scamwatch: methods](https://www.scamwatch.gov.au/stop-check-protect/help-to-spot-and-avoid-scams/methods-scammers-use); [myGov](https://my.gov.au/en/about/privacy-and-security/security/mygov-scams/how-to-spot-a-mygov-scam) |
| R3 Threat or reward | Promise of money, or threat of fines, debts or jail | [Scamwatch: methods](https://www.scamwatch.gov.au/stop-check-protect/help-to-spot-and-avoid-scams/methods-scammers-use) |
| R4 Unexpected link or attachment | A link or attachment you didn't expect | [Scamwatch: methods](https://www.scamwatch.gov.au/stop-check-protect/help-to-spot-and-avoid-scams/methods-scammers-use); [myGov](https://my.gov.au/en/about/privacy-and-security/security/mygov-scams/how-to-spot-a-mygov-scam) |
| R5 Odd payment method | Gift cards, preloaded cards, crypto, a new bank account or PayID | [Scamwatch: methods](https://www.scamwatch.gov.au/stop-check-protect/help-to-spot-and-avoid-scams/methods-scammers-use); [ACMA](https://www.acma.gov.au/phone-and-sms-scams) |
| R6 New number, family in need | "Hi Mum, new phone" asking for money | [ACMA](https://www.acma.gov.au/phone-and-sms-scams) |
| R7 Asks for logins or codes | Sign-in details, passwords, a one-time code or bank details | [myGov: how to spot a myGov scam](https://my.gov.au/en/about/privacy-and-security/security/mygov-scams/how-to-spot-a-mygov-scam) |
| R8 myGov link in a text | myGov texts never contain links | [Services Australia](https://www.servicesaustralia.gov.au/mygov-text-message-link-scams) |
| R9 Too good to be true | Prizes, "guaranteed" fast money, money you didn't expect | [Scamwatch: types of scams](https://www.scamwatch.gov.au/types-of-scams); [ACMA](https://www.acma.gov.au/phone-and-sms-scams) |
| R10 Brand says it never does this | e.g. AusPost never texts asking for card details or calls asking for payment | [Australia Post](https://auspost.com.au/about-us/about-our-site/online-security-scams-fraud) |

NOT SURE uses Scamwatch's own words: Stop, Check, Protect ([Scamwatch](https://www.scamwatch.gov.au/stop-check-protect)).

### Santa's one-tap actions

Santa picks the best action for the scam and shows it first. Every action prepares things for the user to send, call or submit themselves. Check Twice never reads the user's bank, email or contacts, never sends anything for them and never submits a form for them.

| Action | What one tap does | Verified target |
| --- | --- | --- |
| Report to Scamwatch (default for NAUGHTY) | Report Elf fills a template (what arrived, when, sender as the user typed it, red flags), copies it, opens the form | [forms.scamwatch.gov.au/report-a-scam](https://forms.scamwatch.gov.au/report-a-scam/); lost money: [portal.scamwatch.gov.au/report-a-scam](https://portal.scamwatch.gov.au/report-a-scam/). No public Scamwatch API found, so the user submits |
| Forward to the brand's scam line | Opens a new text or email to the brand's official scam address with the scam pasted in | See Phone Book table below |
| Call your bank now | Tap-to-call the bank's verified number and show the script | Phone Book table |
| Warn my family | Messenger Elf fills the warning; opens the share sheet so the user picks who | No contacts access |
| Already paid or shared details? | Bank script first, then tap-to-call IDCARE, then ReportCyber | IDCARE 1800 595 160 ([ACMA](https://www.acma.gov.au/phone-and-sms-scams)); [ReportCyber](https://www.cyber.gov.au/report-and-recover/report) |
| Block it | Shows the 3 steps for the user's phone or mail app | Block steps table below |

### Santa's scripts: who to call and what to say

Scripts are fixed content in the repo (data/phonebook.json, data/scripts.json, data/block-steps.json), written once and checked against the official page, not made up by AI each time. Each row keeps its source URL and the date it was checked.

**Phone Book (verified 13 Dec 2026)**

| Who | Call | Forward scam texts | Forward scam emails | Source |
| --- | --- | --- | --- | --- |
| CommBank | 13 2221 (or message in the CommBank app) | – | hoax@cba.com.au | [CommBank](https://www.commbank.com.au/support/security/how-to-report-a-scam.html) |
| Westpac | 132 032 | 0497 132 032 (texts only) | hoax@westpac.com.au | [Westpac](https://westpac.com.au/faq/received-hoax-spam-scam-fake-email) |
| NAB | 13 22 65, option 3 | 0476 220 003 | phish@nab.com.au | [NAB](https://www.nab.com.au/securityalerts) |
| ANZ | Cards 13 22 73; Internet Banking 13 33 50 | – | hoax@cybersecurity.anz.com (forward, not a screenshot) | [ANZ](https://www.anz.com.au/security/report-fraud/) |
| Australia Post | – | – | scams@auspost.com.au (forward, not a screenshot) | [AusPost](https://auspost.com.au/about-us/about-our-site/online-security-scams-fraud) |
| myGov / Services Australia | – | – | reportascam@servicesaustralia.gov.au | [myGov](https://my.gov.au/en/about/privacy-and-security/security/mygov-scams/how-to-spot-a-mygov-scam) |
| Telstra customers | – | 7226 (free) | – | [Telstra](https://www.telstra.com.au/exchange/snitch-a-scammer--our-new-reporting-number-to-help-customers-fig) |
| IDCARE (identity help) | 1800 595 160 | – | – | [ACMA](https://www.acma.gov.au/phone-and-sms-scams) |

Not shown until verified: Optus SMS number (Optus lists none), Vodafone, TPG, Linkt, ATO scam line. Fix in v1 code: data in brain.ts lists ANZ as 13 13 14; ANZ's fraud page gives 13 22 73 (cards) and 13 33 50 (internet banking).

**What to say (word for word, shown on screen while calling)**

- **Bank, if you paid or gave details:** "Hi, I think I've been scammed. I \[paid / gave my card details / gave a code\] to someone pretending to be \[brand\] at about \[time\]. Please freeze my card, stop or recall the payment if you can, and check my account for anything else." Then: "Can you give me a reference number?"
- **Bank, if you only clicked:** "I clicked a link in a scam text pretending to be \[brand\]. I didn't enter details. Can you check my account and tell me if I should change anything?"
- **IDCARE:** "My details were taken in a scam today. I'd like help with an identity response plan."
- **Family warning (to send yourself):** "Heads up: a fake \[parcel fee\] text is going round. Don't tap the link. If you get one, forward it to Check Twice."
- **Scamwatch report (pasted into the form):** "On \[date\] I got a \[text/email\] from \[sender as I typed it\] pretending to be \[brand\]. It \[asked for a fee / sent a link / asked for a code\]. Red flags: \[R2 urgency, R4 link\]. I \[did not click / clicked / paid $X\]."

**Block steps (from official help pages)**

| App | Steps | Source |
| --- | --- | --- |
| iPhone Messages | Open the chat, tap the sender at the top, scroll down, tap Block Caller | [Apple](https://support.apple.com/en-gb/HT202747) |
| iPhone Phone | Recents, tap the info button next to the number, Block Caller | [Apple](https://support.apple.com/en-gb/HT202747) |
| iPhone Mail | Open the email, tap the sender, Block this Contact | [Apple](https://support.apple.com/en-gb/HT202747) |
| Android (Google Messages) | Touch and hold the chat, tap Block, then Report spam, OK | [Google](https://support.google.com/messages/answer/9061432) |
| Gmail (computer) | Open the email, More (next to Reply), Report phishing | [Google](https://support.google.com/mail/answer/8253) |
| Outlook app | Select the email, the three-dot menu, Report Junk, then Phishing or Block Sender | [Microsoft](https://support.microsoft.com/en-au/outlook/how-do-i-report-phishing-or-junk-email) |

In the app, also: "Lock your card in your bank's app" (CommBank: Card settings).

### The Elf Crew are built in (no AI key needed)

Like Jay's Base44 agents, each Elf is a small module inside the app. None of them call an outside AI, so the core verdict and every action work with no AI key.

| Elf | What it is in the code | Needs a key? |
| --- | --- | --- |
| Detective Elf | The rule set above (R1 to R10) as keyword and link checks; v1's brain.ts already does this and always runs with no key | No |
| Phone Book Elf | Looks up data/phonebook.json by the brand the Detective found | No |
| Report Elf | Fills the Scamwatch report template from the verdict | No |
| Messenger Elf | Fills the family warning template (v1 stopit.ts already has it) | No |
| Coach Elf | Picks a tip and the block steps for the user's device from data files | No |
| Santa (picks the action) | A simple table: scam type and "did you pay?" to the first button | No |

**What still needs AI (optional layer):** reading a screenshot, and odd wording the rules miss. v1 already has this as an optional OpenAI call (src/lib/llm.ts, used only when OPENAI\_API\_KEY is set, 6 s timeout, rules win if it fails). Cheapest choice: keep it optional and off by default. A free, no-key option for screenshots is Tesseract.js, which reads the text from the image in the user's browser, then the rule Elves judge it. LINQ\_API\_KEY is still required to text in iMessage; that is not AI.

## Stack and routes

Next.js (App Router) on Vercel, built with Claude Code. Postgres on Vercel (Neon) or Supabase, whichever is quicker to set up on day 1. One LLM call per verdict with JSON output.

| Route | Method | What it does |
| --- | --- | --- |
| / | GET | Companion page: START button, Try it box, live turns, counters |
| /api/health | GET | Returns 200 {ok:true} with no database call |
| /api/linq/webhook | POST | Linq inbound: verify, dedupe, verdict, reply |
| /api/brain | POST | Judge test: text in, same verdict JSON out (no Linq send) |
| /api/turns | GET | Last 5 live turns, personal details removed |
| /learned | GET | Version timeline with tester notes |
| /wall | GET | This week's naughty list from real checks |

**Tables:** turns (id, created\_at, hashed\_person\_id, channel, inbound\_clean, verdict, scam\_type, reply, latency\_ms), feedback (id, created\_at, turn\_id, text), events (event\_id, received\_at) for dedupe.

**Secrets (Vercel env):** LINQ\_API\_KEY, LINQ\_WEBHOOK\_SECRET, HASH\_SALT, MS\_INGEST\_KEY (separate from the Linq key), LLM key.

## Security: only what Linq requires

Cut to the items the Linq brief checks, so a broken one can't disqualify the entry. Claude Code writes each one from the [official example](https://github.com/linq-team/ai-agent-example); no custom security work beyond this.

| Item | What ships | Done when | Version |
| --- | --- | --- | --- |
| Webhook check | Verify the Standard Webhooks (whsec\_) signature; reject events older than 300 s | A forged request gets 401 | v2 |
| No repeats | Store event\_id; the same event is handled once | Re-sending an event does nothing | v2 |
| Fast ack | Return 200 at once, send the verdict after; never hang over 60 s | No Linq retries in logs | v2 |
| Hashed sender IDs | HMAC-SHA256(phone, HASH\_SALT) as u\_<24 hex>; raw numbers and message text never logged | No phone numbers in the database or logs | v3 |
| Merry Shipmas tracking | Send hashed\_person\_id on channel linq for real inbound only; a tracking failure never blocks a reply | Counter goes up after a real text | v3 |
| Clean turns | /api/turns hides phone numbers and emails with simple patterns | Spot check of the 5 turns shows none | v3 |
| Keys on the server | LINQ\_API\_KEY, LINQ\_WEBHOOK\_SECRET, HASH\_SALT, MS\_INGEST\_KEY only in Vercel env | Nothing secret in the repo | v1 |

Optional only if time is spare: a simple per-sender limit (20 checks an hour) and a one-screen /trust page listing the rows above for the Memorable points.

## Theme: Wax Seal, made in Claude Design

The Wax Seal look stays: evergreen #0F3D2E, snow #FAF7F2, verdict red #C8102E / green #1E8E5A / amber #E0A100, Fraunces headlines, Inter body, 16px rounded cards. Build the companion page and verdict card in Claude Design first, then port to Next.js. Full asset prompts are in the [rubric doc](https://claude.ai/artifact/SkLpD39dvUMA5E4go4xDT3).

### Patterns borrowed from Mobbin

| Pattern | Seen in | Use in Check Twice |
| --- | --- | --- |
| Calm result headline plus one "what to do" card, single retry button | [Starling Scam Intelligence](https://mobbin.com/screens/93e80ddb-4c09-4057-b50e-562564436041) | NICE verdict: "No red flags found" plus "Still check in the official app" |
| Big icon, one-line warning, clear two-button choice | [Binance scam warning](https://mobbin.com/screens/6d4118f2-2d78-404f-a716-210fa683984d) | NAUGHTY verdict: seal on top, "Delete it" and "Warn my family" |
| Speech-bubble illustration that names the threat | [Cash App scam warnings](https://mobbin.com/screens/1b58d10a-e494-4fb7-a03f-1dcf1c8acdf5) | Hero art: a sample scam bubble getting stamped NAUGHTY |
| Hand-drawn illustration, warm colour, one rule in plain words | [Plenty of Fish safety tips](https://mobbin.com/screens/df433289-f4e7-4eb0-917c-a3bb6658e6df) | /wall tips and empty states with the Scam Squad |
| Assistant intro: icon, 2 promises with small icons, one "Start chat" button | [Zip's Zia intro](https://mobbin.com/screens/0de02327-ea76-4fb6-8ff0-8b63bc7a5591) | Above-the-fold START card: "Never opens your links" and "Answers in seconds" |
| Chat preview bubbles inside the onboarding card | [ElevenReader](https://mobbin.com/screens/23d3c77d-9d77-4627-ac64-c1cedc9d0c81) | Show a 3-bubble iMessage preview right above the START button |
| Checklist of reasons with a single action | [Zomato report fraud](https://mobbin.com/screens/7e347cae-8ae5-4048-9193-e0d7dc700070) | "Report it" follow-up on the web: tick what happened, get the report text |

### Animations and 3D (craft, 20 points)

The aim is one moment a judge remembers. Keep the page light: / must still return 200 instantly, so 3D loads after the page is visible.

- **Seal stamp:** on every verdict the seal drops, squashes and leaves a ring (Framer Motion, about 400 ms). Reduced-motion users get a fade.
- **3D wax seal on the hero:** make the seal image in ChatGPT, turn it into a 3D model with an image-to-3D tool ([Meshy](https://www.krea.ai/blog/best-ai-3d-model-generators-2026) or [Tripo](https://www.tripo3d.ai/blog/best-image-to-3d-ai-tools)), export a GLB under 1 MB, and show it with the model-viewer web component. It slowly turns and tilts toward the cursor or phone.
- **3D mascot and Elf:** same pipeline for the Bin Chicken (/wall) and an Elf (/trust). Use a flat image if the model looks rough.
- **Live turns ticker:** new turns slide in with a small seal pop.
- **Counters:** numbers count up on load.
- **Budget:** 3D lazy-loaded below the hero text, static image placeholder first, total page under 2 MB, Lighthouse performance 90+ on mobile.

## Versions

Solo build: Jay does everything, with Claude Code writing the code. Small pull requests with plain titles, one CHECK\_LOG entry per change, a GitHub release per version (the Ghost Fees pattern).

Thirteen releases, Sun 13 to Sat 19 Dec (Melbourne): v1.0.0 on Sunday, then a morning and an evening release each day. Sun 20 is for the video and submitting before 6:59 PM. Each release is tested by outside people and tied to a named note on /learned. In the commit table below, each day's commits split across its morning (x.0.0) and evening (x.1.0) release.

**Version plan v3: 13 releases, morning and evening.** v1.0.0 is frozen as the starting point. A morning release ships the headline feature; the evening release ships the fixes from that day's testers. This makes progress big and continuous for the 40 points.

| Version | When | Theme | Headline features (1 to 3 PRs each) | UI upgrade | Answers feedback | Before/after for the video |
| --- | --- | --- | --- | --- | --- | --- |
| v1.0.0 (frozen) | Sun 13 | First seal | Web check, verdict card, /api/health, /api/brain | Plain cream page | Starting point | The "before" of everything |
| v2.0.0 | Mon 14 AM | Santa's Scam Desk | Core flow on the web (paste or screenshot, why with highlighted red flags, REJECT/APPROVE seal, Santa's one-tap actions); Linq live with the same flow in iMessage | Night desk restyle, wax seal START button | "UI too plain, the demo is useless: let me scan my own message and tell me how to stop it" (Jay) | Plain page vs night desk |
| v2.1.0 | Mon 14 PM | The Elf speaks | Comedy voice lines, "Elf inspecting..." typing | Stamping seal in the iMessage mockup | First texters: "felt like a robot" | Dry reply vs Elf reply |
| v3.0.0 | Tue 15 AM | Warn the family | Warn my family, Report it, Find the real number | Follow-up chips | "OK, now what?" | Verdict with no next step vs 3 chips |
| v3.1.0 | Tue 15 PM | Rate the Elf | 👍/👎 tapback rating; "Tell the Elf what happened" | Rating shown on /learned | Peer note (Ship 1) | No rating vs live ratings |
| v4.0.0 | Wed 16 AM | Live proof | Live Naughty List strip from /api/turns, savings counter | Parchment strip, counting numbers | "Is anyone using this?" | Empty page vs live list |
| v4.1.0 | Wed 16 PM | Lookalike links | Lookalike check against 20 AU brands | "This isn't auspost.com.au" reason row | "Why is it fake?" | Vague reason vs named domain |
| v5.0.0 | Thu 17 AM | Santa vs the scammers | Full /wall scroll, weekly scammer leaderboard | 3D wax seal, Scam Squad reactions | "Make it shareable" | Flat list vs scroll + leaderboard |
| v5.1.0 | Thu 17 PM | I caught one | "I caught a scam" share card | Card preview with stamp | Share requests | No share vs share card |
| v6.0.0 | Fri 18 AM | Family guardian | Check Twice in a family group chat | Group-chat mockup on / | "Can it watch Mum's texts?" | 1:1 chat vs family group |
| v6.1.0 | Fri 18 PM | Elf tips | One Elf tip per scam type; repeat-scam line | Tip card under verdict | "Teach me what to look for" | Verdict only vs verdict + tip |
| v7.0.0 | Sat 19 AM | Polish | Speed pass, reduced-motion check, README "For judges" | Final motion polish | All open notes | Side-by-side v1 vs v7 |
| v7.1.0 | Sat 19 PM | Thank-you | /learned thank-you wall of testers, tip the Elves link (optional) | Credits roll on /learned | People's Choice ask | Final journey video |

Sun 20: record the journey video, submit before 6:59 PM Melbourne, then ask real users to vote in People's Choice from 7 PM.

## Commit and PR plan (the Ghost Fees pattern)

Ghost Fees won with 868 commits and 200+ merged PRs in 10 days. Check Twice targets 700+ commits and 175+ PRs in 7 days. Every commit is real, small and readable; never pad with empty commits.

**How one change becomes proof:** one idea = one branch = one PR with 3 to 6 small commits (the sub-commits) = one CHECK\_LOG entry. Each version ends with a git tag, a GitHub Release and a CHANGELOG entry.

| Version | Commits | PRs | Tag and release | Example PR titles |
| --- | --- | --- | --- | --- |
| v1 | 90 | 22 | v1.0.0 "First seal" | 🎨 Wax Seal colours and fonts · 🔏 Seal stamp animation on verdict · 🩺 /api/health returns 200 |
| v2 | 110 | 28 | v2.0.0 "Santa's Scam Desk" | 💬 START button opens iMessage · 🔐 Verify Linq webhook signature · ⏱ Reply at once, verdict after |
| v3 | 110 | 28 | v3.0.0 "Warn the family" | 👪 Warn my family follow-up · 🧂 Hash sender IDs (HMAC-SHA256) · 📝 Fix from peer note: clearer next step |
| v4 | 100 | 25 | v4.0.0 "Live proof" | 📡 Live turns strip · 🧊 3D wax seal, lazy-loaded · 🔢 Counters count up |
| v5 | 100 | 25 | v5.0.0 "Santa vs the scammers" | 📋 Naughty list from real checks · 😈 3D Bin Chicken on /wall · 🖼 Share card |
| v6 | 100 | 25 | v6.0.0 "Family guardian" | 🧝 Elf desk preview · 🛡 /trust page · 📝 Fix from tester note: bigger START button |
| v7 | 100 | 25 | v7.0.0 "Polish" | ✨ Final polish from notes · 💝 Tip the Elves link · 📖 README: For judges |
| **Total** | **710** | **178** | 7 releases |  |

**Example sub-commits inside one PR** ("🔏 Seal stamp animation on verdict"):

1. 🔏 Add Seal component with red, green, amber variants
2. 🎞 Stamp drop and squash with Framer Motion
3. ♿ Fade instead of stamp for reduced motion
4. 📱 Fix seal size at 375px
5. 📝 CHECK\_LOG: seal stamp, how to test

**Every CHECK\_LOG entry (3 lines):** What changed · How to test · Which note drove it (tester name or "own testing").

**Feedback-to-fix log** (on /learned and in the README; first row is an example):

| Date | Who said it (outside / peer) | Their words | What we changed | PR |
| --- | --- | --- | --- | --- |
| Mon 14 | Peer builder (tester link) | "I didn't know what to do after the red seal" | Added "What to do now" line | #31 |

## Daily checks

Run these every evening before tagging the release.

- [ ] **Judge flow on a real iPhone:** open page with no login, tap START, send 2 to 4 messages, every reply under 15 s
- [ ] **Health:** / and /api/health return 200 over HTTPS
- [ ] **Turns:** /api/turns shows 5 live turns, no phone numbers or emails
- [ ] **Brain:** POST /api/brain returns a verdict from the web page
- [ ] **Speed:** median reply latency under 6 s, never over 15 s
- [ ] **Signals:** hashed\_person\_id sent to Merry Shipmas for real inbound only
- [ ] **Mobile:** page looks right at 375px; Lighthouse mobile 90+
- [ ] **Proof:** tag, GitHub Release, CHANGELOG, CHECK\_LOG and /learned entry done
- [ ] **People:** new outside users counted, notes logged, at least one note turned into a fix
- [ ] **Screenshots:** before/after for the progress video
- [ ] **ms\_next\_step:** check the Merry Shipmas MCP for anything missing

## Rubric tracker (100 points)

Every action mapped to the points it earns, from the [Builder Rules](https://merryshipmas.com/rules). Tick as you go; the proof column is what a judge clicks.

| Points | Action | Proof the judge sees |
| --- | --- | --- |
| **40 Progress** (tie-break) | 7 versions shipped, one a day | 7 GitHub Releases, /learned timeline |
|  | 700+ small commits, 175+ PRs with readable titles | Closed PRs list, linked from README |
|  | Every version tied to a named note | Feedback-to-fix log |
|  | Before/after screenshots and journey video | Video on / and /learned |
| **20 Works** | Page and /api/health 200, no login | Live link |
|  | Judge flow: 2 to 4 messages, each reply under 15 s | Their own iPhone test |
|  | Linq integration live (no simulation) | Real iMessage replies; /api/turns |
|  | /api/brain for online testing | Try it box |
| **20 Real users** | Outside users text it (not peers, builders or voters) | Merry Shipmas counts hashed\_person\_id; counters on / |
|  | Outreach: family groups, finance contacts, seniors and community groups | Named quotes (with permission) on /learned |
| **20 Memorable** | Seal stamp, 3D seal, "Don't click it. Text it." | First 10 seconds on the page |
| **Gate (pass/fail)** | Give 2: test 2 other builders' projects for 45 s+ each via the tester link, concrete notes | Merry Shipmas app |
|  | Receive 2: v1 live so 2 builders can test it | Merry Shipmas app |
|  | Ship 1: a version tied to peer feedback, change explained | v3 release notes |
| **People's Choice** ($500) | Ask real users to vote in ASI:One, Sun 20 Dec 08:00 to Wed 23 Dec 23:59 UTC (Sun 20 7 PM to Thu 24 11 AM Melbourne); 3 votes per account; no fake or bought votes | ASI:One |
| **Linq prize** | Working iMessage integration; video optional | Live number |

Judging runs Mon 21 to Wed 23 Dec; keep the Linq number, Vercel and the database live until scores lock Thu 24 Dec 12:00 UTC (11 PM Melbourne).

## Out of scope and open questions

**Out of scope:** logins, PDF parsing or OCR libraries (screenshots go straight to the AI model), heavy data masking, custom ML models, scam-score evals, Android app, teammates.

- [ ] Does the Linq sandbox number stay live through judging? Yes per the brief: the sandbox runs to 1 Jan 2027 PT. Register early.
- [ ] Exact webhook signature header and format: check the [Linq iMessage docs](https://docs.linqapp.com/channel/imessage/llms.txt) or run npx @linqapp/cli.
- [ ] Check the submission in app.merryshipmas.com lists only Jay (no teammate).
- [ ] Is a "tip the Elves" payment worth it for the First Dollar badge (recognition only), or skip? Is Luxor Agent Cloud worth a card for a $400 Power-Up?

Sources: [Builder Rules](https://merryshipmas.com/rules); Linq brief in app.merryshipmas.com (screenshots from Jay); Mobbin screens linked above.
