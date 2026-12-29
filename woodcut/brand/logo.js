// node brand/logo.js -> per expression: logo-<face>.png (square, for the profile picture) and logo-<face>-transparent.png (round badge)
import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import { createRequire } from 'node:module';
import { INK, PAPER, rays, Q, put } from '../films/phone1975/base.js';
const { createCanvas } = createRequire(new URL('../engine/render.js', import.meta.url))('@napi-rs/canvas');
const S = 1600, out = (n, cv) => fs.writeFileSync(fileURLToPath(new URL(n, import.meta.url)), cv.toBuffer('image/png'));
const circle = (c, r) => { c.beginPath(); c.arc(S / 2, S / 2, r, 0, 7); };
const FACES = { grin: [{}, { mouth: 'grin', look: [.35, -.1], tilt: .04 }], laugh: [{}, { mouth: 'laugh', look: [.3, -.15], brow: .55, lid: -.1, tilt: -.05 }], curious: [{ cock: .5 }, { mouth: 'smirk', look: [.45, -.55], brow: 0, lid: -.1, tilt: .07 }], amazed: [{}, { mouth: 'wow', look: [.15, -.55], brow: 1, lid: -.2, tilt: 0 }], cool: [{ cock: .3 }, { mouth: 'smirk', look: [.6, .1], brow: 0, lid: .46, tilt: .08 }] };
const art = (c, [spec, face]) => { rays(c, S / 2, S / 2 + 60, '#f47b20', '#ff9d3f', { n: 14, spin: .11, R: 1500 }); put(c, { ...Q, ...spec }, 778, 2975, 3.55, [[0, { pose: 'akimbo', ...face }]], 40, { blink: 0, noShadow: true }); };
const ring = c => { circle(c, 738); c.strokeStyle = INK; c.lineWidth = 12; c.stroke(); circle(c, 756); c.strokeStyle = PAPER; c.lineWidth = 34; c.stroke(); circle(c, 784); c.strokeStyle = INK; c.lineWidth = 32; c.stroke(); };
const badge = (c, face) => { c.save(); circle(c, 770); c.clip(); art(c, FACES[face]); c.restore(); ring(c); };
for (const face of Object.keys(FACES)) for (const [name, bg] of [[`logo-${face}.png`, INK], [`logo-${face}-transparent.png`, null]]) { const cv = createCanvas(S, S), c = cv.getContext('2d'); if (bg) { c.fillStyle = bg; c.fillRect(0, 0, S, S); } badge(c, face); out(name, cv); }
