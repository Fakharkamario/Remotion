"""Synthesized sound effects. Every function returns a mono float array at SR. No samples."""
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
SR = 44100
R = np.random.default_rng(1975)
def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return R.standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [max(20, lo) / (SR / 2), min(hi, 20000) / (SR / 2)], 'band', output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, min(f, 20000) / (SR / 2), output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def ex(d, k, a=.002): t = T(d); return np.minimum(1, t / a) * np.exp(-t * k)
def sw(d, f0, f1, k=0): t = T(d); f = f1 + (f0 - f1) * np.exp(-t * k) if k else np.linspace(f0, f1, len(t)); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def add(d, *L):
    o = np.zeros(int(d * SR))
    for at, x in L:
        i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += x
    return o
def norm(x, p=1.): return x / (np.abs(x).max() + 1e-9) * p
def fade(x, a=.005, b=.02):
    x = x.copy(); n = min(len(x) // 2, int(a * SR)); m = min(len(x) // 2, int(b * SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def swell(d, up=.4): t = T(d) / d; return np.where(t < up, (t / up) ** 2, ((1 - t) / (1 - up)) ** 1.5)
def bell(f, d, k=4, r=(1, 2.76, 5.4, 8.9), g=(1, .5, .25, .12)): t = T(d); return sum(a * np.sin(2 * np.pi * f * q * t) * np.exp(-t * k * (1 + i * .8)) for i, (q, a) in enumerate(zip(r, g)))
def moving(d, f0, f1, w=.6, steps=24):
    """noise whose band slides from f0 to f1"""
    x = noise(d); n = len(x); o = np.zeros(n); win = n // steps * 2
    for i in range(steps + 1):
        c = f0 * (f1 / f0) ** (i / steps); a = max(0, i * n // steps - win // 2); b = min(n, a + win)
        if b - a < 64: continue
        o[a:b] += bp(x[a:b], c * (1 - w / 2), c * (1 + w / 2)) * np.hanning(b - a)
    return norm(o)
def voice(d, f0, f1, vowel='a', br=.05, vib=0):
    """a cartoon throat: saw through three formants"""
    F = {'a': (800, 1200, 2600), 'o': (450, 850, 2500), 'u': (320, 750, 2300), 'e': (500, 1800, 2600), 'i': (300, 2200, 3000)}[vowel]; t = T(d)
    f = np.linspace(f0, f1, len(t)) * (1 + vib * np.sin(2 * np.pi * 5.5 * t)); ph = np.cumsum(f) / SR; s = 2 * (ph % 1) - 1 + br * R.standard_normal(len(t))
    return norm(sum(g * bp(s, q * .88, q * 1.12) for q, g in zip(F, (1, .6, .25))))
def crowd(d, n, f, vowel, up=1., spread=.25): return norm(sum(np.concatenate([np.zeros(int(R.random() * spread * SR)), fade(voice(d, b := f * (.7 + .9 * R.random()), b * up, vowel, .15, .015), .05, .2)])[:int(d * SR)] if False else add(d + spread, (R.random() * spread, fade(voice(d, b := f * (.7 + .9 * R.random()), b * up, vowel, .15, .015), .06, .25))) for _ in range(n)))
def thump(f=70, d=.35, k=11): return sw(d, f * 2.4, f, 38) * ex(d, k) + .35 * lp(noise(d), 900) * ex(d, 45)
def clack(f=1800, d=.05): return bp(noise(d), f * .6, f * 1.5) * ex(d, 110)
FX = {}
def fx(g=1.):
    def w(fn): FX[fn.__name__.strip('_')] = (fn, g); return fn
    return w
@fx(.5)
def pop(): f = R.choice([420, 500, 560, 640]); return sw(.12, f * .6, f * 1.6) * ex(.12, 38) + .25 * clack(2400, .12)
@fx(.75)
def whoosh(): return moving(.5, 300, 2600) * swell(.5, .55)
@fx(.95)
def thud(): return thump(62) + .3 * clack(500, .35)
@fx(.9)
def stamp(): return add(.4, (0, thump(85, .3, 16)), (0, .7 * clack(1500, .08)), (.05, .3 * bp(noise(.2), 200, 900) * ex(.2, 25)))
@fx(.5)
def ding(): return bell(R.choice([1046, 1175, 1318]), 1.3, 4)
@fx(.45)
def tick(): return clack(3200, .05) + .5 * sw(.05, 1900, 1700) * ex(.05, 90)
@fx(.5)
def roll(): return add(.9, *[(i * .028 * (1 + i * .012), (.35 + .65 * i / 24) * clack(2200 + i * 45, .05)) for i in range(24)])
@fx(.45)
def step(): return thump(95, .14, 34) + .5 * bp(noise(.14), 700, 2600) * ex(.14, 48)
@fx(.7)
def splash(): return bp(noise(.6), 500, 5000) * ex(.6, 8) + add(.6, *[(.05 + i * .06, .5 * sw(.06, 500 + 200 * i, 1200 + 150 * i) * ex(.06, 40)) for i in range(6)])
@fx(.6)
def slide(): return moving(.42, 700, 1800, .9) * swell(.42, .7)
def _murmur(d, n=16): return norm(sum(add(d, *[(R.random() * (d - .3), (.4 + .6 * R.random()) * fade(voice(.12 + .2 * R.random(), b := 90 + 150 * R.random(), b * (.85 + .3 * R.random()), R.choice(list('aoeui')), .1), .03, .06)) for _ in range(int(d * 2.4))]) for _ in range(n)))
@fx(.5)
def crowd_(): return _murmur(1.6) * swell(1.6, .25)
FX['crowd'] = FX.pop('crowd')
@fx(.55)
def ring(): 
    t = T(1.); b = (np.sin(2 * np.pi * 1330 * t) + .8 * np.sin(2 * np.pi * 1580 * t) + .3 * np.sin(2 * np.pi * 3990 * t)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 22 * t))); return fade(b * np.where(t < .8, 1, np.exp(-(t - .8) * 16)), .003, .05)
