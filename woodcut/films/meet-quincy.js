// Channel intro: 21 s. Voice: films/meet-quincy.voice.wav (timing.json gives the frames).
import { W, H, INK, PAPER, lerp, clamp, ease, prog, spring, bump, camTrack, track, cam, at, rays, zoom, impact, letters, shape, ink, hatch, clipTo, oval, box, smooth, mix, noise } from '../engine/lib/ink.js';
import { extra, person, pose, walk, hat } from '../engine/lib/puppets.js';
import { street, desk, props, sign, board, tear, sky, DAY } from '../engine/lib/sets.js';
import { QUINCY } from '../characters/quincy.js';
import { emu } from '../characters/emu.js';

const TOWN = { signs: { l: [, 'WIGS', 'TONIC', 'SOAP'], r: [, 'PIES', 'BANK', 'EELS'] }, hang: [['REAL PIES\nSOME MEAT', -2.1, 3.9, 11], ['ADVICE\n5¢', 2.4, 3.6, 13]] };
const DESERT = { ...DAY, sky: '#7fbdb8', sky2: '#f7dfa4', haze: '#ecc58c' };
const soldier = (i, o = {}) => extra(i, { coat: '#8b8456', legs: '#6b6440', hat: 'fedora', hatC: '#6f6a44', ...o });
const gun = c => { for (const x of [-46, 0, 50]) ink(c, [[0, -205], [x * 1.6, 0]], { w: 12, taper: false }); shape(c, box(-90, -236, 250, 34), '#4d4a52', { w: 6 }); shape(c, box(130, -248, 60, 58), '#4d4a52', { w: 6 }); shape(c, oval(10, -252, 62, 20), '#6b6a72', { w: 6 }); hatch(c, 120, -232, 6, -14, 0, 26, 1.57, { w: 5 }); };
const outback = (c, k, f) => {
  sky(c, DESERT, 540); shape(c, oval(1480, 210, 92, 92, 16), '#fbe9bd', { w: 0 });
  c.fillStyle = '#d58a4d'; c.fillRect(-W, H / 2, 3 * W, H); [[-30, 9, 60], [6, 6, 58], [34, 11, 62]].forEach(([x, w, z], i) => at(c, k, x, 0, z, () => { c.fillStyle = ['#d79c74', '#cf9470', '#d9a27a'][i]; c.beginPath(); c.moveTo(-w * 340, 0); c.lineTo(-w * 280, -1100); c.lineTo(w * 250, -1180); c.lineTo(w * 340, 0); c.fill(); }));
  for (let i = 0; i < 190; i++) { const z = 3 + (i * 7.31 % 1) ** 1 * 3 + (i * .37 % 1) ** 2 * 50, x = ((i * 1.618) % 1 - .5) * 34; at(c, k, x, 0, z, () => { c.fillStyle = i % 3 ? '#b4632f' : '#eab273'; c.globalAlpha = .55; c.fillRect(0, 0, 130 + i % 5 * 40, 10); }); } c.globalAlpha = 1;
};

