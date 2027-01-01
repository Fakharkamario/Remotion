"""Pick the best take per phrase (speech-to-text match, pace, pitch movement), trim, level, join -> voice.wav (48 kHz)
and words.json [{p, w, s, e}] with the script's own words on the recogniser's word times."""
import os, re, sys, json, difflib, glob
import numpy as np, soundfile as sf, librosa
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
from make_voice import PHRASES
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
GAP = [.14, .30, .28, .22, .22, .12, .24, .16, .62, .20, .12, .30, .32, .16, .24, .42, 0]
PICK = json.load(open(HERE + "/picks.json")) if os.path.exists(HERE + "/picks.json") else {}
SPEED = float(os.environ.get("SPEED", "1.0"))
norm = lambda s: re.sub(r"[^a-z']", "", s.lower())
M = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=4)
cache_p = HERE + "/takes/asr.json"; cache = json.load(open(cache_p)) if os.path.exists(cache_p) else {}
def asr(path):
    k = os.path.basename(path)
    if k not in cache:
        seg, _ = M.transcribe(librosa.load(path, sr=16000)[0], word_timestamps=True, language="en", beam_size=3)
        cache[k] = [(w.word.strip(), w.start, w.end) for s in seg for w in s.words]; json.dump(cache, open(cache_p, "w"))
    return cache[k]
out, words, t = [], [], 0.05
out.append(np.zeros(int(.05 * SR)))
for i, (text, _, _) in enumerate(PHRASES):
    script = [w for w in re.sub(r"\.\.\.", " ", text).split() if norm(w)]; best = None
    for path in sorted(glob.glob(f"{HERE}/takes/{i:02d}_*.wav")):
        ws = asr(path); a = [norm(w) for w in script]; b = [norm(w[0]) for w in ws]
        sm = difflib.SequenceMatcher(None, a, b, autojunk=False); r = sm.ratio()
        x, sr = librosa.load(path, sr=24000); f0 = librosa.yin(x, fmin=65, fmax=350, sr=sr, frame_length=1024, hop_length=480); rms = librosa.feature.rms(y=x, frame_length=1024, hop_length=480)[0]; n = min(len(f0), len(rms)); v = f0[:n][rms[:n] > .03]
        st = float(np.std(12 * np.log2(v / np.median(v)))) if len(v) > 5 else 0
        dur = (ws[-1][2] - ws[0][1]) if ws else 9; wps = len(a) / dur
        maxgap = max([ws[k + 1][1] - ws[k][2] for k in range(len(ws) - 1)] or [0])
        score = 10 * r - 1.0 * abs(wps - 3.4) + .25 * min(st, 5) - 2 * max(0, maxgap - .5); k = int(path[-5])
        if str(i) in PICK: score = 99 if PICK[str(i)] == k else -99
        print(f"{i:2d}/{k} match {r:.2f} wps {wps:.2f} pitch-sd {st:.1f} gap {maxgap:.2f} med {np.median(v):.0f} | {' '.join(w[0] for w in ws)}")
        if best is None or score > best[0]: best = (score, path, ws, k)
    _, path, ws, k = best
    x, sr = sf.read(path); x = x if x.ndim == 1 else x[:, 0]
    env = np.convolve(np.abs(x), np.ones(240) / 240, "same"); on = np.where(env > .012)[0]
    i0 = max(0, on[0] - int(.02 * sr)); i1 = min(len(x), on[-1] + int(.06 * sr))
    # shorten dead pauses inside a phrase to 0.22 s
    cuts = []; quiet = env < .008; q0 = None
    for j in range(i0, i1):
        if quiet[j] and q0 is None: q0 = j
        if (not quiet[j] or j == i1 - 1) and q0 is not None:
            if j - q0 > .30 * sr: cuts.append((q0 + int(.11 * sr), j - int(.11 * sr)))
            q0 = None
    keep = np.ones(len(x), bool); keep[:i0] = False; keep[i1:] = False
    for a0, b0 in cuts: keep[a0:b0] = False
    tm = np.cumsum(keep) / sr; T = lambda s: float(tm[min(len(tm) - 1, max(0, int(s * sr)))])
    y = x[keep]
    if SPEED != 1: y = librosa.effects.time_stretch(y.astype(np.float32), rate=SPEED)
    y = resample_poly(y, SR, sr); act = y[np.abs(y) > .02]; y = y * (.115 / (np.sqrt(np.mean(act ** 2)) + 1e-9))
    f = int(.008 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    a = [norm(w) for w in script]; b = [norm(w[0]) for w in ws]; tt = [None] * len(a)
    for tag, a0, a1, b0, b1 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == "equal":
            for j in range(a1 - a0): tt[a0 + j] = (ws[b0 + j][1], ws[b0 + j][2])
        elif tag == "replace":
            s0, s1 = ws[b0][1], ws[b1 - 1][2]
            for j in range(a1 - a0): tt[a0 + j] = (s0 + (s1 - s0) * j / (a1 - a0), s0 + (s1 - s0) * (j + 1) / (a1 - a0))
    for j in range(len(tt)):
        if tt[j] is None: s0 = tt[j - 1][1] if j else ws[0][1]; tt[j] = (s0, s0 + .15)
    for w, (s0, s1) in zip(script, tt): words.append({"p": i, "w": w, "s": round(t + T(s0) / SPEED, 3), "e": round(t + T(s1) / SPEED, 3)})
    if i == 8 and k == 0:  # breathe before "BAM!": measured onsets ("and" +2.66 s, silence +3.02 s, "BAM" +3.15 s after the phrase start)
        c = int(3.05 * SR); y = np.concatenate([y[:c], np.zeros(int(.3 * SR)), y[c:]])
        words[-2].update(s=round(t + 2.66, 3), e=round(t + 2.9, 3)); words[-1].update(s=round(t + 3.45, 3), e=round(t + 3.9, 3))
    print(f"   -> take {k}, {len(y) / SR:.2f} s, starts {t:.2f}")
    out += [y, np.zeros(int(GAP[i] * SR))]; t += len(y) / SR + int(GAP[i] * SR) / SR
v = np.concatenate(out); sf.write(HERE + "/voice_raw.wav", v, SR, subtype="PCM_16")
json.dump(words, open(HERE + "/words.json", "w"), indent=0); print("total", len(v) / SR, "s; words/s", len(words) / (len(v) / SR))
