// The channel's recurring troublemaker. Ink-world creature: outlined, hatched, never impressed. Faces right; feet at (0,0); ~560 tall.
import { INK, PAPER, lerp, clamp, ease, ink, shape, smooth, oval, box, hatch, clipTo, mix, noise } from '../engine/lib/ink.js';
export function emu(c, { f = 0, flip = 1, seed = 1, look = [.3, 0], lid = .25, blink = 0, haze = 0, hazeC = '#ecc58c', lite = false, walk = null, amt = 1, bite = 0, chew = false, medal = false, helmet = false, up = 0 } = {}) {
  const H = x => mix(x, hazeC, haze), I = H(INK), body = H(['#7a5a3c', '#8a6a44', '#6e5238'][seed % 3 < 0 ? 0 : seed % 3]), skin = H('#8fa6ad'), lg = H('#a08a6a'), t = f / 24 + seed * 1.3, w = 6;
  const bob = 6 * Math.sin(t * 2.1), nod = .07 * noise(t * .9, seed), ph = walk === null ? 0 : walk * 5;
  c.save(); c.scale(flip, 1); if (!lite) { c.save(); c.globalAlpha *= .2; c.fillStyle = '#3a2412'; c.beginPath(); c.ellipse(0, 0, 120, 13, 0, 0, 7); c.fill(); c.restore(); }
  for (const s of [1, -1]) { const a = walk === null ? 0 : Math.sin(ph + (s > 0 ? 0 : Math.PI)) * amt, l = walk === null ? 0 : Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * amt, x = s * 24, fx = x + a * 62, fy = -l * 46, kx = (x + fx) / 2 - 22, ky = -112 + fy * .6; ink(c, smooth([[x, -215], [kx, ky], [fx, fy - 8]], false), { w: 24, color: I, taper: false }); ink(c, smooth([[x, -215], [kx, ky], [fx, fy - 8]], false), { w: 13, color: lg, taper: false }); for (const d of [-22, 14, 46]) ink(c, [[fx, fy - 10], [fx + d, fy]], { w: 12, color: I, taper: false }); }
  c.translate(0, bob * .5 - walkBob(ph, walk, amt));
  // neck, then body over its root
  const hx = 118 + bite * 95 + nod * 60, hy = -505 + bite * 78 + bob - up * 14, neck = smooth([[60, -270], [118 + bite * 20, -330], [96 + bite * 40, -420], [hx - 6, hy + 6]], false);
  ink(c, neck, { w: 56, color: I, taper: false }); ink(c, neck, { w: 44, color: skin, taper: false }); if (!lite) for (let i = 4; i < neck.length - 5; i += 2) ink(c, [[neck[i][0] + 22, neck[i][1]], [neck[i][0] + 2, neck[i][1] + 5]], { w: 5, color: I, seed: i });
  const b = shape(c, [[-168, -210, 1], [-140, -262], [-70, -322], [20, -330], [92, -296], [104, -250], [60, -200], [-20, -178], [-90, -186], [-130, -170, 1], [-128, -196, 1]], body, { w, color: I, seed });
  if (!lite) clipTo(c, b, () => { for (let r = 0; r < 4; r++) hatch(c, 90 - r * 12, -300 + r * 34, 9, -28, 4, 44, 2.75, { w: 8, color: I, seed: seed + r }); });
  // head
  c.save(); c.translate(hx, hy); c.rotate(nod + bite * .15);
  const jaw = bite > .2 ? .05 : chew ? .1 + .1 * Math.sin(f / 2.4) : 0;
  c.save(); c.translate(30, 12); c.rotate(jaw * 2); shape(c, [[-8, -4, 1], [62, 2, 1], [20, 18], [-10, 14]], H('#5b4a3c'), { w: 5, color: I }); c.restore();
  shape(c, [[-46, 6], [-36, -34], [4, -46], [40, -26], [92, 8, 1], [40, 14], [-10, 30], [-42, 24]], skin, { w, color: I, seed }); shape(c, [[36, -28], [92, 8, 1], [38, 12, 1]], H('#4d4038'), { w: 4, color: I });
  if (!lite) { for (let i = 0; i < 6; i++) ink(c, [[-34 + i * 11, -36 - (i % 3) * 2], [-46 + i * 10, -66 - 12 * noise(i, seed)]], { w: 6, color: I, seed: i }); }
  shape(c, oval(8, -14, 21), H('#fff3d6'), { w: 5, color: I }); clipTo(c, smooth(oval(8, -14, 20)), () => { c.fillStyle = I; c.beginPath(); c.arc(8 + look[0] * flip * 9, -14 + look[1] * 8, 7.5, 0, 7); c.fill(); const L = clamp(Math.max(lid, blink)); c.fillStyle = skin; c.fillRect(-20, -40, 56, 46 * L + 4); }); const L = clamp(Math.max(lid, blink)); ink(c, [[-14, -36 + 46 * L], [30, -36 + 46 * L]], { w: 6, color: I, taper: false });
  if (helmet) { shape(c, [[-62, -34, 1], [-48, -46], [-34, -78], [4, -92], [38, -72], [48, -44], [66, -30, 1]], '#8b8456', { w: 6 }); hatch(c, 46, -70, 4, 2, 9, 34, Math.PI, { w: 5 }); }
  c.restore();
  if (medal) { ink(c, [[74, -380], [104, -296], [134, -372]], { w: 13, color: '#bc3f29', taper: false }); shape(c, oval(104, -272, 30), '#ffd257', { w: 6 }); letters1(c, 104, -272); }
  c.restore();
}
const walkBob = (ph, w, a) => w === null ? 0 : 7 * Math.abs(Math.sin(ph)) * a;
const letters1 = (c, x, y) => ink(c, [[x - 6, y - 10], [x + 2, y - 15], [x + 2, y + 15]], { w: 7, taper: false });
