// Timeline of "Paid to Get Crashed Into" (shadow truck / truck-mounted attenuator). Every cut, pose and impact is keyed
// to the narration: at(phrase, word) = the frame that word starts (words.json, made by shorts/crashtruck/voice/align.py).
// World (metres): traffic runs along +x; lanes at z = -3.6 (left), 0 (middle, the truck's), 3.6 (right, coned off);
// the truck's rear is at x = 0, the crash cushion hangs behind it to x = -4.65, the road crew works at x = 36..46.
import WORDS from "./words.json";
import type { Light } from "./lights";
import { CUSH_L } from "./dims";
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
type Word = { p: number; w: string; s: number; e: number };
const W = WORDS as Word[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z']/g, "");
/** start frame of the n-th occurrence of a word in phrase p */
export const at = (p: number, w: string, n = 0) => { const l = W.filter((x) => x.p === p && norm(x.w) === w); if (!l[n]) throw new Error(`word ${w} not in phrase ${p}`); return Math.round(l[n].s * FPS); };
export const p0 = (p: number) => Math.round(W.find((x) => x.p === p)!.s * FPS);
export const pEnd = (p: number) => Math.round(W.filter((x) => x.p === p).pop()!.e * FPS);
export const TOTAL = pEnd(16) + 42;
/** someone is speaking inside phrase p at frame f (mouth flaps) */
export const talking = (p: number, f: number) => W.some((x) => x.p === p && f >= x.s * FPS - 1 && f < x.e * FPS);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const ramp = (f: number, a: number, b: number) => clamp01((f - a) / Math.max(1, b - a));

// ---------------- beats ----------------
const L = 2; // pictures land 2 frames before their word
export const B = {
  hit0: at(0, "crash") - 1, sweat: at(1, "fighting") - L,
  arrow: at(2, "flashing") - L, honk: at(5, "honk") - 1, flash: at(5, "flash") - L,
  ghost: at(7, "tells") - 2, stay: at(7, "but") - L, grip: p0(8) - L, press: at(8, "press") - L, rush: at(8, "and") - L, bam: at(8, "bam") - 1,
  cushion: at(9, "but") - L, crumple: at(9, "crumples") - 6, instead: at(9, "instead") - L, airbag: at(9, "sudden") - L,
  turn: at(10, "looks") - L, angry: at(10, "angrily") - L, shout: p0(11) - 1, point: at(12, "point") - L,
  quiet: at(15, "quiet") - L, moved: at(16, "moved") - L, would: at(16, "he") - L, all: at(16, "all") - 3,
};

// ---------------- shots ----------------
export type ShotDef = { id: number; k: string; a: number; b: number; light: Light; light2?: Light; mix?: (f: number) => number; sunAz?: number; sunEl?: number };
const cuts: [string, number, Light, Partial<ShotDef>?][] = [
  ["hook", 0, "night"],
  ["urge", p0(1) - L, "night"],
  ["park", p0(2) - L, "golden", { sunAz: 24, sunEl: 11 }],
  ["arrow", at(2, "turn") - L, "golden", { sunAz: 12, sunEl: 9 }],
  ["sit", at(2, "and") - L, "golden", { sunAz: 150, sunEl: 14 }],
  ["hours", p0(3) - L, "golden", { sunAz: 14, sunEl: 9 }],
  ["mirror", p0(4) - L, "night"],
  ["honk", p0(5) - L, "night"],
  ["lights", B.flash - 4, "night"],
  ["rush", at(5, "but") - L, "night"],
  ["asleep", p0(6) - L, "night"],
  ["ghost", p0(7) - L, "night"],
  ["stay", B.stay, "night"],
  ["grip", B.grip, "night"],
  ["press", B.press, "night"],
  ["rush2", B.rush, "night"],
  ["bam", B.bam - 5, "night"],
  ["jolt", at(9, "slams") - L, "night"],
  ["cushion", B.cushion, "night"],
  ["wake", B.instead, "night"],
  ["out", p0(10) - L, "night"],
  ["shout", B.shout, "night"],
  ["point", p0(12) - L, "night"],
  ["crew", p0(13) - L, "night"],
  ["jack", p0(14) - L, "night"],
  ["deaf", at(14, "wouldn't") - L, "night"],
  ["quiet", p0(15) - L, "night"],
  ["whatif", p0(16) - L, "night"],
  ["near", B.would, "night"],
  ["end", B.all, "night"],
];
const H0 = p0(3) - L, H1 = p0(4) - L;
export const SHOTS: ShotDef[] = cuts.map(([k, a, light, x], i) => ({ id: i + 1, k, a, b: i + 1 < cuts.length ? cuts[i + 1][1] : TOTAL, light, ...x }));
{ const h = SHOTS.find((s) => s.k === "hours")!; h.light2 = "night"; h.mix = (f) => smooth(ramp(f, H0 + 0.18 * (H1 - H0), H0 + 0.72 * (H1 - H0))); }
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const S = (k: string) => SHOTS.find((s) => s.k === k)!;

// ---------------- the crash (tc = seconds since first contact) ----------------
const V0 = 26, CMAX = 2.95, TAU = CMAX / V0;
const REST = -0.36 - CUSH_L - 2.42; // car centre when its bumper touches the cushion
export type Crash = { car: number; dmg: number; cush: number; truck: number; pitch: number; tp: number };
export const crash = (tc: number): Crash => {
  if (tc <= 0) return { car: REST + V0 * tc, dmg: 0, cush: CUSH_L, truck: 0, pitch: 0, tp: 0 };
  const q = 1 - Math.exp(-tc / TAU), truck = 1.1 * (1 - Math.exp(-Math.max(0, tc - 0.03) / 0.35)), cush = CUSH_L - CMAX * q, dmg = 0.68 * (1 - Math.exp(-tc / 0.1)), b = tc / 0.13;
  return { car: truck - 0.36 - cush - 2.42 + 0.92 * dmg, dmg, cush, truck, pitch: -0.13 * b * Math.exp(1 - b), tp: -0.02 * b * Math.exp(1 - b) * Math.cos(tc * 18) };
};
export const AFTER = crash(9), CRASH_TX = AFTER.car;
/** seconds since contact for shot k at frame f (each shot runs its own clock: approach, real time, slow motion, aftermath) */
const clock = (k: string, f: number): number | null => {
  const s = S(k), u = ramp(f, s.a, s.b);
  switch (k) {
    case "hook": return (f - B.hit0) / FPS;
    case "urge": return -7 + 0.5 * u;
    case "honk": return -6 + 0.6 * u;
    case "lights": return -5 + 1.0 * u;
    case "rush": return -4.2 + (f - s.a) / FPS;
    case "asleep": return -4 + (f - s.a) / FPS;
    case "ghost": return -3.0 + 0.5 * u;
    case "stay": return -2.5 + 1.0 * u;
    case "grip": return -1.5 + 0.2 * u;
    case "press": return -1.3 + 0.3 * u;
    case "rush2": return -0.9 + 0.55 * u;
    case "bam": return (f - B.bam) / FPS;
    case "jolt": return (f - s.a) / FPS * 0.8;
    case "cushion": { // bullet time: hangs just before contact, folds on "crumples like an accordion"
      const q = 0.965 * smooth(ramp(f, B.crumple, s.b + 4)) ** 0.9;
      return f < B.crumple ? -0.085 + 0.085 * smooth(ramp(f, s.a, B.crumple)) : -TAU * Math.log(1 - q);
    }
    case "wake": return 0.55 + 0.25 * u;
    case "out": case "shout": case "point": case "quiet": case "end": return 9;
    default: return null;
  }
};
export type CarP = { x: number; z: number; yaw?: number; v?: number };
export type State = { crash: Crash | null; tc: number | null; truck: { x: number; z: number; yaw: number; on: boolean; arrow: number; beacon: number; lights: number; brake: number }; car: (CarP & { dmg: number; pitch: number; lights: number }) | null; traffic: CarP[]; night: number };
/** a car coming up the middle lane that swerves to the left lane before the truck */
const swerve = (x: number): CarP => { const u = smooth((x + 62) / 34), du = x > -62 && x < -28 ? 6 * ((x + 62) / 34) * (1 - (x + 62) / 34) : 0; return { x, z: -3.6 * u, yaw: Math.atan(3.6 * du / 34) }; };
const loop = (v: number, a: number, b: number) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));
export const stateAt = (k: string, f: number): State => {
  const s = S(k), t = f / FPS, tc = clock(k, f), u = ramp(f, s.a, s.b);
  const night = s.light2 ? s.mix!(f) : s.light === "night" ? 1 : 0;
  const c = tc === null ? null : crash(tc);
  let tx = c ? c.truck : 0, tz = 0, tyaw = 0, on = true;
  if (k === "park") tx = -17 * (1 - easeStop(ramp(f, s.a, s.b - 8)));
  if (["crew", "jack", "deaf"].includes(k)) tx = 0;
  if (k === "near") on = false;
  if (k === "whatif") { const d = Math.max(0, f - B.moved) / FPS; tx = 6.2 * d * d; tz = -3.6 * smooth(d / 1.35); tyaw = d < 1.35 ? 0.2 * Math.sin((Math.PI * d) / 1.35) : 0; } // the truck pulls away
  const arrowOn = k === "park" ? 0 : k === "arrow" && f < B.arrow ? 0 : 1;
  const blink = (per: number, duty: number, ph = 0) => ((t * FPS + ph) % per < per * duty ? 1 : 0);
  const strobe = k === "lights" ? blink(8, 0.5) : 0;
  const truck = { x: tx, z: tz, yaw: tyaw, on, arrow: arrowOn * (k === "arrow" && f < B.arrow + 9 ? 1 : blink(24, 0.6, k === "arrow" ? 24 - ((B.arrow + 9) % 24) : 0)), beacon: k === "park" ? 0.5 : k === "lights" ? strobe : 0.35 + 0.65 * blink(16, 0.5), lights: k === "lights" ? strobe : 1, brake: k === "lights" ? strobe : k === "park" ? 1 : 0.5 };
  let car: State["car"] = c ? { x: c.car, z: 0, dmg: c.dmg, pitch: c.pitch, lights: c.dmg > 0.5 ? blink(7, 0.7) * 0.5 : 1 } : null;
  if (k === "whatif") car = { x: -45 + 29 * Math.max(0, (f - B.moved - 8) / FPS) , z: 0, dmg: 0, pitch: 0, lights: 1 };
  if (k === "near") car = { x: 32.4 - 15.5 * (1 - u) ** 1.5 * (s.b - s.a) / 34, z: 0.3, dmg: 0, pitch: -0.05 * smooth(u * 2), lights: 1 };
  const traffic: CarP[] = [];
  const other = (n: number, v: number, sp: number, ph: number) => { for (let i = 0; i < n; i++) traffic.push({ x: loop(-v * t + i * sp + ph, -150, 190), z: i % 2 ? -13.4 : -17.2, yaw: Math.PI }); };
  if (k === "hours") { const v = 21 * (1 + 0.5 * Math.sin(Math.PI * u)); for (let i = 0; i < 4; i++) traffic.push(swerve(loop(v * (f - s.a) / FPS + i * 27 - 50, -60, 48))); other(2, 30, 80, 20); }
  else if (k === "sit") { traffic.push({ x: -26 + 30 * (f - s.a) / FPS, z: -3.6 }); other(1, 24, 90, 0); }
  else if (k === "deaf") { traffic.push({ x: 39 + 27 * (f - at(14, "car")) / FPS, z: -3.6 }); other(1, 24, 90, 40); }
  else if (k === "arrow") traffic.push({ x: 8 + 20 * u, z: -3.6 });
  else if (["lights", "ghost", "crew", "end", "out", "whatif"].includes(k)) other(2, 24, 85, 30);
  return { crash: c, tc, truck, car, traffic, night };
};
const easeStop = (u: number) => 1 - (1 - clamp01(u)) ** 2.2;

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const mixV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const C = (pos: V3, look: V3, fov = 40, roll = 0): Cam => ({ pos, look, fov, roll });
const go = (a: Cam, b: Cam, k: number): Cam => ({ pos: mixV(a.pos, b.pos, k), look: mixV(a.look, b.look, k), fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
/** creeping push toward the subject (fraction of the distance per frame) */
const push = (c: Cam, f: number, rate = 0.0022): Cam => ({ ...c, pos: mixV(c.pos, c.look, 1 - Math.exp(-rate * f)) });
const HEAD: V3 = [6.5, 2.5, -0.42]; // the truck driver's face
const CAMF: Record<string, (f: number, u: number, n: number) => Cam> = {
  hook: (_f, _u, n) => push(C([-12.6, 2.3, 5.4], [-1.6, 2.35, 0], 50, 0.03), n, 0.002),
  urge: (f, _u, n) => push(go(C([10.3, 2.75, -1.3], [6.5, 2.42, -0.3], 36), C([9.3, 2.6, -0.75], HEAD, 32, -0.04), glide(ramp(f, B.sweat - 8, B.sweat + 14))), n, 0.0015),
  park: (_f, u) => go(C([17.5, 0.9, 5.6], [5, 2.0, 0], 46, -0.03), C([15.6, 0.8, 4.6], [5.6, 2.5, 0], 48, -0.03), glide(u)),
  arrow: (f, _u, n) => push(go(C([-10.5, 2.1, 2.6], [0, 2.6, 0], 42), C([-7.8, 2.7, 1.5], [2.6, 3.9, 0], 40, 0.03), glide(ramp(f, S("arrow").a, B.arrow + 6))), n, 0.0015),
  sit: (_f, _u, n) => push(C([10.9, 2.7, 1.3], [6.6, 2.42, -0.3], 34), n, 0.0024),
  hours: (_f, u) => go(C([-23, 6.6, 2.4], [3, 1.6, -1.2], 46), C([-18.5, 5.2, 3.4], [3, 2.0, -0.8], 46), smooth(u)),
  mirror: (f) => { const s = S("mirror"); return go(C([6.15, 2.72, -0.62], [7.5, 2.36, -1.7], 40), C([6.56, 2.55, -0.9], [7.48, 2.35, -1.64], 42, -0.04), glide(ramp(f, s.a + 6, at(4, "and") + 8))); },
  honk: (_f, _u, n) => push(C([10.0, 2.45, 0.9], [6.5, 2.4, -0.3], 38, 0.05), n, 0.004),
  lights: (_f, _u, n) => push(C([-8.6, 1.1, -3.4], [1.6, 2.7, 0], 46, -0.04), n, 0.003),
  rush: (f, _u, n) => { const x = stateAt("rush", f).car!.x; return C([x + 8.2 - 0.05 * n, 0.62, 1.9], [x, 0.95, 0], 42, 0.05); },
  asleep: (f, _u, n) => { const x = stateAt("asleep", f).car!.x; return push(C([x + 3.6, 1.98, 0.3], [x - 0.3, 1.62, -0.33], 27, -0.04), n, 0.003); },
  ghost: (f, _u, n) => push(go(C([8.6, 2.3, 9.2], [6.6, 2.0, 0.6], 40), C([11.6, 1.9, 9.6], [9.4, 1.55, 1.6], 42, 0.03), glide(ramp(f, B.ghost + 4, B.ghost + 40))), n, 0.001),
  stay: (_f, _u, n) => push(C([9.6, 2.58, -0.75], HEAD, 33), n, 0.0042),
  grip: (_f, _u, n) => push(C([8.75, 2.62, -0.62], [6.6, 2.14, -0.42], 34, 0.04), n, 0.004),
  press: (_f, _u, n) => push(C([6.95, 2.55, -4.0], [6.5, 2.42, -0.42], 31, -0.03), n, 0.003),
  rush2: (f, _u, n) => { const x = stateAt("rush2", f).car!.x; return C([x + 6.4 - 0.12 * n, 0.6, 1.5], [x, 0.9, 0], 46, -0.06); },
  bam: (_f, _u, n) => push(C([-5.4, 1.35, 9.4], [-2.2, 1.7, 0], 50, 0.03), n, 0.0025),
  jolt: (_f, _u, n) => push(C([9.9, 2.5, 0.1], [6.95, 2.42, -0.5], 40, 0.05), n, 0.003),
  cushion: (f) => { // glide along the cushion, then stay locked on it while it folds
    const s = S("cushion"), c = stateAt("cushion", f).crash!, mid = c.truck - 0.36 - c.cush * 0.5, e = smooth(ramp(f, B.crumple - 6, s.b - 20));
    return go(go(C([-9.6, 2.5, 5.0], [-2.6, 1.0, 0], 44, 0.02), C([-5.4, 2.5, 6.3], [-3.0, 0.95, 0], 46, -0.02), glide(ramp(f, s.a, B.crumple + 4))), C([mid - 1.5, 2.3, 6.0], [mid - 0.75, 0.95, 0], 44, -0.04), e);
  },
  wake: (f, _u, n) => { const x = stateAt("wake", f).car!.x; return push(C([x + 1.45, 1.86, 0.0], [x - 0.3, 1.56, -0.36], 49, 0.05), n, 0.0035); },
  out: (f, _u, n) => { const r = ramp(f, S("out").a, B.turn), x = -6.6 + 4.3 * (0.6 * smooth(r) + 0.4 * r); return push(go(C([x - 0.5, 1.5, 8.9], [x + 0.7, 1.5, 1.2], 42), C([-2.5, 1.45, 8.4], [-1.9, 1.65, 1.2], 42), glide(ramp(f, B.turn - 6, B.turn + 20))), n, 0.002); },
  shout: (_f, _u, n) => push(C([-1.7, 1.45, 6.0], [-2.3, 1.58, 2.9], 36, 0.05), n, 0.0055),
  point: (f) => { const s = S("point"); return go(push(C([5.3, 1.55, 6.9], [6.4, 1.55, 2.7], 36), f - s.a, 0.002), C([8.6, 1.9, 6.9], [22, 1.4, 1.0], 42), glide(ramp(f, s.b - 11, s.b + 9))); },
  crew: (f, u) => go(C([20.5, 3.6, -3.6], [42, 0.9, 1.6], 42), C([29.2, 2.5, -2.4], [41, 1.05, 1.9], 46), glide(0.12 + 0.88 * u)) ,
  jack: (_f, _u, n) => push(C([34.4, 1.15, 4.4], [37.2, 1.3, 1.3], 42, 0.05), n, 0.0035),
  deaf: (_f, _u, n) => push(C([40.3, 1.5, 7.4], [39.6, 1.5, 1.6], 38), n, 0.003),
  quiet: (_f, _u, n) => push(C([-1.9, 1.62, 6.3], [-2.3, 1.68, 2.9], 34), n, 0.006),
  whatif: (_f, u) => go(C([-15.5, 3.3, 3.2], [6, 1.5, 0], 46), C([-13.5, 3.0, 2.6], [14, 1.2, 0], 44), glide(u)),
  near: (_f, _u, n) => push(C([46.2, 1.5, 3.9], [34, 1.35, 0.6], 48, -0.05), n, 0.003),
  end: (_f, u) => go(C([-7.6, 2.7, 6.6], [4, 1.0, 1.9], 50), C([-11.8, 6.4, 6.4], [10, 0, 1.2], 48), smooth(u)),
};
/** impact kicks: offset flips sign every frame, decays over 9 f */
const KICKS: [number, number][] = [[B.hit0, 2.2], [B.bam, 3.0], [S("jolt").a, 1.2], [B.airbag, 0.8], [B.arrow, 0.4], [B.honk, 0.5], [S("quiet").a, 0.0], [S("shout").a + 1, 0.5]];
export const kickAt = (f: number) => {
  let a = 0;
  for (const [f0, g] of KICKS) { const n = f - f0; if (n >= 0 && n < 9) a += g * (n % 2 ? -1 : 1) * (1 - n / 9) ** 1.5; }
  if (shotAt(f).k === "jack") a += 0.16 * (f % 2 ? -1 : 1);
  return a;
};
export const camAt = (k: string, f: number): Cam => {
  const s = S(k), c = CAMF[k](f, ramp(f, s.a, s.b - 1), f - s.a), a = kickAt(f);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], len = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1, m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * len * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
const DOF: Record<string, [number, V3]> = {
  urge: [10, HEAD], sit: [11, HEAD], honk: [9, HEAD], stay: [12, HEAD], grip: [12, HEAD], press: [12, HEAD], jolt: [8, HEAD], mirror: [10, [7.48, 2.35, -1.66]],
  shout: [12, [-2.3, 1.6, 2.9]], quiet: [14, [-2.3, 1.6, 2.9]], point: [9, [6.4, 1.6, 2.7]], jack: [9, [37.2, 1.3, 1.3]], deaf: [10, [39.6, 1.5, 1.6]],
};
export const dofAt = (k: string, f: number): { cInf: number; focus: V3 | null } => {
  const d = DOF[k];
  if (k === "asleep" || k === "wake") { const x = stateAt(k, f).car!.x; return { cInf: 10, focus: [x - 0.3, 1.4, -0.4] }; }
  if (!d) return { cInf: 0, focus: null };
  return { cInf: k === "point" ? d[0] * (1 - ramp(f, S("point").b - 11, S("point").b - 3)) : d[0], focus: d[1] };
};
