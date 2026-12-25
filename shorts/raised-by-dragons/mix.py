#!/usr/bin/env python3
"""Soundtrack: voice + original score + effects, all synthesised (no samples), timed to vo.json and the shot list.

Uses the instrument functions written for ../born-heavy (only the functions are loaded, not that video's cue sheet),
with a new theme for the dragons. Needs out/info.json (shot list written by the renderer page) and vo.wav.
    python3 mix.py SKILL_DIR            -> out/mix.wav, then out/final.mp4 when out/picture.mp4 exists
    python3 mix.py SKILL_DIR --to 60    -> out/preview.mp4 from finished pieces
"""
import ast, json, os, sys, glob, subprocess
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/out/'
SKILL = sys.argv[1]; TO = float(sys.argv[sys.argv.index('--to') + 1]) if '--to' in sys.argv else None
src = open(HERE + '/../born-heavy/audio/make_audio.py').read(); keep = []
for n in ast.parse(src).body:
    if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef)): keep.append(n)
    elif isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') in ('SR', 'BPM', 'beat', 'PROG', 'MEL', 'rng', 'FPS'): keep.append(n)
exec(compile(ast.Module(keep, []), 'instruments', 'exec'), globals())
rng = np.random.default_rng(7)
info = json.load(open(OUT + 'info.json')); L = json.load(open(HERE + '/vo.json'))['lines']; DUR = info['dur']; N = int((DUR + 1) * SR)
# the dragon theme: D minor, climbing like something large walking up a hill
PROG[:] = [(50, [69, 74, 77]), (46, [70, 74, 77]), (53, [69, 72, 77]), (48, [67, 72, 76])]
MEL[:] = [74, None, 77, None, 81, 79, 77, None, 74, None, 77, 74, 82, None, 81, None,
          81, None, 84, 81, 79, None, 77, 79, 76, None, 79, None, 74, 76, 72, None]
T0 = lambda i: L[i]['start']; T1 = lambda i: L[i]['end']
music = np.zeros(N); fxb = np.zeros(N); amb = np.zeros(N)
def warm(a, b, g=.3): sec_pad(a, b, music, [50, 57, 62, 65, 69], 900, g)
def box(a, b, g=.13, step=1.0): sec_box(a, b, music, [81, 86, 89, 86, 82, 86, 89, 86, 81, 84, 89, 84, 79, 84, 88, 84], step, g)
def sad(a, b): warm(a, b, .3); sec_box(a, b, music, [81, 79, 77, 76, 74, 76, 77, 72], 2.0, .11)
def tense(a, b, pulse=True, rate=1.0):
    d = b - a
    if d < .2: return
    add(music, lp(pad([note_hz(n) for n in (38, 45, 50, 51)], d) * .42, 600), a)
    t = a
    while pulse and t < b - .1: add(music, kick_d() * .45, t); add(music, bass(note_hz(38), .3) * .3, t); t += beat / rate
