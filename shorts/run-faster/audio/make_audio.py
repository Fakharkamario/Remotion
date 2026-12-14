"""Soundtrack for "What if you could run faster than a car?".

Everything is synthesised here (no samples): an original upbeat cartoon score with
a slow-motion section and a night-time music box, plus ~60 SFX placed on the
narration's word times. Writes public/runfast/mix.wav (48 kHz stereo) and stems.

    python3 shorts/run-faster/audio/make_audio.py
"""
import json
import os
import re

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
SR = 48000
FPS = 30
rng = np.random.default_rng(11)

T = json.load(open(os.path.join(ROOT, "src", "videos", "runfast", "timing.json")))
LINES = {l["id"]: l for l in T["lines"]}
ORDER = [l["id"] for l in T["lines"]]
TOTAL = (round(T["duration"] * FPS) + 90) / FPS  # = video length (core.ts)
N = int(TOTAL * SR)


def key(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def S(line, i):
    return LINES[line]["sentences"][i]["start"]


def E(line, i):
    return LINES[line]["sentences"][i]["end"]


def W(line, word, n=0):
    k = 0
    for s in LINES[line]["sentences"]:
        for x in s["words"]:
            if key(x["w"]) == key(word):
                if k == n:
                    return x["start"]
                k += 1
    raise KeyError(word)


def shot_start(line):
    i = ORDER.index(line)
    return 0.0 if i == 0 else (round(LINES[line]["start"] * FPS) - 4) / FPS


# ------------------------------------------------------------------ dsp
def t_ax(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=0.1):
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype="low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype="high", fs=SR, output="sos"), x)


def noise(d):
    return rng.standard_normal(int(d * SR))


def sweep(f0, f1, d, shape="sine"):
    t = t_ax(d)
    f = f0 * (f1 / f0) ** (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    if shape == "square":
        return np.sign(np.sin(ph)) * 0.6
    if shape == "saw":
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    return np.sin(ph)


def tone(f, d, shape="sine"):
    return sweep(f, f, d, shape)


# ------------------------------------------------------------------ sfx
def whoosh(d=0.6, up=True, amt=1.0):
    n = noise(d)
    out = np.zeros_like(n)
    steps = 24
    seg = len(n) // steps
    for i in range(steps):
        fc = 300 * (12 ** ((i / steps) if up else (1 - i / steps)))
        part = bp(n[i * seg:(i + 1) * seg + 200], fc * 0.6, min(fc * 1.6, 20000))
        out[i * seg:i * seg + len(part)] += part[: len(out) - i * seg]
    e = np.sin(np.linspace(0, np.pi, len(out))) ** 1.5
    return out * e * 0.5 * amt


def boom(d=0.9):
    t = t_ax(d)
    s = np.sin(2 * np.pi * np.cumsum(60 * np.exp(-t * 4) + 38) / SR) * np.exp(-t * 4)
    s += lp(noise(d), 400) * np.exp(-t * 7) * 0.5
    return s * 0.9


def pop(f=700, d=0.12):
    return sweep(f, f * 2.2, d) * env(int(d * SR), 0.002, 0.08) * 0.5


def thud(d=0.25):
    t = t_ax(d)
    return (np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 18) + 50) / SR) * np.exp(-t * 14) + lp(noise(d), 900) * np.exp(-t * 30) * 0.6) * 0.8


def ring(d):
    t = t_ax(d)
    a = np.sign(np.sin(2 * np.pi * 1250 * t)) * 0.25 + np.sign(np.sin(2 * np.pi * 1580 * t)) * 0.2
    trem = (np.sin(2 * np.pi * 18 * t) > 0).astype(float)
    return bp(a * trem, 900, 4000) * env(len(t), 0.005, 0.05) * 0.5


def screech(d):
    t = t_ax(d)
    s = np.sin(2 * np.pi * np.cumsum(2300 + 180 * np.sin(2 * np.pi * 9 * t)) / SR) * 0.3
    s += bp(noise(d), 1500, 5000) * 0.4
    return s * env(len(t), 0.02, 0.2) * 0.45