// 1 -- one pull-out: a stare, then an army, then the size of the problem
const war = { name: 'war', dur: 129 / 24, sfx: [[4, 'thud', .5], [40, 'whoosh', .6], [62, 'pop', .6], [84, 'whoosh', .8], [90, 'roll', 1], [108, 'ding', .7], [92, 'crowd', .5]], draw(c, f) {
  const k = camTrack([[0, cam(1.02, 1.5, 4.25)], [0, cam(1.0, 1.52, 4.45), 34], [34, cam(-.75, 1.42, .2), 34], [80, cam(.7, 3.1, -3.4), 38]], f);
  outback(c, k, f);
  for (let r = 13; r >= 0; r--) { const z = 7.6 + r * 2.3 + r * r * .16; for (let i = -9 - r; i < 10 + r * 2; i++) { const x = i * 1.35 + .5 * noise(i * 1.7, r) + (r % 2) * .6 + 1.2; if (r < 2 && x < .5) continue; if (Math.abs(x - k.x) * k.f / (z - k.z) > 1100) continue; at(c, k, x, 0, z, () => emu(c, { f: f + i * 5 + r * 3, flip: -1, haze: clamp((z - 7) / 46) * .75, seed: i * 3 + r + 50, look: [-.7, .1], lite: z > 14 })); } }
  [[3.1, 6.5, 4], [4.5, 6.3, 5], [2.2, 6.9, 6]].forEach(([x, z, s]) => at(c, k, x, 0, z, () => emu(c, { f, flip: -1, seed: s, look: [-.8, 0] })));
  [[-3.6, 6.6, 2], [-2.7, 6.8, 5], [-4.5, 6.7, 9]].forEach(([x, z, i], j) => at(c, k, x, 0, z, () => person(c, soldier(i), pose([[0, { pose: 'akimbo', look: [.8, 0] }], [88 + j * 4, { pose: 'shock', look: [.8, -.2] }, 11]], f, { seed: i }))));
  at(c, k, -1.35, 0, 6.05, () => gun(c)); at(c, k, -1.95, 0, 6, () => person(c, soldier(3, { stache: true }), pose([[0, { pose: 'grab', look: [.9, 0], R: [150, -300], L: [120, -300], lid: .4 }], [60, { pose: 'grab', look: [.95, 0], R: [150, -300], L: [120, -300], brow: -.7, mouth: 'flat', lid: .3 }], [96, { pose: 'slump', look: [.9, -.4], brow: .9, lid: 0, mouth: 'o' }, 11]], f, { seed: 3 })));
  at(c, k, 1.1, 0, 6, () => emu(c, { f, flip: -1, seed: 1, look: [track([[0, 0], [38, -.95, 6]], f), 0], lid: track([[0, .5], [46, .15, 6]], f), blink: bump(f, 12, 19), chew: f < 40 }));
  board(c, f, { label: 'AUSTRALIA', value: '1932', drop: 3 });
  c.save(); c.translate(1300, 0); board(c, f, { label: 'BIRDS', value: Math.round(lerp(0, 20000, ease.io(prog(f, 88, 20)))).toLocaleString('en-US'), drop: 82, scale: 1 + .15 * spring(f - 106, 8) }); c.restore();
} };

// 2 -- the podium
const won = { name: 'won', dur: 34 / 24, sfx: [[1, 'thud'], [12, 'ding', 1], [14, 'crowd', .7]], draw(c, f) {
  const e = ease.io(prog(f, 0, 34)); zoom(c, 1.03 + .06 * e, 960, 480, () => {
    c.fillStyle = '#e59f38'; c.fillRect(-W, -H, 3 * W, 3 * H); rays(c, 960, 430, null, '#f7d489', { n: 24, spin: f * .008 }); c.fillStyle = '#b4632f'; c.fillRect(-W, 960, 3 * W, H);
    const pod = (x, y, w, t) => { shape(c, box(x - w / 2, y, w, 1000 - y), PAPER, { w: 9 }); hatch(c, x + w / 2 - 6, y + 20, 14, 0, 24, 54, Math.PI, { w: 9 }); letters(c, t, x - 10, y + 84, 96, '#bc3f29'); };
    pod(520, 800, 380, '2'); pod(1400, 836, 380, '3'); pod(960, 712, 440, '1');
    [[520, 800, 3], [1400, 836, 5]].forEach(([x, y, i], j) => { c.save(); c.translate(x, y); c.scale(.92, .92); person(c, soldier(i), pose([[0, { pose: 'akimbo', look: [j ? -.8 : .8, -.4] }], [9 + j * 3, { pose: 'slump', look: [j ? -.5 : .5, .6] }, 10]], f, { seed: i })); c.restore(); });
    c.save(); c.translate(930, 712); c.scale(.84, .84); emu(c, { f, seed: 1, look: [.4, 0], lid: .5, medal: true, up: spring(f - 4, 9) }); c.restore();
    for (let i = 0; i < 34; i++) { const x = (i * 577) % 1920, y = ((i * 311) % 1100 + f * (13 + i % 5 * 3)) % 1200 - 60; c.save(); c.translate(x, y); c.rotate(i + f * .16); c.scale(1, Math.cos(f * .3 + i)); c.fillStyle = ['#bc3f29', PAPER, '#4f7d78'][i % 3]; c.fillRect(-13, -8, 26, 16); c.restore(); }
    const s = spring(f - 10, 9); if (s > 0) { c.save(); c.translate(960, lerp(-160, 118, s)); sign(c, 'EMUS 1   ARMY 0', 0, 0, { size: 62, bg: '#bc3f29', fg: PAPER, wires: 120 }); c.restore(); }
  });
} };

