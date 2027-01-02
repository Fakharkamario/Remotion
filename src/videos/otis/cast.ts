// The cast and every flat drawn effect of the crash-truck short, as lit camera-facing cards (canvas pool, blinks, contact
// shadows from the bridge short's engine; the staging per shot is this film's own). "You" = the user's Narrator (narrator.ts).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, DOUBTER, ROBE, AXEMAN, SERVANT, yorker, fxShadow, fxContact, fxStars, fxSmoke, fxSparks, fxArrow, fxHat, fxScream, fxSplinter,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import { narrator } from "./narrator";
import { FPS, D0, V3, clamp01, smooth, ramp, S, B, State, at, talking, p0 } from "./story";
import type { Light } from "./lights";
import { DECK_Y, Hoist, CROSS, RAIL_X, WH, FH, stairAt } from "./rigs";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; pitch?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; op?: number; mirror?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: Light = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string; me?: boolean };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (who.me ? narrator(p, f2) : view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<Light, [number, number, number]> = { night: [0.22, 0.23, 0.36], day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME !== "golden") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- staging by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const FV = { side: false, mirror: false };
const ME: Who = { i: 2, o: SERVANT, okey: "me", me: true }, DOUBT: Who = { i: 4, o: DOUBTER, okey: "doubt" }, RICH: Who = { i: 4, o: ROBE, okey: "robe" }, AXE: Who = { i: 6, o: AXEMAN, okey: "axe" }, SERV: Who = { i: 9, o: SERVANT, okey: "serv" };
const FOLK = Array.from({ length: 24 }, (_, v): Who => ({ i: 30 + v, o: yorker(v), okey: `y${v}` }));
const A = (...l: [number[], number[]]) => l;
const ARMS = {
  hips: A([26, 30, 6, 56], [26, 30, 6, 56]), droop: A([8, 42, 9, 84], [8, 42, 9, 84]), fear: A([24, 4, 14, -34], [24, 4, 14, -34]), cheer1: A([22, -22, 30, -70], [22, -22, 30, -70]), cheer2: A([26, -14, 40, -56], [26, -14, 40, -56]),
  offer: A([14, 36, 12, 70], [26, 18, 56, 14]), open: A([26, 18, 54, 20], [26, 18, 54, 20]), heart: A([14, 36, 10, 70], [20, 30, -24, 22]), cross: A([20, 34, -38, 30], [20, 30, -36, 38]), chin: A([20, 34, -36, 34], [18, 36, -18, 4]), point: A([14, 36, 10, 74], [22, -18, 34, -62]), lap: A([12, 34, 6, 66], [12, 34, 6, 66]),
};
const OT: FrontOpts = { fit: "otis" };
const fxp = (out: Stage, key: string, c: number | [number, number], draw: (p: Pen) => void, p: V3, w: number, h = w, o: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw: typeof c === "number" ? c : c[0], ch: typeof c === "number" ? c : c[1], draw, x: p[0], y: p[1], z: p[2], w, h, ...o });
const stand = (cam: CamInfo, out: Stage, who: Who, x: number, y: number, z: number, fo: FrontOpts, sc = 1) => { const p = person(cam, who, x, y, z, FV, { mode: "stand", ...fo }, {}, sc); out.places.push(p); blob(out, x, y, z, sc); return p; };
const walker = (cam: CamInfo, out: Stage, who: Who, x: number, y: number, z: number, dir: number, e: Expr, t: number, step = 1.3) => {
  const v = viewOf(cam, x, z, dir, 0), phase = q((((x * dir) / step) % 1 + 1) % 1, 48);
  if (who.o.dress) out.places.push(person(cam, who, x, y, z, FV, { mode: "stroll", phase: q(phase, 16), expr: e, facing: (dir * cam.right.x > 0 ? 1 : -1), look: dir * cam.right.x > 0 ? 1 : -1, blink: lidAt(t, who.i) }, {}));
  else out.places.push(person(cam, who, x, y, z, { ...v, side: true }, { mode: "stroll", phase, expr: e }, { mode: "march", phase, expr: e, stride: 0.81 * v.fs, blink: lidAt(t, who.i) }));
  blob(out, x, y, z);
};

