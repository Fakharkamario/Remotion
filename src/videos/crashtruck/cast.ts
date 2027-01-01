// The cast and every flat drawn effect of the crash-truck short, as lit camera-facing cards (canvas pool, blinks, contact
// shadows from the bridge short's engine; the staging per shot is this film's own). "You" = the user's Narrator (narrator.ts).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, SLEEPER, worker, fxShadow, fxContact, fxStars, fxZ, fxHonk, fxBam, fxSmoke, fxShard, fxMirror, fxAirbag, fxRage,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import { narrator } from "./narrator";
import { FPS, D0, V3, clamp01, smooth, ramp, S, B, State, at, talking, CRASH_TX } from "./story";
import type { Light } from "./lights";
import { CAB_X, SEAT_Y, SEAT_Z } from "./dims";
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
const ME: Who = { i: 2, o: SLEEPER, okey: "you", me: true }, HIM: Who = { i: 5, o: SLEEPER, okey: "him" };
const CREW = Array.from({ length: 6 }, (_, v): Who => ({ i: 20 + v, o: worker(v), okey: `w${v}` }));
const A = (...l: [number[], number[]]) => l;
const ARMS = {
  cup: A([12, 34, 10, 62], [16, 32, -6, 28]),
  angry: A([26, -4, 34, -44], [26, -4, 34, -44]), angry2: A([28, 8, 40, -28], [28, 8, 40, -28]),
  hips: A([26, 30, 6, 56], [26, 30, 6, 56]), droop: A([8, 42, 9, 84], [8, 42, 9, 84]),
};
/** you, in the driver's seat (the truck may have rolled forward by tx) */
const inCab = (cam: CamInfo, out: Stage, tx: number, fo: FrontOpts, dx = 0, dy = 0) =>
  out.places.push(person(cam, ME, tx + CAB_X + dx, SEAT_Y + dy, SEAT_Z, FV, { mode: "sit", ...fo }, {}));
/** the sleeper behind his wheel */
const inCar = (cam: CamInfo, out: Stage, x: number, z: number, fo: FrontOpts, dy = 0, dx = 0) =>
  out.places.push(person(cam, HIM, x - 0.34 + dx, 0.84 + dy, z - 0.4, FV, { mode: "sit", ...fo }, {}, 0.88));
const fxp = (out: Stage, key: string, c: number | [number, number], draw: (p: Pen) => void, p: V3, w: number, h = w, o: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw: typeof c === "number" ? c : c[0], ch: typeof c === "number" ? c : c[1], draw, x: p[0], y: p[1], z: p[2], w, h, ...o });