def crash(d=0.8):
    t = t_ax(d)
    s = bp(noise(d), 300, 6000) * np.exp(-t * 6)
    crack = (rng.random(len(t)) > 0.996) * rng.standard_normal(len(t)) * 3
    return (s + lp(crack, 3000) * np.exp(-t * 4)) * 0.6 + thud(d) * 0.6


def splat(d=0.4):
    t = t_ax(d)
    return (lp(noise(d), 1200) * np.exp(-t * 10) + sweep(300, 90, d) * np.exp(-t * 9) * 0.6) * 0.7


def whistle(d=0.8):
    t = t_ax(d)
    f = 2900 + 260 * np.sign(np.sin(2 * np.pi * 28 * t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + bp(noise(d), 2500, 3500) * 0.15
    return s * env(len(t), 0.01, 0.06) * 0.35


def ding(f=1320, d=1.0):
    t = t_ax(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 4) * 0.35


def sparkle(d=0.8):
    out = np.zeros(int(d * SR))
    for i, f in enumerate([1568, 2093, 2637, 3136, 4186]):
        s = ding(f, d - i * 0.06) * 0.6
        st = int(i * 0.06 * SR)
        out[st:st + len(s)] += s
    return out * 0.7


def boing(d=0.5):
    t = t_ax(d)
    f = 180 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4) + t * 200
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.5


def engine(d, f0=60, f1=60, amt=1.0):
    s = lp(sweep(f0, f1, d, "saw"), 900) + lp(sweep(f0 * 1.5, f1 * 1.5, d, "square"), 600) * 0.3
    return s * env(len(s), 0.05, 0.25) * 0.35 * amt


def honk(d=0.5):
    t = t_ax(d)
    s = np.sign(np.sin(2 * np.pi * 330 * t)) + np.sign(np.sin(2 * np.pi * 415 * t))
    return lp(s, 2500) * env(len(t), 0.01, 0.05) * 0.18


def shutter():
    d = 0.09
    return bp(noise(d), 2000, 9000) * env(int(d * SR), 0.001, 0.05) * 0.6


def rumble(d=1.2):
    t = t_ax(d)
    return lp(noise(d), 160) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * env(len(t), 0.1, 0.3) * 1.5


def chomp():
    d = 0.16
    t = t_ax(d)
    return (lp(noise(d), 2500) * np.exp(-t * 30) + np.sin(2 * np.pi * 180 * t) * np.exp(-t * 25)) * 0.6


def tick():
    d = 0.05
    return bp(noise(d), 3000, 8000) * env(int(d * SR), 0.001, 0.03) * 0.5


def siren(d=1.2):
    t = t_ax(d)
    f = 900 + 400 * np.sin(2 * np.pi * 1.6 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.05, 0.2) * 0.22


def cheer(d=2.5):
    t = t_ax(d)
    s = bp(noise(d), 500, 3500) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.3 * t) * np.sin(2 * np.pi * 1.1 * t))
    return s * env(len(t), 0.2, 0.9) * 0.55


def slurp(d=0.4):
    t = t_ax(d)
    s = np.zeros_like(t)
    for i in range(3):
        st = int(i * 0.12 * SR)
        n = int(0.1 * SR)
        if st + n <= len(s):
            s[st:st + n] += bp(noise(0.1), 800, 3000) * sweep(1, 1, 0.1) * env(n, 0.005, 0.05)
    return s * 0.7


def heartbeat(d):
    out = np.zeros(int(d * SR))
    k = 0.0
    while k < d - 0.3:
        b = thud(0.2) * 0.6
        for off in (0.0, 0.22):
            st = int((k + off) * SR)
            out[st:st + len(b)] += b[: len(out) - st]
        k += 1.1
    return lp(out, 300) * 1.4