@fx(.5)
def horn(): 
    t = T(.55); return fade(lp(sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (349, 440)), 2200), .012, .07) * np.where((t > .16) & (t < .24), .05, 1)
@fx(.35)
def blip(): f = R.choice([660, 784, 880, 988, 1175]); t = T(.1); return lp(np.sign(np.sin(2 * np.pi * f * t)), 4200) * ex(.1, 26)
@fx(.75)
def shutter(): return add(.25, (0, clack(2600)), (.012, .6 * thump(180, .06, 60)), (.085, .9 * clack(1700)), (.1, .3 * bp(noise(.1), 2000, 6000) * ex(.1, 40)))
@fx(.45)
def tape(): t = T(1.3); return bp(noise(1.3), 900, 3800) * (.5 + .5 * np.sin(2 * np.pi * 13 * t) ** 2) * swell(1.3, .15) * .5 + .3 * np.sin(2 * np.pi * np.cumsum(300 + 380 * np.minimum(1, t * 2)) / SR) * swell(1.3, .3)
@fx(.6)
def boing(): t = T(.75); return np.sin(2 * np.pi * np.cumsum(190 + 170 * np.exp(-t * 3) * np.sin(2 * np.pi * 11 * t) + 90 * t) / SR) * ex(.75, 4.6) + .3 * np.sin(2 * np.pi * np.cumsum(420 + 330 * np.exp(-t * 4) * np.sin(2 * np.pi * 11 * t)) / SR) * ex(.75, 8)
@fx(.65)
def scratch(): return add(.5, (0, moving(.16, 600, 3400, .8) * swell(.16, .6)), (.17, moving(.13, 3400, 500, .8) * swell(.13, .3)), (.3, .8 * moving(.18, 700, 2400, .8) * swell(.18, .4)))
@fx(.55)
def paper(): return add(.45, *[(R.random() * .3, (.3 + .7 * R.random()) * bp(noise(.09), 1500 + 1500 * R.random(), 7500) * ex(.09, 35)) for _ in range(11)])
@fx(1.)
def crash(): return add(1.7, (0, thump(55, .6, 7)), (0, .8 * bp(noise(1.2), 400, 7000) * ex(1.2, 4.5)), *[(.04 + R.random() * 1., (.5 * R.random() + .1) * bell(500 + 2600 * R.random(), .35, 13)) for _ in range(22)])
@fx(.65)
def tada():
    o = np.zeros(int(1.5 * SR))
    for at, d, ns in ((0, .13, (60, 64, 67)), (.15, 1.2, (65, 69, 72, 77))):
        for m in ns:
            f = 440 * 2 ** ((m - 69) / 12); t = T(d); s = sum(2 * ((f * q * t) % 1) - 1 for q in (.996, 1.004)); e = np.minimum(1, t / .018) * np.exp(-t * (1.7 if d > .5 else 7)); i = int(at * SR); o[i:i + len(t)] += lp(s, 1500 + 1700 * np.exp(-3 * 0)) * e
    return fade(o, .002, .1)
