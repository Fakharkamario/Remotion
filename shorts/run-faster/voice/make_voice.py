"""Narration for "What if you could run faster than a car?".

Synthesises every script line with the open Kokoro TTS model (kokoro-onnx), one
sentence at a time, and writes:
  public/runfast/voice.wav            48 kHz mono narration
  src/videos/runfast/timing.json      line / sentence / word times in seconds

Word times inside a sentence are spread by syllable-ish weight (letters), which
is close enough to land visual reactions on punch words.

    python3 shorts/run-faster/voice/make_voice.py <model.onnx> <voices.bin>
"""
import json
import os
import re
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
VOICE = os.environ.get("RF_VOICE", "af_heart")
SPEED = float(os.environ.get("RF_SPEED", "1.0"))
LEAD = 0.5  # silence before the first word
SENT_GAP = 0.28
SAY = {"P.E.": "P E", "Ready. Set...": "Ready... Set..."}


def sentences(text):
    parts = re.findall(r"[^.?!]+(?:\.\.\.|[.?!])*", text)
    out = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        # keep "P.E." together with its sentence
        if out and (out[-1].endswith("P.") or p in ("E.",)):
            out[-1] += " " + p
        else:
            out.append(p)
    return out


def words_in(text, start, end):
    ws = text.split()
    weights = [max(1, len(re.sub(r"[^A-Za-z0-9]", "", w))) + 1.5 for w in ws]
    tot = sum(weights)
    t = start
    out = []
    for w, wt in zip(ws, weights):
        d = (end - start) * wt / tot
        out.append({"w": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d
    return out


def trim(a, sr, thr=0.004):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a
    s = max(0, idx[0] - int(0.02 * sr))
    e = min(len(a), idx[-1] + int(0.06 * sr))
    return a[s:e]


def main():
    model, voices = sys.argv[1], sys.argv[2]
    k = Kokoro(model, voices)
    lines = json.load(open(os.path.join(HERE, "lines.json")))
    SR = 24000
    chunks = [np.zeros(int(LEAD * SR), np.float32)]
    t = LEAD
    timing = []
    for ln in lines:
        text = ln["text"]
        say_text = SAY.get(text, text)
        for a, b in SAY.items():
            say_text = say_text.replace(a, b)
        sents = sentences(text)
        say_sents = sentences(say_text)
        if len(say_sents) != len(sents):
            say_sents = sents
        ls = t
        srec = []
        for i, (s, ss) in enumerate(zip(sents, say_sents)):
            audio, sr = k.create(ss, voice=VOICE, speed=SPEED, lang="en-us")
            assert sr == SR
            audio = trim(audio.astype(np.float32), sr)
            st = t
            chunks.append(audio)
            t += len(audio) / sr
            srec.append({"text": s, "start": round(st, 3), "end": round(t, 3),
                         "words": words_in(s, st, t)})
            if i < len(sents) - 1:
                gap = SENT_GAP + (0.15 if s.endswith("...") else 0)
                chunks.append(np.zeros(int(gap * SR), np.float32))
                t += gap
        timing.append({"id": ln["id"], "start": round(ls, 3), "end": round(t, 3),
                       "sentences": srec})
        chunks.append(np.zeros(int(ln["pause"] * SR), np.float32))
        t += ln["pause"]
        print(f"{ln['id']:8s} {ls:7.2f} -> {t:7.2f}")
    a = np.concatenate(chunks)
    a = a / max(1e-6, np.abs(a).max()) * 0.89
    a48 = resample_poly(a, 2, 1).astype(np.float32)
    os.makedirs(os.path.join(ROOT, "public", "runfast"), exist_ok=True)
    sf.write(os.path.join(ROOT, "public", "runfast", "voice.wav"), a48, 48000, subtype="PCM_16")
    out = {"voice": VOICE, "speed": SPEED, "duration": round(t, 3), "lines": timing}
    with open(os.path.join(ROOT, "src", "videos", "runfast", "timing.json"), "w") as f:
        json.dump(out, f, indent=1)
    print("total", round(t, 2), "s")


if __name__ == "__main__":
    main()
