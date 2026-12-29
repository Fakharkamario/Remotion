"""python voice/tighten.py films/<dir> <seconds> : fit the read to an exact length (pitch kept) and scale timing.json. Fixes the few shots whisper aligned badly."""
import json, sys, subprocess, difflib
D, want = sys.argv[1], float(sys.argv[2]); T = json.load(open(f"{D}/timing.json")); k = T["total"] / 24 / want
FIX = {  # word index: frame (second alignment pass)
 "switches": [0,4,9,14,19,23,28,41,50,63,74,92,99,104,106,110,116,121,131,138,142,147,159,167],
 "magic": [0,4,9,12,36,40,45,49,55,61,71,77,98,100,106,110,114,132,133,155,158,168,191,192,194,202,208,215],
 "cooper": [0,7,12,19,24,58,61,70,76,88,100,108,111,118,122,148,155,160,170,178,183,192,195,197,202],
 "plane": [0,8,16,24,27,49,53,56,62,76,84,93,96,103,108,115,138,144,153,160,169,174,178,181,187]}
assert not T.get("scaled"), "already scaled"
for s in T["shots"]:
    fx = FIX.get(s["name"])
    if fx:
        old = [w[1] for w in s["words"]]; assert abs(len(fx) - len(old)) <= 1, (s["name"], len(fx), len(old)); n = min(len(fx), len(old))
        idx = [min(range(len(old)), key=lambda j: abs(old[j] - f) ) for f in s["sents"]]
        for i in range(n): s["words"][i][1] = fx[i]
    end = round((s["f0"] + s["n"]) / k); s["f0"] = round(s["f0"] / k); s["n"] = end - s["f0"]; s["words"] = [[a, round(b / k)] for a, b in s["words"]]
txt = [l.strip() for l in open(f"{D}/script.txt")]; body = {}; cur = None
for l in txt:
    if l.startswith("@") and not l.startswith("@@"): cur = l[1:]
    elif cur and l and l[0] not in "@#": body[cur] = l.partition("|")[0].split()
for s in T["shots"]:
    w = body[s["name"]]; s["sents"] = [0] + [s["words"][j + 1][1] for j, q in enumerate(w[:-1]) if q[-1] in ".?!"]
T["total"] = T["shots"][-1]["f0"] + T["shots"][-1]["n"]; T["scaled"] = round(k, 4); json.dump(T, open(f"{D}/timing.json", "w"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/voice.wav", "-af", f"atempo={k:.5f}", f"{D}/voice2.wav"], check=True); subprocess.run(["mv", f"{D}/voice2.wav", f"{D}/voice.wav"]); print(T["total"] / 24, k)
