"""Seal slam: add a gold sparkle burst to the verdict seal GIFs as the seal lands.

Run from the repo root:  python3 scripts/gif_sparkle.py
Reads public/art/gif/seal-{naughty,nice,not-sure}.gif (drop, squash, settle) and
rewrites each with three extra frames of sparkles after the landing. The whole
stamp stays under 1.2 s; the last frame is then held. Needs Pillow.
"""
import math
from PIL import Image, ImageDraw

GOLD, CREAM = (242, 193, 78, 255), (255, 244, 200, 255)
CENTRE = (128, 122)


def star(draw, cx, cy, r, fill):
    """A four-point sparkle."""
    pts = []
    for i in range(8):
        a = math.pi / 4 * i - math.pi / 2
        rad = r if i % 2 == 0 else r * 0.32
        pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    draw.polygon(pts, fill=fill)


def sparkles(frame, radius, size):
    out = frame.copy()
    d = ImageDraw.Draw(out)
    for i in range(8):
        a = math.pi / 4 * i + math.pi / 8
        cx, cy = CENTRE[0] + radius * math.cos(a), CENTRE[1] + radius * math.sin(a)
        s = size * (1.0 if i % 2 == 0 else 0.62)
        star(d, cx, cy, s, GOLD)
        star(d, cx, cy, s * 0.45, CREAM)
    return out


def to_palette(rgba):
    """256-colour frame with a clean 1-bit alpha (index 255 is see-through)."""
    alpha = rgba.getchannel("A")
    p = rgba.convert("RGB").quantize(255, method=Image.Quantize.MEDIANCUT)
    p.paste(255, mask=alpha.point(lambda v: 255 if v < 128 else 0))
    return p


for name in ("naughty", "nice", "not-sure"):
    path = f"public/art/gif/seal-{name}.gif"
    src = Image.open(path)
    frames, durations = [], []
    for i in range(src.n_frames):
        src.seek(i)
        frames.append(src.convert("RGBA"))
        durations.append(src.info.get("duration", 60))
    if len(frames) != 7:
        print(f"{path}: expected the 7-frame stamp, found {len(frames)} frames; left alone")
        continue
    rest = frames[-1]
    out = frames[:5] + [sparkles(frames[5], 96, 9), sparkles(rest, 108, 12), sparkles(rest, 118, 7), rest]
    times = durations[:5] + [70, 80, 90, 1200]
    pal = [to_palette(f) for f in out]
    pal[0].save(path, save_all=True, append_images=pal[1:], duration=times, loop=0, transparency=255, disposal=2, optimize=False)
    print(path, len(out), "frames,", sum(times[:-1]), "ms to settle")
