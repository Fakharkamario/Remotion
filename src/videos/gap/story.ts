// Timeline of "Room for the Future" (the bridge built six inches too short): shots timed to the narrator voice
// (shorts/gap/voice/words.json, word onsets in frames noted below), the gap physics of the engineer's expansion joint,
// the rival bridge's buckling, the cars, and the camera grammar of the bridge short (creeping push-ins, smootherstep
// glides, cuts for big reframes, flip-sign kicks on impacts).
// World layout (metres, y up, road level y = 0.12): a red-rock canyon runs along z (rims at |x| = 30 by the bridges,
// river 42 m down). OUR bridge spans it at z = 0 (the expansion joint is its east end, x = 30); the RIVAL bridge spans
// it at z = -90, both ends jammed into the rock.
export const FPS = 30;
export const TOTAL = 3450;
export const D0 = 0.12; // road level
export type V3 = [number, number, number];

export const RIM = 30, BZ = 0, RZ = -90, DECK = 0.12, DW = 5; // rim half-width at the bridges, bridge z's, deck half-width
export const JX = 30; // our expansion joint: the abutment face

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- the gap (metres between our deck end and the abutment) ----------------
// six inches (0.15 m) all spring; April @1698, May @1769, June @1822 each take a bite; the hottest day closes it
// before "looked down" @2559; a sliding demo on "teeth sliding" @1070..1110.
const GAP_KEYS: [number, number, number][] = [ // [frame, gap, ease frames]
  [0, 0.152, 1], [1072, 0.1, 14], [1100, 0.152, 14],
  [1694, 0.112, 16], [1765, 0.074, 16], [1818, 0.034, 16], [2430, 0.0, 110], [3140, 0.004, 1],
];
export const gapAt = (f: number) => {
  let g = GAP_KEYS[0][1];
  for (const [f0, v, d] of GAP_KEYS) { if (f < f0) break; g = g + (v - g) * smooth((f - f0) / d); }
  return g;
};
/** comb plates: lowered into place on "placed" @973 (deck comb) and "comb" @1004 (abutment comb); 0 = in place */
export const PLATE_A = 968, PLATE_B = 996;
export const plateDrop = (f: number, f0: number) => (f < 920 ? -1 : 1.6 * (1 - easeOut((f - f0) / 18)));

// ---------------- the rival bridge's ordeal ----------------
/** creak / strain (0..1) from "strange noises" on; snapping, buckling and twisting from "snapping" @2902 */
export const SNAP_F = [2884, 2893, 2900, 2906], BUCKLE_F = 2938, TWIST_F = 2977;
/** hump height of the rival deck (m): a hint of strain from "pushed harder" @2296, the real buckle on "buckled" @2941 */
export const buckleAt = (f: number) => 0.18 * smooth((f - 2290) / 60) + 2.4 * easeOut((f - BUCKLE_F) / 14) + 0.4 * smooth((f - TWIST_F) / 30);
/** twist of the rival deck about its axis at mid-span (rad) on "twisted" @2980 */
export const twistAt = (f: number) => 0.2 * easeOut((f - TWIST_F) / 16);

