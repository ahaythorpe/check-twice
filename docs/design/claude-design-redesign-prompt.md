# Claude Design redesign prompt (Check Twice / Santa's Scam Desk)

Paste into Claude Design. Upload the 6 images from public/art (elf-detective.png, elf-stamping-sprite.png, seals-4.png, krampus-sack-sprite.png, plus any new Bin Chicken / Elf images) as references.

---

Redesign the companion web page for "Check Twice: Santa's Scam Desk", an Australian scam checker. You paste or text a weird message, a Detective Elf scans it, explains why with official red flags, stamps a wax seal (REJECT: NAUGHTY / APPROVE: NICE / NOT SURE), then Santa does the next step for you with one tap (write the Scamwatch report, call your bank with a script, warn your family, block the sender).

Mobile first (375 x 812), plus a 1280px desktop frame. Make 4 screens:

1. Home, above the fold: a sticker-outline title (white rounded headline with a thick black outline) "Don't click it. Text it.", one-line promise, a big glowing START button that opens iMessage, and a large rounded scan box ("Paste the text, email or link") with a gold Check it button. Desktop: an iPhone mockup on the right showing a live iMessage chat with the Elf.
2. Scanning: the pasted message with a light scan beam sweeping across it, the Elf with a magnifying glass, "Elf inspecting..." with typing dots.
3. Result inside an iPhone frame: a silver iPhone with a dynamic island. Inside, an iMessage thread: Elf avatar and name in the header, a "Today" pill, the user's forwarded scam as a sent bubble with the red-flag words highlighted, then Elf bubbles: 3 numbered red flags, each with a small source tag ("Scamwatch: urgency"), a villain line ("Classic Bin Chicken trick: fake parcel fee"), and a big red wax seal stamped REJECT: NAUGHTY. The phone's bottom bar holds Santa's pick as one big button ("Report to Scamwatch") with 3 small pill buttons under it (Warn my family, Call my bank, Block it).
4. Action sheet: after tapping Call my bank, a rounded bottom sheet with the bank name, a tap-to-call button and the word-for-word script in a card ("Hi, I think I've been scammed...").

Style (copy the feel of a polished playful consumer app, like a dark glowing game menu meets iMessage):
- Rounded type everywhere: Fredoka (or Nunito) 600 to 700 for headings, Inter for body; body 16 to 17px.
- Very round shapes: cards radius 24px, buttons radius 16px, chips fully round. iMessage bubbles 20px with one 6px tail corner.
- Aussie Summer palette: sand #F4E3C1, ocean #0E7C86, sunset #F26B3A, snow #FAF7F2, deep night #0B2A20 for the phone screen. Verdict colours: red #C8102E (NAUGHTY), green #1E8E5A (NICE), amber #E0A100 (NOT SURE), gold #F2C14E for the main button.
- Primary buttons glow softly in their own colour and lift on hover.
- Generous spacing, one accent colour per section, AA contrast, visible focus rings, 44px touch targets.
- Use the uploaded Elf and seal art; don't redraw the characters.
- Never use the word "safe". NICE reads "No red flags found. Still check in the official app."
- No login, no account, no fake numbers or counts.

Show where motion goes with small notes: bubbles rise in one by one, typing dots, scan beam, the seal stamps with a little bounce and dust puff, confetti only on NAUGHTY, the Elf floats gently. Everything also works with reduced motion.

Export as a React/Tailwind handoff so a Next.js 16 + Tailwind v4 + shadcn/ui app can copy it.
