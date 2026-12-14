"""Narration + character voices for "What if you understood every language?".

Narrator: Kokoro af_heart. Character lines carry their own voice/lang (Italian,
Hindi, French, Spanish, and a deep British cat). Writes
  public/lang/voice.wav                 48 kHz mono
  src/videos/lang/timing.json           shots -> lines -> sentences -> words (seconds)

    python3 shorts/every-language/voice/make_voice.py <model.onnx> <voices.bin>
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
NARR = os.environ.get("EL_VOICE", "af_heart")
SPEED = float(os.environ.get("EL_SPEED", "0.94"))
LEAD = 0.6
SENT_GAP = 0.26
SAY = {"P.E.": "P E", "tsundoku": "tsoon-doh-koo", "Kummerspeck": "Kummer-shpeck", "hygge": "hoo-gah",
       "Kuuk Thaayorre": "Kook Thai-oray", "La Gomera": "La Go-mehra", "Silbo Gomero": "Seelbo Gomairo",
       "Lucía": "Lucia", "Roux": "Roo"}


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


def main():
    k = Kokoro(sys.argv[1], sys.argv[2])
    lines = json.load(open(os.path.join(HERE, "lines.json")))
    SR = 24000
    chunks = [np.zeros(int(LEAD * SR), np.float32)]
    t = LEAD
    shots = []
    for i, ln in enumerate(lines):
        voice = ln.get("voice", NARR)
        lang = ln.get("lang", "en-us")
        narr = "voice" not in ln
        rec = {"id": ln.get("id", f"n{i}"), "who": "narr" if narr else voice, "text": ln["text"], "en": ln.get("en", ""), "start": round(t, 3)}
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
            audio, sr = k.create(ln["text"], voice=voice, speed=1.0 if lang != "en-gb" else 0.86, lang=lang)
            audio = trim(audio.astype(np.float32), sr) * (0.9 if lang != "en-gb" else 1.0)
            if lang == "en-gb":  # the cat: deeper and slower
                audio = resample_poly(audio, 10, 9).astype(np.float32)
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
    sf.write(os.path.join(ROOT, "public", "lang", "voice.wav"), resample_poly(a, 2, 1).astype(np.float32), 48000, subtype="PCM_16")
    with open(os.path.join(ROOT, "src", "videos", "lang", "timing.json"), "w") as f:
        json.dump({"voice": NARR, "speed": SPEED, "duration": round(t, 3), "shots": shots}, f, indent=1, ensure_ascii=False)
    print("total", round(t, 2), "s", len(shots), "shots")


if __name__ == "__main__":
    main()
