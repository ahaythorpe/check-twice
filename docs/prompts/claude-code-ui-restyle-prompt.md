Restyle the Check Twice companion page to "Santa's Scam Desk". Bar: my Halloween winner Ghost Fees (github.com/D3lK1ch1/ghost-fees). Study its src/components/landing/Hero.jsx, src/components/xmas/xmasKit.css and tailwind.config.js keyframes and match that energy: dark rich background, glowing primary buttons, a floating mascot with a glow halo, sticker-style outlined title, bright colour-coded tappable chips, lots of small purposeful motion. The current page is too plain and timid.

RUBRIC MAP (Merry Shipmas scores 40 progress / 20 works / 20 real users / 20 remember it; every section must earn a line)
- 40 Progress: Ghost Fees' /progress page, build streak and feedback board with testers' own words. Here: a "What we learned" strip near the bottom (latest version, the tester note that caused it, before/after thumbnail) plus small PRs and CHECK_LOG entries.
- 20 Works: Ghost Fees' "Try the sample (10 sec)" with no login. Here: the START seal button above the fold, the Try it box with sample chips, /api/health 200.
- 20 Real users: Ghost Fees' stats strip and named feedback. Here: the savings counter, check counts and the live Naughty List from real /api/turns.
- 20 Remember it: Ghost Fees' floating ghost, sticker title, seasonal themes and story animations. Here: the stamping wax seal, floating seal and Elf, night-desk snow, confetti on verdict.

DO NOT BREAK (Linq must-haves): no login or modal anywhere; / and /api/health stay 200; the sms:+1...?&body=START button stays above the fold on a 375px phone; /api/turns stays free of phone numbers and emails; /api/brain keeps working. Run the 375px check and hit /api/health after every PR.

LOOK
- Night at Santa's desk: background deep evergreen #0B2A20 with a subtle radial glow behind the hero, slow falling snow (CSS only, hidden for reduced motion), faint paper-grain texture on cards.
- Colours: snow #FAF7F2 text, wax red #C8102E, NICE green #1E8E5A, NOT SURE amber #E0A100, candle gold #F2C14E for glows and highlights. Cards: snow paper #FAF7F2 with ink #1B1B1B text, 20px radius, soft shadow plus a thin gold inner border.
- Type: Fraunces 700 for headlines (tight leading, text-wrap: balance), Inter for body. Title "Check Twice" as a sticker: white with a 2px dark outline like Ghost Fees' hero title.
- Libraries (same as Ghost Fees): Tailwind + tailwindcss-animate, framer-motion, lucide-react, canvas-confetti, sonner for toasts. Add @google/model-viewer only for the 3D seal, lazy-loaded.

CORE FLOW FIRST: read the "Core flow" section in docs/PRD.md. The home page leads with the real scan box (paste/upload a text, email, link or screenshot -> Elf scans -> why with highlighted red flags -> REJECT/APPROVE/NOT SURE seal -> Stop it checklist). The iMessage mockup below is decoration only and must never replace the scan box.

ABOVE THE FOLD (mobile first)
1. Small sticker title "Check Twice" + tagline "Santa's Scam Desk".
2. Headline "Don't click it. Text it." in Fraunces, snow white.
3. Hero art: big red wax seal (public/seal.png now; 3D GLB later) floating with Ghost Fees' float keyframe and a red/gold glow halo; an Elf detective peeking from the side, bobbing.
4. iMessage mockup in a phone frame: blue START bubble, blue forwarded AusPost scam bubble, typing dots, then a grey reply bubble where a red NAUGHTY wax seal STAMPS in (drop, squash, ink ring) before the text appears. Loop every 8 s, pause off-screen.
5. The START button as a giant wax seal button: red #C8102E, embossed look (inner shadow + highlight), label "Text START to the Elf", pulsing gold glow (like Ghost Fees' pulseSoft), press squash on tap. Under it: "Never opens your links" and "Answers in seconds" with lucide icons in gold.

BELOW
6. Savings counter: "$1,284 kept from scammers this week" in a gold-bordered badge, number counts up on view (framer-motion), plus "128 checks · 41 scams stamped". Numbers come from the real database only; show "Counting starts today" until there are real checks. Never fake counts (Ghost Fees used honest labels).
7. Try it here: paper card, coloured sample chips like Ghost Fees' TAGS (Parcel fee red, Hi Mum pink, Toll fine amber, Dream job purple, Netflix green), textarea, "Check twice" button. The verdict card stamps the seal in, then 3 reason rows slide in one by one, then the "What to do now" box. NAUGHTY fires a small red/gold canvas-confetti burst; NICE a green one.
8. Naughty List wall: a parchment scroll card titled "Naughty List" in Fraunces with a red seal at the top; the 5 live turns from /api/turns as rows, each with a mini seal, scam type and "2 min ago"; new rows slide in from the top with a seal pop.
9. Follow-up chips row: "Warn my family", "Report it", "Find the real number".
10. "What we learned" strip: latest version, the tester note that caused it, a before/after thumbnail, link to /learned.
11. Footer links: What we learned, Naughty List, Trust. Disclaimer line.

MOTION RULES
- Keyframes in tailwind.config.js: float, bob, seal-stamp (0% scale 1.6 rotate -12deg opacity 0 → 60% scale 0.92 → 100% scale 1), ink-ring (scale 0.6 → 1.4, opacity 0.5 → 0), pop, rise, snow, glow-pulse.
- Every animation has a prefers-reduced-motion fallback (fade only), like Ghost Fees' xmasKit.css.
- Lighthouse mobile performance 90+: lazy-load the 3D, confetti and any image below the fold; static seal image first.

HOW TO COMMIT (this is the proof judges score)
- One idea per branch and PR, 3 to 6 small commits each, emoji + plain title, e.g.:
  "🎨 Night desk background and snow", "🔏 Seal-stamp keyframes", "📱 iMessage mockup with stamping reply", "🔴 Wax seal START button", "💰 Savings counter counts up", "📜 Naughty List scroll from /api/turns", "🎉 Confetti on verdict", "♿ Reduced-motion fallbacks", "📱 Fix 375px spacing".
- After each PR: add a CHECK_LOG.md entry (What changed · How to test · Which note drove it: "Jay: UI too plain, match Ghost Fees").
- Do the PRs in the order above, show me a screenshot at 375px and desktop after each one, and stop if / or /api/health stops returning 200.