stomp = lambda a, b, tempo=1.0, e=1.0: sec_stomp(a, b, music, tempo, e, 5)
drive = lambda a, b, tempo=1.2, e=1.0: sec_drive(a, b, music, tempo, 5, e)
pop_ = lambda a, b, tempo=1.0, e=1.0, **k: sec_pop(a, b, music, tempo, e, **k)
G = .25                                        # a beat of silence before the turns, so the jokes land
# ---------------------------------------------------------------- score
drive(0, T0(4), 1.15); stomp(T0(6), T0(9), 1.0); tense(T0(9), T0(10), False); box(T0(10), T0(11), .15, .5)
drive(T0(11), T0(12) - G, 1.0, .7); pop_(T0(12), T0(13) - .1, 1.0, 1.1)
stomp(T0(13), T0(17), .9, .8); tense(T0(17), T0(18), True, 1); box(T0(18), T0(20), .16, .5); drive(T0(20), T0(22), 1.2)
warm(T0(23), T0(28) - .1); box(T0(23), T0(28) - .1, .11); stomp(T0(28), T0(31), .85); box(T0(31), T0(33) - .1, .1, 1)
stomp(T0(33), T0(36), 1.0, .8); box(T0(38), T0(39) - .1, .13); tense(T0(39), T0(40), True, 1); stomp(T0(40), T0(43), 1.05, .9)
pop_(T0(43), T0(46), 1.0, .9); stomp(T0(46), T0(49) - .1, 1.15); warm(T0(49), T0(55) - G, .32); box(T0(49), T0(55) - G, .12, 1.5)
stomp(T0(55), T0(61), .95); stomp(T0(61), T0(65) - .1, 1.05, .9)
for i in range(66, 71): add(music, pluck(note_hz(74 if i < 70 else 81), .5, .8) * .3, T0(i))
stomp(T0(72), T0(79), 1.1); box(T0(80), T0(81), .16, .5); pop_(T0(81), T0(85), 1.05, .8); box(T0(85), T0(88), .15, .5); tense(T0(88), T0(89), False)
pop_(T0(90), T0(92), 1.05, 1.0); stomp(T0(92), T0(93), 1.0); drive(T0(96), T0(97), 1.35)
sec_pad(T0(97), T0(105), music, [38, 45, 50, 53], 700, .34); box(T0(97), T0(104), .08, 2); tense(T0(104), T0(106) - .1, True, .8); drive(T0(106), T0(107), 1.3); box(T0(107), T0(108) - .1, .13)
pop_(T0(108), T0(110), 1.0, .9); stomp(T0(110), T0(117), .95, .9); box(T0(117), T0(120), .13, .5); stomp(T0(120), T0(123), .9); pop_(T0(124), T0(126), 1.1, .8)
stomp(T0(126), T0(131), 1.15, .9); sad(T0(133), T0(135)); tense(T0(135), T0(139), True, 1.4); pop_(T0(140), T0(143) - .15, 1.1, 1.15)
stomp(T0(143), T0(147), 1.05); box(T0(147), T0(148), .14, .5); drive(T0(148), T0(150), 1.4); pop_(T0(150), T0(151), 1.1, .9); stomp(T0(154), T0(159), .9, .8)
drive(T0(159), T0(162), 1.45); warm(T0(162), T0(165) - .1, .34); box(T0(162), T0(165) - .1, .12); stomp(T0(165), T0(174), 1.15)
tense(T0(174), T0(175), True, 1.2); pop_(T0(175), T0(180) - .4, 1.0, 1.25); warm(T0(175), T0(180) - .2, .25)
stomp(T0(180), T0(184), .8); warm(T0(186), T0(189), .28); sad(T0(188), T0(196)); tense(T0(196), T0(198) - .1, True, 1.2); sad(T0(199), T0(204) - .3)
pop_(T0(204), T0(207), 1.0, .85); stomp(T0(207), T0(210), 1.05); tense(T0(211), T0(215), True, 1); sad(T0(216), T0(220)); tense(T0(222) + .5, T0(223), False); drive(T0(223), T0(224) - .1, 1.0)
drive(T0(224), T0(228), 1.15); tense(T0(228), T0(232), True, 1.2); sad(T0(232), T0(238) - .1); drive(T0(238), T0(241) + 1.8, 1.4); tense(T0(241) + 1.8, T0(242), True, 2)
tense(T0(245), T0(249), True, 1); box(T0(249) + 1.6, T0(254), .13, 1); drive(T0(254), T0(256) - .2, 1.0, .8)
stomp(T0(260), T0(262), .8, 1.1); stomp(T0(262), T0(265), .75); tense(T0(265), T0(267), True, 1.6); drive(T0(267), T0(270), 1.5); tense(T0(270), T0(272) - .5, True, 2)
pop_(T0(273), T0(274) - .1, 1.0, .9); warm(T0(274), T0(277), .3); sad(T0(276), T0(290) - .3); warm(T0(281), T0(290) - .3, .25); box(T0(288), T0(290) - .2, .14, .5)
pop_(T0(290), T0(292) - .1, 1.0, .8); pop_(T0(293), T0(300), 1.1, 1.0); pop_(T0(301), T0(303) - .1, 1.05, 1.0)
warm(T0(304), T0(308) - .1, .3); box(T0(304), T0(308) - .1, .1, 1.5); warm(T0(308), T0(311) - .1, .34); box(T0(309), T0(311) - .1, .09, 2)
warm(T0(314), T0(317), .3); pop_(T0(314), T0(317) - .1, .75, 1.1, drums=False); pop_(T0(315), T0(317) - .1, 1.5, .5, mel=False)
stomp(T0(317), T0(319), 1.0, .8); box(T0(319), T0(320) - .2, .13, 1); add(music, pluck(note_hz(74), .8) * .3, T0(320) + .1); pop_(T0(320) + 1.3, DUR - .9, 1.1, .8)
# ---------------------------------------------------------------- effects written on the shots
sys.path.insert(0, SKILL + '/scripts'); import sound as K
SH = {s['id']: s for s in info['shots']}
n = 0
for s in info['shots']:
    for k in s['sfx']: add(fxb, K.FX[k['n']]() * k.get('g', 1) * .42, s['start'] + k.get('t', 0)); n += 1
