"""python sound/make_audio.py films/<name>  -> mix.wav: voice + score + room tone + effects, ducked under the voice.
Needs cues.json (export_cues.mjs), voice.wav, timing.json and score.json ([[shot, style, opts], ...]: the style runs from that shot to the next entry)."""
import os, sys, json, numpy as np, soundfile as sf; sys.path.insert(0, __file__.rsplit('/', 1)[0])
import sfx, music; from sfx import SR, lp, hp, bp, noise, moving; from scipy.signal import resample_poly, fftconvolve; from scipy.ndimage import maximum_filter1d, uniform_filter1d
d = sys.argv[1]; C = json.load(open(d + '/cues.json')); N = int(round(C['total'] * SR)); shots = C['shots']; at = {s['name']: s['start'] for s in shots}; rng = np.random.default_rng(7)
v, r = sf.read(d + '/voice.wav'); v = v if v.ndim == 1 else v.mean(1); from math import gcd; g = gcd(r, SR); v = resample_poly(v, SR // g, r // g); v = np.pad(v, (0, max(0, N - len(v))))[:N]; v = hp(v, 70); v = v + .25 * bp(v, 2500, 6500) + .12 * bp(v, 110, 240)
env = np.sqrt(np.maximum(0, uniform_filter1d(v ** 2, int(.03 * SR)))); act = env > .02 * env.max(); rms = np.sqrt((v[act] ** 2).mean()); v = v * (.125 / rms); env = env * (.125 / rms); gr = np.maximum(1, env / .16) ** -.45; v = np.tanh(v * uniform_filter1d(gr, 400) * 1.15) / 1.05
talk = uniform_filter1d(maximum_filter1d((env > .012).astype(np.float32), int(.34 * SR)), int(.16 * SR))
out = np.zeros((N, 2))
def put(o, x, t, g=1., pan=0.):
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x * np.sqrt((1 - pan) / 2) * 1.414, x * np.sqrt((1 + pan) / 2) * 1.414], 1)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]; o[i:i + len(x)] += x * g
# score (segments are cached; delete the folder after editing music.py)
CD = '/tmp/score-cache'; os.makedirs(CD, exist_ok=True)
mus = np.zeros((N, 2)); SC = json.load(open(d + '/score.json')); 
for k, (shot, style, *o) in enumerate(SC):
    o = o[0] if o else {}; t0 = at[shot] + o.get('delay', 0); t1 = at[SC[k + 1][0]] if k + 1 < len(SC) else C['total'] - .9; t1 -= o.get('cut', 0)
    if style == 'none' or t1 - t0 < .5: continue
    key = f"{CD}/{style}-{t1 - t0:.3f}-{o.get('ring', .7)}-{int(o.get('full', False))}.npy"; m = np.load(key).astype(float) if os.path.exists(key) else music.render(style, t1 - t0, ring=o.get('ring', .7), full=o.get('full', False)); os.path.exists(key) or np.save(key, m.astype(np.float32)); rm = np.sqrt((m[:int((t1 - t0) * SR)] ** 2).mean()); put(mus, m * (.1 / rm), t0, o.get('gain', 1)); print(f"  {shot:14s} {style:8s} {t1 - t0:5.1f}s")
