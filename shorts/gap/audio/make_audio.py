# Soundtrack for "The Gap" (bridge expansion-joint short): synthesized SFX on the picture's event frames (from
# src/videos/gap/story.ts + cast.ts), an original oom-pah score in B-flat that follows the story beats, ducked under
# the voice, mixed to the standard (music +3 dB, SFX -6 dB, voice unchanged), exact picture length (3450 f @ 30 fps).
# Run from this folder: python3 make_audio.py  -> mix.wav + stems/ + cues.md
import os
import numpy as np
from scipy.signal import lfilter
from dsp import (SR, ns, tt, rng, lp, hp, bp, fades, curve, pan, st, place, make_ir, convolve_st, integrated, norm_to,
                 true_peak, dbg, read_wav, write_wav, phase, modal, smooth_noise, colored)
from instruments import m2f, brass, glock, vibes, musicbox, pluck, snare, snare_roll, cymbal, timpani, pad, triangle
from sfx_gen import (creak, clink, rattle, whoosh, oof, whoa, hurrah, applause, bird_chirps, crickets, breeze, boot,
                     bolt_snap, bolt_strain, stroll_step, swing_squeak, hammer_hit, CHAIN, TIMBER, SMALLMETAL)

HERE = os.path.dirname(os.path.abspath(__file__))
FPS, TOTAL = 30, 3450
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
R = rng(2027)
cues = []


def cue(t, what):
    cues.append((t, what))


def buf():
    return np.zeros((2, N))


# ------------------------------------------------------------------ picture events (frames, from story.ts / cast.ts)
FLASH = 122
KA1, TH1, KA2, TH2 = 1321, 1331, 3389, 3399
PLATES = [986, 1014]
SLIDE = (1072, 1100)
NEWS = 1160
CROWD = (1205, 1300)
TROPHY = 1462
HEAT = (1585, 2740)
MONTHS = [1696, 1767, 1820]
FINGERS = 1858
CREAK22 = (2112, 2160)
CREAK23 = (2166, 2196)
PINGS = [2199, 2200, 2201]
PUSH = 2296
HOTTEST = (2355, 2420)
BARROW = (2420, 2526)
SHOCK = 2580
NOGAP = 2604
CREAK30 = (2740, 2860)
SNAPS = [2884, 2893, 2900, 2906]
BUCKLE, TWIST = 2938, 2977
BRAKES = [3096, 3118]
DAZED = 3070
GOLD0 = 3140


# ------------------------------------------------------------------ SFX builders
def tyre_hit(r, heavy=1.0):
    """a tyre rolling onto the steel finger plates: rubber thump + plate clank + short rattle of the teeth"""
    t = tt(1.0)
    nz = r.standard_normal(len(t))
    thump = np.sin(phase(62 * heavy ** -0.3 * (1 + 0.5 * np.exp(-t / 0.015)))) * np.exp(-t / 0.11) * 1.6
    slap = lp(nz, 500, 2) * np.exp(-t / 0.025) * 1.2
    plate = modal(1.0, [(310 * r.uniform(.97, 1.03), 1.0, 0.12), (740, 0.7, 0.08), (1290, 0.45, 0.05), (2150, 0.25, 0.03)], r) * 0.55
    teeth = rattle(0.3, r, 60, np.exp(-np.linspace(0, 1, ns(0.3)) * 4), heavy=True) * 0.35
    y = (thump + slap) * heavy + plate
    y[:len(teeth)] += teeth
    return fades(y, 0.0, 0.1)


def car_pass(dur, r, peak, f0=70.0):
    """engine hum + tyre roar rising to `peak` s and falling, slight Doppler"""
    n = ns(dur)
    t = np.arange(n) / SR
    g = 1.0 / (1.0 + ((t - peak) / 0.9) ** 2)
    dop = 1 + 0.05 * np.tanh(-(t - peak) / 0.6)
    ph = phase(f0 * dop)
    hum = sum(np.sin(k * ph + k) / k for k in range(1, 9))
    tyre = bp(colored(n, r, 0.8), 300, 2600, 1)
    return fades((lp(hum, 600) * 0.5 + tyre * 0.9) * g, 0.05, 0.1)


def engine_idle(dur, r, f0=38.0):
    n = ns(dur)
    ph = phase(f0 * (1 + 0.02 * smooth_noise(n, r, 2)))
    return lp(sum(np.sin(k * ph) / k for k in range(1, 10)), 400) * 0.6


