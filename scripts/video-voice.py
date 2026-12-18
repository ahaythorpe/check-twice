# Reads every voice line in video/edit/videos.json out loud and saves it to video/vo/.
# It runs on this computer with Kokoro. Nothing is sent anywhere. Record your own
# voice over any file and the video uses yours instead (add --all to make them all again).
#   ~/.cache/kokoro/venv/bin/python scripts/video-voice.py
import json, os, re, subprocess, sys
import soundfile as sf
from kokoro_onnx import Kokoro
d = json.load(open("video/edit/videos.json")); home = os.path.expanduser("~/.cache/kokoro/")
nums = json.load(open("video/edit/numbers.json"))  # run scripts/video-numbers.mjs first
fill = lambda t: re.sub(r"\{(\w+)\}", lambda m: str(nums.get(m.group(1), m.group(0))), t or "")
k = Kokoro(home + "kokoro-v1.0.onnx", home + "voices-v1.0.bin"); seen = {}
try: seen = json.load(open("video/vo/said.json"))
except Exception: pass
for sid, s in d["scenes"].items():
    vo = s.get("vo") or {}; f = vo.get("file"); words = fill(vo.get("text"))
    if not f or not words or (os.path.exists(f) and seen.get(f) == words and "--all" not in sys.argv) or (os.path.exists(f) and f not in seen): continue
    a, rate = k.create(fill(vo.get("say", words)), voice=d.get("voice", "af_heart"), speed=d.get("voiceSpeed", 1.06), lang="en-gb" if d.get("voice", "a")[0] == "b" else "en-us")
    sf.write("video/vo/tmp.wav", a, rate); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "video/vo/tmp.wav", "-b:a", "160k", f], check=True); seen[f] = words; print(round(len(a) / rate, 1), sid)
json.dump(seen, open("video/vo/said.json", "w"), indent=1)
if os.path.exists("video/vo/tmp.wav"): os.remove("video/vo/tmp.wav")
