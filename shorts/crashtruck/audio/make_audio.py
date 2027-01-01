# Soundtrack for "Paid to Get Crashed Into": synthesized SFX on the picture's event frames (shots.json, exported from
# story.ts) + an original sneaky-jazz / suspense score that follows the story, ducked under the voice. 48 kHz stereo,
# exact picture length. Run here with a python that has numpy + scipy: make_audio.py -> mix.wav, stems/, cues.md
import json, os
import numpy as np
from scipy.signal import lfilter
from dsp import SR, ns, tt, rng, lp, hp, bp, curve, pan, st, place, make_ir, convolve_st, integrated, norm_to, true_peak, dbg, read_wav, write_wav, phase, modal, fades, smooth_noise
from instruments import m2f, brass, glock, vibes, musicbox, pluck, snare, snare_roll, cymbal, timpani, pad, whistle, brush
from sfx_gen import creak, clink, whoosh, whoa, crickets, breeze, boot, hammer_hit, rattle, bolt_strain, CHAIN, TIMBER

HERE = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(HERE, "shots.json")))
W = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
FPS, TOTAL = 30, J["total"]
DUR, N = TOTAL / FPS, ns(TOTAL / FPS)
A = {s["k"]: s["a"] / FPS for s in J["shots"]}; Z = {s["k"]: s["b"] / FPS for s in J["shots"]}
B = {k: v / FPS for k, v in J["B"].items()}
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
def air(d, r, lvl=1.0):
    """night motorway bed: far tyre rumble + air"""
    n = ns(d); m = 0.7 + 0.3 * smooth_noise(n, r, 0.4)
    return seg(np.vstack([lp(r.standard_normal(n), 260, 2) * 1.5 + 0.10 * bp(r.standard_normal(n), 500, 2600, 1) for _ in (0, 1)]) * m * 0.12 * lvl, 0.03, 0.06)


def motor(d, r, f0=38.0, f1=None, rough=0.3, bright=700):
    """engine: pulse train through body resonances; f0..f1 = firing rate"""
    n = ns(d); f = np.linspace(f0, f1 or f0, n) * (1 + 0.012 * smooth_noise(n, r, 7))
    ph = phase(f) / (2 * np.pi)
    x = (1 - (ph % 1)) ** 3 * (1 + rough * smooth_noise(n, r, 30)) - 0.25 + 0.5 * np.sin(np.pi * ph)
    x = lp(x, bright, 2) + 0.5 * bp(x, 80, 240, 1) + 0.05 * bp(r.standard_normal(n), 300, 1500, 1)
    return x - x.mean()


def passby(r, d=1.5, pk=0.55, v=1.0, side=1):
    """car passing: tyre hiss + engine, Doppler drop, pans across"""
    n = ns(d); t = np.arange(n) / SR - pk * d; near = 1 / (1 + (t * 7 * v) ** 2); f = 92 * v * (1 - 0.14 * np.tanh(t * 9))
    x = bp(r.standard_normal(n), 300, 3200, 1) * 0.55 + lp(r.standard_normal(n), 300, 2) * 1.2 + 0.35 * np.sign(np.sin(phase(f))) * 0.5
    x = lp(x, 5200, 1) * near * 0.9; q = np.clip(side * np.tanh(t * 5), -0.9, 0.9)
    return seg(np.vstack([x * np.sqrt((1 - q) / 2), x * np.sqrt((1 + q) / 2)]) * 1.3)


def horn(d, r):
    """truck air horn: three detuned reeds"""
    t = tt(d); out = np.zeros(len(t)); env = np.clip(t / 0.025, 0, 1) * np.clip((d - t) / 0.06, 0, 1)
    for f, g in ((233, 1.0), (294, 0.9), (350, 0.7)):
        p = phase(f * (1 - 0.04 * np.exp(-t / 0.03)) * (1 + 0.003 * np.sin(2 * np.pi * 5.3 * t)))
        out += g * sum(np.sin(k * p + k) / k ** 0.75 for k in range(1, 16))
    return bp(np.tanh(out * 0.9), 180, 4200, 1) * env


def click(r, lo=False):
    t = tt(0.06); x = hp(r.standard_normal(len(t)), 1500) * np.exp(-t / 0.0025)
    return x * 0.5 + np.sin(2 * np.pi * (420 if lo else 640) * t) * np.exp(-t / 0.012) * 0.7


def heart(r, a=1.0):
    t = tt(0.5); one = lambda f: np.sin(phase(f * (1 + 0.9 * np.exp(-t / 0.02)))) * np.exp(-t / 0.075)
    x = one(52); y = np.zeros_like(x); k = ns(0.19); y[k:] = one(46)[:-k] * 0.75
    return (x + y) * a * 1.6


