# Art

Made in ChatGPT by Bella from [docs/design/design-prompts.md](../../docs/design/design-prompts.md). Not used in the UI yet.

| File | What it is | Prompt |
| --- | --- | --- |
| elf-detective.png | Elf detective, chibi style, magnifying glass and phone (transparent, 1254x1254) | Prompt 16 style (Elf detective) |
| elf-stamping-sprite.png | 6-frame Elf stamping sprite: inspect, surprise, raise, slam, NAUGHTY seal, dust off (transparent, 1600x533) | Prompt 22 |
| krampus.png | Krampus mascot with sack and phone (1254x1254) | Prompt 3 |
| krampus-reactions.png | 6 Krampus reaction stickers (1536x1024) | Prompt 24 |
| krampus-sack-sprite.png | 3-frame savings sack sprite: full sack, coins spill, empty sack (transparent, 1600x533) | Prompt 28 |
| seals-4.png | Four wax seals: NAUGHTY, NICE, NOT SURE, CAUGHT ONE (transparent, 1600x533) | Prompt 25 |

krampus.png and krampus-reactions.png have a checkerboard baked into the image (not real transparency); cut them out before using them on a coloured background. The sprites and seals are quantised to 256 colours to stay small.

Krampus may be swapped for a Christmas-around-the-world theme later.

## GIFs

Looping animations in `gif/`, cut from the sprites above with a clean 1-bit alpha (works on any background). Use them for the verdict stamp on the web and in iMessage follow-ups, never in reply 1 (it must have no media).

| File | Source | Frames | Size | Use |
| --- | --- | --- | --- | --- |
| gif/elf-stamp.gif | elf-stamping-sprite.png | 6 (120 ms, last held 600 ms), 266x533 | 176 KB | Elf inspecting and stamping while a check runs |
| gif/seal-naughty.gif | seals-4.png | 7 (60 ms stamp, held 1.2 s), 256x256 | 135 KB | NAUGHTY verdict stamp |
| gif/seal-nice.gif | seals-4.png | 7 (60 ms stamp, held 1.2 s), 256x256 | 137 KB | NICE verdict stamp |
| gif/seal-not-sure.gif | seals-4.png | 7 (60 ms stamp, held 1.2 s), 256x256 | 142 KB | NOT SURE verdict stamp |
| gif/seal-caught-one.gif | seals-4.png | 7 (60 ms stamp, held 1.2 s), 256x256 | 145 KB | "I caught one" share card and the Naughty List |
| gif/krampus-sack.gif | krampus-sack-sprite.png | 3 (350 ms each), 512x512 | 327 KB | Savings counter (Nordic theme) |

## Villain stickers

`sticker/` holds one "caught" sticker per Scam Squad villain (transparent PNG, about 512x512, from design prompts 43 to 47). None is drawn yet, so the folder is empty and nothing is sent or shown. To turn one on, add the file here and set `sticker: "<file name>"` on that villain in `src/lib/villains.ts`: it then follows the seal in iMessage and sits beside the "Caught" line on the web result. A test fails if a villain names a file that is not here.