def plate_clank(r):
    t = tt(1.2)
    nz = r.standard_normal(len(t))
    ring = modal(1.2, [(240, 1.0, 0.18), (520, 0.8, 0.12), (880, 0.6, 0.08), (1460, 0.4, 0.05), (2300, 0.25, 0.03)], r)
    thud = np.sin(phase(70 * (1 + 0.6 * np.exp(-t / 0.01)))) * np.exp(-t / 0.08) * 1.2
    return ring * 0.7 + thud + bp(nz, 800, 6000, 1) * np.exp(-t / 0.006) * 0.8


def steel_slide(dur, r):
    """the comb teeth sliding past each other: grinding scrape with a comb-filter whine"""
    n = ns(dur)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
    x = bp(r.standard_normal(n), 1200, 6000, 2)
    d = ns(1 / 950)
    whine = x + 0.85 * np.roll(x, d)
    return creak(dur, r, 140, 220, SMALLMETAL, rough=0.2, noise=0.05) * 0.5 + whine * env * 0.35


def paper_flap(dur, r):
    n = ns(dur)
    t = np.arange(n) / SR
    m = (0.5 + 0.5 * np.sin(phase(9 + 5 * t))) ** 4
    return bp(r.standard_normal(n), 900, 6000, 1) * m * np.exp(-t / dur) * 0.8


def page_flip(r):
    t = tt(0.35)
    x = bp(r.standard_normal(len(t)), 1500, 8000, 1)
    return x * np.sin(np.pi * np.clip(t / 0.25, 0, 1)) ** 2 * 0.6


def popper(r):
    t = tt(0.6)
    nz = r.standard_normal(len(t))
    return hp(nz, 900) * np.exp(-t / 0.006) * 1.3 + bp(nz, 2000, 9000, 1) * np.exp(-t / 0.25) * 0.15


def cicadas(dur, r, env):
    n = ns(dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for v in range(3):
        am = (0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(140, 190) * t)) ** 2
        sw = 0.4 + 0.6 * np.clip(smooth_noise(n, r, 0.15) * 0.5 + 0.5, 0, 1)
        out += bp(r.standard_normal(n), r.uniform(4800, 5600), r.uniform(6400, 7200), 2) * am * sw
    return out * env[:n]


def hawk(r):
    d = 1.1
    t = tt(d)
    f = 2600 + 900 * np.exp(-t / 0.12) - 700 * t
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 * np.exp(-t / 0.6)
    return (np.sin(phase(f)) + 0.3 * bp(r.standard_normal(len(t)), 2000, 5000)) * e * 0.25


def metal_groan(dur, r, lo=26, hi=16):
    return creak(dur, r, rate0=lo, rate1=hi, modes=[(f * 0.6, q, g) for f, q, g in CHAIN], rough=0.25, noise=0.03) * 1.5


def rock_crack(r, big=1.0):
    t = tt(1.4)
    nz = r.standard_normal(len(t))
    snap = hp(nz, 1500) * np.exp(-t / 0.005) * 1.3
    crunch = bp(nz, 200, 3000, 1) * np.exp(-t / 0.12) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t) ** 2)
    boom = np.sin(phase(44 * (1 + 0.5 * np.exp(-t / 0.05)))) * np.exp(-t / 0.4) * 1.8 * big
    return snap + crunch + boom


def crash(r, big=1.0):
    """steel deck buckling: shriek + crunch + boom + rattle of debris"""
    d = 2.6
    t = tt(d)
    nz = r.standard_normal(len(t))
    boom = np.sin(phase(38 * (1 + 0.8 * np.exp(-t / 0.06)))) * np.exp(-t / 0.6) * 2.2 * big
    crunch = bp(nz, 150, 4000, 1) * np.exp(-t / 0.25) * 1.2
    shriek = creak(1.6, r, 60, 30, CHAIN, rough=0.3, noise=0.05) * 1.2
    deb = rattle(2.0, r, 45, np.exp(-np.linspace(0, 1, ns(2.0)) * 2.5), heavy=True) * 0.6
    y = boom + crunch
    y[:len(shriek)] += shriek
    y[ns(0.15):ns(0.15) + len(deb)] += deb[: len(y) - ns(0.15)]
    return fades(y, 0.0, 0.3)


def dust(dur, r):
    n = ns(dur)
    t = np.arange(n) / SR
    return lp(colored(n, r, 1.0), 1800) * np.exp(-t / (dur * 0.4)) * (1 - np.exp(-t / 0.05))


