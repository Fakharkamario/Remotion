#!/usr/bin/env python3
"""Soundtrack: voice + original score + effects, all synthesised (no samples), timed to vo.json and the shot list.

Uses the instrument functions written for ../born-heavy (only the functions are loaded, not that video's cue sheet),
with a new royal theme for this film. Needs out/info.json (shot list written by the renderer page) and vo.wav.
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
# the royal theme: F major, a march for somebody far too small for it
PROG[:] = [(53, [69, 72, 77]), (50, [69, 74, 77]), (46, [70, 74, 77]), (48, [67, 72, 76])]
MEL[:] = [77, None, 77, 79, 81, None, 77, None, 74, None, 77, 81, 82, 81, 79, None,
          82, None, 82, 81, 79, None, 77, None, 76, 77, 79, None, 72, 74, 76, None]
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
def tip(a, b, g=.3, seq=(50, 57, 53, 57, 50, 58, 53, 56)):   # tiptoe: plucked bass and a dry tick
    t, i = a, 0
    while t < b - .1:
        add(music, pluck(note_hz(seq[i % len(seq)]), .3, .6) * g, t)
        if i % 2: add(music, hat_d() * .12, t)
        t += beat * .75; i += 1
def fan(t, g=.3):                                             # tiny fanfare
    for k, (n_, d_) in enumerate(((72, .16), (72, .16), (77, .6))): add(music, pluck(note_hz(n_), d_ + .3, 1) * g, t + k * .15); add(music, pluck(note_hz(n_ - 12), d_ + .3, 1) * g * .7, t + k * .15)
warm(0, T0(5), .3); box(0, T0(5), .14, 1); tip(T0(5), T0(6) - .2); tense(T0(6), T0(7), True, .8); tip(T0(7), T0(9) - .1); box(T0(9), T0(10), .14, .5)
tense(T0(10), T0(11) - G, False); pop_(T0(11), T0(13) - .1, 1.05, 1.1); drive(T0(13), T0(15) - .1, 1.1, 1.0)
box(T0(15), T0(17) - .15, .13, 1); warm(T0(16), T0(17) - .15, .28); pop_(T0(17), T0(21) - .1, .95, .85); stomp(T0(21), T0(22), 1.0, .8); stomp(T0(24), T0(29) - .2, .9, .8)
warm(T0(29), T0(36), .3); box(T0(30), T0(36), .12, 1); tip(T0(36), T0(38) - .1); drive(T0(38), T0(41) - .05, 1.2); pop_(T0(43), T0(44) - .1, 1.05, 1)
stomp(T0(44), T0(47), .95, .8); sad(T0(47), T0(48)); pop_(T0(48), T0(50), 1, .9); fan(T0(50)); sad(T0(51), T0(52)); stomp(T0(52), T0(56) - .1, .85, .9); pop_(T0(57), T0(58) - .1, 1, .9)
stomp(T0(58), T0(60), .8, .7); tense(T0(60), T0(62) - .1, True, .8); box(T0(62), T0(63), .14, .5); stomp(T0(63), T0(64) - G, .95, .8); drive(T0(65), T0(66), 1.15); tense(T0(66), T0(68) - .1, True, 1)
pop_(T0(68), T0(71) - .1, 1.0, .95); box(T0(71), T0(72), .15, .5); stomp(T0(72), T0(76), .9, .8); fan(T0(77)); pop_(T0(77) + .8, T0(79) - .1, 1.0, 1.0); stomp(T0(80), T0(82) - .1, 1.05, .9)
tip(T0(82), T0(88) - .1); tense(T0(88), T0(92) - .1, True, .9); pop_(T0(92), T0(93) - .2, 1.0, .8)
tense(T0(93), T0(96), True, .7); tip(T0(96), T0(102), .24); tip(T0(102), T0(109), .32); tense(T0(105), T0(109), False); tense(T0(109), T0(110) - .2, True, 1.6)
drive(T0(112), T0(114) - .1, 1.45); box(T0(114), T0(117) - .1, .13, 1); tense(T0(118), T0(122) - .15, True, .7); drive(T0(122), T0(124) - .1, 1.5)
stomp(T0(124), T0(127) - .1, .85, .8); drive(T0(127), T0(130) - .1, 1.1, .8); warm(T0(130), T0(132), .32); box(T0(130), T0(132), .14, .5)
pop_(T0(132), T0(134), .95, .8, drums=False); stomp(T0(135), T0(138) - .1, 1.1, 1); tip(T0(139), T0(142) - .1); pop_(T0(143), T0(145) - .1, 1.05, .95)
stomp(T0(145), T0(147), .95, .8); pop_(T0(147), T0(149) - .1, 1, 1); drive(T0(149), T0(153), 1.1, .8); tense(T0(153), T0(154), False); tip(T0(154), T0(157) - .1); tense(T0(156), T0(158) - .1, True, .8)
stomp(T0(158), T0(166), .95, .85); pop_(T0(168), T0(169) - .1, 1.05, 1); pop_(T0(171), T0(172) - .1, 1, .9); warm(T0(172), T0(174), .32); box(T0(172), T0(174), .12, 1)
pop_(T0(174), T0(176) - .15, 1.05, 1.05); tense(T0(177), T0(178), True, 1.2); stomp(T0(178), T0(182), 1.2, 1.1); tense(T0(183), T0(186), True, .7); tip(T0(187), T0(189)); tense(T0(189), T0(191), True, .8)
box(T0(191), T0(194), .12, 1); warm(T0(194), T0(198), .28); sad(T0(198), T0(199) - .1); sad(T0(200), T0(201)); warm(T0(201), T0(204), .33); box(T0(202), T0(204), .13, 1); pop_(T0(203), T0(206) - .1, 1, 1)
warm(T0(206), T0(212) - .1, .28); sad(T0(209), T0(216)); sad(T0(216) + 1, T0(220)); warm(T0(217), T0(220), .22); tense(T0(220), T0(222), True, .8); drive(T0(222), T0(223) - .1, 1.0, .7); sad(T0(224), T0(228) - .3)
drive(T0(228), T0(232), 1.15, .9); pop_(T0(236), T0(238) - .1, 1.05, .9); stomp(T0(241), T0(243), 1.0, .8); tip(T0(243), T0(248)); tense(T0(248), T0(251) - .1, True, .8); sad(T0(252), T0(253) - .3)
tense(T0(253), T0(255) - .1, True, 1.2); sad(T0(254), T0(256)); tense(T0(256), T0(261) - .1, True, 1); tense(T0(263), T0(265) - .1, False); drive(T0(267), T0(268) - .05, 1.1, 1)
# the birthday
fan(T0(268)); pop_(T0(268) + .6, T0(272) - .05, 1.1, 1.1); tense(T0(272), T0(274), True, 1); tense(T0(274), T0(279) - .1, True, .8); tense(T0(281), T0(282), True, 1.2); drive(T0(282), T0(287) - .1, 1.4)
tense(T0(288), T0(293), True, 1.2); sec_pad(T0(289), T0(295), music, [38, 45, 50, 51], 600, .3); box(T0(293), T0(294), .1, 1)
for i_ in (295, 297, 299, 301): add(music, bell(1.6) * .32, T0(i_)); add(music, kick_d() * .7, T0(i_))
tense(T0(295), T0(302) + 3.2, True, 1.8); drive(T0(306), T0(308) - .1, 1.5); pop_(T0(311), T0(312) - .1, 1, .8, drums=False)
warm(T0(312), T0(317), .3); sad(T0(313), T0(316)); warm(T0(317), T0(323) - .3, .36); box(T0(317), T0(323) - .3, .12, 1); pop_(T0(319), T0(320) - .1, .9, 1, drums=False); fan(T0(317), .22)
# Mama, and real life
warm(T0(323), T0(329) - .5, .26); sad(T0(323), T0(328)); warm(T0(330) + 1.6, T0(333) + 1, .36); box(T0(330) + 1.6, T0(333) + 1, .14, 1); pop_(T0(333) + 1.2, T0(334) - .1, 1, .8)
stomp(T0(334), T0(336), .9, .7); pop_(T0(336), T0(339) - .1, .95, .85); tip(T0(339), T0(341)); warm(T0(341), T0(345), .32); box(T0(342), T0(345), .13, 1); pop_(T0(345), T0(347) - .1, .9, .8, drums=False)
warm(T0(347), T0(354) - .2, .34); sad(T0(348), T0(350)); box(T0(350), T0(353) + .9, .13, 1.5)
fan(T0(354)); pop_(T0(354) + .5, T0(358) - .15, 1, 1); tense(T0(358), T0(359), False); pop_(T0(359), T0(362) - .1, 1, .9); stomp(T0(362), T0(363) - .1, .95, .8); tip(T0(363), T0(364) - .4); drive(T0(364) + .75, DUR - .3, 1.5, 1.1)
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
at('TITLE', .33, big(), .9); at('you slap yourself', .35, bonk(), .8); at('Bleh', .1, slurp(.3), .4); at('everybody claps', .1, cheer(1.2), .5)
at('lost at sea', .1, thunder(1.8), .8); at('lost at sea', 0, rain(2.0), .4); at('and lands', .1, clang(.7, 700), .5); at('crown lands', .3, clang(.7, 800), .35); at('he waves', .2, sting(.8), .25)
at('and a goose', .5, honk(.4), .8); at('Gregory', .1, honk(.35), .3); at('the hand grabs', .1, honk(.4), .6); at('hate strangers', .2, honk(.4), .9); at('hate strangers', .7, honk(.35), .8)
at('a shadow falls', .1, creak(.9), .5); at('outside a door', .2, snore(1.1), .5); at('forty sleeping soldiers', .1, snore(1.6), .7); at('guards are asleep', .1, snore(1.6), .5)
at('WAAAAAH', 0, baby_cry(1.7), .6); at('windows light up', 0, baby_cry(1.0), .3); at('windows light up', .2, alarm(.8), .2); at('forty soldiers fall', .5, crash(.8), .8)
for i_ in range(5): at('forty soldiers fall', .45 + i_ * .16, clang(.4, 400 + 70 * i_), .4)
at('Uncle Vernon', .1, crickets(.9), .35); at('he was hungry', 1.0, crickets(1.1), .4); at('attack', .15, honk(.4), 1.0); at('attack', .5, honk(.4), 1.0); at('attack', .85, honk(.4), .9)
at('two hundred battles', .1, cheer(1.0), .35); at('scared of moths', .3, buzzfly(1.0), .2); at('the tooth fairy', .1, sparkle(.8), .4); at('writing it all down', .3, scribble(.9), .5)
at('you throw up on it', .15, splat(.5), 1.0); at('that too', .1, splat(.5), 1.0); at('the king has spoken', .4, cheer(1.1), .5); at('everybody naps', .1, snore(1.5), .6); at('you ate a sock', .2, slurp(.5), .7)
at('the ground shakes', .1, rumble(1.8), 1.0); at('ten thousand soldiers', .1, cheer(1.4), .5); at('King Olaf the Loud', .02, roar(1.3), .5); at("that's him gone", .1, whistle(.7), .5)
at('crying into a goose', .3, honk(.35), .4); at('ten thousand go home', .1, cheer(1.6), .45); at('a new diaper', .3, splat(.4), .6)
at('he sailed out', .1, wind(1.8), .4); at('the sea kept him', .05, wind(1.4), .5); at('mostly dribble', .2, bubbles(1.4), .4); at('the storm broke his ship', .1, thunder(1.6), .8); at('the storm broke his ship', .5, crash(.7), .7)
at('he unlocks it', .15, creak(.6), .4); at('a shoe in your mouth', .2, slurp(.4), .8)
at('the whole kingdom', .1, cheer(1.3), .6); at('Olaf brought soldiers', .1, cheer(1.4), .4); at('and a drum', 0, drumroll(.9), .5); at('somebody coughs', .25, sneeze(), .3); at('ten thousand hold their breath', .2, crickets(1.7), .25)
loop(T0(282), T0(287) - .1, alarm, .06, .1); at('kick the machine', .42, crash(.7), .6); at('grabs his mustache', .5, creak(.5), .4)
at('GUARDS', 0, big(1.0), .9); at('a moth could land', .1, crickets(1.4), .3); at('the general does', .4, dog_whine(.6), .4); at('forty soldiers jump', .1, cheer(1.0), .4); at('forty soldiers jump', .7, crash(.8), .9)
for i_ in range(4): at('forty soldiers jump', .75 + i_ * .2, clang(.4, 380 + 80 * i_), .5)
at('BOX', 0, big(.8), .7); at('a ship comes home', .3, birds(1.6), .3); at('in an old, old dress', .1, splash(.8), .6); at("it's terrible", .3, honk(.4), .7)
at('silly' if 'silly' in SH else 'every silly voice', .1, boing(.4), .5); at("couldn't sit up", .5, whistle(.4), .4); at('turns out the light', 1.0, big_click(), .5)
at('Guards', 0, big(.8), .8); at('goose attack, the end', .05, honk(.4), 1.0); at('goose attack, the end', .45, honk(.4), 1.0); at('goose attack, the end', .9, honk(.4), .9)
# air
for a, b, g_, v_ in ((T0(93), T0(110), night_amb, .06), (T0(178), T0(204), birds, .04), (T0(207), T0(226), night_amb, .06), (T0(172), T0(176), birds, .05), (T0(254), T0(256), wind, .07), (T0(268), T0(274), birds, .05), (T0(276), T0(281), wind, .05), (T0(317), T0(323), wind, .07), (T0(323), T0(334), night_amb, .06)): loop(a, b, g_, v_)
# ---------------------------------------------------------------- mix: the voice leads, everything else steps back under it
v, sr = sf.read(HERE + '/vo.wav'); v = v if v.ndim == 1 else v.mean(1); v = resample_poly(v, SR, sr) if sr != SR else v; v = np.pad(v, (0, max(0, N - len(v))))[:N]
ve = lp(np.abs(v), 6); ve /= ve.max(); duck = 1 - .5 * np.clip(ve * 6, 0, 1); act = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2))
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
m = music * duck; m *= .26 * act / rms(m); e = fxb * duck ** .6; e *= .5 * act / rms(e); q = amb * duck ** .3
mix = v + m + e + q * act * 2; print('effects', n, 'peak before limit', round(np.abs(mix).max(), 2), 'music/voice dB', round(20 * np.log10(rms(m) / act), 1), 'fx/voice dB', round(20 * np.log10(rms(e) / act), 1))
mix = np.tanh(mix / act * .16 * 1.0) ; f = int(.7 * SR); end = int(DUR * SR); mix = mix[:end]; mix[-f:] *= np.linspace(1, 0, f)
w = np.roll(m[:end] / act * .16, int(.009 * SR)) * .35   # a little width on the music only
st = np.stack([mix + w * .5, mix - w * .5], 1); sf.write(OUT + 'mix.wav', st / max(1, np.abs(st).max() / .98), SR)
def join(video, out, extra=()): subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', video, '-i', OUT + 'mix.wav', *extra, '-map', '0:v', '-map', '1:a', '-af', 'loudnorm=I=-14.5:TP=-2:LRA=9,aresample=192000,alimiter=limit=0.79:level=disabled:attack=2:release=60,aresample=48000', '-ar', '48000', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '224k', '-shortest', '-movflags', '+faststart', out], check=True)
if TO:
    ps = [p for p in sorted(glob.glob(OUT + 'pieces/*.mp4')) if not p.endswith('.tmp.mp4')][:int(TO // 8 + (TO % 8 > 0))]; open(OUT + 'pv.txt', 'w').writelines(f"file '{p}'\n" for p in ps)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + 'pv.txt', '-c', 'copy', OUT + 'pv.mp4'], check=True); join(OUT + 'pv.mp4', OUT + 'preview.mp4', ('-t', str(TO)))
elif os.path.exists(OUT + 'picture.mp4'): join(OUT + 'picture.mp4', OUT + 'final.mp4')
