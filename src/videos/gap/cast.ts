// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxBurst, fxCreak, fxShadow, fxContact, fxPuff, fxStars, fxTape, fxNews, fxCal, fxThermo, fxConfetti, fxCrack, fxHeat,
  fxBolt, fxHand, fxBulb, NARRATOR, BOSS_O, FOREMAN_O, WORKER, LOCALS, Outfit, Expr, FrontOpts, SideOpts, Prop,
} from "./toon";
import {
  FPS, D0, SHOTS, V3, smooth, clamp01, ENG, BOSS, ENG2, BOSS2, FOREMAN, BOLTS, CRACK, JX, BZ, RZ, DECK, RIM, gapAt, SNAP_F, BUCKLE_F, TWIST_F, bossWalkX, buckleAt,
} from "./story";
import { LIGHTS } from "./lights";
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean;
  /** upright card with a fixed yaw (rock-face cracks) instead of a camera-facing one */
  face?: number };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3; quat?: THREE.Quaternion };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const FOLK = Array.from({ length: 12 }, (_, v) => LOCALS(v));
const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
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
const SWAPS: Record<number, number[]> = {};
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

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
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

// ---------------- the cast ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const folk = (i: number): Who => ({ i, o: FOLK[i % 12], okey: `f${i % 12}` });
const WHO_ENG: Who = { i: 1, o: NARRATOR, okey: "eng" }, WHO_BOSS: Who = { i: 2, o: BOSS_O, okey: "boss" }, WHO_FORE: Who = { i: 3, o: FOREMAN_O, okey: "fore" };
const worker = (v: number): Who => ({ i: 10 + v, o: WORKER(v), okey: `w${v % 3}` });
/** expression switches at word onsets (LEAD early), with a blink across each switch */
const exprAt = (f: number, keys: [number, Expr][]): { e: Expr; swaps: number[] } => {
  let e = keys[0][1];
  for (const [k, x] of keys) if (f >= k - 2) e = x;
  return { e, swaps: keys.slice(1).map(([k]) => k / FPS) };
};
const stand = (cam: CamInfo, out: Stage, who: Who, p: V3, t: number, keys: [number, Expr][], o: Partial<FrontOpts> = {}, scale = 1, shadow = true) => {
  const f = Math.round(t * FPS), { e, swaps } = exprAt(f, keys);
  const noBlink = e === "laugh" || e === "content" || e === "grin" || e === "smile_closed" || e === "dazed";
  const fo: FrontOpts = { mode: "stand", expr: e, blink: noBlink ? 0 : lidAt(t, who.i, swaps), ...o };
  out.places.push(person(cam, who, p[0], p[1], p[2], { side: false, mirror: !!o.facing && false }, fo, {}, scale));
  if (shadow) blob(out, p[0], p[1], p[2], scale);
};

const fwdOf = (cam: CamInfo) => new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quat ?? new THREE.Quaternion());
const upOf = (cam: CamInfo) => new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quat ?? new THREE.Quaternion());
/** a card floating in front of the lens: d metres ahead, offset (sx right, sy up) */
const lensCard = (cam: CamInfo, d: number, sx: number, sy: number) => {
  const p = cam.pos.clone().addScaledVector(fwdOf(cam), d).addScaledVector(cam.right, sx).addScaledVector(upOf(cam), sy);
  return p;
};