def brake(r, dur=0.9):
    t = tt(dur)
    f = 2900 * (1 + 0.03 * np.sin(2 * np.pi * 11 * t))
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6
    return (np.sin(phase(f)) * 0.18 + bp(r.standard_normal(len(t)), 600, 3000, 1) * 0.35) * e


def tweet(r):
    out = np.zeros(ns(0.4))
    for k in range(2):
        t = tt(0.12)
        f = 3200 + 1400 * np.sin(np.pi * t / 0.12)
        x = np.sin(phase(f)) * np.sin(np.pi * t / 0.12) ** 2 * 0.2
        out[ns(k * 0.16): ns(k * 0.16) + len(x)] += x
    return out


def wheel_squeak(r):
    return swing_squeak(r, 0.4, fwd=True) * 0.8


def sfx():
    S = buf()
    # canyon wind all the way through (lighter in the golden end), a hawk now and then
    wind_env = curve(N, [(0, 0.8), (fr(GOLD0), 0.8), (fr(GOLD0) + 1.5, 0.5), (DUR, 0.5)])
    place(S, breeze(DUR, R, 1.0, gust=0.12, bright=700) * wind_env[None, :], 0.0, 0.55)
    for t0 in (0.4, fr(560), fr(1500), fr(3170)):
        place(S, pan(hawk(R), R.uniform(-0.6, 0.6)), t0, 0.6)
    cue(0.0, "canyon wind bed + hawk cries")
    # 2: tape measure zips out over the gap; flash whoosh
    t = tt(0.5)
    zipx = bp(R.standard_normal(len(t)), 2500, 7000, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 60 * t) ** 2) * np.exp(-t / 0.3) * 0.5
    place(S, pan(zipx, 0.1), fr(78), 0.6)
    place(S, pan(clink(R, 3000, 0.08), 0.1), fr(92), 0.5)
    place(S, st(whoosh(0.6, R, peak=0.25, f_lo=500, f_hi=4000)), fr(FLASH) - 0.3, 0.6)
    cue(fr(78), "tape measure zip"); cue(fr(FLASH) - 0.3, "flash whoosh")
    # 3: boss double-take
    place(S, pan(oof(R, "oh", base=105), 0.2), fr(FLASH + 2), 0.45)
    cue(fr(FLASH + 2), "boss: 'oh?!'")
    # 4: construction race: distant hammering, ratchets, crane motors
    for k in range(26):
        place(S, pan(hammer_hit(R, 0.5), R.uniform(-0.8, 0.8)), fr(220) + k * 0.27 + R.uniform(0, 0.12), 0.12)
    n = ns(fr(430 - 212))
    tt_ = np.arange(n) / SR
    motor = lp(sum(np.sin(k * phase(np.full(n, 55.0))) / k for k in range(1, 8)), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * tt_))
    place(S, pan(motor, -0.3), fr(212), 0.12)
    cue(fr(212), "construction: hammering + crane motor")
    # 11: the comb plates set down, teeth slide
    for f in PLATES:
        place(S, pan(plate_clank(R), 0.0), fr(f) - 0.02, 0.8)
        cue(fr(f), "comb plate clank")
    place(S, pan(steel_slide(fr(SLIDE[1] - SLIDE[0]), R), 0.0), fr(SLIDE[0]), 0.5)
    cue(fr(SLIDE[0]), "teeth sliding")
    # 13: newspaper spins up
    place(S, st(whoosh(0.6, R, peak=0.4, f_lo=400, f_hi=3000)), fr(NEWS), 0.5)
    place(S, pan(paper_flap(0.6, R), 0.0), fr(NEWS), 0.5)
    place(S, pan(page_flip(R), 0.0), fr(NEWS + 15), 0.6)
    cue(fr(NEWS), "newspaper spin + flap")
    # 14: opening-day crowd cheering, cars rolling
    d = fr(CROWD[1] - CROWD[0])
    place(S, applause(d, R, 24, curve(ns(d), [(0, 0), (0.3, 1), (d - 0.4, 1), (d, 0)])), fr(CROWD[0]), 0.35)
    for k in range(9):
        place(S, pan(hurrah(R, R.uniform(110, 210), R.uniform(0.95, 1.15)), R.uniform(-0.7, 0.7)), fr(CROWD[0]) + 0.2 + k * 0.33, 0.25)
    for k in range(4):
        place(S, pan(car_pass(3.0, R, 1.5, R.uniform(55, 80)), R.uniform(-0.5, 0.5)), fr(CROWD[0]) + k * 0.7, 0.25)
    cue(fr(CROWD[0]), "opening day: applause, hurrahs, cars")
    # KA-THUNK (both)
    for ka, th, g in ((KA1, TH1, 1.0), (KA2, TH2, 0.85)):
        place(S, pan(car_pass(3.4, R, 1.6, 64), 0.0), fr(ka) - 1.6, 0.35 * g)
        place(S, st(tyre_hit(R, 0.9)), fr(ka), 1.0 * g)
        place(S, st(tyre_hit(R, 1.25)), fr(th), 1.1 * g)
        cue(fr(ka), "KA (front wheels on the joint)"); cue(fr(th), "THUNK (rear wheels)")
    # 16: rival bridge: smooth, silent pass-bys
    for k, t0 in enumerate((fr(1360), fr(1395))):
        place(S, pan(car_pass(3.0, R, 1.4, 58), -0.4 + 0.8 * k), t0, 0.22)
    cue(fr(1360), "rival: smooth silent cars")
    # 17: trophy: popper, confetti applause, cheers
    place(S, pan(popper(R), -0.2), fr(TROPHY), 0.7)
    place(S, pan(popper(R), 0.3), fr(TROPHY + 4), 0.6)
    place(S, applause(1.4, R, 16, curve(ns(1.4), [(0, 0), (0.1, 1), (1.0, 0.8), (1.4, 0)])), fr(1452), 0.3)
    for k in range(3):
        place(S, pan(hurrah(R, R.uniform(120, 170), 1.0), R.uniform(-0.5, 0.5)), fr(1466) + k * 0.3, 0.25)
    cue(fr(TROPHY), "trophy: poppers + applause")
    # heat: cicadas from the summer to 'exactly as planned' (loudest on the hottest day)
    d = fr(HEAT[1] - HEAT[0])
    env = curve(ns(d), [(0, 0), (1.0, 0.6), (fr(HOTTEST[0] - HEAT[0]), 0.7), (fr(HOTTEST[0] - HEAT[0]) + 0.5, 1.2),
                        (fr(HOTTEST[1] - HEAT[0]), 1.0), (d - 1.0, 0.6), (d, 0)])
    place(S, st(cicadas(d, R, env)), fr(HEAT[0]), 0.10)
    cue(fr(HEAT[0]), "cicadas (summer heat)")
    for k in range(2):
        place(S, pan(car_pass(3.0, R, 1.3, 66), -0.4 + 0.8 * k), fr(1590) + k * 0.9, 0.2)
    # calendar pages, fingers sliding closed
    for f in MONTHS:
        place(S, pan(page_flip(R), 0.15), fr(f) - 0.05, 0.7)
        cue(fr(f), "calendar page")
    place(S, pan(steel_slide(0.6, R), 0.0), fr(FINGERS) - 0.1, 0.35)
    # 21: boss laughs (pair of 'ha' bursts)
    for k in range(4):
        place(S, pan(oof(R, "ugh", base=140 + 10 * k), 0.2), fr(1951) + k * 0.17, 0.25)
    cue(fr(1951), "boss laugh")
    # 22-24: strange noises: metal creaks, bolts tighten, the push
    place(S, pan(car_pass(4.0, R, 2.0, 60), 0.3), fr(2025), 0.15)
    place(S, st(metal_groan(fr(CREAK22[1] - CREAK22[0]) + 0.4, R)), fr(CREAK22[0]), 0.55)
    place(S, pan(bolt_strain(R, 1.0, 1.0), 0.0), fr(CREAK23[0]), 0.6)
    for f in PINGS:
        place(S, pan(clink(R, R.uniform(2600, 3400), 0.3, 1.0), R.uniform(-0.3, 0.3)), fr(f), 0.6)
    cue(fr(CREAK22[0]), "metal creak"); cue(fr(PINGS[0]), "bolt pings")
    place(S, st(metal_groan(3.0, R, 30, 18)), fr(2245), 0.45)
    place(S, st(rock_crack(R, 0.9)), fr(PUSH) - 0.02, 0.8)
    place(S, st(dust(1.5, R)), fr(PUSH) + 0.05, 0.4)
    cue(fr(PUSH), "rock crack + dust")
    # 26: the boss wheels his concrete: barrow squeak + footsteps
    for k in range(int(fr(BARROW[1] - BARROW[0]) / 0.31)):
        place(S, pan(stroll_step(R, 0.6), 0.1), fr(BARROW[0]) + k * 0.31, 0.3)
        if k % 2 == 0:
            place(S, pan(wheel_squeak(R), 0.1), fr(BARROW[0]) + k * 0.31 + 0.08, 0.35)
    cue(fr(BARROW[0]), "barrow squeak + steps")
    # 27-28: shock, no gap
    place(S, pan(oof(R, "oh", base=115), 0.1), fr(SHOCK), 0.5)
    place(S, pan(clink(R, 2100, 0.4, 0.8), 0.0), fr(NOGAP), 0.6)
    cue(fr(SHOCK), "boss: 'oh!'"); cue(fr(NOGAP), "fingers meet: tink")
    # 30-31: groaning rival, bolts snap
    place(S, st(metal_groan(fr(SNAPS[0] - CREAK30[0]), R, 20, 34)), fr(CREAK30[0]), 0.6)
    for f in SNAPS:
        place(S, pan(bolt_snap(R), R.uniform(-0.4, 0.4)), fr(f), 0.75)
        cue(fr(f), "bolt snap")
    # 32-33: buckle and twist
    place(S, st(crash(R, 1.2)), fr(BUCKLE) - 0.02, 1.0)
    place(S, st(dust(2.0, R)), fr(BUCKLE) + 0.1, 0.5)
    place(S, pan(whoa(R, 130), -0.4), fr(BUCKLE) + 0.3, 0.3)
    place(S, st(crash(R, 1.0)), fr(TWIST) - 0.02, 0.9)
    place(S, st(metal_groan(1.6, R, 18, 10)), fr(TWIST) + 0.2, 0.6)
    place(S, st(dust(2.4, R)), fr(TWIST) + 0.1, 0.45)
    cue(fr(BUCKLE), "BUCKLE crash"); cue(fr(TWIST), "TWIST crash + groan")
    # 34: debris settles, cars brake at the barrier, dazed tweets
    place(S, rattle(1.6, R, 18, np.exp(-np.linspace(0, 1, ns(1.6)) * 2), heavy=True)[None, :].repeat(2, 0) * 0.5, fr(3005), 0.4)
    for f in BRAKES:
        place(S, pan(car_pass(2.2, R, 1.2, 60), 0.4), fr(f) - 1.2, 0.18)
        place(S, pan(brake(R), 0.4), fr(f) - 0.4, 0.35)
        place(S, pan(engine_idle(1.2, R), 0.4), fr(f) + 0.4, 0.12)
    for k in range(5):
        place(S, pan(tweet(R), -0.1 + 0.05 * k), fr(DAZED) + k * 0.6, 0.35)
    cue(fr(BRAKES[0]), "cars brake at the barrier"); cue(fr(DAZED), "dazed tweets")
    # golden: crickets, evening birds, a stream of cars
    place(S, st(crickets(DUR - fr(GOLD0), R, 3)), fr(GOLD0), 0.05)
    place(S, st(bird_chirps(DUR - fr(GOLD0), R, density=0.3)), fr(GOLD0), 0.3)
    for k in range(5):
        place(S, pan(car_pass(3.2, R, 1.6, R.uniform(55, 75)), R.uniform(-0.6, 0.6)), fr(3140) + k * 1.1, 0.16)
    cue(fr(GOLD0), "golden: crickets, birds, traffic")
    return S


