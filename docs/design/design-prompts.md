# Check Twice: Santa's Scam Desk design prompts (v2)

Everything for the design in one file: the look, one Claude Design prompt for the companion page, and every ChatGPT image prompt (1 to 41). Make the logo seal (prompt 1) first, then upload it with every later prompt and start with "Use the attached seal exactly." For anything you will turn into 3D (Meshy or Tripo), ask for a transparent PNG, subject centred, 2048x2048.

Suggested order: 1, 2, 11, 12, 16, 17, 18, then the rest.

## UI direction: Wax Seal

One idea runs through every screen: Santa's list, checked twice, sealed with a verdict. Warm and calm for parents and older adults; never techy or scary.

- **Colours:** evergreen #0F3D2E (header, buttons), snow #FAF7F2 (page), card #FFFFFF, ink #1B1B1B. Verdicts: NAUGHTY red #C8102E, NICE green #1E8E5A, NOT SURE amber #E0A100.
- **Type:** Fraunces for headlines and verdict words, Inter for the rest, body 16px+.
- **Shape:** 16px rounded cards, soft shadows, lots of white space. Holiday touches only in accents: a sprig icon, a thin red ribbon under the header.
- **Rule:** every verdict shows an icon plus a word, never colour alone (WCAG AA).

| Screen | What's on it | Rubric points it earns |
| --- | --- | --- |
| Home "/" | Hero "Got a weird text? Check it twice.", big paste card, "Try a sample scam", big "Or text it to us" button, live counters | Works 20 (flow in one tap), Real users 20 (counters) |
| Verdict | Seal stamps in: NAUGHTY / NICE / NOT SURE, 3 reason cards, one "What to do now" line, "Help us get better" box | Memorable 20 (the stamp), Progress 40 (feedback box feeds versions) |
| iMessage chat (Linq) | Seal emoji-style verdict reply, 3 short reasons, tapback, contact card "Check Twice" | Works 20 (Linq proof), Memorable 20 ("Don't click it. Text it.") |
| /learned "What we learned" | Vertical timeline v1 to v9: tester quote, what changed, before/after thumbnails | Progress 40 (the tie-break) |
| /wall "This week's naughty list" | Top scam types this week as red-sealed cards, Krampus mascot, counts from real checks | Real users 20, Memorable 20 |
| /elves "Elf desk" | Night Shift dark-evergreen desk where volunteer security Elves confirm NOT SURE checks | Progress 40 (later versions), Memorable 20 |
| OG share card | Seal plus hook, shows in iMessage and social previews | Real users 20 (sharing), Memorable 20 |


## Claude Design prompt: companion page

Paste into a new Claude Design project. Upload the logo seal (prompt 1) and verdict seals (prompt 2) first if you have them.

```text
Design the mobile-first companion page for "Check Twice", a scam second opinion you text in iMessage. Tagline: "Don't click it. Text it." Audience: parents and older adults in Australia. Feel: warm, calm, trustworthy, a little festive. Never techy or scary.

Theme "Wax Seal": page #FAF7F2, header and primary buttons evergreen #0F3D2E, cards white with 16px corners and soft shadows, ink #1B1B1B. Verdict colours: NAUGHTY red #C8102E, NICE green #1E8E5A, NOT SURE amber #E0A100, always with an icon and a word. Headlines Fraunces, body Inter 16px+. A thin red ribbon line under the header and a small holly sprig are the only holiday touches. WCAG AA.

Sections, top to bottom, at 375px:
1. Header: red wax seal icon + wordmark "Check Twice".
2. Above the fold: headline "Got a weird text? Check it twice.", a 3-bubble iMessage preview (user forwards a fake AusPost fee text; Check Twice replies with a red NAUGHTY seal and "Delete it. Check the AusPost app."), then a full-width evergreen button "Text START to check a message" with a message icon, and under it two small promises with icons: "Never opens your links" and "Answers in seconds". No login, no phone number field.
3. Hero seal: a large slowly turning 3D red wax seal beside the headline on desktop, below it on mobile (use a placeholder image).
4. "Try it here" card: textarea "Paste the message or link", button "Check twice", link "Try a sample scam".
5. Verdict card state: big seal stamped in at the top (NAUGHTY), "Likely scam: fake parcel fee", 3 short reason rows with icons, a "What to do now" box, and three follow-up chips: "Warn my family", "Report it", "Find the real number".
6. "Live right now": the last 5 turns as small chat rows, phone numbers hidden, each with a coloured mini seal and time ago, new rows sliding in.
7. Counters: "128 checks this week" and "41 scams caught".
8. Links row: What we learned, This week's naughty list, Trust and security.
9. Footer: "Check Twice gives guidance, not guarantees. Always verify through the official app or phone number."

Animate: the seal drops, squashes and leaves an ink ring when a verdict appears (fade only for reduced motion); counters count up; live rows slide in. Show both the empty state and the verdict state.
```