// ---------------- construction race (aerial, "racing to build") ----------------
/** fraction of deck panels in place (our bridge, rival bridge) */
export const buildAt = (f: number): [number, number] => f >= 430 ? [1, 1] : f < 212 ? [1, 1] : [0.45 + 0.45 * smooth((f - 212) / 210), 0.5 + 0.45 * smooth((f - 212) / 200)];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number; disc?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 74, light: "day" },            // the engineer at his bridge end, the gap at his feet
  { id: 2, a: 74, b: 122, light: "day" },          // "six inches too short": the gap with a tape
  { id: 3, a: 122, b: 212, light: "day", sunAz: 120 },  // the boss: "lost his mind"
  { id: 4, a: 212, b: 430, light: "day" },         // aerial: two bridges racing across the canyon
  { id: 5, a: 430, b: 541, light: "day", sunAz: 110 },  // the rival foreman, playing it safe
  { id: 6, a: 541, b: 625, light: "day", sunAz: 140 },  // its ends jammed into the rock
  { id: 7, a: 625, b: 697, light: "day" },         // "this engineer did something strange"
  { id: 8, a: 697, b: 760, light: "day" },         // the six-inch gap from above
  { id: 9, a: 760, b: 920, light: "day" },         // the boss: "Are you serious?"
  { id: 10, a: 920, b: 968, light: "day" },        // "had a plan"
  { id: 11, a: 968, b: 1125, light: "day" },       // comb plates, teeth sliding
  { id: 12, a: 1125, b: 1160, light: "day", sunAz: 120 }, // the boss hated it
  { id: 13, a: 1160, b: 1205, light: "day" },      // the newspapers mocked it
  { id: 14, a: 1205, b: 1300, light: "day" },      // opening day, cars rolling
  { id: 15, a: 1300, b: 1355, light: "day" },      // KA-THUNK
  { id: 16, a: 1355, b: 1450, light: "day" },      // the rival bridge: smooth, silent
  { id: 17, a: 1450, b: 1492, light: "day", sunAz: 110 }, // winning awards
  { id: 18, a: 1492, b: 1585, light: "day", sunAz: 160, sunEl: 40 }, // underneath
  { id: 19, a: 1585, b: 1690, light: "day", sunEl: 62, disc: true },  // summer heat
  { id: 20, a: 1690, b: 1895, light: "day", sunEl: 62 },  // April, May, June: the gap closes
  { id: 21, a: 1895, b: 2025, light: "day", sunEl: 60 },  // the boss celebrates
  { id: 22, a: 2025, b: 2160, light: "day", sunEl: 60 },  // across the canyon: strange noises
  { id: 23, a: 2160, b: 2225, light: "day", sunEl: 55, sunAz: 150 }, // metal creaked, bolts tightened
  { id: 24, a: 2225, b: 2355, light: "day", sunEl: 55, sunAz: 150 }, // pushing harder against the rock
  { id: 25, a: 2355, b: 2420, light: "day", sunAz: 10, sunEl: 32, disc: true },  // the hottest day of the year
  { id: 26, a: 2420, b: 2550, light: "day", sunEl: 64 },  // the boss with concrete
  { id: 27, a: 2550, b: 2590, light: "day", sunEl: 64, sunAz: 120 }, // he looks down
  { id: 28, a: 2590, b: 2638, light: "day", sunEl: 64 },  // no gap left
  { id: 29, a: 2638, b: 2740, light: "day", sunEl: 64 },  // expanded exactly as planned
  { id: 30, a: 2740, b: 2860, light: "day", sunEl: 60 },  // across the canyon
  { id: 31, a: 2860, b: 2928, light: "day", sunEl: 55, sunAz: 150 }, // steel connections snapping
  { id: 32, a: 2928, b: 2962, light: "day", sunEl: 60 },  // the road buckled
  { id: 33, a: 2962, b: 3002, light: "day", sunEl: 60 },  // the structure twisted
  { id: 34, a: 3002, b: 3140, light: "day", sunEl: 55, sunAz: 110 }, // not safe to drive on
  { id: 35, a: 3140, b: 3285, light: "golden" },          // room for the future
  { id: 36, a: 3285, b: 3376, light: "golden", sunAz: 20, sunEl: 8 }, // cars crossing at sunset
  { id: 37, a: 3376, b: TOTAL, light: "golden", sunAz: 30, sunEl: 8 }, // the last KA-THUNK
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 8, 19: 10, 25: 10, 35: 14 };
export const FLASH_AT = 122;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- people ----------------
export const ENG: V3 = [28.9, DECK, 3.1];    // the engineer, on his deck by the joint
export const BOSS: V3 = [31.6, DECK, 1.7];   // the boss, on the abutment side
export const ENG2: V3 = [29.45, DECK, 2.5], BOSS2: V3 = [30.85, DECK, 2.05]; // two-shot marks (shots 9, 21)
export const FOREMAN: V3 = [32.4, DECK, RZ + 2.6]; // the rival foreman at the rival bridge's east end
export const BOLTS: V3 = [24.0, -1.15, RZ - 3.78]; // splice plate on the rival's outer girder (face toward -z)
export const CRACK: V3 = [30.05, -1.4, RZ - 1.0];  // rock face around the rival deck end (face toward -x)
export const BARRIER_X = 36.5;

// ---------------- cars ----------------
export type Car = { x: number; z: number; dir: 1 | -1; col: number; y: number; pitch: number; roll: number; yaw?: number };
/** a car's wheels cross our joint: front axle at x + dir * 1.35, rear at x - dir * 1.35 (4 m car). Each crossing
 *  is a short down-up jolt (the ka-thunk). */