@fx(.6)
def snore(): return add(2., (0, bp(np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(62, 74, int(.9 * SR))) / SR)) + .9 * noise(.9), 150, 900) * swell(.9, .6)), (1.05, .4 * sw(.8, 700, 420) * swell(.8, .25)))
@fx(.4)
def beep(): return fade(np.sin(2 * np.pi * 1050 * T(.16)) + .3 * np.sin(2 * np.pi * 2100 * T(.16)), .004, .02)
@fx(.45)
def static(): return hp(noise(.7), 900) * (.4 + .6 * (lp(noise(.7), 22) * 14 > -.1)) * swell(.7, .12) * .6
@fx(.45)
def coin(): return add(.7, (0, .7 * bell(1980, .12, 20)), (.065, bell(2640, .6, 7)))
@fx(.7)
def engine(): t = T(1.7); f = 34 + 26 * np.minimum(1, t * 1.6); ph = np.cumsum(f) / SR; return lp((2 * (ph % 1) - 1) + .7 * np.sign(np.sin(4 * np.pi * ph)) + .5 * noise(1.7), 420) * swell(1.7, .25)
@fx(.7)
def bonk(): return sw(.3, 520, 250, 24) * ex(.3, 15) + .4 * bell(330, .3, 18) + .5 * clack(900, .06).sum() * 0
@fx(.6)
def powerdown(): t = T(1.); ph = np.cumsum(60 + 560 * np.exp(-t * 3)) / SR; return lp(2 * (ph % 1) - 1, 1500) * np.exp(-t * 1.6) * np.minimum(1, t / .01)
@fx(.55)
def powerup(): t = T(1.1); ph = np.cumsum(90 * 8 ** (t / 1.1)) / SR; return add(1.6, (0, lp(2 * (ph % 1) - 1, 1700) * swell(1.1, .85)), (1.02, .6 * bell(880, .55, 6)))
@fx(.55)
def bell_(): return bell(620, 1.6, 2.6)
FX['bell'] = FX.pop('bell')
@fx(.5)
def creak(): t = T(.7); f = 95 + 130 * t + 25 * np.sin(2 * np.pi * 3 * t); g = np.cumsum(f) / SR; return bp(((g % 1) < .12).astype(float) - .12, 500, 2600) * swell(.7, .4) * 3
@fx(.5)
def chalk(): return add(.4, *[(i * .1 + .02 * R.random(), bp(noise(.09), 2200, 6500) * swell(.09, .2) + .3 * clack(1500, .04).sum() * 0) for i in range(4)])
@fx(.26)
def cricket(): 
    t = T(1.3); p = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 33 * t) > 0); return lp(p * ((t % .5) < .24), 9000)
@fx(.5)
def zap(): t = T(.28); return hp(np.sign(np.sin(2 * np.pi * np.cumsum(120 + 2600 * np.exp(-t * 12) * (1 + .5 * R.standard_normal(len(t)))) / SR)), 400) * ex(.28, 11) * .6
@fx(.6)
def laugh(): b = 190 + 60 * R.random(); return add(1.3, *[(i * .155, (1 - i * .08) * fade(voice(.11, b * (1.25 - i * .06), b * (1.05 - i * .06), 'a', .3), .012, .05)) for i in range(7)])
@fx(.55)
def register(): return add(1., (0, clack(1300)), (.05, .7 * clack(2300)), (.11, .8 * thump(150, .1, 40)), (.16, bell(2093, .8, 5) + .6 * bell(2637, .8, 6)))
@fx(.5)
def buzz(): t = T(.5); return fade(lp(np.sign(np.sin(2 * np.pi * 116 * t)) + np.sign(np.sin(2 * np.pi * 123 * t)), 1500), .005, .04)
@fx(.4)
def siren(): t = T(1.9); return lp(np.sign(np.sin(2 * np.pi * np.cumsum(660 + 230 * np.sin(2 * np.pi * .9 * t - 1.5)) / SR)), 2000) * swell(1.9, .3)
@fx(.6)
def pour(): return add(1.3, *[(1.1 * R.random() ** .8, (.2 + .5 * R.random()) * (clack(1500 + 2500 * R.random(), .04))) for _ in range(85)])
@fx(.65)
def click(): return add(.09, (0, clack(2300)), (.03, .5 * clack(1400)))
@fx(.55)
def trombone():
    L = []
    for i, m in enumerate((58, 57, 56, 55)):
        d = .26 if i < 3 else .95; f = 440 * 2 ** ((m - 69) / 12); t = T(d); q = f * (1 + (.035 * np.sin(2 * np.pi * 5.5 * t) if i == 3 else 0) - (.07 * t if i == 3 else 0)); ph = np.cumsum(q) / SR; L.append((i * .28, fade(bp(2 * (ph % 1) - 1, 160, 1100) * np.minimum(1, t / .04), .01, .09)))
    return add(1.9, *L)
