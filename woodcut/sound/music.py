"""Original 70s-flavoured score, written as patterns and synthesized. render(style, seconds, seed) -> stereo array."""
import numpy as np
from functools import lru_cache
from sfx import SR, lp, hp, bp, T, moving
R = np.random.default_rng(75)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def saw(f, t): return 2 * ((f * t) % 1) - 1
def rel(x, n=700): x = x.copy(); n = min(n, len(x)); x[-n:] *= np.linspace(1, 0, n); return x
@lru_cache(None)
def note(ins, m, d):
    f = hz(m); 
    if ins == 'ep':      # tine piano
        t = T(d + .35); mod = 1.6 * np.exp(-t * 5); x = np.sin(2 * np.pi * f * t + mod * np.sin(2 * np.pi * f * t)) + .16 * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t * 22); return rel(x * np.exp(-t * 1.9) * np.minimum(1, t / .003) * np.where(t < d, 1, np.exp(-(t - d) * 14)) * (1 + .12 * np.sin(2 * np.pi * 5.2 * t)))
    if ins == 'bass':
        t = T(d + .05); x = lp(saw(f, t) + .8 * np.sin(2 * np.pi * f * t), 260 + 5 * f) * np.exp(-t * 2.2) + .7 * np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6) + .25 * bp(saw(f, t), 700, 1800) * np.exp(-t * 28); return rel(x * np.minimum(1, t / .004), 1500)
    if ins == 'sub': t = T(d + .1); return rel((np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .03), 4000)
    if ins == 'clav':
        t = T(min(d, .16) + .05); x = np.sign(np.sin(2 * np.pi * f * t) - .55) + saw(f * 1.003, t); n = len(t) // 2; w = np.concatenate([bp(x, 500, 1500)[:n], bp(x, 900, 3000)[n:]]); return rel(w * np.exp(-t * 15), 500)
    if ins == 'lead':    # round mono synth
        t = T(d + .08); v = 1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t * 4); ph = np.cumsum(f * v * (1 - .04 * np.exp(-t * 45))) / SR; return rel(lp(2 * (ph % 1) - 1 + .6 * np.sign(np.sin(2 * np.pi * ph)), min(3200, 5 * f)) * np.minimum(1, t / .012) * np.exp(-t * .8) * .8, 2600)
    if ins == 'flute':
        t = T(d + .1); v = 1 + .007 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t * 3); ph = 2 * np.pi * np.cumsum(f * v) / SR; return rel((np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph) + .06 * bp(R.standard_normal(len(t)), f * .9, min(18000, f * 2.4))) * np.minimum(1, t / .05), 4200)
    if ins == 'str':
        t = T(d + .5); x = sum(saw(f * q, t + i * .13) for i, q in enumerate((.993, .998, 1.003, 1.008))); return rel(lp(x, min(5200, 1300 + 3 * f)) * np.minimum(1, t / .22) * .4, int(.5 * SR))
    if ins == 'pad':
        t = T(d + .9); x = sum(saw(f * q, t + i * .21) for i, q in enumerate((.994, 1.006))) + np.sin(np.pi * f * t); return rel(lp(x, 750) * np.minimum(1, t / .5) * .6, int(.9 * SR))
    if ins == 'arp': t = T(.32); return rel(lp(np.sign(np.sin(2 * np.pi * f * t)), min(3600, 3.2 * f)) * np.exp(-t * 12) * np.minimum(1, t / .003), 900)
    if ins == 'vib': t = T(1.3); return rel((np.sin(2 * np.pi * f * t) + .28 * np.sin(8 * np.pi * f * t) * np.exp(-t * 9)) * np.exp(-t * 2.7) * (1 + .22 * np.sin(2 * np.pi * 5.4 * t)) * np.minimum(1, t / .003))
    if ins == 'pizz': t = T(.35); return rel(lp(saw(f, t) + .5 * np.sin(2 * np.pi * f * t), 4 * f) * np.exp(-t * 15) * np.minimum(1, t / .003))
    if ins == 'brass':
        t = T(d + .1); x = sum(saw(f * q, t) for q in (.997, 1.003)); return rel(lp(x, 900 + 2 * f) * np.minimum(1, t / .025) * np.exp(-t * 1.2) * .7, 3000)
    if ins == 'acc': t = T(d); return rel(lp(sum(np.sign(np.sin(2 * np.pi * f * q * t)) for q in (.995, 1.005)) + .5 * saw(2 * f, t), 3300) * np.minimum(1, t / .015) * .5, 1200)
    if ins == 'tuba': t = T(d); return rel(lp(saw(f, t), 420) * np.minimum(1, t / .02) * np.exp(-t * 3), 1500)
