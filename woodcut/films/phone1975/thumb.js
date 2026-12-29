import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import { createRequire } from 'node:module';
import { W, H, INK, PAPER, letters, sign, shape, box, Q, put, place, wagon, burst, floor, finish } from './base.js';
const { createCanvas } = createRequire(new URL('../../engine/render.js', import.meta.url))('@napi-rs/canvas');
const cv = createCanvas(W, H), c = cv.getContext('2d'); burst(c, 0, '#e59f38', '#f6c868'); floor(c, 930, '#a8542f');
place(c, 1290, 1010, 1.12, q => wagon(q, { kit: 1, f: 0, lights: 1 }));
put(c, Q, 330, 1190, 1.42, [[0, { pose: 'shock', look: [.9, .1] }]], 40, { blink: 0 });
c.save(); c.translate(1230, 235); c.rotate(-.03); shape(c, box(-590, -165, 1180, 330), '#b3261e', { w: 14 }); letters(c, "IT'S A PHONE", 0, 6, 128, PAPER, { weight: .19 }); c.restore();
sign(c, '1975', 1540, 880, { size: 120, bg: '#f2e6c4' });
finish(c, (w, h) => createCanvas(w, h), 0); const o = createCanvas(1280, 720); o.getContext('2d').drawImage(cv, 0, 0, 1280, 720); fs.writeFileSync(fileURLToPath(new URL('thumbnail.png', import.meta.url)), o.toBuffer('image/png'));
