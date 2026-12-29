// node brand/banner.js [--guide out.png] -> banner.png (YouTube, 2560x1440). Phone-safe centre: x 507-2053, y 508-932. Desktop: full width of that strip. TV: everything.
import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import { createRequire } from 'node:module';
import { INK, PAPER, rays, shape, box, ink, letters, sign, clipTo, Q, DOT, emu, put, place, plasma, home, kcam, brick } from '../films/phone1975/base.js';
const { createCanvas } = createRequire(new URL('../engine/render.js', import.meta.url))('@napi-rs/canvas');
const W = 2560, H = 1440, G = 1235, cv = createCanvas(W, H), c = cv.getContext('2d');
rays(c, 1280, 720, '#f47b20', '#ff9d3f', { n: 22, spin: .07, R: 1700 });
shape(c, [[-40, G - 45, 1], [W + 40, G - 45, 1], [W + 40, H + 40, 1], [-40, H + 40, 1]], '#8a3f22', { w: 12 });
// bunting along the top (TV only)
{ const y = x => 70 + 90 * Math.sin((x % 640) / 640 * Math.PI); const P = []; for (let x = -20; x <= W + 20; x += 40) P.push([x, y((x + 640) % 640)]); ink(c, P, { w: 8, taper: false }); for (let i = 0; i < 26; i++) { const x = 20 + i * 100, t = y(x); shape(c, [[x - 32, t, 1], [x + 32, t, 1], [x, t + 74, 1]], ['#b3261e', PAPER, '#ffc72e'][i % 3], { w: 7 }); } }
// the cast at the sides
place(c, 105, G + 40, 1.08, q => emu(q, { f: 0, look: [.8, 0], lid: .1 }));
put(c, DOT, 405, G + 20, .92, [[0, { pose: 'akimbo', look: [.9, 0], lid: .45, mouth: 'flat' }]], 40, { blink: 0 });
// the 1975 "phone", stacked on crates
for (const [x, y, w, h] of [[2090, 925, 440, 340]]) { const p = shape(c, box(x, y, w, h), '#a9682f', { w: 11 }); clipTo(c, p, () => { for (let k = 1; k < 4; k++) ink(c, [[x, y + k * h / 4], [x + w, y + k * h / 4]], { w: 7, taper: false }); }); sign(c, 'FRAGILE-ISH', x + w / 2, y + h / 2, { size: 46, bg: '#e8c068' }); }
place(c, 2235, 925, .74, q => plasma(q, { pic: home(3) })); place(c, 2235, 668, .72, q => kcam(q)); place(c, 2455, 925, .98, q => brick(q));
// headline card
c.save(); c.translate(1440, 712); c.rotate(-.012); shape(c, box(-585, -176, 1170, 352), PAPER, { w: 14 }); ink(c, box(-563, -154, 1126, 308), { w: 5, color: '#b3261e', closed: true });
letters(c, 'COULD YOU...?', 0, -34, 142, '#b3261e', { weight: .19, fit: 1040 }); letters(c, 'BIG QUESTIONS. BAD IDEAS.', 0, 98, 60, INK, { weight: .15, fit: 1040 }); c.restore();
put(c, Q, 700, G + 25, .9, [[0, { pose: 'present', mouth: 'laugh', look: [.4, -.1], brow: .5, lid: -.1 }]], 40, { blink: 0 });
fs.writeFileSync(fileURLToPath(new URL('banner.png', import.meta.url)), cv.toBuffer('image/png'));
const g = process.argv.indexOf('--guide'); if (g > 0) { const o = createCanvas(1600, 1440), d = o.getContext('2d'); d.fillStyle = '#fff'; d.fillRect(0, 0, 1600, 1440); d.drawImage(cv, 0, 0, 1600, 900); d.drawImage(cv, 0, 508, 2560, 424, 0, 920, 1600, 265); d.drawImage(cv, 507, 508, 1546, 424, 0, 1205, 850, 233); fs.writeFileSync(process.argv[g + 1], o.toBuffer('image/png')); }