## ChatGPT image prompts

Paste one prompt per new ChatGPT chat. Make the logo first, then upload it with every later prompt and add "use the attached seal exactly" so the set matches. Screen mockups are for your design reference and the video; build the real screens in Lovable.

### Brand assets

**1. Logo seal** (Memorable 20)

```text
Flat vector app icon of a red wax seal, colour #C8102E, slightly irregular melted edge, with a simple embossed double tick mark in the centre and a tiny holly sprig on the lower edge. No text. Clean shapes, subtle inner shadow only, no gradients or photo texture. Centered on a transparent background, square 1024x1024, readable at 32px.
```

**2. Verdict seals, set of 3** (Memorable 20, Works 20)

```text
Using the attached wax seal exactly, make three matching seals side by side on a transparent background: red #C8102E with an embossed X labelled NAUGHTY, green #1E8E5A with an embossed tick labelled NICE, amber #E0A100 with an embossed question mark labelled NOT SURE. Labels in a warm serif like Fraunces, below each seal, ink #1B1B1B. Flat vector, same size and lighting, 1536x512.
```

**3. Krampus mascot** (Memorable 20, used on /wall and empty states only)

```text
A friendly, mischievous cartoon Krampus in a green hoodie, sneaking a look at a phone that shows a fake parcel text. Small horns, cheeky grin, not scary, child-friendly. Flat vector illustration, palette evergreen #0F3D2E, red #C8102E, snow #FAF7F2. Transparent background, 1024x1024, no text.
```

**4. OG share image** (Real users 20, Memorable 20)

```text
Social share card 1200x630. Background evergreen #0F3D2E with a thin red ribbon line across the top. Left: the attached red wax seal, large. Right: headline "Check Twice" in a warm serif (Fraunces style), snow white #FAF7F2, and below it "Don't click it. Text it." in a clean sans serif. Spell all text exactly. Flat, calm, lots of space, no other text.
```

### Screen mockups

Add this line to the start of each screen prompt: *"iPhone 15 mockup, 9:19.5 portrait, clean product UI screenshot, Wax Seal theme: page #FAF7F2, header and primary buttons #0F3D2E, cards white with 16px rounded corners and soft shadows, headlines in Fraunces, body in Inter, a thin red ribbon line under the header. Spell all text exactly as given. Calm, warm, for parents and older adults."*

**5. Home** (Works 20, Real users 20)

```text
Home screen. Header: small red wax seal icon plus wordmark "Check Twice". Hero headline "Got a weird text? Check it twice." A large white card with a text box saying "Paste the message or link here", a full-width evergreen button "Check twice", and a small link "Try a sample scam". Below it, a large outlined button with a speech bubble icon "Or text it to us" and caption "Works from iMessage. Your first text starts the chat." At the bottom two small stat pills: "128 checks this week" and "41 scams caught".
```

**6. Verdict: NAUGHTY** (Memorable 20, the hero shot for the video)