type Mood = "watch" | "wow" | "scream" | "cheer";
const SEATS: [number, number, number][] = (() => {
  const l: [number, number, number][] = [];
  for (let r = 0; r < 6; r++) { const R = 4.1 + r * 1.05, n = 9 + r * 2; for (let i = 0; i < n; i++) { const a = Math.PI * (0.06 + (0.88 * (i + (r % 2 ? 0.5 : 0))) / (n - 0.5)), x = R * 1.02 * Math.cos(a) + 0.3 * (hh(i, r) - 0.5), z = 0.5 + R * Math.sin(a) + 0.3 * (hh(i, r + 9) - 0.5); if (Math.abs(x) < 6.5) l.push([x, 0, z]); } }
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) l.push([s * (7.45 + 0.3 * hh(i, 3)), 5, -14 + i * 1.75 + 0.5 * hh(i, 5)]);
  for (let i = 0; i < 16; i++) l.push([-5.6 + 11.2 * hh(i, 41), 0, -3.6 - 9 * hh(i, 43)]); // visitors behind the shaft
  return l;
})();
const crowd = (cam: CamInfo, out: Stage, f: number, mood: Mood, o: { near?: number; aisle?: number; pitch?: number; lag?: number } = {}) => {
  const t = f / FPS;
  SEATS.forEach(([x, y, z], i) => {
    const dx = x - cam.pos.x, dz = z - cam.pos.z, d = Math.hypot(dx, dz, (y + 1.2 - cam.pos.y)); if (d < (o.near ?? 2.2)) return; if (o.aisle && y === 0 && Math.abs(x) < o.aisle) return;
    const l = Math.hypot(x, z) || 1, back = (-dx * -x + -dz * -z) / (l * (Math.hypot(dx, dz) || 1)) < -0.12, side = -(x * cam.right.x + z * cam.right.z), face = Math.abs(side) < 1.2 ? 0 : side > 0 ? 1 : -1, v = i % 24, k = Math.floor((f + 5 * (i % 5)) / 5) % 2, go = mood !== "cheer" && mood !== "scream" ? 1 : ramp(f, (o.lag ?? 0) + 7 * hh(i, 17), (o.lag ?? 0) + 7 * hh(i, 17) + 1) ;
    const E: Record<Mood, Expr[]> = { watch: ["neutral", "smile", "flat", "ask", "smile", "neutral"], wow: ["smile", "shock", "nervous", "smile"], scream: ["shock", "shout", "shock", "pained", "shock"], cheer: ["laugh", "grin", "relief_open", "laugh"] };
    const act = go >= 1 ? mood : "watch", es = E[act], fo: FrontOpts = { mode: "stand", expr: back ? "neutral" : es[i % es.length], facing: face as -1 | 0 | 1, look: face, back, arms: act === "cheer" ? (k ? ARMS.cheer1 : ARMS.cheer2) : act === "scream" ? (i % 3 ? ARMS.fear : ARMS.cheer2) : i % 7 === 3 ? ARMS.chin : undefined, blink: back ? 0 : lidAt(t, i % 5) };
    const hop = act === "cheer" ? 0.16 * Math.abs(Math.sin(t * 9 + i)) : act === "scream" ? 0.05 * Math.abs(Math.sin(t * 22 + i * 2)) : 0;
    const p = person(cam, FOLK[v], x, y + hop, z, FV, fo, {}, 0.94 + 0.1 * hh(i, 21)); p.roll = (act === "cheer" ? 0.07 : 0.022) * Math.sin(t * (act === "cheer" ? 9 : 1.6) + i * 1.7); p.pitch = o.pitch; out.places.push(p);
    if (d < 22) blob(out, x, y, z, 1, 0.9);
  });
};
/** Otis on the platform at height y */
const aboard = (cam: CamInfo, out: Stage, y: number, fo: FrontOpts, x = -0.12, z = 0.3) => { const p = person(cam, ME, x, y, z, FV, { mode: "stand", ...OT, hat: true, ...fo }, {}); out.places.push(p); blob(out, x, y, z); return p; };
/** the man on the scaffold; swing 0 = axe over the shoulder, 1 = through the rope */
const axeman = (cam: CamInfo, out: Stage, f: number, swing: number, e: Expr, look = -1) => { const p = person(cam, AXE, 0.62, DECK_Y, 0.55, FV, { mode: "stand", hold: "axe", axe: q(-32 - 152 * swing, 0.5), grip: [q(12 - 20 * swing, 1), q(32 - 2 * swing, 1)], expr: e, look, facing: -1, tilt: q(6 - 14 * swing, 2), blink: lidAt(f / FPS, 6) }, {}); out.places.push(p); blob(out, 0.62, DECK_Y, 0.55); return p; };
const dust = (out: Stage, n: number, p: V3, k: number, lit = "#ecd2a4", dark = "#b58a62") => { const t = n / FPS; for (let i = 0; i < 16; i++) { const u = q(clamp01(t / (0.75 + 0.5 * hh(i, 6)) - 0.01 * i), 16), a = (i / 16) * 6.28; if (u <= 0 || u >= 1) continue; fxp(out, `dst${lit}${u}`, 300, (c) => fxSmoke(c, u, lit, dark), [p[0] + Math.cos(a) * k * (0.5 + 1.6 * u), p[1] + 0.3 + 0.8 * hh(i, 7) * k + 0.9 * u, p[2] + 0.9 + 0.9 * Math.sin(a) * (0.5 + u)], (0.8 + 0.9 * u) * k); } };
const splinters = (out: Stage, n: number, p: V3, N = 22, k = 1) => { const t = n / FPS; for (let i = 0; i < N; i++) { const a = hh(i, 1) * 6.28, y = p[1] + (2.6 + 5 * hh(i, 2)) * k * t - 4.9 * t * t, sp = (1 + 4 * hh(i, 3)) * k; if (y < 0.1 || t > 1.6) continue; fxp(out, `spl${i % 6}`, 200, (c) => fxSplinter(c, i % 6), [p[0] + Math.cos(a) * sp * t, y, p[2] + 0.9 + Math.sin(a) * sp * t * 0.6], (0.22 + 0.3 * hh(i, 4)) * k, undefined, { rot: 14 * t * (hh(i, 5) - 0.5) + i }); } };