def at(shot, t, x, g=1.0):                     # an extra sound on a shot; stops with a mistake in the shot's name
    global n
    x = np.array(x, float); m = np.abs(x).max() or 1; add(fxb, x / m * g * .5, SH[shot]['start'] + t); n += 1
def loop(a, b, gen, g, fade=.4):
    d = b - a; x = np.array(gen(d), float)[:int(d * SR)]; f = min(int(fade * SR), len(x) // 2); e = np.ones(len(x)); e[:f] = np.linspace(0, 1, f); e[-f:] = np.linspace(1, 0, f)
    add(amb, x / (np.abs(x).max() + 1e-9) * e * g, a)
big = lambda d=1.0: bigthud(d, 40)
at('Morga in the cave mouth', .7, roar(2.0), .9); at('swords go up', .1, clang(.5, 900), .35); at('catapult fires', .1, creak(.5), .4)
at('palace at night, a shadow passes', .2, wind(1.6), .5); at('one breath', .6, growl(1.3), .8)
at("that's my mom", .05, sting(.9), .25); at('TITLE baby and three dragons', .33, big(), .9)
for s_, d_, g_ in (('she looks in', .9, .35),): at(s_, 0, baby_cry(d_), g_)
a_, b_ = T0(23), T0(24); at([s for s in SH if SH[s]['start'] <= a_ + .1][-1], .15, baby_cry(1.6), .75)
at('three days of screaming', .1, baby_cry(1.7), .7); at('sneezes', .45, sneeze(), .8); at('falls out upside down', .3, bonk(), .6)
for s_ in ('bedtime',): at(s_, .4, snore(1.0), .4)
at('volcano', .02, flame_out(), 1.0); at('raw', .05, bonk(), .3); at('a pot', .28, clang(1.0, 180), .55); at('water', .05, splash(.7), .6); at('something new', .1, bubbles(2.4), .5)
at('one tiny sip', .4, slurp(.5), .8); at('Duchess has thirds', .1, slurp(.35), .5); at('Duchess has thirds', .5, slurp(.35), .5)
for i_ in (1, 2, 3): at(f'clang {i_}', .04, clang(1.1, 300 + 14 * i_), 1.0)
at('stampede', .1, roar(1.7), .7); at('two hundred years asleep', .1, snore(2.0), .8); at('somebody woke him', .15, roar(2.0), 1.0); at('boom', 0, boom(1.2), 1.0); at('boom', .05, sizzle(1.5), .6)
at('never wake Grandpa', .1, thump_heart(1.8) if thump_heart.__code__.co_argcount else heartbeat(1.8), .5)
at('mixing', .1, bubbles(1.2), .6); at('boiling spray', 0, hiss(1.0), 1.0); at('from its butt', .05, hiss(.7), .9); at('one perfect flame', .25, flame_out(), .4)
at('he holds it', .1, strain(1.0), .4); at('one tiny smoke ring', .3, pop(520, .2), .7); at('you burp', .02, hiccup(), .9); at('very nice about it', .2, cheer(1.3), .35); at('SPARK', .08, flame_out(), .7)
at('hits a tree', .3, crash(.7), .7); at('a different tree', .45, crash(.7), .7); at('Toast flaps', .1, wind(1.4), .5); at('Quetzalcoatlus', .15, big(), .7); at('wide as a small plane', .1, plane(1.6), .45)
at('no', 0, whistle(.6), .45); at('version three is on fire', .45, flame_out(), .8); at('catches the wind', .05, wind(1.8), 1.0); at('nine tons of mom', .1, dog_whine(.8), .4)
at("dragons don't stop growing", 1.3, big(), .8); at('across the sea', .1, wind(1.8), .6); at('stir the soup alone', .2, bubbles(2.0), .3); at('humans do not do that', .3, crickets(1.6), .35)
at('eleven pies', .05, chomp(), .8); at('eleven pies', .45, chomp(), .8); at('the market stops chewing', .1, crickets(1.6), .4)
at('she opens her mouth', .25, growl(1.0), .9); at('fire in her throat', .2, flame_out(), .9); at('the nets fly', .55, creak(.7), .4); at('the chains go on', .05, clang(.7, 520), .7); at('the chains go on', .4, clang(.7, 610), .6)
at('Duchess goes down', .6, big(), 1.0); at('Toast charges the army', .05, roar(1.6), .8); at('a thousand swords go up', .1, clang(.6, 950), .5); at('a thousand swords go up', .25, clang(.6, 1100), .4)
for i_ in (1, 2, 3): at(f'CLANG {i_}', .03, clang(1.4, 215 - i_ * 8), 1.5); at(f'CLANG {i_}', .03, big(.8), .8)
at('the hill stands up', .05, rumble(1.3), 1.2); at('the hill stands up', .7, creak(.9), .5); at('knights slide off', .2, whistle(1.6), .35); at('tents fly up his nose', .3, vacuum(2.2), .9)
at('his belly rumbles', 0, growl(1.4), 1.0); at('opens his mouth', .2, roar(1.6), .9); at('the fire starts', .05, flame_out(), 1.0); at('spoon against a giant', .1, growl(2.2), .5); at('Grandpa sits down for soup', .05, big(1.0), 1.1)
at('Grandpa sits down for soup', .7, slurp(.6), .8); at('he opens the chains', .9, clang(1.1, 480), .8); at('the king picks up the key', .25, bell(1.0), .3)
at('she ate the chandelier', .4, glass(1.0), .8); at('best dancer in the room', .1, cheer(1.4), .4); at('Toast sleeps on the roof', .3, snore(1.1), .5); at('forty wagons of soup', .1, creak(1.4), .3); at('would you?', .15, growl(1.0), .8)
at('off you go', .1, whistle(.7), .5); at('the ones who catch you', .02, wind(1.0), .8); at('every single time', .1, wind(1.2), .5); at('bring soup', .7, growl(1.0), .35)
# air: wind on the cliffs, birds in the valley, night sounds, market murmur
for a, b, g_, v_ in ((0, T0(4), wind, .05), (T0(14), T0(16), birds, .06), (T0(17), T0(22), night_amb, .06), (T0(99), T0(102), night_amb, .08), (T0(102), T0(104), birds, .06), (T0(108), T0(134), wind, .05), (T0(134), T0(143), night_amb, .07),
        (T0(143), T0(154), wind, .06), (T0(159), T0(165), wind, .1), (T0(174), T0(180), wind, .09), (T0(186), T0(189), wind, .06), (T0(204), T0(215), city if False else birds, .05), (T0(224), T0(254), wind, .05), (T0(290), T0(293), birds, .05), (T0(308), T0(317), wind, .07), (T0(317), T0(320), birds, .06)): loop(a, b, g_, v_)
# ---------------------------------------------------------------- mix: the voice leads, everything else steps back under it
v, sr = sf.read(HERE + '/vo.wav'); v = v if v.ndim == 1 else v.mean(1); v = resample_poly(v, SR, sr) if sr != SR else v; v = np.pad(v, (0, max(0, N - len(v))))[:N]
ve = lp(np.abs(v), 6); ve /= ve.max(); duck = 1 - .5 * np.clip(ve * 6, 0, 1); act = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
m = music * duck; m *= .26 * act / rms(m); e = fxb * duck ** .6; e *= .5 * act / rms(e); q = amb * duck ** .3
mix = v + m + e + q * act * 2; print('effects', n, 'peak before limit', round(np.abs(mix).max(), 2), 'music/voice dB', round(20 * np.log10(rms(m) / act), 1), 'fx/voice dB', round(20 * np.log10(rms(e) / act), 1))
mix = np.tanh(mix / act * .16 * 1.0) ; f = int(.7 * SR); end = int(DUR * SR); mix = mix[:end]; mix[-f:] *= np.linspace(1, 0, f)
w = np.roll(m[:end] / act * .16, int(.009 * SR)) * .35   # a little width on the music only
st = np.stack([mix + w * .5, mix - w * .5], 1); sf.write(OUT + 'mix.wav', st / max(1, np.abs(st).max() / .98), SR)
def join(video, out, extra=()): subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', video, '-i', OUT + 'mix.wav', *extra, '-map', '0:v', '-map', '1:a', '-af', 'loudnorm=I=-14.5:TP=-1.3:LRA=9', '-ar', '48000', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '224k', '-shortest', '-movflags', '+faststart', out], check=True)
if TO:
    ps = [p for p in sorted(glob.glob(OUT + 'pieces/*.mp4')) if not p.endswith('.tmp.mp4')][:int(TO // 8 + (TO % 8 > 0))]; open(OUT + 'pv.txt', 'w').writelines(f"file '{p}'\n" for p in ps)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + 'pv.txt', '-c', 'copy', OUT + 'pv.mp4'], check=True); join(OUT + 'pv.mp4', OUT + 'preview.mp4', ('-t', str(TO)))
elif os.path.exists(OUT + 'picture.mp4'): join(OUT + 'picture.mp4', OUT + 'final.mp4')