def crickets(d):
    t = t_ax(d)
    s = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 30 * t) > 0.6) * (np.sin(2 * np.pi * 0.7 * t) > 0)
    return s * 0.04


def sting(d=1.0, minor=False):
    t = t_ax(d)
    fs = [220, 261.6 if minor else 277.2, 329.6, 440]
    s = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.25 for f in fs)
    return lp(s, 3000) * np.exp(-t * 2.5) * 0.35


def sizzle(d=1.5):
    t = t_ax(d)
    return hp(noise(d), 4000) * (rng.random(len(t)) > 0.7) * env(len(t), 0.1, 0.4) * 0.35


def buzz(d=1.2):
    t = t_ax(d)
    f = 220 + 30 * np.sin(2 * np.pi * 5 * t)
    return lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 1800) * env(len(t), 0.05, 0.2) * 0.08


def wind(d, amt=1.0):
    t = t_ax(d)
    s = bp(noise(d), 200, 1800) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.8 * t))
    return s * env(len(t), 0.2, 0.4) * 0.35 * amt


def scribble(d=0.8):
    t = t_ax(d)
    return bp(noise(d), 1500, 6000) * (np.sin(2 * np.pi * 7 * t) > -0.2) * env(len(t), 0.02, 0.1) * 0.25


def drumroll(d):
    out = np.zeros(int(d * SR))
    k = 0.0
    while k < d:
        sn = bp(noise(0.05), 800, 6000) * env(int(0.05 * SR), 0.001, 0.04) * (0.25 + 0.3 * k / d)
        st = int(k * SR)
        out[st:st + len(sn)] += sn[: len(out) - st]
        k += 0.045
    return out


def slowdown(d=1.2):
    return lp(sweep(400, 60, d, "saw"), 1200) * env(int(d * SR), 0.02, 0.3) * 0.4


def speedup(d=0.8):
    return lp(sweep(60, 500, d, "saw"), 2000) * env(int(d * SR), 0.02, 0.2) * 0.35


def steps(d, rate=4.0):
    out = np.zeros(int(d * SR))
    k = 0.0
    while k < d - 0.1:
        s = thud(0.1) * 0.25
        st = int(k * SR)
        out[st:st + len(s)] += s[: len(out) - st]
        k += 1 / rate
    return out


# ------------------------------------------------------------------ placement
sfx = np.zeros(N)


def put(x, at, gain=1.0):
    st = int(max(0, at) * SR)
    if st >= N:
        return
    x = x[: N - st]
    sfx[st:st + len(x)] += x * gain


cues = []


def cue(name, x, at, gain=1.0):
    put(x, at, gain)
    cues.append((round(at, 2), name))


