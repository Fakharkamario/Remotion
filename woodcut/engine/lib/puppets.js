// Cut-out puppets. Local units: feet at (0,0), y down, an adult is ~620 tall. Draw through at() or your own transform.
import { INK, PAPER, clamp, lerp, ease, spring, bump, ink, shape, clipTo, hatch, smooth, oval, box, mix, noise } from './ink.js';

export const HERO = { hero: true, skin: '#2f62d8', skinDark: '#2148a8', hair: '#14235c', hairLine: '#4f7df0', coat: '#e2502c', coatDark: '#a93619', shirt: PAPER, legs: '#8fb0f0', legsDark: '#6689d6', shoe: '#fff8ea', sole: '#7d2513' };
const COATS = ['#6b5a4a', '#7d8a72', '#8c8794', '#4d4a52', '#b98a3a', '#7a4336', '#5d6b6e'], LEGS = ['#3b3a48', '#5a5148', '#8c8794', '#433a33'];
const HATS = ['bowler', 'fedora', 'boater', 'cap'];
/** A repeatable townsperson: extra(7) is always the same person. Override any field. */
export const extra = (i, o = {}) => ({ skin: PAPER, coat: COATS[i % 7], legs: LEGS[(i * 3) % 4], hat: HATS[(i * 5 + 1) % 4], hatC: mix(COATS[(i + 3) % 7], INK, .45), face: i % 3, stache: i % 5 < 2, woman: false, seed: i + 1, ...(o.kid ? { stache: false } : {}), ...o });