/** star, shards and smoke thrown out by an impact `n` frames ago at point p; slow = time scale */
const impact = (out: Stage, n: number, p: V3, slow = 1) => {
  if (n < 0) return;
  const t = (n / FPS) * slow;
  if (n < 9) { const u = q(n / 9, 9); fxp(out, `bam${u}`, 900, (k) => fxBam(k, u), [p[0], p[1] + 0.5, p[2] + 1.5], 4.6 * (0.55 + 0.45 * Math.min(1, n / 3)) * (n > 6 ? 1 - (n - 6) / 5 : 1), undefined, { rot: 0.12 * (n % 2 ? 1 : -1) }); }
  for (let i = 0; i < 22; i++) {
    const a = hh(i, 1) * 6.28, up = 3 + 6.5 * hh(i, 2), sp = 1.5 + 5 * hh(i, 3), y = p[1] + up * t - 4.9 * t * t;
    if (y < 0.05 || t > 1.6) continue;
    fxp(out, `shard${i % 3}`, 120, (k) => fxShard(k, i % 3), [p[0] + Math.cos(a) * sp * t, y, p[2] + 0.8 + Math.sin(a) * sp * t * 0.6], 0.2 + 0.2 * hh(i, 4), undefined, { rot: 14 * t * (hh(i, 5) - 0.5) + i });
  }
  for (let i = 0; i < 11; i++) {
    const u = q(clamp01(t / (0.7 + 0.5 * hh(i, 6)) - 0.015 * i), 16), a = (i / 11) * 6.28;
    if (u <= 0 || u >= 1) continue;
    fxp(out, `smk${u}`, 300, (k) => fxSmoke(k, u, "#c3cbe8", "#8793c4"), [p[0] + Math.cos(a) * (0.5 + 2.1 * u), 0.35 + 0.9 * hh(i, 7) + 1.1 * u, p[2] + 1.3 * Math.sin(a) * (0.6 + u)], 0.9 + 0.9 * u);
  }
};
/** steam from the crumpled bonnet */
const steam = (out: Stage, t: number, p: V3, k = 1) => {
  for (let i = 0; i < 7; i++) {
    const u = q((t * 0.55 + i / 7) % 1, 24), dx = 0.5 * Math.sin(i * 2.1 + 3 * u) * u;
    if (u >= 0.03) fxp(out, `stm${u}`, 300, (c) => fxSmoke(c, 0.15 + 0.85 * u, "#dfe5f8", "#a7b1da"), [p[0] + dx - 0.4 * u, p[1] + 2.3 * u * k, p[2] + 0.15 * Math.sin(i * 4)], (0.35 + 0.95 * u) * k);
  }
};
/** the six road workers: x, z, tool */
const SPOTS: [number, number, NonNullable<FrontOpts["hold"]>][] = [[37.2, 1.2, "jack"], [40.6, 3.5, "jack"], [39.5, 1.0, "shovel"], [43.0, 0.9, "jack"], [44.6, 3.9, "shovel"], [42.0, 2.6, "board"]];
const crew = (cam: CamInfo, out: Stage, f: number, mood: (i: number) => Expr) => {
  const t = f / FPS;
  SPOTS.forEach(([x, z, tool], i) => {
    const jack = tool === "jack", shake = jack ? (f % 2 ? 1 : -1) : 0, dig = tool === "shovel" ? q(6 * Math.sin(t * 5 + i), 2) : 0;
    const fo: FrontOpts = { mode: "stand", expr: mood(i), hold: tool, shake, tilt: jack ? shake * 0.8 : dig, blink: lidAt(t, 130 + i), look: i % 2 ? -1 : 1, arms: tool === "board" ? ARMS.cup : undefined };
    out.places.push(person(cam, CREW[i], x, 0.04 + (jack ? 0.012 * shake : 0), z, FV, fo, {}));
    blob(out, x, 0.05, z);
    if (jack) for (let k = 0; k < 4; k++) { const u = q((t * 1.7 + k / 4 + i * 0.13) % 1, 14), sd = k % 2 ? 1 : -1; if (u > 0.05) fxp(out, `dst${u}`, 300, (c) => fxSmoke(c, 0.2 + 0.8 * u, "#d9c9b8", "#a08c84"), [x + cam.right.x * sd * (0.15 + 0.55 * u), 0.1 + 0.35 * u, z + cam.right.z * sd * (0.15 + 0.55 * u)], 0.28 + 0.42 * u); }
  });
};
const flap = (p: number, f: number) => talking(p, f) && Math.floor(f / 3) % 2 === 0;