f30 = 1 / 30
# hook
cue("sparkle wake", sparkle(0.6), W("hook", "woke") + 0.1, 0.6)
cue("whoosh cut", whoosh(0.7), S("hook", 1) - 0.25, 1.2)
cue("boom title", boom(), S("hook", 1), 0.8)
cue("pop", pop(600), W("hook", "run"), 0.8)
cue("pop", pop(800), W("hook", "car"), 0.8)
cue("wind", wind(2.0), S("hook", 1), 0.6)
# alarm
cue("pop monday", pop(500), W("alarm", "Monday") - 0.1, 0.7)
cue("ring", ring(E("alarm", 1) - S("alarm", 1) + 0.6), S("alarm", 1) - 0.1)
cue("slam", thud(), S("alarm", 2) + 5 * f30, 1.2)
cue("ring2", ring(S("alarm", 3) - S("alarm", 2) - 0.6), S("alarm", 2) + 0.6, 0.9)
cue("slam2", thud(), S("alarm", 3) + 11 * f30, 1.2)
cue("sting late", sting(1.2), S("alarm", 4) + 0.1, 1.0)
# late
cue("door", thud(0.3), shot_start("late"), 0.8)
cue("steps", steps(1.0, 6), shot_start("late") + 0.1, 0.8)
cue("bus leaves", engine(2.5, 50, 110), S("late", 1) - 0.3, 0.9)
cue("pop nooo", pop(400), W("late", "without"), 0.7)
# run
cue("steps", steps(W("run", "different.") - S("run", 1), 4), S("run", 1) + 0.1, 0.8)
cue("whoosh", whoosh(0.9), W("run", "different.") - 0.4, 1.2)
cue("boom", boom(), W("run", "different."), 1.0)
cue("sparkle", sparkle(), W("run", "different.") + 0.1, 0.6)
# bike
cue("bell", ding(2400, 0.4) + np.pad(ding(2400, 0.4), (int(0.15 * SR), 0))[: int(0.4 * SR)], shot_start("bike") + 0.4, 0.5)
cue("whoosh pass", whoosh(0.5), shot_start("bike") + 1.4, 0.9)
cue("pop fine", pop(500), W("bike", "Fine."), 0.6)
# bus
cue("bus engine", engine(1.5, 55, 55), shot_start("bus"), 0.6)
cue("whoosh pass", whoosh(0.5), shot_start("bus") + 0.8, 1.0)
cue("tick eyes", tick(), W("bus", "mirrors.") , 0.8)
cue("boing twice", boing(), S("bus", 2), 0.9)
# car
cue("engine idle", engine(2.6, 45, 50), S("car", 0), 0.7)
cue("rev", engine(2.2, 50, 160), W("car", "gas.") - 0.2, 1.1)
cue("whoosh 60", whoosh(0.5), S("car", 2) - 0.2, 0.8)
cue("pop 60", pop(600), S("car", 2), 0.6)
cue("pop 80", pop(750), S("car", 3), 0.6)
cue("pop 100", pop(900), S("car", 4), 0.7)
cue("wind", wind(E("car", 6) - S("car", 2) + 0.5, 1.2), S("car", 2))
cue("sparkle wave", sparkle(), S("car", 6), 0.6)
# facts
cue("pop", pop(500), W("facts", "Bolt,"), 0.6)
cue("sweep", whoosh(0.8, amt=0.6), W("facts", "Bolt,"), 0.7)
cue("pop", pop(650), S("facts", 1), 0.6)
cue("sweep", whoosh(0.8, amt=0.6), S("facts", 1), 0.7)
cue("whoosh you", whoosh(0.5), S("facts", 2), 1.0)
cue("pop hoodie", pop(800), W("facts", "hoodie,"), 0.6)
cue("pop backpack", pop(900), W("facts", "backpack"), 0.6)
# brake
cue("whoosh in", whoosh(0.5), shot_start("brake"), 1.0)
cue("screech", screech(W("brake", "gate,") - W("brake", "stopping") + 0.6), W("brake", "stopping") - 0.2, 1.0)
cue("crash hedge", crash(), W("brake", "hedge,"), 1.0)
cue("splat bed", splat(), W("brake", "flower"), 1.2)
cue("boom bed", boom(0.5), W("brake", "flower"), 0.6)
# arrive
cue("ding early", ding(1568, 0.8), W("arrive", "three"), 0.8)
cue("sting problem", sting(0.8, True), S("arrive", 1), 0.6)
cue("sizzle", sizzle(1.8), S("arrive", 2) - 0.05, 1.0)
# wind
cue("boing toes", boing(), S("wind", 0) + 0.2, 0.7)
cue("buzz bugs", buzz(1.4), S("wind", 1), 1.0)
cue("wind roar", wind(E("wind", 2) - S("wind", 2) + 0.6, 1.6), S("wind", 2) - 0.1)
# lunch
cue("rumble", rumble(1.4), shot_start("lunch") + 0.1, 1.0)
cue("ding fact", ding(1320, 0.8), S("lunch", 1), 0.7)
cue("pop calories", pop(700), W("lunch", "three"), 0.6)
for i in range(6):
    cue("chomp", chomp(), S("lunch", 3) + i * 9 * f30 + 0.02, 0.9)
