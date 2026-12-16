"""Word timings: faster-whisper (word_timestamps) on voice.wav, matched in order to the script words of phrases.json
(difflib); unmatched script words are spread inside their phrase. Writes words.json [{w, s, e, p}] (p = phrase index)."""
import json, os, re, difflib
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__))
ph = json.load(open(os.path.join(HERE, "phrases.json")))
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))
script = [(norm(w), i) for i, p in enumerate(ph) for w in p["text"].replace("-", " ").split() if norm(w)]
m = WhisperModel("small.en", device="cpu", compute_type="int8")
import soundfile as sf, numpy as np
x, sr = sf.read(os.path.join(HERE, "voice.wav"), dtype="float32")
x16 = np.interp(np.arange(int(len(x) * 16000 / sr)) * sr / 16000, np.arange(len(x)), x).astype(np.float32)
segs, _ = m.transcribe(x16, word_timestamps=True, beam_size=5, initial_prompt=" ".join(p["text"] for p in ph[:6]))
hw = [(norm(w.word.replace("-", " ").split()[0] if w.word.strip() else w.word), w.start, w.end) for s in segs for w in s.words]
heard = [h for h in hw if h[0]]
sm = difflib.SequenceMatcher(a=[s[0] for s in script], b=[h[0] for h in heard], autojunk=False)
T = [None] * len(script)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): T[a + k] = (heard[b + k][1], heard[b + k][2])
# fill gaps by spreading inside the phrase window
out = []
for i, (w, p) in enumerate(script):
    if T[i] is None:
        js = [j for j, s in enumerate(script) if s[1] == p]; n = len(js); q = js.index(i)
        P = ph[p]; d = (P["e"] - P["s"]) / n; T[i] = (P["s"] + q * d, P["s"] + (q + 1) * d); tag = "*"
    else: tag = ""
    s, e = T[i]
    # clamp into the phrase
    s = max(s, ph[p]["s"] - 0.05); e = min(max(e, s + 0.05), ph[p]["e"] + 0.05)
    out.append({"w": w, "s": round(s, 3), "e": round(e, 3), "p": p, **({"fill": 1} if tag else {})})
json.dump(out, open(os.path.join(HERE, "words.json"), "w"), indent=0)
print("words", len(out), "filled", sum(1 for o in out if o.get("fill")))
print(" ".join(h[0] for h in heard))