```text
Verdict screen. A big red #C8102E wax seal stamped at the top with an X and the word "NAUGHTY" in Fraunces, a faint stamp ring around it. Under it "Likely scam: fake parcel fee". Three white reason cards with small icons: "Asks for a tiny fee to release a parcel", "Link is not auspost.com.au", "Pushes you to pay within 24 hours". An amber-edged box "What to do now: Delete it. Check deliveries in the official AusPost app." A button "Check another". A small card at the bottom "Help us get better: what would make you trust this verdict?" with a one-line field.
```

**7. iMessage chat** (Works 20, Linq proof, Memorable 20)

```text
Realistic iPhone iMessage conversation with a contact named "Check Twice" whose avatar is a red wax seal. Grey bubble from the user: "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?" with a red exclamation tapback. Reply bubbles from Check Twice: "NAUGHTY: this looks like a 'new number' scam." then "1. A new number plus money request. 2. Urgent, today. 3. No way to check it's really them." then "Call your child on their old number before paying anything." Standard iOS look, light mode.
```

**8. What we learned timeline** (Progress 40)

```text
Screen titled "What we learned". A vertical timeline down the left with small wax seal markers labelled v1, v2, v3. Each entry is a white card: a short tester quote in italics, e.g. "I didn't know what to do after the red seal", then "What changed: added a clear next step", then two small before/after thumbnails side by side. Top card is v3 marked "Today".
```

**9. Naughty List wall** (Real users 20, Memorable 20)

```text
Screen titled "This week's naughty list". A small Krampus mascot peeks from the top corner. A list of cards, each with a small red wax seal, scam name and count: "Fake parcel fee: 23", "'Hi Mum' new number: 14", "Toll fine (Linkt): 9", "Netflix card update: 6". Each card has a one-line tip in grey. Caption at the bottom: "Counted from real checks this week. No personal details kept."
```

**10. Elf desk, Night Shift** (Progress 40, Memorable 20)

```text
Dark mode desktop screen titled "Elf desk" for volunteer security reviewers. Background deep evergreen #0B2A20, cards slightly lighter, text snow white, small warm lamp glow at the top. A queue of NOT SURE checks with amber seals, each showing a short suspicious message snippet and buttons "Confirm NAUGHTY", "Mark NICE", "Add a note". A sidebar shows "Elves on shift: 3" and "Checked tonight: 27". Calm, focused, a little festive.
```


## ChatGPT prompts for animation and 3D assets

These add to prompts 1 to 10 above. Upload the logo seal with each one and start with "Use the attached seal exactly." Ask for transparent PNG, 2048x2048, subject centred with space around it, so image-to-3D tools (Meshy or Tripo) read it cleanly.

**11. Seal stamp sequence (4 frames)** (Memorable 20)

```text
Use the attached red wax seal exactly. Make a 4-frame animation strip on a transparent background, frames side by side, same scale: 1) seal in the air, slightly tilted, small shadow; 2) seal just touching paper, squashed 15 percent wider; 3) seal settled with a soft red ink ring spreading around it; 4) seal at rest with the ring faded to 40 percent. Flat vector, consistent lighting from top left, 4096x1024.
```

**12. Seal for 3D (front, side, back)** (Memorable 20)

```text
Use the attached red wax seal exactly. Show the same seal three times on a transparent background: front view, 3/4 side view showing its thickness and melted edge, and back view (smooth wax). Soft studio lighting, slight glossy wax highlight, no text, no shadow on the ground. 3072x1024. For conversion to a 3D model.
```

**13. Krampus mascot poses (3)** (Memorable 20)

```text
Use the attached Krampus mascot exactly (green hoodie, small horns, cheeky grin). Three poses on a transparent background, same size and style: 1) sneaking, holding a phone behind his back; 2) caught, surprised, with a red NAUGHTY wax seal stamped on his phone; 3) sulking with arms crossed. Flat vector, child-friendly, palette #0F3D2E, #C8102E, #FAF7F2. 3072x1024.
```

**14. Elf poses (3)** (Memorable 20)

```text
A friendly security Elf mascot: pointy ears, evergreen #0F3D2E jumper with a small red wax seal badge, round glasses, holding a magnifying glass. Three poses on a transparent background: 1) checking a phone through the magnifying glass; 2) giving a thumbs-up next to a green NICE seal; 3) waving. Flat vector, warm and calm, same style as the attached seal. 3072x1024.
```

