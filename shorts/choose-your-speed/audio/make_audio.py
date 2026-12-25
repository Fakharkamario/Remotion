"""Soundtrack for "What if you could choose your speed every morning?".

Everything is synthesised here (no samples): an original synth-pop score whose mood changes
with each day's speed, plus SFX placed on the narration's word times (slowed-down alarm,
whale-bird, the silent frozen world, the noise rushing back at midnight...).
Writes public/speed/mix_raw.wav (48 kHz stereo) and stems; the final loudness pass
is done with ffmpeg (see README).

    python3 shorts/choose-your-speed/audio/make_audio.py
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

T = json.load(open(os.path.join(ROOT, "src", "videos", "speed", "timing.json")))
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


def day_whoosh(shot):
    cue("day card " + shot, whoosh(0.7), st(shot) - 0.15, 0.7)
    cue("dial click " + shot, tick(), st(shot) + 8 * F, 0.9)
    cue("dial click2 " + shot, tick(), st(shot) + 14 * F, 0.7)
    cue("dial set " + shot, ding(1568, 0.6), st(shot) + 22 * F, 0.5)


# --- ambience beds
bed("frozen hum hook", low_hum, 0, st("hook4"), 1.0)
bed("bedroom morning", lambda d: birds(d, 0.5, 2) + room(d), st("dial1"), st("rules"), 0.8)
bed("bedroom mon", room, st("mon1b"), st("mon2"), 0.8)
bed("school", lambda d: babble(d, 6, 0.6), st("mon5"), st("mon8"), 0.5)
def fit(x, d):
    n = int(d * SR)
    return x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))


bed("kitchen ff", lambda d: fit(tape(babble(d / 2 + 0.2, 6, 1.0), 2.0), d), st("tue1b"), st("tue2"), 0.6)
bed("city tue", city, st("tue2"), st("tue3"), 0.8)
bed("school tue", lambda d: babble(d, 6, 0.5), st("tue3"), st("tue5"), 0.5)
bed("rain deep", lambda d: lp(rain(d), 1500), st("wed3"), st("wed4"), 0.8)
bed("city wed", lambda d: lp(city(d), 600) + wind(d, 0.6), st("wed4"), st("wed4b"), 0.8)
bed("park wed", lambda d: lp(birds(d, 0.3, 4), 1200), st("wed5"), st("wed7"), 0.5)
bed("night wed", crickets, st("wed7"), st("thu1"), 0.8)
bed("time lapse", time_lapse, st("thu1b"), st("thu5"), 1.0)
bed("night thu", crickets, st("thu5"), st("thu6"), 0.8)
bed("frozen hum fri", low_hum, st("fri1b"), st("fri10") + 3.5, 1.0)
bed("city back", lambda d: city(d, 1.2) + birds(d, 0.7, 7) + babble(d, 8, 0.6), W("fri10", "noise"), st("sat1"), 1.0)
bed("party", lambda d: babble(d, 10, 0.9), st("sat1"), st("sat4"), 0.7)
bed("sunday room", lambda d: room(d) + birds(d, 0.4, 9), st("sun1"), st("sun3"), 0.7)

# --- hook (100x frozen kitchen)
cue("deep heartbeat", tape(heartbeat(2.0), 0.6), 0.1, 0.5)
cue("glass ring", ding(2637, 2.0), S("hook", 1), 0.25)
cue("sting full speed", sting(1.0), S("hook", 2), 0.5)
cue("steps frozen", steps(4.0, 2.2), st("hook2") + 0.2, 0.4)
cue("whoosh 100x", whoosh(0.6), W("hook2", "hundred") - 0.3, 0.6)
cue("clock tick 1", tick(), st("hook3") + 0.5, 0.6)
for k in range(1, 4):
    cue("clock tick", tick(), st("hook3") + 0.5 + k, 0.5)
cue("catch glass", whoosh(0.4), S("hook3", 1) + 18 * F - 0.2, 0.6)
cue("clink saved", ding(2093, 0.6), S("hook3", 1) + 42 * F, 0.5)
# hook4 dial stages
cue("dial 2", tick(), S("hook4", 1) - 0.05, 0.8)
cue("zip 2", speedup(0.5), S("hook4", 1) + 0.1, 0.5)
cue("dial half", tick(), S("hook4", 2) - 0.05, 0.8)
cue("slow half", slowdown(0.8), S("hook4", 2) + 0.1, 0.5)
cue("dial 100", tick(), S("hook4", 3) - 0.05, 0.8)
cue("wind 100", wind(1.8, 1.4), S("hook4", 3) + 0.1, 0.6)
cue("sparkle super", sparkle(1.0), S("hook4", 4), 0.5)
cue("crack ruin", crash(0.9), S("hook4", 6) + 6 * F, 0.6)
cue("sting ruin", sting(1.2, True), S("hook4", 6) + 6 * F, 0.5)
# title
cue("title whoosh", whoosh(0.8), st("title") - 0.2, 0.8)
cue("title pop", pop(600), W("title", "choose"), 0.6)
cue("title pop2", pop(800), W("title", "morning"), 0.6)
# dial
cue("alarm 7am", alarm(1.0), S("dial1", 1), 0.35)
cue("yawn", lp(sweep(300, 180, 1.0, "saw"), 800) * env(int(1.0 * SR), 0.2, 0.4) * 0.12, S("dial1", 1) + 1.2, 0.6)
cue("dial reveal", sparkle(1.2), S("dial1", 2), 0.6)
cue("no box", boing(0.3), S("dial1", 3), 0.3)
cue("no instructions", boing(0.3), S("dial1", 4), 0.3)
cue("sticky note", rustle(0.3), S("dial1", 5), 0.6)
cue("midnight dong", ding(523, 1.6), S("dial2", 1) + 0.3, 0.4)
for i in (1, 2, 3):
    cue(f"rule {i} pop", pop(500 + i * 100), S("rules", i), 0.6)
cue("just me", ding(1760, 0.6), S("rules", 4), 0.4)
cue("dial turn 2", tick(), st("rules2") + 12 * F, 0.9)
cue("dial set 2", ding(1568, 0.6), st("rules2") + 30 * F, 0.5)
# monday 2x
day_whoosh("mon1")
cue("SLOW ALARM", tape(alarm(2.2), 0.45), E("mon1b", 2) + 0.05, 0.8)
cue("brush fast", tape(bp(noise(1.5), 2000, 7000) * np.abs(np.sin(2 * np.pi * 4 * t_ax(1.5))) * 0.3, 2.0), st("mon2") + 0.3, 0.6)
cue("shower", bp(noise(2.0), 2500, 9000) * env(int(2.0 * SR), 0.1, 0.4) * 0.4, S("mon2", 1), 0.6)
cue("eat fast", np.concatenate([chomp() for _ in range(6)]), S("mon2", 2) + 0.6, 0.5)
cue("slow alarm 2", tape(alarm(1.2), 0.45), S("mon2", 2) + 1.4, 0.35)
cue("door", thud(0.3), S("mon3", 0) + 0.2, 0.5)
cue("bubbles", bp(noise(1.6), 300, 1200) * (np.sin(2 * np.pi * 6 * t_ax(1.6)) > 0.6) * 0.3, S("mon3", 2) + 0.5, 0.5)
cue("zip past mom", whoosh(0.4), L("mon3", "you1")[1] - 0.1, 0.7)
cue("door slam", thud(0.3), L("mon3", "you1")[1] + 0.25, 0.5)
cue("gears", ticks(12, 0.06, 0.5), S("mon4", 2), 0.6)
cue("fly", buzzfly(2.5), S("mon4", 3) + 0.4, 0.6)
cue("fly big", buzzfly(8.0, 150), st("mon4b") + 0.1, 0.6)
cue("slow swat", tape(whoosh(0.6), 0.35), S("mon4b", 2) + 0.5, 0.7)
cue("pencil", scribble(1.6), st("mon5") + 0.3, 0.6)
cue("A+", ding(2093, 0.8), S("mon5", 1) + 40 * F, 0.5)
for k in range(3):
    cue("slow ball", tape(whoosh(0.5), 0.5), st("mon6") + 0.2 + k * 1.0, 0.4)
cue("balloon squeak", sweep(900, 1300, 0.25) * 0.15, S("mon6", 2) + 0.3, 0.5)
cue("ooops slow", tape(giggle(0.5), 0.5), S("mon6b", 1) + 70 * F, 0.4)
cue("ninja dash", whoosh(0.35), S("mon6b", 1) + 128 * F, 0.8)
cue("catch", pop(500), S("mon6b", 1) + 150 * F, 0.8)
cue("ninja sting", sparkle(0.8), S("mon6b", 2), 0.6)
cue("stomach growl", tape(growl(0.9), 1.6), S("mon7", 0) + 0.6, 0.5)
cue("energy drain", slowdown(1.4), S("mon7", 1) + 0.6, 0.4)
for i in range(6):
    cue(f"food {i}", pop(500 + i * 90), S("mon7", 2 + i), 0.6)
    cue(f"chomp {i}", chomp(), S("mon7", 2 + i) + 0.5, 0.5)
cue("calendar flip", ticks(6, 0.08, 0.5), S("mon8", 1) + 0.6, 0.5)
cue("tired sigh", lp(noise(0.8), 900) * env(int(0.8 * SR), 0.2, 0.4) * 0.3, S("mon8", 4), 0.6)
# tuesday 0.5x
cue("dial back", tick(), st("tue1") + 1.4, 0.8)
cue("tue card", whoosh(0.7), S("tue1", 1) - 0.4, 0.7)
cue("tue dial set", ding(1318, 0.6), S("tue1", 1) + 14 * F, 0.5)
cue("zip mom", tape(whoosh(0.5), 1.8), st("tue1b") + 0.4, 0.5)
cue("zip dad", tape(whoosh(0.5), 1.8), st("tue1b") + 1.6, 0.5)
cue("zip mom2", tape(whoosh(0.5), 1.8), st("tue1b") + 3.0, 0.5)
cue("bus 1", whoosh(0.4) + engine(0.4, 90, 120), S("tue2", 0) + 6 * F, 0.8)
cue("bus 2", whoosh(0.4) + engine(0.4, 90, 120), S("tue2", 1) + 4 * F, 0.8)
cue("clock spin", ticks(30, 0.05, 0.5), S("tue3", 2) + 0.4, 0.5)
cue("kick", thud(0.2), S("tue4", 1) + 20 * F, 0.8)
cue("goal", cheer(1.2), S("tue4", 1) + 30 * F, 0.5)
cue("lunch bell", bell(1.2), S("tue4", 2) + 60 * F, 0.4)
cue("film zip", whoosh(0.6, False), S("tue5", 2), 0.6)
for i in range(7):
    cue("same day", pop(420, 0.06), S("tue6", 1) + 20 * F + i * 8 * F, 0.4)
cue("vanish", slowdown(1.2), S("tue6", 2) + 0.6, 0.4)
cue("dial go big", tick(), S("tue7", 1), 0.8)
cue("go big sting", sparkle(1.0), W("tue7", "big"), 0.5)
# wednesday 10x
day_whoosh("wed1")
cue("deep world", tape(babble(1.5, 6, 1.0), 0.25), S("wed1b", 1), 0.4)
cue("deep birds", tape(birds(1.2, 1.5, 3) * 3, 0.15), S("wed1b", 3) + 0.4, 0.8)
cue("WHALE", whale(3.0), S("wed1b", 4) + 0.3, 0.6)
cue("wave fast", tone(660, 2.5) * env(int(2.5 * SR), 0.1, 0.4) * 0.05, S("wed2", 0) + 1.2, 0.6)
cue("wave slow", tone(66, 2.5) * env(int(2.5 * SR), 0.1, 0.4) * 0.2, S("wed2", 1) + 1.6, 0.6)
cue("snowflake drift", shimmer(1.2), S("wed3", 3), 0.4)
cue("steps dry", steps(3.0, 3), st("wed3b") + 0.2, 0.4)
cue("ding dry", ding(1760, 0.6), S("wed3b", 1), 0.4)
cue("car pass", engine(2.0, 70, 90, 0.8), S("wed4", 1) - 0.4, 0.5)
cue("single TICK", tape(tick(), 0.5), S("wed4b", 1) + 0.1, 1.0)
cue("scribble fast", tape(scribble(2.0), 2.0), S("wed4b", 1) + 0.4, 0.6)
cue("TICK 2", tape(tick(), 0.5), S("wed4b", 1) + 60 * F, 1.0)
cue("month", sparkle(0.8), S("wed4b", 2), 0.5)
cue("mosquito", buzzfly(2.4, 900) * 0.6, S("wed5", 2) - 0.1, 0.6)
cue("hic 1", hiccup(), S("wed5", 2) + 1.0, 0.7)
cue("hic 2", hiccup(), S("wed5", 2) + 2.3, 0.7)
cue("bar grows", speedup(1.6), S("wed6", 1) + 1.3, 0.4)
cue("lonely sting", sting(1.2, True), S("wed6", 3), 0.4)
cue("cal flip wed", ticks(7, 0.45, 0.4), st("wed7") + 0.1, 0.5)
cue("dial slow", tick(), S("wed7", 1), 0.8)
# thursday 0.01x
day_whoosh("thu1")
cue("clock zoom", ticks(40, 0.04, 0.4), S("thu1b", 1) + 0.4, 0.5)
cue("morning gone", sting(0.8), S("thu1b", 2), 0.4)
cue("light trails", whoosh(2.0) * 0.5, S("thu2", 1), 0.5)
cue("ghosts", tape(babble(2.0, 8, 1.0), 4.0), S("thu2", 2) + 0.2, 0.4)
cue("moon pop", boing(0.5), S("thu2b", 0) + 0.3, 0.3)
cue("plant grow", speedup(1.5), st("thu3") + 0.4, 0.4)
cue("ice melt", slowdown(1.2), S("thu3", 1) + 0.6, 0.4)
cue("night falls", sweep(800, 200, 1.5) * env(int(1.5 * SR), 0.2, 0.5) * 0.12, S("thu4", 2), 0.5)
cue("wonder", shimmer(1.4), W("thu4b", "beautiful"), 0.4)
cue("phone buzz", buzz_phone(2.2), S("thu5", 0) + 2.0, 0.8)
for i in range(14):
    cue("msg", blip(1200 + (i % 4) * 150), S("thu5", 1) - 1.6 + i * 0.12, 0.5)
for i in (2, 3, 4, 5):
    cue(f"msg big {i}", pop(500 + i * 60), S("thu5", i), 0.5)
cue("sad shoes", sting(1.0, True), S("thu5b", 1), 0.4)
cue("crank 100", speedup(0.8), S("thu6", 1) + 10 * F, 0.6)
cue("thunk 100", thud(0.4), S("thu6", 1) + 34 * F, 0.8)
# friday 100x
day_whoosh("fri1")
cue("rewind", rewind(0.7), st("fri1b"), 0.6)
cue("frozen chime", shimmer(1.2) * 0.5, S("fri2", 2), 0.4)
cue("mute", tape(ding(880, 0.8), 0.3), S("fri3", 0), 0.3)
cue("wind wall", wind(4.5, 1.6), S("fri4", 3) - 0.3, 0.7)
cue("hoodie flap", bp(noise(2.2), 200, 1500) * (np.sin(2 * np.pi * 9 * t_ax(2.2)) > 0) * 0.5, S("fri4", 4), 0.5)
cue("careful steps", steps(3.2, 1.0), st("fri4b") + 0.2, 0.5)
cue("toss", whoosh(0.3), S("fri4c", 1) + 30 * F, 0.5)
cue("CRASH glass", glass(1.4), S("fri4c", 5) + 30 * F, 0.8)
cue("danger sting", sting(1.2, True), S("fri4c", 7), 0.5)
cue("tension", heartbeat(4.0), S("fri5", 1), 0.5)
cue("run over", steps(1.5, 6), S("fri6", 1), 0.5)
cue("stop", tape(whoosh(0.4, False), 0.7), S("fri6", 2), 0.6)
cue("imagine crash", crash(0.6), S("fri6", 3) + 30 * F, 0.4)
cue("strain", strain(4.0), S("fri7", 1), 0.6)
cue("clock tick fri", ticks(8, 0.4, 0.5), S("fri7", 3), 0.4)
cue("truck passes", engine(2.6, 50, 45, 1.2), st("fri7b") - 0.1, 0.7)
cue("truck whoosh", whoosh(0.8), st("fri7b") + 0.3, 0.6)
cue("stomach fri", growl(1.2), S("fri8", 1) + 0.2, 0.5)
cue("days count", ticks(30, 0.05, 0.4), S("fri8", 3) + 0.2, 0.5)
for i in range(5):
    cue("vend eat", chomp(), st("fri8b") + 0.3 + i * 0.35, 0.5)
cue("snore", snore(2.0), S("fri8b", 1), 0.6)
cue("still 1015", sting(0.8, True), S("fri8b", 2) + 0.4, 0.4)
cue("chirp 1", chirp(), S("fri9", 1) + 0.0, 0.8)
cue("chirp 2", chirp(3600), S("fri9", 1) + 1.0, 0.8)
cue("dog whine", dog_whine(0.8), S("fri9", 2) + 0.6, 0.6)
cue("lonely", sting(1.4, True), W("fri9b", "loneliest"), 0.4)
cue("midnight dong fri", ding(392, 2.5), S("fri10", 0) + 0.3, 0.5)
cue("RUSH back", speedup(1.0), W("fri10", "noise") - 0.6, 0.8)
cue("vroom", engine(1.4, 60, 110, 1.2), S("fri10", 2), 0.7)
cue("tweet", birds(1.0, 4, 11) * 4, S("fri10", 3), 0.8)
cue("laughing", laugh(1.6), S("fri10", 4), 0.6)
# saturday
cue("dial 2 sat", tick(), S("sat1", 2) + 6 * F, 0.8)
cue("candles out", flame_out(), st("sat1b") + 38 * F, 0.8)
cue("dash candles", whoosh(0.3), st("sat1b") + 24 * F, 0.6)
cue("huh", tape(sweep(300, 500, 0.4) * 0.2, 0.5), S("sat1b", 1), 0.5)
cue("song slow", tape(silbo([523, 523, 587, 523, 698, 659], 0.4), 0.5), st("sat2") + 0.3, 0.4)
cue("song fast", tape(silbo([523, 523, 587, 523, 698, 659, 523, 523, 587, 523, 784, 698], 0.3), 2.0), S("sat2", 1), 0.5)
cue("crickets joke", crickets(2.0) * 5, S("sat3", 0) + 2.5, 0.6)
cue("camera", shutter(), S("sat3", 2) - 0.2, 0.9)
cue("alone sting", sting(1.4, True), S("sat4", 4), 0.4)
# sunday
cue("dial 1", tick(), S("sun1", 2) - 0.1, 0.9)
cue("dial 1 set", sparkle(0.8), S("sun1", 2) + 0.3, 0.5)
cue("laugh all", laugh(2.2), S("sun2", 4) + 1.0, 0.6)
cue("warm", shimmer(1.2), W("sun3", "together") - 0.2, 0.4)
# ranking + end
for i in range(1, 6):
    cue(f"rank {i}", pop(500 + i * 80), S("rank", i), 0.6)
cue("hero sting", sparkle(1.0), S("rank", 5) + 0.6, 0.5)
cue("growl rank", growl(0.8), S("rank", 6) + 1.0, 0.4)
cue("alarm monday", alarm(1.2), st("end1") + 0.3, 0.3)
cue("tempting", ding(1568, 0.6), S("end1", 4), 0.5)
cue("comment pop", pop(700), S("outro", 1), 0.6)
for i in range(8):
    cue("snack thud", thud(0.15), S("outro", 3) + 0.4 + i * 0.18, 0.3)


# ------------------------------------------------------------------ music
# Original synth-pop score. One theme, re-coloured per speed.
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
# opening: the frozen world, then the theme
sec_pad(0, st("hook4"), music, [69, 76, 81, 84], 1400, 0.25)
sec_box(0.3, st("hook4"), music, step=2.0, gain=0.09)
sec_pop(st("hook4"), S("hook4", 6), music, energy=0.8)
sec_tense(S("hook4", 6), st("title"), music, pulse=False)
sec_pop(st("title"), st("dial1"), music, energy=1.0)
sec_box(st("dial1"), st("rules"), music, step=1.0, gain=0.12)
sec_pad(st("dial1"), st("rules"), music, [57, 64, 69, 72], 900, 0.2)
sec_pop(st("rules"), st("mon1"), music, energy=0.6, drums=True, mel=False)
# monday 2x: bright double-time
sec_pop(st("mon1"), st("mon3"), music, tempo=1.5, energy=1.0, brightness=1.2)
sec_pop(st("mon3"), st("mon4"), music, tempo=0.5, energy=0.5, mel=False, brightness=0.4)   # underwater
sec_pop(st("mon4"), st("mon7"), music, tempo=1.5, energy=0.9, brightness=1.1)
sec_pop(st("mon7"), st("mon8"), music, tempo=1.5, energy=0.8, mel=False)
sec_pad(st("mon8"), st("tue1"), music, [57, 64, 69, 72], 900, 0.25)
# tuesday 0.5x: lazy half-time, sleepy
sec_pop(st("tue1"), st("tue5"), music, tempo=0.75, energy=0.7, brightness=0.6, root_shift=-2)
sec_pad(st("tue5"), st("tue7"), music, [55, 62, 67, 70], 700, 0.3)
sec_box(st("tue6"), st("tue7"), music, step=2.0, gain=0.08)
sec_pop(st("tue7"), st("wed1b"), music, energy=1.0)
# wednesday 10x: deep and dreamy
sec_pad(st("wed1b"), st("wed3"), music, [33, 40, 45, 48], 400, 0.45)
sec_pad(st("wed3"), st("wed4"), music, [57, 64, 69, 72], 900, 0.3)
sec_box(st("wed3"), st("wed4"), music, step=3.0, gain=0.1)
sec_pop(st("wed4"), st("wed5"), music, tempo=1.0, energy=0.8, brightness=0.8)
sec_pop(st("wed5"), st("wed6"), music, tempo=0.5, energy=0.5, mel=False, brightness=0.5)
sec_sad(st("wed6"), st("wed7"), music)
sec_pad(st("wed7"), st("thu1"), music, [45, 52, 57, 60], 700, 0.3)
# thursday 0.01x: time-lapse arps
sec_arp(st("thu1b"), st("thu4b"), music, rate=4, gain=0.08)
sec_pad(st("thu1b"), st("thu4b"), music, [57, 64, 69, 76], 1200, 0.22)
sec_pad(st("thu4b"), st("thu5"), music, [60, 67, 72, 76, 79], 1600, 0.35)
sec_box(st("thu4b"), st("thu5"), music, step=1.0, gain=0.12)
sec_tense(st("thu5"), st("thu5b"), music, pulse=True, rate=2.0)
sec_sad(st("thu5b"), st("thu6"), music)
sec_pop(st("thu6"), st("fri1b"), music, tempo=1.0, energy=1.0)
# friday 100x: the frozen world is nearly silent (music only, thin)
sec_pad(st("fri1b"), st("fri3"), music, [69, 76, 81, 84], 1400, 0.2)
sec_box(st("fri2"), st("fri3"), music, step=2.0, gain=0.07)
# fri3: silence on purpose
sec_tense(st("fri4"), st("fri4b"), music, pulse=False)
sec_tense(st("fri4c"), st("fri5"), music, pulse=False)
sec_tense(st("fri5"), st("fri7b"), music, pulse=True, rate=0.5)
sec_pad(st("fri7b"), st("fri8"), music, [60, 64, 67, 72], 1200, 0.3)
sec_pop(st("fri8"), st("fri9"), music, tempo=0.5, energy=0.4, mel=False, brightness=0.4)
sec_sad(st("fri9"), st("fri10"), music)
sec_pad(st("fri10"), W("fri10", "noise"), music, [57, 64, 69], 700, 0.25)
sec_pop(W("fri10", "noise"), st("sat1"), music, energy=1.0, brightness=1.1)
# saturday party
sec_pop(st("sat1"), st("sat4"), music, tempo=1.5, energy=0.9, brightness=1.1, root_shift=2)
sec_sad(st("sat4"), st("sun1"), music)
# sunday warm
sec_pad(st("sun1"), st("sun3"), music, [60, 64, 67, 72], 1200, 0.3)
sec_box(st("sun1"), st("sun3"), music, [84, 79, 76, 79, 81, 77, 74, 77], step=1.0, gain=0.11)
sec_pop(st("sun2") + 4.0, st("sun3"), music, tempo=1.0, energy=0.6, drums=False, mel=True, brightness=0.7)
sec_pad(st("sun3"), st("rank"), music, [60, 64, 67, 72, 76], 1400, 0.35)
sec_pop(st("rank"), st("end1"), music, energy=0.9)
sec_box(st("end1"), st("outro"), music, step=1.0, gain=0.11)
sec_pop(st("outro"), TOTAL - 0.3, music, energy=1.0)
fo = int(3.0 * SR)
music[-fo:] *= np.linspace(1, 0, fo) ** 2

# ------------------------------------------------------------------ mix
voice, vsr = sf.read(os.path.join(ROOT, "public", "speed", "voice.wav"), dtype="float32")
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

out_dir = os.path.join(ROOT, "public", "speed")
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
