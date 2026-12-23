"""Narration + character voices for "What if you were born wearing a 1,000-pound weight?".

Kokoro TTS (narrator am_fenrir). Reads lines.json, writes public/heavy/voice.wav,
src/videos/heavy/timing.json (shots -> lines -> sentences -> words) and mouth.json (lip-sync).

    python3 shorts/born-heavy/voice/make_voice.py <model.onnx> <voices.bin>
"""
import hashlib
import json
import os
import re
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from fractions import Fraction

from scipy.signal import resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
NARR = os.environ.get("EL_VOICE", "am_fenrir")
SPEED = float(os.environ.get("EL_SPEED", "0.95"))
LEAD = 0.6
SENT_GAP = 0.26
SAY = {"One hundred and fifty of that": "A hundred and fifty of that"}


def sentences(text):
    parts = re.findall(r"[^.?!]+(?:\.\.\.|[.?!])*", text)
    out = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        if out and (out[-1].endswith("P.") or p == "E."):
            out[-1] += " " + p
        else:
            out.append(p)
    return out


def words_in(text, start, end):
    ws = text.split()
    weights = [max(1, len(re.sub(r"[^\w]", "", w))) + 1.5 for w in ws]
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
    return a[max(0, idx[0] - int(0.02 * sr)): min(len(a), idx[-1] + int(0.06 * sr))]


class Cached:
    """Kokoro with a per-line disk cache, so editing one line only re-records that line."""

    def __init__(self, *a):
        self.a, self.k = a, None
        self.dir = os.environ.get("VOICE_CACHE", "/tmp/voice-cache")
        os.makedirs(self.dir, exist_ok=True)

    def create(self, text, **kw):
        h = hashlib.sha1(json.dumps([text, kw], sort_keys=True).encode()).hexdigest()
        fn = os.path.join(self.dir, h + ".wav")
        if not os.path.exists(fn):
            self.k = self.k or Kokoro(*self.a)
            a, sr = self.k.create(text, **kw)
            sf.write(fn, a, sr, subtype="FLOAT")
        return sf.read(fn, dtype="float32")


def main():
    k = Cached(sys.argv[1], sys.argv[2])
    lines = json.load(open(os.path.join(HERE, "lines.json")))
    SR = 24000
    chunks = [np.zeros(int(LEAD * SR), np.float32)]
    t = LEAD
    shots = []
    for i, ln in enumerate(lines):
        voice = ln.get("voice", NARR)
        lang = ln.get("lang", "en-us")
        narr = "voice" not in ln
        rec = {"id": ln.get("id", f"n{i}"), "who": "narr" if narr else voice, "fx": ln.get("fx", 1.0), "text": ln["text"], "en": ln.get("en", ""), "start": round(t, 3)}
        if narr:
            sents = sentences(ln["text"])
            srec = []
            for j, s in enumerate(sents):
                say = s
                for a, b in SAY.items():
                    say = say.replace(a, b)
                audio, sr = k.create(say, voice=voice, speed=SPEED, lang=lang)
                audio = trim(audio.astype(np.float32), sr)
                st = t
                chunks.append(audio)
                t += len(audio) / sr
                srec.append({"text": s, "start": round(st, 3), "end": round(t, 3), "words": words_in(s, st, t)})
                if j < len(sents) - 1:
                    gap = SENT_GAP + (0.15 if s.endswith("...") else 0)
                    chunks.append(np.zeros(int(gap * SR), np.float32))
                    t += gap
            rec["sentences"] = srec
        else:
            audio, sr = k.create(ln["text"], voice=voice, speed=1.0, lang=lang)
            audio = trim(audio.astype(np.float32), sr) * 0.9
            fx = ln.get("fx", 1.0)
            if fx != 1.0:  # tape-speed effect: pitch and tempo together
                fr = Fraction(1 / fx).limit_denominator(8)
                audio = resample_poly(audio, fr.numerator, fr.denominator).astype(np.float32)
            chunks.append(audio)
            st = t
            t += len(audio) / sr
            rec["sentences"] = [{"text": ln["text"], "start": round(st, 3), "end": round(t, 3), "words": words_in(ln["text"], st, t)}]
        rec["end"] = round(t, 3)
        chunks.append(np.zeros(int(ln["pause"] * SR), np.float32))
        t += ln["pause"]
        if not shots or shots[-1]["id"] != ln["shot"]:
            shots.append({"id": ln["shot"], "start": rec["start"], "lines": []})
        shots[-1]["lines"].append(rec)
        shots[-1]["end"] = rec["end"]
        print(f"{ln['shot']:8s} {rec['who']:10s} {rec['start']:7.2f} -> {rec['end']:7.2f}")
    a = np.concatenate(chunks)
    a = a / max(1e-6, np.abs(a).max()) * 0.89
    sf.write(os.path.join(ROOT, "public", "heavy", "voice.wav"), resample_poly(a, 2, 1).astype(np.float32), 48000, subtype="PCM_16")
    # lip-sync: mouth openness 0..9 per video frame (30 fps) from the speech envelope
    hop = SR // 30
    nf = len(a) // hop + 1
    rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(a) else 0 for i in range(nf)])
    ref = np.percentile(rms[rms > 0.01], 90) if np.any(rms > 0.01) else 1
    mouth = np.clip(np.round(rms / ref * 9), 0, 9).astype(int)
    with open(os.path.join(ROOT, "src", "videos", "heavy", "mouth.json"), "w") as f:
        json.dump("".join(str(m) for m in mouth), f)
    with open(os.path.join(ROOT, "src", "videos", "heavy", "timing.json"), "w") as f:
        json.dump({"voice": NARR, "speed": SPEED, "duration": round(t, 3), "shots": shots}, f, indent=1, ensure_ascii=False)
    print("total", round(t, 2), "s", len(shots), "shots")


if __name__ == "__main__":
    main()
