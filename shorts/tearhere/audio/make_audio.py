"""Full soundtrack for "Tear Here", all synthesized. python make_audio.py -> mix.wav (48 kHz stereo).
Times are the picture's seconds (see src/videos/tearhere/scene.ts). Reuses shorts/molasses/audio dsp + instruments."""
import os, sys, json, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f"{H}/../../molasses/audio")
from dsp import *
from instruments import m2f, brass, glock, vibes, musicbox, triangle, cymbal, timpani, brush, pluck, pad, snare
T = 39.0; N = ns(T); r = rng(7)
sfx, mus, vox = (np.zeros((2, N)) for _ in range(3))
def nz(d): return r.standard_normal(ns(d))
def E(d, a, k): t = tt(d); return np.minimum(1, t / a) * np.exp(-t / k)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def S(x, t, g=1.0, p=0.0): place(sfx, pan(norm(x), p), t, g)
def crinkle(d, dens=90, seed=1):
    q = rng(seed); y = np.zeros(ns(d))
    for t0 in q.uniform(0, max(.01, d - .02), int(d * dens)):
        n = ns(q.uniform(.001, .008)); i = ns(t0); b = q.standard_normal(n) * np.exp(-np.arange(n) / n * 4) * q.uniform(.1, 1) ** 2; e = min(len(y), i + n); y[i:e] += b[:e - i]
    return bp(y, 1500, 9000)
