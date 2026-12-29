// Long-film helpers: shots timed from timing.json, a 2-D view camera, quick casting.
import fs from 'node:fs'; import { createCanvas } from '@napi-rs/canvas';
import { W, H, FPS, PAPER, INK, lerp, ease, prog, track, spring, clamp } from './ink.js'; import { person, pose, walk } from './puppets.js';
/** defs: { shotName: { draw(c, f, n, w), sfx: w => [[frame, name, gain]] } }. w('word', nth=1) = frame that word is spoken; w.s[i] = start of sentence i. */
export function timed(dir, defs) {
  const T = JSON.parse(fs.readFileSync(dir + '/timing.json')); return T.shots.map(s => {
    const w = (q, k = 1) => { let h = s.words.filter(x => x[0] === q); if (!h.length) h = s.words.filter(x => x[0].startsWith(q)); if (!h[k - 1]) throw Error(`shot ${s.name}: no word "${q}" #${k}`); return h[k - 1][1]; }; w.s = s.sents; w.n = s.n;
    const d = defs[s.name]; if (!d) return { name: s.name, dur: s.n / FPS, draw: c => { c.fillStyle = '#f0f'; c.fillRect(0, 0, W, H); } };
    return { name: s.name, chapter: s.chapter, dur: s.n / FPS, bed: d.bed, sfx: d.sfx ? d.sfx(w, s.n) : [], draw: (c, f, n) => d.draw(c, f, n, w) }; }); }
/** 2-D camera. keys: [[0, scale, x, y], [frame, scale, x, y, dur=16], ...]; (x,y) lands in the middle of the frame. Always drifts in a little. */
export function view(c, f, keys, fn, rate = .012) {
  const K = keys.map(k => [k[0], k[1], k[2] ?? W / 2, k[3] ?? H / 2, k[4] ?? 16]), g = i => track(K.map(k => [k[0], k[i], k[4]]), f), s = g(1) * (1 + rate * f / FPS), hx = W / 2 / s, hy = H / 2 / s, x = s > 1 ? clamp(g(2), hx, W - hx) : g(2), y = s > 1 ? clamp(g(3), hy, H - hy) : g(3);
  c.save(); c.translate(W / 2, H / 2); c.scale(s, s); c.translate(-x, -y); fn(); c.restore(); }
/** Put somebody on screen: feet at (x,y), scale s. keys as for pose(). o: seed, flip, walk:[metres, amt, arms], up (drawn after), alpha */
export function put(c, spec, x, y, s, keys, f, o = {}) { c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); if (o.rot) c.rotate(o.rot); let p = pose(keys, f, { seed: o.seed ?? (spec.hero ? 1 : spec.seed || 2), blink: o.blink ?? 1 }); if (o.walk) p = walk(p, o.walk[0], { amt: o.walk[1] ?? 1, arms: o.walk[2] ?? 1 }); if (o.noShadow) p.noShadow = true; person(c, spec, p); o.up?.(c); c.restore(); }
/** pop something in at frame t about its own origin */
export const pop = (c, f, t, x, y, fn, s = 1, d = 8) => { const k = spring(f - t, d); if (k <= .01) return; c.save(); c.translate(x, y); c.scale(k * s, k * s); fn(k); c.restore(); };
export const place = (c, x, y, s, fn, r = 0) => { c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(s, s); fn(c); c.restore(); };
/** Shake for impacts at the given frames: call before drawing. */
export const shake = (c, f, hits, a = 14) => { let y = 0; for (const h of hits) { const x = f - h; if (x >= 0 && x < 24) y += a * Math.exp(-x / 4) * Math.cos(x * 1.8); } c.translate(y * .4, y); };
/** Mosaic: draw fn (a full 1920x1080 scene) as cols x rows chunky dots inside a box. tone(l 0..1) gives the colour. */
export function mosaic(c, x, y, w, h, cols, rows, src, fn, tone) {
  const m = createCanvas(cols * 4, rows * 4), k = m.getContext('2d'); k.scale(cols * 4 / src[2], rows * 4 / src[3]); k.translate(-src[0], -src[1]); fn(k); const d = k.getImageData(0, 0, cols * 4, rows * 4).data, cw = w / cols, ch = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { let l = 0; for (const [a, b] of [[1, 1], [2, 2], [1, 3], [3, 1]]) { const p = ((j * 4 + b) * cols * 4 + i * 4 + a) * 4; l += (d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11) / 1020; } c.fillStyle = tone(l, i, j); c.fillRect(x + i * cw, y + j * ch, cw + .6, ch + .6); } }
