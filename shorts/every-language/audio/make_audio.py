"""Soundtrack for "What if you understood every language in the world?".

Everything is synthesised here (no samples): an original score that changes mood with
the story (wonder, upbeat, tense, island, tender, mysterious, music box), plus SFX placed
on the narration's word times. Writes public/lang/mix_raw.wav (48 kHz stereo) and stems;
the final loudness pass is done with ffmpeg (see README).

    python3 shorts/every-language/audio/make_audio.py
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

T = json.load(open(os.path.join(ROOT, "src", "videos", "lang", "timing.json")))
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


# ------------------------------------------------------------------ placement
sfx = np.zeros(N)
cues = []


def cue(name, x, at, gain=1.0):
    s0 = int(max(0, at) * SR)
    if s0 >= N:
        return
    x = np.asarray(x)[: N - s0]
    sfx[s0:s0 + len(x)] += x * gain
    cues.append((round(at, 2), name))


def tr(shot, lid, delay_frames, gain=0.6):
    """Translation shimmer when a TBubble translates."""
    a, _ = L(shot, lid)
    cue("shimmer " + lid, shimmer(), a + delay_frames * F - 0.05, gain)


# hook
cue("sparkle wake", sparkle(0.6), 44 * F, 0.5)
cue("whoosh to planet", whoosh(0.8), S("hook", 1) - 0.45, 1.0)
cue("pop hello", pop(700), S("hook", 2), 0.6)
cue("pop hola", pop(850), S("hook", 3), 0.6)
for i in range(20):
    cue("pop swarm", pop(600 + i * 60, 0.08), S("hook", 4) + i * 2.2 * F, 0.35)
cue("shimmer all", shimmer(1.2), S("hook", 4) - 0.1, 0.7)
cue("boom title", boom(), S("hook", 5), 0.6)
# hook2
cue("sparkles", sparkle(), st("hook2") + 0.1, 0.5)
cue("record scratch", sweep(900, 200, 0.35, "saw") * env(int(0.35 * SR), 0.005, 0.1) * 0.25, S("hook2", 1) - 0.05, 0.9)
cue("sting", sting(1.0, True), S("hook2", 2), 0.6)
for i in range(6):
    cue("pop tangle", pop(500 + i * 90, 0.08), S("hook2", 2) + i * 3 * F, 0.3)
# bus1
cue("pop tuesday", pop(600), st("bus1") + 0.15, 0.6)
cue("brushing", bp(noise(3.0), 2000, 7000) * (np.sin(2 * np.pi * 6.7 * t_ax(3.0)) > 0) * 0.2, st("bus1") + 0.5, 0.7)
cue("splat paste", splat(0.3), st("bus1") + 50 * F, 0.5)
cue("bus engine", engine(en("bus3") - W("bus1", "catch"), 52, 52, 0.6), W("bus1", "catch"), 0.5)
cue("whoosh to bus", whoosh(0.5), W("bus1", "catch") - 0.2, 0.7)
cue("steps tourists", steps(1.6, 3.5), S("bus1", 2), 0.6)
cue("pop italian", pop(650), S("bus1", 3), 0.6)
# bus2
tr("bus2", "it1", 46)
tr("bus2", "it2", 20)
cue("whoosh close", whoosh(0.5), S("bus2", 2) - 0.25, 0.8)
cue("sparkle understand", sparkle(1.0), E("bus2", 2) - 1.4, 0.7)
cue("boom word", boom(0.6), S("bus2", 3) + 0.2, 0.5)
# bus3
cue("wipe", bp(noise(0.3), 1500, 5000) * env(int(0.3 * SR), 0.02, 0.1) * 0.3, st("bus3") + 8 * F, 0.8)
cue("whoosh turn", whoosh(0.4), st("bus3") + 38 * F, 0.6)
cue("shimmer grazie", shimmer(), st("bus3") + 70 * F, 0.6)
cue("ding perfect", ding(1568, 0.8), S("bus3", 1), 0.6)
cue("pop zero", pop(400), S("bus3", 2), 0.7)
cue("boing zero", boing(), S("bus3", 2) + 40 * F, 0.6)
tr("bus3", "it3", 18, 0.5)
# walk1
cue("city", babble(en("walk1") - st("walk1"), 5, 0.6) + lp(noise(en("walk1") - st("walk1")), 300) * 0.05, st("walk1"), 0.7)
cue("steps run", steps(3.0, 7), S("walk1", 1), 0.6)
tr("walk1", "hi1", 40)
cue("pop pajamas", pop(500), S("walk1", 4) + 10 * F, 0.7)
# walk2
for i, at in enumerate([st("walk2"), S("walk2", 1) - 4 * F, S("walk2", 2) - 4 * F]):
    cue("whoosh insert", whoosh(0.4), at - 0.1, 0.6)
    cue("shimmer sign", shimmer(), at + 14 * F, 0.6)
cue("flip signs", ticks(14, 0.03), S("walk2", 4) - 0.2, 0.8)
cue("pop english", pop(700), S("walk2", 4) + 6 * F, 0.6)
# facts
cue("whoosh space", whoosh(0.7), st("fact1") - 0.2, 0.8)
cue("counter", np.concatenate([np.pad(tick(), (0, int(0.06 * SR))) for _ in range(14)]), W("fact1", "seven"), 0.5)
cue("ding 7000", ding(1760, 1.0), W("fact1", "seven") + 1.3, 0.6)
cue("whoosh png", whoosh(0.6), st("fact2") - 0.15, 0.7)
for i in range(12):
    cue("pop dots", pop(800 + i * 50, 0.06), st("fact2") + (20 + i * 4) * F, 0.25)
cue("ding crown", ding(2093, 0.9), S("fact2", 1), 0.6)
cue("whoosh bars", whoosh(0.6), st("fact3") - 0.15, 0.7)
cue("rise bar", speedup(1.2), S("fact3", 1) + 0.3, 0.4)
cue("ding billion", ding(1568, 1.0), W("fact3", "billion"), 0.6)
# fr1
cue("crickets", crickets(L("fr1", "fr1")[0] - S("fr1", 1) - 1.4) * 6, S("fr1", 1) + 1.6, 1.0)
tr("fr1", "fr1", 30)
# fr2
cue("pop hand", pop(600), st("fr2") + 4 * F, 0.6)
cue("clock", np.concatenate([np.pad(tick(), (0, int(0.2 * SR))) for _ in range(12)]), st("fr2") + 1.0, 0.5)
cue("ding grammar", ding(1568, 0.7), S("fr2", 1), 0.6)
cue("ding accent", ding(2093, 0.7), S("fr2", 2), 0.6)
cue("laugh", laugh(1.8), S("fr2", 3) + 0.5, 0.8)
tr("fr2", "fr2", 18)
cue("chair creak", sweep(300, 180, 0.5, "saw") * env(int(0.5 * SR), 0.02, 0.2) * 0.12, S("fr2", 5) + 0.2, 0.8)
cue("thud sit", thud(), S("fr2", 5) + 0.6, 0.6)
# lucia
cue("pop lucia", pop(500), S("lucia1", 1), 0.6)
cue("plane small", whoosh(1.2, amt=0.5), S("lucia1", 2) + 0.3, 0.5)
cue("cafeteria", babble(en("lucia2") - st("lucia2"), 6, 0.5), st("lucia2"), 0.6)
cue("steps you", steps(1.5, 3.5), S("lucia2", 1), 0.5)
tr("lucia2", "es1", 40)
cue("sparkle smile", sparkle(1.0), st("lucia3") + 0.4, 0.6)
cue("pop friend", pop(700), S("lucia3", 1) + 1.0, 0.6)
# words
cue("book open", whoosh(0.5, amt=0.6), st("words1") + 0.3, 0.6)
for i in range(10):
    cue("pop word", pop(700 + i * 70, 0.08), st("words1") + (30 + i * 9) * F, 0.35)
for i in range(8):
    cue("book thud", thud(0.15), st("words2") + i * 0.2, 0.3)
cue("stamp", thud(0.3), S("words2", 1) + 8 * F, 0.9)
for i in range(4):
    cue("chomp", chomp(), st("words3") + 0.5 + i * 0.7, 0.6)
cue("pop bacon", pop(450), W("words3", "bacon") - 0.1, 0.6)
cue("scale", sweep(200, 600, 1.2) * env(int(1.2 * SR), 0.02, 0.3) * 0.15, W("words3", "weight"), 0.8)
cue("fire crackle", hp(noise(en("words4") - st("words4")), 3000) * (rng.random(int((en("words4") - st("words4")) * SR)) > 0.985) * 0.4, st("words4"), 0.6)
cue("ding hygge", ding(1046, 1.2), st("words4") + 0.15, 0.4)
cue("pop babble", pop(600), st("words5") + 0.15, 0.5)
cue("boing confused", boing(), S("words5", 1) + 0.2, 0.7)
# directions
cue("whoosh map", whoosh(0.6), st("dir1") - 0.15, 0.7)
cue("pin", pop(900), st("dir1") + 1.0, 0.6)
cue("buzz no", buzz(0.5) * 4, S("dir1", 1) + 0.7, 0.6)
cue("compass spin", np.concatenate([np.pad(tick(), (0, int(0.03 * SR))) for _ in range(14)]), S("dir1", 2) - 0.1, 0.6)
cue("ant steps", np.concatenate([np.pad(tick() * 0.4, (0, int(0.1 * SR))) for _ in range(30)]), st("dir2"), 0.5)
cue("ding sw", ding(1760, 0.8), W("dir2", "south-west"), 0.6)
cue("whistle pe", whistle(0.6), S("dir3", 1) + 0.4, 0.7)
cue("stampede", steps(3.0, 12), S("dir3", 2) - 0.1, 0.8)
cue("screams", laugh(2.0), S("dir3", 2), 0.6)
# restaurant
cue("restaurant", babble(en("rest2") - st("rest1"), 8, 0.5), st("rest1"), 0.6)
tr("rest1", "hi2", 50)
tr("rest1", "hi3", 40)
cue("shimmer thanks", shimmer(), st("rest2") + 26 * F, 0.6)
cue("freeze", sweep(3000, 4000, 0.6) * env(int(0.6 * SR), 0.01, 0.4) * 0.1 + sparkle(0.6) * 0.5, S("rest2", 1), 0.8)
cue("steps waiters", steps(1.0, 3.5), S("rest2", 2), 0.5)
cue("ding dessert", ding(1568, 1.0), S("rest2", 2) + 1.0, 0.6)
# fame
for k in (0.4, 0.9, 1.3):
    cue("shutter", shutter(), st("fame1") + k, 0.6)
for i in range(16):
    cue("ping view", pop(900 + i * 60, 0.07), S("fame1", 1) + 0.2 + i * 0.13, 0.35)
cue("sparkle viral", sparkle(), W("fame1", "million"), 0.6)
for w in ("brazil", "japan", "egypt"):
    cue("tv on " + w, whoosh(0.35), W("fame2", w) - 0.2, 0.7)
    cue("pop tv", pop(600), W("fame2", w) - 0.05, 0.5)
cue("paper", bp(noise(0.5), 2000, 7000) * env(int(0.5 * SR), 0.05, 0.2) * 0.3, st("fame3") + 0.6, 0.8)
cue("stamp offer", thud(0.3), st("fame3") + 50 * F, 0.9)
cue("shimmer recipe", shimmer(), W("fame3", "recipes"), 0.6)
# overload
cue("thunder", lp(noise(2.5), 250) * np.exp(-t_ax(2.5) * 1.5) * 1.6, S("over1", 1) + 0.15, 0.9)
cue("boom wrong", boom(1.0), S("over1", 1) + 0.15, 0.6)
cue("city crowd", babble(S("over2", 5) - st("over2"), 10, 1.0), st("over2"), 0.8)
for i in range(10):
    cue("pop gossip", pop(500 + i * 50, 0.07), S("over2", 1) - 1.0 + i * 14 * F, 0.3)
cue("heart break", crash(0.6) * 0.5, S("over2", 5) + 0.7, 0.6)
cue("gasp bday", sting(0.8, True), S("over2", 6) + 0.3, 0.5)
cue("womp shoes", sweep(220, 110, 0.8, "saw") * env(int(0.8 * SR), 0.02, 0.3) * 0.2, S("over2", 7) + 1.0, 0.8)
cue("overload babble", babble(en("over3") - st("over3"), 14, 1.6), st("over3"), 0.9)
cue("static", static(en("over3") - S("over3", 2), 1.4), S("over3", 2), 0.8)
cue("switch broken", thud(0.15), S("over3", 1) + 0.1, 0.8)
# la gomera
cue("plane", plane(en("gom1") - S("gom1", 1)), S("gom1", 1), 0.7)
cue("pop gomera", pop(600), W("gom1", "gomera"), 0.6)
cue("waves", lp(noise(en("gom1") - S("gom1", 1)), 600) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t_ax(en("gom1") - S("gom1", 1)))) * 0.15, S("gom1", 1), 0.8)
cue("wind hills", wind(en("gom4") - st("gom2"), 0.4), st("gom2"), 0.6)
cue("steps family", steps(2.5, 3.5), st("gom2") + 0.2, 0.4)
A = [1800, 2600, 2200, 3000, 2400]
Bn = [2900, 2100, 2700, 1900]
t0 = S("gom2", 1)
k = 0.0
while t0 + k < en("gom2") + 0.6:
    cue("silbo A" if int(k / (80 * F)) % 2 == 0 else "silbo B", silbo(A if int(k / (80 * F)) % 2 == 0 else Bn, 0.22), t0 + k + 0.1, 0.6)
    k += 40 * F
cue("sparkle silbo", sparkle(1.0), st("gom3"), 0.6)
cue("silbo long", silbo([2000, 2800, 2300, 3100, 2600, 2200, 2900], 0.35), S("gom3", 1) + 0.2, 0.5)
cue("ding unesco", ding(1568, 1.0), S("gom3", 2), 0.6)
cue("silbo dinner", silbo([2200, 3000, 2500, 3200], 0.2), st("gom4") + 0.1, 0.7)
cue("shimmer dinner", shimmer(0.7), st("gom4") + 26 * F, 0.4)
cue("silbo coming", silbo([3000, 2300, 3200], 0.18), S("gom4", 1), 0.7)
cue("shimmer coming", shimmer(0.7), S("gom4", 1) + 16 * F, 0.4)
# elders
cue("chalk", scribble(1.0), st("eld1") + 0.2, 0.6)
for i in range(30):
    cue("pop dots", pop(600 + (i % 10) * 40, 0.05), S("eld1", 1) + i * 0.4 * 4 * F, 0.15)
cue("sting endangered", sting(1.2, True), S("eld1", 1) + 1.0, 0.5)
cue("knock", np.concatenate([thud(0.15), np.zeros(int(0.12 * SR)), thud(0.15), np.zeros(int(0.12 * SR)), thud(0.15)]), st("eld2") + 1.5, 0.6)
cue("sad note", sting(1.0, True), S("eld2", 3), 0.35)
cue("record click", tick(), st("eld4") + 0.3, 0.9)
cue("sparkle important", sparkle(1.2), S("eld4", 2), 0.6)
# museum
cue("hall reverb steps", steps(2.0, 2.5), st("mus1") + 0.2, 0.6)
cue("spotlight", thud(0.4), st("mus1") + 10 * F, 0.5)
for w in ("crete", "linear", "nobody"):
    cue("pop " + w, pop(500), W("mus1", w), 0.5)
cue("hush", sweep(400, 200, 1.5) * env(int(1.5 * SR), 0.2, 0.5) * 0.08, st("mus2"), 0.6)
cue("drumroll", drumroll(en("mus2") - S("mus2", 3)), S("mus2", 3), 0.7)
cue("shimmer read", shimmer(1.4), S("mus2", 3) + 0.7, 0.7)
cue("record scratch", sweep(900, 200, 0.35, "saw") * env(int(0.35 * SR), 0.005, 0.1) * 0.25, S("mus3", 1) - 0.05, 0.9)
cue("pop list", pop(700), S("mus3", 1), 0.6)
for i in range(12):
    cue("clink jar", ding(1200 + i * 40, 0.25), S("mus3", 2) + 0.3 + i * 3 * F, 0.25)
for i in range(6):
    cue("baa", meow(0.4, 300, 340, 280) * 0.8, S("mus3", 3) + i * 3 * F, 0.35)
cue("pop gerald", pop(450), S("mus3", 4) + 1.0, 0.7)
cue("crickets deadpan", crickets(3.0) * 6, S("mus3", 5), 0.8)
# baby
cue("giggle", giggle(), st("baby1") + 1.2, 0.6)
cue("whoosh space", whoosh(0.7), S("baby1", 1) - 0.25, 0.7)
cue("shimmer sounds", shimmer(1.4), S("baby1", 1) + 0.5, 0.5)
cue("fade sounds", sweep(800, 300, 2.0) * env(int(2.0 * SR), 0.3, 0.8) * 0.1, S("baby1", 2) + 1.3, 0.8)
cue("babble baby", giggle(1.2), st("baby2") + 0.4, 0.7)
cue("sparkle understand", sparkle(1.0), S("baby2", 1) + 0.3, 0.6)
cue("shimmer cat", shimmer(), S("baby2", 2), 0.6)
cue("baby ga", giggle(0.5), S("baby2", 2) - 0.6, 0.6)
cue("sting cat", sting(1.0, True), S("baby3", 1) - 0.1, 0.6)
cue("purr", lp(noise(2.0), 120) * (np.sin(2 * np.pi * 25 * t_ax(2.0)) > 0) * 0.5, st("baby3") + 0.6, 0.6)
# night
cue("crickets night", crickets(en("cat1") - st("night1")) * 4, st("night1"), 0.8)
for i in range(3):
    cue("pop memory", pop(500 + i * 100), st("night1") + (20 + i * 20) * F, 0.4)
cue("sting voice", sting(1.0, True), S("night1", 1) + 0.6, 0.5)
for w in (2, 3, 4):
    cue("boom word", boom(0.5), S("night1", w), 0.35)
cue("meow intro", meow(0.9, 380, 520, 300), st("cat1") + 0.1, 0.5)
cue("shimmer cat", shimmer(), L("cat1", "cat")[0] + 16 * F, 0.5)
cue("pop your cat", pop(500), st("cat2") + 0.1, 0.6)
for i in range(6):
    cue("animal pop", pop(600 + i * 80), S("cat2", 1) - 0.1 + (10 + i * 8) * F, 0.4)
cue("scroll unroll", bp(noise(1.6), 1500, 5000) * env(int(1.6 * SR), 0.05, 0.4) * 0.25, S("cat2", 2), 0.8)
cue("meow grumpy", meow(0.6, 420, 600, 360), S("cat2", 2) + 0.9, 0.4)
# outro
cue("whoosh outro", whoosh(0.8), st("outro") - 0.2, 0.9)
for i in range(20):
    cue("pop outro", pop(600 + i * 50, 0.07), S("outro", 1) + i * 3 * F, 0.3)
cue("ding question", ding(1568, 1.0), W("outro", "first") - 0.1, 0.6)
cue("pop comments", pop(800), S("outro", 2), 0.7)


# ------------------------------------------------------------------ music
BPM = 120
beat = 60 / BPM

PROG = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]  # C G Am F
MEL = [76, 74, 72, 74, 76, 79, 76, None, 74, 72, 74, None, 76, 79, 81, None,
       79, 76, 74, 72, 74, 76, 72, None, 74, 74, 76, 74, 72, None, None, None]


def add(out, x, at):
    s0 = int(at * SR)
    if s0 >= len(out):
        return
    x = x[: len(out) - s0]
    out[s0:s0 + len(x)] += x


def section_main(t0, t1, out, drums=True, energy=1.0, mel=True):
    bar = 4 * beat
    k = 0
    t = t0
    while t < t1 - 0.01:
        root, chord = PROG[k % 4]
        for b in range(8):
            at = t + b * beat / 2
            if at >= t1:
                break
            if b % 2 == 0:
                add(out, bass(note_hz(root - 12 + (7 if b == 4 else 0)), beat / 2 * 0.95) * 0.5, at)
            c = chord[b % 3] if b % 2 else chord[(b // 2) % 3] + 12
            add(out, pluck(note_hz(c), beat / 2) * 0.18 * energy, at)
            m = MEL[(k % 4) * 8 + b]
            if mel and m is not None and energy > 0.6:
                add(out, pluck(note_hz(m), beat * 0.45, 0.4) * 0.15, at)
            if drums:
                if b in (0, 4) or (b == 6 and k % 2):
                    add(out, kick_d() * 0.5, at)
                if b in (2, 6):
                    add(out, snare_d() * 0.28, at)
                add(out, hat_d() * (0.22 if b % 2 else 0.13), at)
        k += 1
        t += bar


def section_pad(t0, t1, out, notes, cutoff=900, gain=0.35):
    d = t1 - t0
    if d <= 0.05:
        return
    x = lp(pad([note_hz(n) for n in notes], d) * gain, cutoff)
    add(out, x, t0)


def section_box(t0, t1, out, seq=None, step=1.5, gain=0.16, padnotes=True):
    seq = seq or [72, 76, 79, 84, 79, 76, 74, 77, 81, 86, 81, 77, 72, 76, 79, 84, 83, 79, 76, 74]
    t = t0
    i = 0
    while t < t1 - 0.2:
        add(out, musicbox(note_hz(seq[i % len(seq)]), 1.2) * gain, t)
        if padnotes and i % 4 == 0:
            add(out, pad([note_hz(seq[i % len(seq)] - 24), note_hz(seq[i % len(seq)] - 17)], min(beat * 4 * step / 1.5, t1 - t)) * 0.12, t)
        t += beat * step
        i += 1


def section_tense(t0, t1, out, pulse=True):
    d = t1 - t0
    if d <= 0.05:
        return
    x = lp(pad([note_hz(n) for n in (45, 52, 53, 57)], d) * 0.4, 700)
    add(out, x, t0)
    if pulse:
        t = t0
        while t < t1 - 0.1:
            add(out, kick_d() * 0.35, t)
            add(out, bass(note_hz(33), 0.3) * 0.3, t)
            t += beat


def section_island(t0, t1, out):
    section_pad(t0, t1, out, [55, 59, 62, 66], 1200, 0.3)  # Gmaj7
    seq = [79, 83, 86, 83, 81, 79, 76, 79, 83, 81, 79, 74]
    section_box(t0, t1, out, seq, step=1.0, gain=0.1, padnotes=False)


music = np.zeros(N)
# hook: wonder → title
section_pad(0, S("hook", 1), music, [60, 64, 67, 71], 1400, 0.3)
section_box(0.5, S("hook", 1), music, step=1.0, gain=0.1, padnotes=False)
section_main(S("hook", 1) - 0.1, S("hook", 4), music, drums=False, energy=0.7)
section_main(S("hook", 4), S("hook2", 1) - 0.1, music)
section_pad(S("hook2", 1), st("bus1"), music, [57, 60, 63, 66], 800, 0.3)  # dim: "well..."
section_main(st("bus1"), st("fr1"), music)
section_main(st("fr1"), st("fr2"), music, drums=False, energy=0.45, mel=False)
section_main(st("fr2"), st("lucia1"), music)
section_pad(st("lucia1"), L("lucia2", "es1")[0], music, [57, 60, 64, 67], 900, 0.35)  # Am7, lonely
section_box(st("lucia1") + 0.3, L("lucia2", "es1")[0], music, [69, 72, 76, 72, 71, 67, 69, 64], step=2.0, gain=0.12, padnotes=False)
section_main(L("lucia2", "es1")[0], st("lucia3"), music, drums=False, energy=0.55)
section_main(st("lucia3"), st("words1"), music, drums=False, energy=0.9)
section_main(st("words1"), st("over1"), music)
section_tense(st("over1") + 0.6, st("gom1"), music)
section_pad(st("gom1"), S("gom1", 1), music, [57, 60, 64], 700, 0.3)
section_island(S("gom1", 1), st("eld1"), music)
section_pad(st("eld1"), st("eld2"), music, [57, 60, 64, 67], 800, 0.35)
section_pad(st("eld2"), st("mus1"), music, [53, 57, 60, 64], 1000, 0.3)  # Fmaj7, tender
section_box(st("eld2") + 0.3, st("mus1"), music, [72, 69, 65, 69, 72, 76, 74, 72, 69, 67, 69, 72], step=2.0, gain=0.12, padnotes=False)
section_tense(st("mus1"), S("mus3", 1), music, pulse=False)
section_main(S("mus3", 1), st("baby1"), music, drums=True, energy=0.8)
section_box(st("baby1"), S("baby3", 1), music, step=1.0, gain=0.12)
section_pad(S("baby3", 1) - 0.2, st("night1"), music, [56, 59, 62, 65], 900, 0.35)
section_box(st("night1"), S("night1", 1), music, [84, 79, 76, 79, 83, 79, 74, 79], step=2.0, gain=0.1, padnotes=False)
section_tense(S("night1", 1), st("cat2"), music, pulse=False)
section_main(st("cat2"), TOTAL - 0.3, music)
fo = int(3.0 * SR)
music[-fo:] *= np.linspace(1, 0, fo) ** 2

# ------------------------------------------------------------------ mix
voice, vsr = sf.read(os.path.join(ROOT, "public", "lang", "voice.wav"), dtype="float32")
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
music_d = music * duck


def norm_rms(x, target):
    m = np.abs(x) > 1e-4
    r = np.sqrt(np.mean(x[m] ** 2)) if np.any(m) else 1
    return x * (target / (r + 1e-9))


vr = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))
music_d = norm_rms(music_d, 0.32 * vr)
sfx_n = norm_rms(sfx * duck ** 0.5, 0.34 * vr)
mix = v + music_d + sfx_n
peak = np.abs(mix).max()
if peak > 0.97:
    mix *= 0.97 / peak

out_dir = os.path.join(ROOT, "public", "lang")
sf.write(os.path.join(out_dir, "mix_raw.wav"), np.stack([mix, mix], axis=1).astype(np.float32), SR, subtype="PCM_16")
os.makedirs(os.path.join(HERE, "stems"), exist_ok=True)
sf.write(os.path.join(HERE, "stems", "music.wav"), music_d.astype(np.float32), SR, subtype="PCM_16")
sf.write(os.path.join(HERE, "stems", "sfx.wav"), sfx_n.astype(np.float32), SR, subtype="PCM_16")
with open(os.path.join(HERE, "cues.md"), "w") as fcue:
    fcue.write("# SFX cues (seconds)\n\n")
    for at, name in sorted(cues):
        fcue.write(f"- {at:7.2f}  {name}\n")
print("cues", len(cues), "length", round(TOTAL, 2))
