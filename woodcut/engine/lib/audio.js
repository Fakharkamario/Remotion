// Synthesised sound effects + plucked period-style backing. No samples, so nothing to licence.
export const SR = 44100; const N = () => Math.random() * 2 - 1, buf = s => new Float32Array(Math.ceil(s * SR)), gen = (s, fn) => { const b = buf(s); for (let i = 0; i < b.length; i++) b[i] = fn(i / SR, i); return b; }, S = Math.sin, T = 6.28318;
const lpNoise = (s, cut, env) => { let y = 0; return gen(s, t => { const a = 1 - Math.exp(-T * (typeof cut === 'function' ? cut(t) : cut) / SR); y += a * (N() - y); return y * env(t) * 2.2; }); };
export const SFX = {
  pop: () => gen(.12, t => S(T * (420 + 900 * t / .12) * t) * Math.exp(-t * 34) * .7),
  whoosh: () => lpNoise(.42, t => 300 + 3200 * S(Math.PI * t / .42), t => S(Math.PI * t / .42) ** 2 * 1.3),
  thud: () => { const n = lpNoise(.3, 500, t => Math.exp(-t * 26)); return gen(.3, (t, i) => S(T * (95 - 120 * t) * t) * Math.exp(-t * 14) + n[i] * .8); },
  stamp: () => { const n = lpNoise(.2, 2600, t => Math.exp(-t * 45)); return gen(.25, (t, i) => S(T * 130 * t) * Math.exp(-t * 24) + (n[i] || 0) * 1.3); },
  ding: () => gen(1.1, t => (S(T * 2093 * t) + .5 * S(T * 4186 * t) + .3 * S(T * 5587 * t)) * Math.exp(-t * 5) * .3),
  tick: () => gen(.03, t => N() * Math.exp(-t * 220) * .5),
  roll: () => gen(.75, t => N() * Math.exp(-((t * 22) % 1) * 9) * .3),
  step: () => lpNoise(.08, 900, t => Math.exp(-t * 60) * .6),
  splash: () => lpNoise(.7, t => 4200 - 3600 * t, t => Math.min(1, t * 60) * Math.exp(-t * 6) * 1.2),
  slide: () => gen(.5, t => S(T * (900 * t - 700 * t * t)) * S(Math.PI * t / .5) * .35),
  crowd: () => lpNoise(3, 520, t => Math.min(1, t * 2, (3 - t) * 2) * (.5 + .3 * S(t * 9) * S(t * 3.7)) * .8),
};
function pluck(f, d) { const n = Math.round(SR / f), b = Float32Array.from({ length: n }, N), o = buf(d); let p = 0; for (let i = 0; i < o.length; i++) { const q = (p + 1) % n; o[i] = b[p]; b[p] = (b[p] + b[q]) * .4965; p = q; } return o; }
const midi = m => 440 * 2 ** ((m - 69) / 12);
export function mix(dur, cues, { music = true, bpm = 112, mute = [] } = {}) {
  const o = buf(dur + .1), add = (b, t, g) => { const s = Math.round(t * SR); for (let i = 0; i < b.length && s + i < o.length; i++) if (s + i >= 0) o[s + i] += b[i] * g; };
  if (music) { const q = 60 / bpm, ch = [[36, 60, 64, 67], [33, 57, 60, 64], [38, 57, 62, 65], [31, 59, 62, 65]], c = {}; const get = m => c[m] ||= pluck(midi(m), .9); for (let b = 0, t = 0; t < dur; b++, t = b * q) { if (mute.some(([a, z]) => t >= a && t < z)) continue; const C = ch[(b >> 2) % 4]; if (b % 2) C.slice(1).forEach((m, i) => add(get(m), t + i * .008, .045)); else add(get(C[0] + (b % 4 ? 7 : 0)), t, .16); if (b % 8 === 6) [C[3] + 12, C[2] + 12].forEach((m, i) => add(get(m), t + i * q / 2, .06)); } }
  for (const [t, name, g = 1] of cues) { if (!SFX[name]) throw Error('unknown sfx ' + name + '; have ' + Object.keys(SFX)); add(SFX[name](), t, g * .5); }
  let pk = 0; for (const v of o) pk = Math.max(pk, Math.abs(v)); const g = pk > .9 ? .9 / pk : 1, w = Buffer.alloc(44 + o.length * 2); w.write('RIFF', 0); w.writeUInt32LE(36 + o.length * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(o.length * 2, 40); o.forEach((v, i) => w.writeInt16LE(Math.max(-1, Math.min(1, v * g)) * 32767, 44 + i * 2)); return w;
}
