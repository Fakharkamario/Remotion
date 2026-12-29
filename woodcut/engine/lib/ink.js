// Ink, paper, lettering, easing, camera. Pure canvas-2D; every wobble is seeded, so lines never flicker.
export const W = 1920, H = 1080, FPS = 24;
export const INK = '#1a1b30', PAPER = '#fcecd2';

// ---------- maths ----------
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (f, start, dur) => clamp((f - start) / dur);
export const twos = f => Math.floor(f / 2) * 2;              // optional choppier look; nothing uses it by default, and NEVER feed it to a camera
export const ease = {
  io: t => t * t * t * (t * (6 * t - 15) + 10),              // zero speed AND zero acceleration at both ends: no visible start/stop
  in: t => t * t * t,
  out: t => 1 - (1 - t) ** 3,
  back: t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, // pop past 100% then settle
  antic: t => (t < .3 ? -.12 * Math.sin(t / .3 * Math.PI) : ease.back((t - .3) / .7)),
};
/** Spring step response: 0 before 0, eases out of rest, peaks ~7% past 1 at x = d, settles by ~2.2d. */
export const spring = (x, d = 9, z = .8) => { if (x <= 0) return 0; const w = Math.PI / d, q = z * w; return 1 - Math.exp(-q * x) * (Math.cos(w * x) + q / w * Math.sin(w * x)); };
/** Smooth hump, 0 at a and b, 1 in the middle. */
export const bump = (x, a, b) => (x <= a || x >= b ? 0 : Math.sin((x - a) / (b - a) * Math.PI) ** 2);
/** Any number of eased moves summed, so overlapping moves blend instead of jerking. keys: [[frame, value], [startFrame, value, dur], ...] */
export const track = (keys, f) => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * ease.io(clamp((f - keys[i][0]) / keys[i][2])); return v; };
/** Same for whole cameras: [[0, cam(...)], [start, cam(...), dur], ...] */
export const camTrack = (keys, f) => Object.fromEntries(Object.keys(keys[0][1]).map(k => [k, track(keys.map(q => [q[0], q[1][k], q[2]]), f)]));
export const rng = s => { let a = (s * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i; return lerp(hash(i, s), hash(i + 1, s), f * f * (3 - 2 * f)) * 2 - 1; };
export const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(t))).toString(16).padStart(2, '0')).join(''); };

// ---------- paths: arrays of [x,y,sharp?] ----------
export function smooth(p, closed = true, n = 7) {
  const N = p.length, out = [], g = i => closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)];
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), k = .5;
    const m1 = b[2] ? [0, 0] : [(c[0] - a[0]) * k, (c[1] - a[1]) * k], m2 = c[2] ? [0, 0] : [(d[0] - b[0]) * k, (d[1] - b[1]) * k];
    if (b[2] && c[2]) { out.push([b[0], b[1]]); continue; }
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2]; out.push([0, 1].map(q => h[0] * b[q] + h[1] * m1[q] + h[2] * c[q] + h[3] * m2[q])); }
  }
  if (!closed) out.push([p[N - 1][0], p[N - 1][1]]);
  return out;
}
export const box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
export const oval = (x, y, rx, ry = rx, n = 10) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(i / n * 6.2832), y + ry * Math.sin(i / n * 6.2832)]);
export const rot = (p, a, cx = 0, cy = 0) => p.map(([x, y, s]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a), s]);
export const trace = (c, p, close = true) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); };