# ------------------------------------------------------------------ music: original oom-pah theme in B-flat, 110 bpm
BEAT = 60 / 110
THEME = [[70, 72, 74, 77], [75, 74, 72, 70], [72, 74, 75, 79], [77, None, 74, None],
         [70, 72, 74, 77], [79, 77, 75, 74], [72, 75, 74, 72], [70, None, None, None]]
ROOTS = [46, 51, 48, 53, 46, 51, 53, 46]
THIRD = {46: 4, 51: 4, 48: 3, 53: 4}


def oompah(M, r, t0, t1, shift=0, mel=True, lead="pluck", glk=False, drums=True, beat=BEAT, vel=1.0):
    t, bar = t0, 0
    while t < t1 - 0.05:
        b = bar % 8
        root = ROOTS[b] + shift
        place(M, st(brass(m2f(root - 12), beat * 0.6, 0.6 * vel, r, "tuba")), t, 0.7)
        place(M, st(brass(m2f(root - 5), beat * 0.6, 0.5 * vel, r, "tuba")), t + 2 * beat, 0.6)
        for k in (1, 3):
            for nn in (root + THIRD[ROOTS[b]], root + 7):
                place(M, pan(pluck(m2f(nn), 0.35 * vel, r, 0.3), -0.3), t + k * beat, 0.3)
        if mel:
            for k, nn in enumerate(THEME[b]):
                if nn is None or t + k * beat >= t1:
                    continue
                if lead == "pluck":
                    place(M, pan(pluck(m2f(nn + shift), 0.6 * vel, r, 0.6), 0.25), t + k * beat, 0.5)
                elif lead == "box":
                    place(M, pan(musicbox(m2f(nn + shift), 0.55 * vel, r, 1.6), 0.2), t + k * beat, 0.55)
                if glk:
                    place(M, pan(glock(m2f(nn + shift + 12), 0.4 * vel, r, 0.9), 0.3), t + k * beat, 0.25)
        if drums:
            for k in range(4):
                place(M, pan(snare(0.22 if k % 2 else 0.14, r, 0.12), -0.1), t + k * beat + beat / 2, 0.3)
        t += 4 * beat
        bar += 1


