# Soundtrack for "The Man Who Cut His Own Elevator Rope": synthesized SFX on the picture's event frames (shots.json, exported from
# story.ts) + an original pizzicato / fairground-march score that follows the story, ducked under the voice. 48 kHz stereo,
# exact picture length. Run here with a python that has numpy + scipy: make_audio.py -> mix.wav, stems/, cues.md
import json, os
import numpy as np
from scipy.signal import lfilter
from dsp import SR, ns, tt, rng, lp, hp, bp, curve, pan, st, place, make_ir, convolve_st, integrated, norm_to, true_peak, dbg, read_wav, write_wav, phase, modal, fades, smooth_noise
from instruments import m2f, brass, glock, vibes, musicbox, pluck, snare, snare_roll, cymbal, timpani, pad, whistle, brush
from sfx_gen import creak, clink, whoosh, whoa, babble, hurrah, applause, bird_chirps, crickets, breeze, boot, hammer_hit, rattle, chain_groan, wood_crack, timber_tear, stroll_step, TIMBER, SMALLMETAL

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, "shots.json")))
W = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
FPS, TOTAL = 30, J["total"]
DUR, N = TOTAL / FPS, ns(TOTAL / FPS)
A = {s["k"]: s["a"] / FPS for s in J["shots"]}; Z = {s["k"]: s["b"] / FPS for s in J["shots"]}
B = {k: v / FPS for k, v in J["beats"].items()}
R = rng(77)
cues = []
cue = lambda t, w: cues.append((t, w))
buf = lambda: np.zeros((2, N))
word = lambda p, w: next(x["s"] for x in W if x["p"] == p and x["w"].lower().startswith(w))


def put(S, x, t, g=1.0, p=0.0):
    x = np.asarray(x)
    if t < 0:
        x = x[..., ns(-t):]; t = 0
    place(S, x if x.ndim == 2 else pan(x, p), t, g)


def seg(x, fin=0.02, fout=0.05):
    return fades(x, fin, fout)


# ------------------------------------------------------------------ sound makers
def place_m(o, x, t):
    i = ns(t); n = min(len(x), len(o) - i)
    if n > 0: o[i:i + n] += x[:n]


def murmur(d, r, people=14):
    """a hall full of people talking: overlapping far voices, softened"""
    out = np.zeros((2, ns(d)))
    for _ in range(people):
        b = r.uniform(95, 230); out += pan(babble(d, r, b, .92 + b / 900, rate=r.uniform(3.4, 5), active=.7), r.uniform(-.9, .9))
    return lp(out / np.sqrt(people), 2600, 1)


def shouts(d, r, people=16, hi=1.0):
    """crowd scream: many 'aah!'s, high, ragged start"""
    out = np.zeros((2, ns(d)))
    for i in range(people):
        y = whoa(r, r.uniform(230, 520) * hi, r.uniform(.5, .85)); place(out, pan(y, r.uniform(-.9, .9)), .14 * r.random(), r.uniform(.5, 1))
    return out / np.sqrt(people)


def cheers(d, r, people=22):
    out = np.zeros((2, ns(d)))
    for i in range(people):
        b = r.uniform(120, 300); y = hurrah(r, b, .92 + b / 1100); place(out, pan(y, r.uniform(-.9, .9)), (d - .8) * .55 * r.random() ** 1.6, r.uniform(.5, 1))
    return out / np.sqrt(people)


def rope_strain(d, r, a=1.0):
    """hemp under load: slow gritty stick-slip that speeds up, with fibres ticking apart"""
    x = creak(d, r, rate0=28, rate1=75, modes=[(f * .8, q, g) for f, q, g in TIMBER], noise=.16)
    for _ in range(int(9 * d * a)):
        k = bp(r.standard_normal(ns(.03)), 1400, 6500, 1) * np.exp(-tt(.03) / .004); place_m(x, k * r.uniform(.4, 1.1), d * r.random() ** .6)
    return x


def rope_snap(r, big=1.0):
    """crack, a low thump of released load, the end whipping away"""
    t = tt(.7); nz = r.standard_normal(len(t))
    x = hp(nz, 900) * np.exp(-t / .012) * 2.2 + bp(nz, 250, 1500, 1) * np.exp(-t / .05) * 1.4 + np.sin(phase(70 * (1 + 1.5 * np.exp(-t / .02)))) * np.exp(-t / .12) * 1.4
    place_m(x, whoosh(.45, r, peak=.25, f_lo=600, f_hi=5200) * .9, .03)
    return np.tanh(x * 1.2) * big