export const WB = 1.35;
const jolt = (xw: number, dir: number, v: number) => {
  // time since this wheel crossed JX (s): (xw - JX) * dir / v
  const s = ((xw - JX) * dir) / v;
  if (s < 0 || s > 0.3) return 0;
  return -0.07 * Math.sin((s / 0.3) * Math.PI) * Math.exp(-s * 6);
};
type Drive = { f0: number; x0: number; v: number; z: number; dir: 1 | -1; col: number; bridge: "ours" | "rival" | "stop"; stopX?: number };
const carAt = (d: Drive, f: number): Car | null => {
  let x = d.x0 + (d.dir * d.v * (f - d.f0)) / FPS;
  if (d.bridge === "stop") { // brakes to a halt before the barrier
    const xs = d.stopX!, t = (f - d.f0) / FPS, tStop = (2 * Math.abs(xs - d.x0)) / d.v;
    x = t >= tStop ? xs : d.x0 + d.dir * (d.v * t - (d.v * d.v * t * t) / (4 * Math.abs(xs - d.x0)));
  }
  if (Math.abs(x) > 240) return null;
  let y = d.bridge === "rival" ? 0 : 0, pitch = 0;
  if (d.bridge === "ours") {
    const a = jolt(x + d.dir * WB, d.dir, d.v), b = jolt(x - d.dir * WB, d.dir, d.v);
    y = (a + b) * 0.9; pitch = (a - b) * 0.25 * d.dir;
  }
  return { x, z: d.z, dir: d.dir, col: d.col, y, pitch, roll: 0 };
};
const LANE_W = -2.2, LANE_E = 2.2; // westbound (dir -1) lane at z = BZ - 2.2, eastbound at BZ + 2.2
const DRIVES: Record<number, Drive[]> = {
  14: [ // opening day: a queue rolls west across our bridge
    { f0: 1205, x0: 34, v: 8, z: LANE_W, dir: -1, col: 0, bridge: "ours" }, { f0: 1205, x0: 44, v: 8, z: LANE_W, dir: -1, col: 1, bridge: "ours" },
    { f0: 1205, x0: 54, v: 8, z: LANE_W, dir: -1, col: 2, bridge: "ours" }, { f0: 1205, x0: -12, v: 8, z: LANE_E, dir: 1, col: 3, bridge: "ours" },
    { f0: 1205, x0: 64, v: 8, z: LANE_W, dir: -1, col: 4, bridge: "ours" },
  ],
  // the ka-thunk car: front wheels hit the joint on "ka" @1321, rear wheels on "thunk" @1331 (2.7 m in 10 f = 8.1 m/s)
  15: [{ f0: 1321, x0: JX - WB, v: 8.1, z: LANE_E, dir: 1, col: 0, bridge: "ours" }, { f0: 1321, x0: JX - WB - 9, v: 8.1, z: LANE_E, dir: 1, col: 4, bridge: "ours" }],
  16: [{ f0: 1355, x0: 26, v: 7, z: RZ - 2.2, dir: -1, col: 3, bridge: "rival" }, { f0: 1355, x0: -40, v: 7, z: RZ + 2.2, dir: 1, col: 2, bridge: "rival" }],
  19: [{ f0: 1585, x0: 40, v: 7, z: LANE_W, dir: -1, col: 2, bridge: "ours" }, { f0: 1585, x0: -20, v: 7, z: LANE_E, dir: 1, col: 0, bridge: "ours" }],
  22: [{ f0: 2025, x0: 30, v: 6, z: RZ - 2.2, dir: -1, col: 1, bridge: "rival" }],
  30: [{ f0: 2740, x0: 20, v: 6, z: RZ - 2.2, dir: -1, col: 4, bridge: "rival" }],
  34: [{ f0: 3002, x0: 70, v: 9, z: RZ - 2.2, dir: -1, col: 0, bridge: "stop", stopX: BARRIER_X + 4.2 }, { f0: 3020, x0: 90, v: 9, z: RZ - 2.2, dir: -1, col: 2, bridge: "stop", stopX: BARRIER_X + 10.2 }],
  36: [ // sunset: a steady stream both ways over our bridge
    { f0: 3285, x0: 60, v: 8, z: LANE_W, dir: -1, col: 0, bridge: "ours" }, { f0: 3285, x0: 75, v: 8, z: LANE_W, dir: -1, col: 3, bridge: "ours" },
    { f0: 3285, x0: -30, v: 8, z: LANE_E, dir: 1, col: 2, bridge: "ours" }, { f0: 3285, x0: 0, v: 8, z: LANE_E, dir: 1, col: 4, bridge: "ours" },
    { f0: 3285, x0: 46, v: 8, z: LANE_W, dir: -1, col: 1, bridge: "ours" },
  ],
  // last ka-thunk: front axle @3389, rear @3399
  37: [{ f0: 3389, x0: JX - WB, v: 8.1, z: LANE_E, dir: 1, col: 3, bridge: "ours" }, { f0: 3389, x0: 60, v: 8, z: LANE_W, dir: -1, col: 1, bridge: "ours" }],
};
DRIVES[35] = DRIVES[36].filter((d) => d.dir < 0).map((d) => ({ ...d, f0: d.f0 - 145 })); // westbound only: the eastbound lane runs through this lens
export const carsAt = (id: number, f: number): Car[] => (DRIVES[id] ?? []).map((d) => carAt(d, f)).filter((c): c is Car => !!c);

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
const at = (p: V3, dx: number, y: number, dz: number): V3 => [p[0] + dx, y, p[2] + dz];
const head = (p: V3, y = 1.55): V3 => [p[0], y, p[2]];