cue("boing concerned", boing(), S("lunch", 4) + 0.3, 0.7)
# pe
cue("pop pe", pop(500), S("pe", 0) + 0.05, 0.7)
cue("whistle", whistle(0.3), S("pe", 1) + 0.2, 0.5)
cue("sparkle max", sparkle(), S("pe", 2) + 0.2, 0.6)
# ready / go
cue("drumroll", drumroll(S("go", 0) - S("ready", 0)), S("ready", 0), 0.9)
cue("whistle go", whistle(0.7), shot_start("go") + 0.05, 0.9)
cue("tiptoe", steps(W("go", "cross") - S("go", 0) - 0.2, 2), S("go", 0) + 0.3, 0.6)
cue("whoosh zip", whoosh(0.5), W("go", "cross") - 0.25, 1.3)
cue("boom zip", boom(0.6), W("go", "cross") - 2 * f30, 0.9)
# coach
cue("ticks", np.concatenate([np.pad(tick(), (0, int(0.45 * SR))) for _ in range(5)]), S("coach", 0), 0.7)
cue("rattle", bp(noise(0.7), 1500, 6000) * (np.sin(2 * np.pi * 14 * t_ax(0.7)) > 0) * 0.3, S("coach", 1) + 0.1, 0.8)
cue("slide look", sweep(300, 700, 0.5) * env(int(0.5 * SR), 0.02, 0.2) * 0.3, S("coach", 2) + 0.15, 0.8)
# viral
for i in range(8):
    cue("ping", pop(900 + i * 80, 0.1), shot_start("viral") + 0.2 + i * 0.3, 0.45)
cue("sparkle viral", sparkle(), W("viral", "views.") - 0.1, 0.6)
# fame
for k in (8, 20, 31, 45, 52):
    cue("shutter", shutter(), shot_start("fame") + k / 30, 0.9)
cue("scribble", scribble(1.0), S("fame", 1) + 0.6, 0.8)
cue("ding email", ding(1760, 0.9), S("fame", 2) + 0.1, 0.8)
cue("womp", sweep(220, 110, 0.7, "saw") * env(int(0.7 * SR), 0.02, 0.3) * 0.2, W("fame", "homework") , 0.9)
# police
cue("siren", siren(1.4), shot_start("police"), 0.9)
cue("pop ticket", pop(500), W("police", "ticket."), 0.7)
cue("boing foot", boing(), S("police", 1), 0.7)
for i in range(3):
    cue("pop ?", pop(600 + i * 120), S("police", 2) + (6 + i * 8) / 30, 0.5)
# dog
cue("steps walk", steps(S("dog", 0) + 1.2 - shot_start("dog"), 2), shot_start("dog"), 0.5)
cue("sting scream", sting(1.0, True), W("dog", "scream.") - 0.05, 0.9)
cue("scream", bp(sweep(900, 1300, 0.7, "saw"), 700, 3000) * env(int(0.7 * SR), 0.02, 0.2) * 0.15, W("dog", "scream.") + 0.1, 0.8)
cue("patter", steps(2.5, 8), S("dog", 1) + 0.3, 0.4)
cue("horn", honk(0.6), S("dog", 2) + 0.4, 0.9)
cue("truck", engine(3.0, 40, 45), S("dog", 2), 0.6)
# save
cue("slowdown", slowdown(1.4), shot_start("save"), 1.0)
cue("heartbeat", heartbeat(W("save", "changes.") - S("save", 0)), S("save", 0) + 0.3, 1.0)
cue("speedup", speedup(), W("save", "changes.") - 0.3, 1.0)
cue("sparkle scoop", sparkle(), W("save", "scoop"), 0.5)
# cheer
cue("cheer", cheer(3.0), shot_start("cheer"), 1.0)
cue("slurp", slurp(), S("cheer", 1) + 0.3, 1.0)
cue("sparkle hero", sparkle(1.2), S("cheer", 2) + 0.2, 0.6)
# night
cue("crickets", crickets(E("night", 2) - S("night", 0) + 1.0), S("night", 0), 1.0)
cue("pop bubble", pop(500), S("night", 1) - 0.1, 0.5)
cue("train", engine(2.0, 70, 75) * 0.5, S("night", 1) + 0.2, 0.6)
cue("pop bubble2", pop(650), S("night", 2) - 0.1, 0.5)
# twist
cue("zoom", whoosh(0.5), W("twist", "zooms") - 0.15, 1.2)
cue("pop sister", pop(700), S("twist", 1) + 0.1, 0.6)
cue("kaboom", boom(1.2), S("twist", 2) - 0.05, 1.2)
cue("whoosh kaboom", whoosh(0.6), S("twist", 2) - 0.1, 1.0)
cue("sparkle family", sparkle(), S("twist", 3) + 0.4, 0.6)
# outro
cue("whoosh outro", whoosh(0.7), shot_start("outro") - 0.1, 1.0)
cue("pop q1", pop(600), S("outro", 1), 0.7)
cue("pop q2", pop(800), S("outro", 1) + 8 / 30, 0.7)
cue("wind outro", wind(3.5, 0.7), shot_start("outro"))

