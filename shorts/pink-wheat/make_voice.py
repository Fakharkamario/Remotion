#!/usr/bin/env python3
"""Narration for the pink wheat short, Kokoro TTS (Apache-2.0 weights).  make_voice.py <model_dir> voice.wav"""
import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D, OUT = sys.argv[1:3]
SAY = {'1971': 'nineteen seventy-one', '6,530': 'six thousand, five hundred and thirty', '459': 'Four hundred, and fifty-nine,',
       "You're 7.": "You're seven.", "You're 15.": "You're fifteen.", "You're 25 now.": "You're twenty-five now."}
SLOW = ('You washed off', 'And the worst', 'The dye washed', 'Now you can read', '459')
k = Kokoro(D + '/kokoro-v1.0.onnx', D + '/voices-v1.0.bin')
v = .65 * k.get_voice_style('am_michael') + .35 * k.get_voice_style('am_onyx')
out = []
for line in open('narration.txt').read().splitlines():
    t = line
    for a, b in SAY.items(): t = t.replace(a, b)
    x, sr = k.create(t, voice=v, speed=.86 if line.startswith(SLOW) else .96, lang='en-us')
    idx = np.where(np.abs(x) > .01)[0]; x = x[max(0, idx[0] - 900):idx[-1] + 2600]
    print(f'{len(x)/sr:5.2f}s  {line}')
    out += [x, np.zeros(int(.32 * sr))]
sf.write(OUT, np.concatenate(out), sr); print(f'{sum(map(len, out))/sr:.1f}s total')