def snore(r, inn=True):
    d = 0.75 if inn else 0.6; t = tt(d); e = np.sin(np.pi * t / d) ** 1.3
    if inn:
        rate = 27 + 9 * t / d; p = (phase(rate) / (2 * np.pi)) % 1
        x = (bp(r.standard_normal(len(t)), 180, 1500, 1) * (0.25 + (1 - p) ** 4)) * 1.5 + 0.5 * np.sin(phase(95 + 20 * t)) * (1 - p) ** 3
        return lp(x, 1700, 2) * e
    return bp(r.standard_normal(len(t)), 700, 2600, 1) * e * 0.35 + 0.25 * np.sin(phase(880 - 420 * t / d)) * e ** 2


def crunch(r, big=1.0, d=0.5):
    """sheet metal folding: bursts of short bent-metal modes"""
    out = np.zeros(ns(d + 0.9))
    for _ in range(int(16 * big)):
        t0 = d * r.random() ** 1.7; f = r.uniform(180, 1400)
        m = modal(0.5, [(f * k, g, tau) for k, g, tau in ((1, 1, .07), (1.53, .7, .05), (2.37, .5, .035), (3.9, .3, .02))], r, glide=-0.12)
        nz = bp(r.standard_normal(len(m)), 400, 5000, 1) * np.exp(-tt(0.5)[: len(m)] / 0.025)
        place_m(out, (m * 0.6 + nz * 0.6) * r.uniform(0.3, 1), t0)
    return np.tanh(out * 1.2)


def place_m(o, x, t):
    i = ns(t); n = min(len(x), len(o) - i)
    if n > 0: o[i:i + n] += x[:n]


def crash_hit(r, big=1.0):
    d = 3.2; t = tt(d); nz = r.standard_normal(len(t))
    sub = np.sin(phase(38 * (1 + 1.6 * np.exp(-t / 0.05)))) * np.exp(-t / 0.55) * 2.3
    body = lp(nz, 900, 2) * np.exp(-t / 0.13) * 2.4 + hp(nz, 1400) * np.exp(-t / 0.05) * 0.8
    L, Q = [], []
    for o in (L, Q):
        x = np.tanh((sub + body) * 1.3) * 1.1
        place_m(x, crunch(r, 1.6 * big, 0.55) * 1.0, 0.01)
        for _ in range(16):  # glass + bits raining down
            place_m(x, clink(r, f0=r.uniform(1800, 5200), dur=0.25) * r.uniform(0.15, 0.4), 0.15 + 1.5 * r.random() ** 1.4)
        place_m(x, modal(2.4, [(f * 0.5, g, 0.5) for f, _q, g in CHAIN[:6]], r) * 0.35, 0.02)
        o.append(x)
    return np.vstack([L[0], Q[0]]) * big


def jackham(d, r, rate=23.0, lvl=1.0):
    """pneumatic breaker: chisel hits + exhaust puffs"""
    n = ns(d); f = rate * (1 + 0.03 * smooth_noise(n, r, 3)); p = (phase(f) / (2 * np.pi)) % 1; t = p / rate
    nz = r.standard_normal(n)
    x = np.sin(2 * np.pi * 72 * t) * np.exp(-t / 0.012) * 1.5 + bp(nz, 1200, 5200, 1) * np.exp(-t / 0.006) * 1.2 + np.sin(2 * np.pi * 1850 * t) * np.exp(-t / 0.008) * 0.5
    x += bp(nz, 250, 1100, 1) * np.exp(-((t - 0.022) / 0.008) ** 2) * 0.9
    return seg(np.tanh(x) * lvl, 0.02, 0.05)


def steam(d, r):
    n = ns(d); return seg(hp(r.standard_normal(n), 3000, 2) * (0.6 + 0.4 * smooth_noise(n, r, 5)) * 0.16, 0.1, 0.1)


def skid(d, r):
    n = ns(d); t = np.arange(n) / SR; f = 980 * (1 - 0.18 * t / d) * (1 + 0.02 * smooth_noise(n, r, 40)); p = phase(f)
    x = np.sin(p + 1.4 * np.sin(1.5 * p)) * 0.6 + bp(r.standard_normal(n), 800, 3500, 1) * 0.7
    return seg(x * (0.6 + 0.4 * smooth_noise(n, r, 22)), 0.02, 0.05)


def riser(d, r, lo=200, hi=5000):
    n = ns(d); u = np.linspace(0, 1, n); k = 8; nz = r.standard_normal(n); out = np.zeros(n)
    for i in range(k):
        c = lo * (hi / lo) ** (i / (k - 1)); out += bp(nz, c * 0.75, c * 1.3, 1) * np.exp(-((u * (k - 1) - i) / 1.3) ** 2)
    tone = np.sin(phase(110 * 2 ** (2 * u))) * 0.25 + np.sin(phase(165 * 2 ** (2 * u))) * 0.2
    return seg((out * 1.3 + tone) * u ** 2, 0.01, 0.012)