# ------------------------------------------------------------------ music
BPM = 124
beat = 60 / BPM


def note_hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def pluck(f, d, bright=1.0):
    t = t_ax(d)
    s = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * f * 2 * t) * 0.2
    s = lp(s, 1500 + 2500 * bright)
    return s * np.exp(-t * 7)


def bass(f, d):
    t = t_ax(d)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)
    return s * env(len(t), 0.005, 0.08) * np.exp(-t * 2)


def kick_d():
    t = t_ax(0.3)
    return np.sin(2 * np.pi * np.cumsum(150 * np.exp(-t * 25) + 45) / SR) * np.exp(-t * 9)


def snare_d():
    t = t_ax(0.2)
    return (bp(noise(0.2), 1200, 7000) * 0.7 + np.sin(2 * np.pi * 190 * t) * 0.4) * np.exp(-t * 18)


def hat_d():
    return hp(noise(0.05), 7000) * np.exp(-t_ax(0.05) * 60) * 0.5


def musicbox(f, d):
    t = t_ax(d)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 4 * t)) * np.exp(-t * 3)


def pad(freqs, d):
    t = t_ax(d)
    s = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 0.3 * t) * 0.5) for f in freqs) / len(freqs)
    return s * env(len(t), 0.6, 0.8)


# C - G - Am - F, upbeat
PROG = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
MEL = [76, 74, 72, 74, 76, 76, 76, None, 74, 74, 74, None, 76, 79, 79, None,
       76, 74, 72, 74, 76, 76, 76, 72, 74, 74, 76, 74, 72, None, None, None]