// 3 -- the host
const hello = { name: 'hello', dur: 59 / 24, sfx: [[1, 'whoosh', .7], [6, 'pop'], [12, 'ding', .6], ...[0, 1, 2, 3, 4].map(i => [34 + i * 4, 'pop', .6])], draw(c, f) {
  const k = camTrack([[0, cam(0, 1.35, .2)], [0, cam(0, 1.42, .5), 30], [24, cam(0, 1.62, 1.5), 22]], f); street(c, k, { ...TOWN, f });
  rays(c, 960, 420, null, PAPER, { n: 20, spin: f * .006, alpha: .5 * ease.io(prog(f, 4, 10)) });
  [[2, -2.2, 6.6], [7, 2.2, 6.5]].forEach(([i, x, z], j) => at(c, k, x, 0, z, () => person(c, extra(i), pose([[0, { pose: 'akimbo', look: [x < 0 ? .8 : -.8, 0] }], [8 + j * 3, { pose: j ? 'think' : 'shock', look: [x < 0 ? .9 : -.9, 0] }, 10]], f, { seed: i }))));
  const Q = [[-1.25, 2.25, 34, 1], [1.2, 2.35, 38, 1.2], [-.98, 1.25, 42, .8], [1.3, 1.45, 46, .9], [-.62, 2.72, 50, .7]];
  Q.forEach(([x, y, t, s], i) => at(c, k, x, y, 5.4, () => { const q = spring(f - t, 8); if (q <= 0) return; c.scale(q * s, q * s); c.rotate(.12 * Math.sin(f / 6 + i)); shape(c, oval(0, 0, 105, 105, 14), ['#bc3f29', PAPER, '#e8c068', PAPER, '#bc3f29'][i], { w: 8, seed: i }); letters(c, '?', 0, 0, 110, i % 4 ? INK : PAPER); }));
  at(c, k, 0, 0, 5, () => { c.translate(0, lerp(760, 0, spring(f - 1, 10))); person(c, QUINCY, pose([[0, { pose: 'rest', mouth: 'flat' }], [4, { pose: 'raise', hR: 'open', mouth: 'grin', look: [.1, 0] }, 10], [27, { pose: 'temple', look: [.1, -.1], brow: .8, mouth: 'smile' }, 10]], f)); });
  const s = spring(f - 9, 9); if (s > 0 && f < 40) { c.save(); c.globalAlpha = 1; c.translate(960, lerp(1240, 960, s) + 400 * ease.in(prog(f, 28, 10))); sign(c, 'QUINCY', 0, 0, { size: 120, bg: '#ffc72e' }); c.restore(); }
} };