def whoosh(d, lo=300, hi=2500): x = bp(nz(d), lo, hi); return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2
def thud(f=70, d=.3): t = tt(d); return np.sin(TAU * f * (t + .02 * (1 - np.exp(-t / .03)))) * np.exp(-t / .07) + .3 * lp(nz(d), 900) * np.exp(-t / .02)
def blip(f0, f1, d=.12): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(TAU * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** .7
def heart(): a = np.zeros(ns(.5)); x = thud(48, .25); a[:len(x)] += x; k = ns(.19); a[k:k + len(x)] += .7 * x; return lp(a, 200)
def thunder(d=2.6):
    t = tt(d); x = lp(nz(d), 220) * 3 + lp(nz(d), 70) * 5; env = np.exp(-t / .75) * (1 + .7 * smooth_noise(len(t), r, 6)); c = hp(nz(d), 700) * np.exp(-t / .05) * .6; return norm(x * env) + c
def ahh(f, d, att=.5):  # a sung "ah": glottal saw through vowel formants
    t = tt(d); v = 1 + .006 * np.sin(TAU * 5.2 * t + r.uniform(0, 6)) * np.clip(t / .5, 0, 1); ph = TAU * np.cumsum(f * v) / SR + r.uniform(0, 6)
    y = np.zeros(len(t))
    for k in range(1, int(4200 / f) + 1):
        F = k * f; a = sum(g / (1 + ((F - c) / b) ** 2) for c, b, g in ((750, 90, 1), (1150, 110, .6), (2700, 180, .22))); y += a * np.sin(k * ph) / k ** .4
    return y * np.clip(t / att, 0, 1) * np.clip((d - t) / .5, 0, 1)

# ---- ambience: rain on glass, fridge hum (diner), wind (office)
rain = bp(nz(T), 700, 6000) * .5 + crinkle(T, 60, 9) * .5; env = np.interp(np.arange(N) / SR, [0, 15.9, 16.2, 19.2, 19.5, 35.15, 35.25, 39], [1, 1, .15, .15, 1, 1, 1.5, 1.5]); place(sfx, widen(norm(rain) * env, r), 0, .05)
place(sfx, np.sin(TAU * 60 * tt(35.2)) * .004 + np.sin(TAU * 120 * tt(35.2)) * .003, 0)
# ---- s0: the hopeless tug of war
for a, b in ((.0, .33), (.7, 1.0), (1.42, 1.72), (2.1, 2.3)): S(crinkle(b - a, 260, int(a * 100) + 3), a, .3)
x = tt(.28); S(np.sin(TAU * np.cumsum(420 + 500 * x + 40 * np.sin(TAU * 31 * x)) / SR) * np.sin(np.pi * x / .28), .72, .05); S(blip(900, 260, .16), 1.12, .22); S(thud(90, .2), 1.13, .3)
# ---- s1: slurp
q = tt(.42); sl = bp(nz(.42), 500, 3200) * (0.4 + .6 * (np.sin(TAU * (26 + 14 * q) * q) > 0)) * np.clip(q / .05, 0, 1) * np.clip((.42 - q) / .04, 0, 1); S(sl, 2.34, .28, .2)
S(thud(140, .12), 2.88, .12)
# ---- s2: the diner goes quiet; a fork hits a plate
for t0, g in ((4.72, .22), (4.86, .12), (4.95, .07)): S(modal(.7, [(2350, 1, .22), (3890, .6, .15), (6120, .35, .08)], r), t0, g, -.5)
S(whoosh(.5, 200, 1500), 5.05, .06); S(thud(60, .4), 6.08, .45)
# ---- s3: slide
s = whoosh(.6, 900, 5000); S(s, 7.76, .2); S(thud(120, .15), 8.35, .4); S(crinkle(.15, 300, 5), 8.34, .22)
# ---- s4/5/6
S(crinkle(.45, 160, 21), 10.4, .24); S(modal(.8, [(3100, 1, .3), (4650, .5, .2)], r), 11.95, .1)
for i, t0 in enumerate((14.84, 14.92, 14.88, 15.0)): S(whoosh(.26, 300, 3000), t0, .16, -.6 + .4 * i); S(thud(70 + 12 * i, .25), t0 + .24, .35, -.6 + .4 * i)
for k in range(3): S(blip(620, 980, .07), 15.05 + k * .13, .1, -.4)
S(whoosh(.22, 400, 3500), 15.5, .2, -.4); S(thud(100, .25), 15.71, .45, -.4); S(modal(.5, [(1900, 1, .12), (3300, .6, .09)], r), 15.74, .14, -.3)
# ---- s7: slow motion
S(blip(300, 60, .8), 15.9, .35)
for t0 in (16.05, 16.75, 17.45): S(heart(), t0, .55)
for i, m in enumerate((96, 100, 103, 108)): S(glock(m2f(m), .5, r, 1.2), 16.4 + i * .06, .13, .2 * i)
d = 1.75; e = tt(d); rip = (bp(nz(d), 900, 7000) * .5 + crinkle(d, 420, 33) * 1.4) * (0.35 + .65 * np.abs(np.sin(TAU * 13 * e))) * np.sin(np.pi * np.clip(e / d, 0, 1)) ** .5; S(rip, 16.88, .38)
S(crinkle(.12, 500, 35), 18.6, .3)
# ---- s8: a flawless squiggle
d = 1.35; e = tt(d); sq = (lp(nz(d), 900) * .6 + bp(nz(d), 300, 1400) * (.5 + .5 * np.sin(TAU * 10.4 * e))) * np.sin(np.pi * e / d) ** .4; S(sq, 19.52, .16)
S(modal(1.6, [(2093, 1, .6), (4190, .5, .35), (6280, .2, .2)], r), 21.0, .2)
# ---- s9: heads up + gasp
for i, t0 in enumerate((21.44, 21.62, 21.74, 21.85, 21.96)): S(blip(260 + 60 * i, 560 + 90 * i, .11), t0, .16, (-.5, .1, .5, -.3, .4)[i])
for f, p in ((1, -.4), (1.15, .3), (.85, 0)): q = tt(.42); S(bp(nz(.42), 900 * f, 3400 * f) * (q / .42) ** 1.3 * np.clip((.42 - q) / .03, 0, 1), 22.34, .12, p)
# ---- s10/11
S(whoosh(.35, 200, 1600), 23.75, .1); q = tt(.3); S(bp(nz(.3), 1200, 4500) * np.sin(np.pi * q / .3) ** 2, 26.62, .1)
S(whoosh(.3, 400, 3000), 28.02, .2); S(thud(110, .3), 28.28, .75); S(modal(.35, [(820, 1, .06), (1460, .8, .05), (2600, .5, .03)], r), 28.28, .45); S(crinkle(.2, 200, 41), 28.3, .2)
# ---- s12
S(modal(.25, [(900, 1, .04), (1700, .7, .03)], r), 30.15, .14); S(crinkle(.3, 60, 43), 31.95, .12)
for t0 in (32.9, 33.6, 34.2, 34.75): S(heart(), t0, .5)
for t0 in (32.7, 33.8, 34.6): S(blip(1500, 700, .07), t0, .05)
# ---- s13
S(thunder(), 35.32, .62); S(thunder(1.6), 38.04, .5)
for t0 in (35.9, 36.1): S(crinkle(.12, 200, int(t0 * 10)), t0, .1)

# ================================================================ music
def M(x, t, g=1.0): place(mus, x, t, g)
bpm = 126; b = 60 / bpm
def groove(t0, t1, root=43, g=1.0):
    walk = [0, 4, 7, 9, 10, 9, 7, 4]; i = 0; t = t0
    while t < t1 - .05:
        M(pluck(m2f(root + walk[i % 8]), .8, r, .5, .35), t, .34 * g); M(brush(.5, r, swish=i % 2 == 0), t, .12 * g)
        if i % 2: M(snare(.25, r), t, .06 * g); M(brush(.4, r), t + b * .66, .08 * g)
        if i % 4 == 1 and t + .3 < t1:
            for m in (65, 69, 74): M(vibes(m2f(m + root - 43), .5, r, .7, .22), t + b * .66, .08 * g)
        i += 1; t += b
groove(.05, 4.65)
for m in (50, 51): M(pad([m2f(m)], 1.5, .4, r, .8, .2, 700), 5.3, .05)      # "You."
M(brass(m2f(38), .5, .9, r, "stab"), 6.08, .16); M(timpani(m2f(38), .8, r), 6.08, .3)
t = 7.45; i = 0                                                             # tense pizzicato
while t < 14.75: M(pluck(m2f((38, 45, 41, 44)[i % 4] + (1 if t > 10.3 else 0) + (2 if t > 13.1 else 0)), .7, r, .4), t, .3); M(brush(.3, r), t + b / 2, .06); i += 1; t += b if t < 13 else b / 2
M(cymbal(.4, r, 1.4), 14.9, .07)
M(pad([m2f(x) for x in (38, 45)], 2.6, .5, r, .8, .6, 500), 16.0, .07)       # the tear: choir swells to a major chord
for j, (m, p) in enumerate(((50, -.3), (57, .3), (62, -.5), (66, .5), (69, 0), (74, .2), (78, -.2))): place(mus, pan(norm(ahh(m2f(m), 5.1 - j * .16, 1.7)), p), 16.7 + j * .16, .062)
for j, m in enumerate((62, 66, 69, 74, 78, 81, 86, 90, 93, 98)): M(vibes(m2f(m), .5, r, 2), 18.55 + j * .07, .06)
M(cymbal(.7, r, 2.4), 18.7, .1); M(timpani(m2f(38), .9, r), 18.7, .3)
groove(19.45, 21.2, 38, .8)
M(cymbal(.3, r, 1.2), 22.4, .05)
for j, (m, dt) in enumerate(((69, 0), (74, .5), (78, 1.0), (76, 1.5), (74, 2.0), (69, 2.5), (71, 2.85))): M(musicbox(m2f(m + 0), .6, r, 1.6), 23.8 + dt, .13)
M(pad([m2f(x) for x in (50, 57, 62, 66)], 2.6, .5, r, .5, .5, 900), 23.75, .055)
groove(27.05, 28.2, 43, .9)
t = 28.6; i = 0
while t < 31.9: M(pluck(m2f((43, 50, 46, 49)[i % 4]), .7, r, .4), t, .24); i += 1; t += b
M(pad([m2f(x) for x in (36, 42, 48, 51)], 2.7, .6, r, 2.2, .15, 700), 32.4, .13)
for j in range(16): M(pluck(m2f(48 + j * .5), .5, r, .2), 33.2 + j * .12, .05 + j * .008)
def organ(ns_, d):
    t = tt(d); return sum(np.sin(TAU * m2f(m) * h * t + r.uniform(0, 6)) * a for m in ns_ for h, a in ((.5, .5), (1, 1), (2, .6), (3, .25), (4, .3), (6, .12))) * np.clip(t / .02, 0, 1) * np.clip((d - t) / .12, 0, 1)
M(norm(organ((38, 50, 57, 62, 65), .32)), 35.25, .3); M(norm(organ((37, 49, 57, 61, 64), .85)), 35.62, .3)
M(pad([m2f(x) for x in (38, 45, 53)], 1.5, .5, r, .4, .3, 600), 36.4, .07)
M(norm(organ((38, 50, 53, 57, 62, 65, 69), .8)), 38.04, .36); M(timpani(m2f(38), 1, r), 38.04, .5)

# ================================================================ voices + mix
key = np.zeros(N)
P = dict(COOK=-.06, TRUCKER=.05)
for l in json.load(open(f"{H}/../../../src/videos/tearhere/lines.json")):
    x, sr = sf.read(f"{H}/../voice/{l['id']}.wav"); x = hp(x, 80); x = peq(x, 3000, 2.5, .8)
    x = np.tanh(x / np.sqrt((x ** 2).mean()) * .16 * 1.4) / 1.4                         # level-match the lines
    if l["who"] == "MOTHER":
        ir = r.standard_normal((2, ns(1.6))) * np.exp(-tt(1.6) / .35); wet = np.stack([np.convolve(x, k)[:len(x) + ns(1.2)] for k in ir]); wet = lp(wet, 3500); place(vox, wet / np.abs(wet).max(), l["t"], .11)
    place(vox, pan(x, P.get(l["who"], 0)), l["t"], 1.0); i = ns(l["t"]); key[i:i + len(x)] = 1
k = ns(.12); key = np.convolve(key, np.hanning(2 * k) / k, "same"); key = np.clip(key, 0, 1)
ir = r.standard_normal((2, ns(.7))) * np.exp(-tt(.7) / .13); ir = lp(hp(ir, 250), 5000); ir /= np.sqrt((ir ** 2).sum())
from scipy.signal import fftconvolve
room = lambda x, g: x + g * np.stack([fftconvolve(x[c], ir[c])[:N] for c in (0, 1)])
mix = room(vox, .10) * 1.15 + room(sfx, .16) * (1 - .35 * key) + room(mus, .2) * (1 - .55 * key) * 1.15
mix[:, -ns(.12):] *= np.linspace(1, 0, ns(.12)); mix[:, :ns(.01)] *= np.linspace(0, 1, ns(.01))
def lim(x, c=.84):
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    p = maximum_filter1d(np.abs(x).max(0), ns(.006)); g = np.minimum(1, c / np.maximum(p, 1e-6)); return x * uniform_filter1d(maximum_filter1d(-g, ns(.004)) * -1, ns(.004))
for _ in range(3): mix = lim(mix * 10 ** ((-14.5 - integrated(mix)) / 20))
sf.write(f"{H}/mix.wav", mix.T, 48000, subtype="PCM_16")
print("LUFS", integrated(mix), "TP", true_peak(mix), {n: round(float(integrated(x)), 1) for n, x in (("vox", vox), ("sfx", sfx), ("mus", mus))})