@lru_cache(None)
def drum(k, v=0):
    if k == 'k': t = T(.3); return np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-t * 42)) / SR) * np.exp(-t * 13) + .12 * bp(R.standard_normal(len(t)), 1500, 4000) * np.exp(-t * 130)
    if k == 's': t = T(.24); return .8 * bp(R.standard_normal(len(t)), 900, 7500) * np.exp(-t * 19) + .5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26)
    if k == 'r': t = T(.05); return bp(R.standard_normal(len(t)), 1300, 2600) * np.exp(-t * 75) + .5 * np.sin(2 * np.pi * 1650 * t) * np.exp(-t * 110)
    if k == 'h': t = T(.06); return .5 * hp(R.standard_normal(len(t)), 7000) * np.exp(-t * 75)
    if k == 'o': t = T(.26); return .5 * hp(R.standard_normal(len(t)), 6500) * np.exp(-t * 13)
    if k == 'x': t = T(.09); return .4 * bp(R.standard_normal(len(t)), 4500, 10000) * np.sin(np.pi * t / .09)
    if k == 'c': t = T(.2); f = 250; return np.sin(2 * np.pi * np.cumsum(f + 60 * np.exp(-t * 50)) / SR) * np.exp(-t * 20)
    if k == 'C': t = T(.24); f = 185; return np.sin(2 * np.pi * np.cumsum(f + 50 * np.exp(-t * 50)) / SR) * np.exp(-t * 16)
    if k == 'z': t = T(1.8); return .6 * hp(R.standard_normal(len(t)), 4200) * np.exp(-t * 2.6)
    if k == 't': t = T(.35); return np.sin(2 * np.pi * np.cumsum(95 + 60 * np.exp(-t * 22)) / SR) * np.exp(-t * 9)