out += mus * (1 - .69 * talk)[:, None] * .82
# room tone
def loop(x, n): f = SR // 2; x = x.copy(); y = x[:-f].copy(); y[:f] = x[:f] * np.linspace(0, 1, f) + x[-f:] * np.linspace(1, 0, f); return np.tile(y, n // len(y) + 2)[:n]
def murmur(d): return sum(np.roll(sfx._murmur(d, 9), int(rng.integers(0, 9e4))) for _ in range(2))
BED = {'street': lambda: lp(noise(9), 500) * .5 + .12 * murmur(9) + sum(np.pad(.5 * sfx.make('horn') * .35, (int(p * SR), 0))[:9 * SR] if len(np.pad(sfx.make('horn'), (int(p * SR), 0))) >= 9 * SR else np.pad(.17 * sfx.make('horn'), (int(p * SR), 9 * SR))[:9 * SR] for p in (3.1,)), 'room': lambda: lp(noise(6), 260) * .4, 'party': lambda: .4 * murmur(8), 'wind': lambda: sum(np.pad(moving(5, 200 + 100 * i, 520, .7, 12) * sfx.swell(5, .5), (int(i * 2.4 * SR), 9 * SR))[:9 * SR] for i in range(3)) * .7, 'lab': lambda: lp(noise(6), 300) * .3 + .1 * np.sin(2 * np.pi * 120 * sfx.T(6)) + .03 * np.sin(2 * np.pi * 240 * sfx.T(6)), 'cave': lambda: lp(noise(6), 180) * .6, 'shop': lambda: lp(noise(8), 300) * .3 + .05 * np.sin(2 * np.pi * 120 * sfx.T(8)) + .05 * bp(noise(8), 2000, 5000) * (lp(noise(8), 3) * 60 > .6), 'crowd': lambda: .6 * murmur(8), 'night': lambda: lp(noise(6), 300) * .25 + .05 * sum(np.pad(sfx.make('cricket'), (int(i * 1.45 * SR), 9 * SR))[:6 * SR] for i in range(4)), 'garage': lambda: lp(noise(6), 380) * .4, 'rain': lambda: .7 * hp(lp(noise(8), 7000), 900) + .5 * lp(noise(8), 400) + .5 * bp(noise(8), 2500, 6000) * (lp(noise(8), 40) * 14 > 1.1), 'car': lambda: lp(noise(6), 150) * 1.6 + .25 * lp(np.sign(np.sin(2 * np.pi * 41 * sfx.T(6))), 160)}
beds = np.zeros((N, 2)); cache = {}; k = 0
while k < len(shots):
    j = k
    while j + 1 < len(shots) and shots[j + 1]['bed'] == shots[k]['bed']: j += 1
    b, t0, t1 = shots[k]['bed'], shots[k]['start'], shots[j]['start'] + shots[j]['dur']; k = j + 1
    if b not in BED: continue
    x = cache.setdefault(b, BED[b]()); x = x / np.sqrt((x ** 2).mean()); y = loop(x, int((t1 - t0 + .25) * SR)); q = np.stack([y, np.roll(y, 1777)], 1); put(beds, sfx.fade(q[:, 0], .12, .25)[:, None] * [[1, 0]] + sfx.fade(q[:, 1], .12, .25)[:, None] * [[0, 1]], t0, {'street': .014, 'crowd': .02, 'party': .018, 'wind': .024, 'car': .024, 'rain': .017}.get(b, .010))
out += beds
# effects: fresh take each time (4 takes per name), small pitch spread, a touch of room
fxb = np.zeros((N, 2)); send = np.zeros(N); takes = {}; last = {}
for s in shots:
    for t, name, g in s['sfx']:
        if name == 'polka': continue
        n = last[name] = last.get(name, -1) + 1; x = takes.setdefault((name, n % 5), None)
        if x is None: x = sfx.make(name); takes[(name, n % 5)] = x
        r = rng.uniform(.95, 1.06); x = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x); i = min(N - 1, int(t * SR)); w = .74 if talk[i] > .5 else 1.
        pan = rng.uniform(-.3, .3); put(fxb, x, t, .36 * g * w, pan); e = min(N - i, len(x)); send[i:i + e] += x[:e] * .36 * g * w
ir = np.exp(-sfx.T(.7) * 9)[:, None] * rng.standard_normal((int(.7 * SR), 2)); fxb += .018 * np.stack([hp(fftconvolve(send, ir[:, c])[:N], 300) for c in (0, 1)], 1)
out += fxb; out += v[:, None]
o = out / np.sqrt(1 + 0 * out); pk = maximum_filter1d(np.abs(o).max(1), int(.006 * SR)); gl = uniform_filter1d(np.minimum(1, .84 / np.maximum(pk, 1e-6)), int(.006 * SR)); o = np.clip(o * gl[:, None], -.87, .87)
o[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR))[:, None]; sf.write(d + '/mix.wav', o, SR, subtype='PCM_16'); sf.write('/tmp/stem_music.wav', mus * (1 - .69 * talk)[:, None] * .82, SR) if '--stems' in sys.argv else None
print('voice rms', 20 * np.log10(np.sqrt((v[talk > .9] ** 2).mean())), 'music under voice', 20 * np.log10(np.sqrt(((mus * .82 * .31)[talk > .9] ** 2).mean())), 'music in gaps', 20 * np.log10(np.sqrt(((mus * .82)[talk < .05] ** 2).mean())), 'fx', 20 * np.log10(np.sqrt((fxb ** 2).mean())), 'limited', (gl < .99).mean())
