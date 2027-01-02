// Timeline of "The Man Who Cut His Own Elevator Rope" (Elisha Otis, 1854). Every cut, pose and impact is keyed to the
// narration: at(phrase, word) = the frame that word starts (words.json, made by shorts/otis/voice/align.py).
// Metres, y up. Four sets, all at the origin (rigs.ts): palace (hoist shaft at x = z = 0), street, tower, pent.
import WORDS from "./words.json";
import type { Light } from "./lights";
import type { SetName } from "./rigs";
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
type Word = { p: number; w: string; s: number; e: number };
export const W = WORDS as Word[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z']/g, "");
/** start frame of the n-th occurrence of a word in phrase p */
export const at = (p: number, w: string, n = 0) => { const l = W.filter((x) => x.p === p && norm(x.w) === w); if (!l[n]) throw new Error(`word ${w} not in phrase ${p}`); return Math.round(l[n].s * FPS); };
export const p0 = (p: number) => Math.round(W.find((x) => x.p === p)!.s * FPS);
export const pEnd = (p: number) => Math.round(W.filter((x) => x.p === p).pop()!.e * FPS);
export const TOTAL = pEnd(20) + 46;
export const talking = (p: number, f: number) => W.some((x) => x.p === p && f >= x.s * FPS - 1 && f < x.e * FPS);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const ramp = (f: number, a: number, b: number) => clamp01((f - a) / Math.max(1, b - a));

// ---------------- beats ----------------
const L = 2; // pictures land 2 frames before their word
export const TOP = 6, FALL = 0.33; // platform height at the show (m), drop before the hooks bite
export const B = {
  snap1: at(3, "snap") - 1, fall: at(3, "goes") - 1, smash: at(3, "everything") + 2,
  stopTalk: at(6, "stops") - L, lift: at(7, "goes") - L, look: at(8, "he") - L,
  cutit: p0(9) - 1, chop: at(10, "snaps") - 1, scream: at(10, "crowd") - 3, drop: at(10, "drops") - 1, stop: p0(11) - 1,
  safe: p0(12) - 1, cheer: at(12, "all", 1) - 2, hold: at(13, "holding") - L,
  cut2: at(14, "cut") - 1, flat: at(14, "snaps") - 1, jam: at(14, "jams") - L, teeth: at(14, "teeth") - L,
};

// ---------------- shots ----------------
export type ShotDef = { id: number; k: string; a: number; b: number; set: SetName; light: Light; light2?: Light; mix?: (f: number) => number; sunAz?: number; sunEl?: number };
const P = { set: "palace" as SetName, light: "day" as Light }, ST = { set: "street" as SetName, light: "golden" as Light }, TW = { set: "tower" as SetName, light: "day" as Light }, PE = { set: "pent" as SetName, light: "night" as Light };
const cuts: [string, number, Partial<ShotDef>][] = [
  ["hook", 0, { ...P, sunAz: 140, sunEl: 46 }],
  ["hookrope", at(0, "cut") - L, { ...P, sunAz: 140, sunEl: 46 }],
  ["hookdown", at(0, "holding") - L, { ...P, sunAz: 120, sunEl: 50 }],
  ["street", p0(1) - L, { ...ST, sunAz: 28, sunEl: 20 }],
  ["stall", at(1, "elisha") - L, { ...ST, sunAz: 130, sunEl: 30 }],
  ["tries", p0(2) - L, { ...ST, sunAz: 130, sunEl: 30 }],
  ["nobody", at(2, "nobody") - L, { ...ST, sunAz: 120, sunEl: 30 }],
  ["fray", p0(3) - L, { ...ST, sunAz: 130, sunEl: 32 }],
  ["fall", at(3, "and") - L, { ...ST, sunAz: 130, sunEl: 32 }],
  ["swear", p0(4) - L, { ...ST, sunAz: 130, sunEl: 30 }],
  ["buyers", at(4, "but") - L, { ...ST, sunAz: 130, sunEl: 30 }],
  ["doubt", p0(5) - L, { ...ST, sunAz: 130, sunEl: 30 }],
  ["stops", p0(6) - L, { ...ST, sunAz: 120, sunEl: 30 }],
  ["hall", p0(7) - L, { ...P, sunAz: 60, sunEl: 50 }],
  ["crowd", at(7, "front") - L, { ...P, sunAz: 130, sunEl: 48 }],
  ["climb", at(7, "he") - L, { ...P, sunAz: 140, sunEl: 46 }],
  ["high", p0(8) - L, { ...P, sunAz: 120, sunEl: 50 }],
  ["look", B.look, { ...P, sunAz: 140, sunEl: 46 }],
  ["man", at(8, "man") - L, { ...P, sunAz: 140, sunEl: 46 }],
  ["cutit", B.cutit - 2, { ...P, sunAz: 140, sunEl: 46 }],
  ["chop", p0(10) - L, { ...P, sunAz: 140, sunEl: 46 }],
  ["scream", B.scream, { ...P, sunAz: 130, sunEl: 48 }],
  ["drop", at(10, "and") - L, { ...P, sunAz: 140, sunEl: 46 }],
  ["inches", B.stop, { ...P, sunAz: 140, sunEl: 46 }],
  ["safe", B.safe - 1, { ...P, sunAz: 140, sunEl: 46 }],
  ["cheer", B.cheer, { ...P, sunAz: 60, sunEl: 50 }],
  ["mech", p0(13) - L, { ...P, sunAz: 140, sunEl: 40 }],
  ["bent", p0(14) - L, { ...P, sunAz: 140, sunEl: 40 }],
  ["jam", B.jam, { ...P, sunAz: 140, sunEl: 40 }],
  ["hang", p0(15) - L, { ...P, sunAz: 140, sunEl: 46 }],
  ["shop", p0(16) - L, { ...TW, sunAz: 150, sunEl: 34 }],
  ["ride", at(16, "puts") - L, { ...TW, sunAz: 150, sunEl: 30 }],
  ["attic", p0(17) - L, { ...TW, sunAz: 150, sunEl: 24 }],
  ["stairs", at(17, "nobody") - L, { ...TW, sunAz: 150, sunEl: 26 }],
  ["pent", p0(18) - 4, { ...PE }],
  ["again", p0(19) - L, { ...PE }],
  ["end", p0(20) - L, { ...PE }],
];
export const SHOTS: ShotDef[] = cuts.map(([k, a, x], i) => ({ id: i + 1, k, a, b: i + 1 < cuts.length ? cuts[i + 1][1] : TOTAL, ...x }) as ShotDef);
SHOTS.forEach((s) => { if (s.b - s.a < 8) throw new Error(`shot ${s.k} only ${s.b - s.a} frames`); });
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const S = (k: string) => SHOTS.find((s) => s.k === k)!;
/** crossfades at the time jumps: the old shot keeps running under the new one for n frames */
export const XFADE: Record<string, number> = { street: 9, hall: 10, mech: 9, shop: 10, pent: 14 };

// ---------------- the hoist ----------------
export type State = { hoist: { y: number; bend: number; cut: number | null; fray?: number; shake?: number; hi?: number } | null; old: { y: number; fray: number; cut: number | null; tilt: number } | null; stall: boolean; car: number | null };
const WY = 5.2; // load height on the warehouse hoist
/** replay of the cut in slow motion for the cutaway: 1 = pulled, 0 = flat (with a little ring) */
const release = (f: number, f0: number, n: number) => { const t = (f - f0) / n; return t <= 0 ? 1 : t < 1 ? 1 - t * t : 0.1 * Math.exp(-(t - 1) * 1.6) * Math.cos((t - 1) * 9); };
export const stateAt = (k: string, f: number): State => {
  const s = S(k), n = f - s.a, t = f / FPS, sway = 0.0022 * Math.sin(t * 1.7), out: State = { hoist: null, old: null, stall: s.set === "street", car: null };
  if (s.set === "palace") {
    const h = (out.hoist = { y: TOP, bend: 1, cut: null as number | null, shake: sway, hi: 0, fray: 0 } as NonNullable<State["hoist"]>);
    if (k === "hall" || k === "crowd") h.y = 0.32;
    if (k === "climb") h.y = 0.32 + (TOP - 0.32) * smooth(ramp(f, B.lift - 2, s.b + 16)) ** 1.15;
    if (k === "chop" && f >= B.chop) { h.cut = (f - B.chop) / FPS * 0.55; h.bend = release(f, B.chop, 5); h.y = TOP - 0.05 * ramp(f, B.chop, B.chop + 8) ** 2; }
    if (k === "scream") { h.cut = 0.2; h.bend = 0; }
    if (k === "drop") { const d = f - B.drop; h.cut = 0.25 + n / FPS * 0.5; h.bend = 0; h.y = TOP - 0.05 - 0.09 * ramp(f, s.a, B.drop) - (FALL - 0.14) * clamp01(d / (B.stop - B.drop)) ** 2; h.shake = 0.03 * Math.sin(f * 1.9) * ramp(f, s.a, B.drop); }
    if (["inches", "safe", "cheer", "hang"].includes(k)) { h.cut = k === "inches" ? 0.8 + n / FPS : 4 + n / FPS; h.bend = 0; h.y = TOP - FALL + (k === "inches" ? 0.05 * Math.exp(-n / 4) * Math.cos(n * 1.5) : 0); h.shake = k === "inches" ? 0.035 * Math.exp(-n / 7) * Math.cos(n * 1.2) : sway; }
    if (k === "mech") h.bend = 1 + 0.03 * Math.sin(t * 5);
    if (k === "mech") h.hi = f > B.hold ? 0.35 + 0.35 * Math.sin((f - B.hold) * 0.35) : 0;
    if (k === "bent") { h.bend = f < B.flat ? 1 + 0.03 * Math.sin(t * 5) : release(f, B.flat, 5); if (f >= B.cut2) h.cut = (f - B.cut2) / FPS * 0.5; h.y = TOP - (f >= B.flat ? 0.06 * ramp(f, B.flat, B.flat + 9) : 0); }
    if (k === "jam") { // slow motion: the hook slides out, the rack slides past, tooth lands on hook
      const u = ramp(f, s.a, B.teeth - 4); h.bend = 1 - smooth(u * 1.5); h.cut = 0.5 + n / FPS * 0.4; const y1 = TOP - FALL; h.y = f < B.teeth - 2 ? y1 + 0.3 * (1 - u ** 1.6) : y1 + 0.02 * Math.exp(-(f - B.teeth + 2) / 4) * Math.cos((f - B.teeth) * 1.5); h.hi = 0.4 + (f >= B.teeth - 2 ? 0.6 * Math.exp(-(f - B.teeth + 2) / 14) : 0); }
  }
  if (s.set === "street") {
    out.old = { y: WY, fray: 0.1, cut: null, tilt: 0 };
    if (k === "fray") { out.old.fray = 0.15 + 0.85 * ramp(f, s.a, B.snap1); if (f >= B.snap1) out.old.cut = (f - B.snap1) / FPS; if (out.old.cut !== null) out.old.y = WY - 4.9 * out.old.cut ** 2; }
    if (k === "fall") { const d = Math.max(0, f - B.fall), y = WY - 0.9 - ((WY - 0.9 - 0.3) * (d / Math.max(1, B.smash - B.fall)) ** 2); out.old.cut = 0.3 + n / FPS; out.old.fray = 1; out.old.y = f < B.fall ? WY - 0.9 * ramp(f, s.a, B.fall) ** 2 : Math.max(0.3, y); out.old.tilt = f < B.smash ? 0.05 * Math.sin(n * 0.5) : -0.13 * (1 - Math.exp(-(f - B.smash) / 3)); }
    if (["swear", "buyers", "doubt", "stops"].includes(k)) out.old = { y: 0.3, fray: 1, cut: 9, tilt: -0.13 };
  }
  if (s.set === "tower") out.car = k === "shop" ? 0 : k === "ride" ? 14.4 * smooth(ramp(f, s.a + 4, s.b + 2)) : 14.4;
  return out;
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const mixV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const C = (pos: V3, look: V3, fov = 40, roll = 0): Cam => ({ pos, look, fov, roll });
const go = (a: Cam, b: Cam, k: number): Cam => ({ pos: mixV(a.pos, b.pos, k), look: mixV(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
/** creeping push toward the subject (fraction of the distance per frame) */
const push = (c: Cam, f: number, rate = 0.0022): Cam => ({ ...c, pos: mixV(c.pos, c.look, 1 - Math.exp(-rate * f)) });
const up = (c: Cam, y: number): Cam => ({ ...c, pos: [c.pos[0], c.pos[1] + y, c.pos[2]], look: [c.look[0], c.look[1] + y, c.look[2]] });
const CAMF: Record<string, (f: number, u: number, n: number) => Cam> = {
  hook: (_f, u, n) => push(go(C([-1.7, 6.8, 9.0], [0.3, 8.05, 0], 50, -0.04), C([-1.1, 7.0, 8.2], [0.3, 8.0, 0], 50, -0.02), glide(u)), n, 0.0012),
  hookrope: (_f, _u, n) => push(C([-1.5, 10.8, 4.4], [0.3, 10.6, 0.3], 38, 0.05), n, 0.004),
  hookdown: (_f, u) => go(C([-2.9, 12.3, -3.9], [0.0, 5.0, 1.5], 54, 0.06), C([-2.4, 11.9, -3.5], [0.0, 5.0, 1.5], 54, -0.03), smooth(u)),
  street: (_f, u) => go(C([-17, 6.4, 3.4], [12, 4.4, -2.0], 46), C([-12.5, 2.6, 2.6], [6, 2.9, -2.6], 46), glide(0.1 + 0.9 * u)),
  stall: (_f, _u, n) => push(C([-2.5, 1.75, 5.2], [-2.6, 2.3, -3.2], 50, 0.02), n, 0.0035),
  tries: (_f, _u, n) => push(C([-4.4, 1.6, 1.4], [-2.6, 1.55, -2.8], 42, -0.03), n, 0.003),
  nobody: (_f, _u, n) => push(C([-2.1, 1.75, 0.6], [-2.35, 1.5, -2.6], 38, 0.03), n, 0.005),
  fray: (_f, _u, n) => push(C([5.3, 8.1, -0.9], [6.5, 8.45, -4.6], 34, -0.05), n, 0.004),
  fall: (f, u) => go(C([8.9, 1.0, 3.2], [6.6, 4.9, -4.6], 52, 0.05), C([8.6, 1.5, 3.9], [6.4, 1.6, -4.4], 50, 0.0), smooth(ramp(f, B.fall - 2, B.smash)) * (1 - 0.02 * u)),
  swear: (_f, _u, n) => push(C([-3.8, 1.7, 0.9], [-2.8, 1.5, -2.7], 40, 0.03), n, 0.0035),
  buyers: (_f, u) => go(C([-4.6, 1.75, -3.0], [-1.3, 1.45, 0.3], 44, 0.02), C([-3.9, 1.72, -2.7], [-0.9, 1.45, 0.3], 42, -0.02), smooth(u)),
  doubt: (_f, _u, n) => push(C([-2.55, 1.5, -1.75], [-1.3, 1.33, 0.3], 46, -0.05), n, 0.004),
  stops: (_f, _u, n) => push(C([-3.0, 1.68, 0.2], [-2.7, 1.62, -2.7], 34, 0.02), n, 0.006),
  hall: (_f, u) => go(C([-4.9, 6.9, 22], [0.5, 6.0, -6], 50, 0.03), C([-2.2, 3.4, 15.0], [0.1, 4.4, -4], 50, 0), glide(0.08 + 0.92 * u)),
  crowd: (_f, u) => go(C([-3.0, 2.9, 1.9], [0.8, 0.35, 7.5], 46), C([-0.4, 2.6, 2.3], [1.4, 0.35, 7.5], 46), smooth(u)),
  climb: (f, _u, n) => { const y = stateAt("climb", f).hoist!.y; return push(go(C([0.9, 1.9, 5.6], [0, 1.65, 0], 44, 0.02), up(C([1.5, -0.7, 7.4], [0, 1.75, 0], 46, -0.03), y), glide(ramp(f, B.lift - 10, B.lift + 26))), n, 0.0006); },
  high: (_f, u) => go(C([-4.4, 12.4, -5.4], [0.1, 5.0, 1.9], 54, -0.05), C([-3.7, 11.4, -4.9], [0.1, 5.6, 1.7], 52, 0.0), glide(u)),
  look: (_f, _u, n) => push(C([-0.9, 7.2, 3.8], [-0.15, 7.5, 0.25], 38, 0.03), n, 0.004),
  man: (_f, _u, n) => push(C([-0.2, 10.7, 3.9], [0.62, 11.05, 0.55], 38, -0.05), n, 0.004),
  cutit: (_f, _u, n) => push(C([-0.35, 7.3, 2.95], [-0.15, 7.46, 0.25], 40, 0.05), n, 0.006),
  chop: (_f, _u, n) => push(C([-1.3, 10.3, 4.9], [0.3, 10.5, 0.3], 42, 0.05), n, 0.004),
  scream: (_f, _u, n) => push(C([-0.9, 2.5, 2.9], [0.3, 1.0, 7.0], 46, -0.05), n, 0.006),
  drop: (f, _u, n) => push(go(C([1.5, 5.5, 6.3], [0, 7.35, 0], 48, 0), C([1.0, 5.5, 4.2], [0, 7.05, 0], 64, 0.13), clamp01((f - B.drop) / (B.stop - B.drop)) ** 1.6), n, 0.001), // vertigo zoom while he falls
  inches: (_f, _u, n) => push(C([0.9, 6.6, 6.2], [0, 7.25, 0], 42, 0.02), n, 0.003),
  safe: (_f, _u, n) => push(C([-0.7, 7.0, 4.7], [0.05, 7.35, 0.2], 40, -0.02), n, 0.004),
  cheer: (_f, u) => go(C([-3.4, 1.9, 13.2], [0, 5.0, 0], 50, 0.03), C([-2.6, 2.3, 12.0], [0, 4.9, 0], 50, 0), smooth(u)),
  mech: (f, _u, n) => push(go(C([-0.6, 9.2, 5.0], [0, 9.1, 0], 42), C([1.2, 9.25, 2.7], [1.35, 9.0, 0], 36, 0.03), glide(ramp(f, B.hold - 12, B.hold + 12))), n, 0.0008),
  bent: (f, _u, n) => push(go(C([0.9, 9.4, 3.7], [0.2, 9.3, 0], 42, 0.03), C([-0.4, 9.3, 4.9], [0, 9.15, 0], 42, -0.02), glide(ramp(f, S("bent").a, B.cut2))), n, 0.0015),
  jam: (_f, _u, n) => push(C([1.0, 8.95, 1.75], [1.68, 8.7, 0], 36, 0.04), n, 0.0035),
  hang: (_f, u) => go(C([0.5, 7.3, 4.5], [0.05, 7.5, 0], 45, 0.02), C([-1.8, 7.0, 9.6], [0.1, 7.2, 0], 48, -0.02), glide(ramp(u, 0, 0.75))),
  shop: (_f, u) => go(C([-3.5, 1.5, 13], [0, 4.0, 0], 50, 0.02), C([-1.0, 6.5, 24], [0, 8.4, 0], 50), glide(u)),
  ride: (f) => { const y = stateAt("ride", f).car!; return C([0.7 - 0.035 * y, y + 1.8, 7.6], [-0.2, y + 1.5, -1.8], 48, 0); },
  attic: (_f, u) => go(C([-3.9, 16.0, 2.0], [-4.05, 15.5, -3.2], 50, 0.0), C([-4.1, 15.9, 1.2], [-4.05, 15.45, -3.2], 50, 0.0), smooth(u)),
  stairs: (_f, u) => go(C([3.1, 12.9, 4.9], [4.0, 12.6, -1.2], 44, -0.04), C([3.3, 13.9, 4.5], [3.9, 13.6, -1.2], 44, -0.02), smooth(u)),
  pent: (_f, u) => go(C([-1.0, 1.75, 2.3], [-1.9, 1.75, -3.2], 52), C([-0.3, 1.75, 3.0], [-0.9, 1.8, -3.2], 52), smooth(u)),
  again: (_f, _u, n) => push(C([0.95, 1.5, -0.4], [1.8, 1.3, -3.3], 46, -0.04), n, 0.004),
  end: (_f, _u, n) => push(C([1.95, 1.6, 0.5], [2.28, 1.45, -3.8], 44, 0.02), n, 0.0018),
};
/** impact kicks: offset flips sign every frame, decays over 9 f */
export const KICKS: [number, number][] = [[B.snap1, 1.0], [B.smash, 3.2], [B.cutit, 0.6], [B.chop, 2.0], [B.scream, 0.7], [B.stop, 2.6], [B.flat, 1.2], [B.teeth - 2, 1.6], [S("doubt").a + 1, 0.4]];
export const kickAt = (f: number) => { let a = 0; for (const [f0, g] of KICKS) { const n = f - f0; if (n >= 0 && n < 9) a += g * (n % 2 ? -1 : 1) * (1 - n / 9) ** 1.5; } return a; };
export const camAt = (k: string, f: number): Cam => {
  const s = S(k), c = CAMF[k](f, ramp(f, s.a, s.b - 1), f - s.a), a = f < s.b ? kickAt(f) : 0;
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], len = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1, m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * len * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
const DOF: Record<string, [number, V3]> = {
  hook: [6, [0, 8, 0.2]], hookrope: [12, [0.3, 10.3, 0.4]], stall: [6, [-2.6, 1.5, -2.7]], tries: [9, [-2.6, 1.5, -2.7]], nobody: [12, [-2.35, 1.5, -2.6]], fray: [12, [6.5, 8.3, -4.6]], swear: [10, [-2.8, 1.5, -2.7]],
  buyers: [9, [-1.2, 1.5, 0.3]], doubt: [14, [-1.3, 1.6, 0.3]], stops: [13, [-2.7, 1.6, -2.7]], climb: [6, [0, 1.6, 0.2]], look: [13, [-0.15, 7.7, 0.25]], man: [12, [0.62, 11, 0.55]], cutit: [14, [-0.2, 7.7, 0.25]],
  chop: [10, [0.2, 10.3, 0.4]], scream: [7, [0, 1.5, 6]], inches: [8, [0, 7.2, 0.2]], safe: [10, [0, 7.4, 0.25]], mech: [12, [0.2, 9.1, 0]], bent: [12, [0, 9.2, 0]], jam: [14, [1.68, 8.75, 0]], hang: [6, [0, 7, 0]],
  ride: [6, [0, 9, -1.6]], attic: [5, [-4, 15.6, -3.4]], stairs: [8, [3.9, 13, -1.3]], pent: [6, [-1.6, 1.5, -2.8]], again: [12, [1.75, 1.6, -3.0]], end: [11, [2.4, 1.6, -3.6]],
};
export const dofAt = (k: string, _f: number): { cInf: number; focus: V3 | null } => { const d = DOF[k]; return d ? { cInf: d[0], focus: d[1] } : { cInf: 0, focus: null }; };