const burstAt = (out: Stage, f: number, f0: number, x: number, y: number, z: number, w: number, col = "#fff3b0", n = 5) => {
  if (f < f0 || f >= f0 + n) return;
  const u = q((f - f0) / n, 30);
  out.fx.push({ key: `burst${u}${col}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, col), x, y, z, w, h: w });
};
const creakAt = (out: Stage, t: number, x: number, y: number, z: number, w: number, i = 0) => {
  const u = q((t * 1.3 + i * 0.37) % 1, 30);
  out.fx.push({ key: `creak${u}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, u), x, y, z, w, h: w, rot: i * 0.6 - 0.6 });
};
const puffAt = (out: Stage, t: number, t0: number, x: number, y: number, z: number, w: number, i = 0) => {
  const u = (t - t0 - i * 0.07) / 0.9;
  if (u < 0 || u >= 1) return;
  const pv = q(u, 20);
  out.fx.push({ key: `puff${pv}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, pv), x, y: y + 0.4 * u * w, z, w: w * (0.6 + 0.8 * u), h: w * (0.6 + 0.8 * u), soft: true });
};
/** a bolt shot out of the splice plate: ballistic, spinning */
const flyingBolt = (out: Stage, f: number, f0: number, i: number) => {
  const tt = (f - f0) / FPS;
  if (tt < 0 || tt > 1.2) return;
  const x = BOLTS[0] - 0.45 + 0.45 * (i % 3) + 1.5 * tt * (i % 2 ? 1 : -1), y = BOLTS[1] + (i < 3 ? 0.3 : -0.3) + 3.2 * tt - 4.9 * tt * tt, z = BOLTS[2] - 0.1 - 4.5 * tt;
  out.fx.push({ key: "bolt", cw: 220, ch: 220, draw: (p) => fxBolt(p), x, y, z, w: 0.16, h: 0.16, rot: tt * 14 * (i % 2 ? 1 : -1) });
};

/** everything with a face, or a drawn effect, in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(t * FPS);
  LNAME = s.light;
  findSun(cam, SUN);
  const eng = (keys: [number, Expr][], o: Partial<FrontOpts> = {}) => stand(cam, out, WHO_ENG, ENG, t, keys, o);
  const boss = (keys: [number, Expr][], o: Partial<FrontOpts> = {}, p: V3 = BOSS) => stand(cam, out, WHO_BOSS, p, t, keys, o);
  const g = gapAt(f);
  switch (id) {
    case 1: eng([[0, "smile"], [51, "content"]], { facing: 1, look: 1 }); break;
    case 2: out.fx.push({ key: "tape", cw: 640, ch: 128, draw: fxTape, x: JX - g / 2 - 0.02, y: DECK + 0.012, z: 0.75, w: 0.64, h: 0.128, flat: true }); break;
    case 3:
      boss([[122, "shock"], [165, "nervous"]], { facing: 1, look: 1, headTilt: f > 163 ? 5 : 0 });
      eng([[122, "content"]], { facing: -1, look: -1 });
      if (f >= 168) { // stars circle the engineer's head: the boss thinks he has lost his mind
        const u = q(((t - 168 / FPS) * 0.9) % 1, 24);
        out.fx.push({ key: `stars${u}`, cw: 420, ch: 210, draw: (p) => fxStars(p, u), x: ENG[0], y: 2.25, z: ENG[2], w: 0.75, h: 0.37 });
      }
      break;
    case 4: // crews on both sites (tiny in the aerial)
      [[-34, 6], [-35, -6], [34, -6.5], [-34, RZ + 6], [35, RZ - 6.2], [36, RZ + 6.5]].forEach(([x, z], i) =>
        stand(cam, out, worker(i), [x, D0, z], t, [[0, "neutral"]], { wave: i % 2 ? q(Math.sin(t * 5 + i), 10) : undefined }));
      break;
    case 5:
      stand(cam, out, WHO_FORE, FOREMAN, t, [[430, "smug"], [515, "grin"]], { prop: "cross", facing: -1 });
      stand(cam, out, worker(1), [FOREMAN[0] + 2.2, D0, FOREMAN[2] + 2.2], t, [[0, "smile"]]);
      stand(cam, out, worker(2), [FOREMAN[0] - 1.2, D0, FOREMAN[2] + 4.4], t, [[0, "grin"]]);
      break;
    case 7: eng([[625, "smile"], [668, "smug"]], { facing: 1, look: 1 }); break;
    case 9: {
      stand(cam, out, WHO_ENG, ENG2, t, [[760, "nervous"], [895, "smile"]], { facing: -1, look: -1 });
      const keys: [number, Expr][] = [[760, "stern"], [806, "shout"], [840, "angry"], [848, "shout"], [904, "angry"]];
      const { e, swaps } = exprAt(f, keys);
      const fo: FrontOpts = { mode: "stand", expr: e, blink: lidAt(t, 2, swaps), prop: f >= 806 ? "point" : null, facing: 1, look: 1, headTilt: f >= 806 && f < 904 ? -3 + 2 * Math.sin(t * 9) : 0 };
      out.places.push(person(cam, WHO_BOSS, BOSS2[0], D0, BOSS2[2], { side: false, mirror: false }, fo, {}));
      blob(out, BOSS2[0], D0, BOSS2[2]);
      break;
    }
    case 10:
      eng([[920, "think"], [951, "smug"]], { facing: 1, look: 1 });
      if (f >= 951) { const u = Math.min(1, (f - 951) / 6); out.fx.push({ key: `bulb${q(u, 10)}`, cw: 300, ch: 360, draw: (p) => fxBulb(p, u), x: ENG[0], y: 2.35, z: ENG[2], w: 0.36 * (0.6 + 0.4 * u), h: 0.43 * (0.6 + 0.4 * u) }); }
      break;
    case 11: // a clank as each comb sets down
      burstAt(out, f, 986, JX - g - 0.3, DECK + 0.08, 0.2, 0.5, "#ffffff", 5);
      burstAt(out, f, 1014, JX + 0.4, DECK + 0.08, -0.6, 0.5, "#ffffff", 5);
      break;
    case 12: boss([[1125, "stern"], [1139, "angry"]], { prop: "cross", facing: -1 }); break;
    case 13: { // the newspaper spins up to the lens
      const u = clamp01((f - 1160) / 16), e = 1 - (1 - u) ** 3, pos = lensCard(cam, 2.0 + 6 * (1 - e), 0, -0.02 * (1 - e));
      out.fx.push({ key: "news", cw: 720, ch: 940, draw: fxNews, x: pos.x, y: pos.y, z: pos.z, w: 0.82 * (0.15 + 0.85 * e), h: 1.07 * (0.15 + 0.85 * e), rot: (1 - e) * 4 * Math.PI + 0.06 * Math.sin(t * 2) });
      [[37.5, 6.2], [38.8, 7.0], [40.4, 6.1]].forEach(([x, z], i) => stand(cam, out, folk(i + 2), [x, D0, z], t, [[0, "laugh"]]));
      break;
    }
    case 14: // opening day crowd on the east verge, cheering
      [[34.5, -6.4], [36.2, -6.9], [38.0, -6.3], [39.7, -7.0], [41.5, -6.5], [35.2, 6.5], [37.4, 6.9], [39.5, 6.4]].forEach(([x, z], i) =>
        stand(cam, out, folk(i), [x, D0, z], t, [[0, i % 3 ? "grin" : "laugh"]], { wave: i % 2 ? q(0.5 + 0.5 * Math.sin(t * 7 + i), 10) : undefined }));
      stand(cam, out, WHO_ENG, [33.2, D0, -6.0], t, [[1205, "content"]], { facing: -1 });
      stand(cam, out, WHO_BOSS, [43.2, D0, -6.6], t, [[1205, "stern"], [1293, "angry"]], { prop: "cross" });
      break;
    case 15: case 37: { // ka-thunk: a little impact star under each wheel pair as it hits the joint
      const k = id === 15 ? 1321 : 3389;
      for (const [f0, dz] of [[k, 0], [k + 10, 0]] as const) for (const s2 of [-1, 1]) burstAt(out, f, f0, JX + 0.05, DECK + 0.12, -2.2 + s2 * 0.8 + dz, 0.55, "#ffffff", 5);
      break;
    }
    case 17: {
      stand(cam, out, WHO_FORE, FOREMAN, t, [[1450, "grin"], [1466, "laugh"]], { prop: "trophy", facing: -1 });
      stand(cam, out, worker(1), [FOREMAN[0] + 1.9, D0, FOREMAN[2] + 2.6], t, [[0, "laugh"]], { wave: q(0.5 + 0.5 * Math.sin(t * 8), 10) });
      if (f >= 1462) for (let k = 0; k < 3; k++) {
        const u = q(clamp01((f - 1462 - k * 4) / 30), 30);
        out.fx.push({ key: `conf${k}${u}`, cw: 600, ch: 600, draw: (p) => fxConfetti(p, u, k + 3), x: FOREMAN[0] - 0.6 + 0.9 * k, y: 2.4, z: FOREMAN[2] - 0.6 + 0.4 * k, w: 1.5, h: 1.5 });
      }
      break;
    }
    case 19: case 25: { // heat shimmer over the road
      for (let k = 0; k < 6; k++) {
        const u = q((t * 0.8 + k * 0.17) % 1, 30), x = 24 + k * 3.2, z = -1.5 + (k % 3) * 1.5;
        out.fx.push({ key: `heat${u}`, cw: 400, ch: 600, draw: (p) => fxHeat(p, u), x, y: DECK + 0.9, z, w: 1.6, h: 2.4, soft: true });
      }
      if (id === 25) { // the thermometer in the foreground bursts its top
        const lv = q(0.55 + 0.47 * smooth((f - 2358) / 40), 40), pos = lensCard(cam, 1.6, 0.2, -0.18);
        out.fx.push({ key: `thermo${lv}`, cw: 200, ch: 720, draw: (p) => fxThermo(p, lv), x: pos.x, y: pos.y, z: pos.z, w: 0.17, h: 0.61 });
      }
      break;
    }
    case 20: case 28: { // the joint from above: calendar page beside it, and the two fingers
      if (id === 20) {
        const m = f < 1767 ? 0 : f < 1820 ? 1 : 2, fl = [1696, 1767, 1820][m], k = clamp01((f - fl) / 5);
        if (f >= 1694) out.fx.push({ key: `cal${m}`, cw: 420, ch: 520, draw: (p) => fxCal(p, m), x: JX + 0.75, y: DECK + 0.045, z: 0.35, w: 0.42, h: 0.52 * (0.2 + 0.8 * k), flat: true, rot: -0.12 });
        if (f >= 1844) { const u = easeK(f, 1844, 8); out.fx.push({ key: "hand", cw: 300, ch: 640, draw: (p) => fxHand(p), x: JX - g / 2, y: DECK + 0.19 + 0.25 * (1 - u), z: 1.0, w: 0.2, h: 0.43 }); }
      }
      if (id === 28) burstAt(out, f, 2604, JX, DECK + 0.05, 1.0, 0.7, "#ffffff", 6); // "no gap" tick
      break;
    }
    case 21: {
      stand(cam, out, WHO_ENG, ENG2, t, [[1895, "content"]], { facing: -1, look: -1 });
      const keys: [number, Expr][] = [[1895, "grin"], [1951, "laugh"], [1987, "relief_open"]];
      const { e, swaps } = exprAt(f, keys);
      const fo: FrontOpts = { mode: "stand", expr: e, blink: lidAt(t, 2, swaps), wave: q(0.5 + 0.5 * Math.sin(t * 9), 12), facing: 1, look: 1, headTilt: -4 + 4 * Math.sin(t * 6) };
      out.places.push(person(cam, WHO_BOSS, BOSS2[0], D0, BOSS2[2], { side: false, mirror: false }, fo, {}));
      blob(out, BOSS2[0], D0, BOSS2[2]);
      break;
    }
    case 22: if (f >= 2112) [[-8, -2.5], [4, -3.0], [14, -1.8]].forEach(([x, y], i) => creakAt(out, t, x, y, RZ - 4.2, 3.2, i)); break;
    case 23:
      if (f >= 2166 && f < 2196) [[-0.9, 0.5], [0.8, 0.6]].forEach(([dx, dy], i) => creakAt(out, t, BOLTS[0] + dx, BOLTS[1] + dy, BOLTS[2] - 0.2, 0.7, i));
      if (f >= 2199) for (let i = 0; i < 6; i++) burstAt(out, f, 2199 + (i % 3), BOLTS[0] - 0.45 + 0.45 * (i % 3), BOLTS[1] + (i < 3 ? 0.3 : -0.3), BOLTS[2] - 0.12, 0.22, "#ffffff", 4);
      break;
    case 24: {
      const k = smooth((f - 2240) / 90) * 0.5 + 0.5 * smooth((f - 2294) / 14);
      for (const [dz, y, sd] of [[-6.4, -1.2, 1], [6.2, -1.3, 2], [-1.6, -3.7, 3], [2.4, -3.5, 4]] as const) {
        const u = q(k, 30), x = 30 - (-y / 7.6) * 1.2 - 0.25;
        if (u > 0.02) out.fx.push({ key: `crack${sd}${u}`, cw: 600, ch: 600, draw: (p) => fxCrack(p, u, sd), x, y, z: RZ + dz, w: 2.6, h: 2.6, face: -Math.PI / 2 });
      }
      for (let i = 0; i < 3; i++) puffAt(out, t, 2296 / FPS, 29.4, -1.0 - i * 0.6, RZ - 4.5 + i * 4.2, 1.1, i);
      break;
    }
    case 26: { // the boss wheels his concrete to the joint (side view, walking)
      const xb = bossWalkX(f) + 0.5, ph = q(((f - 2420) / FPS / 0.62) % 1, 60), walking = f < 2526;
      const view = viewOf(cam, xb, 1.55, -1, 0);
      const so: SideOpts = { mode: "push", walk: walking, phase: walking ? ph : 0, expr: exprAt(f, [[2420, "smug"], [2512, "grin"]]).e, stride: 0.75 * view.fs, pose: 0.35, blink: lidAt(t, 2) };
      const pl = person(cam, WHO_BOSS, xb, D0, 1.55, { side: true, mirror: view.mirror }, {}, so);
      out.places.push(pl); blob(out, xb, D0, 1.55);
      stand(cam, out, WHO_ENG, [ENG[0] + 0.3, D0, ENG[2] + 0.6], t, [[2420, "content"]], { facing: 1, look: 1 });
      break;
    }
    case 27: boss([[2550, "smug"], [2566, "think"], [2580, "shock"]], { headTilt: 9, look: 0, facing: -1 }); break;
    case 29: eng([[2638, "content"], [2700, "smile"]], { facing: 1, look: 1 }); break;
    case 30:
      [[-12, -2.6], [0, -3.2], [12, -2.4], [22, -1.8]].forEach(([x, y], i) => creakAt(out, t, x, y + buckleAt(f) * 0.4, RZ - 4.3, 3.4, i));
      break;
    case 31:
      SNAP_F.forEach((f0, k) => {
        burstAt(out, f, f0, BOLTS[0] - 0.45 + 0.45 * (k % 3), BOLTS[1] + (k < 2 ? 0.3 : -0.3), BOLTS[2] - 0.12, 0.6, "#fff3b0", 6);
        for (const i of [Math.floor(k * 1.5), Math.floor(k * 1.5) + (k % 2)]) flyingBolt(out, f, f0, i);
      });
      if (f < SNAP_F[0]) creakAt(out, t, BOLTS[0] + 0.9, BOLTS[1] + 0.5, BOLTS[2] - 0.2, 0.7, 1);
      break;
    case 32: for (let i = 0; i < 5; i++) puffAt(out, t, BUCKLE_F / FPS, -14 + i * 7, DECK + buckleAt(f) * Math.sin(Math.PI * ((-14 + i * 7 + RIM) / (2 * RIM))) ** 2, RZ + (i % 2 ? 3.6 : -3.6), 1.4, i); break;
    case 33:
      for (let i = 0; i < 4; i++) {
        const x = -18 + i * 12;
        burstAt(out, f, TWIST_F + i * 2, x, -1.2 + buckleAt(f) * Math.sin(Math.PI * ((x + RIM) / (2 * RIM))) ** 2, RZ - 3.8, 2.4, "#fff3b0", 6);
        puffAt(out, t, TWIST_F / FPS, x, -1.5, RZ - 4, 3.0, i);
      }
      break;
    case 34: {
      stand(cam, out, WHO_FORE, FOREMAN, t, [[3002, "nervous"], [3070, "dazed"]], { facing: -1 });
      stand(cam, out, worker(2), [FOREMAN[0] + 2.4, D0, FOREMAN[2] - 4.6], t, [[0, "nervous"]]);
      if (f >= 3070) { const u = q(((t - 3070 / FPS) * 0.9) % 1, 24); out.fx.push({ key: `stars${u}`, cw: 420, ch: 210, draw: (p) => fxStars(p, u), x: FOREMAN[0], y: 2.25, z: FOREMAN[2], w: 0.75, h: 0.37 }); }
      break;
    }
    case 35: eng([[3140, "smile"], [3238, "content"]], { facing: 1, look: 1 }); break;
    case 36: [[36.5, 6.6], [38.0, 7.1]].forEach(([x, z], i) => stand(cam, out, folk(i + 6), [x, D0, z], t, [[0, "smile"]])); break;
  }
  return out;
};
const easeK = (f: number, f0: number, d: number) => 1 - (1 - clamp01((f - f0) / d)) ** 3;
void [bodySide, bodyFront, RZ, BZ, SNAP_F];
export { FPS, D0, clamp01 };
