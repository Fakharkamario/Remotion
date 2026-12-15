"""Soundtrack for "What if you were raised by tigers?".

Everything is synthesised here (no samples): an original score with an Indian-jungle flavour
(drone, bansuri-like flute, tabla-like drums, music box), plus SFX placed
on the narration's word times. Writes public/tiger/mix_raw.wav (48 kHz stereo) and stems;
the final loudness pass is done with ffmpeg (see README).

    python3 shorts/raised-by-tigers/audio/make_audio.py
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
rng = np.random.default_rng(23)

T = json.load(open(os.path.join(ROOT, "src", "videos", "tiger", "timing.json")))
SH = {s["id"]: s for s in T["shots"]}
ORDER = [s["id"] for s in T["shots"]]
TOTAL = (round(T["duration"] * FPS) + 90) / FPS  # = video length (core.ts)
N = int(TOTAL * SR)


def key(w):
    return re.sub(r"[^\w']", "", w.lower())


def sents(shot):
    return [se for l in SH[shot]["lines"] for se in l["sentences"]]


def S(shot, i):
    return sents(shot)[i]["start"]


def E(shot, i):
    return sents(shot)[i]["end"]


def L(shot, lid):
    for l in SH[shot]["lines"]:
        if l["id"] == lid:
            return l["start"], l["end"]
    raise KeyError(lid)


def W(shot, word, n=0):
    k = 0
    for s in sents(shot):
        for x in s["words"]:
            if key(x["w"]) == key(word):
                if k == n:
                    return x["start"]
                k += 1
    raise KeyError(word)


def st(shot):
    i = ORDER.index(shot)
    return 0.0 if i == 0 else (round(SH[shot]["start"] * FPS) - 4) / FPS


def en(shot):
    i = ORDER.index(shot)
    return TOTAL if i == len(ORDER) - 1 else st(ORDER[i + 1])


F = 1 / 30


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



# ------------------------------------------------------------------ music voices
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




# ------------------------------------------------------------------ extra sfx
def babble(d, voices=6, amt=1.0):
    """Crowd murmur: band-passed noise with syllable-rate modulation."""
    out = np.zeros(int(d * SR))
    t = t_ax(d)
    for i in range(voices):
        f = rng.uniform(300, 900)
        m = (np.sin(2 * np.pi * rng.uniform(3, 6) * t + rng.uniform(0, 6)) > 0.1).astype(float)
        m = lp(m, 20)
        out += bp(noise(d), f, f * 2.2) * m * rng.uniform(0.5, 1.0)
    return out * env(len(out), 0.3, 0.5) * 0.25 * amt / np.sqrt(voices)


def silbo(notes, d_each=0.32):
    """A whistled phrase: smooth pitch glides between notes (Hz)."""
    d = d_each * len(notes) + 0.2
    t = t_ax(d)
    f = np.interp(t, np.arange(len(notes)) * d_each, notes)
    f = lp(f, 12)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + bp(noise(d), 2000, 3500) * 0.05
    return s * env(len(t), 0.04, 0.15) * 0.3


def meow(d=0.7, f0=500, f1=900, f2=420):
    t = t_ax(d)
    f = np.interp(t, [0, d * 0.35, d], [f0, f1, f2])
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)
    return bp(s, 300, 4000) * env(len(t), 0.03, 0.2) * 0.3


def giggle(d=0.8):
    out = np.zeros(int(d * SR))
    k = 0.0
    i = 0
    while k < d - 0.1:
        x = sweep(900 + i * 40, 700, 0.09) * env(int(0.09 * SR), 0.005, 0.04) * 0.3
        s0 = int(k * SR)
        out[s0:s0 + len(x)] += x[: len(out) - s0]
        k += 0.12
        i += 1
    return out


def static(d, amt=1.0):
    t = t_ax(d)
    s = bp(noise(d), 800, 6000) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t))
    return s * env(len(t), 0.05, 0.2) * 0.25 * amt


def ticks(n, gap, gain=1.0):
    return np.concatenate([np.pad(tick() * gain, (0, int(gap * SR))) for _ in range(n)])


def plane(d):
    t = t_ax(d)
    s = lp(noise(d), 700) * 0.6 + lp(sweep(110, 120, d, "saw"), 500) * 0.3
    return s * env(len(t), 0.6, 0.8) * 0.5


def shimmer(d=0.9):
    """The 'translation' sound: rising glassy arpeggio."""
    out = np.zeros(int(d * SR))
    for i, f in enumerate([1046, 1318, 1568, 2093, 2637, 3136]):
        x = ding(f, d - i * 0.05) * 0.4
        s0 = int(i * 0.05 * SR)
        out[s0:s0 + len(x)] += x[: len(out) - s0]
    return out + bp(noise(d), 4000, 9000) * env(int(d * SR), 0.1, 0.5) * 0.06


def laugh(d=1.6):
    return babble(d, 8, 1.6) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * t_ax(d)))



# ------------------------------------------------------------------ jungle sfx (new for this episode)
def chuff(d=0.55):
    """Three soft breathy nose-puffs: prrf-prrf-prrf."""
    out = np.zeros(int(d * SR))
    for i, (at, g) in enumerate([(0.0, 1.0), (0.17, 0.8), (0.32, 0.6)]):
        n = int(0.14 * SR)
        x = bp(noise(0.14), 180, 1100) * env(n, 0.01, 0.09)
        x *= 1 + 0.6 * np.sin(2 * np.pi * 34 * t_ax(0.14))  # lip flutter
        s0 = int(at * SR)
        out[s0:s0 + n] += x[: len(out) - s0] * g
    return out * 0.9


def roar(d=2.2):
    t = t_ax(d)
    f0 = 85 + 25 * np.sin(np.pi * np.clip(t / d, 0, 1)) + 4 * np.sin(2 * np.pi * 7 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 14))
    s = s * (1 + 0.4 * np.sin(2 * np.pi * 26 * t))
    s = lp(s, 1400) + bp(noise(d), 300, 2500) * 0.35
    e = np.clip(t / 0.25, 0, 1) * np.clip((d - t) / 0.9, 0, 1)
    return np.tanh(s * 1.6) * e * 0.8


def growl(d=1.5):
    t = t_ax(d)
    ph = 2 * np.pi * np.cumsum(62 + 6 * np.sin(2 * np.pi * 1.3 * t)) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 10)) * (0.6 + 0.4 * np.sin(2 * np.pi * 22 * t))
    return lp(s, 600) * env(len(t), 0.2, 0.4) * 0.7


def birds(d, dens=0.7, seed=3):
    r = np.random.default_rng(seed)
    out = np.zeros(int(d * SR))
    t = 0.3
    while t < d - 0.5:
        f0 = r.uniform(2200, 4200)
        n = r.integers(2, 6)
        for k in range(n):
            cd = r.uniform(0.05, 0.12)
            x = sweep(f0 * r.uniform(0.9, 1.2), f0 * r.uniform(0.7, 1.4), cd) * env(int(cd * SR), 0.005, 0.04)
            s0 = int((t + k * cd * 1.3) * SR)
            if s0 + len(x) < len(out):
                out[s0:s0 + len(x)] += x * r.uniform(0.3, 1.0)
        t += r.exponential(1.6 / dens)
    return out * 0.12


def insects(d):
    t = t_ax(d)
    return bp(noise(d), 4200, 6200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.17 * t)) * (np.sin(2 * np.pi * 48 * t) > 0.2) * 0.05


def jungle(d, seed=3):
    return birds(d, 0.8, seed) + insects(d) + lp(noise(d), 400) * 0.03


def night_amb(d, seed=5):
    out = crickets(d) * 3 + lp(noise(d), 300) * 0.03
    r = np.random.default_rng(seed)
    t = 2.0
    while t < d - 1.2:
        h = tone(420, 0.35) * env(int(0.35 * SR), 0.05, 0.2) * 0.08
        for k in range(2):
            s0 = int((t + k * 0.45) * SR)
            out[s0:s0 + len(h)] += h
        t += r.uniform(5, 9)
    return out


def rain(d):
    x = bp(noise(d), 900, 8000) * 0.25 + lp(noise(d), 500) * 0.15
    r = np.random.default_rng(9)
    for _ in range(int(d * 18)):
        s0 = r.integers(0, len(x) - 2000)
        x[s0:s0 + 1200] += hp(noise(0.025), 3000) * np.exp(-t_ax(0.025) * 200) * r.uniform(0.1, 0.4)
    return x


def thunder(d=3.0):
    t = t_ax(d)
    crack = hp(noise(d), 1500) * np.exp(-t * 18) * 0.6
    body = lp(noise(d), 160) * (np.exp(-t * 1.2) * (1 + 0.5 * np.sin(2 * np.pi * 3 * t))) * 3.0
    return np.tanh(crack + body)


def river(d, amt=1.0):
    t = t_ax(d)
    return bp(noise(d), 250, 1800) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.21 * t)) * 0.12 * amt


def splash(d=0.7):
    t = t_ax(d)
    x = bp(noise(d), 500, 6000) * np.exp(-t * 7) * 0.9
    for k in range(5):
        s0 = int((0.15 + k * 0.08) * SR)
        dp = sweep(900 + k * 200, 1800 + k * 200, 0.04) * env(int(0.04 * SR), 0.002, 0.02) * 0.2
        if s0 + len(dp) <= len(x):
            x[s0:s0 + len(dp)] += dp
    return x


def sneeze():
    a = sweep(500, 900, 0.5) * env(int(0.5 * SR), 0.1, 0.1) * 0.15 + bp(noise(0.5), 800, 3000) * 0.1 * env(int(0.5 * SR), 0.2, 0.1)
    b = bp(noise(0.35), 1500, 7000) * np.exp(-t_ax(0.35) * 9) * 1.2
    return np.concatenate([a, np.zeros(int(0.12 * SR)), b])


def baby_cry(d=1.6):
    t = t_ax(d)
    f0 = 480 + 70 * np.sin(2 * np.pi * 1.7 * t) + 15 * np.sin(2 * np.pi * 6 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 8))
    gate = np.clip(np.sin(2 * np.pi * 1.25 * t) + 0.3, 0, 1)
    return lp(s, 2500) * gate * env(len(t), 0.05, 0.2) * 0.4


def bonk():
    x = sweep(320, 140, 0.18) * np.exp(-t_ax(0.18) * 18) * 0.9
    c = hp(noise(0.02), 2000) * 0.3 * np.exp(-t_ax(0.02) * 300)
    x[: len(c)] += c
    return x


def vacuum(d):
    t = t_ax(d)
    return (bp(noise(d), 300, 3500) * 0.4 + np.sin(2 * np.pi * (620 + 8 * np.sin(2 * np.pi * 0.5 * t)) * t) * 0.05) * env(len(t), 0.4, 0.3)


def rustle(d=0.6):
    return bp(noise(d), 1800, 7000) * np.abs(np.sin(2 * np.pi * 9 * t_ax(d))) * env(int(d * SR), 0.05, 0.2) * 0.4


def hiss(d=0.9):
    return bp(noise(d), 3000, 9000) * env(int(d * SR), 0.05, 0.3) * 0.5


def thump_heart(d):
    return heartbeat(d)


# ------------------------------------------------------------------ placement
sfx = np.zeros(N)
amb = np.zeros(N)
cues = []


def cue(name, x, at, gain=1.0, bus=None):
    bus = sfx if bus is None else bus
    s0 = int(max(0, at) * SR)
    if s0 >= N:
        return
    x = np.asarray(x)[: N - s0]
    bus[s0:s0 + len(x)] += x * gain
    cues.append((round(at, 2), name))


def bed(name, gen, a, b, gain=1.0, fade=1.0):
    d = b - a
    if d <= 0.1:
        return
    x = gen(d)
    nf = int(min(fade, d / 3) * SR)
    x[:nf] *= np.linspace(0, 1, nf)
    x[-nf:] *= np.linspace(1, 0, nf)
    cue(name, x, a, gain, amb)


def tr(shot, lid, delay_frames, gain=0.6):
    a, _ = L(shot, lid)
    cue("shimmer " + lid, shimmer(), a + delay_frames * F - 0.05, gain)


def ch(name, at, gain=0.9):
    cue("chuff " + name, chuff(), at, gain)


# --- ambience beds
bed("jungle hook", jungle, 0, st("hook3"), 0.9)
bed("rain storm", rain, st("storm1"), st("drift") + 0.5, 1.0)
bed("river flood", lambda d: river(d, 1.6), st("storm2"), st("drift"), 1.0)
bed("river dawn", river, st("drift"), st("find1") + 3, 0.9)
bed("jungle dawn", lambda d: jungle(d, 4), st("drift"), st("den1"), 0.8)
bed("den room", lambda d: lp(noise(d), 200) * 0.04, st("den1"), st("alone1"), 1.0)
bed("jungle day 2", lambda d: jungle(d, 6), st("grow1"), st("sleep"), 0.6)
bed("night 1", night_amb, st("night1"), st("swim"), 1.0)
bed("river swim", river, st("swim"), st("hunt1"), 1.0)
bed("jungle hunt", lambda d: jungle(d, 7), st("hunt1"), st("rival1"), 0.6)
bed("night 2", lambda d: night_amb(d, 8), st("rival1"), st("masks"), 0.9)
bed("mangrove", lambda d: river(d, 0.6) + insects(d), st("masks"), st("masks2"), 1.0)
bed("night 3", lambda d: night_amb(d, 11), st("masks2"), st("leave1"), 0.9)
bed("jungle morning", lambda d: jungle(d, 12), st("leave2"), st("cam3"), 0.6)
bed("jungle search", lambda d: jungle(d, 13), st("cam4") + 2, st("home1"), 0.6)
bed("river found", lambda d: river(d, 0.8), st("found1"), st("found2"), 1.0)
bed("village", lambda d: birds(d, 0.5, 15) + babble(d, 3, 0.25), st("home1"), st("learn"), 0.8)
bed("jungle ranger", lambda d: jungle(d, 16), st("end1"), TOTAL, 0.6)

# hook
ch("hook open", st("hook") + 0.2, 0.5)
cue("boom real tiger", boom(0.8), S("hook", 4), 0.5)
cue("growl mom", growl(1.2), S("hook", 4) + 0.6, 0.5)
# hook2
cue("rustle crouch", rustle(0.8), S("hook2", 1), 0.6)
cue("deer steps", steps(2.0, 2.0) * 0.6, S("hook2", 1) + 1.0, 0.5)
cue("heartbeat", heartbeat(en("hook2") - S("hook2", 2)), S("hook2", 2), 0.6)
# hook3
cue("sneeze", sneeze(), S("hook3", 1) - 0.4, 1.0)
cue("deer bolt", steps(1.2, 9), S("hook3", 1) + 0.4, 0.7)
cue("whoosh title", whoosh(0.7), st("title") - 0.25, 0.8)
cue("roar title", roar(1.8), st("title") + 0.1, 0.55)
cue("boom title", boom(), st("title") + 0.4, 0.5)
# storm
for at in (st("storm1") + 0.4, S("storm1", 1) + 1.0, S("storm2", 1) - 0.3):
    cue("thunder", thunder(3.0), at, 0.9)
cue("baby cry", baby_cry(1.6), S("storm2", 3) - 0.2, 0.4)
cue("whoosh basket", whoosh(0.7, False), S("storm2", 1), 0.6)
# drift
cue("croc bubbles", np.concatenate([pop(300 + k * 60, 0.05) for k in range(5)]), S("drift", 3), 0.3)
cue("croc snap", chomp(), S("drift", 3) + 1.4, 0.6)
cue("basket bump", thud(0.3), S("drift", 4) + 0.8, 0.8)
# find1
cue("heavy steps", steps(2.0, 1.4) * 1.2, S("find1", 0) + 0.3, 0.8)
cue("growl huge", growl(1.6), S("find1", 0) + 1.2, 0.6)
cue("sting tigress", sting(1.0, True), S("find1", 1), 0.5)
cue("measure", speedup(0.8), S("find1", 2) + 0.2, 0.35)
cue("pop name", pop(600), S("find1", 4) + 0.3, 0.6)
# find2
cue("sniff", bp(noise(0.6), 400, 2000) * (np.sin(2 * np.pi * 7 * t_ax(0.6)) > 0) * 0.3, S("find2", 0), 0.8)
cue("baby cry find", baby_cry(1.4), S("find2", 3) + 0.2, 0.4)
cue("heart melt", shimmer(1.2), S("find2", 4) + 0.3, 0.6)
# piglets
cue("pop thailand", pop(600), S("piglets", 1), 0.6)
for k in range(4):
    cue("oink", meow(0.25, 260, 320, 200), S("piglets", 1) + 1.2 + k * 0.3, 0.35)
cue("boing costume", boing(), S("piglets", 2) + 0.6, 0.5)
# carry/den
cue("lift whoosh", whoosh(0.5), S("carry", 0) + 0.2, 0.5)
cue("steps carry", steps(3.0, 1.8), S("carry", 0) + 0.8, 0.5)
cue("mew cubs", meow(0.5, 700, 900, 600), S("den1", 2), 0.4)
cue("mew cubs 2", meow(0.4, 800, 1000, 700), S("den1", 2) + 0.5, 0.35)
cue("pop thunder", pop(500), S("den2", 0) + 0.5, 0.6)
cue("pop pebble", pop(800), S("den2", 1) + 0.5, 0.6)
cue("ding weight", ding(1568, 0.8), S("den3", 1), 0.5)
cue("whoosh fast", whoosh(0.6), S("den3", 4) - 0.2, 0.8)
# lick
for k, i in enumerate((4, 5, 6)):
    cue("lick", bp(noise(0.3), 1500, 6000) * env(int(0.3 * SR), 0.02, 0.15) * 0.6, S("lick", i) - 0.15, 0.6 + k * 0.2)
    cue("bonk ouch", bonk(), S("lick", i), 0.4 + k * 0.2)
# alone
cue("steps leave", steps(1.8, 1.6), S("alone1", 0) + 0.6, 0.5)
cue("shh", bp(noise(1.0), 2500, 8000) * env(int(1.0 * SR), 0.1, 0.4) * 0.5, S("alone1", 1) + 0.6, 0.6)
cue("baby wail", baby_cry(2.2), S("alone2", 3), 0.55)
cue("rustle pile", rustle(0.8), S("alone3", 0) + 0.3, 0.7)
cue("purr pile", lp(noise(3.0), 120) * (np.sin(2 * np.pi * 25 * t_ax(3.0)) > 0) * 0.4, S("alone3", 1), 0.6)
# grow
cue("bonk tumble", bonk(), S("grow1", 0) + 1.4, 0.5)
cue("pounce", whoosh(0.4), S("grow1", 1) + 0.8, 0.5)
cue("crawl steps", steps(2.0, 5) * 0.5, S("grow1", 3), 0.5)
cue("sparkle stand", sparkle(1.0), S("grow2", 1), 0.6)
cue("ding two legs", ding(1760, 0.9), S("grow2", 2), 0.5)
cue("thud thunder", thud(0.35), S("grow3", 1), 0.9)
cue("boing thunder", boing(), S("grow3", 1) + 0.1, 0.4)
# chuff
cue("record scratch", sweep(900, 200, 0.35, "saw") * env(int(0.35 * SR), 0.005, 0.1) * 0.25, S("chuff1", 1), 0.8)
ch("first word", S("chuff1", 2) + 0.4, 1.0)
ch("explain", S("chuff2", 2) + 0.6, 0.8)
ch("hello", S("chuff2", 3) + 0.6, 0.8)
# sleep
cue("yawn", sweep(500, 260, 1.2) * env(int(1.2 * SR), 0.2, 0.5) * 0.15, S("sleep", 0) + 0.4, 0.7)
cue("ding 18", ding(1568, 0.8), S("sleep", 1) + 0.6, 0.5)
# night
cue("sting night", sting(1.0, True), S("night1", 1), 0.5)
cue("shimmer eyes", shimmer(1.0), S("night1", 2) + 0.4, 0.5)
cue("lights out", thud(0.4), S("night2", 1), 0.8)
for i in (2, 3, 4):
    cue("bonk tree", bonk(), S("night2", i) - 0.1, 0.8)
cue("growl thunder", growl(0.8), S("night2", 4) + 0.4, 0.5)
# swim
cue("splash in", splash(), S("swim", 0) + 0.5, 0.8)
cue("hiss cat", hiss(0.6), S("swim", 1) + 0.2, 0.5)
cue("splash tiger", splash(), S("swim", 2), 0.7)
for k in range(5):
    cue("paddle", splash(0.3), S("swim", 4) + k * 0.35, 0.3)
cue("ding champion", ding(1760, 1.0), S("swim", 5) + 0.3, 0.6)
# hunt
cue("whoosh lesson", whoosh(0.4), S("hunt1", 1) - 0.2, 0.6)
cue("rustle low", rustle(1.0), S("hunt1", 2), 0.5)
cue("wind downwind", wind(1.5, 0.6), S("hunt1", 3), 0.6)
cue("heartbeat close", heartbeat(1.6), S("hunt1", 4), 0.5)
cue("explode", whoosh(0.5), S("hunt1", 5), 0.9)
cue("explode boom", boom(0.6), S("hunt1", 5), 0.45)
cue("deer vision", shimmer(1.0), S("hunt2", 1), 0.6)
cue("ding green", ding(1568, 0.8), S("hunt2", 4) + 0.2, 0.6)
cue("speed whoosh", whoosh(0.8), S("hunt3", 3), 0.7)
cue("sad trombone", np.concatenate([sweep(392 - k * 25, 380 - k * 25, 0.3, "saw") * env(int(0.3 * SR), 0.02, 0.1) for k in range(3)] + [sweep(311, 280, 0.8, "saw") * env(int(0.8 * SR), 0.02, 0.4)]) * 0.12, S("hunt3", 4) + 0.4, 0.6)
cue("fail steps", steps(1.2, 7), S("hunt4", 2), 0.5)
cue("pop 1 in 10", pop(500), S("hunt4", 3) + 0.4, 0.6)
cue("deadpan crickets", crickets(1.8) * 5, S("hunt4", 5), 0.7)
# throw
cue("rock pickup", thud(0.2), S("throw1", 1) + 0.3, 0.6)
cue("throw whoosh", whoosh(0.45), S("throw1", 2) + 0.3, 0.9)
cue("bonk mango", bonk(), S("throw1", 5) + 0.5, 0.8)
cue("thud mango", thud(0.25), S("throw1", 5) + 1.1, 0.6)
cue("sting stare", sting(0.8), S("throw2", 0), 0.4)
cue("ding unique", ding(2093, 0.9), S("throw2", 2) + 0.6, 0.5)
# sweat
cue("pant", bp(noise(2.0), 500, 2500) * (np.sin(2 * np.pi * 3 * t_ax(2.0)) > 0.3) * 0.25, S("sweat1", 2), 0.7)
cue("steps keep going", steps(3.0, 2.2), S("sweat1", 3), 0.5)
cue("scribble cave", scribble(1.0), st("sweat2") + 0.2, 0.5)
# team
for i in (1, 2, 3):
    cue("chase steps", steps(1.2, 8), S("team", i), 0.5)
cue("ambush roar", roar(1.3), S("team", 4) + 0.8, 0.5)
cue("ding team", ding(1760, 1.0), S("team", 5), 0.6)
# eat
cue("chomp", chomp(), S("eat1", 0) + 0.6, 0.6)
cue("chomp 2", chomp(), S("eat1", 0) + 0.9, 0.5)
cue("burger pop", pop(600), S("eat1", 1) + 0.4, 0.6)
cue("chomp mango", chomp(), S("eat2", 0) + 0.3, 0.6)
cue("bees", buzz(2.0), S("eat2", 1), 0.4)
cue("sizzle acid", sizzle(1.4), S("eat2", 3) + 0.2, 0.5)
# rival
cue("sniff rival", bp(noise(0.8), 400, 2000) * (np.sin(2 * np.pi * 7 * t_ax(0.8)) > 0) * 0.3, S("rival1", 1), 0.8)
cue("sting new smell", sting(1.0, True), S("rival1", 1) + 0.4, 0.5)
cue("shimmer rice", shimmer(1.0), S("rival2", 3), 0.6)
cue("boom stranger", boom(0.8), S("rival2", 5), 0.6)
# notch
cue("heavy steps notch", steps(2.5, 1.3) * 1.3, st("notch") + 0.1, 0.8)
cue("boom huge", boom(0.7), S("notch", 0), 0.6)
cue("growl notch", growl(1.4), S("notch", 1) + 0.6, 0.6)
cue("sting danger", sting(1.0, True), S("notch", 3), 0.6)
# roar
cue("ROAR", roar(2.6), S("roar", 0) + 0.3, 1.0)
cue("rumble 3km", rumble(1.6), S("roar", 1) + 0.3, 0.6)
cue("heartbeat freeze", heartbeat(2.2), S("roar", 3), 0.6)
# stand
cue("whoosh up", whoosh(0.5), S("stand1", 1), 0.8)
cue("ding tall", ding(1568, 0.6), S("stand1", 2), 0.5)
cue("branch grab", rustle(0.6), S("stand1", 4), 0.8)
cue("SCREAM", np.tanh(sweep(500, 900, 1.0, "saw") * 2) * env(int(1.0 * SR), 0.02, 0.3) * 0.25, S("stand1", 5), 0.8)
# masks
cue("whoosh behind", whoosh(0.5), S("masks", 0), 0.6)
cue("pop masks", pop(500), S("masks", 1) + 1.2, 0.6)
cue("growl confused", growl(0.8), S("masks2", 1), 0.5)
cue("scramble away", steps(1.0, 9), S("masks2", 2) + 0.5, 0.6)
# amba
cue("crash bushes", crash(0.8), S("amba", 0), 0.7)
cue("amba roar", roar(1.6), S("amba", 0) + 0.4, 0.7)
cue("notch runs", steps(1.2, 9), S("amba", 1), 0.6)
cue("lick happy", bp(noise(0.3), 1500, 6000) * env(int(0.3 * SR), 0.02, 0.15) * 0.6, S("amba", 3) + 0.3, 0.6)
cue("bonk ouch soft", bonk(), S("amba", 4), 0.4)
cue("sparkle happy", sparkle(1.0), S("amba", 5) + 0.3, 0.5)
# leave
cue("tick years", ticks(10, 0.08, 0.6), S("leave1", 1) + 0.4, 0.6)
cue("tick 18", ticks(18, 0.06, 0.6), S("leave1", 2), 0.6)
cue("steps away thunder", steps(2.5, 1.8), S("leave2", 2) + 0.5, 0.5)
cue("steps away pebble", steps(2.0, 2.2), S("leave2", 4), 0.5)
ch("pebble look back", S("leave3", 1) + 0.2, 0.5)
# big
cue("mew new cubs", meow(0.5, 800, 1000, 700), S("big", 3) + 0.3, 0.4)
cue("pop sibling", pop(700), S("big", 4) + 0.2, 0.6)
cue("splash teach", splash(0.4), S("big", 6), 0.5)
cue("ding quiet", ding(1568, 0.5), S("big", 7), 0.3)
cue("boing quieter", boing(), S("big", 9) + 0.3, 0.4)
# camera
cue("whoosh years", whoosh(0.8), st("cam1") + 0.2, 0.6)
cue("sniff cam", bp(noise(0.6), 400, 2000) * (np.sin(2 * np.pi * 7 * t_ax(0.6)) > 0) * 0.3, S("cam1", 3), 0.7)
cue("beep blink", tone(2400, 0.08) * env(int(0.08 * SR), 0.005, 0.03) * 0.2, S("cam1", 4) + 0.3, 0.8)
cue("CLICK", shutter(), S("cam1", 5), 1.0)
cue("pop stripes", pop(500), S("cam2", 2), 0.6)
cue("pop stripes 2", pop(700), S("cam2", 2) + 0.4, 0.6)
for i in (0, 1, 2):
    cue("click photo", shutter(), S("cam3", i) - 0.1, 0.6)
tr("cam3", "hi1", 18)
cue("zoom", speedup(0.6), L("cam3", "en1")[0] + 0.2, 0.5)
cue("sting human child", sting(1.0), st("cam4") + 0.1, 0.6)
cue("jeep", engine(3.0, 55, 60, 0.6), S("cam4", 1) + 0.2, 0.5)
# found
cue("steps researchers", steps(1.5, 2.5), st("found1") + 0.1, 0.4)
ch("you", S("found1", 1) + 0.6, 1.0)
cue("crickets rude", crickets(1.2) * 5, S("found1", 2) + 0.4, 0.7)
cue("boing rude", boing(), S("found1", 3), 0.4)
cue("rustle amba", rustle(0.8), S("found2", 0) + 0.3, 0.4)
cue("sparkle hand", sparkle(1.0), S("found3", 2), 0.5)
ch("goodbye", S("found3", 3) + 1.0, 1.0)
ch("amba back", S("found3", 5) + 0.6, 0.9)
# home
cue("paper poster", rustle(0.4), st("home1") + 0.3, 0.5)
cue("steps return", steps(3.5, 2.2), S("home1", 1), 0.5)
tr("home1", "hi2", 18)
cue("run mom", steps(1.2, 7), L("home1", "hi2")[0] + 0.3, 0.6)
cue("rub", bp(noise(1.6), 600, 3000) * np.abs(np.sin(2 * np.pi * 3.5 * t_ax(1.6))) * 0.3, S("home2", 1), 0.7)
cue("sniffle", bp(noise(0.4), 800, 3000) * env(int(0.4 * SR), 0.05, 0.2) * 0.3, S("home2", 2) + 0.4, 0.6)
# learn
cue("pop words", pop(600), S("learn", 0) + 0.6, 0.6)
cue("bar fill", speedup(1.0), S("learn", 1) + 0.4, 0.4)
cue("sad note missed", sting(0.8, True), W("learn", "missed") - 0.1, 0.5)
cue("snail", slowdown(1.2), S("learn", 3), 0.5)
for k in range(6):
    cue("calendar flip", pop(500 + k * 60, 0.06), S("learn", 4) + k * 8 * F, 0.4)
cue("MANGO ding", ding(2093, 1.2), S("learn", 5) - 0.05, 0.7)
cue("cheer mango", cheer(2.0), S("learn", 5) + 0.3, 0.5)
# life1
cue("thud floor", thud(0.3), S("life1", 1) + 0.8, 0.6)
cue("clock spin", ticks(16, 0.05, 0.5), S("life1", 2) + 0.2, 0.6)
cue("buzzer shoes", tone(180, 0.4, "saw") * env(int(0.4 * SR), 0.01, 0.1) * 0.15, S("life1", 3) + 0.4, 0.7)
cue("vacuum", vacuum(en("life1") - S("life1", 4) - 0.3), S("life1", 4) + 0.3, 0.6)
cue("HISS", hiss(1.0), S("life1", 5) + 0.1, 0.8)
# life2
cue("bath splash", splash(), S("life2", 1) + 0.3, 0.7)
cue("bath splash 2", splash(), S("life2", 2) + 0.2, 0.7)
cue("counting", ticks(8, 0.25, 0.4), S("life2", 3), 0.5)
cue("ding undefeated", ding(1760, 0.8), S("life2", 4), 0.6)
cue("whistle pe", whistle(0.5), S("life2", 5), 0.5)
cue("rope climb", whoosh(1.0), S("life2", 6) + 0.2, 0.6)
cue("pounce teacher", thud(0.4), S("life2", 6) + 70 * F + 0.4, 0.8)
cue("boing teacher", boing(), S("life2", 6) + 70 * F + 0.6, 0.5)
# life3
cue("meow 1", meow(0.6), S("life3", 0) + 0.4, 0.4)
cue("meow 2", meow(0.5, 600, 1000, 500), S("life3", 0) + 0.9, 0.35)
cue("sparkle bow", sparkle(1.0), S("life3", 2) + 0.1, 0.6)
# end
cue("whoosh 20 years", whoosh(0.8), st("end1") - 0.2, 0.7)
cue("counter tigers", ticks(20, 0.05, 0.5), S("end1", 1), 0.5)
cue("ding india", ding(1568, 0.8), W("end1", "quarters"), 0.5)
cue("rustle old", rustle(1.0), S("end2", 0) + 0.2, 0.5)
cue("slow steps", steps(3.0, 1.2), S("end2", 2), 0.5)
cue("sniff old", bp(noise(0.8), 400, 2000) * (np.sin(2 * np.pi * 6 * t_ax(0.8)) > 0) * 0.3, S("end2", 3), 0.7)
ch("AMBA", S("end3", 1) + 0.5, 1.0)
ch("YOU", st("end4") + 4 * F, 1.0)
cue("sparkle both", sparkle(1.4), S("end4", 3), 0.6)
# outro
cue("whoosh outro", whoosh(0.8), st("outro") - 0.2, 0.8)
cue("pop A", pop(600), st("outro") + 4 * F, 0.6)
cue("pop B", pop(800), st("outro") + 14 * F, 0.6)
cue("pop comments", pop(700), S("outro", 1), 0.6)
ch("outro", S("outro", 3) + 0.3, 0.7)


# ------------------------------------------------------------------ music
# An original score with an Indian-jungle flavour: tanpura-style drone, a bansuri-like flute,
# tabla-like hand drums, plucked strings, and a music box for the tender moments.
BPM = 100
beat = 60 / BPM
SCALE = [62, 64, 65, 67, 69, 71, 72, 74]  # D dorian-ish (Kafi)


def add(out, x, at):
    s0 = int(at * SR)
    if s0 >= len(out) or s0 < 0:
        return
    x = x[: len(out) - s0]
    out[s0:s0 + len(x)] += x


def flute(f, d, vib=5.0):
    t = t_ax(d)
    fv = f * (1 + 0.006 * np.sin(2 * np.pi * vib * t) * np.clip(t / 0.3, 0, 1))
    ph = 2 * np.pi * np.cumsum(fv) / SR
    s = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    s += bp(noise(d), f * 0.9, f * 1.6) * 0.08
    return s * env(len(t), 0.08, min(0.3, d * 0.4)) * 0.5


def drone(d, root=50):
    t = t_ax(d)
    s = np.zeros(len(t))
    for n, g in ((root, 1.0), (root + 7, 0.7), (root + 12, 0.5), (root - 12, 0.4)):
        f = note_hz(n)
        ph = 2 * np.pi * f * t
        s += g * sum(np.sin(k * ph) / k ** 1.3 for k in range(1, 7)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.25 * t + n))
    return lp(s, 1200) * env(len(t), 1.0, 1.0) * 0.12


def tabla_na():
    t = t_ax(0.25)
    return (np.sin(2 * np.pi * 420 * t) + 0.4 * np.sin(2 * np.pi * 840 * t)) * np.exp(-t * 22) * 0.5 + hp(noise(0.25), 3000) * np.exp(-t * 80) * 0.2


def tabla_ge():
    t = t_ax(0.4)
    f = 80 + 40 * np.clip(t / 0.15, 0, 1)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * 0.8


def tabla_tin():
    t = t_ax(0.12)
    return np.sin(2 * np.pi * 620 * t) * np.exp(-t * 40) * 0.3


GROOVE = ["ge", "na", "tin", "na", "ge", "ge", "na", "tin"]  # 8 eighths per bar
PROG = [(50, [62, 65, 69]), (48, [60, 64, 67]), (46, [58, 62, 65]), (48, [60, 64, 67])]  # Dm C Bb C
MEL = [74, None, 72, 74, 77, 76, 74, None, 72, 69, 72, None, 74, 72, 69, 67,
       69, None, 72, 74, 76, 74, 72, None, 69, 67, 65, 67, 69, None, None, None]


def sec_main(t0, t1, out, drums=True, energy=1.0, mel=True, fl=True):
    bar = 4 * beat
    k = 0
    t = t0
    while t < t1 - 0.01:
        root, chord = PROG[k % 4]
        for b in range(8):
            at = t + b * beat / 2
            if at >= t1:
                break
            if b % 4 == 0:
                add(out, bass(note_hz(root - 12), beat * 0.95) * 0.5, at)
            c = chord[b % 3] + (12 if b % 2 else 0)
            add(out, pluck(note_hz(c), beat / 2, 0.6) * 0.16 * energy, at)
            m = MEL[(k % 4) * 8 + b]
            if mel and m is not None and energy > 0.6:
                if fl:
                    nd = beat * 0.5 * (2 if (k % 4) * 8 + b + 1 < len(MEL) and MEL[((k % 4) * 8 + b + 1) % 32] is None else 1)
                    add(out, flute(note_hz(m + 12), nd * 0.95) * 0.32, at)
                else:
                    add(out, pluck(note_hz(m), beat * 0.45, 0.4) * 0.15, at)
            if drums:
                g = GROOVE[b]
                add(out, (tabla_ge() if g == "ge" else tabla_na() if g == "na" else tabla_tin()) * 0.55, at)
                if b in (0, 4):
                    add(out, kick_d() * 0.3, at)
                add(out, hat_d() * 0.08, at + beat / 4)
        k += 1
        t += bar


def sec_drone(t0, t1, out, root=50, flute_seq=None, step=2.0, gain=1.0):
    d = t1 - t0
    if d <= 0.2:
        return
    add(out, drone(d, root) * gain, t0)
    if flute_seq:
        t = t0 + 0.4
        i = 0
        while t < t1 - step * beat * 0.6:
            n = flute_seq[i % len(flute_seq)]
            if n is not None:
                add(out, flute(note_hz(n), step * beat * 0.95) * 0.3 * gain, t)
            t += step * beat
            i += 1


def sec_box(t0, t1, out, seq=None, step=1.5, gain=0.14):
    seq = seq or [74, 77, 81, 86, 81, 77, 76, 72, 74, 77, 81, 79, 77, 76, 74, 69]
    t = t0
    i = 0
    while t < t1 - 0.2:
        add(out, musicbox(note_hz(seq[i % len(seq)]), 1.2) * gain, t)
        t += beat * step
        i += 1


def sec_pad(t0, t1, out, notes, cutoff=900, gain=0.35):
    d = t1 - t0
    if d > 0.1:
        add(out, lp(pad([note_hz(n) for n in notes], d) * gain, cutoff), t0)


def sec_tense(t0, t1, out, pulse=True, rate=1.0):
    d = t1 - t0
    if d <= 0.1:
        return
    add(out, lp(pad([note_hz(n) for n in (38, 45, 46, 50)], d) * 0.45, 650), t0)
    if pulse:
        t = t0
        while t < t1 - 0.1:
            add(out, tabla_ge() * 0.6, t)
            add(out, bass(note_hz(26), 0.3) * 0.3, t)
            t += beat / rate


TENDER = [74, None, 72, 69, None, 67, 69, None, 65, 67, 69, None, 72, 74, None, None]
SAD = [69, None, 67, 65, None, 64, 62, None, 65, 64, 62, None, 60, 62, None, None]
WONDER = [74, 76, 77, None, 81, None, 79, 77, 76, None, 74, None]

music = np.zeros(N)
# hook: wonder, then the theme
sec_drone(0, S("hook", 4), music, 50, WONDER, 1.0)
sec_main(S("hook", 4), st("hook2"), music, drums=True, energy=1.0)
sec_tense(st("hook2"), S("hook3", 1) - 0.4, music, pulse=False)  # silence on the sneeze
sec_main(st("title"), st("storm1"), music)
sec_tense(st("storm1"), st("drift"), music, pulse=True, rate=1.0)
sec_drone(st("drift"), st("find1"), music, 50, TENDER, 1.5)
sec_tense(st("find1"), st("find2"), music, pulse=True, rate=0.5)
sec_drone(st("find2"), st("piglets"), music, 50, TENDER, 2.0)
sec_main(st("piglets"), st("carry"), music, drums=True, energy=0.7, fl=False)
sec_drone(st("carry"), st("den3"), music, 50, None)
sec_box(st("carry"), st("den3"), music)
sec_main(st("den3"), st("alone1"), music, drums=True, energy=0.8)
sec_tense(st("alone1"), st("alone3"), music, pulse=False)
sec_box(st("alone3"), st("grow1"), music, step=2.0)
sec_main(st("grow1"), st("sleep"), music)
sec_box(st("sleep"), st("night1"), music, [81, 77, 74, 77, 79, 76, 72, 76], step=2.0, gain=0.1)
sec_pad(st("night1"), st("night2"), music, [50, 53, 57, 60], 800, 0.35)
sec_main(st("night2"), st("hunt1"), music, drums=True, energy=0.8)
sec_tense(st("hunt1"), S("hunt1", 5), music, pulse=True, rate=1.0)
sec_main(S("hunt1", 5), st("hunt4"), music)
sec_main(st("hunt4"), st("throw1"), music, drums=False, energy=0.5, mel=False)
sec_main(st("throw1"), st("rival1"), music)
sec_tense(st("rival1"), st("rival2"), music, pulse=False)
sec_main(st("rival2"), S("rival2", 4), music, drums=True, energy=0.6, fl=False)
sec_tense(S("rival2", 4), S("roar", 0), music, pulse=True, rate=1.5)
sec_tense(S("roar", 2), st("stand1"), music, pulse=True, rate=2.0)
sec_main(st("stand1"), st("masks"), music, drums=True, energy=1.0)
sec_tense(st("masks"), st("masks2"), music, pulse=False)
sec_main(st("masks2"), S("amba", 2), music)
sec_drone(S("amba", 2), st("leave1"), music, 50, TENDER, 1.5)
sec_drone(st("leave1"), st("big"), music, 50, SAD, 2.0)
sec_box(st("big"), st("cam1"), music, step=1.5)
sec_drone(st("big"), st("cam1"), music, 50, None, gain=0.6)
sec_main(st("cam1"), S("cam1", 2), music, drums=False, energy=0.6, mel=False)
sec_tense(S("cam1", 2), st("cam2"), music, pulse=True, rate=0.5)
sec_main(st("cam2"), st("cam4"), music, drums=True, energy=0.7, fl=False)
sec_main(st("cam4"), st("found1"), music)
sec_main(st("found1"), st("found2"), music, drums=False, energy=0.6, mel=False)
sec_drone(st("found2"), st("home1"), music, 50, SAD, 2.0)
sec_drone(st("home1"), st("learn"), music, 50, TENDER, 1.5)
sec_box(L("home1", "hi2")[0], st("learn"), music, step=1.0, gain=0.1)
sec_main(st("learn"), st("end1"), music, drums=True, energy=0.9)
sec_main(st("end1"), st("end2"), music, drums=False, energy=0.8)
sec_drone(st("end2"), st("end4"), music, 50, WONDER, 2.0)
sec_drone(st("end4"), st("outro"), music, 50, TENDER, 1.0)
sec_box(st("end4"), st("outro"), music, step=1.0, gain=0.12)
sec_main(st("outro"), TOTAL - 0.3, music)
fo = int(3.0 * SR)
music[-fo:] *= np.linspace(1, 0, fo) ** 2

# ------------------------------------------------------------------ mix
voice, vsr = sf.read(os.path.join(ROOT, "public", "tiger", "voice.wav"), dtype="float32")
if voice.ndim > 1:
    voice = voice.mean(axis=1)
if vsr != SR:
    from scipy.signal import resample_poly
    from math import gcd
    g = gcd(SR, vsr)
    voice = resample_poly(voice, SR // g, vsr // g).astype(np.float32)
v = np.zeros(N)
v[: min(N, len(voice))] = voice[:N]

venv = lp(np.abs(v), 6)
venv = venv / (venv.max() + 1e-9)
duck = 1 - 0.55 * np.clip(venv * 6, 0, 1)


def norm_rms(x, target):
    m = np.abs(x) > 1e-4
    r = np.sqrt(np.mean(x[m] ** 2)) if np.any(m) else 1
    return x * (target / (r + 1e-9))


vr = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))
music_d = norm_rms(music * duck, 0.30 * vr)
sfx_n = norm_rms(sfx * duck ** 0.5, 0.34 * vr)
amb_n = norm_rms(amb * duck ** 0.3, 0.10 * vr)
mix = v + music_d + sfx_n + amb_n
peak = np.abs(mix).max()
if peak > 0.97:
    mix *= 0.97 / peak

out_dir = os.path.join(ROOT, "public", "tiger")
sf.write(os.path.join(out_dir, "mix_raw.wav"), np.stack([mix, mix], axis=1).astype(np.float32), SR, subtype="PCM_16")
os.makedirs(os.path.join(HERE, "stems"), exist_ok=True)
sf.write(os.path.join(HERE, "stems", "music.wav"), music_d.astype(np.float32), SR, subtype="PCM_16")
sf.write(os.path.join(HERE, "stems", "sfx.wav"), sfx_n.astype(np.float32), SR, subtype="PCM_16")
sf.write(os.path.join(HERE, "stems", "ambience.wav"), amb_n.astype(np.float32), SR, subtype="PCM_16")
with open(os.path.join(HERE, "cues.md"), "w") as fcue:
    fcue.write("# SFX cues (seconds)\n\n")
    for at, name in sorted(cues):
        fcue.write(f"- {at:7.2f}  {name}\n")
print("cues", len(cues), "length", round(TOTAL, 2))