@fx(.45)
def ooh(): return crowd(.8, 8, 190, 'o', 1.15, .15)
@fx(.65)
def bite(): return add(.3, *[(.012 * i + .01 * R.random(), (1 - i * .08) * bp(noise(.04), 900, 5200) * ex(.04, 60)) for i in range(9)])
@fx(.5)
def gasp(): return add(.5, (0, (bp(noise(.42), 900, 3800) * .8 + .2 * voice(.42, 260, 430, 'a', .6)) * swell(.42, .75)))
@fx(.8)
def knock(): return add(.6, *[(i * .15, thump(170, .1, 32) + .4 * clack(900, .1)) for i in range(3)])
@fx(.45)
def clink(): return bell(R.choice([2300, 2700, 3100]), .4, 12) + .3 * clack(4200, .4)
@fx(.6)
def drumroll(): return add(1.4, *[(i * .036, (.25 + .75 * i / 34) * (bp(noise(.07), 300, 6500) * ex(.07, 40))) for i in range(35)], (1.28, bp(noise(.12), 1500, 9000) * ex(.12, 15)))
@fx(.5)
def type(): return add(.07, (0, clack(2100 + 700 * R.random())), (.008, .5 * thump(230, .05, 70)))
@fx(.65)
def tear(): t = T(.5); return hp(noise(.5), 1000) * (.3 + .7 * (np.sin(2 * np.pi * (50 + 60 * t) * t) > 0)) * swell(.5, .5) * .8
@fx(.5)
def washer(): t = T(2.2); return (lp(noise(2.2), 380) * 2 + .35 * np.sin(2 * np.pi * 58 * t)) * (.6 + .4 * np.sin(2 * np.pi * 2.4 * t)) * swell(2.2, .2)
@fx(.4)
def squeak(): t = T(.4); return np.sin(2 * np.pi * np.cumsum(1500 + 450 * np.sin(2 * np.pi * 5 * t)) / SR) * swell(.4, .4) + .3 * np.sin(2 * np.pi * np.cumsum(3000 + 900 * np.sin(2 * np.pi * 5 * t)) / SR) * swell(.4, .4)
@fx(.3)
def birds(): return add(1.8, *[(R.random() * 1.5, (.4 + .6 * R.random()) * sw(.08, 3000 + 1500 * R.random(), 2500 + 2600 * R.random()) * swell(.08, .4)) for _ in range(15)])
@fx(.5)
def hum(): t = T(1.4); return sum(np.sin(2 * np.pi * 110 * k * t) / k for k in (1, 2, 3, 5)) * swell(1.4, .3) * .6
@fx(.7)
def bark(): return add(.3, (0, fade(voice(.15, 330, 210, 'a', .5), .008, .06)), (0, .4 * bp(noise(.1), 600, 2500) * ex(.1, 30)))
@fx(.42)
def dial(): return add(1.1, *[(i * .15, sum(np.sin(2 * np.pi * f * T(.1)) for f in p) * fade(np.ones(int(.1 * SR)), .004, .01) * .6) for i, p in enumerate([(697, 1209), (770, 1336), (852, 1477), (697, 1477), (941, 1336), (770, 1209), (852, 1336)])])
@fx(.6)
def wind(): return moving(2.6, 280, 700, .7, 14) * swell(2.6, .5)
@fx(.38)
def busy(): t = T(1.45); return fade((np.sin(2 * np.pi * 480 * t) + np.sin(2 * np.pi * 620 * t)) * ((t % .5) < .25), .005, .01) * .7
@fx(.5)
def chatter(): return _murmur(2.8, 12) * swell(2.8, .15)
@fx(.75)
def crunch(): return add(.4, *[(R.random() * .2, bp(noise(.05), 1200, 7000) * ex(.05, 50)) for _ in range(14)])
@fx(.7)
def fire(): return add(1.1, (0, moving(1., 200, 1100, 1.2) * swell(1., .2)), *[(R.random(), .5 * clack(2500 * (1 + R.random()), .03)) for _ in range(18)])
@fx(.45)
def bubble(): return add(1., *[(R.random() * .8, sw(.07, 300 + 400 * R.random(), 700 + 700 * R.random()) * ex(.07, 32)) for _ in range(13)])
@fx(.5)
def fizz(): return hp(noise(1.), 3500) * swell(1., .8) * .6
@fx(1.15)
def boom(): return add(2., (0, thump(42, 1.6, 2.8) * 1.2), (0, lp(noise(1.8), 1300) * ex(1.8, 3.2) * 1.6), (0, .5 * bp(noise(.3), 900, 6000) * ex(.3, 14)))
@fx(.8)
def splat(): return bp(noise(.3), 250, 2400) * ex(.3, 17) + .6 * thump(110, .3, 22)
@fx(.5)
def jet(): return moving(2.6, 380, 1500, 1., 16) * swell(2.6, .35)
@fx(.7)
def gulp(): return add(.4, (0, sw(.13, 380, 160) * swell(.13, .4)), (.16, sw(.12, 170, 420) * swell(.12, .5)))
@fx(.5)
def cough(): return add(.6, *[(i * .24, (bp(noise(.13), 500, 2600) + .5 * voice(.13, 150, 110, 'a', .4)) * ex(.13, 22)) for i in range(2)])
@fx(.65)
def cheer(): return (.8 * crowd(1.9, 14, 260, 'a', 1.12, .4) + .5 * add(2.3, *[(R.random() * 2.1, bp(noise(.03), 900, 3600) * ex(.03, 90)) for _ in range(170)])) * swell(2.3, .2)
@fx(.75)
def rumble(): return (lp(noise(2.4), 160, 3) * 5 + .25 * add(2.4, *[(i * .07, clack(700, .05)) for i in range(33)])) * swell(2.4, .45)
@fx(.42)
def scream(): return fade(voice(1.2, 500, 760, 'a', .15, .03), .05, .3)
@fx(.75)
def zoom(): return moving(.9, 250, 3600, .7) * swell(.9, .7) + .3 * sw(.9, 120, 420) * swell(.9, .8)
@fx(.7)
def ignition(): return add(1.8, *[(i * .13, bp(noise(.1), 120, 900) * swell(.1, .4)) for i in range(5)], (.62, engine()[:int(1.15 * SR)] * 1.2))
@fx(.4)
def hunt(): t = T(1.); k = (t * 9).astype(int); f = np.array([700, 520, 910, 610, 1100, 480, 830, 990, 560, 760])[k % 10]; return add(1., (0, fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + .35 * bp(noise(1.), 700, 4000), .01, .05)))
@fx(.75)
def firework(): return add(2., (0, .4 * sw(.45, 700, 1900) * swell(.45, .8)), (.45, thump(60, .8, 6)), (.45, bp(noise(1.4), 700, 7000) * ex(1.4, 5)), *[(.6 + R.random() * .9, .25 * clack(4000, .03)) for _ in range(40)])
@fx(.42)
def hammer(): return bell(R.choice([1100, 1250, 1420]), .22, 22) + .8 * clack(1900, .05).sum() * 0 + .5 * clack(2100, .22)
@fx(.6)
def shrink(): return sw(.65, 1500, 230) * swell(.65, .15) * .7 + .3 * sw(.65, 3000, 460) * swell(.65, .15)
@fx(.6)
def slurp(): return moving(.55, 700, 2600, .5) * swell(.55, .8) * (.6 + .4 * np.sin(2 * np.pi * 26 * T(.55)))[:int(.55 * SR)]
@fx(.4)
def polka(): return np.zeros(100)
# --- 1990s additions
def fm(d, f, dep, rate): t = T(d); return np.sin(2 * np.pi * np.cumsum(f + dep * np.sin(2 * np.pi * rate * t)) / SR)
@fx(.38)
def modem():
    """an invented dial-up handshake: dial tones, answer tone, warbles, hiss"""
    L = [(i * .11, .5 * (np.sin(2 * np.pi * a * T(.08)) + np.sin(2 * np.pi * b * T(.08)))) for i, (a, b) in enumerate([(697, 1209), (770, 1336), (852, 1477), (697, 1477), (941, 1336), (770, 1209), (852, 1209)])]
    L += [(.95, fade(.7 * np.sin(2 * np.pi * 2100 * T(.6)), .02, .05)), (1.6, fade(.55 * fm(.5, 1750, 480, 14), .01, .04)), (2.12, fade(.5 * np.sign(fm(.35, 1200, 600, 30)) * .6, .01, .04)), (2.5, fade(.5 * fm(.4, 980, 200, 52) + .3 * bp(noise(.4), 600, 3200), .01, .04)), (2.9, fade(.55 * norm(bp(noise(1.5), 500, 3400)) * (.75 + .25 * np.sign(np.sin(2 * np.pi * 7 * T(1.5)))) + .2 * np.sin(2 * np.pi * 1800 * T(1.5)), .01, .3))]
    return add(4.5, *L)
