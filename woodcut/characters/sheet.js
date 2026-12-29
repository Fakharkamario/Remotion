// Model sheet: node engine/render.js characters/sheet.js --still 0
import { W, H, PAPER, INK, letters, shape, box, rays, ink } from '../engine/lib/ink.js'; import { person, pose, walk } from '../engine/lib/puppets.js'; import { QUINCY as Q } from './quincy.js';
const put = (c, x, y, s, p) => { c.save(); c.translate(x, y); c.scale(s, s); person(c, Q, p); c.restore(); }, P = p => pose([[0, p]], 12, { idle: 0, blink: 0 });
const draw = c => {
  c.fillStyle = '#e8c890'; c.fillRect(0, 0, W, H); rays(c, 400, 560, null, '#f0d6a4', { n: 26, spin: .06 });
  letters(c, 'QUINCY', 400, 92, 96, INK); put(c, 400, 1030, 1.04, P({ pose: 'raise', hR: 'open', mouth: 'grin', look: [0, 0] }));
  ['smug', 'present', 'think', 'slump'].forEach((n, i) => { put(c, 890 + i * 275, 520, .6, P(n)); });
  put(c, 865, 1000, .6, walk(P({ pose: 'rest', turn: .6 }), .33));
  [['HAPPY', { mouth: 'grin', lid: .05, brow: .4 }], ['SHOCKED', { mouth: 'o', lid: -.15, brow: 1 }], ['UNIMPRESSED', { mouth: 'flat', lid: .5, brow: -.2, look: [.8, 0] }], ['DOOMED', { mouth: 'frown', brow: -.8, lid: .25, look: [0, .6] }]].forEach(([t, p], i) => { const x = 1160 + (i % 2) * 350, y = 590 + (i >> 1) * 235; c.save(); c.beginPath(); c.rect(x - 160, y, 320, 215); c.clip(); c.fillStyle = ['#7f9a86', '#bc5a34', '#e59f38', '#6d6582'][i]; c.fillRect(x - 160, y, 320, 215); put(c, x - 8, y + 575, .74, P({ pose: 'rest', turn: .1, ...p })); c.restore(); ink(c, box(x - 160, y, 320, 215), { w: 7, closed: true }); });
  [Q.skin, Q.coat, Q.scarf, Q.hair, Q.legs].forEach((k, i) => shape(c, box(1735, 595 + i * 90, 110, 74), k, { w: 6 }));
};
export default { shots: [{ name: 'sheet', dur: 1, draw }] };