def twang(r, f=62.0, d=1.1):
    """big leaf spring snapping flat: falling 'boinnng' with inharmonic steel partials"""
    t = tt(d); fm = f * (1 + .9 * np.exp(-t / .05)) * (1 + .035 * np.sin(2 * np.pi * 11 * t) * np.exp(-t / .4))
    p = phase(fm); x = sum(g * np.sin(k * p) * np.exp(-t / tau) for k, g, tau in ((1, 1, .45), (2.76, .8, .32), (5.4, .55, .2), (8.9, .35, .1), (13.3, .2, .06)))
    return x + hp(r.standard_normal(len(t)), 2000) * np.exp(-t / .004) * .6


def clank(r, big=1.0):
    """iron hook biting an iron tooth: two hard hits and a heavy ring"""
    x = modal(1.6, [(182, 1.0, .22), (417, .9, .30), (663, .7, .22), (1130, .6, .16), (1905, .5, .10), (3120, .35, .06)], r, glide=.03)
    nz = hp(r.standard_normal(len(x)), 1200) * np.exp(-np.arange(len(x)) / SR / .006); t = np.arange(len(x)) / SR
    x = x + nz * 1.1 + np.sin(phase(58 * (1 + 1.2 * np.exp(-t / .03)))) * np.exp(-t / .16) * 1.6
    y = x.copy(); place_m(y, x * .55, .055)
    return np.tanh(y * big)


def ratchet(d, r, rate0=5.0, rate1=11.0, lvl=1.0):
    """hand winch: pawl clicks over a low wooden drum rumble"""
    n = ns(d); out = lp(r.standard_normal(n), 170, 2) * .5 * (1 + .4 * smooth_noise(n, r, 6)); t = 0.0
    while t < d - .05:
        place_m(out, modal(.09, [(1250, .8, .012), (2300, .5, .008), (540, .7, .02)], r) * r.uniform(.6, 1), t); t += 1 / (rate0 + (rate1 - rate0) * t / d)
    return seg(out * lvl, .03, .06)


def hooves(d, r, rate=3.3):
    out = np.zeros(ns(d)); t = 0.0; k = 0
    while t < d - .1:
        f = (720, 880, 690, 940)[k % 4]; c = modal(.1, [(f, 1, .016), (f * 1.9, .5, .009), (f * .45, .5, .02)], r); place_m(out, c * r.uniform(.6, 1), t); t += (1 / rate) * (.72 if k % 2 else 1.28) * .5 * r.uniform(.95, 1.05) * 2; k += 1
    return out + lp(r.standard_normal(len(out)), 300, 2) * .25


def bell(f=1180.0, d=1.8):
    t = tt(d); return sum(g * np.sin(2 * np.pi * f * k * t) * np.exp(-t / tau) for k, g, tau in ((1, 1, .7), (2.02, .45, .4), (2.98, .35, .25), (4.9, .2, .1)))


def riser(d, r, lo=200, hi=5000):
    n = ns(d); u = np.linspace(0, 1, n); k = 8; nz = r.standard_normal(n); out = np.zeros(n)
    for i in range(k):
        c = lo * (hi / lo) ** (i / (k - 1)); out += bp(nz, c * .75, c * 1.3, 1) * np.exp(-((u * (k - 1) - i) / 1.3) ** 2)
    return seg((out * 1.3 + np.sin(phase(110 * 2 ** (2 * u))) * .25) * u ** 2, .01, .012)


def heart(r):
    t = tt(.5); one = lambda f: np.sin(phase(f * (1 + .9 * np.exp(-t / .02)))) * np.exp(-t / .075)
    y = one(52); k = ns(.19); y[k:] += one(46)[:-k] * .75
    return y * 1.6


def crates(r, big=1.0):
    """loaded platform hitting the pavement: boom, splintering, boxes and a barrel tumbling"""
    t = tt(2.2); x = np.sin(phase(42 * (1 + 1.5 * np.exp(-t / .045)))) * np.exp(-t / .4) * 2.2 + lp(r.standard_normal(len(t)), 700, 2) * np.exp(-t / .1) * 2
    w = np.asarray(wood_crack(r)); w = w if w.ndim == 1 else w.mean(axis=0); place_m(x, w * .9, 0)
    for i in range(14): place_m(x, hammer_hit(r, .6) * r.uniform(.2, .7), .08 + 1.3 * r.random() ** 1.5)
    return np.tanh(x * .9) * big


