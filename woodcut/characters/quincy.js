// QUINCY: the channel's host, used in every video. Flat colour, no ink outline, thin cream paper edge.
// Trademarks, never drop them: the question-mark curl, the long yellow scarf, teal skin, raspberry coat.
import { PAPER, ink, shape, smooth, oval, clipTo } from '../engine/lib/ink.js';

/** Thick tapered ribbon along a centre line. w = width at each point. */
function ribbon(c, pts, w, fill) {
  const m = smooth(pts, false, 8), A = [], B = [];
  m.forEach((q, i) => { const u = m[Math.max(0, i - 1)], v = m[Math.min(m.length - 1, i + 1)], dx = v[0] - u[0], dy = v[1] - u[1], L = Math.hypot(dx, dy) || 1, t = i / (m.length - 1) * (w.length - 1), j = Math.min(w.length - 2, t | 0), k = (w[j] + (w[j + 1] - w[j]) * (t - j)) / 2; A.push([q[0] - dy / L * k, q[1] + dx / L * k]); B.push([q[0] + dy / L * k, q[1] - dx / L * k]); });
  const p = [...A, ...B.reverse()]; c.fillStyle = fill; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); return { p, m, A };
}

function drawHair(c, s, p) {
  const d = p.drag || 0;
  shape(c, oval(-66, 10, 14, 20), s.skin, { w: 0 }); ink(c, smooth([[-72, 4], [-64, 10], [-70, 20]], false), { w: 4, color: s.skinDark });
  // the question mark: fat stem grows out of the crown, hooks over, ends in a round tip; it trails the head
  c.save(); c.translate(4, -100); c.rotate(d * 1.2 + .05); c.transform(1, 0, -d * .3, 1, 0, 0);
  ribbon(c, [[-2, 20], [0, -14], [26, -40], [42, -70], [22, -104], [-18, -106], [-40, -78]], [92, 46, 38, 42, 42, 38, 30], s.hair); c.fillStyle = s.hair; c.beginPath(); c.arc(-41, -73, 19, 0, 7); c.fill();
  ink(c, smooth([[8, -26], [36, -52], [42, -80], [20, -103], [-10, -106]], false), { w: 6, color: s.hairLine }); ink(c, smooth([[-6, -6], [2, -24], [16, -38]], false), { w: 4, color: s.hairLine, seed: 4 });
  c.restore();
  // swept fringe with cut-paper points, sideburn on the near side
  shape(c, [[-62, 4, 1], [-78, -24], [-76, -72], [-40, -112], [14, -120], [58, -98], [76, -60], [67, -18, 1], [57, -48, 1], [32, -60, 1], [24, -80, 1], [-6, -62, 1], [-14, -78, 1], [-42, -50, 1], [-50, -8, 1]], s.hair, { w: 0 });
  ink(c, smooth([[-62, -58], [-44, -88], [-16, -102]], false), { w: 5, color: s.hairLine }); ink(c, smooth([[24, -100], [48, -86], [62, -66]], false), { w: 5, color: s.hairLine, seed: 2 });
}
// long coat: two tails that follow the feet
function drawTails(c, s, p) {
  const l = p.fL[0] * .22, r = p.fR[0] * .22, d = (p.drag || 0) * 40;
  shape(c, [[4, -236, 1], [80, -232, 1], [92 + r + d, -120, 1], [22 + r + d, -112, 1]], s.coatDark, { w: 0 });
  const t = shape(c, [[-76, -232, 1], [20, -236, 1], [4 + l + d, -112, 1], [-94 + l + d, -122, 1]], s.coat, { w: 0 });
  ink(c, [t[0], t.at(-1)], { w: 5, color: PAPER, taper: false });
}
function drawCoat(c, s, p, t) {
  shape(c, [[-12, -470, 1], [40, -470, 1], [40, -330], [30, -200, 1], [2, -200, 1], [-10, -330]], s.shirt, { w: 0 });
  c.save(); c.globalAlpha *= .55; c.fillStyle = s.coatDark; c.fillRect(54, -470, 44, 280); c.restore();
  ink(c, [[-46, -462], [-78, -424], [-70, -320], [-77, -218]], { w: 9, color: PAPER, taper: false });
  c.fillStyle = s.coatDark; c.fillRect(34, -222, 60, 7); c.fillRect(-90, -222, 92, 7); // waist seam
  for (let i = 0; i < 8; i++) { c.fillStyle = PAPER; c.fillRect(-66 + (i * 37) % 130, -400 + (i * 71) % 190, 3, 3); }
}
// scarf: one wrap plus a long striped tail that swings a beat behind the body
function drawNeck(c, s, p) {
  const d = (p.drag || 0) * 95;
  const tail = [[-34, -446], [-52 + d * .15, -392], [-46 + d * .5, -330], [-60 + d, -262]], r = ribbon(c, tail, [40, 42, 46, 52], s.scarf);
  clipTo(c, r.p, () => { const m = r.m; for (const i of [15, 20]) { const a = m[i], b = m[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; ink(c, [[a[0] - dy / L * 40, a[1] + dx / L * 40], [a[0] + dy / L * 40, a[1] - dx / L * 40]], { w: 11, color: s.scarfDark, taper: false }); } });
  const e = r.m.at(-1); for (let i = -2; i < 3; i++) ink(c, [[e[0] + i * 10, e[1] - 3], [e[0] + i * 11 + d * .08, e[1] + 18]], { w: 7, color: s.scarf, taper: false, seed: i + 3 });
  ink(c, r.A, { w: 4, color: PAPER });
  shape(c, [[-60, -462], [-30, -486], [20, -492], [62, -476], [70, -450], [40, -426], [-10, -420], [-54, -432]], s.scarf, { w: 0 });
  shape(c, [[-54, -440], [0, -430], [66, -458], [64, -442], [36, -424], [-10, -418], [-50, -428]], s.scarfDark, { w: 0 });
  ink(c, smooth([[-52, -462], [-6, -454], [58, -474]], false), { w: 4.5, color: s.scarfDark });
}
export const QUINCY = { hero: true, name: 'Quincy', skin: '#14a89c', skinDark: '#0b7770', hair: '#33124a', hairLine: '#8a4fc0', coat: '#d9407a', coatDark: '#a3265a', shirt: PAPER, legs: '#2f2a5e', legsDark: '#211d47', shoe: '#fff8ea', sole: '#d97a1c', scarf: '#ffc72e', scarfDark: '#e89a12', drawHair, drawTails, drawCoat, drawNeck };