/** Brush line whose width swells and thins along its length: the core of the look. */
export function ink(c, pts, { w = 5, color = INK, closed = false, seed = 1, taper = !closed, wob = .9 } = {}) {
  const P = []; let s = 0; const src = closed ? [...pts, pts[0]] : pts;
  for (let i = 0; i < src.length - 1; i++) { const [a, b] = [src[i], src[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 12)); for (let j = 0; j < n; j++) { P.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), s + L * j / n]); } s += L; }
  const e = src[src.length - 1]; P.push([e[0], e[1], s]); if (P.length < 2) return;
  const A = [], B = [];
  P.forEach((q, i) => {
    const u = P[Math.max(0, i - 1)], v = P[Math.min(P.length - 1, i + 1)], dx = v[0] - u[0], dy = v[1] - u[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const t = s ? q[2] / s : 0, tp = taper ? Math.min(1, .15 + 3.2 * Math.min(t, 1 - t)) : 1, k = w / 2 * tp * (1 + .38 * noise(q[2] / 34, seed)), o = wob * noise(q[2] / 26, seed + 9);
    A.push([q[0] + nx * (k + o), q[1] + ny * (k + o)]); B.push([q[0] - nx * (k - o), q[1] - ny * (k - o)]);
  });
  c.fillStyle = color; trace(c, [...A, ...B.reverse()]); c.fill();
}
/** Filled shape + optional ink outline. Pass w:0 for the hero (flat, outline-free). Returns the traced points for clipping. */
export function shape(c, pts, fill, { w = 5, color = INK, seed = 1, n = 7 } = {}) {
  const p = smooth(pts, true, n); if (fill) { c.fillStyle = fill; trace(c, p); c.fill(); } if (w) ink(c, p, { w, color, closed: true, seed }); return p;
}
export const clipTo = (c, p, fn) => { c.save(); trace(c, p); c.clip(); fn(); c.restore(); };
/** Woodcut shading: tapered parallel cuts from (x,y), each `len` long at `ang`, stepping (dx,dy). */
export function hatch(c, x, y, n, dx, dy, len, ang, { w = 6, color = INK, seed = 3, jag = .35 } = {}) {
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const L = len * (1 + jag * noise(i * 1.7, seed)), ax = x + dx * i, ay = y + dy * i, ex = ax + Math.cos(ang) * L, ey = ay + Math.sin(ang) * L, k = w * (.75 + .35 * noise(i * 2.3, seed + 4)) / 2, nx = -Math.sin(ang) * k, ny = Math.cos(ang) * k;
    c.beginPath(); c.moveTo(ax + nx, ay + ny); c.lineTo(ex, ey); c.lineTo(ax - nx, ay - ny); c.fill();
  }
}

// ---------- hand lettering (single-stroke capitals on a 4x6 grid) ----------
const G = { A: '0,6 2,0 4,6|.8,4 3.2,4', B: '0,0 0,6 3,6 4,4.5 3,3 0,3|0,0 2.8,0 3.6,1.5 2.8,3', C: '4,1 2.6,0 1,.4 0,2 0,4 1,5.6 2.6,6 4,5', D: '0,0 0,6 2.2,6 4,4 4,2 2.2,0 0,0', E: '4,0 0,0 0,6 4,6|0,3 3.2,3', F: '4,0 0,0 0,6|0,3 3,3', G: '4,1 2.6,0 1,.4 0,2 0,4 1,5.6 2.8,6 4,5 4,3.3 2.4,3.3', H: '0,0 0,6|4,0 4,6|0,3 4,3', I: '1,0 1,6', J: '3,0 3,4.6 2,6 .8,5.8 0,4.6', K: '0,0 0,6|4,0 0,3.4|1.3,2.6 4,6', L: '0,0 0,6 3.6,6', M: '0,6 .3,0 2.4,4 4.5,0 4.8,6', N: '0,6 0,0 4,6 4,0', O: '2,0 .5,.8 0,3 .5,5.2 2,6 3.5,5.2 4,3 3.5,.8 2,0', P: '0,6 0,0 3,0 4,1.6 3,3.3 0,3.3', Q: '2,0 .5,.8 0,3 .5,5.2 2,6 3.5,5.2 4,3 3.5,.8 2,0|2.6,4.4 4.2,6.4', R: '0,6 0,0 3,0 4,1.6 3,3.2 0,3.2|1.8,3.2 4,6', S: '3.8,.9 2.4,0 .8,.4 .3,1.6 1.2,2.7 3,3.3 3.9,4.5 3.1,5.7 1.6,6 0,5', T: '0,0 4,0|2,0 2,6', U: '0,0 0,4.4 1,5.8 2,6 3,5.8 4,4.4 4,0', V: '0,0 2,6 4,0', W: '0,0 1.2,6 2.6,1.6 4,6 5.2,0', X: '0,0 4,6|4,0 0,6', Y: '0,0 2,3 4,0|2,3 2,6', Z: '0,0 4,0 0,6 4,6',
  0: '2,0 .5,.8 0,3 .5,5.2 2,6 3.5,5.2 4,3 3.5,.8 2,0', 1: '.4,1.2 1.6,0 1.6,6', 2: '.2,1.4 1.2,.1 3,.2 3.8,1.6 3,3.2 0,6 4,6', 3: '.3,.6 2,0 3.6,.8 3.4,2.4 1.8,3 3.6,3.6 3.9,5 2.4,6 .2,5.4', 4: '3,6 3,0 0,4.2 4,4.2', 5: '3.8,0 .6,0 .4,2.7 2.4,2.4 3.9,3.8 3.3,5.5 1.6,6 0,5.2', 6: '3.5,.3 1.4,1 .2,3.2 .4,5.2 2,6 3.6,5.2 3.6,3.6 2.2,2.8 .5,3.8', 7: '0,0 4,0 1.4,6', 8: '2,2.9 .5,1.8 1,.2 3,.2 3.5,1.8 2,2.9 .2,4.2 .8,5.8 3.2,5.8 3.8,4.2 2,2.9', 9: '3.6,2.6 2,3.2 .4,2.4 .5,.8 2,0 3.6,.8 3.7,3 2.6,6',
  '$': '3.8,1.2 2.4,.4 .8,.8 .4,1.9 1.4,2.8 3,3.3 3.8,4.3 3,5.4 1.6,5.6 .1,4.8|2,-.5 2,6.5', '¢': '3.4,2 2,1.4 .5,2.4 .5,4 2,5 3.4,4.4|2,.4 2,6', '%': '0,6 4,0|.8,0 0,.8 .8,1.6 1.6,.8 .8,0|3.2,4.4 2.4,5.2 3.2,6 4,5.2 3.2,4.4', '.': '.4,5.6 .5,6', ',': '.6,5.5 .1,6.9', '!': '.6,0 .6,4|.6,5.7 .6,6', '?': '.2,1.2 1.4,0 3,.4 3.4,1.8 1.8,3.2 1.8,4.2|1.8,5.7 1.8,6', '-': '.4,3.2 2.8,3.2', "'": '.5,0 .3,1.5', '&': '4,6 .8,1.8 1.2,.3 2.4,.4 2.4,1.8 .3,4 .8,5.8 2.4,5.8 4,3.8', ':': '.5,1.8 .5,2.1|.5,5 .5,5.3', '/': '0,6.5 3,-.5', '+': '.2,3.2 3.6,3.2|1.9,1.4 1.9,5', '#': '1,0 .6,6|3,0 2.6,6|0,2 4,2|0,4 4,4' };