export const REST = { x: 0, y: 0, lean: 0, tilt: 0, turn: .35, sx: 1, sy: 1, hip: 0, L: [-70, -285], R: [92, -285], bL: 1, bR: -1, hL: 'fist', hR: 'fist', fL: [-26, 0], fR: [30, 0], look: [.3, 0], lid: .12, brow: 0, mouth: 'smile', flip: 1, sit: 0 };
/** Hand positions are relative to the feet. Shoulders sit near y=-430; reach is ~255. */
export const POSES = {
  rest: { hL: 'hip', hR: 'hip' },
  akimbo: { L: [-66, -258], R: [78, -258], bL: 1, bR: -1, hL: 'hip', hR: 'hip' },
  shrug: { L: [-190, -330], R: [205, -330], bL: -1, bR: 1, hL: 'open', hR: 'open', brow: .7, mouth: 'flat', tilt: .08, lid: .3 },
  raise: { L: [-62, -262], R: [205, -585], bR: 1, brow: .3, mouth: 'smile', turn: .5, look: [.6, -.4] },
  present: { L: [-80, -300], R: [235, -385], bR: 1, hR: 'open', brow: .3, turn: .7, look: [.8, .1] },
  point: { L: [-62, -262], R: [240, -440], bR: 1, hR: 'point', turn: .7, look: [.9, 0] },
  temple: { frontR: true, L: [-70, -285], R: [136, -582], bR: 1, hR: 'pointBack', brow: .4, mouth: 'smile', turn: .3 },
  think: { frontR: true, L: [30, -330], R: [52, -478], bL: 1, bR: -1, brow: -.3, mouth: 'flat', look: [.5, -.6] },
  shock: { L: [-130, -500], R: [160, -505], bL: -1, bR: 1, hL: 'open', hR: 'open', brow: 1, lid: -.15, mouth: 'o', sy: 1.03, sx: .98 },
  grab: { L: [150, -345], R: [195, -340], bL: -1, bR: 1, hL: 'open', hR: 'open', lean: .07, turn: .8, look: [.9, .2] },
  push: { L: [118, -300], R: [150, -300], bL: 1, bR: 1, lean: .06, turn: .75 },
  slump: { L: [-52, -235], R: [70, -235], lean: .05, tilt: .16, brow: -.6, lid: .5, mouth: 'frown', look: [.2, .7], sy: .97, sx: 1.02 },
  smug: { L: [-62, -262], R: [92, -285], lid: .5, brow: .35, mouth: 'grin', turn: .5 },
};
const P = p => ({ ...REST, ...(typeof p === 'string' ? POSES[p] : p.pose ? { ...POSES[p.pose], ...p } : p) });
// ---- motion ----
const UP = 132, FORE = 126, SH = { L: [-56, -418], R: [56, -418] };
function ik(S, T, a, b, bend) { let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy) || 1; const m = (a + b) * .998; if (d > m) { T = [S[0] + dx / d * m, S[1] + dy / d * m]; dx = T[0] - S[0]; dy = T[1] - S[1]; d = m; } const A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * bend, g = Math.atan2(dy, dx) + A; return [[S[0] + Math.cos(g) * a, S[1] + Math.sin(g) * a], T]; }
const angles = (S, T, bend) => { const [E, H] = ik(S, T, UP, FORE, bend); return [Math.atan2(E[1] - S[1], E[0] - S[0]), Math.atan2(H[1] - E[1], H[0] - E[0])]; };
const near = (a, ref) => a + Math.round((ref - a) / 6.28319) * 6.28319;
const withArms = p => (p.aL ? p : { ...p, aL: angles(SH.L, p.L, p.bL), aR: angles(SH.R, p.R, p.bR) });
const NUM = ['x', 'y', 'lean', 'tilt', 'turn', 'sx', 'sy', 'hip', 'lid', 'brow'], LAG = { tilt: 1.5, turn: 1, brow: 1, y: 0, x: 0 };
function core(keys, f) {
  let prev = withArms(P(keys[0][1])); const o = { ...prev, look: [...prev.look], aL: [...prev.aL], aR: [...prev.aR], fL: [...prev.fL], fR: [...prev.fR] };
  for (let i = 1; i < keys.length; i++) {
    const [t, pp, d = 9, dip = 1] = keys[i], q = withArms(P(pp)), x = f - t; q.aL = q.aL.map((v, j) => near(v, prev.aL[j])); q.aR = q.aR.map((v, j) => near(v, prev.aR[j])); if (x > 0) {
      for (const k of NUM) o[k] += (q[k] - prev[k]) * spring(x - (LAG[k] || 0), d);
      for (const k of ['aL', 'aR']) { o[k][0] += (q[k][0] - prev[k][0]) * spring(x - 1.5, d); o[k][1] += (q[k][1] - prev[k][1]) * spring(x - 3, d * 1.05); }   // forearm trails upper arm
      for (const k of ['fL', 'fR']) for (const j of [0, 1]) o[k][j] += (q[k][j] - prev[k][j]) * spring(x, d);
      for (const j of [0, 1]) o.look[j] += (q.look[j] - prev.look[j]) * ease.io(clamp(x / 4));                                        // eyes lead
      if (x > d * .38) for (const k of ['mouth', 'hL', 'hR', 'hold', 'frontR', 'flip', 'noLegs']) o[k] = q[k];
      const m = dip * clamp(.3 + (Math.abs(q.aL[0] - prev.aL[0]) + Math.abs(q.aR[0] - prev.aR[0]) + Math.abs(q.aR[1] - prev.aR[1]) * .5) / 2.2);        // big gesture = big wind-up
      o.sy -= .05 * m * bump(x, 0, d * .85); o.sx += .025 * m * bump(x, 0, d * .85); o.hip += 13 * m * bump(x, 0, d * .85); o.tilt += .09 * m * bump(x, 0, d); o.sy += .022 * m * bump(x, d * .6, d * 1.6); o.lid = Math.max(o.lid, dip ? 1.1 * bump(x, -1, d * .75) : 0);
    } prev = q;
  } return o;
}
/** keys: [[frame, pose], [frame, pose, dur=9, dip=1], ...]. Each change winds up (dip + blink), swings through on springs with head, upper arm, forearm and prop each a beat later, overshoots, settles. Runs on ones. Changes may overlap. dip 0 = no wind-up. */
export function pose(keys, f, { blink = 1, idle = 1, seed = 1 } = {}) {
  const o = core(keys, f), b4 = core(keys, f - 2.5), s = seed * 1.7;
  o.drag = clamp((b4.tilt + b4.lean - o.tilt - o.lean) * 1.6 + (b4.sy - o.sy) * 5 + (b4.x - o.x) * .012, -.7, .7); o.propLag = clamp((b4.aR[1] - o.aR[1]) * .35, -.6, .6);
  if (idle) { const t = f / 24; o.sy += .0055 * idle * Math.sin(t * 2.5 + s); o.lean += .009 * idle * Math.sin(t * 1.1 + s * 2); o.tilt += .022 * idle * noise(t * .9, seed + 5); o.aL[1] += .03 * idle * Math.sin(t * 2.5 + s - .8); o.aR[1] -= .03 * idle * Math.sin(t * 2.5 + s - 1); o.drag += .05 * idle * Math.sin(t * 2.1 + s);
    const per = 34 + seed * 11 % 25, n = Math.floor((f + seed * 13) / per), u = ease.io(clamp(((f + seed * 13) % per) / 3)), q = k => [noise(k * 1.37 + .5, seed) * .3, noise(k * 2.11 + .5, seed + 3) * .14], A = q(n - 1), B = q(n); o.look[0] = clamp(o.look[0] + idle * lerp(A[0], B[0], u), -1, 1); o.look[1] += idle * lerp(A[1], B[1], u); }
  if (blink) { const per = 62 + seed * 7 % 29, b = (f + seed * 17) % per; o.lid = Math.max(o.lid, 1.1 * bump(b, -1, 6)); }
  return o;
}
/** Walk overlay driven by DISTANCE (metres), so planted feet never slide and any eased start/stop just works. amt 0..1 fades it in and out; arms 0..1 hands the arms back to the pose separately. */
export function walk(p, dist, { stride = 66, amt = 1, arms = true, upm = 340 } = {}) {
  p = withArms(p); const ph = dist * upm / (4 * stride), th = ph * 6.28319;
  const foot = o => { const q = ((ph + o) % 1 + 1) % 1; if (q < .5) { const u = q * 2; return [lerp(stride, -stride, u), 0, -.38 * (1 - clamp(u / .22)) + .75 * clamp((u - .7) / .3) ** 2]; } const u = (q - .5) * 2, e = ease.io(u) * .55 + u * .45; return [lerp(-stride, stride, e), -52 * Math.sin(u * Math.PI) ** 1.2 * (1 - .25 * u), lerp(.75, -.38, ease.io(clamp(u * 1.15)))]; };
  const A = foot(0), B = foot(.5), m = (a, b) => lerp(a, b, amt), bob = Math.cos(th * 2 - .55), arm = (d, base) => { const u = 1.5708 - .62 * Math.sin(th + d), v = u - .42 - .3 * Math.sin(th + d - .7); const w = amt * +arms; return [lerp(base[0], near(u, base[0]), w), lerp(base[1], near(v, base[1]), w)]; };
  return { ...p, fL: [m(p.fL[0], A[0]), A[1] * amt], fR: [m(p.fR[0], B[0]), B[1] * amt], rL: A[2] * amt, rR: B[2] * amt, hip: p.hip + (9 + 9 * bob) * amt, lean: p.lean + (.045 + .012 * Math.sin(th * 2)) * amt, tilt: p.tilt + .03 * Math.sin(th * 2 + 1) * amt, drag: (p.drag || 0) + (.12 * Math.sin(th * 2 - .8) - .1) * amt, ...(+arms > 0 ? { aL: arm(1.5708, p.aL), aR: arm(-1.5708, p.aR), hL: amt * +arms > .5 ? 'fist' : p.hL, hR: amt * +arms > .5 ? 'fist' : p.hR } : {}) };
}
/** Steady stroller: metres covered after f frames at `step` frames a footfall. */
export const walkX = (f, step, stride = 66, upm = 340) => f / step * stride * 2 / upm;