/** everything with a face, plus the drawn effects, in shot k at frame f */
export const stage = (k: string, f: number, st: State, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = S(k), t = f / FPS, n = f - s.a, y = st.hoist?.y ?? 0;
  LNAME = s.light; findSun(cam, SUN);
  const lid = lidAt(t, 2), trem = (amp: number) => q(amp * (f % 2 ? 0.5 : -0.5), 4);
  const street = (...skip: number[]) => { // passers-by on both pavements
    const W: [number, number, number, number][] = [[3, -9, -1.0, 1], [5, 14, -3.3, -1], [8, 20, 1.6, -1], [10, -14, 4.6, 1], [14, 8, 5.2, 1], [15, 24, 4.0, -1], [17, -5, 8.6, 1], [20, 30, -3.6, -1], [21, 16, 8.4, 1], [2, -22, -3.0, 1]];
    W.forEach(([v, x0, z, d], i) => { if (!skip.includes(i)) walker(cam, out, FOLK[v], x0 + d * 1.25 * ((f - 60) / FPS), z < -2.2 || z > 7 ? 0.16 : 0, z, d, i % 2 ? "neutral" : "smile", t); });
  };
  switch (k) {
    case "hook": {
      aboard(cam, out, y, { expr: "sly", arms: ARMS.point, pointing: true, blink: lid, look: 1, facing: 1, headTilt: q(4 + 1.5 * Math.sin(t * 3), 2) }); axeman(cam, out, f, 0.03 + 0.03 * Math.sin(t * 3), "nervous"); crowd(cam, out, f, "wow"); break;
    }
    case "hookrope": axeman(cam, out, f, 0.1 + 0.04 * Math.sin(t * 6), "nervous"); crowd(cam, out, f, "wow"); break;
    case "hookdown": { const p = aboard(cam, out, y, { expr: "smile", arms: ARMS.hips, blink: lid }); p.pitch = 0.62; axeman(cam, out, f, 0.3, "nervous").pitch = 0.2; crowd(cam, out, f, "wow", { pitch: 0.75 }); break; }
    case "street": street(0, 9); stand(cam, out, ME, -0.9, 0.16, -2.35, { ...OT, hat: true, expr: "smile", arms: ARMS.offer }); break;
    case "stall": { const g = smooth(ramp(f, at(1, "sells") - 6, at(1, "sells") + 2)); street(0); stand(cam, out, ME, -2.45, 0.16, -2.6, { ...OT, hat: true, expr: g > 0.5 ? "grin" : "smile", blink: lidAt(t, 2, [at(1, "sells") / FPS]), arms: A([14, 36, q(10 + 30 * g, 1), q(70 - 56 * g, 1)], [q(14 + 10 * g, 1), q(36 - 16 * g, 1), q(12 + 42 * g, 1), q(70 - 54 * g, 1)]), tilt: q(2.5 * Math.sin(t * 5), 1) }); break; }
    case "tries": {
      const o = Math.floor(n / 8) % 2; stand(cam, out, ME, -2.7, 0.16, -2.6, { ...OT, hat: true, expr: n % 10 < 5 ? "talk" : "smile", arms: o ? ARMS.open : ARMS.offer, look: 1, blink: lid, tilt: o ? 3 : -2 });
      walker(cam, out, FOLK[3], -4.2 + 1.7 * (n / FPS), 0, -1.1, 1, "flat", t); walker(cam, out, FOLK[7], 0.8 - 1.5 * (n / FPS), 0, -0.6, -1, "ask", t); street(0, 1); break;
    }
    case "nobody": {
      const sad = f > at(2, "ride") - 3; walker(cam, out, FOLK[9], -4.1 + 2.6 * (n / FPS), 0, -1.5, 1, "stern", t, 1.5); walker(cam, out, FOLK[12], -0.4 - 2.9 * (n / FPS), 0, -1.9, -1, "nervous", t, 1.5);
      stand(cam, out, ME, -2.45, 0.16, -2.7, { ...OT, hat: true, expr: sad ? "nervous" : "smile", arms: sad ? ARMS.droop : ARMS.open, blink: lidAt(t, 2, [(at(2, "ride") - 1) / FPS]), look: n % 24 < 12 ? 1 : -1, headTilt: sad ? 7 : 0 }); street(0, 1); break;
    }
    case "fray": if (f >= B.snap1) { fxp(out, `spk${q((f - B.snap1) / 9, 9)}`, 400, (c) => fxSparks(c, clamp01((f - B.snap1) / 9)), [WH.x, WH.top - 1.0, WH.z + 0.3], f - B.snap1 < 9 ? 1.3 : 0.001); } break;
    case "fall": {
      const g = f > B.fall - 4, h = f - B.smash; for (const [x, z, v, d] of [[5.9, -2.2, 5, -1], [7.9, -2.1, 2, 1]] as const) { const r = smooth(ramp(f, B.fall, B.smash + 6)); stand(cam, out, FOLK[v], x + d * 0.8 * r, 0.16 + 0.35 * Math.sin(Math.PI * r), z + 0.4 * r, { expr: g ? "shock" : "neutral", arms: g ? ARMS.fear : undefined, facing: -d as -1 | 1, look: -d, tilt: q(d * 11 * r, 1) }); }
      if (h >= 0) { dust(out, h, [WH.x, 0.16, WH.z], 1.5); splinters(out, h, [WH.x, 0.9, WH.z], 30, 1.25); } break;
    }
    case "swear": { const o = f > at(4, "different") - 3; stand(cam, out, ME, -2.9, 0.16, -2.7, { ...OT, hat: true, expr: o ? "grin" : "talk", arms: o ? ARMS.open : ARMS.heart, look: 1, facing: 1, blink: lid, tilt: q(2 * Math.sin(t * 6), 1) }); const p = stand(cam, out, DOUBT, -2.86, 0, -0.95, { back: true, headTilt: q(4 * Math.sin(t * 2.6), 1) }); p.mirror = true; street(0, 1); break; }
    case "buyers": {
      const E: Expr[] = ["ask", "flat", "stern"]; ([[DOUBT, -1.35, 0.25], [FOLK[7], -2.5, 0.75], [FOLK[14], -0.3, 0.85], [FOLK[3], -3.3, 1.5], [FOLK[11], 0.6, 1.6]] as [Who, number, number][]).forEach(([w, x, z], i) => stand(cam, out, w, x, 0, z, { expr: E[i % 3], arms: [ARMS.chin, ARMS.hips, ARMS.cross, ARMS.chin, undefined][i], look: -1, facing: i === 0 ? 0 : -1, blink: lidAt(t, 50 + i), headTilt: q((i % 2 ? -5 : 5) * smooth(ramp(n, 4 + i * 4, 12 + i * 4)), 1) })); street(0, 1); break;
    }
    case "doubt": { const sp = talking(5, f) && Math.floor(f / 3) % 2 === 0; stand(cam, out, DOUBT, -1.3, 0, 0.3, { expr: sp ? "askO" : "ask", arms: ARMS.chin, blink: 0, tilt: q(5 * smooth(ramp(n, 0, 8)), 1), headTilt: q(6 * smooth(ramp(n, 2, 12)), 1) }); stand(cam, out, FOLK[7], -2.5, 0, 0.9, { expr: "ask", arms: ARMS.hips }); stand(cam, out, FOLK[14], -0.2, 0, 1.0, { expr: "stern", arms: ARMS.cross }); break; }
    case "stops": { const a = f >= B.stopTalk, b = f > B.stopTalk + 13; stand(cam, out, ME, -2.7, 0.16, -2.7, { ...OT, hat: true, expr: b ? "sly" : a ? "flat" : "talk", arms: a ? (b ? ARMS.hips : ARMS.droop) : ARMS.open, blink: lidAt(t, 2, [B.stopTalk / FPS, (B.stopTalk + 13) / FPS]), headTilt: b ? -5 : 0 }); break; }
    case "hall": case "crowd": aboard(cam, out, y, { expr: "smile", arms: ARMS.hips, blink: lid }); crowd(cam, out, f, k === "hall" ? "watch" : "wow", { near: k === "hall" ? 3 : 2.7 }); break;
    case "climb": { const up = f > B.lift; aboard(cam, out, y, { expr: up ? "grin" : "smile", arms: up ? ARMS.offer : ARMS.hips, blink: lid, look: up ? 0 : 1 }); crowd(cam, out, f, "wow", { aisle: 2.6 }); break; }
    case "high": { aboard(cam, out, y, { expr: "smile", arms: ARMS.hips, blink: lid }).pitch = 0.5; axeman(cam, out, f, 0.06, "nervous").pitch = 0.15; crowd(cam, out, f, "wow", { pitch: 0.6 }); break; }
    case "look": aboard(cam, out, y, { expr: "sly", look: 1, facing: 1, arms: ARMS.hips, blink: lidAt(t, 2), headTilt: q(8 * smooth(ramp(n, 2, 12)), 1) }); crowd(cam, out, f, "wow"); break;
    case "man": axeman(cam, out, f, 0.02 + 0.015 * (f % 2), "nervous"); crowd(cam, out, f, "wow"); break;
    case "cutit": aboard(cam, out, y, { expr: talking(9, f) || n < 12 ? "shout" : "stern", arms: ARMS.point, pointing: true, tilt: trem(2), facing: 1, look: 1 }); crowd(cam, out, f, "wow"); break;
    case "chop": {
      const a = f < B.chop - 5 ? -0.12 * smooth(ramp(f, s.a, B.chop - 6)) : -0.12 + 1.12 * ramp(f, B.chop - 5, B.chop); axeman(cam, out, f, a, f < B.chop - 3 ? "pained" : "shock"); aboard(cam, out, y, { expr: f < B.chop ? "stern" : "shock", arms: f < B.chop ? ARMS.hips : ARMS.fear }); crowd(cam, out, f, "wow");
      const h = f - B.chop; if (h >= 0) { if (h < 9) fxp(out, `spk${q(h / 9, 9)}`, 400, (c) => fxSparks(c, h / 9), [0, y + Hoist.CUT + 0.1, 0.75], 1.7); splinters(out, h * 0.6, [0, y + Hoist.CUT, 0.1], 12, 0.45); } break;
    }
    case "scream": { crowd(cam, out, f, "scream", { near: 2.7 }); const a = q((n % 8) / 8, 8); for (const [x, z] of [[-1.6, 5.2], [1.9, 5.6], [0.2, 7.2]]) fxp(out, `scr${a}`, [400, 300], (c) => fxScream(c, a), [x, 2.3, z], 1.5, 1.1); break; }
    case "drop": {
      const d = f - B.drop; aboard(cam, out, y + (d > 0 ? 0.1 * smooth(d / 6) : 0), { expr: d > 0 ? "shock" : "pained", arms: d > 0 ? ARMS.cheer1 : ARMS.fear, tilt: trem(4) }); axeman(cam, out, f, 1, "shock"); crowd(cam, out, f, "scream"); break;
    }
    case "inches": { const o = n > 11; aboard(cam, out, y + 0.12 * Math.exp(-n / 3) * Math.abs(Math.cos(n * 0.8)), { expr: n < 7 ? "pained" : o ? "askO" : "pained", arms: n < 7 ? ARMS.fear : ARMS.open, look: o ? (n % 16 < 8 ? -1 : 1) : 0, tilt: q(5 * Math.exp(-n / 6) * Math.cos(n), 2), blink: lidAt(t, 2, [(s.a + 11) / FPS]) }); axeman(cam, out, f, 1, "shock"); crowd(cam, out, f, "scream"); for (const x of [-RAIL_X, RAIL_X]) if (n < 10) fxp(out, `spk${q(n / 10, 10)}`, 400, (c) => fxSparks(c, n / 10), [x, y + CROSS + 0.33, 0.3], 1.1); break; }
    case "safe": { const g = smooth(ramp(f, s.a + 2, s.a + 11)); aboard(cam, out, y, { hat: false, hold: "hat", axe: q(14 - 30 * g, 1), expr: talking(12, f) && Math.floor(f / 4) % 2 ? "talk" : "smile", arms: A([26, 30, 8, 58], [q(20 + 8 * g, 1), q(20 - 40 * g, 1), q(20 + 36 * g, 1), q(20 - 86 * g, 1)]), tilt: q(4 * g, 1), blink: lid }); axeman(cam, out, f, 1, "relief"); crowd(cam, out, f, "wow"); break; }
    case "cheer": {
      const w = q(Math.sin(t * 8), 3); aboard(cam, out, y, { hat: false, hold: "hat", axe: q(-10 + 20 * w, 1), expr: "grin", arms: A([26, 18, 54, 20], [28, -20, q(52 + 8 * w, 1), -66]) }); axeman(cam, out, f, 1, "relief_open"); crowd(cam, out, f, "cheer", { near: 2.0, lag: s.a - 4 });
      for (let i = 0; i < 16; i++) { const u = n / FPS - 0.1 - 0.35 * hh(i, 2), yy = 1.9 + (5.5 + 2.5 * hh(i, 3)) * u - 4.9 * u * u; if (u > 0 && yy > 1) fxp(out, `hat${i % 12}`, 300, (c) => fxHat(c, i), [-4.5 + 9 * hh(i, 4), yy, 3.5 + 5.5 * hh(i, 5)], 0.5, undefined, { rot: 7 * u * (hh(i, 6) - 0.5) * 2 }); } break;
    }
    case "mech": case "bent": case "jam": {
      if (k === "mech" && f < B.hold) { const b = 0.1 * Math.abs(Math.sin(t * 6)); for (const sx of [-0.42, 0.42]) fxp(out, "arr", [200, 300], (c) => fxArrow(c, "#ffc928"), [sx, y + CROSS + 1.25 + b, 0.3], 0.28, 0.42); }
      if (k === "bent" && f < B.cut2 - 3) { const b = 0.1 * Math.abs(Math.sin(t * 6)); for (const sx of [-0.42, 0.42]) fxp(out, "arr", [200, 300], (c) => fxArrow(c, "#ffc928"), [sx, y + CROSS + 1.25 + b, 0.3], 0.28, 0.42); }
      if (k === "bent") { const h = f - B.cut2; if (h >= 0 && h < 9) fxp(out, `spk${q(h / 9, 9)}`, 400, (c) => fxSparks(c, h / 9), [0, y + Hoist.CUT + 0.1, 0.7], 1.2); const g = f - B.flat - 4; if (g >= 0 && g < 9) for (const sx of [-1.68, 1.68]) fxp(out, `spk${q(g / 9, 9)}`, 400, (c) => fxSparks(c, g / 9), [sx, y + CROSS + 0.33, 0.25], 0.8); }
      if (k === "jam") { const g = f - B.teeth + 2; if (g >= 0) for (let i = 0; i < 2; i++) { const u = (g - i * 5) / 10; if (u >= 0 && u < 1) fxp(out, `spk${q(u, 10)}`, 400, (c) => fxSparks(c, u), [RAIL_X + 0.0, y + CROSS + 0.33, 0.28], 0.55 - 0.15 * i); } }
      if (k !== "jam") aboard(cam, out, y, { expr: k === "bent" ? "smile" : "flat", arms: ARMS.hips }); crowd(cam, out, f, "watch"); break;
    }
    case "hang": aboard(cam, out, y, { expr: talking(15, f) ? "sly" : "smile", arms: ARMS.cross, blink: lid, tilt: q(3 + 1.5 * Math.sin(t * 2), 1), look: n > 40 ? 1 : 0 }); axeman(cam, out, f, 0.9, "smile_closed"); crowd(cam, out, f, "cheer"); break;
    case "shop": case "ride": case "stairs": case "attic": {
      const cy = st.car!; if (k === "shop" || k === "ride") { const a = person(cam, ME, -0.45, cy, -1.45, FV, { mode: "stand", ...OT, hat: true, expr: "smile", arms: k === "ride" ? ARMS.hips : ARMS.offer, blink: lid }, {}), b = person(cam, FOLK[7], 0.5, cy, -1.75, FV, { mode: "stand", expr: cy > 3 ? "smile_closed" : "nervous", look: -1 }, {}); out.places.push(a, b); }
      for (let fl = 0; fl < 4; fl++) { stand(cam, out, FOLK[(fl * 5 + 2) % 24], -4.9, fl * FH, -3.2, { expr: "smile", arms: ARMS.offer, facing: 1, blink: lidAt(t, 70 + fl) }, 0.96); stand(cam, out, FOLK[(fl * 7 + 4) % 24], -2.5 - 0.5 * (fl % 2), fl * FH, -1.1, { expr: fl % 2 ? "shock" : "smile", facing: fl % 2 ? 1 : -1, look: fl % 2 ? 1 : -1, blink: lidAt(t, 80 + fl) }, 0.96); }
      if (k === "shop") for (const [v, x0, d, z] of [[2, -8, 1, 1.6], [7, 6.5, -1, 2.4], [12, 3, 1, 3.2], [9, -3.5, -1, 2.8]] as const) walker(cam, out, FOLK[v], x0 + d * 1.25 * (n / FPS), -0.05, z, d, "neutral", t);
      const u = k === "stairs" ? 0.36 + 0.42 * (n / Math.max(1, s.b - s.a)) : 0.25, lag = [0, -0.34]; lag.forEach((dl, i) => { const uu = u + dl; if (uu < 0.02) return; const [x, yy] = stairAt(3, uu), tr = 0.04 * Math.abs(Math.sin(x * 8)), w = i ? { i: 11, o: { ...SERVANT, jacket: "#7a5a5a", hair: "#3a2c28" }, okey: "serv2" } : SERV; const ph = q((((-x / 0.62) % 1) + 1) % 1, 40); out.places.push(person(cam, w, x, yy + 0.16 + tr, -1.25, { side: true, mirror: true }, {}, { mode: "march", phase: ph, expr: i ? "nervous" : "pained", stride: 0.4, stomp: 1.5 })); fxp(out, "trunk", 200, (c) => { c.poly([[20, 60], [180, 60], [180, 160], [20, 160]], "#9a6238", 9); c.band([[60, 60], [60, 160]], "#e0b04a", 10, 4); c.band([[140, 60], [140, 160]], "#e0b04a", 10, 4); c.stroke([[20, 92], [180, 92]], 6); }, [x - 0.12, yy + 1.98 + tr, -1.15], 0.85, undefined, { rot: 0.06 * Math.sin(t * 9) }); });
      // up in the attic
      const zz = person(cam, { i: 13, o: { ...SERVANT, jacket: "#efe6d2", waist: undefined, bow: undefined, hair: "#a8632e" }, okey: "nap" }, -4.75, 4 * FH + 0.42, -3.1, FV, { mode: "sit", expr: "asleep", headTilt: q(10 + 3 * Math.sin(t * 2), 1), arms: ARMS.lap }, {}, 0.95); out.places.push(zz);
      if (k === "attic" || k === "stairs") stand(cam, out, { i: 15, o: { jacket: "#efe6d2", dress: "#4a5a7c", pants: "#3b3f52", boots: "#2a1e1a", hat: "hair", hair: "#3a2c28" }, okey: "maid" }, -3.3, 4 * FH, -2.3, { expr: "pained", arms: ARMS.droop, headTilt: q(8 + 2 * Math.sin(t * 2.5), 1), blink: lidAt(t, 91) }, 0.95);
      break;
    }
    case "pent": case "again": case "end": {
      const sp = talking(19, f) && Math.floor(f / 3) % 2 === 0, x = k === "pent" ? -1.1 + 0.9 * smooth(ramp(f, s.a + 16, s.b + 10)) : k === "again" ? 1.55 : 1.62, z = k === "pent" ? -2.1 : k === "again" ? -3.0 : -3.5;
      if (k === "end") stand(cam, out, RICH, x, 0, z, { expr: n > 10 ? "shock" : "askO", arms: ARMS.droop, look: 1, facing: 1 });
      else stand(cam, out, RICH, x, 0, z, { expr: k === "pent" ? "smile" : sp ? "askO" : "ask", arms: k === "pent" ? ARMS.hips : ARMS.chin, look: k === "pent" ? 0 : 1, facing: k === "pent" ? 0 : 1, blink: k === "pent" ? lidAt(t, 4) : 0, headTilt: q(k === "again" ? 6 * smooth(ramp(n, 2, 12)) : 3 * Math.sin(t * 3), 1) });
      const sly = k === "end" && n > pEndTalk(f); stand(cam, out, ME, 2.5, 0, -4.05, { ...OT, hat: true, expr: k === "end" ? (talking(20, f) && Math.floor(f / 4) % 2 ? "talk" : sly ? "sly" : "smile") : "smile", hold: k === "end" ? "axe" : undefined, axe: q(-58 + 2 * Math.sin(t * 4), 1), grip: [48, 52], arms: k === "end" ? A([26, 30, 6, 56], [14, 36, 10, 74]) : ARMS.offer, blink: k === "end" ? lidAt(t, 2, [(at(20, "stop") + 14) / FPS]) : lid, headTilt: k === "end" ? q(-5 * smooth(ramp(n, 18, 30)), 1) : 0, look: k === "end" ? (n < 20 ? -1 : 0) : -1 }); break;
    }
  }
  void fxStars; void p0; return out;
};
const pEndTalk = (_f: number) => 20;
export { FPS, D0, clamp01 };