**15. Elf for 3D** (Memorable 20)

```text
The same Elf mascot as a single full-body figure, standing, front-facing, arms slightly away from the body, soft even lighting, simple shapes, no text, transparent background, 2048x2048. Clean silhouette for conversion to a 3D model.
```


## Update 2 prompts: Santa's Scam Desk

**16. Elf detective, 3 views for 3D** (Memorable 20)

```text
A friendly Elf detective mascot for "Santa's Scam Desk": pointy ears, evergreen #0F3D2E coat with a small red wax seal badge, deerstalker-style hat with a holly sprig, round glasses, magnifying glass in one hand and a red wax seal stamp in the other. Show the same character three times on a transparent background: front view, side view, back view, standing in a relaxed T-pose-like stance with arms slightly away from the body. Soft even lighting, simple shapes, no text, no ground shadow. 3072x1024. For conversion to a 3D model.
```

**17. Naughty List scroll** (Real users 20, Memorable 20)

```text
A long unrolled parchment scroll titled "Naughty List" in a warm serif (Fraunces style), ink #1B1B1B, with a red #C8102E wax seal at the top. Below the title, 6 empty ruled rows with a tiny red seal at the start of each row, ready for live text to be placed on top in code. Rolled ends top and bottom, soft paper shading, transparent background, 1024x2048, no other text.
```

**18. Paper texture (seamless)** (Memorable 20)

```text
Seamless tileable background texture of warm snow-white paper #FAF7F2 with very subtle fibre and a faint parchment grain, extremely low contrast so dark text on top stays readable. No stains, no folds, no text. Square 1024x1024, tiles without visible edges.
```

**19. "I caught one" share card** (Real users 20, Memorable 20)

```text
Social share card 1080x1350. Background evergreen #0F3D2E with the snow paper texture card in the middle. On the card: a big red #C8102E wax seal stamped NAUGHTY at an angle, the Elf detective peeking from the right edge, headline "I caught a scam!" in Fraunces, a line "Fake parcel fee: $1.99" in Inter, and at the bottom "Santa's Scam Desk: don't click it, text it." Spell all text exactly. Flat, festive, calm.
```

**20. Family group chat mockup** (Works 20, Real users 20)

```text
iPhone iMessage group chat named "Family" with four members, light mode. Grandma forwards a text: "Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info". The next member is "Check Twice" with a red wax seal avatar, replying: "🔎 Elf inspecting..." then "NAUGHTY: fake toll fine. 1. Link isn't linkt.com.au 2. Threatens a fine 3. Pushes you to pay now." then "Don't pay. Check your account in the official Linkt app." A family member reacts with a heart. Realistic iOS look.
```

**21. Savings counter badge** (Real users 20)

```text
A small rounded badge in evergreen #0F3D2E with a tiny red wax seal on the left and the text "$1,284 kept from scammers this week" in snow white Inter, plus a small holly sprig on the right. Flat vector, transparent background, 1200x300. Spell the text exactly; the number will be replaced in code.
```

## Update 3 prompts: comedy and animation

Same rules: upload the logo seal (1), the Elf (16) or Krampus (3) and say "use the attached character exactly". Transparent PNG, same flat vector style, palette #0F3D2E, #C8102E, #1E8E5A, #E0A100, #F2C14E, #FAF7F2.

**22. Elf stamping sprite (6 frames)** (Memorable 20)

```text
Use the attached Elf detective exactly. A 6-frame animation sprite in one row on a transparent background, same scale: 1) Elf squints at a phone through the magnifying glass; 2) eyebrows shoot up; 3) raises the red wax seal stamp high; 4) slams it down (motion lines); 5) proud pose beside a red NAUGHTY seal with a small ink splash; 6) dusts off hands. 6144x1024, consistent lighting, no text except the word NAUGHTY on the seal.
```

**23. Elf reactions (6 expressions)** (Memorable 20)

