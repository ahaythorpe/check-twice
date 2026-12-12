# Big build prompt for Claude Code (paste all of this in one go)

You are building Check Twice (Santa's Scam Desk), a Next.js 16 app on Vercel for the Merry Shipmas Linq "One Text Away" challenge. I'm Bella, the solo builder. You do the heavy lifting; I review and test. Lean on ready-made pieces (shadcn/ui, the `motion` package already installed, lucide-react, sonner, canvas-confetti) instead of hand-rolling things. Keep the code simple: no queues, no new services, no login.

## 0. Read first (don't write code until you have)

1. `AGENTS.md`, `docs/PRD.md` (Core flow, "Santa's one-tap actions", "Santa's scripts", "The Elf Crew are built in"), `docs/RELIABILITY.md`, `docs/CHECK_LOG.md`, `docs/HANDOFF.md`.
2. `src/lib/` (brain.ts, handle.ts, linq.ts, stopit.ts, llm.ts) and `src/components/`.
3. `public/art/README.md`. Note: krampus.png and krampus-reactions.png have a baked checkerboard; don't put them on coloured backgrounds until they're cut out.
4. Ghost Fees (the Halloween winner, look only, not its Base44 stack): clone `https://github.com/D3lK1ch1/ghost-fees` into /tmp and read `src/components/ex/ExKit.jsx` (the `SilverPhone` frame), `src/components/ex/ExScanChat.jsx` (the chat inside the phone), `src/components/ex/exKit.css` (the `ex-in` / `ex-dot` animations and reduced-motion rules), `src/components/landing/Hero.jsx` (buttons, glow), `tailwind.config.js` (keyframes: float, rise, bob, scan-beam, ghost-pop, ghost-card) and `src/index.css` (`--radius: 1rem`, dark background). Copy the patterns below into our Tailwind v4 setup (`@theme` in `src/app/globals.css`; there is no tailwind.config).

Then post me a 10-line plan and start. Don't ask me questions you can answer from the repo.

## Rules you never break (Linq + Merry Shipmas)

- `/` and `/api/health` return 200 over HTTPS. No sign-in anywhere.
- The one-tap `sms:+1...?&body=START` button stays above the fold.
- First iMessage reply has no links and no media.
- Webhook checks the `whsec_` Standard Webhooks signature with the 300 s replay guard, dedupes by event id, answers fast (never hangs), never returns 5xx for bad input.
- Whole reply under 15 s (AI 6 s + send 6 s budget). A tracking or AI failure never blocks a reply.
- `/api/turns` shows no phone numbers or emails. Hashed ids are HMAC-SHA256 `u_<24 hex>`.
- `MS_INGEST_KEY`, `LINQ_API_KEY`, `HASH_SECRET` stay on the server. Never log raw numbers or message text. Never ask me to paste keys in chat; tell me which env var to set in Vercel.
- Never use the word "safe" in any reply or UI copy. NICE = "No red flags found. Still check in the official app."
- Never auto-send anything for the user, and never read their bank, email or contacts. Actions prepare text and open the right place; the user presses send or submit.
- No fake numbers or counts anywhere.

## How to ship (Ghost Fees pattern)

- One small PR per item below, on its own branch, merged when `npm test` and `npm run build` pass and the RELIABILITY pre-merge checklist is in the PR body.
- 3 to 6 commits per PR, each with a leading emoji (✨ feature, 🎨 UI, 💬 copy, 🐛 fix, ✅ test, 📝 docs, ♿ a11y, 🎞 motion).
- Every PR adds one `docs/CHECK_LOG.md` entry: What changed · How to test · Which note drove it.
- After each PR, tell me in 3 lines what to look at on the Vercel preview.

## Part A: Wire Linq end to end (do this first)

A1 🔌 Real sandbox check. Confirm the webhook URL in the Linq dashboard is `https://<vercel-domain>/api/linq/webhook` and `LINQ_WEBHOOK_SECRET`, `LINQ_API_KEY`, `LINQ_PHONE_E164`, `HASH_SECRET`, `MS_INGEST_KEY` are set in Vercel (Production and Preview). Add a `/api/health` field `{ linq: "ready" | "missing_secret" }` (booleans only, never values).

A2 🧾 Finish RELIABILITY gaps 5 to 7: try/catch in `/api/turns` returning `{ turns: [] }`; Redis dedupe and rate limits with memory fallback only if we already use Upstash (else skip); Merry Shipmas tracking with a 3 s timeout inside `after()`, errors swallowed.

A3 🎅 The reply voice. Reply 1 (no links) = seal emoji + verdict + villain line + 3 numbered red flags tagged with their rule (R1 to R10 from the PRD) + Santa's pick: "Reply 1 and I'll write your Scamwatch report. 2 to warn your family. 3 if you already paid." Keep the comedy roasting the scammer, never the user. Reply 2 delivers the finished thing (report text + official link, family warning to forward, or bank number + word-for-word script + IDCARE). Use the data files from Part B, not AI.

A4 🪪 Contact card with the Elf avatar. Check the Linq API docs and `linq-team/ai-agent-example` for a contact card / vCard or profile photo option. If it exists, send the card once, after the first reply (never in reply 1, which must have no media), using `public/art/elf-detective.png`. If it doesn't, tell me the dashboard steps to set the avatar instead. Don't invent an endpoint.

A5 ✅ Tests: forged signature gives 401; replayed timestamp over 300 s gives 401; duplicate event id is ignored; reply 1 has no `http`; reply never contains "safe"; a thrown error still sends the fogged-up fallback; reply 2 for "1", "2", "3".

A6 Test plan for me (write it into `docs/SETUP.md` and show it to me):
- curl: `curl -s -o /dev/null -w "%{http_code}" https://<domain>/` → 200; same for `/api/health` → 200; `curl -s https://<domain>/api/turns` → no `+61`, `+1`, or `@`.
- curl the brain: `curl -s -X POST https://<domain>/api/brain -H 'content-type: application/json' -d '{"text":"AusPost: your parcel is held, pay $2.99 within 24h at auspost-redeliver.info"}'` → NAUGHTY with R2, R4, R10.
- Real iPhone: tap START on the page, then send that AusPost text, a "Hi Mum new number" text, and a normal "dinner at 7?" text. Check: reply under 15 s, iMessage not SMS, no link in reply 1, reply 2 works for 1, 2 and 3, the turn shows on `/api/turns` with no number.
- Vercel logs: no 4xx/5xx on `/api/linq/webhook`, no `handler_failed`.

## Part B: Functionality from PRD v3 (Santa does it, no checklist)

The Elf Crew are small built-in modules. None of them needs an AI key; OpenAI in `llm.ts` stays optional.

B1 📚 Data files, checked against the official pages listed in the PRD (keep each row's source URL and "checked 13 Dec 2026"):
- `data/redflags.json` — R1 to R10 with label, plain-English line, source name and URL.
- `data/phonebook.json` — CommBank 13 2221, hoax@cba.com.au; Westpac 132 032, texts 0497 132 032, hoax@westpac.com.au; NAB 13 22 65 option 3, texts 0476 220 003, phish@nab.com.au; ANZ cards 13 22 73, internet banking 13 33 50, hoax@cybersecurity.anz.com; AusPost scams@auspost.com.au; myGov reportascam@servicesaustralia.gov.au; Telstra customers forward texts to 7226; IDCARE 1800 595 160. No Optus/Vodafone/TPG numbers (not verified).
- `data/scripts.json` — the word-for-word call scripts, family warning, and Scamwatch report template from the PRD.
- `data/block-steps.json` — iPhone Messages/Phone/Mail, Android Google Messages, Gmail, Outlook app.
- 🐛 Fix `BRANDS.anz` in brain.ts: it says 13 13 14; use 13 22 73 (cards).

B2 🔎 Detective Elf: every reason maps to one rule id and shows "Scamwatch: urgency"-style source tags. Highlight the exact words in the original message (highlight.ts already exists).

B3 🎅 Santa picks the action: a small table from scam type + "did you pay?" to one big button and 2 to 3 small ones. Replace `StopIt.tsx` (the checklist) with `SantaActions.tsx`.

B4 One-tap actions (each prepares, user sends):
- Report to Scamwatch: fill the template, copy to clipboard (sonner toast "Report copied, paste it in the form"), open `https://forms.scamwatch.gov.au/report-a-scam/` (lost money: `https://portal.scamwatch.gov.au/report-a-scam/`).
- Forward to the brand: `mailto:` or `sms:` to the brand's verified address from phonebook.json, body prefilled.
- Call your bank: `tel:` link + the script shown on screen while calling.
- Warn my family: `navigator.share` with the warning text (fallback: copy + `sms:&body=`).
- Already paid: bank script first, then `tel:1800595160` (IDCARE), then ReportCyber `https://www.cyber.gov.au/report-and-recover/report`.
- Block it: detect iPhone/Android from the user agent and show that device's 3 steps first.

B5 🖼 Screenshot: keep it optional. If `OPENAI_API_KEY` is set, send the image to the model. If not, offer "Paste the text instead" (don't add OCR unless I say so).

## Part C: A much cleaner UI (study Ghost Fees, copy the look)

Set up shadcn/ui (`npx shadcn@latest init`, Tailwind v4 mode) and add only: button, card, badge, dialog, tabs, sonner. Add `lucide-react` and `canvas-confetti`. Use `motion` (already installed) for all animation.

C1 🔤 Rounder type. Headlines: Fredoka (or Nunito if Fredoka looks too playful) via `next/font/google`, weight 600 to 700. Body: Inter. Drop Fraunces from the main UI (keep it only for the wax-seal word if you like). Sizes: hero 40 to 48px mobile, body 16 to 17px, never below 13px.

C2 🔘 Rounder everything. `--radius: 1rem`; cards `rounded-3xl`; buttons `rounded-2xl` with `px-7 py-4 text-[17px] font-bold`; chips and secondary buttons `rounded-full`. Primary buttons glow like Ghost Fees: `shadow-[0_8px_40px_hsl(var(--primary)/0.35)]` and `hover:-translate-y-0.5`. Sticker-outline title (Ghost Fees Hero: white text with an 8-way 2px black text-shadow).

C3 📱 `components/PhoneFrame.tsx`: port Ghost Fees' `SilverPhone` (ExKit.jsx lines ~169 to 215) to TSX: 52px outer radius, brushed-silver gradient edge, side buttons, black 47px bezel, dynamic-island pill with camera dot, soft glare overlay, max width 360 to 402px. Use it for:
- the hero iMessage demo (START, the AusPost scam, Santa's sealed NAUGHTY reply), and
- the result: after a scan, show the verdict as an iMessage thread inside the phone (Elf avatar from `public/art/elf-detective.png` in the header with "Elf is typing" dots, red-flag bubbles, then the seal stamp), with Santa's action buttons in the phone's bottom bar like Ghost Fees' ExScanChat.

C4 💬 iMessage bubbles: theirs `border-radius: 20px 20px 20px 6px`, mine `20px 20px 6px 20px`, `px-4 py-3 text-[16px]`, max width 78 to 80%, "Delivered" / "✓✓ Read" in 13px under mine, a "Today" pill at the top. Bubbles appear one by one (stagger 0.2 s, 0.85 s, 1.4 s, 1.95 s like Ghost Fees).

C5 🎞 Motion (all wrapped in `useReducedMotion`; reduced motion = fade only, no loops):
- rise-in for every bubble and card (opacity 0 → 1, y 14 → 0, 0.45 s, ease [0.2, 0.8, 0.3, 1]).
- typing dots (3 dots, 1.2 s bounce, staggered 0.15 s).
- scan beam across the pasted message while the Elf inspects (~3 s).
- wax seal stamp: scale 1.6 → 0.92 → 1 with a small shake and a dust puff; confetti only on NAUGHTY ("caught one!").
- Elf floats gently (y −10px, rotate ±1.5°, 6 s loop) in the hero.
- Use `public/art/elf-stamping-sprite.png` (6 frames, 1600x533) as a CSS `steps(6)` sprite for the stamp moment, and `seals-4.png` frames for the seal art.

C6 📐 Spacing and layout: page `max-w-5xl`, sections `py-16 sm:py-24`, cards `p-6 sm:p-8 gap-4`. Above the fold on mobile (375px): title, one-line promise, START button, scan box. Phone demo sits right of the scan box on desktop, below it on mobile. One accent colour per section. Aussie Summer theme stays default (sand #F4E3C1, ocean #0E7C86, sunset #F26B3A, with red #C8102E / green #1E8E5A / amber #E0A100 for the verdicts). Keep AA contrast and visible focus rings.

C7 ♿ Final pass: tab through, check focus rings, alt text on art, 44px touch targets, Lighthouse accessibility 95+.

## Order of PRs

1. A1 health + env check  2. A2 reliability gaps  3. B1 data files + ANZ fix  4. A3 reply voice  5. A5 tests  6. A4 contact card  7. B2 rule tags + highlights  8. B3 + B4 Santa actions  9. C1 + C2 type and radius  10. C3 PhoneFrame  11. C4 bubbles + result in phone  12. C5 motion  13. C6 layout  14. B5 screenshot fallback  15. C7 a11y pass  16. A6 test plan run, CHANGELOG, tag the release.

Before tagging: screenshot the home page and a NAUGHTY result at 375px and 1280px into `docs/screens/` for the progress video.

## Every PR and tag: capture the story

Follow docs/STORYLINE.md: before and after each PR that changes what users see, save screenshots to docs/screens/<version>/ (home and result, 375px and 1280px, named before-/after-), note a 10-second screen-recording shot in the PR body, and add the tester quote that drove it. docs/RELIABILITY.md is a must-pass gate on every PR.
