"""Long-film narration. python voice/make_film_voice.py films/<dir>  (reads script.txt, writes voice.wav + timing.json)
Each @shot is synthesised as whole lines (natural flow), then word times are aligned back to the script with whisper.
timing.json: {total, shots:[{name, chapter, f0, n, words:[[word, frame-in-shot]], sents:[frame-in-shot...]}]}  24 fps"""
import json, os, sys, re, difflib
import numpy as np, soundfile as sf, librosa
from concurrent.futures import ProcessPoolExecutor
D = sys.argv[1]; VOICE = os.environ.get("VOICE", "am_michael"); SPEED = float(os.environ.get("SPEED", "1.08")); SR = 24000
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
def work(jobs):
    from kokoro_onnx import Kokoro; from faster_whisper import WhisperModel
    import onnxruntime as rt; so = rt.SessionOptions(); so.intra_op_num_threads = 1; k0 = os.environ["KOKORO_DIR"]
    k = Kokoro.from_session(rt.InferenceSession(f"{k0}/kokoro.onnx", so), f"{k0}/voices.bin"); m = WhisperModel("base.en", compute_type="int8", cpu_threads=1); out = []
    for i, text in jobs:
        x, _ = k.create(text, voice=VOICE, speed=SPEED, lang="en-us"); nz = np.where(np.abs(x) > .008)[0]; x = x[max(0, nz[0] - 240):nz[-1] + 1200].astype(np.float32)
        hyp = [(norm(w.word), w.start) for s in m.transcribe(librosa.resample(x, orig_sr=SR, target_sr=16000), word_timestamps=True, initial_prompt=text[:200])[0] for w in s.words]
        ref = text.split(); R = [norm(w) for w in ref]; t = [None] * len(ref)
        for a, b, n in difflib.SequenceMatcher(None, R, [h[0] for h in hyp], autojunk=False).get_matching_blocks():
            for j in range(n): t[a + j] = hyp[b + j][1]
        t[0] = 0.0; known = [j for j, v in enumerate(t) if v is not None]; miss = len(ref) - len(known); known.append(len(ref)); ends = [*t, len(x) / SR]
        for a, b in zip(known, known[1:]):
            for j in range(a + 1, b): t[j] = ends[a] + (ends[b] - ends[a]) * (j - a) / (b - a)
        out.append((i, x, t, miss, " ".join(h[0] for h in hyp)))
    return out
if __name__ == "__main__":
    shots, ch = [], ""
    for l in open(f"{D}/script.txt"):
        l = l.strip()
        if not l or l[0] == "#": continue
        if l.startswith("@@"): ch = l.split()[-1]
        elif l[0] == "@": shots.append(dict(name=l[1:], chapter=ch, text="", gap=.2))
        else: a, _, g = l.partition("|"); shots[-1]["text"] = a.strip(); shots[-1]["gap"] = float(g or .2)
    jobs = [(i, s["text"]) for i, s in enumerate(shots)]
    with ProcessPoolExecutor(4) as ex: res = sorted((r for rs in ex.map(work, [jobs[i::4] for i in range(4)]) for r in rs), key=lambda r: r[0])
    t = .1; audio = [np.zeros(int(t * SR), np.float32)]; miss = 0
    for (i, x, wt, ms, hyp), s in zip(res, shots):
        s["t"] = t; s["wt"] = wt; audio += [x, np.zeros(int(s["gap"] * SR), np.float32)]; t += len(x) / SR + int(s["gap"] * SR) / SR; miss += ms
        if ms > 1: print("CHECK", s["name"], ms, "|", hyp)
    st = [0] + [round(s["t"] * 24) - 2 for s in shots[1:]] + [round(t * 24)]; out = []
    for i, s in enumerate(shots):
        w = s["text"].split(); fr = [max(0, round((s["t"] + v) * 24) - st[i]) for v in s["wt"]]; sents = [0] + [j + 1 for j, q in enumerate(w[:-1]) if q[-1] in ".?!"]
        out.append(dict(name=s["name"], chapter=s["chapter"], f0=st[i], n=st[i + 1] - st[i], words=[[norm(a), b] for a, b in zip(w, fr)], sents=[fr[j] for j in sents]))
    json.dump(dict(total=st[-1], shots=out), open(f"{D}/timing.json", "w")); sf.write(f"{D}/voice.wav", np.concatenate(audio), SR)
    print(f"total {t:.1f}s = {t/60:.2f} min, {len(shots)} shots, unaligned words {miss}")
