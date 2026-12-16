# Makes the music and the sounds for the videos (v3.19.0). No download and no
# licence to worry about: the tune is Jingle Bells (James Lord Pierpont. 1857.
# public domain) and every note here is made by this script.
#   python3 scripts/video-music.py        needs numpy and FFmpeg
import os, subprocess
import numpy as np
R = 44100; OUT = "video/audio"; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(25)
BEAT = 60 / 184  # upbeat
NAMES = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}
hz = lambda n: 440 * 2 ** ((NAMES[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def tone(f, d, kind):
    t = np.arange(int(R * d)) / R
    if kind == "bell":
        return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for m, a, k in ((1, 1, 4), (2.0, .55, 6), (3.01, .3, 9), (4.2, .16, 13), (5.4, .08, 18)))
    if kind == "bass":
        return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 5)
    if kind == "pluck":
        return (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) + .25 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 7)
def noise(d, k, lo=0):
    n = rng.standard_normal(int(R * d)); n = np.diff(n, prepend=0) if lo else n
    return n * np.exp(-np.arange(len(n)) / R * k)
# melody as (note, beats). G major
verse = "D4 1 B4 1 A4 1 G4 1 D4 3 D4 .5 D4 .5 D4 1 B4 1 A4 1 G4 1 E4 4 E4 1 C5 1 B4 1 A4 1 F#4 4 D5 1 D5 1 C5 1 A4 1 B4 4 D4 1 B4 1 A4 1 G4 1 D4 4 D4 1 B4 1 A4 1 G4 1 E4 3 E4 1 E4 1 C5 1 B4 1 A4 1 D5 1 D5 1 D5 1 D5 1 E5 1 D5 1 C5 1 A4 1 G4 4"
chorus = "B4 1 B4 1 B4 2 B4 1 B4 1 B4 2 B4 1 D5 1 G4 1.5 A4 .5 B4 4 C5 1 C5 1 C5 1.5 C5 .5 C5 1 B4 1 B4 1 B4 .5 B4 .5 B4 1 A4 1 A4 1 B4 1 A4 2 D5 2 B4 1 B4 1 B4 2 B4 1 B4 1 B4 2 B4 1 D5 1 G4 1.5 A4 .5 B4 4 C5 1 C5 1 C5 1.5 C5 .5 C5 1 B4 1 B4 1 B4 .5 B4 .5 D5 1 D5 1 C5 1 A4 1 G4 4"
vch = "G G G C C D D G G G G C C D D G".split(); cch = "G G G G C G A D G G G G C G D G".split()
TRIAD = {"G": ("G2", "G3 B3 D4"), "C": ("C3", "C4 E4 G4"), "D": ("D3", "D4 F#4 A4"), "A": ("A2", "A3 C#4 E4")}
order = [(chorus, cch), (verse, vch), (chorus, cch), (chorus, cch), (verse, vch), (chorus, cch)]
bars = sum(len(c) for _, c in order); L = np.zeros(int(R * (bars * 4 * BEAT + 3))); RR = L.copy()
def put(x, at, vol, pan=0.):
    i = max(0, int(at * R)); j = min(len(L), i + len(x)); L[i:j] += x[: j - i] * vol * (1 - pan); RR[i:j] += x[: j - i] * vol * (1 + pan)
t0 = 0.
for s, (mel, ch) in enumerate(order):
    p = mel.split(); b = 0.
    for n, d in zip(p[::2], map(float, p[1::2])):
        swing = .04 * BEAT * rng.uniform(-.3, .3)
        put(tone(hz(n) * 2, 1.5, "bell"), t0 + b * BEAT + swing, .17, -.12)
        if mel is chorus: put(tone(hz(n), .7, "pluck"), t0 + b * BEAT, .1, .15)
        b += d
    for k, c in enumerate(ch):
        root, tri = TRIAD[c]
        for q in range(4):
            at = t0 + (k * 4 + q) * BEAT
            if q % 2 == 0: put(tone(hz(root), .5, "bass"), at, .3); put(tone(58, .18, "bass") * 1.2, at, .25)
            else:
                for m in tri.split(): put(tone(hz(m), .3, "pluck"), at, .05, .25)
                put(noise(.12, 38), at, .05)
            for e in (0, .5): put(noise(.07, 60, 1), at + e * BEAT, .035 if e else .06, .3)  # sleigh bells
    t0 += len(ch) * 4 * BEAT
mix = np.stack([L, RR], 1); echo = int(.11 * R); mix[echo:] += mix[:-echo] * .16; mix = np.tanh(mix * 1.1); mix /= abs(mix).max() / .8
def save(x, name):
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "-", "-b:a", "192k", f"{OUT}/{name}.mp3"], input=x.astype(np.float32).tobytes(), check=True)
save(mix, "music"); print("music", round(len(mix) / R, 1), "s")
t = np.arange(int(.5 * R)) / R
save(np.tanh((np.sin(2 * np.pi * (95 - 70 * t) * t) * np.exp(-t * 13) * 1.6 + noise(.5, 70) * .35)) * .9, "seal-thud")
b = np.zeros(int(1.2 * R))
for i in range(6): x = tone(2300 + 260 * (i % 3), .6, "bell") * .16; a = int(i * .085 * R); b[a : a + len(x)] += x
save(b, "sleigh-bell")
t = np.arange(int(.6 * R)) / R; w = rng.standard_normal(len(t)); w = np.convolve(w, np.ones(24) / 24, "same") * np.sin(np.pi * t / .6) ** 2; save(w / abs(w).max() * .5, "net-whoosh")