def music():
    M = buf()
    r = rng(11)
    # hook: the theme alone on pizzicato + glock, light and sly
    oompah(M, r, 0.35, fr(FLASH) - 0.1, mel=True, glk=True, drums=False, vel=0.6)
    place(M, st(cymbal(0.8, r, 2.4)), fr(FLASH), 0.55)
    for nn in (46, 58, 62, 65):
        place(M, st(brass(m2f(nn), 0.45, 0.8, r, "stab")), fr(FLASH), 0.35)
    # setting: the full oom-pah march (boss, race, foreman, the gap)
    oompah(M, r, fr(FLASH) + 0.5, fr(760))
    # 'Are you serious?': the band stops, low stabs under the boss's yelling
    place(M, st(pad([m2f(43), m2f(50), m2f(55)], fr(920 - 760), 0.35, r, att=0.4, rel=0.4, warm=500)), fr(760), 0.45)
    for f in (806, 848, 904):
        place(M, st(brass(m2f(31), 0.4, 0.9, r, "stab")), fr(f) - 0.02, 0.55)
        place(M, st(timpani(m2f(31), 0.8, r, 1.2)), fr(f) - 0.02, 0.6)
    # plan + joint + opening day: march back with glock on top, stops dead for the ka-thunk
    oompah(M, r, fr(920), fr(KA1) - 0.25, glk=True)
    for f, nn in ((KA1, 34), (TH1, 29)):
        place(M, st(timpani(m2f(nn), 1.0, r, 1.4)), fr(f), 0.8)
        place(M, st(brass(m2f(nn), 0.3, 0.9, r, "tuba")), fr(f), 0.7)
    # rival: smug waltz in F (3/4), fanfare on the awards
    t, k = fr(1356), 0
    waltz = [41, 36, 41, 36, 38, 33, 36, 41]
    wmel = [[77, 81, 84], [82, 81, 79], [77, 76, 77], [79, None, None], [74, 77, 81], [79, 77, 76], [77, 72, 76], [77, None, None]]
    wb = 60 / 150
    while t < fr(1585) - 0.1:
        b = k % 8
        place(M, st(brass(m2f(waltz[b] - 12), wb * 0.6, 0.55, r, "tuba")), t, 0.6)
        for j in (1, 2):
            place(M, pan(pluck(m2f(waltz[b] + 9), 0.3, r, 0.25), -0.3), t + j * wb, 0.3)
            place(M, pan(pluck(m2f(waltz[b] + 12), 0.3, r, 0.25), -0.3), t + j * wb, 0.25)
        for j, nn in enumerate(wmel[b]):
            if nn:
                place(M, pan(vibes(m2f(nn), 0.5, r, 1.0), 0.25), t + j * wb, 0.4)
        t += 3 * wb
        k += 1
    for i, nn in enumerate((65, 69, 72, 77)):
        place(M, st(brass(m2f(nn), 0.35 if i < 3 else 0.9, 0.8, r, "horn")), fr(1462) + i * 0.13, 0.4)
    place(M, st(cymbal(0.6, r, 2.0)), fr(1462) + 0.39, 0.4)
    # summer heat: a shimmering vibes pad
    place(M, st(pad([m2f(51), m2f(58), m2f(62), m2f(67)], fr(1690 - 1585), 0.4, r, att=1.0, rel=0.5, warm=1400, trem=lambda t: 0.75 + 0.25 * np.sin(2 * np.pi * 5.5 * t))), fr(1585), 0.45)
    # April / May / June: a ticking clock ostinato, a glock bell on every month
    t = fr(1690)
    clock = [70, 77, 74, 77]
    k = 0
    while t < fr(1895) - 0.1:
        place(M, pan(pluck(m2f(clock[k % 4]), 0.45, r, 0.25, bright=0.8), 0.2), t, 0.4)
        if k % 2 == 0:
            place(M, st(brass(m2f(34 if (k // 8) % 2 == 0 else 39), BEAT * 0.5, 0.45, r, "tuba")), t, 0.45)
        t += BEAT
        k += 1
    for i, f in enumerate(MONTHS):
        place(M, pan(glock(m2f(82 + 2 * i), 0.6, r, 1.4), 0.1), fr(f), 0.45)
    # the boss celebrates: brassy, cocky march reprise
    oompah(M, r, fr(1895), fr(2025), lead="pluck", glk=True, vel=1.05)
    # strange noises: G minor tension, timpani heartbeat speeding up, swell to the push
    place(M, st(pad([m2f(43), m2f(50), m2f(55), m2f(58)], fr(2420 - 2025), 0.35, r, att=1.5, rel=0.6, warm=600)), fr(2025), 0.5)
    t, gap = fr(2030), 0.9
    while t < fr(2420) - 0.2:
        place(M, st(timpani(m2f(31), 0.45 + 0.3 * (t - fr(2030)) / 13, r, 0.6)), t, 0.55)
        t += gap
        gap = max(0.45, gap * 0.97)
    for t0, v in snare_roll(fr(2250), fr(PUSH) - 0.03, 0.1, 0.8, r, rate=24):
        place(M, pan(snare(v * 0.5, r, 0.1, buzz=True), -0.1), t0, 0.5)
    place(M, st(cymbal(0.8, r, 2.2)), fr(PUSH), 0.5)
    place(M, st(vibes(m2f(74), 0.4, r, 2.0)), fr(2360), 0.3)
    # the boss's walk: sneaky staccato tuba in G minor
    sneak = [43, 46, 50, 46, 41, 45, 48, 45]
    t, k = fr(2420), 0
    while t < fr(2550) - 0.1:
        place(M, st(brass(m2f(sneak[k % 8] - 12), 0.14, 0.6, r, "tuba")), t, 0.6)
        if k % 2:
            place(M, pan(pluck(m2f(sneak[k % 8] + 12), 0.4, r, 0.2), 0.3), t, 0.3)
        t += 0.31
        k += 1
    # shock stinger, then the 'no gap' ding and the warm 'as planned' resolve
    for nn in (49, 52, 55, 58):
        place(M, st(brass(m2f(nn), 0.5, 0.85, r, "stab")), fr(SHOCK), 0.35)
    place(M, pan(glock(m2f(82), 0.7, r, 1.8), 0.0), fr(2598), 0.5)
    place(M, st(pad([m2f(46), m2f(53), m2f(58), m2f(62)], fr(2740 - 2638), 0.4, r, att=0.4, rel=0.6, warm=1100)), fr(2638), 0.5)
    for i, nn in enumerate([70, 72, 74, 77, 75, 74, 72, 70]):
        place(M, pan(musicbox(m2f(nn + 12), 0.5, r, 1.5), 0.2), fr(2645) + i * BEAT, 0.45)
    for nn in (46, 53, 58, 62):
        place(M, st(brass(m2f(nn), 1.2, 0.5, r, "horn")), fr(2708), 0.3)
    # across the canyon: rising dread to the snaps
    place(M, st(pad([m2f(43), m2f(49), m2f(55)], fr(2928 - 2740), 0.4, r, att=2.0, rel=0.2, warm=700, trem=lambda t: 0.75 + 0.25 * np.sin(2 * np.pi * 7 * t))), fr(2740), 0.5)
    for t0, v in snare_roll(fr(2820), fr(SNAPS[0]) - 0.03, 0.08, 0.9, r, rate=26):
        place(M, pan(snare(v * 0.5, r, 0.1, buzz=True), -0.1), t0, 0.55)
    for f in SNAPS:
        place(M, st(brass(m2f(37), 0.2, 0.8, r, "stab")), fr(f), 0.3)
    for f in (BUCKLE, TWIST):
        place(M, st(cymbal(1.0, r, 3.0, 1.2)), fr(f), 0.6)
        place(M, st(timpani(m2f(29), 1.0, r, 2.0)), fr(f), 0.9)
        place(M, st(brass(m2f(29), 0.8, 1.0, r, "tuba")), fr(f), 0.7)
    # aftermath: 'wah-wah' tuba falling to 'anymore'
    place(M, st(pad([m2f(39), m2f(46), m2f(51)], fr(3140 - 3005), 0.3, r, att=1.0, rel=0.8, warm=500)), fr(3005), 0.4)
    for i, nn in enumerate((46, 45, 44, 43)):
        place(M, st(brass(m2f(nn - 12), 0.4 if i < 3 else 1.0, 0.6, r, "tuba", fall=-1.0 if i == 3 else 0.0)), fr(3048) + i * 0.5, 0.55)
    # golden: the theme as a music-box lullaby over a warm pad, the last ka-thunk lands softly
    place(M, st(pad([m2f(46), m2f(53), m2f(58), m2f(62)], DUR - fr(GOLD0), 0.4, r, att=1.2, rel=1.5, warm=1200)), fr(GOLD0), 0.45)
    oompah(M, r, fr(GOLD0) + 0.3, fr(KA2) - 0.2, lead="box", drums=False, vel=0.55, beat=BEAT * 1.1)
    for f, nn in ((KA2, 34), (TH2, 29)):
        place(M, st(timpani(m2f(nn), 0.8, r, 1.4)), fr(f), 0.6)
    for nn in (70, 74, 77, 82):
        place(M, pan(glock(m2f(nn + 12), 0.55, r, 2.2), 0.0), fr(TH2) + 0.25, 0.35)
    place(M, st(triangle(0.5, r, 2.0)), fr(TH2) + 0.25, 0.35)
    return M


# ------------------------------------------------------------------ mix
def main():
    v, vsr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
    v = st(v)
    V = np.zeros((2, N)); n = min(N, v.shape[1]); V[:, :n] = v[:, :n]
    S, M = sfx(), music()
    rev = make_ir(1.4, 3, hf=0.6)  # a little canyon air
    M = 0.85 * M + 0.15 * convolve_st(M, rev)[:, :N]
    S = 0.85 * S + 0.15 * convolve_st(S, rev)[:, :N]
    V = norm_to(V, -16.0, "integrated")
    M = norm_to(M, -21.0, "integrated") * dbg(3.0)
    S = norm_to(S, -21.0, "integrated") * dbg(-6.0)
    env = np.abs(V).max(axis=0)
    rl = np.exp(-1 / (0.25 * SR))
    pk = lfilter([1 - rl], [1, -rl], (env > 0.02).astype(float))
    g = dbg(-7.0 * np.clip(pk * 1.6, 0, 1))
    mix = V + M * g + S * (0.6 + 0.4 * g)
    for _ in range(3):
        mix = norm_to(mix, -14.0, "integrated")
        lim = dbg(-1.5)
        pkx = np.abs(mix).max(axis=0)
        la = ns(0.005)
        pkx = np.maximum.reduce([np.roll(pkx, -k) for k in range(0, la, 8)])
        gr = np.minimum(1.0, lim / np.maximum(pkx, 1e-9))
        rel = np.exp(-1 / (0.12 * SR))
        gs = lfilter([1 - rel], [1, -rel], 1 - gr)
        mix = mix * np.clip(1 - np.maximum(gs, 1 - gr), 0, 1)
    tp = true_peak(mix)
    if tp > -1.0:
        mix *= dbg(-1.0 - tp)
    mix = fades(mix, 0.002, 0.6)
    os.makedirs(os.path.join(HERE, "stems"), exist_ok=True)
    for name, x in (("voice", V), ("music", M * g), ("sfx", S)):
        write_wav(os.path.join(HERE, "stems", f"{name}.wav"), x)
    write_wav(os.path.join(HERE, "mix.wav"), mix)
    with open(os.path.join(HERE, "cues.md"), "w") as fh:
        fh.write("# Sound cues (s, frame @30)\n\n")
        for t0, w in sorted(cues):
            fh.write(f"- {t0:6.2f} s (f {round(t0 * FPS):4d}): {w}\n")
    print(f"mix {mix.shape[1] / SR:.3f} s, integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP")


if __name__ == "__main__":
    main()