# ------------------------------------------------------------------ SFX
def sfx():
    S = buf(); hall = lambda k, k2, g, seed=0: put(S, seg(HM[:, ns(seed):ns(seed + Z[k2] - A[k])], .08, .12), A[k], g)
    HM = murmur(9.5, R, 16)
    # ---- hook: the rope complains, the crowd hushes, air under the platform
    hall("hook", "hookdown", .35); put(S, rope_strain(1.9, R), .1, .85, .1); put(S, breeze(Z["hookdown"], R), 0, .25)
    put(S, whoosh(.45, R, peak=.5), A["hookrope"] - .25, .55); put(S, creak(.6, R, rate0=60, rate1=100), A["hookrope"] + .15, .6, .25); put(S, whoosh(.6, R, peak=.45, f_lo=150, f_hi=1400), A["hookdown"] - .25, .9)
    cue(.1, "rope strain under the hook"); cue(A["hookdown"], "height whoosh")
    # ---- street 1854: hooves, cart wheels, birds, far voices
    L = A["fray"] - A["street"]
    put(S, hooves(L, R) * curve(ns(L), [(0, .8), (2, .6), (3.5, .2), (L, .1)])[: ns(L)], A["street"], .5, .35); put(S, bird_chirps(L, R, .6), A["street"], .25)
    hall("street", "nobody", .16); put(S, rattle(1.6, R, density=7), A["street"], .12, .3); cue(A["street"], "street: hooves, cart, birds")
    put(S, bell(1560, .8), word(1, "sells") + .05, .16); put(S, hammer_hit(R, .5), A["stall"] + .1, .35)
    for k in ("tries", "nobody"):
        for i in range(5): put(S, stroll_step(R), A[k] + .1 + i * .31, .8, -.5 + .25 * i)
    put(S, whoosh(.35, R, peak=.4), A["nobody"] - .1, .35); cue(A["tries"], "passers-by walk past")
    # ---- rope snaps, load falls, smash
    put(S, rope_strain(B["snap1"] - A["fray"] + .1, R, 2.2), A["fray"] - .1, 1.3, .1); put(S, rope_snap(R), B["snap1"], 1.9, .1); cue(B["snap1"], "warehouse rope snaps")
    L = B["smash"] - B["snap1"]; t = tt(L); put(S, seg(np.sin(phase(900 * (1 - .62 * (t / L)))) * .25 + bp(R.standard_normal(len(t)), 400, 2200, 1) * (t / L) ** 2, .2, .02), B["snap1"] + .1, .55)
    put(S, crates(R), B["smash"], 2.1); put(S, shouts(1.2, R, 5), B["fall"] + .1, .5); cue(B["smash"], "load smashes on the pavement")
    # ---- pitch to the buyers; the doubter; he stops
    L = Z["stops"] - A["swear"]; put(S, seg(bird_chirps(L, R, .4), .2, .2), A["swear"], .2); hall("swear", "buyers", .12, 3)
    for i in range(3): put(S, babble(.34, R, 120 + 30 * i, 1, 5), word(4, "every") + .3 * i, .14, -.4 + .4 * i)
    put(S, glock(m2f(93), .4, R, .5), A["doubt"] + .1, .25, .1); put(S, whoosh(.3, R, peak=.4), A["doubt"] - .12, .45); put(S, seg(crickets(Z["stops"] - A["stops"], R), .2, .2), A["stops"], .35); cue(A["doubt"], "monocle glint"); cue(A["stops"], "the street goes quiet")
    # ---- Crystal Palace: big crowd, steps on the planks, winch up
    hall("hall", "climb", .75); put(S, seg(applause(1.6, R, 20), .3, .6), A["hall"] + .1, .35); cue(A["hall"], "crowd of the exhibition hall")
    for i in range(4): put(S, boot(R, .7), A["climb"] + .1 + i * .28, .7, -.2 + .1 * i)
    put(S, hammer_hit(R, .5), word(7, "barrels"), .6, -.3); put(S, hammer_hit(R, .6), word(7, "crates"), .6, .3)
    L = Z["high"] - B["lift"]; put(S, ratchet(L, R, 7, 13), B["lift"], .95, .15); put(S, creak(L, R, rate0=45, rate1=70), B["lift"], .5, -.2); cue(B["lift"], "winch ratchet lifts him")
    hall("high", "man", .28, 4); put(S, breeze(Z["cutit"] - A["high"], R), A["high"], .4); put(S, whoosh(.7, R, peak=.5, f_lo=150, f_hi=1500), A["high"] - .2, .7)
    put(S, rope_strain(A["cutit"] - A["look"], R, .7), A["look"], .6, .1); put(S, clink(R, 3400, .6), A["man"] + .15, .9, .2); cue(A["man"], "blade glints")
    for t0 in (A["look"] + .1, A["look"] + .85, A["man"] + .85): put(S, heart(R), t0, .8)
    # ---- cut it! swing, chop, snap; scream; drop; CLANK; silence
    put(S, shouts(.9, R, 7, .8), B["cutit"] + .25, .35); put(S, whoosh(.34, R, peak=.72, f_lo=500, f_hi=4200), B["chop"] - .27, 1.3, .1)
    put(S, hammer_hit(R, 1.0), B["chop"], 1.2); put(S, rope_snap(R, 1.2), B["chop"] + .01, 2.6); put(S, twang(R), B["chop"] + .05, 1.0); cue(B["chop"], "axe + rope snap")
    put(S, shouts(1.2, R, 26, 1.15), B["scream"], 2.1); put(S, shouts(1.0, R, 16), B["scream"] + .55, 1.1); cue(B["scream"], "crowd screams")
    L = B["stop"] - A["drop"]; put(S, riser(L, R, 250, 6500), A["drop"], .9); put(S, chain_groan(L, R), A["drop"], .5); put(S, rattle(B["stop"] - B["drop"], R, density=45, heavy=True), B["drop"], .8)
    i0, i1 = ns(B["stop"] - .06), ns(B["stop"]); S[:, i0:i1] *= .03
    put(S, clank(R, 1.4), B["stop"], 2.8); put(S, clank(R), B["stop"] + .05, 1.3, .4); put(S, rattle(.7, R, density=30, heavy=True), B["stop"] + .1, .5); cue(B["stop"], "hooks bite: clank, then silence")
    put(S, creak(1.0, R, rate0=30, rate1=18), B["stop"] + .5, .4); put(S, clink(R, 2600, .5), B["stop"] + .95, .35, .3)
    put(S, whoosh(.35, R, peak=.4), B["safe"] + .02, .5, .2)
    L = Z["cheer"] - B["cheer"] + .75; put(S, seg(cheers(L, R), .01, .5), B["cheer"] - .05, 1.35); put(S, seg(applause(L, R, 34), .05, .5), B["cheer"], .75); cue(B["cheer"], "hats up: cheer + applause")
    # ---- mechanism
    L = A["hang"] - A["mech"]; put(S, seg(whoosh(.7, R, peak=.7, f_lo=250, f_hi=4000)[::-1], .01, .02), A["mech"] - .2, .5); hall("mech", "bent", .07, 2)
    put(S, rope_strain(B["hold"] - A["mech"], R, .5), A["mech"], .5); put(S, creak(.9, R, rate0=90, rate1=150, modes=SMALLMETAL), B["hold"], .45, .3); put(S, clink(R, 2100, .5), word(13, "open"), .8, .3)
    put(S, creak(1.2, R, rate0=50, rate1=90, modes=SMALLMETAL), word(14, "keeps"), .5); cue(A["mech"], "cutaway: strain, spring tension")
    put(S, rope_snap(R), B["cut2"], 1.5); put(S, twang(R, 74), B["flat"], 2.2); put(S, clank(R, .6), B["flat"] + .13, .7); cue(B["cut2"], "cut"); cue(B["flat"], "spring twang")
    L = B["teeth"] - B["jam"] - .07; put(S, chain_groan(L, R, .3, 1, 30, 60), B["jam"], .55, .2)
    put(S, clank(R, 1.5), B["teeth"] - 2 / 30, 2.3, .15); put(S, rattle(.5, R, density=26), B["teeth"], .35); cue(B["teeth"], "hook seats on the tooth")
    hall("hang", "hang", .22, 1); put(S, creak(1.6, R, rate0=26, rate1=18), A["hang"] + .5, .4); put(S, clank(R, .5), word(15, "stops"), .6)
    # ---- shop: street, lift bell, smooth ride; attic: snore, groaning stairs
    L = Z["ride"] - A["shop"]; put(S, seg(hooves(L, R, 2.8), .2, .4), A["shop"], .22, -.4); hall("shop", "ride", .2, 5); put(S, bell(1320, 1.4), A["ride"] - .05, .4, .1)
    L = Z["ride"] - A["ride"]; n = ns(L); hum = sum(np.sin(phase(f * np.interp(np.linspace(0, 1, n), [0, .4, 1], [.7, 1, .85]))) / k for k, f in enumerate((82, 123, 164, 247), 1)); put(S, seg(hum * .5 + lp(R.standard_normal(n), 300, 2) * .8, .15, .2), A["ride"], .5); cue(A["ride"], "elevator bell + hum")
    for k in (1, 2, 3): put(S, hammer_hit(R, .25), A["ride"] + L * (.28 + .2 * k), .2)
    d = .85; t = tt(d); p = (phase((26 + 8 * t / d)) / (2 * np.pi)) % 1; snr = lp((bp(R.standard_normal(len(t)), 180, 1500, 1) * (.25 + (1 - p) ** 4)) * 1.5 + .5 * np.sin(phase(95 + 20 * t)) * (1 - p) ** 3, 1700, 2) * np.sin(np.pi * t / d) ** 1.3
    put(S, snr, A["attic"] + .35, .9, -.4); put(S, snr, A["attic"] + 1.75, .8, -.4); cue(A["attic"] + .35, "servant snoring")
    for i in range(5): put(S, boot(R, .9), A["stairs"] + .05 + i * .37, .9, .3 - .1 * i); put(S, creak(.3, R, rate0=70, rate1=110), A["stairs"] + .1 + i * .37, .6, .3 - .1 * i)
    put(S, whoa(R, 120, .5), A["stairs"] + .5, .35, .1); cue(A["stairs"], "heavy steps, creaking stair")
    # ---- penthouse night
    put(S, whoosh(.9, R, peak=.6, f_lo=250, f_hi=4200), A["pent"] - .35, .8); put(S, bell(1760, 1.6), word(18, "pent") - .02, .4); L = DUR - A["pent"]; put(S, seg(breeze(L, R), .2, .4), A["pent"], .18)
    for i in range(5): put(S, clink(R, 4200 + 300 * i, .5), A["pent"] + .3 + .17 * i, .16, -.3 + .15 * i)
    put(S, glock(m2f(93), .4, R, .5), A["again"] + .1, .25, .1); put(S, whoosh(.3, R, peak=.4), A["again"] - .12, .4)
    put(S, whoosh(.3, R, peak=.5, f_lo=600, f_hi=3600), A["end"] + .02, .6, .3); put(S, clink(R, 3400, .7), word(20, "stop") + .42, .9, .3); put(S, clank(R, 1.0), word(20, "stop") + .42, .75); cue(word(20, "stop") + .42, "last clank: the hooks")
    return S