```text
Use the attached Elf detective exactly. Six head-and-shoulders reaction stickers on a transparent background, 3 by 2 grid, each with a thin white sticker outline: shocked, smug, thumbs-up with a green NICE seal, puzzled with an amber question mark, sipping cocoa (break time), facepalm. 3072x2048, no text.
```

**24. Krampus reactions (6 expressions)** (Memorable 20)

```text
Use the attached Krampus mascot exactly (green hoodie, small horns, cheeky grin, never scary). Six reaction stickers on a transparent background, 3 by 2 grid, thin white sticker outline: caught red-handed with a NAUGHTY seal stuck to his forehead, sulking, running away with an empty sack, sweating while typing a fake text, holding a lump of coal, shrugging with "new number" phone. 3072x2048, no text except NAUGHTY on the seal.
```

**25. Stamp variants (4 seals)** (Memorable 20, Works 20)

```text
Use the attached wax seal exactly. Four seals in a row on a transparent background, same size: red NAUGHTY with an X, green NICE with a tick, amber NOT SURE with a question mark, gold "CAUGHT ONE" with a small star (for share cards). Each has a slight wax drip and a faint ink ring. Labels in a warm serif, exactly as written. 4096x1024.
```

**26. Ink splash and wax drip effects** (Memorable 20)

```text
A set of 6 small effect sprites on a transparent background for stamp animations: 3 red ink-ring splashes of growing size (thin, irregular rings), 2 tiny wax drips, 1 burst of 8 small gold sparkles. Flat vector, colours #C8102E and #F2C14E only, 3072x512, evenly spaced.
```

**27. Naughty List cards (5 scam types)** (Real users 20, Memorable 20)

```text
Five small parchment cards on a transparent background, same size, each with a red wax seal at the top-left, an icon and a title in a warm serif: "Fake parcel fee" (parcel icon), "Hi Mum, new number" (phone icon), "Fake toll fine" (car icon), "Too-good job" (briefcase icon), "Card update" (credit card icon). Space at the bottom of each card left blank for a live count added in code. Flat vector, 5120x1024. Spell titles exactly.
```

**28. Savings sack animation (3 frames)** (Real users 20)

```text
Use the attached Krampus mascot exactly. Three frames in a row on a transparent background: 1) Krampus holding a bulging sack labelled "$" ; 2) gold coins flying out of the sack toward the right; 3) Krampus holding an empty, floppy sack, sulking. Flat vector, 3072x1024. Coins gold #F2C14E.
```

**29. Snow, holly and sparkle overlay** (Memorable 20)

```text
A sprite sheet on a transparent background: 8 snowflakes in different sizes, 3 holly sprigs, 4 small gold twinkle stars, 2 tiny candle flames. Flat vector, snow white #FAF7F2, holly green #1E8E5A with red berries #C8102E, gold #F2C14E. 4096x1024, evenly spaced, for CSS animation.
```

**30. "I caught a scam" share card with Krampus** (Real users 20, Memorable 20)

```text
Social share card 1080x1920 (story size). Night evergreen #0B2A20 background with falling snow. Centre: a parchment card with a big gold CAUGHT ONE seal, the Elf detective proudly holding up a phone, and Krampus sulking in the corner with a NAUGHTY seal on his forehead. Headline "I caught a scam!" in Fraunces, line "Fake toll fine. Stamped by the Elf." and bottom line "Don't click it. Text it. Santa's Scam Desk". Spell all text exactly.
```

**31. Thank-you credits wall** (Progress 40)

```text
A wide festive banner on a transparent background: a long parchment scroll unrolling left to right with the title "Thank you, testers" in a warm serif, small red wax seals along the top edge, the Elf at the left end bowing and Krampus at the right end clapping reluctantly. Leave the middle of the scroll blank for names added in code. 4096x1024. Spell the title exactly.
```

## Update 4 prompts: Krampus, Aussie Summer, Story mode, game

**32. Krampus character sheet** (Memorable 20)