// 4 -- three questions, three literal pictures
const thinking = { name: 'thinking', dur: 29 / 24, sfx: [[7, 'pop'], [11, 'slide', .5], [14, 'pop', .7]], draw(c, f) {
  zoom(c, 1.02 + .05 * ease.io(prog(f, 0, 29)), 960, 520, () => {
    c.fillStyle = '#7f9a86'; c.fillRect(-W, -H, 3 * W, 3 * H); rays(c, 1130, 420, null, '#93ac97', { n: 22, spin: f * .004 });
    const s = soldier(3, { hat: null, stache: true }), up = spring(f - 7, 9), p = pose([[0, { pose: 'rest', look: [0, 0] }], [6, { pose: 'rest', look: [-.3, -.95], brow: .9 }, 8, .3]], f, { idle: 0, blink: 0 });
    c.save(); c.translate(1150, 2010); c.scale(2.5, 2.5); person(c, s, p); c.translate(0, -546);
    if (up > .05) { shape(c, oval(0, -60, 54, 15), '#33291f', { w: 5 }); ink(c, [[0, -58], [0, -58 - 62 * up]], { w: 9, color: '#6d4020', taper: false }); c.save(); c.translate(0, -58 - 74 * up); c.scale(1, clamp(up, 0, 1.1)); c.rotate(.05 * Math.sin(f / 3)); sign(c, 'VACANT', 0, 0, { size: 30, bg: '#e8c068', w: 4 }); c.restore(); }
    c.translate(160 * up, -40 * up); c.rotate(1.0 * up); hat(c, soldier(3)); c.restore();
    c.save(); c.translate(500, 1530); c.scale(1.72, 1.72); person(c, QUINCY, pose([[0, { pose: 'think', look: [.8, 0] }], [9, { pose: 'point', look: [.95, -.5], lean: .06, brow: .9, mouth: 'o', R: [230, -500] }, 10]], f)); c.restore();
  });
} };
const cost = { name: 'cost', dur: 28 / 24, sfx: [[1, 'slide', .5], [15, 'stamp', 1.3]], draw(c, f) {
  const x = f - 15, sk = x >= 0 ? 12 * Math.exp(-x / 3) * Math.cos(x * 1.9) : 0; c.translate(sk * .5, sk); zoom(c, 1.02 + .04 * ease.io(prog(f, 0, 28)), 960, 540, () => { desk(c);
    c.save(); c.translate(960, lerp(1500, 540, spring(f, 9))); c.rotate(-.04); shape(c, box(-400, -470, 800, 940), PAPER, { w: 9 }); letters(c, 'EMU WAR', 0, -370, 104, '#bc3f29'); ink(c, [[-340, -290], [340, -290]], { w: 7, taper: false });
    [['BULLETS', '9,860'], ['SOLDIERS', 'TIRED'], ['VICTORIES', '0']].forEach(([a, b], i) => { letters(c, a, -340, -200 + i * 120, 58, INK, { align: 'l' }); letters(c, b, 340, -200 + i * 120, 58, INK, { align: 'r' }); }); ink(c, [[-340, 130], [340, 130]], { w: 5, taper: false }); letters(c, 'THANK YOU, EMUS', 0, 400, 40, mix(INK, PAPER, .3));
    if (x >= 0) { c.save(); c.translate(0, 250); c.rotate(-.1); const s = 1 + .5 * Math.exp(-x * 1.2); c.scale(s, s); props.stamp(c, 'NO REFUNDS'); c.restore(); } c.restore();
    impact(c, 960, 790, prog(f, 15, 12), { n: 22, r: 520, len: 60, color: '#bc3f29' }); });
} };
const you = { name: 'you', dur: 32 / 24, sfx: [[2, 'whoosh', .6], [12, 'ding', .7], [17, 'pop', .6], [21, 'pop', .6]], draw(c, f) {
  zoom(c, 1.02 + .07 * ease.io(prog(f, 0, 32)), 1200, 480, () => {
    c.fillStyle = '#bc5a34'; c.fillRect(-W, -H, 3 * W, 3 * H); rays(c, 1240, 470, null, '#cc6c40', { n: 24, spin: -f * .005 });
    [[2, 2110, 21, -1], [1, 1890, 16, -1]].forEach(([s, x, t, d]) => { const u = spring(f - t, 9); if (u <= 0) return; c.save(); c.translate(x, 1470 + (s > 1 ? 130 : 0) + 380 * (1 - u)); c.scale(1.85, 1.85); emu(c, { f, seed: s, flip: d, look: [.1, 0], lid: .3 }); c.restore(); });
    c.save(); c.translate(1240, lerp(-620, 500, spring(f - 1, 10))); c.rotate(.03 + .02 * Math.sin(f / 5)); shape(c, box(-290, -400, 580, 800), PAPER, { w: 10 }); letters(c, 'NEW GENERAL', 0, -320, 66, INK, { fit: 500 }); shape(c, box(-190, -250, 380, 430), '#e8c068', { w: 7 }); shape(c, [[-150, 180, 1], [-130, 70], [-50, 40], [50, 40], [130, 70], [150, 180, 1]], INK, { w: 0 }); shape(c, oval(0, -70, 92, 112), INK, { w: 0 }); letters(c, '?', 0, -70, 120, PAPER); const y = 1 + .2 * bump(f, 11, 20); c.save(); c.translate(0, 290); c.scale(y, y); letters(c, 'YOU', 0, 0, 130, '#bc3f29'); c.restore(); c.restore();
    c.save(); c.translate(430, 1490); c.scale(1.7, 1.7); person(c, QUINCY, pose([[0, { pose: 'rest', look: [.3, 0] }], [3, { pose: 'present', look: [.9, 0], mouth: 'smile' }, 9], [16, { pose: 'present', look: [0, 0], turn: .2, mouth: 'grin', lid: .4, brow: .8, tilt: -.06 }, 9, .5]], f)); c.restore();
  });
} };

