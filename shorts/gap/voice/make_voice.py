"""Narration for "Room for the Future": Kokoro-82M (ONNX, open weights), one phrase per call, one voice, one speed
(one steady tone), joined with fixed gaps. Writes voice.wav (48 kHz mono) and phrases.json [{text, s, e}]."""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__))
M = os.path.expanduser("~/models")
VOICE, SPEED, SR = os.environ.get("VOICE", "am_michael"), float(os.environ.get("SPEED", "1.08")), 48000
S, M2, L = 0.22, 0.38, 0.6  # gap after: sentence, beat, section
PHRASES = [
    ("This engineer deliberately built his bridge six inches too short.", M2),
    ("And his boss thought he'd completely lost his mind.", L),
    ("See, two construction companies were racing to build a bridge across the same canyon.", S),
    ("Whoever finished first would win the highway contract.", M2),
    ("The rival company played it safe.", S),
    ("They built their bridge perfectly, fitting both ends tightly into the surrounding rock.", M2),
    ("But this engineer did something strange.", S),
    ("He left a six-inch gap at the end.", M2),
    ("His boss nearly lost it.", S),
    ("Are you serious? Cars are supposed to drive across this thing!", L),
    ("But the engineer had a plan.", S),
    ("He placed two steel comb-like plates across the gap, their teeth sliding between each other.", M2),
    ("The boss hated it.", S), ("The newspapers mocked it.", S),
    ("And when the bridge finally opened, every car made the same sound.", M2),
    ("Ka-thunk!", L),
    ("Meanwhile, the rival bridge was smooth, silent, and already winning awards.", M2),
    ("But nobody noticed what was happening underneath.", L),
    ("As summer arrived, the steel began expanding in the heat.", M2),
    ("April came.", S), ("The gap got smaller.", M2),
    ("May.", S), ("Smaller still.", M2),
    ("June.", S), ("Barely two fingers remained.", M2),
    ("His boss started celebrating.", S),
    ("See? Even your bridge is fixing itself!", L),
    ("But across the canyon, the perfect bridge was starting to make strange noises.", M2),
    ("Metal creaked.", S), ("Bolts tightened.", S),
    ("And every afternoon, the entire structure pushed harder against the rock.", L),
    ("Then came the hottest day of the year.", M2),
    ("The boss showed up with concrete, ready to finally fill that embarrassing gap.", M2),
    ("But when he looked down...", M2),
    ("There was no gap left.", M2),
    ("The engineer's bridge had expanded exactly as planned.", L),
    ("And across the canyon?", M2),
    ("The rival bridge was under so much pressure that its steel connections began snapping.", M2),
    ("The road buckled.", S), ("The structure twisted.", S),
    ("And suddenly, the smoothest bridge in the state wasn't safe to drive on anymore.", L),
    ("The engineer hadn't built his bridge too short.", S),
    ("He'd built it with room for the future.", L),
    ("And from that day on, every car crossing the canyon went...", M2),
    ("Ka-thunk!", 0.0),
]
k = Kokoro(os.path.join(M, "kokoro-v1.0.onnx"), os.path.join(M, "voices-v1.0.bin"))
def synth(t):
    x, sr = k.create(t, voice=VOICE, speed=SPEED, lang="en-us")
    x = np.asarray(x, np.float32)
    n = int(len(x) * SR / sr)  # resample 24k -> 48k (linear is fine for speech at 2x)
    x = np.interp(np.arange(n) * sr / SR, np.arange(len(x)), x).astype(np.float32)
    nz = np.where(np.abs(x) > 0.004)[0]
    return x[max(0, nz[0] - 240):nz[-1] + 480] if len(nz) else x
lead = 0.3
out, ph, t = [np.zeros(int(lead * SR), np.float32)], [], lead
for text, gap in PHRASES:
    x = synth(text); d = len(x) / SR
    ph.append({"text": text, "s": round(t, 3), "e": round(t + d, 3)})
    out += [x, np.zeros(int(gap * SR), np.float32)]; t += d + gap
y = np.concatenate(out + [np.zeros(int(1.2 * SR), np.float32)])
y = y / (np.abs(y).max() + 1e-9) * 0.8
sf.write(os.path.join(HERE, "voice.wav"), y, SR, subtype="PCM_16")
json.dump(ph, open(os.path.join(HERE, "phrases.json"), "w"), indent=0)
print(f"voice {len(y)/SR:.2f}s, {sum(len(p['text'].split()) for p in ph)} words")