```text
Use the attached Krampus mascot exactly. A character sheet on a transparent background: front, side and back views standing, plus a close-up of his face, and a name tag pinned to his hoodie reading "Krampus, Head of Scams". Child-friendly, cheeky not scary, flat vector, palette #0F3D2E, #C8102E, #FAF7F2. 4096x1536. Spell the name tag exactly. For conversion to a 3D model.
```

**33. Elf vs Krampus scoreboard** (Real users 20, Memorable 20)

```text
A small wooden scoreboard sign on a transparent background, like a festive pub scoreboard: left side the Elf detective's face, right side Krampus's face, a central slot left blank for a live score added in code, the word "VS" in gold #F2C14E, tiny holly on the corners. Flat vector, 1600x600.
```

**34. Aussie Summer Santa and Elf** (Memorable 20)

```text
Use the attached Elf detective exactly, now dressed for an Australian summer Christmas: red board shorts, thongs (flip-flops), sunnies, zinc on the nose, still holding the magnifying glass and the red wax seal stamp. Next to him a beach Santa in a short-sleeve red shirt with a surfboard. Two separate figures on a transparent background, flat vector, sunny palette sand #F4E3C1, ocean #0E7C86, sunset #F26B3A plus seal red #C8102E. 3072x1536. No text.
```

**35. Aussie Summer background** (Memorable 20)

```text
Wide website background, 2560x1440: a Melbourne-style beach at golden hour with a few bathing boxes, gentle waves, a beach umbrella and a small decorated pohutukawa-style Christmas tree in the sand. Soft, low-contrast and slightly blurred at the centre so text on top stays readable. Palette sand #F4E3C1, ocean #0E7C86, sunset #F26B3A. No people, no text.
```

**36. Summer wax seals** (Memorable 20)

```text
Use the attached wax seal set exactly, restyled for summer: the red NAUGHTY seal with a tiny crab on the edge, the green NICE seal with a tiny palm, the amber NOT SURE seal with tiny sunnies. Same size and labels, transparent background, flat vector, 3072x1024.
```

**37. Story mode: comic panels (4)** (Memorable 20, Progress 40)

```text
A 4-panel comic strip in a warm storybook style, each panel separate on a transparent background with a cream border: 1) Grandma frowns at her phone showing "Your parcel is on hold, pay $1.99"; 2) she forwards it to "Check Twice" with a determined face; 3) the Elf detective inspects it under a magnifying glass at Santa's desk; 4) the Elf slams a red NAUGHTY wax seal, Krampus runs off with an empty sack, Grandma laughs. Caption boxes left blank for text added in code. 4096x1024.
```

**38. Story mode: storybook frame and page-turn** (Memorable 20)

```text
An open storybook on a transparent background, cream pages with a thin red ribbon bookmark and small holly in the corners, both pages blank for content. Plus a second image of the right page mid-turn (curling) for a page-turn animation. Flat illustrated style, 2 images side by side, 4096x1536. No text.
```

**39. Spot the scam game cards** (Real users 20, Memorable 20)

```text
Three playing-card style cards on a transparent background, cream with a red border and a small wax seal at the top: each shows a phone message bubble area left blank for text added in code, and two round buttons at the bottom, red "NAUGHTY" and green "NICE". Plus a result badge reading "I spotted 3/3!" with the Elf giving a thumbs-up. Flat vector, 4096x1536. Spell button labels and badge exactly.
```

**40. Advent door "Scam of the day"** (Memorable 20)

```text
Two images on a transparent background: 1) a single closed advent-calendar door, wooden with a brass knob and a gold number left blank, small holly; 2) the same door swung open revealing a parchment card with a red wax seal and blank space for text. Flat vector, 2048x1024.
```

**41. Krampus excuse speech bubbles** (Memorable 20)

```text
Use the attached Krampus mascot exactly. Krampus small, bottom-left, looking guilty, with an empty white comic speech bubble above him (text added in code). Plus 3 extra bubble shapes alone: round, spiky (shouting), cloud (thinking). Transparent background, flat vector, 3072x1024.
```
