"""Narration with Kokoro (open model, runs offline). Usage: python voice/make_voice.py films/x.script.txt
One sentence per line; an optional "| 0.4" sets the pause after it in seconds.
Writes films/x.voice.wav and films/x.timing.json [{text, start, end, f0, f1}] (24 fps frames).
Models: KOKORO_DIR must hold kokoro.onnx and voices.bin (see README)."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
VOICE, SPEED, LANG = os.environ.get("VOICE", "am_michael"), float(os.environ.get("SPEED", "1.04")), "en-us"
d = os.environ["KOKORO_DIR"]; k = Kokoro(f"{d}/kokoro.onnx", f"{d}/voices.bin")
src = sys.argv[1]; base = src.replace(".script.txt", ""); out, rows, t, SR = [], [], .12, 24000
out.append(np.zeros(int(t * SR), np.float32))
for line in open(src):
    line = line.strip()
    if not line or line.startswith("#"): continue
    text, _, gap = line.partition("|"); gap = float(gap or .18)
    x, _ = k.create(text.strip(), voice=VOICE, speed=SPEED, lang="en-gb" if VOICE[0] == "b" else LANG)
    nz = np.where(np.abs(x) > .008)[0]; x = x[max(0, nz[0] - 240):nz[-1] + 1200].astype(np.float32)
    n = len(x) / SR; rows.append(dict(text=text.strip(), start=round(t, 3), end=round(t + n, 3), f0=round(t * 24), f1=round((t + n) * 24)))
    g = np.zeros(int(gap * SR), np.float32); out += [x, g]; t += n + len(g) / SR
sf.write(base + ".voice.wav", np.concatenate(out), SR); json.dump(rows, open(base + ".timing.json", "w"), indent=1)
for r in rows: print(r["f0"], r["f1"], r["text"])
print("total", round(t, 2))
