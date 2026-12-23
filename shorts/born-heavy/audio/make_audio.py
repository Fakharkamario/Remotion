"""Soundtrack for "What if you were born wearing a 1,000-pound weight?".

Everything is synthesised here (no samples): an original score that shifts with each age,
plus SFX placed on the same frames as the animation (stomps, crashes, the click...).
Writes public/heavy/mix_raw.wav (48 kHz stereo) and stems; the final loudness pass is
done with ffmpeg (see README).

    python3 shorts/born-heavy/audio/make_audio.py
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

T = json.load(open(os.path.join(ROOT, "src", "videos", "heavy", "timing.json")))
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



# ------------------------------------------------------------------ speed sfx (new for this episode)
from fractions import Fraction
from scipy.signal import resample_poly


def tape(x, fx):
    """Play x at fx x speed (fx<1: slower + lower, fx>1: faster + higher)."""
    fr = Fraction(1 / fx).limit_denominator(16)
    return resample_poly(x, fr.numerator, fr.denominator)


def alarm(d):
    out = np.zeros(int(d * SR))
    k = 0.0
    while k < d - 0.3:
        x = ring(0.35)
        s0 = int(k * SR)
        out[s0:s0 + len(x)] += x[: len(out) - s0]
        k += 0.5
    return out


def buzzfly(d, f0=210):
    t = t_ax(d)
    f = f0 + 25 * np.sin(2 * np.pi * 3.1 * t) + 10 * np.sin(2 * np.pi * 7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 9))
    return bp(s, 150, 3500) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.3 * t)) * env(len(t), 0.1, 0.2) * 0.16


def chirp(f=3200, d=0.09):
    return sweep(f, f * 1.4, d) * env(int(d * SR), 0.004, 0.04) * 0.3


def whale(d=2.6):
    t = t_ax(d)
    f = np.interp(t, [0, d * 0.3, d * 0.6, d], [180, 320, 260, 140])
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    return lp(s, 1200) * env(len(t), 0.4, 0.8) * 0.4


def rewind(d=0.7):
    t = t_ax(d)
    s = sweep(2400, 300, d, "saw") * 0.15 + bp(noise(d), 1000, 5000) * 0.2 * (np.sin(2 * np.pi * 30 * t) > 0)
    return s * env(len(t), 0.02, 0.15)


def glass(d=1.2):
    t = t_ax(d)
    s = np.zeros(len(t))
    r = np.random.default_rng(4)
    for _ in range(26):
        f = r.uniform(2500, 7500)
        a = r.uniform(0, 0.35)
        s += np.sin(2 * np.pi * f * t) * np.exp(-np.clip(t - a, 0, None) * r.uniform(8, 20)) * (t >= a) * r.uniform(0.05, 0.15)
    return s + bp(noise(d), 2000, 9000) * np.exp(-t * 6) * 0.5 + thud(d) * 0.3


def buzz_phone(d=1.4):
    t = t_ax(d)
    s = lp(np.sign(np.sin(2 * np.pi * 150 * t)), 600) * ((t % 0.5) < 0.3)
    return s * env(len(t), 0.01, 0.05) * 0.25


def blip(f=1400):
    return tone(f, 0.07) * env(int(0.07 * SR), 0.003, 0.03) * 0.25


def bell(d=2.0):
    return ring(d) * 0.8


def strain(d=1.5):
    t = t_ax(d)
    return lp(sweep(120, 160, d, "saw"), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 5 * t)) * env(len(t), 0.2, 0.3) * 0.15


def snore(d=2.0):
    t = t_ax(d)
    g = np.clip(np.sin(2 * np.pi * 0.8 * t), 0, 1) ** 2
    return lp(noise(d), 300) * g * 0.6 + lp(sweep(70, 80, d, "saw"), 300) * g * 0.1


def dog_whine(d=0.8):
    t = t_ax(d)
    f = np.interp(t, [0, d * 0.4, d], [700, 1100, 800])
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.05, 0.3) * 0.2


def city(d, amt=1.0):
    t = t_ax(d)
    s = lp(noise(d), 350) * 0.25 + bp(noise(d), 400, 1800) * 0.05 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t))
    r = np.random.default_rng(int(d * 10) % 97)
    k = 1.0
    while k < d - 2.5:
        x = engine(2.2, 55, 70, 0.6) * np.hanning(int(2.2 * SR))
        s0 = int(k * SR)
        s[s0:s0 + len(x)] += x
        k += r.uniform(2.5, 6)
    return s * amt


def room(d):
    return lp(noise(d), 250) * 0.08


def flame_out():
    return bp(noise(0.35), 300, 2500) * env(int(0.35 * SR), 0.02, 0.2) * 0.5


def hiccup():
    return sweep(500, 900, 0.08) * env(int(0.08 * SR), 0.003, 0.04) * 0.35


def time_lapse(d):
    """Shimmering fast-forward texture for the 0.01x day."""
    t = t_ax(d)
    s = bp(noise(d), 1500, 7000) * 0.06 * (0.6 + 0.4 * np.sin(2 * np.pi * 2.3 * t))
    s += np.sin(2 * np.pi * (600 + 300 * np.sin(2 * np.pi * 0.5 * t)) * t) * 0.02
    return s


def low_hum(d):
    """The silent 100x world: almost nothing, a faint deep hum."""
    t = t_ax(d)
    return lp(noise(d), 80) * 0.5 + np.sin(2 * np.pi * 41 * t) * 0.03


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



def fit(x, d):
    n = int(d * SR)
    return x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))


# --- heavy-specific sounds
def bigthud(d=0.7, f=48):
    """A thousand pounds landing: sub drop + body + gravel."""
    t = t_ax(d)
    ph = 2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-t * 30))) / SR
    s = np.sin(ph) * np.exp(-t * 7) * 0.9
    s += lp(noise(d), 320)[: len(t)] * np.exp(-t * 12) * 0.8
    s += bp(noise(d), 1200, 5000)[: len(t)] * np.exp(-t * 20) * 0.12
    return s


def creak(d=1.0, f0=90, f1=150):
    t = t_ax(d)
    rate = np.linspace(14, 34, len(t)) * (1 + 0.3 * np.sin(2 * np.pi * 1.7 * t))
    ph = np.cumsum(rate) / SR
    grit = np.exp(-((ph % 1) * 9))
    f = np.linspace(f0, f1, len(t))
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * grit
    return bp(s, 250, 2600) * env(len(t), 0.05, 0.2) * 0.8


def clang(d=1.2, f=310):
    t = t_ax(d)
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k)
            for r, a, k in ((1, 0.5, 3), (2.76, 0.4, 4.5), (5.4, 0.25, 7), (8.9, 0.15, 11)))
    s[: int(0.01 * SR)] += noise(0.011)[: int(0.01 * SR)] * 0.6
    return s * 0.7


def big_click():
    a = clang(0.8, 900) * 0.6
    a[: len(tick())] += tick() * 1.6
    b = np.concatenate([np.zeros(int(0.07 * SR)), clang(1.6, 420) * 0.5])
    n = max(len(a), len(b))
    return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))


def bubbles(d, dens=9, seed=1):
    r = np.random.default_rng(seed)
    x = np.zeros(int(d * SR))
    for _ in range(int(d * dens)):
        n = int(r.uniform(0.03, 0.09) * SR)
        i = int(r.uniform(0, max(1, len(x) - n)))
        t = np.arange(n) / SR
        f0 = r.uniform(280, 900)
        k = min(n, len(x) - i)
        x[i:i + k] += (np.sin(2 * np.pi * (f0 * t + f0 * 5 * t * t)) * np.hanning(n) * r.uniform(0.05, 0.16))[:k]
    return x


def under(d):
    return lp(noise(d), 260) * 0.5 + fit(bubbles(d, 5, int(d * 10)), d) * 0.8


def fr(shot, k):
    """Absolute time of a frame inside a shot."""
    return st(shot) + k * F


def stomp_run(shot, T_, a=0, until=None, gain=0.5, fade=True):
    """Same hit frames as stomps() in kit/fx.tsx."""
    until = (en(shot) - st(shot)) / F if until is None else until
    k = 0
    while True:
        h = round(a + T_ * (0.25 + 0.5 * k))
        if h > until:
            return
        cue(f"stomp {shot}", bigthud(0.5, 52), fr(shot, h), gain * (max(0.45, 0.94 ** k) if fade else 1))
        k += 1


def age(shot, up=True):
    cue("age whoosh " + shot, whoosh(0.6), st(shot) - 0.15, 0.6)
    cue("age stamp " + shot, bigthud(0.8), st(shot) + 10 * F, 0.7)
    cue("age ding " + shot, ding(1318 if up else 660, 0.8), st(shot) + 14 * F, 0.35)


# --- ambience
bed("storm hook", lambda d: rain(d) + wind(d, 0.5), 0, S("hook3", 0) - 0.2, 1.0, 0.4)
bed("morning born", lambda d: birds(d, 0.5, 3) + wind(d, 0.25), st("born1"), st("born3"), 0.8)
bed("crater birds", lambda d: birds(d, 0.3, 5), st("born3"), st("born4"), 0.6)
bed("room born", room, st("born4"), st("born5"), 0.8)
bed("home one", room, st("one2"), st("six1"), 0.8)
bed("playground", lambda d: babble(d, 7, 0.6) + birds(d, 0.4, 8), st("six2"), st("six6"), 0.6)
bed("street six", lambda d: lp(city(d), 1800), st("six7"), st("six9"), 0.6)
bed("playground 2", lambda d: babble(d, 6, 0.5), st("six9"), st("nine1"), 0.6)
bed("room nine", room, st("nine4b"), st("nine5"), 0.8)
bed("buffet", lambda d: babble(d, 6, 0.6), st("nine7"), st("pool1"), 0.6)
bed("pool party", lambda d: babble(d, 9, 0.7) + birds(d, 0.4, 6), st("pool2"), fr("pool3", 0), 0.7)
bed("underwater pool", under, st("pool3"), st("pool6"), 1.2)
bed("poolside", lambda d: birds(d, 0.4, 2), st("pool6"), st("teen1"), 0.7)
bed("teen wind", lambda d: wind(d, 0.5), st("teen2"), st("teen4"), 0.7)
bed("teen dance far", lambda d: lp(babble(d, 6, 0.6), 500), st("teen4"), st("teen5"), 0.6)
bed("crickets teen", crickets, st("teen5"), st("teen10"), 0.8)
bed("morning teen", lambda d: birds(d, 0.8, 12), st("teen10"), st("pow1"), 0.9)
bed("stadium", lambda d: babble(d, 12, 0.9), st("pow3"), st("pow4"), 0.8)
bed("storm pow", lambda d: rain(d) + wind(d, 1.8), st("pow4"), st("pow5"), 1.3)
bed("sea", lambda d: river(d, 0.8), st("pow5"), S("pow5", 1) + 0.8, 0.9)
bed("sea under", under, S("pow5", 1) + 0.9, st("pow5b"), 1.1)
bed("dance crowd", lambda d: babble(d, 10, 0.7), st("pow5b"), st("pow6"), 0.7)
bed("bridge rain", lambda d: rain(d) + wind(d, 0.7), st("bus1"), st("riv1b") + 1.6, 1.1)
bed("river under", under, st("riv2") - 0.1, st("riv6"), 1.4)
bed("bank rain", lambda d: rain(d) + river(d, 0.6), st("riv6"), st("riv8"), 1.0)
bed("river under 2", under, st("riv9"), st("free1"), 1.2)
bed("bank clear", lambda d: birds(d, 0.8, 21) + river(d, 0.4), st("free1"), st("free3"), 1.0)
bed("roof", lambda d: birds(d, 0.6, 31) + wind(d, 0.4), st("free4"), st("free5"), 0.9)
bed("home free", room, st("free6b"), st("free7"), 0.7)
bed("night free", crickets, st("free7"), st("free8"), 0.7)
bed("tree", lambda d: birds(d, 0.8, 41), st("free8"), st("end1"), 0.9)
bed("street end", lambda d: lp(city(d), 1500) + babble(d, 5, 0.4), st("end1"), st("end2"), 0.7)
bed("park end", lambda d: birds(d, 0.7, 51), st("end4"), TOTAL - 0.5, 0.8)

# --- hook
cue("thunder open", thunder(3.0), 0.0, 0.7)
cue("creak open", creak(1.6), 0.5, 0.7)
cue("bus groan", creak(1.6, 60, 90), W("hook", "falls") - 0.2, 0.9)
cue("sting falls", sting(1.2, True), W("hook", "falls") + 0.1, 0.5)
cue("creak half", creak(1.4, 70, 120), S("hook2", 1) + 0.6, 0.7)
cue("pebble plop", pop(320, 0.2), S("hook2", 1) + 1.7, 0.5)
cue("push in", whoosh(0.6), S("hook2", 3) - 0.35, 0.6)
cue("YOU stamp", bigthud(0.9), S("hook2", 3), 0.8)
cue("chomp hook", chomp(), S("hook2b", 1) + 14 * F, 0.9)
cue("scale count", ticks(30, 0.09, 0.5), S("hook3", 0) + 0.3, 0.5)
cue("scale drop", slowdown(0.5), S("hook3", 1), 0.4)
cue("scale up", speedup(0.6), S("hook3", 2), 0.4)
cue("vest reveal", clang(1.8, 220), S("hook3", 3) - 4 * F, 0.8)
cue("vest boom", bigthud(1.0), S("hook3", 3), 0.8)
for k in range(3):
    cue("tug", creak(0.35, 110, 160), S("hook4", 1) + 0.15 + k * 0.4, 0.5)
cue("bed crunch", crash(0.8), W("hook4", "beds") + 6 * F, 0.7)
cue("bike crunch", clang(0.8, 500) + fit(crash(0.6), 0.8), W("hook4", "bikes") + 6 * F, 0.6)
cue("pool splash", splash(1.0), W("hook4", "swimming") + 0.3, 0.9)
cue("pool boom", bigthud(0.9), W("hook4", "swimming") + 0.3, 0.6)
cue("eleven", sparkle(0.9), W("hook5", "eleven"), 0.4)
cue("rewind", rewind(1.0), S("hook5", 1) + 1.6, 0.7)
cue("stork honk", honk(0.4), S("hook5", 2) + 1.2, 0.5)
cue("title drop", whoosh(0.5), W("title", "thousandpound") - 0.45, 0.8)
cue("TITLE THUD", bigthud(1.4, 40), W("title", "thousandpound"), 1.2)
cue("title crash", crash(1.0), W("title", "thousandpound"), 0.5)
# --- born
cue("flap", steps(2.4, 5), st("born1") + 0.3, 0.3)
cue("honk", honk(0.35), S("born1", 1) - 0.4, 0.4)
cue("flap fast", steps(2.4, 9), S("born1", 2), 0.35)
cue("strain stork", strain(1.6), W("born1", "thousand"), 0.5)
cue("fall whistle", sweep(1700, 300, 1.6) * env(int(1.6 * SR), 0.05, 0.1) * 0.15, st("born2") + 0.15, 0.7)
cue("KRAKOOM", bigthud(1.6, 38), fr("born2", 54), 1.4)
cue("krakoom crash", crash(1.4), fr("born2", 54), 0.9)
cue("feather", shimmer(0.8), fr("born2", 80), 0.3)
cue("crater peek", tape(whoosh(0.8), 0.7), S("born3", 0) + 0.8, 0.3)
cue("baby", baby_cry(1.2), S("born3", 1) + 0.2, 0.35)
cue("iron ring", clang(1.4, 260), W("born3", "iron"), 0.6)
cue("coo", giggle(0.7), S("born3b", 0) + 1.0, 0.4)
cue("pull creak", creak(0.8), S("born4", 1) + 0.1, 0.7)
cue("saw", bp(noise(0.9), 1500, 6000) * np.abs(np.sin(2 * np.pi * 5 * t_ax(0.9))) * 0.4, S("born4", 2) + 0.05, 0.8)
cue("magnet hum", buzz(1.2), W("born4", "magnet") + 0.4, 0.4)
cue("CLANG", clang(1.8, 330), W("born4", "magnet") + 28 * F, 1.2)
cue("two problems", boing(0.6), st("born4b") + 1.0, 0.5)
for i, (w, f0) in enumerate((("piano", 0), ("horse", 1), ("polar", 2))):
    at = S("born5", i + 1) + 10 * F
    cue("land " + w, bigthud(0.7), at, 0.9)
for n_ in (36, 41, 43, 48, 54):
    cue("piano chord", pluck(note_hz(n_), 1.0, 0.8), S("born5", 1) + 10 * F, 0.35)
cue("neigh", tape(sweep(1200, 600, 0.7, "saw"), 1.0) * (1 + np.sin(2 * np.pi * 14 * t_ax(0.7))) * env(int(0.7 * SR), 0.05, 0.3) * 0.06, S("born5", 2) + 0.5, 0.7)
cue("bear", growl(0.9), W("born5", "hug") - 0.8, 0.5)
cue("forever", sting(1.2, True), S("born5", 4), 0.6)
cue("splat", splat(0.5), W("born6", "flatten") + 7 * F, 0.9)
cue("poof", whoosh(0.4), S("born6", 1) - 0.1, 0.5)
cue("superpower", sparkle(1.4), W("born6", "superpower"), 0.8)
for i, w in enumerate(("floor", "furniture", "friends")):
    cue(w, crash(0.4), W("born6b", w) + 2 * F, 0.45)
cue("no deal", bigthud(0.8), W("born6b", "deal"), 0.8)
# --- one
age("one1")
cue("crawl", steps(1.4, 5), st("one2") + 0.2, 0.25)
cue("plow", rumble(2.0), S("one2", 1) - 0.1, 0.9)
cue("plow planks", crash(1.0), W("one2", "plow"), 0.6)
cue("crib crack", crash(0.6), W("one3", "four") + 8 * F, 0.8)
cue("chair crack", crash(0.6), W("one3", "two") + 6 * F, 0.8)
cue("park", bigthud(0.6), S("one3", 3) + 4 * F, 0.9)
cue("back up beep", np.concatenate([blip(900), np.zeros(int(0.2 * SR)), blip(900), np.zeros(int(0.2 * SR)), blip(900)]), S("one3", 3) + 0.4, 0.4)
cue("camera on", blip(1800), S("one4", 2), 0.4)
cue("suspense roll", drumroll(1.4), L("one4", "mom2")[1] - 0.7, 0.5)
cue("FIRST STEP", bigthud(1.5, 40), L("one4", "mom2")[1] + 24 * F, 1.3)
cue("siren quake", siren(1.4), st("one5") + 0.1, 0.35)
cue("needle", scribble(1.4), st("one5") + 0.2, 0.5)
for i, k in enumerate((20, 40, 58)):
    cue(f"floor crack {i}", creak(0.5, 100, 200), S("one6", 2) + k * F - 0.1, 0.6)
    cue(f"floor snap {i}", crash(0.3), S("one6", 2) + k * F, 0.35 + i * 0.15)
cue("basement THOOM", bigthud(1.4, 40), fr("one7", 24), 1.3)
cue("basement crash", crash(1.2), fr("one7", 24), 0.8)
cue("washer", ding(880, 0.6), W("one7", "basement"), 0.4)
# --- six
age("six1")
cue("school bell", bell(1.2), st("six2") + 0.1, 0.4)
for i in range(4):
    cue("chair", crash(0.35), S("six2", 3) + (6 + 12 * i + i) * F, 0.6)
cue("you win", sparkle(1.0), S("six2", 3) + 0.2, 0.4)
cue("hop", whoosh(0.4), S("six2b", 1) - 8 * F, 0.5)
cue("BOING castle", boing(1.2), W("six2b", "second"), 1.0)
cue("scream fly", giggle(1.4), W("six2b", "second") + 0.2, 0.6)
cue("deflate", hiss(1.6), S("six2b", 2), 0.8)
cue("sprouts", sparkle(1.0), W("six3", "plant") - 0.5, 0.5)
stomp_run("six3", 40, 0, 60, 0.4)
j = L("six4", "leo1")[1]
cue("leo sit", creak(0.5), S("six4", 0) + 1.8, 0.4)
cue("jump on", whoosh(0.4), j + 14 * F, 0.7)
cue("TWANG", boing(1.4), j + 30 * F, 1.2)
cue("seesaw slam", bigthud(1.0), j + 30 * F, 1.1)
cue("leo launch", sweep(500, 2400, 1.0) * env(int(1.0 * SR), 0.02, 0.4) * 0.15, j + 31 * F, 0.8)
cue("twinkle bye", ding(2637, 1.0), st("six5") + 1.4, 0.5)
cue("lever", creak(0.6), S("six6", 1), 0.4)
cue("lever 2", creak(0.8), S("six6", 2) + 0.3, 0.5)
cue("remember", sparkle(0.9), S("six6", 3), 0.5)
stomp_run("six7", 30, 0, None, 0.35)
cue("heels", np.concatenate([np.pad(tick() * 1.3, (0, int(0.367 * SR) - len(tick()))) for _ in range(9)]), st("six8") + 5 * F, 0.7)
cue("harder", sting(0.8), W("six8", "harder"), 0.4)
cue("RUN", sting(1.4, True), S("six8", 1), 0.7)
cue("leo falls", sweep(2000, 400, 1.0) * env(int(1.0 * SR), 0.05, 0.1) * 0.15, L("six9", "leo2")[0] - 1.3, 0.7)
cue("leo lands", bigthud(0.8), L("six9", "leo2")[0] - 8 * F, 1.0)
# --- nine
age("nine1")
cue("zoom in bone", whoosh(0.7), S("nine2", 1) - 0.3, 0.5)
cue("bone load", creak(1.4, 60, 120), S("nine2", 2) + 0.2, 0.5)
cue("bone build", speedup(1.4), W("nine2", "thicker") - 0.9, 0.4)
cue("bone shrink", slowdown(1.2), W("nine2", "shrink") - 0.6, 0.4)
for k in range(3):
    cue("tennis", pop(480, 0.1), st("nine3") + 0.5 + k * 1.0, 0.8)
cue("xray buzz", buzz(0.7), W("nine3", "thicker") - 0.2, 0.3)
cue("space", shimmer(1.6), S("nine3", 1), 0.4)
cue("bone reveal", clang(1.4, 200), W("nine4", "look"), 0.7)
cue("bone reveal boom", bigthud(0.9), W("nine4", "look"), 0.6)
cue("elephant", honk(0.9) * 0.8 + fit(sweep(500, 900, 0.9, "saw") * 0.08, len(honk(0.9)) / SR), W("nine4b", "elephant") + 0.3, 0.6)
cue("lift strain", strain(1.8), W("nine5", "lift"), 0.6)
cue("lift crowd", cheer(2.0), W("nine5", "pounds"), 0.5)
cue("bar drop", bigthud(0.9), E("nine5", 1) + 8 * F, 1.0)
cue("bar clang", clang(1.0, 380), E("nine5", 1) + 8 * F, 0.6)
stomp_run("nine5b", 24, 0, 58, 0.55)
cue("remote click", tick(), W("nine5b", "remote"), 1.0)
for k in range(6):
    cue("chomp burger", chomp(), S("nine6", 3) + k * 0.24, 0.5)
for i in (4, 5, 6):
    cue(f"every single day {i}", bigthud(0.5), S("nine6", i), 0.8)
cue("photo", shutter(), W("nine7", "photo"), 0.8)
cue("not compliment", sting(0.9, True), S("nine7", 1), 0.4)
# --- pool
age("pool1")
cue("pool splash bg", splash(0.7), st("pool2") + 0.6, 0.4)
cue("warning", buzz(0.5), S("pool2", 1) + 0.4, 0.3)
cue("sizzle hot", sizzle(1.4), W("pool2", "hot") - 0.3, 0.6)
cue("dive in", splash(0.8), st("pool3") + 0.05, 0.6)
cue("sink", tape(slowdown(1.0), 0.8), S("pool3", 2) - 4 * F, 0.6)
cue("sink land", lp(bigthud(1.0), 300), S("pool3", 2) + 20 * F, 1.1)
stomp_run("pool4", 40, 0, None, 0.25, False)
cue("idea", sparkle(1.0), S("pool4", 2), 0.5)
stomp_run("pool5", 40, 0, None, 0.22, False)
for i in (1, 2, 3):
    cue(f"find {i}", ding(1046 + i * 200, 0.6), S("pool5", i) + 0.1, 0.5)
cue("teeth", ticks(8, 0.07, 0.8), S("pool5", 3) + 0.7, 0.7)
cue("board tempt", shimmer(1.2), W("pool6", "diving") - 0.2, 0.5)
cue("board creak", creak(0.9), E("pool6", 1) - 0.4, 0.8)
cue("board boing", boing(0.9), E("pool6", 1) + 16 * F, 0.9)
h = E("pool6", 1) + 46 * F
cue("KASPLOOSH", splash(1.6), h, 1.6)
cue("kasploosh boom", bigthud(1.5, 40), h, 1.3)
cue("drain", slurp(0.9), st("pool7") + 0.8, 0.6)
cue("last drip", pop(900, 0.1), S("pool7", 1) + 1.6, 0.6)
# --- teen
age("teen1", False)
cue("thirteen thunder", lp(thunder(2.6), 700), st("teen2") + 0.2, 0.5)
cue("car squash", creak(0.8, 60, 80), W("teen3", "nine") - 0.1, 0.7)
cue("car drives", engine(2.4, 60, 120, 0.8), S("teen3", 2), 0.4)
stomp_run("teen3", 34, (S("teen3", 2) - st("teen3")) / F - 4, None, 0.4)
for i in range(3):
    cue("upstairs", ding(660 + i * 110, 0.5), S("teen4", i) + 0.9, 0.35)
cue("elevator ding", ding(1046, 1.0), st("teen4b") + 0.2, 0.6)
cue("elevator creak", creak(0.8, 60, 80), W("teen4b", "one") - 0.2, 0.7)
for i in range(4):
    cue("BEEP", tone(980, 0.3, "square") * env(int(0.3 * SR), 0.01, 0.05) * 0.25, S("teen4b", 3) - 2 * F + i * 14 * F, 0.6)
stomp_run("teen5", 60, 30, None, 0.2)
cue("sad sting", sting(1.4, True), S("teen5", 2) + 0.8, 0.35)
cue("pull", creak(0.7), S("teen6", 1), 0.8)
cue("push", strain(0.8), S("teen6", 2), 0.6)
cue("tow engine", engine(2.2, 70, 160, 1.2), S("teen6", 3) + 0.5, 0.7)
cue("tow rev", engine(1.1, 160, 200, 1.2), st("teen7"), 0.7)
cue("tow clonk", clang(1.0, 240), fr("teen7", 34), 1.0)
cue("tow whine", dog_whine(0.9), st("teen7") + 1.5, 0.4)
cue("moon", shimmer(2.0), S("teen8", 1) - 0.2, 0.6)
cue("moon jump", tape(boing(0.6), 0.5), E("teen8", 2) - 2 * F, 0.5)
cue("light footsteps", steps(1.8, 3), st("teen9") + 0.7, 0.35)
cue("ladder", steps(1.4, 2.4), S("teen9", 3), 0.4)
cue("maya lies", thud(0.3), W("teen9", "lies") + 0.7, 0.4)
cue("shooting star", shimmer(1.0), st("teen9b") + 0.9, 0.5)
cue("treehouse reveal", sparkle(1.4), W("teen10", "treehouse") - 0.2, 0.7)
cue("for you", ding(1568, 1.2), S("teen10", 3), 0.5)
cue("laugh house", laugh(1.6), st("teen10b") + 2.0, 0.4)
# --- power
age("pow1")
cue("power up", speedup(1.2), S("pow2", 1) - 0.4, 0.5)
cue("power sting", sting(1.2), W("pow2", "good"), 0.6)
cue("whistle", whistle(0.6), st("pow3") + 0.1, 0.5)
cue("charge", steps(1.2, 9), W("pow3", "eleven") - 0.7, 0.5)
h1 = W("pow3", "eleven") + 14 * F
for a, g in ((h1, 0.9), (h1 + 5 * F, 0.7), (h1 + 10 * F, 0.6), (S("pow3", 2) + 14 * F, 0.8)):
    cue("tackle", thud(0.3) + lp(noise(0.3), 500) * 0.4 * env(int(0.3 * SR), 0.002, 0.25), a, g)
cue("mascot boop", boing(0.4), S("pow3", 3) + 14 * F, 0.7)
cue("zero inches", cheer(2.0), W("pow3", "zero"), 0.7)
cue("thunder pow", thunder(3.0), st("pow4") + 0.2, 0.8)
cue("gust", wind(2.4, 2.4), W("pow4", "hold") - 0.5, 0.8)
cue("something is you", sting(1.2), S("pow4", 1), 0.6)
cue("anchor drop", whoosh(0.5), S("pow5", 1) - 6 * F, 0.6)
cue("anchor splash", splash(1.2), S("pow5", 1) + 10 * F, 1.0)
cue("anchor land", lp(bigthud(1.0), 350), S("pow5", 1) + 28 * F, 1.0)
cue("fish", bubbles(1.4, 14, 5), S("pow5", 4), 0.9)
cue("dance jump", whoosh(0.5), W("pow5b", "jump"), 0.6)
cue("DANCE BOOM", bigthud(1.3, 42), W("pow5b", "whole"), 1.3)
cue("dance cheer", cheer(3.4), W("pow5b", "whole") + 0.2, 0.9)
cue("wall jump", whoosh(0.8), W("pow6", "both") - 10 * F, 0.6)
cue("cancel", ding(1760, 0.8), W("pow6", "cancels"), 0.5)
cue("KABOOM", bigthud(1.6, 38), W("pow7", "landing") + 6 * F, 1.3)
cue("kaboom crash", crash(1.0), W("pow7", "landing") + 6 * F, 0.7)
cue("tip", tick(), W("pow7", "landing") + 0.7, 0.8)
# --- bus
cue("age17", bigthud(0.9), st("bus1") + 6 * F, 0.6)
stomp_run("bus1", 32, 0, None, 0.35, False)
cue("bus engine", engine(3.6, 60, 70, 0.8), S("bus1", 2), 0.35)
cue("bus engine 2", engine(1.4, 70, 90, 0.9), st("bus2"), 0.45)
cue("SKREEE", screech(1.8), W("bus2", "slides"), 0.9)
cr = st("bus2") + min((en("bus2") - st("bus2")) / F - 34, (S("bus2", 2) - st("bus2")) / F - 6 + 58) * F
cue("CRUNCH", crash(1.6), cr, 1.4)
cue("crunch boom", bigthud(1.4), cr, 1.2)
cue("groan 1", creak(1.6, 50, 80), S("bus3", 1), 0.9)
cue("half nothing", sting(1.4, True), S("bus3", 2), 0.6)
for k in range(3):
    cue("breath", lp(noise(0.8), 900) * np.hanning(int(0.8 * SR)) * 0.25, S("bus4", 1) + 0.2 + k * 1.1, 0.7)
cue("tip creak", creak(1.8, 50, 90), W("bus4", "tips") - 0.3, 0.8)
cue("bag fwump", thud(0.3), W("bus4b", "backpack") - 8 * F, 0.6)
cue("bag slide", bp(noise(3.0), 500, 2200) * env(int(3.0 * SR), 0.3, 0.3) * 0.2, W("bus4b", "slides"), 0.7)
cue("bag bonk", bonk(), S("bus4b", 3) - 10 * F, 0.7)
cue("CREEEAK", creak(2.4, 45, 110), S("bus4b", 3) + 8 * F, 1.2)
cue("realize", whoosh(0.5), S("bus5", 1), 0.6)
cue("memory twang", tape(boing(1.0), 0.7), S("bus5", 1) + 16 * F, 0.5)
cue("diagram", ding(1318, 0.8), S("bus5", 2), 0.4)
cue("lever aha", sparkle(1.2), W("bus5", "far"), 0.7)
stomp_run("bus6", 20, 0, None, 0.75, False)
cue("thing", sting(1.0), S("bus7", 2) + 0.6, 0.4)
cue("sit whoosh", whoosh(0.4), E("bus8", 0) - 0.3, 0.7)
cue("WHUMP", bigthud(1.8, 36), E("bus8", 0) + 4 * F, 1.5)
cue("bus slam", crash(0.9), E("bus8", 0) + 6 * F, 0.7)
cue("it stops", creak(0.5, 100, 60), S("bus9", 1) - 0.2, 0.6)
cue("PHEW", lp(noise(1.2), 1400) * env(int(1.2 * SR), 0.15, 0.8) * 0.5, S("bus9", 2), 0.8)
for k in range(11):
    cue("kid out", pop(500 + k * 45), st("bus10") + 0.35 + k * 0.23, 0.45)
cue("sandwich", shimmer(0.8), W("bus10", "hands"), 0.4)
cue("chomp bus", chomp(), fr("bus11", 22), 0.9)
cue("cheer safe", cheer(1.8), S("bus12", 1) - 0.1, 0.8)
cue("crick", creak(0.4, 160, 240), E("bus12", 3) + 2 * F, 1.0)
cue("crick2", tick(), E("bus12", 3) + 4 * F, 1.0)
cue("crack spread", creak(2.2, 60, 140), S("bus13", 2) + 0.5, 0.8)
cue("KRAAACK", crash(1.6), E("bus13", 2) + 12 * F, 1.6)
cue("kraack boom", bigthud(1.5, 40), E("bus13", 2) + 12 * F, 1.2)
cue("fall wind", wind(2.4, 2.4), st("riv1"), 0.8)
cue("KASPLOOOSH", splash(2.0), E("riv1b", 0) + 3 * F, 1.8)
cue("kasploosh boom 2", bigthud(1.8, 36), E("riv1b", 0) + 3 * F, 1.4)
# --- river
cue("river land", lp(bigthud(1.2), 280), fr("riv2", 42), 1.2)
stomp_run("riv2", 42, (S("riv2", 3) - st("riv2")) / F, None, 0.35, False)
for w, k in (("ankles", 0), ("knees", 1)):
    cue("mud " + w, lp(slurp(0.6), 900), W("riv3", w), 1.2)
cue("mud suck", lp(slurp(0.7), 800), S("riv3", 1), 1.0)
cue("stuck", lp(bigthud(0.8), 300), S("riv3", 5), 0.8)
hb = heartbeat(en("riv4b") - st("riv4"))
cue("heartbeat", hb, st("riv4"), 1.0)
for k in range(int(en("riv4") - st("riv4"))):
    cue("air tick", tick(), st("riv4") + k, 0.45)
for k in range(int((en("riv4b") - st("riv4b")) * 2)):
    cue("air tick fast", tick(), st("riv4b") + k / 2, 0.45)
cue("rope ploosh", splash(0.6), fr("riv5", 6), 0.9)
cue("hope", sparkle(1.4), st("riv5") + 0.7, 0.6)
cue("strain maya", strain(2.2), st("riv6") + 0.4, 0.7)
cue("rope creak", creak(1.8, 90, 130), st("riv6") + 0.6, 0.6)
cue("nothing", sting(1.0, True), S("riv6", 1), 0.4)
for i, t0_ in enumerate((W("riv7", "leo"), S("riv7", 1) + 6 * F, S("riv7", 2) + 4 * F, S("riv7", 2) + 10 * F,
                         S("riv7", 2) + 16 * F, S("riv7", 2) + 22 * F, S("riv7", 3) + 6 * F, S("riv7", 3) + 13 * F, S("riv7", 3) + 20 * F)):
    cue("grab rope", thud(0.25), t0_, 0.6)
    cue("grab tone", pluck(note_hz(57 + [0, 3, 5, 7, 10, 12, 15, 17, 19][i]), 0.5, 0.9), t0_, 0.5)
cue("GARY", sting(1.2), W("riv7", "gary"), 0.8)
cue("magnet clang", clang(1.0, 330), L("riv7", "gary1")[1] - 0.4, 0.6)
cue("impossible", buzz(0.6), W("riv8", "impossible"), 0.4)
for k in range(20):
    cue("twenty", pop(420 + k * 30), S("riv8", 2) + 0.1 + k * 0.08, 0.35)
cue("easy", ding(1568, 1.0), S("riv8", 3), 0.5)
cue("big pull", strain(2.0), st("riv9"), 0.7)
cue("mud release", lp(slurp(0.8), 1200), S("riv9", 1), 1.0)
cue("foot", lp(bigthud(0.6), 400), S("riv9", 2), 0.9)
ck = E("riv9", 3) + 16 * F
cue("THE CLICK", big_click(), ck, 1.8)
cue("click bloom", shimmer(2.0), ck + 0.15, 0.8)
cue("vest falls", lp(bigthud(1.4, 40), 400), st("riv10") + 2.0, 0.9)
cue("someone else", sparkle(1.6), W("riv10", "else"), 0.7)
# --- free
cue("surface", splash(0.9), st("free1") + 0.05, 0.6)
cue("scale light", slowdown(0.8), W("free1", "fifty") - 0.4, 0.4)
cue("light", shimmer(1.6), W("free1", "light"), 0.7)
cue("BOING", boing(1.2), E("free2", 0) + 4 * F, 1.2)
cue("fly up", whoosh(1.4), E("free2", 0) + 5 * F, 0.8)
cue("sky wind", wind(1.8, 1.4), E("free2", 0) + 0.5, 0.6)
cue("legs grow", speedup(2.0), st("free3") + 0.5, 0.35)
cue("over house", whoosh(1.2), W("free3", "throw"), 0.7)
cue("tiny tip", tick(), fr("free4", 20), 1.0)
cue("wait", drumroll(1.6), W("free4", "wait"), 0.35)
cue("roof tweet", chirp(), S("free4", 2) + 0.4, 0.5)
cue("holds", sparkle(1.4), W("free4", "holds"), 0.7)
for i, w in enumerate(("pull", "door", "handle")):
    cue("handle " + w, pop(400 + i * 120, 0.12), W("free5", w) + i * 6 * F, 0.9)
    cue("handle clink", clang(0.5, 800), W("free5", w) + i * 6 * F + 0.25, 0.3)
cue("ACHOO", sneeze(), W("free5", "sneeze") + 2 * F, 1.0)
cue("bush", rustle(0.8), W("free5", "sneeze") + 0.8, 1.0)
cue("SMACK", crash(0.4), W("free5", "five") + 6 * F, 0.9)
cue("leo bye", sweep(500, 2400, 1.2) * env(int(1.2 * SR), 0.02, 0.5) * 0.15, W("free5", "five") + 7 * F, 0.8)
cue("leo twinkle", ding(2637, 1.0), en("free6") - 0.8, 0.5)
cue("hug squeeze", creak(0.5, 120, 160), S("free6b", 2), 0.35)
cue("hug warm", shimmer(1.2), S("free6b", 2) + 0.6, 0.5)
cue("cup crash", glass(1.2), W("free7", "cup") + 23 * F, 0.8)
cue("phantom", tape(clang(1.2, 200), 0.6), W("free7", "weight"), 0.4)
cue("lift house", creak(1.4), S("free8", 1), 0.6)
cue("treehouse up", speedup(1.6), S("free8", 1) + 0.1, 0.4)
cue("climb", steps(1.6, 3), W("free8", "climb") - 1.4, 0.5)
cue("YOU CLIMB", sting(1.4), W("free8", "climb"), 0.6)
# --- end
cue("see it", shimmer(1.6), S("end1", 1), 0.6)
cue("everyone vest", clang(1.8, 180), W("end1", "everyone") + 0.1, 0.35)
cue("leo jokes", laugh(1.6), S("end2", 1) + 0.6, 0.45)
cue("not okay", sting(1.4, True), W("end2", "okay") - 0.3, 0.3)
cue("number", ding(880, 1.2), W("end2", "number"), 0.5)
cue("push weight", strain(1.4), st("end3") + 0.4, 0.4)
cue("maths", ding(1318, 0.8), S("end3", 3), 0.5)
cue("rope hand", sparkle(1.6), W("end3", "hand"), 0.7)
cue("weight moves", rumble(1.2), W("end3", "hand") + 0.6, 0.6)
cue("vest out splash", splash(0.9), S("end4", 1) + 0.6, 0.7)
cue("tow end", engine(1.8, 70, 110, 0.9), st("end4") + 0.5, 0.4)
cue("CLUNK", bigthud(1.0), W("end4", "dropped") + 3 * F, 1.2)
cue("clunk ring", clang(1.6, 240), W("end4", "dropped") + 3 * F, 0.8)
cue("comments", pop(700), S("outro", 1), 0.6)
cue("leo returns", sweep(2200, 500, 1.4) * env(int(1.4 * SR), 0.05, 0.1) * 0.14, E("outro", 2) + 10 * F - 1.35, 0.8)
cue("LEO LANDS", bigthud(1.0), E("outro", 2) + 10 * F, 1.2)
cue("end cheer", cheer(2.2), W("outro", "thursday") + 0.4, 0.5)


# ------------------------------------------------------------------ music
# Original score: one theme, from clumsy and heavy to light.
BPM = 112
beat = 60 / BPM
PROG = [(57, [69, 72, 76]), (53, [69, 72, 77]), (48, [67, 72, 76]), (55, [67, 71, 74])]  # Am F C G
MEL = [76, None, 79, 76, 74, None, 72, 74, 76, None, 72, None, 69, None, None, None,
       77, None, 76, 74, 72, None, 74, 76, 79, None, 76, None, 74, None, None, None]


def add(out, x, at):
    s0 = int(at * SR)
    if s0 >= len(out) or s0 < 0:
        return
    x = x[: len(out) - s0]
    out[s0:s0 + len(x)] += x


def lead(f, d, bright=1.0):
    t = t_ax(d)
    v = f * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.2, 0, 1))
    ph = 2 * np.pi * np.cumsum(v) / SR
    s = 2 * ((ph / (2 * np.pi)) % 1) - 1 + 0.5 * np.sign(np.sin(ph * 1.003))
    return lp(s, 1200 + 2200 * bright) * env(len(t), 0.01, min(0.2, d * 0.4)) * 0.18


def keys_(f, d):
    t = t_ax(d)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 3)
    return s * np.exp(-t * 2.5) * 0.2


def sec_pop(t0, t1, out, tempo=1.0, energy=1.0, drums=True, mel=True, brightness=1.0, root_shift=0):
    """The main theme. tempo scales the beat (2 = double-time, 0.5 = half-time)."""
    b8 = beat / 2 / tempo
    k = 0
    t = t0
    while t < t1 - 0.01:
        root, chord = PROG[k % 4]
        for b in range(8):
            at = t + b * b8
            if at >= t1 - 0.05:
                break
            if b % 2 == 0:
                add(out, bass(note_hz(root - 12 + root_shift), b8 * 1.8) * 0.55, at)
            c = chord[b % 3] + root_shift
            add(out, pluck(note_hz(c + 12), b8, 0.5 * brightness) * 0.12 * energy, at)
            m = MEL[(k % 4) * 8 + b]
            if mel and m is not None and energy > 0.5:
                nd = b8 * (2 if MEL[((k % 4) * 8 + b + 1) % 32] is None else 1)
                add(out, lead(note_hz(m + root_shift), nd * 0.95, brightness) * energy, at)
            if drums:
                if b in (0, 4):
                    add(out, kick_d() * 0.5, at)
                if b in (2, 6):
                    add(out, snare_d() * 0.3 * energy, at)
                add(out, hat_d() * 0.12, at + b8 / 2)
        k += 1
        t += 8 * b8


def sec_pad(t0, t1, out, notes, cutoff=900, gain=0.35):
    d = t1 - t0
    if d > 0.1:
        add(out, lp(pad([note_hz(n) for n in notes], d) * gain, cutoff), t0)


def sec_box(t0, t1, out, seq=None, step=1.0, gain=0.14):
    seq = seq or [81, 84, 88, 84, 79, 83, 86, 83, 77, 81, 84, 81, 76, 79, 84, 79]
    t = t0
    i = 0
    while t < t1 - 0.2:
        add(out, musicbox(note_hz(seq[i % len(seq)]), 1.2) * gain, t)
        t += beat * step
        i += 1


def sec_arp(t0, t1, out, rate=4, gain=0.1, notes=(69, 72, 76, 79, 81, 79, 76, 72)):
    t = t0
    i = 0
    while t < t1 - 0.1:
        add(out, keys_(note_hz(notes[i % len(notes)] + 12), 0.4) * gain * 3, t)
        t += beat / rate
        i += 1


def sec_tense(t0, t1, out, pulse=True, rate=1.0):
    d = t1 - t0
    if d <= 0.1:
        return
    add(out, lp(pad([note_hz(n) for n in (45, 52, 53, 57)], d) * 0.4, 650), t0)
    if pulse:
        t = t0
        while t < t1 - 0.1:
            add(out, kick_d() * 0.45, t)
            add(out, bass(note_hz(33), 0.3) * 0.3, t)
            t += beat / rate


def sec_sad(t0, t1, out):
    sec_pad(t0, t1, out, [57, 60, 64, 67], 800, 0.3)
    sec_box(t0, t1, out, [76, 74, 72, 71, 69, 71, 72, 67], step=2.0, gain=0.1)


music = np.zeros(N)

def sec_stomp(t0, t1, out, tempo=1.0, energy=1.0, shift=0):
    """The 'heavy' groove: tuba-like bass, boots for a kick, cheeky plucks."""
    b8 = beat / 2 / tempo
    prog = [(45, [69, 72, 76]), (43, [67, 71, 74]), (41, [65, 69, 72]), (40, [64, 68, 71])]
    lick = [0, None, 1, None, 2, 1, None, 2]
    t, k = t0, 0
    while t < t1 - 0.05:
        root, ch = prog[k % 4]
        for b in range(8):
            at = t + b * b8
            if at >= t1 - 0.1:
                break
            if b in (0, 3, 4):
                add(out, bass(note_hz(root + shift - (5 if b == 4 else 0)), b8 * 1.5) * 0.6, at)
            if b in (0, 4):
                add(out, kick_d() * 0.6, at)
            if b in (2, 6):
                add(out, snare_d() * 0.22 * energy, at)
                add(out, pluck(note_hz(ch[0] + shift), b8 * 0.6, 0.6) * 0.14, at)
            n = lick[(b + k) % 8]
            if n is not None:
                add(out, pluck(note_hz(ch[n] + shift + 12), b8 * 1.2, 0.8) * 0.17 * energy, at)
        t += 8 * b8
        k += 1


def sec_drive(t0, t1, out, tempo=1.25, shift=0, energy=1.0):
    """Rescue ostinato: relentless low eighths with rising arps."""
    b8 = beat / 2 / tempo
    roots = [45, 45, 41, 43]
    t, k = t0, 0
    while t < t1 - 0.05:
        r = roots[k % 4] + shift
        for b in range(8):
            at = t + b * b8
            if at >= t1 - 0.05:
                break
            add(out, bass(note_hz(r), b8 * 0.9) * 0.5, at)
            add(out, pluck(note_hz(r + [24, 31, 36, 39][b % 4]), b8, 0.7) * 0.13 * energy, at)
            if b in (0, 3, 6):
                add(out, kick_d() * 0.55, at)
            if b == 4:
                add(out, snare_d() * 0.3 * energy, at)
        t += 8 * b8
        k += 1


WARM = [60, 64, 67, 72]
music = np.zeros(N)
sec_drive(0, S("hook2", 3) - 0.3, music, 1.1, energy=0.7)
sec_box(st("hook2b"), st("hook3"), music, step=1.0, gain=0.1)
sec_tense(st("hook3"), S("hook3", 3), music, pulse=True)
sec_stomp(S("hook3", 3), st("hook5"), music, 1.1)
sec_drive(st("hook5"), S("hook5", 1) + 1.6, music, 1.2)
sec_pop(st("title"), st("born1"), music, energy=1.0)
sec_box(st("born1"), fr("born2", 50), music, [84, 88, 91, 88, 86, 89, 93, 89], step=0.5, gain=0.12)
sec_pad(st("born1"), fr("born2", 50), music, WARM, 1100, 0.2)
sec_pad(st("born3"), st("born4"), music, [57, 60, 64, 69], 900, 0.3)
sec_box(st("born3"), st("born4"), music, step=1.0, gain=0.1)
sec_stomp(st("born4"), st("born6"), music, 1.1)
sec_tense(st("born6"), S("born6", 1), music, pulse=False)
sec_pop(S("born6", 1), st("one1"), music, energy=0.8, mel=False)
# one: toddling tuba
sec_stomp(st("one1"), S("one4", 2), music, 1.0, 0.9, shift=3)
sec_box(S("one4", 2), L("one4", "mom2")[1], music, step=1.0, gain=0.1)
sec_stomp(st("one5"), st("one6"), music, 1.2, 1.0, shift=3)
sec_tense(st("one6"), st("one7"), music, pulse=True, rate=1.0)
sec_stomp(fr("one7", 40), st("six1"), music, 0.8, 0.7, shift=3)
# six: playground pop
sec_pop(st("six1"), L("six4", "leo1")[1], music, tempo=1.25, energy=0.9, brightness=1.1, root_shift=2)
sec_pad(fr("six5", 0), st("six6"), music, WARM, 1000, 0.25)
sec_box(st("six5"), st("six6"), music, step=2.0, gain=0.1)
sec_arp(st("six6"), st("six7"), music, rate=2, gain=0.08)
sec_pad(st("six6"), st("six7"), music, [57, 64, 69, 72], 1000, 0.25)
sec_stomp(st("six7"), S("six8", 1), music, 1.1, 0.9, shift=2)
sec_pop(st("six9"), st("nine1"), music, tempo=1.25, energy=0.9, root_shift=2)
# nine: science groove
sec_arp(st("nine1"), st("nine4"), music, rate=2, gain=0.08)
sec_stomp(st("nine2"), st("nine4"), music, 1.0, 0.6)
sec_tense(st("nine4"), W("nine4", "look"), music, pulse=True)
sec_stomp(W("nine4", "look"), st("nine5"), music, 0.9, 0.8)
sec_drive(st("nine5"), st("nine5b"), music, 1.1, energy=0.9)
sec_stomp(st("nine5b"), st("pool1"), music, 1.2, 1.0)
# pool: summer, then a slow underwater waltz
sec_pop(st("pool1"), st("pool3"), music, tempo=1.25, energy=1.0, brightness=1.2, root_shift=5)
sec_pad(st("pool3"), st("pool6"), music, [53, 60, 65, 69, 72], 700, 0.35)
sec_arp(S("pool4", 0), st("pool6"), music, rate=2, gain=0.07, notes=(65, 69, 72, 77, 81, 77, 72, 69))
sec_tense(st("pool6"), E("pool6", 1) + 0.4, music, pulse=True, rate=1.5)
sec_box(st("pool7") + 0.5, st("teen1"), music, step=2.0, gain=0.09)
# teen: the low point, and the crater
sec_sad(st("teen1"), st("teen3"), music)
sec_stomp(st("teen3"), st("teen4"), music, 0.7, 0.5)
sec_sad(st("teen4"), st("teen4b"), music)
sec_stomp(st("teen4b"), st("teen5"), music, 0.8, 0.4)
sec_sad(st("teen5"), st("teen6"), music)
sec_drive(st("teen6"), fr("teen7", 34), music, 1.1, energy=0.6)
sec_pad(st("teen8"), st("teen9"), music, [57, 64, 69, 76, 81], 1300, 0.35)
sec_box(st("teen8"), st("teen9"), music, [81, 76, 84, 79], step=2.0, gain=0.1)
sec_pad(st("teen9"), st("teen10"), music, [53, 60, 64, 69], 1200, 0.35)
sec_box(st("teen9"), st("teen10"), music, [77, 81, 84, 81, 79, 76, 72, 76], step=1.0, gain=0.1)
sec_pad(st("teen10"), st("pow1"), music, WARM + [76], 1600, 0.35)
sec_pop(W("teen10", "treehouse"), st("pow1"), music, tempo=0.75, energy=0.7, drums=False, brightness=0.6)
# power: full theme
sec_pop(st("pow1"), st("pow4"), music, tempo=1.25, energy=1.0, brightness=1.2)
sec_drive(st("pow4"), S("pow4", 1), music, 1.3)
sec_stomp(S("pow4", 1), st("pow5b"), music, 1.1, 0.9)
sec_pop(st("pow5b"), W("pow5b", "jump"), music, tempo=1.25, energy=1.0, brightness=1.2, root_shift=2)
sec_pop(W("pow5b", "whole") + 0.5, st("pow6"), music, tempo=1.25, energy=1.0, brightness=1.3, root_shift=2)
sec_arp(st("pow6"), st("pow7"), music, rate=2, gain=0.08)
sec_stomp(st("pow6"), st("pow7"), music, 0.9, 0.5)
# bridge
sec_pad(st("bus1"), st("bus2"), music, [45, 52, 57, 60], 700, 0.35)
sec_drive(W("bus2", "slides"), cr, music, 1.4)
sec_tense(st("bus3"), st("bus5"), music, pulse=True, rate=0.75)
sec_tense(st("bus5"), S("bus5", 2), music, pulse=False)
sec_arp(S("bus5", 2), st("bus6"), music, rate=4, gain=0.08)
sec_drive(S("bus5", 2), st("bus8"), music, 1.35, energy=1.0)
# (bus8: silence before he sits, on purpose)
sec_pad(E("bus8", 0) + 0.8, st("bus10"), music, [57, 60, 64, 69], 1000, 0.3)
sec_pop(st("bus10"), st("bus12"), music, tempo=1.0, energy=0.7, brightness=0.8)
sec_pop(st("bus12"), S("bus12", 2) - 0.1, music, energy=0.9)
sec_tense(st("bus13"), E("bus13", 2), music, pulse=True, rate=1.0)
# river
sec_pad(st("riv2"), st("riv3"), music, [53, 60, 65, 69], 700, 0.35)
sec_tense(st("riv3"), st("riv4"), music, pulse=False)
sec_pad(st("riv4"), st("riv5"), music, [45, 52, 53, 57], 500, 0.35)
sec_pad(st("riv5"), st("riv6"), music, [57, 60, 64, 69, 76], 1300, 0.35)
sec_drive(st("riv6"), S("riv6", 1), music, 1.2, energy=0.7)
sec_sad(S("riv6", 1), st("riv7"), music)
sec_drive(st("riv7"), st("riv8"), music, 1.3, energy=1.1)
sec_pop(st("riv8"), st("riv9"), music, tempo=1.0, energy=0.7, mel=False)
sec_drive(st("riv9"), S("riv9", 3), music, 1.4, energy=1.2)
sec_pad(S("riv9", 3), ck - 0.8, music, [57, 64], 500, 0.2)
# (silence, then the click)
sec_pad(ck + 0.2, st("free1"), music, [48, 55, 60, 64, 67, 72, 76], 1800, 0.45)
sec_box(ck + 0.6, st("free1"), music, [84, 88, 91, 96, 91, 88], step=1.0, gain=0.13)
# free: the theme, airborne
sec_pad(st("free1"), W("free1", "light"), music, WARM, 1400, 0.3)
sec_pop(E("free2", 0) + 4 * F, st("free4"), music, tempo=1.25, energy=1.0, brightness=1.3, root_shift=3)
sec_pad(st("free4"), st("free5"), music, [63, 67, 70, 75], 1500, 0.3)
sec_pop(st("free5"), st("free6b"), music, tempo=1.25, energy=0.9, brightness=1.1, root_shift=3)
sec_pad(st("free6b"), st("free7"), music, WARM, 1300, 0.35)
sec_box(st("free6b"), st("free7"), music, step=1.0, gain=0.11)
sec_sad(st("free7"), st("free8"), music)
sec_pop(st("free8"), st("end1"), music, tempo=1.0, energy=0.9, brightness=1.0)
# ending
sec_pad(st("end1"), st("end3"), music, [53, 60, 64, 69, 72], 1200, 0.35)
sec_box(st("end1"), st("end3"), music, [81, 76, 72, 76, 79, 74, 71, 74], step=1.0, gain=0.1)
sec_pad(st("end3"), S("end3", 4), music, WARM + [76], 1500, 0.35)
sec_pop(S("end3", 4), st("end4"), music, energy=1.0, brightness=1.2)
sec_stomp(st("end4"), W("end4", "dropped"), music, 1.1, 0.9)
sec_pop(st("outro"), TOTAL - 0.3, music, tempo=1.25, energy=1.0, brightness=1.1)
fo = int(3.0 * SR)
music[-fo:] *= np.linspace(1, 0, fo) ** 2

# ------------------------------------------------------------------ mix
voice, vsr = sf.read(os.path.join(ROOT, "public", "heavy", "voice.wav"), dtype="float32")
if voice.ndim > 1:
    voice = voice.mean(axis=1)
if vsr != SR:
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
music_d = norm_rms(music * duck, 0.28 * vr)
sfx_n = norm_rms(sfx * duck ** 0.5, 0.34 * vr)
amb_n = norm_rms(amb * duck ** 0.3, 0.10 * vr)
mix = v + music_d + sfx_n + amb_n
peak = np.abs(mix).max()
if peak > 0.97:
    mix *= 0.97 / peak

out_dir = os.path.join(ROOT, "public", "heavy")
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