/** everything with a face, plus the drawn effects, in shot k at frame f */
export const stage = (k: string, f: number, st: State, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = S(k), t = f / FPS, n = f - s.a, tx = st.truck.x, cx = st.car?.x ?? 0;
  LNAME = s.light2 && s.mix!(f) > 0.5 ? s.light2 : s.light;
  findSun(cam, SUN);
  const lid = lidAt(t, 2), trem = (amp: number) => q(amp * (f % 2 ? 0.5 : -0.5), 4);
  const asleep = (): FrontOpts => ({ expr: "asleep", headTilt: q(13 + 4 * Math.sin(t * 2.2), 2), wheel: q(3 * Math.sin(t * 1.6), 2) });
  switch (k) {
    case "hook":
      inCab(cam, out, tx, { expr: "flat", wheel: 0 }); inCar(cam, out, cx, 0, asleep());
      impact(out, f - B.hit0, [-3.9 + tx, 0.8, 0], 0.75);
      if (f > B.hit0 + 16) steam(out, t, [cx + 1.5, 1.1, 0.2]);
      break;
    case "urge": {
      const a = f >= B.sweat ? 1 : 0;
      inCab(cam, out, tx, { expr: a ? "nervous" : "flat", wheel: trem(4 * a), blink: lidAt(t, 2, [B.sweat / FPS]), tilt: trem(1.8 * a), look: a ? (Math.floor(n / 11) % 2 ? 1 : -1) : 0 }, 0, 0.006 * a * (f % 2));
      break;
    }
    case "park": inCab(cam, out, tx, { expr: "smile", wheel: q(5 * Math.sin(n * 0.12), 2), blink: lid }); break;
    case "arrow": case "hours": case "lights": inCab(cam, out, tx, { expr: "flat", wheel: 0 }); break;
    case "sit": {
      const sip = smooth(ramp(f, s.a + 8, s.a + 15)) * (1 - smooth(ramp(f, s.b - 12, s.b - 5)));
      inCab(cam, out, tx, { expr: sip > 0.5 ? "smile_closed" : "flat", hold: "cup", blink: lid, arms: A([12, 34, 6, 66], [20, 30, q(-10 - 8 * sip, 1), q(42 - 48 * sip, 1)]), headTilt: q(-4 * sip, 1) });
      break;
    }
    case "mirror": {
      const g0 = at(4, "getting"), v = q(0.06 + 0.24 * ramp(f, s.a, g0) + 0.5 * smooth(ramp(f, g0 - 4, s.b)) ** 1.3, 80);
      fxp(out, `mir${v}`, [500, 640], (p) => fxMirror(p, v), (() => { const c: V3 = [7.395, 2.35, -1.62], d = [cam.pos.x - c[0], cam.pos.y - c[1], cam.pos.z - c[2]], l = 0.2 / Math.hypot(...d); return [c[0] + d[0] * l, c[1] + d[1] * l, c[2] + d[2] * l] as V3; })(), 0.46, 0.64);
      break;
    }
    case "honk": {
      const hit = Math.floor(n / 9) % 2 === 0, hu = q((n % 9) / 9, 9);
      inCab(cam, out, tx, { expr: "shout", wheel: 0, arms: A([20, 30, hit ? -16 : -6, hit ? 34 : 16], [22, 28, hit ? -18 : -8, hit ? 34 : 12]), tilt: hit ? 2 : -2 }, hit ? 0.03 : 0);
      for (const sd of [-1, 1]) fxp(out, `honk${hu}`, 400, (c) => fxHonk(c, hu), [tx + 8.5 + cam.right.x * sd * 0.95, 1.55, -0.1 + cam.right.z * sd * 0.95], 0.85 + 0.12 * hu, undefined, { mirror: sd < 0 });
      break;
    }
    case "rush": case "rush2": inCar(cam, out, cx, 0, asleep()); break;
    case "asleep":
      inCar(cam, out, cx, 0, asleep());
      for (let i = 0; i < 3; i++) { const a = (t * 0.75 + i / 3) % 1; if (a > 0.06) fxp(out, "z", 200, fxZ, [cx + 0.2, 1.66 + 0.6 * a, -0.4 + cam.right.z * (0.26 + 0.34 * a) + 0.05 * Math.sin(a * 9)], 0.1 + 0.17 * a, undefined, { rot: 0.25 * Math.sin(a * 7 + i) }); }
      break;
    case "ghost": {
      inCab(cam, out, tx, { expr: "nervous", wheel: trem(3), tilt: trem(1.5), look: f > B.ghost ? 1 : 0 });
      // his instincts: a see-through double that bolts out of the cab and away
      const g = f - B.ghost;
      if (g >= 0) for (const [lag, op] of [[0.18, 0.2], [0.09, 0.38], [0, 0.94]] as const) {
        const e = Math.max(0, g / FPS - lag), fly = clamp01(e / 0.42), x = tx + CAB_X + 0.2 + 1.2 * fly + 3.3 * Math.max(0, e - 0.42), z = SEAT_Z + 3.0 * fly, y = (1 - fly) * 1.1 + 1.0 * Math.sin(Math.PI * fly), ph = q((e * 2.7) % 1, 40);
        const fo: FrontOpts = { mode: "march", phase: ph, expr: "shock", facing: 1, arms: A([22, -14, 30, -52], [22, -14, 30, -52]), tint: "rgba(205,240,255,0.62)", light: -2.1 };
        fxp(out, `gh${ph}`, [600, 1000], (p) => narrator(p, fo), [x, y + 0.475 * 1000 * SU, z], 600 * SU, 1000 * SU, { soft: true, op });
      }
      break;
    }
    case "stay": { const a = ramp(f, s.a, s.b); inCab(cam, out, tx, { expr: a > 0.45 ? "stern" : "nervous", wheel: trem(2 + 3 * a), tilt: trem(1 + 2 * a), blink: lidAt(t, 2, [(s.a + 0.45 * (s.b - s.a)) / FPS]) }, 0, 0.008 * a * (f % 2)); break; }
    case "grip": inCab(cam, out, tx, { expr: "stern", wheel: q(trem(6) + 7 * Math.sin(n * 0.7), 2), tilt: trem(1.2) }); break;
    case "press": {
      const e = smooth(ramp(f, s.a + 2, s.a + 9));
      inCab(cam, out, tx, { expr: e > 0.6 ? "pained" : "nervous", facing: -1, look: -1, sideWheel: true, wheel: 0, arms: A([20, 22, 42, 26], [-8, 40, -106, 42]), tilt: q(-4 + 13 * e, 2), headTilt: q(5 * e, 2) }, 0.05);
      break;
    }
    case "bam":
      inCab(cam, out, tx, { expr: "pained", wheel: 0 }); inCar(cam, out, cx, 0, f < B.bam ? asleep() : { expr: "shock", wheel: 0 });
      impact(out, f - B.bam, [-3.9 + tx, 0.8, 0], 0.7);
      break;
    case "jolt": {
      const w = Math.exp(-n / 9) * Math.cos(n * 0.9), hop = Math.abs(Math.sin(n * 0.35)) * Math.exp(-n / 14);
      inCab(cam, out, tx, { expr: n < 16 ? "pained" : "dazed", wheel: q(10 * w, 2), tilt: q(13 * w, 2), headTilt: q(9 * w, 2) }, 0.1 * w, 0.06 * hop);
      if (n >= 14) { const a = q((t * 1.1) % 1, 24); fxp(out, `strs${a}`, [420, 210], (p) => fxStars(p, a), [tx + CAB_X + 0.45, SEAT_Y + 1.1, SEAT_Z], 0.8, 0.4); }
      break;
    }
    case "cushion": {
      inCar(cam, out, cx, 0, f < B.crumple + 26 ? asleep() : { expr: "shock", wheel: 0 }); inCab(cam, out, tx, { expr: "pained", wheel: 0 });
      if (st.tc! > 0) {
        const px = cx + 2.2, d = st.crash!.dmg;
        for (let i = 0; i < 9; i++) { const a = q((n * 0.035 + i / 9) % 1, 16); if (a > 0.06) fxp(out, `smk${a}`, 300, (p) => fxSmoke(p, a, "#c3cbe8", "#8793c4"), [px + 0.9 * Math.cos(i * 2.4) * (0.4 + a), 0.25 + 1.2 * a, 1.35 + 0.5 * Math.sin(i * 2.4) + 0.3 * a], (0.3 + 0.5 * a) * d * 1.3); }
        for (let i = 0; i < 12; i++) { const a = (n * 0.022 + hh(i, 2)) % 1, y = 0.8 + 2.6 * a - 2.9 * a * a; if (y > 0) fxp(out, `shard${i % 3}`, 120, (p) => fxShard(p, i % 3), [px + (hh(i, 3) - 0.5) * 3.4 * a, y, 1.2 + 1.3 * a * hh(i, 4)], 0.13 + 0.1 * hh(i, 5), undefined, { rot: 7 * a * (hh(i, 6) - 0.5) + i }); }
      }
      break;
    }
    case "wake": {
      const a = f - B.airbag;
      if (a < 3) inCar(cam, out, cx, 0, { expr: n < 7 ? "asleep" : "shock", wheel: n < 7 ? 0 : q(8 * Math.sin(n), 2), headTilt: n < 7 ? 12 : q(4 * Math.sin(n * 1.3), 2) }, 0.03, 0.1);
      else inCar(cam, out, cx, 0, { expr: a < 16 ? "pained" : "dazed", headTilt: q(-7 + 3 * Math.sin(t * 7), 2), arms: ARMS.droop }, 0.05, -0.05);
      if (a >= 0) { const v = q(clamp01(a / 4) + (a > 4 ? 0.05 * Math.sin(a * 0.9) * Math.exp(-a / 8) : 0), 20); fxp(out, `bag${v}`, [500, 400], (p) => fxAirbag(p, v), [cx + 0.14, 1.27, -0.38], 0.86, 0.66); }
      break;
    }
    case "out": {
      // he stomps up the coned-off lane, stops, looks the truck up and down, then blows
      steam(out, t, [cx + 1.5, 1.05, 0.2], 1.2);
      const x0 = -6.6, x1 = -2.3, r = ramp(f, s.a, B.turn), x = x0 + (x1 - x0) * (0.6 * smooth(r) + 0.4 * r), mad = f >= B.angry;
      if (f < B.turn) {
        const phase = q((((x - x0) / 1.3) % 1 + 1) % 1, 60), v = viewOf(cam, x, 2.9, 1, 0), e: Expr = n < 20 ? "dazed" : "pained";
        out.places.push(person(cam, HIM, x, 0, 2.9, v, { mode: "stroll", phase, expr: e }, { mode: "march", phase, expr: e, stomp: 1.1, stride: 0.81 * v.fs, blink: lidAt(t, 5) }));
      } else out.places.push(person(cam, HIM, x1, 0, 2.9, FV, { mode: "stand", expr: mad ? "angry" : "stern", facing: mad ? 0 : 1, look: mad ? 0 : 1, headTilt: mad ? trem(4) : q(-7 * smooth(ramp(f, B.turn + 4, B.turn + 14)), 2), blink: lidAt(t, 5), arms: mad ? ARMS.hips : undefined, tilt: mad ? trem(2) : 0 }, {}));
      blob(out, x, 0, 2.9); inCab(cam, out, tx, { expr: "flat", wheel: 0, blink: lid });
      break;
    }
    case "shout": {
      const a = q((n % 8) / 8, 8);
      out.places.push(person(cam, HIM, -2.3, 0, 2.9, FV, { mode: "stand", expr: flap(11, f) ? "shout" : "angry", arms: Math.floor(n / 6) % 2 ? ARMS.angry : ARMS.angry2, tilt: q(3 * Math.sin(n * 0.5), 2), headTilt: trem(5) }, {}));
      fxp(out, `rage${a}`, 500, (p) => fxRage(p, a), [-2.3, 1.62, 2.95], 1.25); blob(out, -2.3, 0, 2.9);
      steam(out, t, [cx + 1.5, 1.05, 0.2], 1.2);
      break;
    }
    case "point": {
      const e = smooth(ramp(f, B.point - 5, B.point + 3)), L = (a: number, b: number) => q(a + (b - a) * e, 1);
      out.places.push(person(cam, ME, 6.4, 0, 2.7, FV, { mode: "stand", expr: "flat", blink: lid, facing: e > 0.5 ? 1 : 0, look: e > 0.5 ? 1 : 0, pointing: e > 0.5, arms: A([14, 36, 10, 74], [L(14, 26), L(36, 16), L(10, 58), L(74, -6)]) }, {}));
      blob(out, 6.4, 0, 2.7); if (f > s.b - 9) crew(cam, out, f, () => "flat");
      break;
    }
    case "crew": crew(cam, out, f, (i) => (["pained", "stern", "smile", "stern", "whistle", "flat"] as Expr[])[i]); break;
    case "jack": crew(cam, out, f, (i) => (i === 0 ? "pained" : "stern")); break;
    case "deaf": crew(cam, out, f, (i) => (i === 2 ? (n % 22 < 11 ? "whistle" : "smile_closed") : "smile_closed")); break;
    case "quiet": {
      const e = f >= B.quiet;
      out.places.push(person(cam, HIM, -2.3, 0, 2.9, FV, { mode: "stand", expr: e ? "nervous" : "shock", facing: 1, look: 1, blink: e ? lidAt(t, 5, [B.quiet / FPS]) : 0, arms: n < 9 ? ARMS.angry2 : ARMS.droop, headTilt: q(5 * smooth(ramp(f, B.quiet, B.quiet + 12)), 2) }, {}));
      blob(out, -2.3, 0, 2.9); steam(out, t, [CRASH_TX + 1.5, 1.05, 0.2], 1.2);
      break;
    }
    case "whatif": inCab(cam, out, tx, { expr: "smile", wheel: 0 }); out.places[0].z += st.truck.z - 6.5 * Math.sin(st.truck.yaw); inCar(cam, out, cx, 0, asleep()); crew(cam, out, f, () => "flat"); break;
    case "near":
      inCar(cam, out, cx, 0.3, asleep());
      SPOTS.forEach(([x, z], i) => { const sc = n > 5, r = i % 2 ? 1 : -1; out.places.push(person(cam, CREW[i], x, 0.04, z, FV, { mode: "stand", expr: sc ? "shock" : "stern", arms: sc ? (i % 3 ? ARMS.angry : ARMS.angry2) : ARMS.droop, tilt: sc ? q(3 * r + trem(3), 2) : 0, look: -1 }, {})); blob(out, x, 0.05, z); });
      break;
    case "end":
      steam(out, t, [cx + 1.5, 1.05, 0.2], 1.2); crew(cam, out, f, () => "flat");
      out.places.push(person(cam, HIM, -1.4, 0, 3.0, FV, { mode: "stand", expr: "nervous", facing: 1, arms: ARMS.droop, headTilt: 6, blink: lidAt(t, 5) }, {}),
        person(cam, ME, 0.7, 0, 3.3, FV, { mode: "stand", expr: "smile", hold: "cup", arms: A([14, 36, 10, 74], [20, 30, -10, 30]), blink: lid }, {}));
      blob(out, -1.4, 0, 3.0); blob(out, 0.7, 0, 3.3);
      break;
  }
  return out;
};
export { FPS, D0, clamp01 };
