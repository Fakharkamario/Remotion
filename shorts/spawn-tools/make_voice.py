#!/usr/bin/env python3
"""make_voice.py <kokoro_dir> <video_dir>: narration.txt -> raw.wav. Optional say.json: {"say":{shown:spoken},"slow":[line starts]}"""
import sys, os, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D, V = sys.argv[1:3]
j = V + '/say.json'; cfg = json.load(open(j)) if os.path.exists(j) else {}
SAY = {"You're 7.": "You're seven.", "You're 15.": "You're fifteen.", "You're 25 now.": "You're twenty-five now.", **cfg.get('say', {})}
SLOW = tuple(cfg.get('slow', [])) + ('And the worst',)
k = Kokoro(D + '/kokoro-v1.0.onnx', D + '/voices-v1.0.bin')
v = .65 * k.get_voice_style('am_michael') + .35 * k.get_voice_style('am_onyx'); out = []
for line in open(V + '/narration.txt').read().splitlines():
    t = line
    for a, b in SAY.items(): t = t.replace(a, b)
    x, sr = k.create(t, voice=v, speed=.86 if line.startswith(SLOW) else .96, lang='en-us')
    i = np.where(np.abs(x) > .01)[0]; out += [x[max(0, i[0] - 900):i[-1] + 2600], np.zeros(int(.32 * sr))]
sf.write(V + '/raw.wav', np.concatenate(out), sr); print(f'voice {sum(map(len, out))/sr:.1f}s')
