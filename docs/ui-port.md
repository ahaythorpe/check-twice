# UI port: what shows now and which of Bella's files should show

Inventory taken 14 Dec 2026 for "Use My Art". Rebuild the file list with `npm run art`.

## Pictures in the repo

| Folder | Files |
| --- | --- |
| `public/art/` | elf-detective.png, elf-stamping-sprite.png, seals-4.png, krampus.png and krampus-reactions.png (skipped: checkerboard baked in), krampus-sack-sprite.png |
| `public/art/gif/` | seal-naughty, seal-nice, seal-not-sure, seal-caught-one, elf-stamp, krampus-sack. Now also a `-once.gif` and `-still.png` of the first five |
| `public/art/web/` | webp copies of the seals, the Detective Elf and the stamping sprite |
| `public/art/chat/` | png seals (first iMessage seals) |
| `public/art/sticker/` | empty |
| `public/art/chatgpt/` | **not in the repo.** No ChatGPT pictures were found in the repo or on this Mac |

## Screen by screen

| Screen | Showed before | Shows now | Bella's file |
| --- | --- | --- | --- |
| Verdict card: seal | Still webp seal moved by code (drop, ink ring, sparkles) | Your GIF, played once, with the fall, squash, thud and dust from the motion notes. Still for reduced motion | `gif/seal-*-once.gif`, `gif/seal-*-still.png` |
| Verdict card: villain | Text card. Still webp CAUGHT seal that popped in | Villain picture slides in. Your CAUGHT ONE GIF stamps once at 600 ms | `gif/seal-caught-one-once.gif` + `chatgpt/<villain>.png` |
| Verdict card: villain picture | Nothing (no art) | "Art coming" card with the name | waiting: see docs/art-requests.md |
| Scan box: Elf on load | Sprite Elf that breathed in a loop | Peeks in from the corner once with a gold halo. No idle loop | `web/elf-stamping-sprite.webp` |
| Scan box: Elf while checking | `elf-stamp.gif` looping. Detective Elf for reduced motion | `elf-stamp-once.gif`. Its last frame for reduced motion | `gif/elf-stamp-once.gif`, `gif/elf-stamp-still.png` |
| Home phone preview: avatar | 🧝 emoji | Detective Elf picture | `web/elf-detective.webp` |
| Home phone preview and /chat: seal bubble | Looping GIF (stamped again every 1.8 s) | Play-once copy. Still for reduced motion | `gif/seal-*-once.gif` |
| Stop it checklist: Elf tags | 🧝 emoji | Small Detective Elf picture | `web/elf-detective.webp` |
| Report page: Santa's buttons heading | 🎅 emoji | Words only | waiting: `chatgpt/santa.png` |
| Verdict card: "Do you know who sent this?" | 🤔 emoji | Words only | none needed |
| Sources panel and photo loading | Detective Elf standing in | Same | waiting: `chatgpt/nerd-elf.png` |
| /wall: money asked for | Number only | Krampus sack beside the real number | `gif/krampus-sack.gif` (may loop) |

## Kept on purpose

- Emoji inside chat messages (the Elf's welcome and Santa's pick). They are message text and read the same in iMessage. Changing them means changing the replies, which this version does not touch.
- Small icon emoji on buttons (paste, screenshot, block, report, phone, family, chat). They are icons, not characters or seals.

## Compared with docs/design/live-screen.html

| In the design | On the live page | Action |
| --- | --- | --- |
| Fonts: Fraunces and Inter | Already loaded with next/font | none |
| Gold #F2C14E, evergreen, wax red, parchment | Already the theme colours | none |
| Order: hero and phone first, then "Try it here" | Scan box first, then "Don't click it. Text it." and the phone | **Not changed.** The scan box first was an earlier decision and keeps the START button above the fold. Say if you want the hero first |
| "$48,210 kept from scammers [Demo number]" | No such counter on the home page | **Not added.** A made-up number is against our rules. /wall shows the real one |
| Motion 1 Elf peek | Wired, except the two arm waves (needs the arm as its own picture) | partly |
| Motion 4 seal stamp | Wired to the documented timings | done |
| Motion 5 villain and CAUGHT | Wired to the documented timings | done |
| Motions 2, 3, 6, 7 | As before | wait for v3.2 |