const GL = Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v.split('|').map(s => s.split(' ').map(q => q.split(',').map(Number)))]));
const adv = ch => ch === ' ' ? 2.4 : GL[ch] ? Math.max(...GL[ch].flat().map(p => p[0])) + 1.25 : 2.4;
export const textWidth = (s, h) => ([...s.toUpperCase()].reduce((a, ch) => a + adv(ch), 0) - 1.25) * h / 6;
/** Lettering centred on (x,y). size = cap height in px. fit shrinks it to a max width. */
export function letters(c, s, x, y, size, color = INK, { align = 'c', fit = 0, weight = .15, seed = 5 } = {}) {
  s = String(s).toUpperCase(); if (fit) size = Math.min(size, size * fit / textWidth(s, size));
  const u = size / 6; let X = align === 'c' ? x - textWidth(s, size) / 2 : align === 'r' ? x - textWidth(s, size) : x;
  c.strokeStyle = color; c.lineCap = c.lineJoin = 'round';
  [...s].forEach((ch, i) => {
    const g = GL[ch]; if (g) { const r = noise(i * 1.9, seed) * .035, oy = noise(i * 2.7, seed + 2) * size * .025; c.save(); c.translate(X, y - size / 2 + oy); c.rotate(r); c.lineWidth = size * weight * (1 + .1 * noise(i * 3.1, seed)); for (const st of g) { const p = smooth(st.map(q => [q[0] * u, q[1] * u, st.length < 5 ? 1 : 0]), false, 4); trace(c, p, false); c.stroke(); } c.restore(); }
    X += adv(ch) * u;
  });
}