def voicey(d, f, fm1, fm2):
    t = T(d); x = lfilter([1], [1, -.97], np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .2 + .02 * noise(d)[:len(t)]); return bp(x, fm1 * .7, fm1 * 1.4) + .8 * bp(x, fm2 * .8, fm2 * 1.25)
@fx(.6)
def meow(): d = .62; t = T(d) / d; f = 520 + 330 * np.sin(np.pi * t) ** 1.2 - 120 * t; return voicey(d, f, 1000, 2600) * swell(d, .3)
@fx(.75)
def sheep(): d = .75; t = T(d); f = 330 * (1 + .05 * np.sign(np.sin(2 * np.pi * 9 * t))); return voicey(d, f, 750, 1700) * swell(d, .12) * (.65 + .35 * np.sin(2 * np.pi * 9 * t))
@fx(.42)
def vacuum(): d = 3.2; t = T(d); f = np.interp(t, [0, .5, 2.7, d], [40, 178, 182, 60]); return fade(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 900) * .4 + norm(bp(noise(d), 500, 5000)) * .5, .3, .5)
@fx(.8)
def thunder(): d = 2.6; return lp(noise(d), 160) * 5 * ex(d, 1.6, .03) * (1 + .6 * lp(noise(d), 6) * 30) + .25 * bp(noise(d), 300, 2500) * ex(d, 9)
@fx(.45)
def drip(): return sw(.09, 700, 1900) * ex(.09, 22) + 0
@fx(.55)
def duck(): q = lambda: voicey(.16, np.linspace(330, 250, int(.16 * SR)), 1100, 2300) * swell(.16, .15); return add(.62, (0, q()), (.22, q()), (.42, .7 * q()))
@fx(.5)
def train(): d = 2.4; return add(d, (0, fade(sum(np.sin(2 * np.pi * f * T(.9)) for f in (311, 370, 466)) / 3, .04, .3)), *[(.3 + i * .24, .7 * thump(70, .18, 18) + .35 * clack(1300, .05)[:int(.05 * SR)].sum() * 0 + 0 * thump(70, .18, 18)) for i in range(8)])
@fx(.5)
def keys(): return add(.55, *[(i * .06 + R.random() * .03, bell(2600 + 1900 * R.random(), .2, 26) * (.5 + .5 * R.random())) for i in range(7)])
@fx(.5)
def choir(): d = 1.9; t = T(d); return sum(np.sin(2 * np.pi * f * t * (1 + 0) + 2.2 * np.sin(2 * np.pi * (4.6 + i * .3) * t)) * (1 + .2 * np.sin(6 * t + i)) for i, f in enumerate((261.6, 329.6, 392, 523.3, 659.3))) * swell(d, .22)
@fx(.6)
def tapestop(): d = .8; t = T(d) / d; f = 520 * (1 - t) ** 1.7 + 20; p = np.cumsum(f) / SR; return (lp(np.sign(np.sin(2 * np.pi * p)), 1500) * .5 + .5 * np.sin(2 * np.pi * 1.5 * p)) * (1 - t) ** .5
@fx(.5)
def dig(): return add(.5, (0, moving(.2, 2600, 900, .9) * swell(.2, .2)), (.24, .6 * bp(noise(.22), 300, 1800) * ex(.22, 18)))
@fx(.38)
def whistle(): return add(1.15, *[(a, fade(np.sin(2 * np.pi * np.cumsum(np.linspace(f, g, int(d * SR)) + 14 * np.sin(2 * np.pi * 6 * T(d))) / SR), .02, .04)) for a, f, g, d in ((0, 1180, 1320, .2), (.24, 1320, 1570, .2), (.48, 1570, 1180, .22), (.74, 1320, 1050, .34))])
def make(name):
    fn, g = FX[name]; return norm(np.nan_to_num(np.asarray(fn(), float))) * g