// 5 -- into the story, and what the story does about it
const safe = c => { shape(c, box(-150, -330, 300, 330), '#5d6b6e', { w: 10 }); hatch(c, 142, -315, 14, 0, 22, 70, Math.PI, { w: 9 }); shape(c, box(-112, -290, 200, 250), '#7f8d8f', { w: 6 }); shape(c, oval(-12, -140, 44), PAPER, { w: 6 }); for (let i = 0; i < 4; i++) ink(c, [[-12, -140], [-12 + 38 * Math.cos(i * 1.57 + .5), -140 + 38 * Math.sin(i * 1.57 + .5)]], { w: 6 }); letters(c, 'SAFE', -12, -238, 54, PAPER); };
const story = { name: 'story', dur: 193 / 24, sfx: [[2, 'slide', .4], [16, 'whoosh'], [38, 'thud', 1.2], [40, 'crowd', .5], [62, 'pop', .5], [94, 'slide', .8], [117, 'stamp', 1.7], [118, 'thud', 1.4], [138, 'step'], [142, 'step'], [150, 'pop'], [158, 'whoosh', .9], [172, 'pop', .8]], draw(c, f) {
  const page = () => { c.fillStyle = '#6d4020'; c.fillRect(0, 0, W, H); shape(c, box(110, 50, 850, 980), PAPER, { w: 9 }); shape(c, box(960, 50, 850, 980), '#f6e3c3', { w: 9 }); hatch(c, 955, 70, 40, 0, 24, 46, Math.PI, { w: 6 }); letters(c, 'ONCE UPON', 535, 330, 104); letters(c, 'A TIME', 535, 480, 104); for (let i = 0; i < 6; i++) ink(c, [[220, 620 + i * 60], [i === 5 ? 560 : 850, 620 + i * 60]], { w: 8, seed: i }); letters(c, 'JUMP IN', 1385, 330, 120, '#bc3f29'); c.save(); c.translate(1385, 860 + 14 * Math.sin(f / 2.5)); props.arrow(c); c.restore(); };
  const HIT = 117, w = f - HIT, sk = w >= 0 ? 24 * Math.exp(-w / 5) * Math.cos(w * 1.7) : 0;
  const scene = () => { c.save(); c.translate(sk * .4, sk);
    const k = camTrack([[0, cam(0, 1.7, -.6)], [16, cam(0, 1.6, .2), 34], [46, cam(-.05, 1.55, 1.7), 44], [94, cam(.1, 1.6, .3), 22], [128, cam(.35, 1.55, .7), 40]], f); street(c, k, { ...TOWN, f });
    const folk = [[1, -2.5, 6.6], [4, -1.75, 7.1], [9, 2.75, 7.2], [6, 3.3, 6.5]];
    folk.forEach(([i, x, z], j) => { const s = x < 0 ? 1 : -1; at(c, k, x, 0, z, () => person(c, extra(i), pose([[0, { pose: 'akimbo', look: [.5 * s, -.8] }], [38 + j * 2, { pose: 'shock', look: [.9 * s, .1] }, 10], [62 + j * 4, { pose: 'akimbo', look: [.9 * s, 0] }, 11], [92 + j * 3, { pose: j % 2 ? 'raise' : 'think', look: [.6 * s, -.95], brow: .9 }, 10], [HIT + 1 + j, { pose: 'shock', look: [.9 * s, .3] }, 9], [152 + j * 3, { pose: j === 1 ? 'shrug' : 'think', look: [.95, 0] }, 11]], f, { seed: i }))); });
    // Quincy drops in, lands, gets smug, is nearly flattened, is relieved, is removed
    const fall = f < 38 ? lerp(-1700, 0, ease.in(prog(f, 18, 20))) : 0, sq = f >= 38 ? .16 * Math.exp(-(f - 38) / 4) * Math.cos((f - 38) / 2.2) : -.06, drag = 5.6 * ease.in(prog(f, 156, 30)), hop = -.5 * spring(f - HIT + 5, 8), X = hop + drag;
    const emuX = drag > 0 ? X + 1.03 : lerp(5.2, hop + 1.03, ease.io(prog(f, 128, 24)));
    if (f > 92) at(c, k, .85, 0, 5.6, () => { c.save(); c.globalAlpha = .4 * prog(f, 92, HIT - 92); c.fillStyle = '#3a2412'; c.beginPath(); c.ellipse(0, 0, 60 + 130 * prog(f, 92, HIT - 92), 18, 0, 0, 7); c.fill(); c.restore(); if (f > HIT - 14) { c.translate(0, lerp(-2300, 0, ease.in(prog(f, HIT - 14, 14)))); c.rotate(w >= 0 ? .07 : .2 * prog(f, HIT - 14, 14)); safe(c); } });
    at(c, k, X, 0, 5.2, () => { c.translate(0, fall); c.scale(1 + sq * .6, 1 - sq); let p = pose([[0, { pose: 'shock', look: [0, .6] }], [44, { pose: 'present', mouth: 'grin', look: [0, 0], lid: .3 }, 11], [68, { pose: 'smug', look: [.2, 0] }, 10], [96, { pose: 'rest', look: [.5, -.95], brow: .8, mouth: 'flat' }, 9, .5], [HIT - 5, { pose: 'shock', look: [.9, .2], lean: -.12 }, 8], [134, { pose: 'smug', look: [0, 0], mouth: 'smile' }, 10, .6], [150, { pose: 'shock', look: [.95, -.1], lean: .1 }, 9]], f); if (drag > 0) p = { ...walk(p, drag * 1.4, { amt: prog(f, 156, 8), arms: 0 }), lean: p.lean + .2 * prog(f, 156, 12), drag: -.5 * prog(f, 156, 8) }; person(c, QUINCY, p); });
    if (f > 126) at(c, k, emuX, 0, 5.1, () => emu(c, { f, flip: -1, seed: 1, lid: .45, look: [.3, 0], walk: emuX * -1, amt: 1 - bump(f, 146, 162), bite: ease.io(prog(f, 144, 8)), helmet: true }));
    at(c, k, .85, .3, 5.4, () => impact(c, 0, 0, prog(f, HIT, 16), { n: 24, r: 520, len: 90 })); at(c, k, 0, .1, 5.1, () => impact(c, 0, 0, prog(f, 38, 14), { n: 18, r: 420, len: 70 }));
    c.restore(); const s = spring(f - 171, 10); if (s > 0) { c.save(); c.translate(960, lerp(-260, 300, s)); sign(c, 'BACK SOON\nPROBABLY', 0, 0, { size: 116, bg: '#ffc72e', wires: 420 }); c.restore(); } };
  if (f < 30) tear(c, prog(f, 15, 13), page, scene, { x: 1385, y: 600 }); else scene();
} };

export default { shots: [war, won, hello, thinking, cost, you, story], voice: 'meet-quincy.voice.wav', music: { bpm: 112, mute: [[4.9, 5.5], [17.9, 18.7]] } };