# ------------------------------------------------------------------ music (original): G minor pizzicato -> fairground march -> night swing
def music():
    M = buf(); r = rng(21); P = lambda n, v=.6, d=.5, **k: pluck(m2f(n), v, r, d, **k)
    H = lambda ns_, t, d, v, g: [put(M, brass(m2f(n), d, v, r, "tuba" if n < 46 else "horn"), t, g) for n in ns_]
    Pd = lambda ns_, a, b, g, v=.5, att=.3, rel=.2, warm=900: put(M, pad([m2f(n) for n in ns_], b - a, v, r, att=att, rel=rel, warm=warm), a, g)
    ost = lambda t0, t1, step, notes, g0, g1: [put(M, P(notes[i % len(notes)], .85, .25, bright=.6), t, g0 + (g1 - g0) * (t - t0) / (t1 - t0), .3 if i % 2 else -.3) for i, t in enumerate(np.arange(t0, t1 - .05, step))]

    def oompah(t0, t1, bpm, bars, mel, lvl=1.0, voice="pluck", drum=True, start=0):
        """tuba on 1, off-beat pizzicato chord, tune on top: mel[k] = [(beat offset, note)] per beat"""
        b = 60 / bpm; t, k = t0, start
        while t < t1 - b * .5:
            root, ch = bars[(k // 2) % len(bars)]
            if k % 2 == 0: put(M, brass(m2f(root if k % 4 == 0 else root - 5), b * .55, .55, r, "tuba"), t, .55 * lvl); put(M, P(root, .7, .4, bright=.3), t, .6 * lvl, -.1)
            else:
                for n in ch: put(M, P(n, .5, .2, bright=.6), t, .33 * lvl, .2)
                if drum: put(M, brush(.35, r, .15), t, .5 * lvl, .2)
            for o, n in mel[k % len(mel)]:
                if t + o * b < t1 - .08:
                    if voice == "whistle": put(M, glock(m2f(n + 12), .4, r, .6), t + o * b, .22 * lvl, .2)
                    put(M, vibes(m2f(n), .5, r, .8), t + o * b, .40 * lvl, .25); put(M, P(n, .5, .3), t + o * b, .42 * lvl, -.25)
            t += b; k += 1
        return k

    Gm, Cm, D7, Eb, Bb, F = (43, (58, 62, 67)), (48, (60, 63, 67)), (38, (60, 62, 66)), (39, (58, 63, 67)), (46, (58, 62, 65)), (41, (57, 60, 65))
    TUNE = [[(0, 74), (.5, 75)], [(0, 74)], [(0, 70), (.5, 72)], [(0, 74)], [(0, 75), (.5, 74)], [(0, 72)], [(0, 69), (.5, 70)], [(0, 72)], [(0, 74), (.5, 75)], [(0, 77)], [(0, 79), (.5, 77)], [(0, 75)], [(0, 74), (.5, 72)], [(0, 70)], [(0, 69), (.5, 66)], [(0, 67)]]
    # hook: tight pulse, one held shiver, hole before the street
    ost(.05, A["hookdown"] + .55, .15, [43, 55, 43, 54, 43, 55, 46, 54], .6, 1.0); Pd((43, 50, 54, 58), .0, Z["hookdown"], .5, att=.3, rel=.12, warm=1000)
    put(M, timpani(m2f(43), .7, r, 1.0), A["hookrope"], .7); put(M, timpani(m2f(38), .9, r, 1.3), A["hookdown"], .8)
    # street .. nobody: the salesman's tune; it sags when nobody buys
    k = oompah(A["street"], A["nobody"] - .05, 132, [Gm, Cm, D7, Gm], TUNE, 1.0, "whistle")
    oompah(A["nobody"], Z["nobody"] - .3, 104, [Eb, D7], [[(0, 70)], [(0, 69)], [(0, 67)], [(0, 66)]], .8, drum=False)
    # fray / fall: tremolo up, hit on the smash, falling tuba
    ost(A["fray"], B["snap1"], .1, [62, 63], .3, .9); Pd((38, 44, 50, 56), A["fray"], B["smash"], .6, att=.1, rel=.05, warm=1300)
    for t0, v in snare_roll(B["snap1"] + .1, B["smash"] - .03, .2, .9, r, rate=28): put(M, snare(v * .5, r, .1, buzz=True), t0, .5)
    H((31, 38, 43, 49), B["smash"], .7, .95, .5); put(M, cymbal(.8, r, 2.0), B["smash"], .5); put(M, timpani(m2f(31), 1, r, 1.8), B["smash"], .9)
    # swear: the tune tries again; buyers: suspicious; doubt: three low notes = the doubter's motif
    oompah(A["swear"], Z["swear"] - .05, 132, [Gm, F], TUNE[8:], .9, "whistle"); oompah(A["buyers"], Z["buyers"] - .1, 120, [Cm, D7], [[], [(.5, 63)], [], [(.5, 62)]], .8, drum=False)
    def doubt(t0, g=1.0):
        for i, (n, d) in enumerate(((55, .18), (54, .18), (50, .5))): put(M, brass(m2f(n), d, .6, r, "horn"), t0 + i * .22, .42 * g); put(M, brass(m2f(n - 12), d, .6, r, "tuba"), t0 + i * .22, .42 * g)
    doubt(A["doubt"] + .05); Pd((50, 54, 60), A["stops"], Z["stops"], .35, att=.6, rel=.4, warm=700)
    for i, n in enumerate((67, 70, 74)): put(M, vibes(m2f(n), .5, r, 1.4), B["stopTalk"] + .45 + i * .14, .4, .2)
    # Crystal Palace: full fairground march
    H((43, 50, 55, 59, 62), A["hall"], .5, .8, .3); put(M, cymbal(.6, r, 1.8), A["hall"], .4)
    G, C, D, Em = (43, (59, 62, 67)), (48, (60, 64, 67)), (38, (57, 60, 66)), (40, (59, 64, 67))
    oompah(A["hall"] + .05, B["lift"] - .05, 138, [G, C, D, G], [[(0, 79), (.5, 78)], [(0, 79)], [(0, 74)], [(.5, 74)], [(0, 76), (.5, 74)], [(0, 72)], [(0, 71), (.5, 72)], [(0, 74)]], 1.15, "whistle")
    b = 60 / 138
    for i, t0 in enumerate(np.arange(A["hall"] + .05, B["lift"], b)): put(M, snare(.45 if i % 2 else .25, r, .2), t0, .35); put(M, snare(.2, r, .15), t0 + b * .5, .3)
    for t0, v in snare_roll(B["lift"], A["high"], .2, .7, r, rate=26): put(M, snare(v * .45, r, .1, buzz=True), t0, .45)
    # high .. cutit: the floor is far away; roll tightens; nothing under "Cut it!"
    Pd((38, 45, 50, 57), A["high"], A["man"], .6, att=.3, rel=.3, warm=800); Pd((39, 46, 51, 57), A["man"], A["cutit"] + .1, .65, att=.2, rel=.1, warm=1000)
    for i, t0 in enumerate(np.arange(A["high"], A["cutit"], .5)): put(M, timpani(m2f(38), .35 + .06 * i, r, .8), t0, .65)
    for t0, v in snare_roll(A["look"], A["cutit"] + .02, .12, .7, r, rate=26): put(M, snare(v * .5, r, .1, buzz=True), t0, .5)
    H((38, 44, 50), B["cutit"] + .48, .2, .9, .42)
    # chop / scream / drop: shrieking brass, run down the stairs, stop dead
    for n in (38, 44, 50, 53, 59): put(M, brass(m2f(n), .8, 1.0, r, "tuba" if n < 46 else "horn", fall=.3), B["chop"], .42)
    put(M, cymbal(1, r, 2.4, 1.2), B["chop"], .6); ost(B["chop"] + .15, B["stop"] - .1, .1, [62, 59, 56, 53], .7, 1.1)
    for i, n in enumerate(range(74, 50, -1)):
        t0 = A["drop"] + i * (B["stop"] - .1 - A["drop"]) / 24; put(M, P(n, .9, .2, bright=.8), t0, .55)
    for t0, v in snare_roll(A["drop"], B["stop"] - .08, .3, 1.0, r, rate=28): put(M, snare(v * .6, r, .1, buzz=True), t0, .6)
    put(M, timpani(m2f(31), 1.0, r, 2.2), B["stop"], 1.1); H((31, 38), B["stop"], .3, 1.0, .6)
    # inches: one dry tick-tock; safe: a tiny bow; cheer: fanfare
    for i, n in enumerate((79, 78)): put(M, P(n, .5, .3), B["stop"] + .95 + .22 * i, .5)
    for i, n in enumerate((67, 71, 74)): put(M, P(n, .6, .5), B["safe"] + .1 + i * .16, .6, .1)
    for t0, ch, d in ((B["cheer"], (43, 50, 59, 62, 67), .2), (B["cheer"] + .25, (43, 50, 59, 62, 67), .2), (B["cheer"] + .5, (48, 55, 60, 64, 72), .6)): H(ch, t0, d, .85, .24)
    put(M, cymbal(.9, r, 2.0), B["cheer"] + .5, .45)
    # mechanism: curious clockwork; builds to the hook
    T = A["mech"] + .1; ost(T, B["cut2"] - .05, .2, [43, 62, 50, 67, 46, 62, 50, 65], .55, .75)
    for i, t0 in enumerate(np.arange(T, B["cut2"], .8)): put(M, vibes(m2f((79, 77, 74, 75, 82, 79)[i % 6]), .45, r, 1.4), t0, .4, .3)
    Pd((43, 50, 58), T, B["hold"], .35, warm=700); Pd((48, 55, 63), B["hold"], A["bent"], .4, warm=900); Pd((39, 51, 58, 62), A["bent"], B["cut2"], .45, warm=900)
    H((38, 45), B["cut2"], .15, .8, .4); ost(B["jam"], B["teeth"] - .1, .1, [50, 54, 57, 60], .5, 1.0); Pd((38, 50, 57, 60), B["flat"], B["teeth"] - .08, .5, att=.1, rel=.03, warm=1200)
    H((31, 43, 50, 59, 62), B["teeth"] - 2 / 30, .8, .95, .38); put(M, timpani(m2f(31), 1, r, 1.8), B["teeth"] - 2 / 30, .8)
    # hang: proud, slow version of the salesman's tune, now in G major
    L = Z["hang"] - A["hang"]; Pd((43, 50, 59, 66), A["hang"], A["hang"] + L / 2, .6, att=.25, rel=.2, warm=1300); Pd((48, 55, 64, 67), A["hang"] + L / 2, Z["hang"], .6, att=.1, rel=.3, warm=1400)
    for i, n in enumerate((74, 76, 74, 71, 74, 79, 78, 74, 76)): put(M, brass(m2f(n - 12), .38, .55, r, "horn"), A["hang"] + .2 + i * .42, .3); put(M, vibes(m2f(n), .45, r, 1.2), A["hang"] + .2 + i * .42, .35, .2)
    # shop / ride: a light waltz-like climb; attic / stairs: tired low version
    oompah(A["shop"], A["ride"], 132, [G, C], [[(0, 79)], [(.5, 78)], [(0, 76)], [(.5, 74)]], .95, "whistle")
    n_ = 12; L = Z["ride"] - A["ride"]
    for i in range(n_): put(M, musicbox(m2f((67, 71, 74, 79, 71, 74, 79, 83, 74, 79, 83, 86)[i]), .6, r, 1.1), A["ride"] + .05 + i * L / n_, .5, .15); put(M, P((43, 50, 55, 50)[i % 4], .6, .4), A["ride"] + .05 + i * L / n_, .6)
    Pd((40, 47, 55, 59), A["attic"], Z["attic"], .5, att=.3, warm=700)
    for i, n in enumerate((71, 69, 67, 64, 66, 64)): put(M, musicbox(m2f(n), .5, r, 1.3), A["attic"] + .15 + i * .4, .4, -.2)
    for i in range(6): put(M, brass(m2f((40, 42, 43, 45, 47, 48)[i]), .2, .6, r, "tuba"), A["stairs"] + .05 + i * .31, .55); put(M, P((52, 54, 55, 57, 59, 60)[i], .6, .3), A["stairs"] + .05 + i * .31, .5)
    # penthouse: smoky night swing
    b = 60 / 112; WALK = (43, 47, 50, 52, 53, 52, 50, 47)
    for i, t0 in enumerate(np.arange(A["pent"] + .05, A["again"] - .05, b)):
        put(M, P(WALK[i % 8], .85, .6, bright=.25), t0, 1.0, -.1); put(M, brush(.5 if i % 2 else .3, r, .22, swish=bool(i % 2)), t0, .6, .2); put(M, brush(.25, r, .12), t0 + b * .66, .4, .2)
    for o, n in ((0, 78), (.66, 81), (1, 83), (2.66, 81), (3, 78)): put(M, vibes(m2f(n), .55, r, 1.8), A["pent"] + .05 + o * b, .5, .25)
    Pd((53, 59, 64, 69), A["pent"], A["again"], .5, att=.2, rel=.2, warm=1200)
    # the doubter again, then the button: "Then you stop." - clank - last chord
    doubt(A["again"] + .05); T = word(20, "stop") + .42
    for i, n in enumerate((62, 66, 69)): put(M, P(n, .6, .5), A["end"] + .1 + i * .2, .5)
    Pd((43, 50, 59, 66, 69), T, DUR + .1, .75, att=.02, rel=.7, warm=1500); H((31, 43, 50), T, .3, .7, .4); put(M, vibes(m2f(83), .6, r, 2.0), T + .05, .5, .2); put(M, glock(m2f(90), .5, r, 1.6), T + .3, .3)
    return M


# ------------------------------------------------------------------ mix
def main():
    v, _ = read_wav(os.path.join(HERE, "..", "voice", "voice.wav")); v = st(v)
    V = buf(); n = min(N, v.shape[1]); V[:, :n] = v[:, :n]
    x = hp(V[0], 75, 2); x = x + .22 * bp(x, 120, 260, 1) + .16 * hp(x, 4200, 1)  # a little body and air
    V = np.vstack([x, x]); V = .97 * V + .03 * convolve_st(V, make_ir(.35, 5, hf=.6))[:, :N]
    S, M = sfx(), music()
    M = .84 * M + .16 * convolve_st(M, make_ir(1.3, 3, hf=.6))[:, :N]
    S = .9 * S + .1 * convolve_st(S, make_ir(1.0, 8, hf=.5))[:, :N]
    def level(x, ratio, tau):  # gentle glue compression: small sounds stay audible next to the crashes
        k = np.exp(-1 / (tau * SR)); e = np.sqrt(lfilter([1 - k], [1, -k], np.mean(x ** 2, axis=0)) + 1e-10); ref = np.sqrt(np.mean(x ** 2)); return x * np.clip((e / ref) ** (1 / ratio - 1), .3, 3.2)
    S, M = level(S, 2.0, .12), level(M, 1.5, .3)
    # standard offsets: voice unchanged, music +3 dB, SFX -6 dB, over -21 LUFS beds
    V = norm_to(V, -16.0, "integrated"); M = norm_to(M, -23.0, "integrated") * dbg(3.0); S = norm_to(S, -15.5, "integrated") * dbg(-6.0)
    rl = np.exp(-1 / (.16 * SR)); pk = lfilter([1 - rl], [1, -rl], (np.abs(V).max(axis=0) > .02).astype(float))
    duck = np.clip(pk * 1.6, 0, 1); gM, gS = dbg(-7.5 * duck), dbg(-5.0 * duck)
    mix = V + M * gM + S * gS
    from scipy.ndimage import minimum_filter1d
    from scipy.signal import fftconvolve, resample_poly
    win = np.hanning(ns(.006)); win /= win.sum()
    for _ in range(5):  # loudness target, then a zero-overshoot limiter: windowed-minimum gain, smoothed by a shorter window
        mix = norm_to(mix, -14.0, "integrated"); pkx = np.abs(resample_poly(mix, 4, 1, axis=-1)).max(axis=0)[: N * 4].reshape(N, 4).max(axis=1); gr = np.minimum(1.0, dbg(-1.2) / np.maximum(pkx, 1e-9))
        mix = mix * fftconvolve(minimum_filter1d(gr, ns(.0065)) - 1, win, "same") + mix
    tp = true_peak(mix)
    if tp > -1.0: mix *= dbg(-1.0 - tp)
    mix = fades(mix, .002, .3)
    os.makedirs(os.path.join(HERE, "stems"), exist_ok=True)
    for name, y in (("voice", V), ("music", M * gM), ("sfx", S * gS)): write_wav(os.path.join(HERE, "stems", f"{name}.wav"), y)
    write_wav(os.path.join(HERE, "mix.wav"), mix)
    with open(os.path.join(HERE, "cues.md"), "w") as fh:
        fh.write("# Sound cues (s, frame @30)\n\n" + "".join(f"- {t0:6.2f} s (f {round(t0 * FPS):4d}): {w}\n" for t0, w in sorted(cues)))
    print(f"mix {mix.shape[1] / SR:.3f} s, {integrated(mix):.1f} LUFS, {true_peak(mix):.1f} dBTP")
    # balance table: voice vs music vs SFX, dB RMS per shot
    db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
    for s in J["shots"]:
        a, b = ns(s["a"] / FPS), ns(s["b"] / FPS); print(f"{s['k']:8s} {s['a']/FPS:5.1f}s  V {db(V[:, a:b]):6.1f}  M {db((M*gM)[:, a:b]):6.1f}  S {db((S*gS)[:, a:b]):6.1f}")


if __name__ == "__main__":
    main()
