"""python voice/realign.py films/<dir> shot,shot : second alignment pass, no prompt (run BEFORE tighten). Rewrites word frames and sentence starts of those shots."""
import json, sys, re, difflib, soundfile as sf, librosa
from faster_whisper import WhisperModel
D, names = sys.argv[1], sys.argv[2].split(","); T = json.load(open(f"{D}/timing.json")); x, SR = sf.read(f"{D}/voice.wav", dtype="float32"); m = WhisperModel("base.en", compute_type="int8", cpu_threads=4)
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower()); body = {}; cur = None
for l in map(str.strip, open(f"{D}/script.txt")):
    if l.startswith("@") and not l.startswith("@@"): cur = l[1:]
    elif cur and l and l[0] not in "@#": body[cur] = l.partition("|")[0].split()
for s in T["shots"]:
    if s["name"] not in names: continue
    a = x[int(s["f0"] / 24 * SR):int((s["f0"] + s["n"]) / 24 * SR)]; hyp = []
    for g in m.transcribe(librosa.resample(a, orig_sr=SR, target_sr=16000), word_timestamps=True, condition_on_previous_text=False, temperature=0)[0]: hyp += [(norm(w.word), w.start) for w in g.words]
    ref = body[s["name"]]; R = [norm(w) for w in ref]; t = [None] * len(R)
    for i, j, n in difflib.SequenceMatcher(None, R, [h[0] for h in hyp], autojunk=False).get_matching_blocks():
        for q in range(n): t[i + q] = hyp[j + q][1]
    t[0] = .08; kn = [i for i, v in enumerate(t) if v is not None]; miss = len(R) - len(kn); kn.append(len(R)); e = [*t, s["n"] / 24 - .2]
    for i, j in zip(kn, kn[1:]):
        L = [len(R[q]) + 2 for q in range(i, j)]
        for q in range(i + 1, j): t[q] = e[i] + (e[j] - e[i]) * sum(L[:q - i]) / sum(L)
    s["words"] = [[r, max(0, round(v * 24))] for r, v in zip(R, t)]; s["sents"] = [0] + [s["words"][j + 1][1] for j, q in enumerate(ref[:-1]) if q[-1] in ".?!"]
    print(s["name"], miss, "/", len(R), "|", " ".join(h[0] for h in hyp))
json.dump(T, open(f"{D}/timing.json", "w"))