// ---------- texture ----------
/** Print-like horizontal dashes on big flat areas (sky, road, wall). */
export function grainLines(c, x, y, w, h, color, { n = 60, seed = 2, len = 90, lw = 3, alpha = .35 } = {}) {
  const r = rng(seed); c.save(); c.globalAlpha *= alpha; c.fillStyle = color; for (let i = 0; i < n; i++) { const L = len * (.3 + r()); c.fillRect(x + r() * w - L / 2, y + r() * h, L, lw * (.5 + r())); } c.restore();
}
let tile; export function finish(c, make, f = 0) { // paper grain + faint warm vignette, applied to every frame by the renderer
  if (!tile) { tile = make(512, 512); const t = tile.getContext('2d'), d = t.createImageData(512, 512), r = rng(77); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - .5) * 46 + (r() > .996 ? 60 : 0); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } t.putImageData(d, 0, 0); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .3; const o = Math.floor(f / 2) * 137 % 512; for (let x = -o; x < W; x += 512) for (let y = -(o * 3 % 512); y < H; y += 512) c.drawImage(tile, x, y);
  c.globalCompositeOperation = 'multiply'; c.globalAlpha = 1; const g = c.createRadialGradient(W / 2, H / 2, H * .55, W / 2, H / 2, W * .64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(214,190,160,1)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}
export function rays(c, x, y, a, b, { n = 22, spin = 0, alpha = 1, R = 2400 } = {}) { c.save(); c.globalAlpha *= alpha; if (a) { c.fillStyle = a; c.fillRect(x - R, y - R, 2 * R, 2 * R); } c.fillStyle = b; for (let i = 0; i < n; i++) { const t = i / n * 6.2832 + spin, d = 3.1416 / n; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t) * R, y + Math.sin(t) * R); c.lineTo(x + Math.cos(t + d) * R, y + Math.sin(t + d) * R); c.fill(); } c.restore(); }
export function speedLines(c, f, { n = 9, dir = -1, color = PAPER, y0 = 150, y1 = 900 } = {}) { const r = rng(Math.floor(f / 2) + 40); c.save(); c.globalAlpha = .6; c.fillStyle = color; for (let i = 0; i < n; i++) { const L = 120 + r() * 260; c.fillRect(r() * W, lerp(y0, y1, r()), L * -dir, 3 + r() * 2); } c.restore(); }
/** Puffs / splinters thrown out on an impact. k = 0..1 */
export function impact(c, x, y, k, { n = 14, r = 260, color = PAPER, seed = 8, len = 26 } = {}) { if (k <= 0 || k >= 1) return; const q = rng(seed), e = ease.out(k); c.save(); c.globalAlpha = 1 - k * k; for (let i = 0; i < n; i++) { const a = q() * 6.283, d = r * (.45 + .6 * q()) * e, L = len * (1 - k) * (.6 + q()); ink(c, [[x + Math.cos(a) * d, y + Math.sin(a) * d], [x + Math.cos(a) * (d + L), y + Math.sin(a) * (d + L)]], { w: 7, color, seed: i }); } c.restore(); }

// ---------- 3-D multiplane camera ----------
// World: x right, y UP, z into the screen; 1 unit = about 1 metre (an adult is ~1.8). cam = {x,y,z,f,roll}
export const cam = (x = 0, y = 1.6, z = 0, f = 1500, roll = 0) => ({ x, y, z, f, roll });
export const project = (k, x, y, z) => { const s = k.f / Math.max(.05, z - k.z); return [W / 2 + (x - k.x) * s, H / 2 - (y - k.y) * s, s]; };
export const camLerp = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, k === 'z' || k === 'f' ? lerp(a[k], b[k], t) : lerp(a[k], b[k], t)]));
/** Draw fn at world (x,y,z) with 1 local unit = 1/`upm` metres. Skips things behind the camera. */
export function at(c, k, x, y, z, fn, upm = 340) { if (z - k.z < .25) return; const [X, Y, s] = project(k, x, y, z); c.save(); c.translate(X, Y); c.scale(s / upm, s / upm); fn(c); c.restore(); }
export const quad3 = (k, a, b, d, e) => [a, b, d, e].map(p => { const [x, y] = project(k, ...p); return [x, y, 1]; });
export const roll = (c, a, fn) => { c.save(); c.translate(W / 2, H / 2); c.rotate(a); c.translate(-W / 2, -H / 2); fn(); c.restore(); };
/** Slow drift for "still" shots: about +2% per second, eased in. */
export const drift = (c, f, fn, rate = .02, cx = W / 2, cy = H / 2) => zoom(c, 1 + rate * f / FPS * ease.io(prog(f, 0, 18)), cx, cy, fn);
export const zoom = (c, s, cx, cy, fn) => { c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); fn(); c.restore(); };