function tube(S, E, T, w0, w1, w2) { const l = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], c = smooth([S, l(S, E, .78), l(E, T, .22), T], false, 6), A = [], B = []; c.forEach((q, i) => { const u = c[Math.max(0, i - 1)], v = c[Math.min(c.length - 1, i + 1)], dx = v[0] - u[0], dy = v[1] - u[1], L = Math.hypot(dx, dy) || 1, t = i / (c.length - 1), w = (t < .5 ? lerp(w0, w1, t * 2) : lerp(w1, w2, t * 2 - 1)) / 2; A.push([q[0] - dy / L * w, q[1] + dx / L * w]); B.push([q[0] + dy / L * w, q[1] - dx / L * w]); }); return { poly: [...A, ...B.reverse()], mid: c }; }
const flat = (c, p, fill, o, seed) => { c.fillStyle = fill; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); if (o) ink(c, p, { w: o, closed: true, seed }); };

function hand(c, s, T, ang, kind, o) {
  c.save(); c.translate(T[0], T[1]); c.rotate(ang); const f = s.skin, w = s.hero ? 0 : 4.5, line = s.hero ? s.skinDark : INK; if (Math.cos(ang) < 0) c.scale(1, -1);
  if (kind === 'open') { shape(c, [[-10, -15], [18, -19], [34, -12], [36, 10], [16, 18], [-10, 14]], f, { w, seed: 3 }); [[30, -12, 62, -20], [34, -4, 70, -5], [34, 5, 66, 9], [28, 12, 56, 22], [12, -14, 30, -40]].forEach((q, i) => { c.strokeStyle = s.hero ? f : INK; c.lineCap = 'round'; if (!s.hero) { c.lineWidth = 17; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); } c.strokeStyle = f; c.lineWidth = s.hero ? 14 : 9; c.beginPath(); c.moveTo(q[0] - 6, q[1]); c.lineTo(q[2], q[3]); c.stroke(); }); }
  else if (kind === 'hip' && !s.hero) { shape(c, [[-10, -16], [20, -22], [52, -14], [72, 2], [66, 14], [40, 20], [6, 18], [-10, 14]], f, { w, seed: 5 }); for (let i = 0; i < 3; i++) ink(c, [[70 - i * 7, 6 + i * 4 - 8], [30 - i * 3, -6 + i * 8]], { w: 3.4, seed: i }); ink(c, smooth([[4, -18], [22, -34], [42, -30]], false), { w: 8, seed: 8 }); }
  else { shape(c, [[-10, -17], [16, -23], [38, -16], [42, 4], [32, 20], [6, 21], [-10, 15]], f, { w, seed: 4 }); for (let i = 0; i < 3; i++) ink(c, [[40 - i * 2, -8 + i * 9], [20, -7 + i * 9]], { w: 3.4, color: line, seed: i }); if (kind.startsWith('point')) { const y = -13, X = kind === 'point' ? 78 : 64; shape(c, [[24, y - 8], [X, y - 6], [X + 6, y], [X, y + 6], [24, y + 8]], f, { w, seed: 6 }); } }
  c.restore();
}
const reach = (S, a) => { const E = [S[0] + Math.cos(a[0]) * UP, S[1] + Math.sin(a[0]) * UP]; return [E, [E[0] + Math.cos(a[1]) * FORE, E[1] + Math.sin(a[1]) * FORE]]; };
function arm(c, s, S, ang2, kind, seed) {
  const w = s.hero ? 0 : 5, [E, H] = reach(S, ang2), t = tube(S, E, H, s.hero ? 62 : 58, 54, 40); if (s.drawCoat) { c.fillStyle = s.coat; c.beginPath(); c.arc(S[0], S[1], 30, 0, 7); c.fill(); }
  flat(c, t.poly, s.coat, w, seed);
  if (s.hero) { if (Math.hypot(H[0] - S[0], H[1] - S[1]) > 165) ink(c, t.poly.slice(0, t.mid.length).map(q => [q[0], q[1]]), { w: 4, color: PAPER, seed }); }
  else { const m = t.mid, k = [3, 5, 7, 9, 11, 13, 15]; k.forEach((i, j) => { const q = m[i]; if (!q) return; const v = m[i + 1] || q, a = Math.atan2(v[1] - q[1], v[0] - q[0]); const sd = seed === 22 ? -1 : 1; hatch(c, q[0] - Math.sin(a) * 25 * sd, q[1] + Math.cos(a) * 25 * sd, 1, 0, 0, 25, a - 1.75 * sd, { w: 10, seed: seed + j }); }); }
  const a = Math.atan2(H[1] - E[1], H[0] - E[0]); hand(c, s, H, kind === 'pointBack' ? Math.PI : a, kind, seed);
}
function leg(c, s, hipP, T, col, seed, dir, ra = 0) {
  const K = ik(hipP, [T[0], T[1] - 26], 106, 105, -dir), t = tube(hipP, K[0], K[1], 66, 58, 52), w = s.hero ? 0 : 5; flat(c, t.poly, col, w, seed);
  c.save(); c.translate(K[1][0], K[1][1]); c.rotate(ra); const x = 0, y = 26; if (s.hero) { shape(c, [[x - 28, y - 6, 1], [x - 26, y - 32], [x + 14, y - 34], [x + 46, y - 18], [x + 62, y - 6, 1]], s.shoe, { w: 0 }); c.fillStyle = s.sole; c.fillRect(x - 28, y - 8, 91, 8); }
  else shape(c, [[x - 26, y, 1], [x - 27, y - 30], [x + 12, y - 31], [x + 40, y - 20], [x + 60, y, 1]], INK, { w: 0 });
  c.restore();
}
function mouth(c, x, y, m, k, col) {
  if (m === 'o') return shape(c, oval(x, y + 3, 11, 14), col, { w: 0 });
  if (m === 'wow') { const p = shape(c, oval(x, y + 6, 17, 23), col, { w: 0 }); clipTo(c, p, () => shape(c, oval(x, y + 26, 15, 11), '#e8506a', { w: 0 })); return; }
  if (m === 'laugh') { const p = shape(c, [[x - 32, y - 13, 1], [x, y - 8], [x + 34, y - 17, 1], [x + 25, y + 13], [x + 2, y + 26], [x - 20, y + 15]], col, { w: 4, color: col }); clipTo(c, p, () => { shape(c, [[x - 40, y - 24, 1], [x + 40, y - 28, 1], [x + 36, y - 5, 1], [x, y + 2], [x - 36, y - 2, 1]], '#fff8ea', { w: 0 }); shape(c, oval(x + 4, y + 25, 19, 12), '#e8506a', { w: 0 }); }); return; }
  if (m === 'smirk') { ink(c, smooth([[x - 24, y + 2], [x + 4, y + 8], [x + 32, y - 13]], false), { w: 9, color: col, seed: 4 }); return; }
  if (m === 'grin') { const p = shape(c, [[x - 30, y - 8, 1], [x, y - 2], [x + 32, y - 12, 1], [x + 20, y + 12], [x - 14, y + 14]], '#fff8ea', { w: 4, color: col }); clipTo(c, p, () => { for (let i = -2; i < 3; i++) ink(c, [[x + i * 11, y - 12], [x + i * 11, y + 16]], { w: 2.4, color: col, taper: false }); }); return; }
  const d = { smile: 11, flat: 0, frown: -11 }[m] ?? 4; ink(c, smooth([[x - 25 * k, y - d * .35], [x, y + d * .75], [x + 25 * k, y - d * .6]], false), { w: 7, color: col, seed: 4 });
}
function head(c, s, p) {
  const tx = p.turn * 24, dark = s.hero ? '#0d1638' : INK, lid = clamp(p.lid, -.2, 1), ey = -8;
  if (s.hero) {
    c.fillStyle = s.skinDark; c.fillRect(-24, 62, 50, 64);
    shape(c, oval(-62 + tx * .3, 6, 15, 21), s.skin, { w: 0 }); shape(c, [[-64, -60], [0, -88], [64, -58], [66, 10], [42, 72], [6, 92], [-34, 74], [-62, 14]], s.skin, { w: 0 });
    if (s.drawHair) s.drawHair(c, s, p, tx); else { shape(c, [[-72, 6], [-80, -64], [-44, -118], [16, -124], [66, -96], [74, -52], [50, -66], [18, -56], [-14, -70], [-40, -44], [-50, -6]], s.hair, { w: 0 }); c.save(); c.translate(-30, -112); c.rotate((p.drag || 0) * 1.5); shape(c, oval(-6, -26, 33, 30), s.hair, { w: 0 }); ink(c, smooth([[-18, -34], [-6, -46], [8, -42]], false), { w: 4.5, color: s.hairLine }); for (const [a, l] of [[-.9, 40], [.35, 34]]) shape(c, [[-14, -40, 1], [Math.sin(a + (p.drag || 0)) * l - 6, -34 - Math.cos(a) * l, 1], [6, -44, 1]], s.hair, { w: 0 }); c.restore(); // topknot, trails the head
    [[-52, -92, -8, -112], [6, -106, 48, -88]].forEach((q, i) => ink(c, smooth([[q[0], q[1]], [(q[0] + q[2]) / 2, Math.min(q[1], q[3]) - 4], [q[2], q[3]]], false), { w: 4.5, color: s.hairLine, seed: i })); }
  } else {
    if (!s.woman) shape(c, oval(-57, 4, 13, 19), s.skin, { w: 4.5 });
    const f = shape(c, [[-54, -62], [54, -62], [56, 8], [44, 62], [4, 80], [-40, 64], [-55, 10]], s.skin, { w: 5.5, seed: s.seed });
    clipTo(c, f, () => { hatch(c, 62, -58, 10, -.6, 13, 34, Math.PI, { w: 8, seed: s.seed }); for (let i = 0; i < 3; i++) ink(c, smooth([[-46 + i * 7, 44 + i * 11], [0, 50 + i * 11], [44 - i * 9, 43 + i * 11]], false), { w: 2.6, seed: i + s.seed }); });
  }
  const eye = (x, r) => {
    const e = s.hero ? smooth([[x - r, ey + 9], [x - r, ey - 11], [x + r, ey - 13], [x + r, ey + 9], [x, ey + 14]]) : smooth(oval(x, ey, r)); c.fillStyle = '#fff8ea'; c.beginPath(); e.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.save(); if (s.hero && lid > 0) { const y0 = ey - r - 6 + (2 * r + 10) * lid; c.clip(); c.beginPath(); c.rect(x - 40, y0, 80, 80); } c.fill(); c.restore();
    clipTo(c, e, () => { c.fillStyle = dark; c.beginPath(); c.arc(x + p.look[0] * r * .42, ey + p.look[1] * r * .42 + 1, s.hero ? 8.5 : 6, 0, 7); c.fill(); if (lid > 0) { c.fillStyle = s.hero ? s.skin : s.skin; c.fillRect(x - r - 4, ey - r - 6, 2 * r + 8, (2 * r + 10) * lid); } });
    if (!s.hero) ink(c, e, { w: 3.6, closed: true, seed: x | 0 }); if (lid > 0) { const ly = Math.min(ey - r - 4 + (2 * r + 8) * lid, ey + r * .7); ink(c, [[x - r, ly], [x + r, ly]], { w: 4, color: dark }); }
  };
  const r = s.hero ? 17 : 20, x1 = -20 + tx, x2 = 27 + tx * .85; eye(x1, r); eye(x2, r * .94);
  const by0 = ey - 28 - Math.max(0, p.brow) * 13, bt = p.brow < 0 ? -p.brow * 9 : 0; [[x1, -1], [x2, 1]].forEach(([x, q]) => { const by = by0 + (s.cock ? (q > 0 ? -17 : 7) * s.cock : 0); ink(c, smooth([[x - 20, by + (q < 0 ? -bt + 4 : bt)], [x, by - 5 - (s.cock && q > 0 ? 5 : 0)], [x + 20, by + (q < 0 ? bt : -bt + 4)]], false), { w: s.hero ? 9 : 7, color: dark, seed: 7 }); });
  ink(c, smooth([[10 + tx, 6], [19 + tx * 1.2, 24], [8 + tx, 30]], false), { w: s.hero ? 5 : 5.5, color: s.hero ? s.skinDark : INK });
  if (s.glasses) { for (const [x, q] of [[x1, -1], [x2, 1]]) { ink(c, smooth([[x - 26, ey - 10], [x + 24, ey - 16 * (q > 0 ? 1.3 : .7)], [x + 25, ey + 16], [x - 20, ey + 22]]), { w: 8, color: s.glasses, closed: true, seed: 3 }); } ink(c, [[x1 + 22, ey - 2], [x2 - 24, ey - 2]], { w: 7, color: s.glasses, taper: false }); }
  if (s.stache && !s.woman) shape(c, [[6 + tx, 33], [34 + tx, 44, 1], [8 + tx, 43], [-20 + tx, 47, 1]], INK, { w: 3 }); mouth(c, 6 + tx, s.hero ? 50 : 53, p.mouth, s.hero ? 1 : .55, dark);
  hat(c, s);
}
export function hat(c, s) {
  if (s.hat === 'helmet') { const k = s.hatC || '#b3261e'; shape(c, [[-66, -40, 1], [-60, -100], [0, -134], [60, -100], [68, -40, 1]], k, { w: 6 }); shape(c, [[-104, -30], [-50, -52], [54, -52], [108, -32], [54, -22], [-54, -22]], mix(k, INK, .25), { w: 6 }); shape(c, box(-16, -106, 44, 46), '#e8c068', { w: 5 }); return; }
  if (/^(afro|shag|comb|bald|long)$/.test(s.hat || '')) { const k = s.hairC || '#3a2a22', o = { w: 5.5, seed: s.seed || 1 }; let p;
    if (s.hat === 'afro') { p = shape(c, [[-60, 8, 1], [-92, -14], [-108, -72], [-78, -134], [0, -162], [78, -134], [108, -72], [92, -14], [58, 6, 1], [54, -48], [0, -62], [-52, -46]], k, o); clipTo(c, p, () => { for (let i = 0; i < 16; i++) ink(c, smooth([[-90 + i * 47 % 180, -130 + i * 31 % 96], [-78 + i * 47 % 180, -140 + i * 31 % 96], [-68 + i * 47 % 180, -128 + i * 31 % 96]], false), { w: 4, color: mix(k, PAPER, .35), seed: i }); }); }
    else if (s.hat === 'shag') { p = shape(c, [[-54, 34, 1], [-76, 20], [-80, -56], [-46, -106], [10, -116], [62, -92], [80, -40], [72, 24], [54, 34, 1], [56, -34, 1], [24, -56, 1], [-6, -40, 1], [-46, -48, 1]], k, o); clipTo(c, p, () => { for (let i = 0; i < 7; i++) ink(c, smooth([[-50 + i * 17, -104 + Math.abs(i - 3) * 6], [-58 + i * 20, -70], [-62 + i * 21, -36]], false), { w: 4, color: mix(k, PAPER, .35), seed: i }); }); }
    else if (s.hat === 'long') { p = shape(c, [[-52, 60, 1], [-92, 90], [-90, -40], [-52, -104], [6, -114], [60, -96], [92, -30], [90, 92], [50, 60, 1], [58, -20], [2, -66, 1], [-56, -20]], k, o); clipTo(c, p, () => { for (let i = 0; i < 4; i++) for (const q of [-1, 1]) ink(c, smooth([[q * (30 + i * 8), -90 + i * 12], [q * (62 + i * 8), -20], [q * (60 + i * 9), 80]], false), { w: 4, color: mix(k, PAPER, .35), seed: i }); }); }
    else if (s.hat === 'comb') { p = shape(c, [[-60, 2, 1], [-68, -52], [-40, -92], [20, -102], [64, -72], [62, -8, 1], [54, -50, 1], [-30, -64, 1], [-50, -36, 1]], k, o); for (let i = 0; i < 4; i++) ink(c, smooth([[-34 + i * 5, -70 - i * 7], [10 + i * 6, -84 - i * 4], [52, -62 - i * 3]], false), { w: 3.4, color: mix(k, PAPER, .35), seed: i }); }
    else for (const q of [-1, 1]) shape(c, [[q * 52, 22, 1], [q * 74, 4], [q * 70, -34], [q * 54, -40, 1]], k, o);
    return; }
  if (s.hero && !s.hat) return; const k = s.hatC || '#4d4a52', o = { w: 5.5, seed: s.seed || 1 }; let p;
  if (s.woman) { shape(c, [[-62, 6], [-70, -50], [-34, -104], [30, -104], [66, -54], [58, -40], [-34, -48], [-52, 4]], s.hairC || INK, o); if (s.hat === 'bun' || !s.hat) { p = shape(c, oval(0, -118, 36, 30), s.hairC || INK, o); clipTo(c, p, () => hatch(c, -30, -128, 4, 12, -3, 30, 1.2, { w: 3, color: PAPER })); } else { shape(c, [[-96, -58], [0, -78], [96, -58], [0, -46]], k, o); shape(c, [[-50, -64, 1], [-42, -112], [40, -112], [50, -64, 1]], k, o); } return; }
  if (s.hat === 'cap') { p = shape(c, [[-68, -48], [-70, -90], [-10, -116], [58, -98], [72, -56], [98, -34], [30, -48]], k, o); clipTo(c, p, () => hatch(c, 70, -100, 5, -3, 11, 80, 3.05, { w: 5 })); }
  else if (s.hat === 'boater') { shape(c, [[-92, -54], [0, -64], [92, -54], [0, -42]], '#f3dfb4', o); shape(c, box(-52, -108, 104, 50), '#f3dfb4', o); c.fillStyle = k; c.fillRect(-49, -80, 98, 17); }
  else if (s.hat) { const b = s.hat === 'bowler'; p = shape(c, b ? [[-60, -52, 1], [-60, -104], [0, -136], [60, -104], [60, -52, 1]] : [[-58, -52, 1], [-52, -124], [-6, -114], [50, -126], [58, -52, 1]], k, o); clipTo(c, p, () => hatch(c, 62, -118, 6, 0, 12, 74, Math.PI, { w: 6 })); shape(c, [[-92, -52], [-40, -64], [40, -64], [94, -56], [40, -42], [-40, -42]], k, o); }
}
/** Draw one puppet. s = HERO or extra(i). p = result of pose()/walk() or a pose name. */
export function person(c, s, p = 'rest') {
  p = withArms(p && p.fL ? p : P(p)); if (p.sit) p = { ...p, hip: p.hip + 92 * p.sit, fL: [p.fL[0] - 16 * p.sit, p.fL[1]], fR: [p.fR[0] + 16 * p.sit, p.fR[1]] }; const o = s.hero ? 0 : 5.5, dir = p.flip < 0 ? -1 : 1; c.save(); c.translate(p.x, p.y); c.scale(dir * p.sx, p.sy); if (s.kid) c.scale(.62, .62);
  if (!p.noShadow) { c.save(); c.globalAlpha *= .2; c.fillStyle = '#3a2412'; c.beginPath(); c.ellipse(14, 0, 118, 13, 0, 0, 7); c.fill(); c.restore(); }
  const hy = -236 + p.hip, bob = p.hip; if (!p.noLegs) { if (s.woman && !s.trousers) { const k = shape(c, [[-52, hy - 20, 1], [50, hy - 20, 1], [82 + p.fR[0] * .3, -26, 1], [-78 + p.fL[0] * .3, -26, 1]], s.legs, { w: o, seed: s.seed }); shape(c, [[-30 + p.fL[0], 0, 1], [-28 + p.fL[0], -26], [30 + p.fR[0], -26], [44 + p.fR[0], 0, 1]], INK, { w: 0 }); clipTo(c, k, () => { for (let i = 0; i < 8; i++) ink(c, [[-6 + i * 8, hy], [2 + i * 12, -20]], { w: 5, seed: i }); }); } else { leg(c, s, [24, hy], p.fR, s.hero ? s.legsDark : s.legs, 5, 1, p.rR); leg(c, s, [-22, hy], p.fL, s.legs, 6, 1, p.rL); if (s.flare) for (const [q, k, r] of [[p.fR, 5, p.rR], [p.fL, 6, p.rL]]) { c.save(); c.translate(q[0], q[1] - 26); c.rotate(r || 0); shape(c, [[-29, -74, 1], [27, -74, 1], [50, 14, 1], [-48, 16, 1]], s.legs, { w: o, seed: k }); c.fillStyle = s.legs; c.fillRect(-24, -82, 46, 16); c.restore(); } } }
  c.translate(0, bob); c.translate(0, -230); c.rotate(p.lean); c.translate(0, 230);
  s.drawTails?.(c, s, p);
  if (!p.frontR) arm(c, s, SH.R, p.aR, p.hR, 21);
  const t = shape(c, [[-46, -462], [46, -462], [76, -424], [70, -320], [80, -222], [60, -204], [-56, -204], [-76, -222], [-70, -320], [-78, -424]], s.coat, { w: o, seed: s.seed || 2 });
  clipTo(c, t, () => {
    if (s.drawCoat) s.drawCoat(c, s, p, t);
    else if (s.hero) { shape(c, [[-14, -470, 1], [40, -470, 1], [44, -330], [36, -210, 1], [-6, -210, 1], [-18, -330]], s.shirt, { w: 0 }); ink(c, t.map(q => [q[0], q[1]]), { w: 6, color: PAPER, closed: true }); c.fillStyle = s.coatDark; c.globalAlpha = .5; c.fillRect(56, -470, 40, 270); c.globalAlpha = 1; for (let i = 0; i < 9; i++) { c.fillStyle = PAPER; c.fillRect(-66 + (i * 37) % 130, -440 + (i * 71) % 220, 3, 3); } }
    else if (s.apron) { shape(c, box(-44, -400, 92, 210), PAPER, { w: 4.5 }); hatch(c, 40, -390, 7, -9, 0, 180, 1.57, { w: 4 }); }
    else { shape(c, [[-22, -470, 1], [34, -470, 1], [8, -372, 1]], PAPER, { w: 4 }); shape(c, [[0, -462, 1], [16, -462, 1], [20, -404], [9, -378, 1], [-2, -404]], INK, { w: 0 }); ink(c, smooth([[-24, -466], [-34, -424], [-12, -410], [8, -372]], false), { w: 5 }); ink(c, smooth([[36, -466], [46, -424], [26, -410], [8, -372]], false), { w: 5 }); ink(c, [[8, -372], [8, -206]], { w: 5 }); for (let i = 0; i < 6; i++) ink(c, [[24 + i * 9, -388 - i * 5 + 12 * noise(i, 3)], [22 + i * 9.5, -206]], { w: 6.5, seed: i + (s.seed || 0) }); }
  });
  c.save(); c.translate(4, s.hero ? -574 : -546); c.translate(0, 80); c.rotate(p.tilt); c.translate(0, -80); head(c, s, p); c.restore(); s.drawNeck?.(c, s, p); if (p.frontR) arm(c, s, SH.R, p.aR, p.hR, 21);
  if (p.hold) { const [, H] = reach(SH.R, p.aR); c.save(); c.translate(H[0], H[1]); c.rotate(p.propLag || 0); p.hold(c); c.restore(); if (p.holdFront) { } else hand(c, s, H, -1.2, 'fist'); }
  arm(c, s, SH.L, p.aL, p.hL, 22);
  c.restore();
}