def airbrake(r):
    t = tt(0.9); return hp(r.standard_normal(len(t)), 1800, 1) * (np.exp(-t / 0.2) * np.clip(t / 0.01, 0, 1)) * 0.7


def gulp(r):
    t = tt(0.3); return np.sin(phase(190 + 260 * np.clip((t - 0.1) / 0.12, 0, 1))) * np.exp(-((t - 0.14) / 0.055) ** 2) * 0.9 + np.sin(phase(130 * np.ones_like(t))) * np.exp(-((t - 0.05) / 0.03) ** 2) * 0.6


def sip(r):
    t = tt(0.55); return bp(r.standard_normal(len(t)), 1500, 5200, 1) * np.sin(np.pi * t / 0.55) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t)) * 0.5


# ------------------------------------------------------------------ SFX
def sfx():
    S = buf()
    # ---- beds: night motorway under everything, idling truck near the cab
    put(S, air(DUR, R), 0, 1.0)
    for a, b, g in ((0.0, A["hook"] + 1.2, .25), (A["urge"], Z["urge"], .22), (A["arrow"], Z["sit"], .2), (A["ghost"], A["rush2"], .2)):
        put(S, seg(motor(b - a, R, 21, rough=.5, bright=260), .05, .08), a, g)
    # ---- hook: car out of nowhere, hit, debris, silence-y tail
    put(S, seg(motor(B["hit0"], R, 62, 96, bright=1500) * np.linspace(0, 1, ns(B["hit0"])) ** 2.2, .05, .01), 0, .9, -.3)
    put(S, riser(.75, R), B["hit0"] - .75, .5)
    put(S, crash_hit(R, .9), B["hit0"], 1.5); put(S, steam(.8, R), B["hit0"] + .5, .6)
    cue(0, "engine rushing in"); cue(B["hit0"], "crash 1 (hook)")
    # ---- urge: wheel trembling, his pulse
    t = A["urge"] + .1; gap = .95
    while t < Z["urge"] - .3:
        put(S, heart(R), t, .75); t += gap; gap *= .88 if t > B["sweat"] - .6 else .97
    put(S, rattle(Z["urge"] - B["sweat"], R, density=34), B["sweat"], .3)
    put(S, glock(m2f(91), .4, R, .5), B["sweat"], .25); cue(A["urge"], "heartbeat speeding up, wheel rattle from 'urge'")
    # ---- park: truck rolls up, air brakes, arrow thunks on
    L = B["arrow"] - A["park"]
    put(S, seg(motor(L, R, 44, 20, rough=.45, bright=480) * curve(ns(L), [(0, .5), (1.6, 1.3), (L - .6, .7), (L, .35)])[: ns(L)], .05, .1), A["park"], .75, -.15)
    put(S, skid(.28, R), A["arrow"] - .5, .07); put(S, airbrake(R), A["arrow"] - .22, .8, -.1)
    cue(A["park"], "truck pulls up, air brakes")
    put(S, hammer_hit(R, .7), B["arrow"], .5); put(S, click(R), B["arrow"], 1.2)
    put(S, seg(np.sin(phase(100 * np.ones(ns(.5)))) * .3, .01, .2), B["arrow"], .5); cue(B["arrow"], "arrow board thunk + hum")
    # arrow relay: on every 24 frames, off 14.4 frames later, in the shots that show or sit under it
    for k, g in (("sit", .5), ("hours", .6), ("lights", .45), ("ghost", .3), ("shout", .18), ("quiet", .4), ("whatif", .4), ("end", .5)):
        for i in range(int(A[k] * FPS) // 24, int(Z[k] * FPS) // 24 + 1):
            for o, lo in ((0, False), (14.4, True)):
                t0 = (i * 24 + o) / FPS
                if A[k] <= t0 < Z[k] - .05: put(S, click(R, lo), t0, g, .1)
    # ---- sit: slurp; hours: cars swinging past, faster and faster
    put(S, sip(R), A["sit"] + .42, .8, .1); put(S, passby(R, 1.1), A["sit"] + .1, .45); cue(A["sit"] + .42, "coffee slurp")
    t = A["hours"] - .1; k = 0
    while t < Z["hours"] - .5:
        put(S, passby(R, 1.25 - .05 * min(k, 6), v=1 + .08 * (k % 3), side=1 if k % 3 else -1), t, .95); t += max(.33, .62 - .05 * k); k += 1
    put(S, seg(crickets(Z["mirror"] - A["hours"] - 1.6, R), .8, .3), A["hours"] + 1.6, .5)
    cue(A["hours"], "pass-bys accelerate, crickets fade in with the night")
    # ---- mirror: the pair of headlights: far engine growing
    L = Z["mirror"] - A["mirror"]
    put(S, seg(motor(L, R, 50, 66, bright=900) * np.linspace(.03, 1, ns(L)) ** 2, .2, .03), A["mirror"], .7, -.35)
    put(S, glock(m2f(98), .4, R, .8), A["mirror"] + .9, .22, -.2); cue(A["mirror"], "distant engine grows")
    # ---- honk / flash
    put(S, horn(.34, R), B["honk"], 1.9); put(S, horn(.46, R), B["honk"] + .46, 2.0)
    for i in range(9):
        t0 = A["lights"] + i * 8 / FPS / 1
        if t0 < Z["lights"]: put(S, click(R), t0, 1.1); put(S, click(R, True), t0 + 4 / FPS, .9)
    put(S, horn(.3, R), A["lights"] + .55, .3); cue(B["honk"], "air horn x2"); cue(A["lights"], "light switch clicks")
    # ---- rush: on the road with the sleeping car; asleep: inside, muffled, snoring
    L = Z["rush"] - A["rush"]
    put(S, seg(motor(L, R, 74, 80, bright=1700) + .6 * bp(R.standard_normal(ns(L)), 400, 3000, 1), .01, .02), A["rush"], .8)
    L = Z["asleep"] - A["asleep"]
    put(S, seg(lp(motor(L, R, 66), 220, 2), .02, .03), A["asleep"], .6)
    put(S, snore(R), A["asleep"] + .1, 1.5, .1); put(S, snore(R, False), A["asleep"] + .86, 1.2, .1); cue(A["asleep"], "snoring, muffled cabin")
    put(S, snore(R), A["rush"] + .5, .35, .1)
    # ---- ghost: instinct leaps out and sprints off
    put(S, whoosh(.7, R, peak=.3, f_lo=500, f_hi=4200), B["ghost"] - .12, .9, .1)
    for i in range(6): put(S, boot(R, .8), B["ghost"] + .42 + i * .095, .5 - .05 * i, min(.9, .2 + .13 * i))
    put(S, whoa(R, 260, .5), B["ghost"] + .02, .3, .2); cue(B["ghost"], "ghost whoosh + sprint")
    # ---- stay / grip / press: pulse, leather, breath; engine closing in
    t, gap = A["stay"] - .1, .62
    while t < A["press"] + .7:
        put(S, heart(R), t, .95); t += gap; gap = max(.36, gap * .93)
    L = A["rush2"] - A["stay"]
    put(S, seg(motor(L, R, 58, 84, bright=1300) * np.linspace(.05, 1, ns(L)) ** 1.8, .1, .02), A["stay"], .6, -.3)
    put(S, creak(.5, R, rate0=90, rate1=150), A["grip"] + .12, .55); put(S, creak(.35, R, rate0=120, rate1=190), A["grip"] + .8, .5)
    put(S, hammer_hit(R, .35), A["press"] + .3, .45)
    t = tt(.55); put(S, bp(R.standard_normal(len(t)), 900, 4200, 1) * np.sin(np.pi * t / .55) ** 1.5 * .5, A["press"] + .45, .7)
    cue(A["stay"], "heartbeat + engine closing in"); cue(A["grip"], "leather grip squeaks"); cue(A["press"], "sharp inhale")
    # ---- rush2 roar, a hole of silence, BAM
    L = B["bam"] - A["rush2"]
    put(S, seg(motor(L, R, 92, 130, bright=2600) + .8 * bp(R.standard_normal(ns(L)), 400, 4000, 1), .01, .006), A["rush2"], 1.0); put(S, riser(L, R, 300, 7000), A["rush2"], .9)
    i0, i1 = ns(B["bam"] - .075), ns(B["bam"]); S[:, i0:i1] *= .03
    put(S, crash_hit(R, 1.0), B["bam"], 3.0); put(S, crunch(R, 1.5, .8), B["bam"] + .12, .8, -.3)
    cue(B["bam"], "BAM: sub drop, metal, glass (75 ms of silence before it)")
    # ---- jolt: ear ring, rattling cab
    t = tt(1.5); put(S, np.sin(2 * np.pi * 3150 * t) * np.exp(-t / .6) * .10, A["jolt"], .5)
    put(S, rattle(.9, R, density=40, heavy=True), A["jolt"], .6); put(S, creak(.7, R, rate0=40, rate1=26), A["jolt"] + .3, .5)
    for i in range(3): put(S, glock(m2f(96 + 3 * i), .3, R, .5), A["jolt"] + .55 + .13 * i, .16)
    # ---- cushion: bullet time; folds rib by rib like an accordion
    L = B["crumple"] - A["cushion"]; n = ns(L)
    put(S, seg(lp(motor(L, R, 15, 9, bright=200), 160, 2), .15, .05), A["cushion"], 1.3)
    put(S, whoosh(1.0, R, peak=.35, f_lo=120, f_hi=900), A["cushion"] - .3, .8)
    L = Z["cushion"] - B["crumple"]
    put(S, lp(crash_hit(R, .8), 900, 2), B["crumple"], .9)
    for i in range(9):  # nine ribs: each fold a metal "k-chunk", slowing down
        t0 = B["crumple"] + L * .93 * (i / 8) ** 1.35; put(S, crunch(R, .7, .10), t0, .95, .25 - .06 * i); put(S, hammer_hit(R, .6), t0, .5, .2 - .05 * i)
    v = tt(L); acc = sum(np.sign(np.sin(phase(f * (1 - .25 * v / L) * (1 + .01 * np.sin(2 * np.pi * 6 * v))))) for f in (220, 277, 330)) / 3  # squeezed-accordion wheeze
    put(S, seg(bp(acc, 250, 2200, 1) * (.4 + .6 * np.abs(np.sin(np.pi * v * 4))), .05, .15), B["crumple"] + .1, .16); cue(B["crumple"], "nine ribs fold, accordion wheeze")
    put(S, creak(1.3, R, rate0=40, rate1=20, modes=[(f * .55, q, g) for f, q, g in TIMBER]), B["crumple"] + .8, .6)
    # ---- wake + airbag
    put(S, whoa(R, 190, .55), A["wake"] + .25, .55, .05); put(S, skid(.5, R), A["wake"] + .1, .1)
    t = tt(.5); put(S, np.tanh(3 * (lp(R.standard_normal(len(t)), 1500, 2) * np.exp(-t / .03) * 1.5 + np.sin(phase(90 * (1 + np.exp(-t / .02)))) * np.exp(-t / .09))), B["airbag"], .9)
    put(S, steam(1.1, R), B["airbag"] + .1, 1.1); cue(B["airbag"], "airbag pop + hiss")
    # ---- out: door, angry steps, steam
    put(S, hammer_hit(R, .5), A["out"] + .03, .6, -.2); put(S, creak(.35, R, rate0=150, rate1=240), A["out"] - .12, .4, -.2)
    L = B["turn"] - A["out"]; ts = [A["out"] + L * i / 7 for i in range(1, 8)]
    for i, t0 in enumerate(ts): put(S, boot(R, 1.0), t0, .75, -.3 + .05 * i)
    put(S, steam(Z["shout"] - A["out"], R), A["out"], .7, .3); put(S, steam(Z["quiet"] - A["quiet"], R), A["quiet"], .45, .3)
    put(S, hammer_hit(R, .8), B["angry"], .5); put(S, whoosh(.35, R, peak=.4), B["angry"] - .18, .5); cue(A["out"], "door, stomping feet, steam")
    put(S, whoosh(.4, R, peak=.3), A["shout"] - .15, .6)
    # ---- point: sleeve swish, whip pan to the crew
    put(S, whoosh(.3, R, peak=.4, f_lo=600, f_hi=3000), B["point"] - .17, .7, .2)
    put(S, whoosh(.75, R, peak=.55, f_lo=300, f_hi=3500), A["crew"] - .42, .9, .3); cue(B["point"], "point swish + whip pan")
    # ---- crew: three breakers, closer and louder; compressor; shovels; whistle; a car nobody hears
    L = Z["deaf"] - A["crew"]; e = curve(ns(L), [(0, .25), (A["jack"] - A["crew"] - .05, .5), (A["jack"] - A["crew"], 1.25), (A["deaf"] - A["crew"], 1.15), (A["deaf"] - A["crew"] + .05, .8), (L, .8)])[: ns(L)]
    gate = lambda r: np.clip(lp(np.repeat((r.random(int(L * 4) + 2) > .22).astype(float), SR // 4)[: ns(L)], 14, 1), 0, 1)
    put(S, jackham(L, R, 23) * e * gate(R), A["crew"], .8, -.15); put(S, jackham(L, R, 19.5) * e * gate(R), A["crew"], .5, .5); put(S, jackham(L, R, 27) * e * gate(R), A["crew"], .4, -.6)
    put(S, seg(motor(L, R, 31, bright=500), .2, .1), A["crew"], .25, .4)
    for i in range(5): put(S, bp(R.standard_normal(ns(.3)), 700, 4000, 1) * np.exp(-tt(.3) / .09) * .7, A["crew"] + .5 + i * 1.07, .5, .3)
    s0, w = whistle([(0, .2, 79, .7), (.22, .18, 83, .7), (.42, .3, 86, .7), (.75, .22, 83, .6), (1.0, .35, 79, .6)], R)
    put(S, w, A["deaf"] + .1 + s0, .5, .1); put(S, passby(R, 1.5, v=1.15), word(14, "car") - .8, 1.0); cue(A["crew"], "jackhammers, compressor, shovels"); cue(A["deaf"], "a worker whistles; a car passes unheard")
    # ---- quiet: everything stops. Night, crickets, one gulp
    put(S, seg(crickets(Z["quiet"] - A["quiet"], R), .15, .15), A["quiet"], .9); put(S, lp(jackham(Z["quiet"] - A["quiet"], R, 23), 500, 2), A["quiet"], .05, .7)
    put(S, gulp(R), B["quiet"] + .3, .8); cue(A["quiet"], "noise drops to crickets"); cue(B["quiet"] + .3, "gulp")
    # ---- what if: tape-rewind, the truck leaves, the car comes on
    put(S, whoosh(.8, R, peak=.75, f_lo=250, f_hi=5000)[::-1], A["whatif"] - .4, .8)
    L = Z["near"] - B["moved"]
    put(S, seg(motor(1.9, R, 24, 52, rough=.5, bright=600), .1, .9), B["moved"] - .1, .65, .2); put(S, airbrake(R), B["moved"] - .1, .5)
    put(S, seg(motor(L - .6, R, 60, 112, bright=2000) * np.linspace(.05, 1, ns(L - .6)) ** 1.6, .1, .01), B["moved"] + .6, .9, -.2)
    put(S, riser(Z["near"] - A["near"] + .5, R, 300, 7500), A["near"] - .5, .95); put(S, skid(Z["near"] - A["near"] - .2, R), A["near"] + .2, .28, -.1)
    for i in range(3): put(S, whoa(R, 170 + 50 * i, .5), A["near"] + .2 + .09 * i, .4, -.5 + .5 * i)
    cue(A["whatif"], "rewind"); cue(A["near"], "riser, skid, shouts")
    # ---- end: cut to calm
    i0 = ns(A["end"]); S[:, i0 - ns(.03):i0] *= .05
    t = tt(1.6); put(S, np.sin(phase(44 * (1 + .8 * np.exp(-t / .05)))) * np.exp(-t / .4) * 1.4, A["end"], .9)
    L = DUR - A["end"]; put(S, lp(jackham(L, R, 23), 900, 2), A["end"], .10, .5); put(S, seg(crickets(L, R), .1, .2), A["end"], .5); put(S, steam(L, R), A["end"], .3, -.4); put(S, sip(R), A["end"] + 1.5, .45, .2)
    cue(A["end"], "soft boom, back to the calm night")
    return S


# ------------------------------------------------------------------ music (original): D-minor tiptoe swing -> suspense -> warm D major
def music():
    M = buf(); r = rng(12); P = lambda n, v=.6, d=.5, **k: pluck(m2f(n), v, r, d, **k)
    low = lambda n, t, v=.7, d=.35, g=.7: put(M, brass(m2f(n), d, v, r, "tuba"), t, g)

    def swing(t0, t1, bpm, bars, mel, lvl=1.0, hats=True, start=0):
        b = 60 / bpm; t = t0; k = start
        while t < t1 - b * .6:
            put(M, P(bars[k % len(bars)], .8, .55, bright=.25), t, .95 * lvl, -.1); low(bars[k % len(bars)] - 12 if bars[k % len(bars)] > 45 else bars[k % len(bars)], t, .4, .2, .3 * lvl)
            if hats: put(M, brush(.5 if k % 2 else .3, r, .2), t, .55 * lvl, .2); put(M, brush(.25, r, .12), t + b * .66, .4 * lvl, .2)
            for o, n in mel[k % len(mel)]:
                if t + o * b < t1 - .08: put(M, vibes(m2f(n), .5, r, .9), t + o * b, .42 * lvl, .25); put(M, P(n, .45, .3), t + o * b, .35 * lvl, -.25)
            t += b; k += 1
        return k

    ost = lambda t0, t1, step, notes, g0, g1: [put(M, P(notes[i % len(notes)], .85, .25, bright=.6), t, g0 + (g1 - g0) * (t - t0) / (t1 - t0), .3 if i % 2 else -.3) for i, t in enumerate(np.arange(t0, t1 - .05, step))]
    BASS = [38, 41, 45, 44, 43, 41, 40, 37]
    MEL = [[(0, 74)], [(.66, 77)], [(0, 76), (.66, 74)], [], [(0, 70), (.66, 74)], [(.66, 73)], [(0, 76)], [(.66, 69)]]
    # hook: pulse + roll into the first hit, brass stab
    ost(0.05, B["hit0"], .14, [38, 38, 50, 38, 41, 38], .4, .9)
    for t0, v in snare_roll(.5, B["hit0"] - .02, .1, .8, r, rate=26): put(M, snare(v * .5, r, .1, buzz=True), t0, .5)
    for n in (38, 45, 50, 53): put(M, brass(m2f(n), .5, .9, r, "horn" if n > 45 else "tuba"), B["hit0"], .5)
    put(M, cymbal(.9, r, 2.4), B["hit0"], .55)
    # urge: nervous tiptoe; trill when he sweats
    swing(A["urge"] + .1, B["sweat"] - .05, 124, BASS, MEL, .8)
    put(M, pad([m2f(n) for n in (38, 44, 50)], Z["urge"] - B["sweat"], .5, r, att=.05, rel=.15, warm=900), B["sweat"], .55)
    ost(B["sweat"], Z["urge"] - .05, .1, [74, 75], .25, .5)
    # park .. sit: the theme, relaxed swing; stop for the arrow thunk
    k = swing(A["park"], B["arrow"] - .25, 124, BASS, MEL, 1.0)
    for n in (41, 48, 57, 60, 64): put(M, brass(m2f(n), .35, .7, r, "horn" if n > 45 else "tuba"), B["arrow"], .32)
    k = swing(B["arrow"] + .48, Z["sit"] + .05, 124, BASS, MEL, .9, start=k)
    # hours: double-time
    swing(A["hours"], Z["hours"] - .25, 168, [38, 45, 41, 45, 43, 50, 40, 45], [[(0, 74), (.5, 77)], [(0, 81)], [(0, 79), (.5, 77)], [(.5, 76)]], 1.0)
    put(M, cymbal(.35, r, 1.8), Z["hours"] - .3, .3)
    # mirror: the floor drops out
    L = Z["mirror"] - A["mirror"]; put(M, pad([m2f(n) for n in (38, 39, 45, 51)], L, .55, r, att=.5, rel=.15, warm=800), A["mirror"], .7)
    for i, t0 in enumerate(np.arange(A["mirror"] + .2, Z["mirror"] - .2, .74)): put(M, timpani(m2f(38), .35 + .05 * i, r, .8), t0, .6)
    ost(word(4, "and"), Z["mirror"], .17, [50, 51, 50, 53], .15, .6)
    # honk .. rush: driving ostinato
    for t0 in (B["honk"], B["honk"] + .46): put(M, brass(m2f(44), .3, .8, r, "tuba"), t0, .5)
    ost(A["lights"], Z["rush"], .15, [38, 50, 38, 51, 38, 53, 38, 51], .6, 1.0)
    for i, t0 in enumerate(np.arange(A["lights"], Z["rush"] - .1, .3)): put(M, timpani(m2f(38 if i % 4 < 3 else 41), .6, r, .5), t0, .6)
    # asleep: lullaby on a music box
    for i, n in enumerate([81, 78, 81, 78, 74, 76, 78, 74]): put(M, musicbox(m2f(n), .6, r, 1.1), A["asleep"] + .05 + i * .18, .6, .15)
    # ghost .. press: build, higher each time; everything stops just before the hit
    T1 = A["press"] + .95
    ost(A["ghost"], A["stay"], .15, [38, 50, 39, 51], .45, .7); ost(A["stay"], A["grip"], .14, [38, 50, 41, 53], .6, .9); ost(A["grip"], T1, .125, [41, 53, 42, 54], .75, 1.1)
    put(M, pad([m2f(n) for n in (38, 45, 50, 56)], A["grip"] - A["stay"], .5, r, att=.6, rel=.2, warm=900), A["stay"], .5); put(M, pad([m2f(n) for n in (41, 47, 53, 59)], T1 - A["grip"], .6, r, att=.1, rel=.05, warm=1400), A["grip"], .6)
    for i, t0 in enumerate(np.arange(A["stay"], T1 - .1, .56)): put(M, timpani(m2f(38 + i // 3), .5 + .05 * i, r, .7), t0, .6)
    for t0, v in snare_roll(A["rush2"], B["bam"] - .1, .4, 1.0, r, rate=28): put(M, snare(v * .6, r, .1, buzz=True), t0, .6)
    # BAM
    for n in (26, 33, 38, 44, 50): put(M, brass(m2f(n), .9, 1.0, r, "tuba" if n < 45 else "horn", fall=.4), B["bam"], .6)
    put(M, cymbal(1.0, r, 3.2, 1.2), B["bam"], .8); put(M, timpani(m2f(26), 1.0, r, 2.4), B["bam"], 1.1)
    # cushion: slow-motion wonder (Dmaj7/E), vibes falling like shards
    L = Z["cushion"] - A["cushion"]; put(M, pad([m2f(n) for n in (38, 50, 57, 61, 66)], L, .6, r, att=.5, rel=.3, warm=1500), A["cushion"], .75)
    for i, n in enumerate([85, 81, 78, 88, 85, 81, 76, 90, 85, 81, 78, 73]): put(M, vibes(m2f(n), .4, r, 1.6), A["cushion"] + .25 + i * .36, .4, .5 * np.sin(i * 2.1))
    put(M, timpani(m2f(38), .8, r, 1.6), B["crumple"], .7)
    # wake / out: the tiptoe comes back, grumpy
    for i, n in enumerate((62, 65, 68, 71)): put(M, brass(m2f(n), .25, .6, r, "horn"), A["wake"] + .2 + .04 * i, .25)
    swing(B["airbag"] + .45, B["angry"] - .1, 124, [38, 38, 41, 40, 38, 37, 36, 37], [[(.66, 62)], [], [(0, 65), (.66, 64)], []], .95)
    for t0, c in ((B["angry"], (38, 44, 50, 56)), (B["angry"] + .3, (38, 44, 50, 56)), (A["shout"], (36, 42, 48, 54))):
        for n in c: put(M, brass(m2f(n), .2, .85, r, "tuba" if n < 45 else "horn"), t0, .42)
    # shout: stop-time stabs, then a beat of nothing
    for i, t0 in enumerate(np.arange(A["shout"] + .55, Z["shout"] - .3, .48)): put(M, brass(m2f(38 - i % 2), .15, .8, r, "tuba"), t0, .55); put(M, snare(.4, r, .12), t0, .35)
    for i, n in enumerate((74, 76, 81)): put(M, P(n, .6, .6), B["point"] + i * .12, .5, .2)
    # crew: hammering groove
    swing(A["crew"] + .05, Z["deaf"] - .05, 138, [43, 43, 46, 43, 41, 41, 45, 41], [[(0, 67)], [(.66, 70)], [(0, 74)], [(.66, 72), (.33, 70)]], .95)
    # quiet: one held, hollow chord
    put(M, pad([m2f(n) for n in (38, 45, 52, 57)], Z["quiet"] - A["quiet"] - .1, .45, r, att=.5, rel=.3, warm=700), A["quiet"] + .15, .5); put(M, vibes(m2f(69), .5, r, 2.4), B["quiet"], .5)
    # what if .. near: clock + climbing strings, then cut
    for i, t0 in enumerate(np.arange(A["whatif"], A["near"], .3)): put(M, P(86 if i % 2 else 81, .5, .12, bright=.9), t0, .4, .3 if i % 2 else -.3)
    for (a, b, c) in ((A["whatif"], A["whatif"] + 1.35, (38, 45, 50, 53)), (A["whatif"] + 1.35, A["near"], (39, 46, 51, 55)), (A["near"], Z["near"] - .03, (41, 47, 53, 59, 62))): put(M, pad([m2f(n) for n in c], b - a, .6, r, att=.15, rel=.06, warm=1300), a, .65)
    ost(B["moved"], Z["near"], .13, [50, 53, 51, 54], .4, 1.1)
    for t0, v in snare_roll(A["near"], Z["near"] - .03, .2, 1.0, r, rate=28): put(M, snare(v * .6, r, .1, buzz=True), t0, .6)
    # end: warm D major, the tiptoe tune at peace
    put(M, pad([m2f(n) for n in (38, 45, 54, 57, 62)], DUR - A["end"] + .2, .65, r, att=.12, rel=.9, warm=1500), A["end"], .85)
    for i, n in enumerate((74, 78, 81, 86)): put(M, vibes(m2f(n), .55, r, 2.0), A["end"] + .15 + i * .3, .5, .2)
    put(M, glock(m2f(90), .5, r, 2.0), A["end"] + 1.45, .35); put(M, P(38, .9, 1.2, bright=.3), A["end"] + 1.45, .9)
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
    for _ in range(3):  # loudness target + look-ahead peak limiter
        mix = norm_to(mix, -14.0, "integrated"); pkx = np.abs(mix).max(axis=0)
        pkx = np.maximum.reduce([np.roll(pkx, -k) for k in range(0, ns(.005), 8)]); gr = np.minimum(1.0, dbg(-1.6) / np.maximum(pkx, 1e-9))
        rel = np.exp(-1 / (.12 * SR)); gs = lfilter([1 - rel], [1, -rel], 1 - gr); mix = mix * np.clip(1 - np.maximum(gs, 1 - gr), 0, 1)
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