CH = {'m7': (0, 3, 7, 10), 'm9': (0, 3, 7, 10, 14), '7': (0, 4, 7, 10), '9': (0, 4, 7, 10, 14), 'M7': (0, 4, 7, 11), 'M9': (0, 4, 7, 11, 14), 'M': (0, 4, 7, 12), 'm': (0, 3, 7, 12), 'sus': (0, 5, 7, 10), 'dim': (0, 3, 6, 9)}
# style: bpm, swing, progression (root, chord; one per bar), drum rows (16ths), bass row (scale steps from root), parts, tune (bar, 16th, midi, length in 16ths)
S = {
 'theme': dict(bpm=112, sw=.10, pr=[(40, 'm9'), (45, '9'), (40, 'm9'), (45, '9'), (48, 'M7'), (47, '7'), (40, 'm9'), (47, '7')], k='x..x..x...x.....', s='....x..o....x..o', h='x.x.x.x.x.x.x.o.', x='xxxxxxxxxxxxxxxx', c='..x..x....c.c...', b='0..0..a.0.7.a.c.', clav='..x..x.x..x..xx.', ep='x.....x...x.....', brass='x..x............',
   tune=[(0, 0, 71, 3), (0, 3, 74, 1), (0, 4, 76, 6), (0, 12, 74, 2), (0, 14, 71, 2), (1, 0, 73, 4), (1, 6, 69, 6), (2, 0, 71, 3), (2, 3, 74, 1), (2, 4, 76, 4), (2, 8, 79, 6), (3, 0, 78, 2), (3, 2, 76, 2), (3, 4, 73, 8), (4, 0, 79, 4), (4, 4, 76, 4), (4, 8, 71, 6), (5, 0, 75, 4), (5, 4, 71, 4), (5, 8, 69, 4), (6, 0, 71, 10), (7, 4, 66, 2), (7, 6, 69, 2), (7, 8, 71, 2), (7, 10, 75, 4)], ti='lead'),
 'funk': dict(bpm=98, sw=.14, pr=[(45, 'm7'), (45, 'm7'), (50, '9'), (50, '9'), (41, 'M7'), (43, '7'), (45, 'm7'), (40, '7')], k='x.....x.x..x....', s='....x.......x..o', h='x.xxx.x.x.xxx.o.', c='...x..c....x..c.', b='0...0.c...7.a...', clav='..x.x..x..x...x.', ep='....x.....x.....',
   tune=[(0, 4, 76, 3), (0, 8, 79, 2), (0, 10, 76, 4), (2, 2, 78, 2), (2, 4, 76, 2), (2, 6, 74, 6), (4, 0, 72, 4), (4, 6, 76, 6), (5, 0, 74, 4), (5, 8, 71, 6), (6, 0, 69, 10)], ti='flute'),
 'lounge': dict(bpm=92, sw=0, pr=[(48, 'M9'), (45, 'm9'), (50, 'm9'), (43, '9'), (52, 'm7'), (45, '7'), (50, 'm9'), (43, '9')], k='x.....x.x.....x.', r='x..x..x...x..x..', x='x.x.x.x.x.x.x.x.', b='0.....7.7.....0.', ep='x..x......x..x..',
   tune=[(0, 0, 76, 6), (0, 8, 79, 2), (0, 10, 83, 6), (1, 4, 81, 8), (2, 0, 77, 4), (2, 6, 81, 8), (3, 4, 79, 3), (3, 8, 74, 6), (4, 0, 79, 8), (5, 0, 73, 4), (5, 6, 76, 8), (6, 0, 77, 6), (6, 8, 74, 6), (7, 0, 71, 8)], ti='vib'),
 'sneaky': dict(bpm=104, sw=.22, pr=[(38, 'm7'), (38, 'm7'), (43, 'm7'), (43, 'm7'), (46, '7'), (45, '7'), (38, 'm7'), (45, '7')], r='....x.......x...', h='x..xx..xx..xx..x', b='0...3...5...6...', pizz='..x...x...x..xx.', 
   tune=[(0, 0, 74, 2), (0, 4, 77, 1), (0, 6, 74, 2), (1, 2, 80, 1), (1, 4, 79, 4), (2, 0, 82, 2), (2, 4, 79, 1), (2, 6, 77, 2), (4, 0, 74, 2), (4, 4, 77, 2), (5, 0, 76, 2), (5, 4, 73, 4), (6, 0, 74, 6)], ti='vib'),
 'tension': dict(bpm=100, sw=0, pr=[(40, 'm'), (40, 'm'), (41, 'M7'), (41, 'M7'), (40, 'm'), (40, 'm'), (43, 'dim'), (42, 'dim')], k='x.......x.......', h='x.x.x.x.x.x.x.x.', b='0.0.0.0.0.0.0.0.', pad=1, pizz='x...x..x..x...x.', tune=[], ti='vib'),
 'electro': dict(bpm=108, sw=0, pr=[(45, 'm9'), (41, 'M9'), (48, 'M9'), (43, 'sus'), (45, 'm9'), (41, 'M9'), (50, 'm9'), (52, 'm7')], k='x...x...x...x...', s='....x.......x...', h='..x...x...x...x.', b='0.0.c.0.0.0.c.7.', arp=1, pad=1,
   tune=[(0, 0, 76, 6), (0, 8, 72, 6), (1, 0, 79, 10), (2, 0, 76, 4), (2, 4, 74, 4), (2, 8, 72, 6), (3, 0, 74, 10), (4, 0, 76, 6), (4, 8, 81, 6), (5, 0, 79, 10), (6, 0, 77, 6), (6, 8, 74, 6), (7, 0, 76, 12)], ti='lead'),
 'night': dict(bpm=96, sw=0, pr=[(41, 'M9'), (45, 'm9'), (43, 'M'), (48, 'M9'), (41, 'M9'), (45, 'm9'), (50, 'm9'), (43, 'sus')], k='x.......x..x....', r='....x.......x...', x='x.x.x.x.x.x.x.x.', b='0.....0.0...7...', arp=1, pad=1, str=1,
   tune=[(0, 4, 72, 4), (0, 8, 76, 8), (1, 4, 79, 4), (1, 8, 76, 8), (2, 4, 74, 4), (2, 8, 71, 8), (3, 0, 72, 12), (4, 4, 77, 4), (4, 8, 81, 8), (5, 4, 79, 4), (5, 8, 76, 8), (6, 0, 77, 8), (6, 8, 74, 8), (7, 0, 74, 14)], ti='flute'),
 'sad': dict(bpm=72, sw=0, pr=[(45, 'm9'), (41, 'M7'), (50, 'm9'), (40, '7')], b='0.......7.......', ep='x...x...x...x...', str=1, tune=[(0, 4, 76, 4), (0, 8, 72, 8), (1, 4, 69, 4), (1, 8, 72, 8), (2, 0, 77, 6), (2, 8, 74, 8), (3, 0, 71, 6), (3, 8, 68, 8)], ti='flute'),
 'epic': dict(bpm=104, sw=0, pr=[(48, 'M'), (53, 'M'), (55, 'M'), (48, 'M'), (45, 'm'), (53, 'M'), (55, 'sus'), (55, 'M')], k='x...x...x...x...', s='x..xx..xx..xxxxx', b='0...7...0...7...', brass='x..xx...x...x...', str=1, z=1, tune=[(0, 0, 72, 6), (0, 6, 76, 2), (0, 8, 79, 8), (1, 0, 81, 6), (1, 8, 77, 8), (2, 0, 79, 6), (2, 6, 74, 2), (2, 8, 71, 8), (3, 0, 72, 14)], ti='brass'),
 'chase': dict(bpm=168, sw=0, pr=[(40, 'm7'), (40, 'm7'), (43, '7'), (45, '9'), (40, 'm7'), (40, 'm7'), (48, '7'), (47, '7')], k='x..x..x.x..x..x.', s='....x..o.o..x.xx', h='x.x.x.x.x.x.x.o.', c='x.xx.x.xx.xx.x.c', b='0.0.3.4.5.5.6.7.', clav='..x..x..x..x.xx.', brass='x..x..x.........', z=1,
   tune=[(0, 0, 76, 2), (0, 4, 79, 2), (0, 8, 82, 2), (0, 10, 81, 2), (0, 12, 79, 4), (2, 0, 83, 4), (2, 6, 79, 2), (2, 8, 77, 6), (3, 0, 76, 8), (4, 0, 76, 2), (4, 4, 79, 2), (4, 8, 82, 2), (4, 10, 81, 2), (4, 12, 79, 4), (6, 0, 84, 8), (7, 0, 83, 4), (7, 4, 81, 4), (7, 8, 78, 6)], ti='lead'),
 'build': dict(bpm=120, sw=0, pr=[(40, 'm7'), (43, 'M'), (45, '7'), (47, '7')], k='x...x...x...x...', s='....x.......x...', h='x.x.x.x.x.x.x.x.', x='xxxxxxxxxxxxxxxx', b='0.0.0.0.0.0.a.c.', clav='x..x..x..x..x.x.', brass='x...............', ep='x.......x.......', tune=[], ti='lead'),
 'polka': dict(bpm=132, sw=0, pr=[(48, 'M'), (48, 'M'), (43, '7'), (48, 'M')], k='x.......x.......', s='....x.......x...', tuba='0.......-.......', oom='....x.......x...', acc=1, tune=[(0, 0, 79, 4), (0, 4, 76, 2), (0, 6, 79, 2), (0, 8, 84, 4), (0, 12, 79, 4), (1, 0, 76, 2), (1, 2, 77, 2), (1, 4, 79, 4), (1, 8, 76, 6), (2, 0, 77, 4), (2, 4, 74, 2), (2, 6, 77, 2), (2, 8, 83, 4), (2, 12, 79, 4), (3, 0, 77, 2), (3, 2, 74, 2), (3, 4, 72, 8)], ti='acc'),
}
GAIN = dict(bass=.42, ep=.13, clav=.2, brass=.1, arp=.085, pad=.075, str=.06, pizz=.3, lead=.13, flute=.17, vib=.16, acc=.13, tuba=.5, sub=.3)
STEP = {c: i for i, c in enumerate('0123456789ab')}; STEP['c'] = 12
def render(style, secs, ring=1.2, big=False, full=False):
    """full: every part from bar one (for hits and finales)."""
    s = S[style]; n = int((secs + ring + 2) * SR); L, Rr = np.zeros(n), np.zeros(n); wet = np.zeros(n); q = 60 / s['bpm'] / 4; end = secs
    def put(x, at, g, pan=0., w=.12):
        if at >= end - .02: return
        at += R.uniform(-.004, .004) if at > .01 else 0; i = max(0, int(at * SR)); x = x[:n - i]; g *= R.uniform(.88, 1.1)
        L[i:i + len(x)] += x * g * np.sqrt((1 - pan) / 2) * 1.414; Rr[i:i + len(x)] += x * g * np.sqrt((1 + pan) / 2) * 1.414; wet[i:i + len(x)] += x * g * w
    bars = int(secs / (16 * q)) + 1; P = s['pr']
    for b in range(bars):
        root, ch = P[b % len(P)]; T0 = b * 16 * q; sect = b // 4; lvl = 9 if full else (1 if b < 2 else 2 if b < 4 else [3, 4, 2, 4][(sect - 1) % 4]); notes = [root + 12 + i for i in CH[ch]]; notes = [m + 12 if m < 55 else m for m in notes]; last4 = b % 4 == 3
        at = lambda i: T0 + (i + (s['sw'] * 2 if i % 2 else 0)) * q
        def row(key): return [i for i, c in enumerate(s.get(key, '')) if c not in '.-']
        for i in row('k'): put(drum('k'), at(i), .55, 0, .02)
        if lvl > 1:
            for i in row('s'): put(drum('s'), at(i), .34 if s['s'][i] == 'x' else .1, .05, .15)
        for i in row('r'): put(drum('r'), at(i), .3, .25, .2)
        for i in row('h'): put(drum('o' if s['h'][i] == 'o' else 'h'), at(i), .2 if i % 4 == 0 else .13, -.35, .03)
        for i in row('x'): put(drum('x'), at(i), .12 if i % 4 else .2, .5, .05)
        if lvl > 2:
            for i in row('c'): put(drum('c' if s['c'][i] == 'x' else 'C'), at(i), .22, .45, .15)
        if last4 and lvl > 1 and 's' in s:
            for i, k in ((12, 's'), (13, 's'), (14, 't'), (15, 't')): put(drum(k), at(i), .28, .2, .15)
        if (b % 8 == 0 and (b or full)) and ('z' in s or lvl > 2): put(drum('z'), T0, .22, -.2, .2)
        for i in row('b'):
            c = s['b'][i]; j = i + 1
            while j < 16 and s['b'][j] == '.': j += 1
            r = root if root >= 40 else root; put(note('bass', r + STEP[c] - (12 if r > 47 else 0), round(min((j - i) * q * .9, .7), 3)), at(i), GAIN['bass'], 0, .03)
        if 'tuba' in s: put(note('tuba', root - 12, .3), at(0), .5); put(note('tuba', root - 5, .3), at(8), .45); [put(note('acc', m, .12), at(i), .07, .3) for i in (4, 12) for m in notes[:3]]
        if lvl > 1 or 's' not in s:
            for i in row('ep'):
                for k, m in enumerate(notes[1:]): put(note('ep', m, round(q * (5 if style != 'sad' else 4), 3)), at(i) + k * .006, GAIN['ep'] * (1 if i == 0 else .8), -.2 + k * .12, .25)
        if lvl > 2:
            for i in row('clav'): [put(note('clav', m, .1), at(i), GAIN['clav'], .4, .1) for m in notes[1:4:2]]
            if b % 2 == 0:
                for i in row('brass'): [put(note('brass', m, round(q * 1.6, 3)), at(i), GAIN['brass'], -.35, .3) for m in notes[1:]]
        for i in row('pizz'): put(note('pizz', notes[(i * 3 + b) % len(notes)] + (12 if i % 3 == 0 else 0), .2), at(i), GAIN['pizz'] * .6, -.3 + .04 * i, .25)
        if s.get('arp') and lvl > 1:
            seq = notes + [notes[1] + 12, notes[2] + 12]
            for i in range(16): put(note('arp', seq[(i * 5 + (i // 3)) % len(seq)] + (12 if i % 4 == 3 else 0), .2), at(i), GAIN['arp'] * (1 if i % 4 == 0 else .7), .6 * np.sin(i * .8 + b), .4)
        if s.get('pad'): [put(note('pad', m, round(16 * q, 2)), T0, GAIN['pad'], -.4 + .25 * k, .35) for k, m in enumerate(notes)]
        if s.get('str') and (lvl > 2 or style == 'sad'): [put(note('str', m + 12, round(16 * q, 2)), T0, GAIN['str'], .4 - .25 * k, .4) for k, m in enumerate(notes[:4])]
        N = max((x[0] for x in s['tune']), default=0) + 1; N = 8 if N > 4 else 4
        if s['tune'] and (full or style in ('polka', 'sad', 'epic') or (b // N) % 2 == 1): [put(note(s['ti'], m, round(ln * q, 3)), at(i), GAIN[s['ti']], .12, .4) for bb, i, m, ln in s['tune'] if bb == b % N]
    # plate-ish reverb, then a soft bus
    ir = [np.exp(-T(1.5) * 4.2) * R.standard_normal(int(1.5 * SR)) for _ in range(2)]; from scipy.signal import fftconvolve
    w = hp(wet, 250); L += .035 * lp(fftconvolve(w, ir[0])[:n], 5500); Rr += .035 * lp(fftconvolve(w, ir[1])[:n], 5500)
    o = np.stack([L, Rr], 1); k = int((secs + ring) * SR); o = o[:k]; m = int(ring * SR); o[-m:] *= (np.linspace(1, 0, m) ** 1.5)[:, None]; return np.tanh(o * 1.1)