// 1: low on the abutment looking back along the bridge at the engineer; the joint crosses the bottom of frame
const S1a = (f: number) => dolly([34.6, 1.05, 0.6], [ENG[0] - 0.4, 1.3, ENG[2]], pushK(f, 0, 0.0028), { fov: 40 });
const S1b = (f: number) => dolly([34.0, 1.0, 0.9], [ENG[0] - 0.2, 1.3, ENG[2]], pushK(f, 44, 0.0025, 0.006, 30), { fov: 38, roll: 0.035 }); // "built" @51
// 2: the gap from above, the tape across it; punch in on "too short" @97
const S2a = (f: number) => zoom([31.25, 1.35, -0.45], [JX - 0.05, DECK, 0.75], 40, pushK(f, 74, 0.003, 0.007, 30), { roll: -0.03 });
// 3: the boss, shocked; the engineer soft behind him
const S3a = (f: number) => dolly([35.4, 1.72, -0.7], head(BOSS, 1.62), pushK(f, 122, 0.0025), { fov: 38 });
const S3b = (f: number) => dolly([34.7, 1.68, -0.2], head(BOSS, 1.66), pushK(f, 160, 0.003, 0.006, 30), { fov: 36, roll: 0.04 }); // "lost his mind" @165
// 4: aerial down the canyon, both bridges growing; glide lower toward ours for "highway contract" @394
const S4a = (f: number) => dolly([-70, 62, 70], [5, -6, -45], pushK(f, 212, 0.0012), { fov: 46 });
const S4b = (f: number) => dolly([-58, 38, 52], [10, -4, -30], pushK(f, 330, 0.0015), { fov: 44, roll: -0.02 });
const S4c = (f: number) => dolly([92, 26, 34], [36, 0, -4], pushK(f, 390, 0.002, 0.005, 30), { fov: 40 });
// 5: the rival foreman, smug, at his bridge end ("played it safe" @457)
const S5a = (f: number) => dolly([37.4, 1.75, RZ - 3.0], head(FOREMAN, 1.6), pushK(f, 430, 0.0025), { fov: 40 });
const S5b = (f: number) => dolly([36.3, 1.7, RZ - 1.6], head(FOREMAN, 1.6), pushK(f, 488, 0.0025, 0.005, 30), { fov: 38, roll: -0.035 }); // "perfectly" @515
// 6: under the rival deck: its end jammed into the rock ("tightly" @571, "rock" @605)
const S6a = (f: number) => dolly([14.5, -5.5, RZ - 17], [29.0, -0.8, RZ - 1.0], pushK(f, 541, 0.0025), { fov: 42 });
const S6b = (f: number) => dolly([19.5, -3.6, RZ - 11.5], [29.4, -0.7, RZ - 1.6], pushK(f, 566, 0.003, 0.006, 30), { fov: 40, roll: 0.04 });
// 7: the engineer, a knowing smile ("strange" @670)
const S7a = (f: number) => dolly([26.0, 1.62, 1.0], head(ENG, 1.5), pushK(f, 625, 0.0028, 0.006, 30), { fov: 38 });
// 8: the gap from straight above ("six inch gap" @710-721)
const S8a = (f: number) => zoom([31.0, 2.6, 0.2], [JX, DECK, 1.35], 38, pushK(f, 697, 0.0025, 0.006, 30), { roll: 0.03 });
// 9: two-shot across the road: the boss explodes ("serious" @812, "thing" @895)
const MID9: V3 = [(ENG2[0] + BOSS2[0]) / 2, 1.45, (ENG2[2] + BOSS2[2]) / 2];
const S9a = (f: number) => dolly([MID9[0] - 0.4, 1.5, -4.6], MID9, pushK(f, 760, 0.0022), { fov: 40 });
const S9b = (f: number) => dolly([BOSS2[0] - 0.9, 1.6, -2.0], head(BOSS2, 1.62), pushK(f, 806, 0.003, 0.007, 30), { fov: 38, roll: -0.045 });
const S9c = (f: number) => dolly([MID9[0] - 0.2, 1.45, -3.9], MID9, pushK(f, 845, 0.0025, 0.005, 40), { fov: 40, roll: 0.03 }); // "cars" @848
// 10: the engineer, calm: "had a plan" @953
const S10a = (f: number) => dolly([26.6, 1.62, 0.9], head(ENG, 1.52), pushK(f, 920, 0.003, 0.006, 30), { fov: 36, roll: 0.03 });
// 11: comb plates lowered in (low over the joint), then the teeth from above ("teeth" @1070, "sliding" @1078)
const S11a = (f: number) => dolly([28.0, 1.05, -1.9], [JX + 0.1, 0.25, 0.4], pushK(f, 968, 0.0025), { fov: 42 });
const S11b = (f: number) => zoom([30.35, 1.95, -0.65], [JX, DECK, 0.55], 36, pushK(f, 1058, 0.0025, 0.005, 30), { roll: -0.03 });
// 12: the boss hated it
const S12a = (f: number) => dolly([34.9, 1.7, -0.5], head(BOSS, 1.64), pushK(f, 1125, 0.004, 0.008, 25), { fov: 34 });
// 13: the newspaper spins in over the bridge (the bridge soft behind)
const S13a = (f: number) => dolly([48, 3.6, -16], [22, 0.6, 0], pushK(f, 1160, 0.002), { fov: 40 });
// 14: opening day from the east rim, cars rolling on (bunting on the rails)
const S14a = (f: number) => dolly([47, 5.2, -15.5], [14, -1, 0], pushK(f, 1205, 0.0018), { fov: 42 });
const S14b = (f: number) => dolly([42, 3.2, -11.0], [24, 0.2, 0], pushK(f, 1255, 0.002, 0.004, 30), { fov: 40, roll: 0.02 }); // "every car" @1260
// 15: low at the joint, the wheels hit it: KA @1321, THUNK @1331
const S15a = (f: number) => zoom([44.5, 1.1, 3.7], [29.5, 0.6, 2.2], 30, pushK(f, 1300, 0.0025), { roll: 0.03 });
// 16: the rival bridge, a car gliding over it: drone alongside
const S16a = (f: number) => { const x = 26 - 7 * T(f - 1355); return dolly([x + 5, 3.4, RZ - 16], [x - 1, 0.7, RZ - 2.2], pushK(f, 1355, 0.0015), { fov: 40 }); };
const S16b = (f: number) => { const x = 26 - 7 * T(f - 1355); return dolly([x + 3, 2.4, RZ - 12], [x - 2, 0.8, RZ - 2.2], pushK(f, 1420, 0.002), { fov: 38, roll: -0.02 }); };
// 17: the foreman with a trophy ("awards" @1466)
const S17a = (f: number) => dolly([36.6, 1.6, RZ - 1.6], head(FOREMAN, 1.75), pushK(f, 1450, 0.0035, 0.007, 25), { fov: 38, roll: 0.035 });
// 18: underneath the rival: girders pressed into the rock ("underneath" @1548)
const S18a = (f: number) => dolly([15.5, -9.5, RZ + 12], [29.4, -1.0, RZ + 1.5], pushK(f, 1492, 0.003, 0.005, 40), { fov: 44, roll: -0.03 });
// 19: summer: our bridge baking under a high sun ("heat" @1669)
const S19a = (f: number) => dolly([56, 10, 27], [14, -2, 0], pushK(f, 1585, 0.0018), { fov: 40 });
const S19b = (f: number) => dolly([48, 7, 20], [18, -1, 0], pushK(f, 1640, 0.0022, 0.004, 30), { fov: 38, roll: 0.02 });
// 20: the joint from above, the months flip by: April @1698, May @1769, June @1822, two fingers @1848
const S20a = (f: number) => zoom([30.9, 3.3, -0.7], [JX + 0.2, DECK, 1.0], 40, pushK(f, 1690, 0.0012));
const S20b = (f: number) => zoom([30.6, 2.4, 0.0], [JX, DECK, 1.0], 38, pushK(f, 1840, 0.003, 0.006, 30), { roll: 0.03 });
// 21: the boss celebrates; the engineer stays calm ("See?" @1951)
const S21a = (f: number) => dolly([MID9[0] - 0.6, 1.5, -4.2], MID9, pushK(f, 1895, 0.0022), { fov: 40 });
const S21b = (f: number) => dolly([BOSS2[0] - 0.7, 1.6, -2.1], head(BOSS2, 1.66), pushK(f, 1948, 0.003, 0.006, 30), { fov: 38, roll: 0.035 });
// 22: across the canyon from our deck: the rival bridge on a long lens ("noises" @2131)
const S22a = (f: number) => zoom([20, 1.7, -5.2], [6, -1.5, RZ], 24, pushK(f, 2025, 0.0015));
const S22b = (f: number) => zoom([20, 1.7, -5.2], [10, -1.5, RZ], 16, pushK(f, 2108, 0.002, 0.004, 30), { roll: -0.02 });
// 23: creak at the girder splice (@2170), then the bolts tighten (@2201)
const S23a = (f: number) => dolly([BOLTS[0] - 1.6, -0.6, BOLTS[2] - 3.4], [BOLTS[0], BOLTS[1], BOLTS[2]], pushK(f, 2160, 0.003, 0.006, 30), { fov: 40, roll: 0.03 });
const S23b = (f: number) => dolly([BOLTS[0] - 0.8, -0.95, BOLTS[2] - 2.4], [BOLTS[0], BOLTS[1], BOLTS[2]], pushK(f, 2192, 0.003, 0.006, 30), { fov: 36, roll: -0.03 });
// 24: the deck end shoving at the rock, cracks spreading ("pushed" @2296)
const S24a = (f: number) => dolly([19.5, -5.0, RZ - 13.5], [29.4, -2.0, RZ - 2.5], pushK(f, 2225, 0.0022), { fov: 42 });
const S24b = (f: number) => dolly([22.0, -4.2, RZ - 10.5], [29.4, -2.0, RZ - 2.5], pushK(f, 2290, 0.003, 0.007, 30), { fov: 40, roll: 0.04 });
// 25: the hottest day: low on the road, the sun blazing over the canyon ("hottest" @2374)
const S25a = (f: number) => zoom([44, 0.9, 7], [22, 13, -5], 50, pushK(f, 2355, 0.0025, 0.005, 30));
// 26: the boss pushes a barrow of wet concrete to the joint ("concrete" @2447, "gap" @2526)
const XB = (f: number) => 40.5 - 7.0 * smooth((f - 2420) / 110);
export const bossWalkX = XB;
const S26a = (f: number) => { const x = XB(f); return dolly([x + 1.4, 1.5, -5.4], [x - 0.5, 1.0, 1.55], pushK(f, 2420, 0.0015), { fov: 46 }); };
// 27: he looks down: from the road, up at his face ("looked down" @2559)
const S27a = (f: number) => dolly([29.4, 0.55, -1.7], [BOSS[0] + 0.1, 1.5, BOSS[2]], pushK(f, 2550, 0.003, 0.006, 30), { fov: 42, roll: -0.035 });
// 28: the joint from above: no gap ("no gap" @2598)
const S28a = (f: number) => zoom([30.9, 3.0, -0.6], [JX + 0.2, DECK, 1.0], 40, pushK(f, 2590, 0.003, 0.007, 30), { roll: 0.025 });
// 29: the engineer, content ("expanded" @2674, "planned" @2708)
const S29a = (f: number) => dolly([26.2, 1.6, 0.9], head(ENG, 1.5), pushK(f, 2638, 0.0025, 0.005, 40), { fov: 38 });
// 30: across the canyon: the rival bridge, wide, straining
const S30a = (f: number) => dolly([-44, 9, -42], [2, -3, RZ], pushK(f, 2740, 0.0018), { fov: 42 });
const S30b = (f: number) => dolly([-30, 5, -58], [4, -2, RZ], pushK(f, 2800, 0.002, 0.004, 30), { fov: 40, roll: 0.02 }); // "pressure" @2836
// 31: the splice: bolts shear and fly ("snapping" @2902)
const S31a = (f: number) => dolly([BOLTS[0] - 0.9, -0.85, BOLTS[2] - 2.6], [BOLTS[0], BOLTS[1], BOLTS[2]], pushK(f, 2860, 0.003, 0.006, 30), { fov: 40 });
// 32: on the rival deck, low: the road humps up ("buckled" @2941)
const S32a = (f: number) => zoom([41, 1.3, RZ - 2.4], [4, 1.6, RZ - 0.4], 30, pushK(f, 2928, 0.003));
// 33: wide from below the rims: the whole structure twists ("twisted" @2980)
const S33a = (f: number) => dolly([6, -22, RZ - 44], [0, -4, RZ], pushK(f, 2962, 0.003), { fov: 44, roll: -0.03 });
// 34: closed: barrier, stopped cars, the foreman dazed ("anymore" @3115)
const S34a = (f: number) => dolly([45.5, 1.7, RZ - 7.5], [33.0, 1.3, RZ + 0.5], pushK(f, 3002, 0.0018), { fov: 42 });
const S34b = (f: number) => dolly([38.4, 1.65, RZ - 2.8], head(FOREMAN, 1.6), pushK(f, 3070, 0.003, 0.005, 30), { fov: 38, roll: 0.03 });
// 35: golden hour: the engineer at his joint ("room for the future" @3238)
const S35a = (f: number) => dolly([25.9, 1.55, 0.6], head(ENG, 1.55), pushK(f, 3140, 0.002), { fov: 40 });
const S35b = (f: number) => dolly([26.6, 1.58, 1.3], head(ENG, 1.55), pushK(f, 3230, 0.003, 0.006, 30), { fov: 38, roll: 0.03 });
// 36: sunset: cars streaming over our bridge, the canyon glowing
const S36a = (f: number) => dolly([62, 8, -26], [8, -2, 0], pushK(f, 3285, 0.0018), { fov: 42 });
// 37: the last ka-thunk (@3389/@3399), then ease up and back over the canyon
const S37a = (f: number) => zoom([44.5, 1.1, 3.7], [29.5, 0.6, 2.2], 30, pushK(f, 3376, 0.0025), { roll: -0.03 });
const S37b = (f: number): Shot => {
  const u = glide((f - 3408) / 40);
  return { pos: [44.5 + 6 * u, 1.1 + 6 * u, 3.7 - 12 * u], look: [29.5 - 14 * u, 0.6, 2.2 - 2.2 * u], fov: 30 + 14 * u, roll: -0.03 * (1 - u) };
};

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 44, dur: 26, s: S1b }],
  2: [{ f: 74, s: S2a }],
  3: [{ f: 122, s: S3a }, { f: 160, dur: 24, s: S3b }],
  4: [{ f: 212, s: S4a }, { f: 330, dur: 40, s: S4b }, { f: 390, cut: true, s: S4c }],
  5: [{ f: 430, s: S5a }, { f: 488, dur: 28, s: S5b }],
  6: [{ f: 541, s: S6a }, { f: 566, dur: 26, s: S6b }],
  7: [{ f: 625, s: S7a }],
  8: [{ f: 697, s: S8a }],
  9: [{ f: 760, s: S9a }, { f: 806, cut: true, s: S9b }, { f: 845, cut: true, s: S9c }],
  10: [{ f: 920, s: S10a }],
  11: [{ f: 968, s: S11a }, { f: 1058, cut: true, s: S11b }],
  12: [{ f: 1125, s: S12a }],
  13: [{ f: 1160, s: S13a }],
  14: [{ f: 1205, s: S14a }, { f: 1255, dur: 30, s: S14b }],
  15: [{ f: 1300, s: S15a }],
  16: [{ f: 1355, s: S16a }, { f: 1420, dur: 26, s: S16b }],
  17: [{ f: 1450, s: S17a }],
  18: [{ f: 1492, s: S18a }],
  19: [{ f: 1585, s: S19a }, { f: 1640, dur: 30, s: S19b }],
  20: [{ f: 1690, s: S20a }, { f: 1840, dur: 22, s: S20b }],
  21: [{ f: 1895, s: S21a }, { f: 1948, cut: true, s: S21b }],
  22: [{ f: 2025, s: S22a }, { f: 2108, dur: 24, s: S22b }],
  23: [{ f: 2160, s: S23a }, { f: 2192, cut: true, s: S23b }],
  24: [{ f: 2225, s: S24a }, { f: 2290, dur: 24, s: S24b }],
  25: [{ f: 2355, s: S25a }],
  26: [{ f: 2420, s: S26a }],
  27: [{ f: 2550, s: S27a }],
  28: [{ f: 2590, s: S28a }],
  29: [{ f: 2638, s: S29a }],
  30: [{ f: 2740, s: S30a }, { f: 2800, dur: 34, s: S30b }],
  31: [{ f: 2860, s: S31a }],
  32: [{ f: 2928, s: S32a }],
  33: [{ f: 2962, s: S33a }],
  34: [{ f: 3002, s: S34a }, { f: 3070, cut: true, s: S34b }],
  35: [{ f: 3140, s: S35a }, { f: 3230, dur: 26, s: S35b }],
  36: [{ f: 3285, s: S36a }],
  37: [{ f: 3376, s: S37a }, { f: 3408, cut: true, s: S37b }],
};
void rolled;

