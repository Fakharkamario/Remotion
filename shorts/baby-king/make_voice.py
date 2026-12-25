"""script.md -> vo.wav + vo.json for the Inkorama engine (one line per sentence).
    VOICE_CACHE=dir python3 make_voice.py kokoro.onnx voices.bin"""
import hashlib, json, os, re, sys
from fractions import Fraction
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 24000; C = os.environ.get("VOICE_CACHE", "/tmp/voice-cache"); os.makedirs(C, exist_ok=True)
V = {  # voice, speed, tape factor (below 1 = bigger, deeper)
    "NARRATOR": ("am_fenrir", .97, 1), "YOU": ("am_puck", 1.0, 1.06), "UNCLE": ("bm_george", .95, 1.03), "JUDGE": ("bm_fable", .92, .94),
    "COOK": ("bf_isabella", 1.0, 1), "GENERAL": ("bm_lewis", .95, .9), "TREASURER": ("am_echo", 1.05, 1.12), "OLAF": ("am_onyx", .95, .84),
    "QUEEN": ("af_heart", .9, 1), "BABY": ("af_nova", .9, 1.3)}
YOUNG = {"Box.": 1.2}
def synth(kind):  # sounds no text-to-speech voice can make: a newborn's wail and a lip raspberry
    r = np.random.default_rng(4)
    if kind == "cry":
        out = []
        for d, f in ((.95, 430), (.8, 470), (1.0, 455)):
            t = np.arange(int(d * SR)) / SR; u = t / d; p = f * (1 + .28 * np.sin(np.pi * np.minimum(1, u * 1.15)) + .02 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(p) / SR
            x = sum(a * np.sin(ph * k) for k, a in ((1, .6), (2, 1), (3, .75), (4, .3), (5, .2), (6, .08))); x = np.tanh(x * 1.3) * (1 + .15 * r.standard_normal(len(t)))
            out += [x * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .12), np.zeros(int(.1 * SR))]
        return np.concatenate(out).astype(np.float32)
    d = .7; t = np.arange(int(d * SR)) / SR; f = 34 - 12 * t / d; g = np.maximum(0, np.sin(2 * np.pi * np.cumsum(f) / SR)) ** 2; n = np.convolve(r.standard_normal(len(t)), np.ones(9) / 9, "same")
    return ((n * 1.4 + .5 * np.sin(2 * np.pi * 190 * t)) * g * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .15)).astype(np.float32)
SPECIAL = {"Waaaaah!": "cry", "Pfff.": "rasp"}
K = None
def say(text, voice, speed):
    global K
    fn = os.path.join(C, hashlib.sha1(json.dumps([text, voice, speed]).encode()).hexdigest() + ".wav")
    if not os.path.exists(fn):
        if K is None:
            from kokoro_onnx import Kokoro
            K = Kokoro(*sys.argv[1:3])
        a, _ = K.create(text, voice=voice, speed=speed, lang="en-gb" if voice[0] == "b" else "en-us"); sf.write(fn, a, SR, subtype="FLOAT")
    a = sf.read(fn, dtype="float32")[0]; i = np.where(np.abs(a) > .004)[0]
    return a[max(0, i[0] - 400):i[-1] + 1200]
out, t, lines, first, sec = [np.zeros(int(.3 * SR), np.float32)], .3, [], True, ""
used = set()
for raw in open(HERE + "/script.md"):
    raw = raw.strip()
    if raw.startswith("##"): sec = raw[3:]; continue
    m = re.match(r"\[pause ([\d.]+)\]", raw)
    if m: d = float(m[1]); out.append(np.zeros(int(d * SR), np.float32)); t += int(d * SR) / SR; continue
    m = re.match(r"([A-Z]+): (.+)", raw)
    if not m: continue
    who, text = m.groups(); v, sp, fx = V[who]
    if who == "BABY": fx = YOUNG.get(text, fx)
    parts = [p.strip() for p in re.findall(r"[^.?!]+(?:\.\.\.|[.?!])*", text) if p.strip()] if who == "NARRATOR" else [text]
    for j, s in enumerate(parts):
        a = synth(SPECIAL[s]) if s in SPECIAL else say(s, v, sp)
        if s in SPECIAL: pass
        elif fx != 1: f = Fraction(1 / fx).limit_denominator(12); a = resample_poly(a, f.numerator, f.denominator).astype(np.float32)
        a = a / max(1e-6, np.sqrt(np.mean(a[np.abs(a) > .01] ** 2))) * .11
        st, en = t, t + len(a) / SR
        ws = s.split(); w = [len(re.sub(r"\W", "", x)) + 1.5 + (1.5 if x[-1] in ",." else 0) for x in ws]; c = np.concatenate([[0], np.cumsum(w)]) / sum(w)
        e = [float(np.sqrt(np.mean(a[int(q * SR / 25):int((q + 1) * SR / 25)] ** 2) + 1e-9)) for q in range(max(1, int(len(a) / SR * 25)))]; mx = np.percentile(e, 92)
        lines.append(dict(i=len(lines), sec=sec, who={"NARRATOR": "N"}.get(who, who.lower()), text=s, start=round(st, 3), end=round(en, 3),
            words=[[x, round(st + c[q] * (en - st), 3), round(st + c[q + 1] * (en - st), 3)] for q, x in enumerate(ws)], env=[round(min(1, x / mx), 2) for x in e]))
        out.append(a); t = en; g = .17 + (.14 if s.endswith("...") else 0) if j < len(parts) - 1 else .28
        out.append(np.zeros(int(g * SR), np.float32)); t += int(g * SR) / SR
a = np.concatenate(out); a = np.tanh(a * 1.4) / 1.4; a = a / np.abs(a).max() * .89
sf.write(HERE + "/vo.wav", a, SR, subtype="PCM_16")
json.dump(dict(dur=round(len(a) / SR, 3), lines=lines), open(HERE + "/vo.json", "w"), indent=0)
print("duration", round(len(a) / SR, 1), "sentences", len(lines))
