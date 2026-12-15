"""Play-once copies and last-frame stills of Bella's GIFs.

The uploaded GIFs loop for ever, which would stamp the seal again and again.
For each seal and elf GIF this writes <name>-once.gif (same frames, no loop)
and <name>-still.png (the last frame, for people who prefer reduced motion).
Also writes docs/design/elf-peek.png, the style reference for new art.
Run: python3 scripts/gif_once.py
"""
from PIL import Image, ImageSequence

GIFS = ["seal-naughty", "seal-nice", "seal-not-sure", "seal-caught-one", "elf-stamp", "krampus-sack"]
for name in GIFS:
    src = Image.open(f"public/art/gif/{name}.gif")
    frames = [f.convert("RGBA") for f in ImageSequence.Iterator(src)]
    durations = [f.info.get("duration", 60) for f in ImageSequence.Iterator(src)]
    for f in frames:
        f.info.pop("loop", None)  # the source says "loop for ever": drop that
    # No "loop" argument: Pillow then leaves out the loop block, so a browser plays it once.
    frames[0].save(f"public/art/gif/{name}-once.gif", save_all=True, append_images=frames[1:], duration=durations, disposal=2)
    frames[-1].save(f"public/art/gif/{name}-still.png")
    print(name, len(frames), "frames", sum(durations), "ms", src.size)
    if name == "elf-stamp":
        frames[0].save("docs/design/elf-peek.png")