// impact kicks: offset flips sign every frame, decays over 7 f
const KICKS: [number, number][] = [
  [812, 0.5], [895, 0.4], // boss yells
  [1321, 1.0], [1331, 0.8], // ka-thunk
  [2170, 0.3], [2201, 0.35], [2296, 0.6], // creak, bolts, push
  ...SNAP_F.map((f, i): [number, number] => [f, 0.7 + 0.15 * i]), [BUCKLE_F + 3, 1.6], [TWIST_F + 3, 1.3],
  [3389, 0.9], [3399, 0.7],
];
export const kickAt = (f: number) => {
  let a = 0;
  for (const [f0, g] of KICKS) {
    const n = Math.floor(f - f0 + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const eyes = (p: V3, y = 1.6) => () => [p[0], y, p[2]] as V3;
export const DOF: Dof[] = [
  { f: 0, cInf: 11, focus: eyes(ENG, 1.55) },
  { f: 74, cInf: 14, focus: () => [JX, DECK, 0.75] },
  { f: 122, cInf: 12, focus: eyes(BOSS, 1.65) },
  { f: 212, cInf: 0 },
  { f: 430, cInf: 11, focus: eyes(FOREMAN) },
  { f: 541, cInf: 0 },
  { f: 625, cInf: 12, focus: eyes(ENG, 1.55) },
  { f: 697, cInf: 13, focus: () => [JX, DECK, 1.35] },
  { f: 760, cInf: 9, focus: () => MID9 },
  { f: 806, cInf: 12, focus: eyes(BOSS2, 1.65) },
  { f: 845, cInf: 9, focus: () => MID9 },
  { f: 920, cInf: 12, focus: eyes(ENG, 1.55) },
  { f: 968, cInf: 12, focus: () => [JX, 0.2, 0.4] },
  { f: 1058, cInf: 13, focus: () => [JX, DECK, 0.55] },
  { f: 1125, cInf: 13, focus: eyes(BOSS, 1.65) },
  { f: 1160, cInf: 15, focus: () => [45.6, 3.2, -14.8] }, // the newspaper, close to the lens
  { f: 1205, cInf: 0 },
  { f: 1300, cInf: 10, focus: () => [JX, 0.5, 2.2] },
  { f: 1355, cInf: 0 },
  { f: 1450, cInf: 12, focus: eyes(FOREMAN, 1.7) },
  { f: 1492, cInf: 0 },
  { f: 1690, cInf: 12, focus: () => [JX, DECK, 1.05] },
  { f: 1895, cInf: 9, focus: () => MID9 },
  { f: 1948, cInf: 12, focus: eyes(BOSS2, 1.65) },
  { f: 2025, cInf: 7, focus: () => [6, -1.5, RZ] },
  { f: 2160, cInf: 12, focus: () => BOLTS },
  { f: 2225, cInf: 6, focus: () => [30, -1.0, RZ - 1.2] },
  { f: 2355, cInf: 0 },
  { f: 2420, cInf: 8, focus: () => [bossWalkX(2480) - 1, 1.2, 0] },
  { f: 2550, cInf: 12, focus: eyes(BOSS, 1.7) },
  { f: 2590, cInf: 13, focus: () => [JX, DECK, 1.0] },
  { f: 2638, cInf: 12, focus: eyes(ENG, 1.5) },
  { f: 2740, cInf: 0 },
  { f: 2860, cInf: 12, focus: () => BOLTS },
  { f: 2928, cInf: 0 },
  { f: 3002, cInf: 6, focus: () => [36, 1.2, RZ] },
  { f: 3070, cInf: 11, focus: eyes(FOREMAN) },
  { f: 3140, cInf: 9, focus: eyes(ENG, 1.55) },
  { f: 3285, cInf: 0 },
  { f: 3376, cInf: 9, focus: () => [JX, 0.5, 2.2] },
  { f: 3408, dur: 40, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects (cartoon vegetation names from build.ts): visible while a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