def section_main(t0, t1, out, drums=True, energy=1.0):
    bar = 4 * beat
    k = 0
    t = t0
    while t < t1 - 0.01:
        root, chord = PROG[k % 4]
        for b in range(8):  # eighth notes
            at = t + b * beat / 2
            if at >= t1:
                break
            st = int(at * SR)
            if b % 2 == 0:
                x = bass(note_hz(root - 12 + (7 if b == 4 else 0)), beat / 2 * 0.95) * 0.5
                out[st:st + len(x)] += x[: len(out) - st]
            c = chord[b % 3] if b % 2 else chord[(b // 2) % 3] + 12
            x = pluck(note_hz(c), beat / 2) * 0.18 * energy
            out[st:st + len(x)] += x[: len(out) - st]
            m = MEL[(k % 4) * 8 + b]
            if m is not None and energy > 0.6:
                x = pluck(note_hz(m), beat * 0.45, 0.4) * 0.16
                out[st:st + len(x)] += x[: len(out) - st]
            if drums:
                if b in (0, 4) or (b == 6 and k % 2):
                    x = kick_d() * 0.55
                    out[st:st + len(x)] += x[: len(out) - st]
                if b in (2, 6):
                    x = snare_d() * 0.3
                    out[st:st + len(x)] += x[: len(out) - st]
                x = hat_d() * (0.25 if b % 2 else 0.15)
                out[st:st + len(x)] += x[: len(out) - st]
        k += 1
        t += bar


def section_slow(t0, t1, out):
    d = t1 - t0
    st = int(t0 * SR)
    x = pad([note_hz(n) for n in (57, 60, 64, 69)], d) * 0.35
    x = lp(x, 900)
    out[st:st + len(x)] += x[: len(out) - st]


def section_box(t0, t1, out):
    seq = [72, 76, 79, 84, 79, 76, 74, 77, 81, 86, 81, 77, 72, 76, 79, 84, 83, 79, 76, 74]
    t = t0
    i = 0
    while t < t1:
        st = int(t * SR)
        x = musicbox(note_hz(seq[i % len(seq)]), 1.2) * 0.18
        out[st:st + len(x)] += x[: len(out) - st]
        if i % 4 == 0:
            x = pad([note_hz(seq[i % len(seq)] - 24), note_hz(seq[i % len(seq)] - 17)], beat * 4) * 0.12
            out[st:st + len(x)] += x[: len(out) - st]
        t += beat * 1.5
        i += 1


music = np.zeros(N)
s_save = shot_start("save")
s_cheer = shot_start("cheer")
s_night = shot_start("night")
s_outro = shot_start("outro")
s_dog = W("dog", "scream.")
section_main(0.0, S("hook", 1) - 0.05, music, drums=False, energy=0.5)
section_main(S("hook", 1), s_dog - 0.1, music)
section_slow(s_dog - 0.1, s_save, music)  # tension under the scream
section_slow(s_save, W("save", "changes.") - 0.1, music)
section_main(W("save", "changes.") - 0.1, s_night, music)
section_box(s_night, s_outro, music)
section_main(s_outro, TOTAL - 0.5, music)
# fade out
fo = int(2.0 * SR)
music[-fo:] *= np.linspace(1, 0, fo) ** 2

# ------------------------------------------------------------------ mix
voice, vsr = sf.read(os.path.join(ROOT, "public", "runfast", "voice.wav"), dtype="float32")
assert vsr == SR
if voice.ndim > 1:
    voice = voice.mean(axis=1)
v = np.zeros(N)
v[: min(N, len(voice))] = voice[:N]

# duck music under the voice
venv = lp(np.abs(v), 6)
venv = venv / (venv.max() + 1e-9)
duck = 1 - 0.55 * np.clip(venv * 6, 0, 1)
music_d = music * duck


def norm_rms(x, target):
    r = np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) if np.any(np.abs(x) > 1e-4) else 1
    return x * (target / (r + 1e-9))


music_d = norm_rms(music_d, 0.04)
sfx_n = norm_rms(sfx, 0.058)
mix = v * 1.0 + music_d + sfx_n
peak = np.abs(mix).max()
if peak > 0.97:
    mix *= 0.97 / peak

out_dir = os.path.join(ROOT, "public", "runfast")
stereo = np.stack([mix, mix], axis=1).astype(np.float32)
sf.write(os.path.join(out_dir, "mix_raw.wav"), stereo, SR, subtype="PCM_16")
os.makedirs(os.path.join(HERE, "stems"), exist_ok=True)
sf.write(os.path.join(HERE, "stems", "music.wav"), music_d.astype(np.float32), SR, subtype="PCM_16")
sf.write(os.path.join(HERE, "stems", "sfx.wav"), sfx_n.astype(np.float32), SR, subtype="PCM_16")
with open(os.path.join(HERE, "cues.md"), "w") as fcue:
    fcue.write("# SFX cues (seconds)\n\n")
    for at, name in sorted(cues):
        fcue.write(f"- {at:7.2f}  {name}\n")
print("cues", len(cues), "length", round(TOTAL, 2))
