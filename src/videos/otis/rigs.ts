// The four sets of "The Man Who Cut His Own Elevator Rope" (each built on first use, all at the origin, one visible at a
// time) and the posed rigs: Otis's hoist (platform, crosshead, bending wagon spring, iron hooks, rope) and the warehouse
// hoist whose rope snaps. Axes: x = screen right, y up, cameras look toward -z.
import * as THREE from "three";
import { V, lam, quad, boxGeo, Batch } from "./build";
import { rng, ctex, rep, stoneHD, planksHD, beamHD, cobbleHD, brick, jit } from "./paint";
import { NOINK } from "./ink";

type M4 = THREE.Matrix4;
export const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const flat = (color: string, side: THREE.Side = THREE.FrontSide) => lam("flat" + color + side, () => ({ color, side }));
const box = (b: Batch, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, tile = 0, mat?: M4) => b.add(boxGeo(V(Math.min(x0, x1), y0, Math.min(z0, z1)), V(Math.max(x0, x1), y1, Math.max(z0, z1)), tile, true), m, mat);
const cyl = (b: Batch, x: number, y0: number, y1: number, z: number, r0: number, r1: number, m: THREE.Material, n = 14) => b.add(new THREE.CylinderGeometry(r1, r0, y1 - y0, n).translate(x, (y0 + y1) / 2, z), m);
const bar = (b: Batch, a: THREE.Vector3, c: THREE.Vector3, th: number, m: THREE.Material, tz = th) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(c), tz);
  b.add(g, m, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
};
const lathe = (b: Batch, prof: [number, number][], x: number, y: number, z: number, m: THREE.Material, s = 1, n = 20) => b.add(new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r * s, h * s)), n), m, T(x, y, z));
const arcXY = (b: Batch, x: number, y: number, z: number, r: number, th: number, m: THREE.Material, seg = 20, a = Math.PI, a0 = 0, yaw = 0) =>
  b.add(new THREE.TorusGeometry(r, th, 6, seg, a), m, new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z).multiply(new THREE.Matrix4().makeRotationZ(a0)));

// ---------------- materials ----------------
const CREAM = "#eadcb8", RED = "#c2452f", BLUE = "#2f6f9f", GOLD = "#dba53a";
const deckMat = () => lam("deckM", () => ({ map: rep(planksHD(), 1, 1) }));
const flagsM = () => lam("flags", () => ({ map: stoneHD("flagsHD", ["#cfc2ac", "#c3b59e", "#d9ceba", "#bcae98"], "#8f8271") }));
const cobM = () => lam("cobbleM", () => ({ map: cobbleHD() }));
const floorM = () => lam("hallFloor", () => ({ map: rep(planksHD(), 1, 1) }));
const woodM = () => lam("beamW", () => ({ map: beamHD() }));
const brickM = (c: string) => lam("brick" + c, () => ({ map: brick(), color: c }));
const plaster = (key: string, c: string) => lam("pl" + key, () => ({ map: ctex("plaster" + key, 512, 512, (g, r) => {
  g.fillStyle = c; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,250,235,0.07)" : "rgba(70,45,60,0.06)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + 60 * r(), 6 + 26 * r(), r() * 3, 0, 6.3); g.fill(); }
}) }));
/** striped or damask wallpaper */
const paperM = (a: string, c: string, d: string) => lam("paper" + a + c, () => ({ map: ctex("wallpaper" + a + c, 512, 512, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 512, 512); g.fillStyle = c; for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 64, 512);
  g.fillStyle = d; for (let x = 32; x < 512; x += 128) for (let y = 64; y < 512; y += 128) { g.beginPath(); g.ellipse(x, y, 11, 24, 0, 0, 6.3); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 15, y + 12, 7, 15, s * 0.6, 0, 6.3); g.fill(); } }
}) }));
const ropeM = () => lam("ropeM", () => ({ map: ctex("ropeTwist", 128, 128, (g) => {
  g.fillStyle = "#d9ae6a"; g.fillRect(0, 0, 128, 128); g.lineCap = "round";
  for (let i = -3; i < 6; i++) { g.strokeStyle = "#8f6533"; g.lineWidth = 11; g.beginPath(); g.moveTo(-10, i * 43 + 50); g.lineTo(138, i * 43 - 35); g.stroke(); g.strokeStyle = "#f0cd8c"; g.lineWidth = 7; g.beginPath(); g.moveTo(-10, i * 43 + 30); g.lineTo(138, i * 43 - 55); g.stroke(); }
}) }));
export const glowMat = (color: string, k = 1) => { const m = new THREE.MeshBasicMaterial({ color, fog: false, toneMapped: false }); m.color.multiplyScalar(k); return m; };
const glowTex = () => ctex("glowDot", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(150,150,150,1)"); gr.addColorStop(1, "rgba(0,0,0,1)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
export const glowSprite = (color: string, size: number, x = 0, y = 0, z = 0) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); s.position.set(x, y, z); s.layers.set(NOINK); s.renderOrder = 6; return s; };
const shaftTex = () => ctex("lightShaft", 64, 256, (g) => { const im = g.createImageData(64, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const i = (y * 64 + x) * 4, a = Math.sin((x / 63) * Math.PI) ** 1.5 * (1 - y / 255) ** 0.8 * Math.min(1, y / 20); im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.round(255 * a); im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
/** soft sunbeam card from a down to c */
const sunbeam = (a: THREE.Vector3, c: THREE.Vector3, w: number, color: string, op: number) => {
  const m = new THREE.Mesh(quad(V(c.x - w, c.y, c.z), V(c.x + w, c.y, c.z), V(a.x + w, a.y, a.z), V(a.x - w, a.y, a.z)), new THREE.MeshBasicMaterial({ map: shaftTex(), color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.layers.set(NOINK); m.renderOrder = 4; return m;
};
/** US flag of 1851-58: 31 stars */
const flag31 = () => lam("flag31", () => ({ side: THREE.DoubleSide, map: ctex("flag31", 760, 400, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f3ecda" : "#bf3a38"; g.fillRect(0, (i * 400) / 13, 760, 400 / 13 + 1); }
  g.fillStyle = "#2c4677"; g.fillRect(0, 0, 320, (400 * 7) / 13); g.fillStyle = "#f6f0e0";
  [6, 6, 7, 6, 6].forEach((n, r) => { for (let i = 0; i < n; i++) { const x = 160 + (i - (n - 1) / 2) * 44, y = 26 + r * 41; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 - 1.571, q = k % 2 ? 5.5 : 13; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.fill(); } });
}) }));
const bannerM = (a: string, c: string) => lam("bann" + a + c, () => ({ side: THREE.DoubleSide, map: ctex("bann" + a + c, 256, 512, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 512); g.fillStyle = c; g.fillRect(18, 0, 14, 512); g.fillRect(224, 0, 14, 512); g.fillRect(0, 470, 256, 16);
  g.save(); g.translate(128, 230); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -44, 15, 34, 0, 0, 6.3); g.fill(); } g.fillStyle = a; g.beginPath(); g.arc(0, 0, 17, 0, 6.3); g.fill(); g.restore();
}) }));
/** hanging cloth with folds, top edge at y */
const cloth = (b: Batch, x: number, y: number, z: number, w: number, h: number, m: THREE.Material, yaw = 0, amp = 0.05) => {
  const g = new THREE.PlaneGeometry(w, h, 14, 4); g.translate(0, -h / 2, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, amp * Math.sin((p.getX(i) / w) * 15) * (0.3 - p.getY(i) / h)); g.computeVertexNormals();
  b.add(g, m, new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z));
};
const wheelRim = (b: Batch, x: number, y: number, z: number, r: number, m: THREE.Material, hub: THREE.Material, n = 8, yaw = 0, th = 0.07) => {
  const M = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  b.add(new THREE.TorusGeometry(r, th, 8, 36), m, M); b.add(new THREE.CylinderGeometry(r * 0.16, r * 0.16, th * 3.4, 14).rotateX(Math.PI / 2), hub, M);
  for (let i = 0; i < n; i++) b.add(new THREE.BoxGeometry(th * 0.9, r, th * 0.8).translate(0, r / 2, 0), m, M.clone().multiply(new THREE.Matrix4().makeRotationZ((i / n) * 6.283)));
};
const barrel = (b: Batch, x: number, y: number, z: number, s = 1) => {
  const w = lam("barrelW", () => ({ map: ctex("staves", 512, 256, (g, r) => { for (let i = 0; i < 12; i++) { g.fillStyle = jit(r, "#b0713c", 0.12); g.fillRect((i * 512) / 12, 0, 43, 256); g.fillStyle = "rgba(50,25,20,0.75)"; g.fillRect((i * 512) / 12, 0, 4, 256); } }) })), h = flat("#5b616e");
  lathe(b, [[0, 0], [0.27, 0], [0.34, 0.25], [0.36, 0.43], [0.34, 0.61], [0.27, 0.86], [0.24, 0.86], [0.24, 0.82], [0, 0.82]], x, y, z, w, s);
  for (const [r, yy] of [[0.305, 0.1], [0.357, 0.32], [0.357, 0.54], [0.305, 0.76]]) b.add(new THREE.CylinderGeometry(r * s + 0.012, r * s + 0.012, 0.06 * s, 20, 1, true), h, T(x, y + yy * s, z));
};
const crate = (b: Batch, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0) => {
  const M = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z), p = lam("crateW", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#f2d9a8" })), e = flat("#a5713e"), t = 0.07;
  box(b, -w / 2 + 0.02, w / 2 - 0.02, 0.02, h - 0.02, -d / 2 + 0.02, d / 2 - 0.02, p, 1, M);
  for (const sx of [-1, 1]) { box(b, sx * w / 2, sx * (w / 2 - t), 0, h, d / 2 - t, d / 2 + 0.015, e, 0, M); box(b, sx * w / 2, sx * (w / 2 - t), 0, h, -d / 2 - 0.015, -d / 2 + t, e, 0, M); }
  for (const y0 of [0, h - t]) { box(b, -w / 2 + t, w / 2 - t, y0, y0 + t, d / 2 - t, d / 2 + 0.015, e, 0, M); box(b, -w / 2, -w / 2 + t, y0, y0 + t, -d / 2 + t, d / 2 - t, e, 0, M); box(b, w / 2 - t, w / 2, y0, y0 + t, -d / 2 + t, d / 2 - t, e, 0, M); }
  const a = new THREE.BoxGeometry(t, Math.hypot(w - 2 * t, h - 2 * t), 0.03); b.add(a, e, M.clone().multiply(T(0, h / 2, d / 2)).multiply(new THREE.Matrix4().makeRotationZ(Math.atan2(w - 2 * t, h - 2 * t))));
};
const palm = (b: Batch, x: number, y: number, z: number, h: number, seed = 1) => {
  const r = rng(seed * 17 + 3), pot = flat("#b5573a"), g1 = flat("#4f9148", THREE.DoubleSide), g2 = flat("#6bab50", THREE.DoubleSide);
  lathe(b, [[0, 0], [0.24, 0], [0.34, 0.42], [0.38, 0.42], [0.38, 0.5], [0.3, 0.5], [0.28, 0.45], [0, 0.45]], x, y, z, pot); cyl(b, x, y + 0.4, y + h * 0.5, z, 0.07, 0.05, flat("#7a5636"), 8);
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 6.283 + r(), L = h * (0.45 + 0.2 * r()), up = 0.35 + 0.7 * r(), pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 5; k++) { const t = k / 5; pts.push(V(x + Math.cos(a) * L * t, y + h * 0.5 + L * (up * t - 0.95 * t * t), z + Math.sin(a) * L * t)); }
    for (let k = 0; k < 5; k++) { const w0 = 0.15 * Math.sin(Math.PI * (0.12 + 0.86 * (k / 5))), w1 = 0.15 * Math.sin(Math.PI * (0.12 + 0.86 * ((k + 1) / 5))), sx = -Math.sin(a), sz = Math.cos(a), p = pts[k], q = pts[k + 1];
      b.add(quad(V(p.x - sx * w0, p.y, p.z - sz * w0), V(p.x + sx * w0, p.y, p.z + sz * w0), V(q.x + sx * w1, q.y, q.z + sz * w1), V(q.x - sx * w1, q.y, q.z - sz * w1)), i % 2 ? g1 : g2); }
  }
};
const urn = (b: Batch, x: number, y: number, z: number, s: number, m: THREE.Material) => lathe(b, [[0, 0], [0.22, 0], [0.22, 0.05], [0.08, 0.12], [0.07, 0.2], [0.26, 0.42], [0.3, 0.62], [0.2, 0.8], [0.17, 0.9], [0.25, 0.98], [0.22, 0.99], [0, 0.9]], x, y, z, m, s);
const gaslamp = (b: Batch, root: THREE.Object3D, x: number, z: number, lit: THREE.Material) => {
  const i = flat("#2f3a46"); lathe(b, [[0.2, 0], [0.2, 0.18], [0.11, 0.3], [0.07, 0.8], [0.055, 2.9], [0.1, 3.0], [0.05, 3.05]], x, 0, z, i, 1, 12); box(b, x - 0.28, x + 0.28, 2.66, 2.7, z - 0.02, z + 0.02, i);
  b.add(new THREE.CylinderGeometry(0.2, 0.12, 0.42, 6), lit, T(x, 3.27, z)); b.add(new THREE.ConeGeometry(0.27, 0.22, 6), i, T(x, 3.6, z)); b.add(new THREE.SphereGeometry(0.05, 8, 6), i, T(x, 3.74, z));
  root.add(glowSprite("#ffb55a", 1.5, x, 3.27, z));
};

// ---------------- hoist ----------------
export const RAIL_X = 1.72, PITCH = 0.17, TOP = 6, CROSS = 2.72, SHEAVE = 13.0;
const iron = () => lam("ironM", () => ({ color: "#6c7686" })), ironD = () => lam("ironD", () => ({ color: "#444c5a" }));
/** the two timber guide rails with their saw-toothed iron racks */
const guides = (b: Batch, y1: number, z = 0) => {
  const w = woodM(), rk = lam("rackM", () => ({ color: "#98a2b0" }));
  for (const s of [-1, 1]) {
    box(b, s * (RAIL_X + 0.1), s * (RAIL_X + 0.34), 0, y1, z - 0.13, z + 0.13, w, 2);
    const sh = new THREE.Shape(); sh.moveTo(0.1, 0); // teeth point inwards; flat top edges catch the hook
    const n = Math.floor((y1 - 0.2) / PITCH);
    for (let i = 0; i < n; i++) { sh.lineTo(0.06, i * PITCH); sh.lineTo(-0.04, (i + 1) * PITCH - 0.03); sh.lineTo(0.06, (i + 1) * PITCH - 0.03); } sh.lineTo(0.1, n * PITCH); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }).translate(0, 0, -0.08);
    b.add(g, rk, s > 0 ? T(RAIL_X, 0, z) : new THREE.Matrix4().makeRotationY(Math.PI).setPosition(-RAIL_X, 0, z));
  }
};
const tube = (mesh: THREE.Mesh, pts: THREE.Vector3[], r: number, per = 0.16) => {
  mesh.geometry.dispose(); const c = new THREE.CatmullRomCurve3(pts), L = c.getLength(), g = new THREE.TubeGeometry(c, Math.max(6, Math.min(60, Math.ceil(L * 4))), r, 10);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * L) / per, uv.getY(i) * 2); mesh.geometry = g;
};
export type HoistPose = { y: number; bend: number; cut: number | null; fray?: number; shake?: number; hi?: number };
const LEAVES = 5, NS = 18;
export class Hoist {
  g = new THREE.Group(); car = new THREE.Group(); private leaves: THREE.Mesh[] = []; private hooks: THREE.Mesh[] = []; private rope: THREE.Mesh; private stub: THREE.Mesh; private ring: THREE.Mesh; private links: THREE.Mesh[] = [];
  private fibres: THREE.Mesh; private hookM: THREE.MeshLambertMaterial; private cargoG = new THREE.Group();
  constructor(root: THREE.Object3D, cargo: "show" | "empty", private sheave = SHEAVE) {
    root.add(this.g); this.g.add(this.car);
    const b = new Batch(), w = woodM(), I = iron(), D = ironD();
    box(b, -1.56, 1.56, -0.14, 0, -1.0, 1.0, deckMat(), 2);
    for (const z of [-0.98, 0.98]) box(b, -1.6, 1.6, -0.3, -0.08, z - 0.07, z + 0.07, w, 2); for (const x of [-1.5, 1.5]) box(b, x - 0.07, x + 0.07, -0.3, -0.1, -1, 1, w, 2);
    for (const s of [-1, 1]) { box(b, s * 1.42, s * 1.58, 0, CROSS, -0.08, 0.08, w, 2); bar(b, V(s * 1.5, 0.95, 0), V(s * 1.5, 0, 0.92), 0.06, I); bar(b, V(s * 1.5, 0.95, 0), V(s * 1.5, 0, -0.92), 0.06, I); box(b, s * 1.38, s * 1.62, CROSS - 0.34, CROSS - 0.26, -0.11, 0.11, I); box(b, s * 1.38, s * 1.62, 0.02, 0.1, -0.11, 0.11, I);
      box(b, s * 1.58, s * 1.7, CROSS - 0.2, CROSS - 0.05, -0.12, 0.12, D); }
    box(b, -1.6, 1.6, CROSS - 0.02, CROSS + 0.2, -0.12, 0.12, w, 2);
    for (const x of [-1.1, -0.4, 0.4, 1.1]) b.add(new THREE.SphereGeometry(0.035, 10, 8), D, T(x, CROSS + 0.09, 0.13));
    b.build(this.car);
    const c = new Batch(); if (cargo === "show") { barrel(c, -1.05, 0, -0.5); barrel(c, -0.45, 0, -0.68); barrel(c, -0.98, 0, 0.42, 0.82); crate(c, 0.98, 0, -0.42, 0.85, 0.74, 0.8, 0.08); crate(c, 0.94, 0.74, -0.45, 0.6, 0.5, 0.56, -0.25); crate(c, 1.05, 0, 0.5, 0.55, 0.45, 0.5, 0.2); }
    c.build(this.cargoG); this.car.add(this.cargoG);
    const steel = [lam("leafA", () => ({ color: "#4f8fc4" })), lam("leafB", () => ({ color: "#3f78ab" }))];
    for (let i = 0; i < LEAVES; i++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), steel[i % 2]); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; this.leaves.push(m); this.car.add(m); }
    this.hookM = lam("hookM", () => ({ color: "#d8532f" }));
    for (const s of [-1, 1]) { const sh = new THREE.Shape([[-0.2, -0.07], [0.15, -0.07], [0.15, -0.05], [0.04, 0.09], [-0.2, 0.09]].map(([x, y]) => new THREE.Vector2(s * x, y))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.28, bevelEnabled: false }).translate(0, 0, -0.14), this.hookM); if (s < 0) this.hookM.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; this.hooks.push(m); this.car.add(m);
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.26), D); this.links.push(l); this.car.add(l); }
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.032, 8, 20), D); this.car.add(this.ring);
    this.rope = new THREE.Mesh(new THREE.BufferGeometry(), ropeM()); this.stub = new THREE.Mesh(new THREE.BufferGeometry(), ropeM()); for (const m of [this.rope, this.stub]) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; this.g.add(m); }
    const fb = new Batch(), r = rng(4); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; bar(fb, V(Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04), V(Math.cos(a) * (0.1 + 0.07 * r()), 0.15 + 0.1 * r(), Math.sin(a) * (0.1 + 0.07 * r())), 0.018, flat("#f0cd8c")); } const fg = new THREE.Group(); fb.build(fg); this.fibres = fg.children[0] as THREE.Mesh; this.fibres.matrixAutoUpdate = true; this.g.add(this.fibres);
  }
  /** height of the rope's cut point above the platform */
  static CUT = CROSS + 2.12;
  /** centre of the spring above the crosshead, and half length, for a bend 0 (flat) .. 1 (pulled) */
  static spring = (b: number) => ({ h: 0.3 + 0.36 * b, x: 1.6 - 0.17 * b });
  pose(p: HoistPose) {
    this.car.position.set(0, p.y, 0); this.car.rotation.z = p.shake ?? 0;
    const S = Hoist.spring(p.bend), y0 = CROSS + 0.3;
    for (let i = 0; i < LEAVES; i++) {
      const half = S.x * (1 - 0.17 * i), th = 0.042, off = -i * (th + 0.006), pos: number[] = [], yy = (x: number) => y0 + (S.h - 0.3) * (1 - (x / S.x) ** 2) + off;
      for (let k = 0; k < NS; k++) {
        const xa = -half + (2 * half * k) / NS, xb = -half + (2 * half * (k + 1)) / NS, a = yy(xa), c = yy(xb), d = 0.1;
        const Q = (q: number[][]) => pos.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
        Q([[xa, a, d], [xb, c, d], [xb, c + th, d], [xa, a + th, d]]); Q([[xa, a + th, d], [xb, c + th, d], [xb, c + th, -d], [xa, a + th, -d]]); Q([[xb, c, -d], [xa, a, -d], [xa, a + th, -d], [xb, c + th, -d]]); Q([[xa, a, -d], [xb, c, -d], [xb, c, d], [xa, a, d]]);
        if (k === 0) Q([[xa, a, -d], [xa, a, d], [xa, a + th, d], [xa, a + th, -d]]); if (k === NS - 1) Q([[xb, c, d], [xb, c, -d], [xb, c + th, -d], [xb, c + th, d]]);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.computeVertexNormals(); this.leaves[i].geometry.dispose(); this.leaves[i].geometry = g;
    }
    this.hooks.forEach((m, i) => { const s = i ? 1 : -1; m.position.set(s * (S.x + 0.005), y0 + 0.02, 0); m.rotation.z = -s * 0.44 * p.bend; });
    this.links.forEach((m, i) => { const s = i ? 1 : -1; m.position.set(s * (S.x - 0.28), y0 - 0.02, 0); });
    this.hookM.emissive.set("#ff5a20"); this.hookM.emissiveIntensity = 0.0 + (p.hi ?? 0) * 0.5;
    const cy = y0 + S.h - 0.3 + 0.04, ry = p.y + cy + 0.14; this.ring.position.set(0, cy + 0.08, 0);
    const cutY = p.y + Hoist.CUT, R = 0.055; this.fibres.visible = !!p.fray || p.cut !== null;
    if (p.cut === null) { this.stub.visible = false; tube(this.rope, [V(0, ry, 0), V(0, (ry + this.sheave) / 2, 0), V(0, this.sheave, 0)], R); this.fibres.position.set(0, cutY, 0); this.fibres.scale.setScalar(0.6 + 0.8 * (p.fray ?? 0)); }
    else { // upper end whips up and swings, lower end falls limp over the crosshead
      const t = p.cut, up = Math.min(1.5, 7 * t) * Math.exp(-0.15 * t) , sw = 0.5 * Math.sin(t * 7) * Math.exp(-t * 0.9), yb = cutY + 0.25 + up * 0.7;
      tube(this.rope, [V(sw, yb, 0.02), V(sw * 0.8 + 0.1 * Math.exp(-t) * Math.sin(t * 17), yb + 0.5, 0), V(sw * 0.3, yb + 1.2, 0), V(0, this.sheave, 0)], R);
      const k = Math.min(1, t * 2.6), L = Hoist.CUT - cy - 0.1, e = k * k; this.stub.visible = true;
      tube(this.stub, [V(0, ry, 0), V(0.05 + 0.1 * e, ry + L * 0.35 * (1 - 0.55 * e), 0.03 + 0.1 * e), V(0.12 + 0.42 * e, ry + L * (0.7 - 0.62 * e), 0.05 + 0.2 * e), V(0.1 + 0.62 * e, ry + L * (1 - 1.3 * e), 0.04 + 0.24 * e)], R);
      this.fibres.position.set(sw, yb - 0.14, 0.02); this.fibres.scale.setScalar(1.2);
    }
  }
}
const sheaveInto = (b: Batch, x: number, y: number, z: number, r = 0.34) => { b.add(new THREE.TorusGeometry(r, 0.07, 8, 26), ironD(), new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(x, y, z)); b.add(new THREE.CylinderGeometry(r, r, 0.07, 22).rotateZ(Math.PI / 2), iron(), T(x, y, z)); b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 10).rotateZ(Math.PI / 2), ironD(), T(x, y, z)); };

// ---------------- set 1: the Crystal Palace ----------------
export const DECK_Y = TOP + CROSS + 1.15; // axeman's plank
const buildPalace = (root: THREE.Group) => {
  const b = new Batch(), cr = flat(CREAM), rd = flat(RED), bl = flat(BLUE), gd = flat(GOLD), fl = floorM();
  b.add(quad(V(-26, 0, 30), V(26, 0, 30), V(26, 0, -40), V(-26, 0, -40), 13, 17.5), fl);
  box(b, -1.6, 1.6, 0.0, 0.03, 2.6, 30, lam("carpet", () => ({ map: ctex("carpet", 512, 512, (g) => { g.fillStyle = "#a8343a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#e0b04a"; g.fillRect(24, 0, 14, 512); g.fillRect(474, 0, 14, 512); g.fillStyle = "#7f2230"; for (let y = 0; y < 512; y += 128) for (const x of [150, 362]) { g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x + 50, y + 64); g.lineTo(x, y + 118); g.lineTo(x - 50, y + 64); g.fill(); } }) })), 3.2);
  const Z0 = -35, Z1 = 25, N = 7, G = 5, U = 10.4;
  for (const s of [-1, 1]) {
    // gallery floor + fascia
    box(b, s * 7.1, s * 13, G - 0.12, G, Z0, Z1, fl, 4); box(b, s * 6.95, s * 7.12, G - 0.42, G + 0.06, Z0, Z1, bl); box(b, s * 6.9, s * 7.16, G - 0.47, G - 0.4, Z0, Z1, gd); box(b, s * 6.9, s * 7.16, G + 0.05, G + 0.12, Z0, Z1, gd);
    box(b, s * 6.95, s * 7.12, U - 0.42, U, Z0, Z1, bl); box(b, s * 6.9, s * 7.16, U, U + 0.08, Z0, Z1, gd);
    // railing
    box(b, s * 6.98, s * 7.08, G + 0.98, G + 1.05, Z0, Z1, rd); for (let z = Z0; z < Z1; z += 0.42) { box(b, s * 7.01, s * 7.05, G + 0.1, G + 1, z, z + 0.04, cr); }
    for (let z = Z0; z < Z1 - 0.1; z += 0.84) arcXY(b, s * 7.03, G + 0.55, z + 0.42, 0.2, 0.018, gd, 12, 6.283, 0, Math.PI / 2);
    for (let z = Z0; z <= Z1; z += 5) {
      for (const [y0, y1] of [[0, G - 0.45], [G, U - 0.45]]) {
        lathe(b, [[0.3, 0], [0.3, 0.3], [0.2, 0.42], [0.15, 0.55], [0.13, y1 - y0 - 0.6], [0.2, y1 - y0 - 0.5], [0.16, y1 - y0 - 0.42], [0.3, y1 - y0 - 0.05], [0.3, y1 - y0]], s * 7.03, y0, z, cr, 1, 14);
        b.add(new THREE.CylinderGeometry(0.155, 0.155, 0.16, 14), rd, T(s * 7.03, y0 + 1.5, z)); b.add(new THREE.CylinderGeometry(0.21, 0.21, 0.07, 14), gd, T(s * 7.03, y1 - 0.5, z));
        if (z < Z1 - 1) { arcXY(b, s * 7.03, y1 - 2.3, z + 2.5, 2.3, 0.07, rd, 22, Math.PI, 0, Math.PI / 2); arcXY(b, s * 7.03, y1 - 2.3, z + 2.5, 1.98, 0.04, gd, 22, Math.PI, 0, Math.PI / 2); for (const d of [-1, 1]) arcXY(b, s * 7.03, y1 - 0.42, z + 2.5 + d * 1.98, 0.36, 0.035, cr, 14, 6.283, 0, Math.PI / 2); }
      }
      // aisle outer glass wall posts
      box(b, s * 12.9, s * 13.1, 0, U, z - 0.1, z + 0.1, cr);
    }
    for (let z = Z0; z < Z1; z += 1.25) box(b, s * 12.97, s * 13.03, 0, U, z - 0.03, z + 0.03, cr); for (const y of [1.2, 3.2, 6.6, 8.6]) box(b, s * 12.95, s * 13.05, y, y + 0.1, Z0, Z1, cr); box(b, s * 12.9, s * 13.1, 0, 1.2, Z0, Z1, bl);
    for (let z = Z0; z <= Z1; z += 2.5) bar(b, V(s * 7, U, z), V(s * 13, U - 0.8, z), 0.09, cr);
  }
  // barrel vault ribs + purlins
  for (let z = Z0; z <= Z1; z += 2.5) { const main = (z - Z0) % 5 < 0.1; arcXY(b, 0, U, z, N, main ? 0.12 : 0.05, main ? rd : cr, 36); if (main) arcXY(b, 0, U, z, N - 0.42, 0.045, gd, 36); }
  for (let i = 1; i < 12; i++) { const a = (i / 12) * Math.PI, x = Math.cos(a) * N, y = U + Math.sin(a) * N; box(b, x - 0.035, x + 0.035, y - 0.035, y + 0.035, Z0, Z1, i === 6 ? gd : cr); }
  for (let z = Z0; z < Z1; z += 5) for (let i = 1; i < 12; i++) { const a = (i / 12) * Math.PI, x = Math.cos(a) * (N - 0.21), y = U + Math.sin(a) * (N - 0.21); b.add(new THREE.BoxGeometry(0.03, 0.4, 0.05), cr, new THREE.Matrix4().makeRotationZ(a - Math.PI / 2).setPosition(x, y, z)); }
  // end wall: great fan window over painted panels
  const ez = Z0 - 0.3; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; bar(b, V(Math.cos(a) * 1.3, U + Math.sin(a) * 1.3, ez), V(Math.cos(a) * N, U + Math.sin(a) * N, ez), i % 2 ? 0.07 : 0.14, i % 2 ? cr : rd); } for (const r of [1.3, 3.2, 5.1, 7]) arcXY(b, 0, U, ez, r, r > 6 ? 0.18 : 0.08, r > 6 ? bl : gd, 40);
  box(b, -N, N, U - 0.5, U, ez - 0.15, ez + 0.15, bl); box(b, -N, N, U, U + 0.1, ez - 0.2, ez + 0.2, gd); box(b, -13, 13, G - 0.5, G, ez - 0.15, ez + 0.15, bl);
  for (let x = -12.5; x <= 12.5; x += 1.25) box(b, x - 0.05, x + 0.05, 0, U, ez - 0.05, ez + 0.05, cr); for (const y of [1.4, 3.1, 6.6, 8.4]) box(b, -13, 13, y, y + 0.1, ez - 0.06, ez + 0.06, cr); box(b, -13, 13, 0, 1.4, ez - 0.1, ez + 0.1, rd);
  // flags + banners
  cloth(b, 0, 9.6, Z0 + 0.6, 5.6, 3.0, flag31(), 0, 0.12);
  const BN = [bannerM("#b93a3a", "#f0cf6a"), bannerM("#2f5f9a", "#f3ead2"), bannerM("#3f7f58", "#f0cf6a"), bannerM("#e0a63a", "#8f2f38")];
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { cloth(b, s * 6.86, G - 0.5, Z0 + 2.5 + i * 5, 1.1, 2.0, BN[(i + (s > 0 ? 2 : 0)) % 4], s > 0 ? -Math.PI / 2 : Math.PI / 2); cloth(b, s * 6.86, U - 0.5, Z0 + 2.5 + i * 5, 1.3, 2.3, BN[(i + (s > 0 ? 1 : 3)) % 4], s > 0 ? -Math.PI / 2 : Math.PI / 2); }
  // exhibits
  const marble = flat("#f1ead9"), stone = lam("pedS", () => ({ map: rep(stoneHD(), 0.4, 0.4) })), ped = (x: number, z: number, h = 1.3) => { box(b, x - 0.62, x + 0.62, 0, 0.2, z - 0.62, z + 0.62, stone, 1.5); box(b, x - 0.48, x + 0.48, 0.2, h - 0.15, z - 0.48, z + 0.48, flat("#4f7f8a")); box(b, x - 0.58, x + 0.58, h - 0.15, h, z - 0.58, z + 0.58, stone, 1.5); };
  for (const [x, z, k] of [[-4.6, -5, 0], [4.7, -5.5, 1], [-4.7, -14, 1], [4.6, -15, 0], [-4.6, -25, 0], [4.6, -25, 1]] as const) { ped(x, z); if (k) urn(b, x, 1.3, z, 1.7, flat("#3f78ab")); else { // draped figure
    lathe(b, [[0, 0], [0.42, 0], [0.34, 0.5], [0.26, 1.1], [0.3, 1.45], [0.2, 1.62], [0.08, 1.7], [0.08, 1.78], [0.15, 1.86], [0.17, 1.98], [0.12, 2.12], [0, 2.16]], x, 1.3, z, marble, 1, 16); bar(b, V(x + 0.22, 2.75, z), V(x + 0.55, 3.5, z), 0.1, marble); b.add(new THREE.ConeGeometry(0.13, 0.35, 10), gd, T(x + 0.57, 3.7, z)); } }
  { // beam engine with flywheel
    const gr = flat("#3f7f58"); wheelRim(b, -2.0, 2.1, -18, 1.9, rd, gd, 8, 0.35, 0.13); box(b, -3.4, 3.2, 0, 0.5, -19.2, -16.8, stone, 2); for (const x of [0.6, 1.5]) cyl(b, x, 0.5, 3.4, -18, 0.17, 0.13, gr); bar(b, V(-1.6, 3.2, -18), V(3.0, 3.9, -18), 0.34, gr); cyl(b, 2.6, 0.5, 2.2, -18, 0.5, 0.5, bl); cyl(b, 2.6, 2.2, 3.8, -18, 0.07, 0.07, iron()); bar(b, V(-1.5, 3.2, -17.8), V(-2.0, 1.3, -17.6), 0.11, iron()); for (const y of [0.9, 1.8]) b.add(new THREE.CylinderGeometry(0.54, 0.54, 0.09, 20), gd, T(2.6, y, -18)); }
  for (const [x, z] of [[-6.1, -2], [6.1, -2], [-6.1, -10], [6.1, -10], [-2.9, -9], [2.9, -9]]) palm(b, x, 0, z, 2.6, x * 3 + z);
  // hoist tower in the crossing
  guides(b, SHEAVE - 0.3); const w = woodM();
  for (const s of [-1, 1]) { box(b, s * 1.82, s * 2.06, SHEAVE - 0.3, SHEAVE + 0.55, -0.13, 0.13, w, 2); for (const y of [0.05]) { bar(b, V(s * 1.94, 2.8, -0.1), V(s * 3.3, y, -0.9), 0.14, w); bar(b, V(s * 1.94, 2.8, 0.1), V(s * 3.3, y, 0.9), 0.14, w); } }
  box(b, -2.4, 2.4, SHEAVE + 0.3, SHEAVE + 0.62, -0.18, 0.18, w, 2); box(b, -0.3, 0.3, SHEAVE + 0.1, SHEAVE + 0.3, -0.12, 0.12, ironD()); sheaveInto(b, 0, SHEAVE, -0.34);
  // axeman's scaffold (right of the shaft)
  const main = b, sg = new THREE.Group(); sg.name = "scaffold"; root.add(sg); { const b = new Batch(), sx0 = 0.42, sx1 = 3.9; void main; box(b, sx0, sx1, DECK_Y - 0.1, DECK_Y, 0.3, 1.35, deckMat(), 2); for (const z of [0.4, 1.25]) box(b, sx0, sx1, DECK_Y - 0.24, DECK_Y - 0.1, z - 0.06, z + 0.06, w, 2);
  for (const x of [2.5, 3.8]) for (const z of [0.4, 1.25]) box(b, x - 0.07, x + 0.07, 0, DECK_Y - 0.1, z - 0.07, z + 0.07, w, 2); for (let y = 0.6; y < DECK_Y - 2; y += 2.1) { bar(b, V(2.5, y, 1.28), V(3.8, y + 1.9, 1.28), 0.08, w); box(b, 2.44, 3.86, y - 0.05, y + 0.05, 1.2, 1.3, w); } box(b, 3.74, 3.86, DECK_Y, DECK_Y + 1, 0.35, 0.45, w); b.build(sg); }
  // rope barrier round the base
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.02 + (0.96 * i) / 8), x = 3.4 * Math.cos(a), z = 0.6 + 2.3 * Math.sin(a); cyl(b, x, 0, 0.95, z, 0.04, 0.04, gd, 10); b.add(new THREE.SphereGeometry(0.07, 10, 8), gd, T(x, 1.0, z)); if (i) { const a0 = Math.PI * (0.02 + (0.96 * (i - 1)) / 8), p = V(3.4 * Math.cos(a0), 0.9, 0.6 + 2.3 * Math.sin(a0)), q = V(x, 0.9, z), m = p.clone().add(q).multiplyScalar(0.5); m.y = 0.66; b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, m, q]), 10, 0.035, 6), flat("#a8343a")); } }
  b.build(root);
  for (const [x, z, op] of [[-5, -6, 0.2], [1, -13, 0.22], [5, -3, 0.16], [-2, -22, 0.2], [4, -27, 0.2]]) root.add(sunbeam(V(x + 4, 17, z), V(x - 3, 0.1, z + 1), 1.5, "#ffe9b8", op));
};

// ---------------- set 2: a New York street, 1854 ----------------
type Win = { w: number; h: number; arch?: boolean; lit?: boolean };
const windowInto = (b: Batch, x: number, y: number, z: number, o: Win, frame: THREE.Material, trim: THREE.Material, glass: THREE.Material) => {
  const { w, h } = o; box(b, x - w / 2, x + w / 2, y, y + h, z - 0.02, z + 0.015, glass);
  for (const s of [-1, 1]) box(b, x + s * (w / 2), x + s * (w / 2 + 0.09), y, y + h, z, z + 0.09, frame); box(b, x - w / 2, x + w / 2, y + h * 0.5 - 0.03, y + h * 0.5 + 0.04, z, z + 0.07, frame); box(b, x - 0.03, x + 0.03, y, y + h, z, z + 0.055, frame);
  box(b, x - w / 2 - 0.18, x + w / 2 + 0.18, y - 0.14, y, z, z + 0.2, trim);
  if (o.arch) { arcXY(b, x, y + h, z + 0.04, w / 2 + 0.05, 0.09, trim, 16); const g = new THREE.CircleGeometry(w / 2, 16, 0, Math.PI); b.add(g, glass, T(x, y + h, z + 0.016)); box(b, x - 0.09, x + 0.09, y + h + w / 2 - 0.05, y + h + w / 2 + 0.24, z, z + 0.16, trim); }
  else { box(b, x - w / 2 - 0.16, x + w / 2 + 0.16, y + h, y + h + 0.17, z, z + 0.16, trim); }
};
const GLASS = () => lam("glassDay", () => ({ map: ctex("glassDay", 128, 256, (g) => { const a = g.createLinearGradient(0, 0, 60, 256); a.addColorStop(0, "#9cc4dc"); a.addColorStop(0.5, "#587f9e"); a.addColorStop(1, "#36536f"); g.fillStyle = a; g.fillRect(0, 0, 128, 256); g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.moveTo(20, 0); g.lineTo(60, 0); g.lineTo(0, 130); g.lineTo(0, 50); g.fill(); g.fillStyle = "rgba(246,236,214,0.9)"; for (const s of [0, 1]) { g.beginPath(); g.moveTo(s * 128, 0); g.quadraticCurveTo(s ? 92 : 36, 90, s ? 124 : 4, 190); g.lineTo(s * 128, 190); g.fill(); } }) }));
const rowHouse = (b: Batch, x0: number, x1: number, H: number, fl: number, wall: THREE.Material, tile: number, o: { arch?: boolean; trim: string; frame: string; awning?: string; shop?: boolean }, z = -6, dir = 1) => {
  const M = dir > 0 ? undefined : null, tr = flat(o.trim), fr = flat(o.frame), g = GLASS(), W = x1 - x0, n = Math.max(2, Math.round(W / 2.0)), fh = (H - 4.2) / (fl - 1);
  const bb = new Batch(), loc = new THREE.Group(); // built facing +z at z = 0, then placed
  box(bb, x0, x1, 0, H, -9, 0, wall, tile); box(bb, x0 - 0.02, x1 + 0.02, H, H + 0.16, -9, 0.3, tr); box(bb, x0, x1, H - 0.5, H - 0.36, 0, 0.16, tr); for (let x = x0 + 0.25; x < x1 - 0.1; x += 0.7) box(bb, x, x + 0.2, H - 0.36, H, 0, 0.24, tr);
  box(bb, x0, x1, 3.75, 4.0, 0, 0.22, tr);
  for (let f = 1; f < fl; f++) for (let i = 0; i < n; i++) windowInto(bb, x0 + ((i + 0.5) * W) / n, 4.2 + (f - 1) * fh + 0.45, 0, { w: 0.95, h: Math.min(1.9, fh - 1.1), arch: o.arch }, fr, tr, g);
  if (o.shop !== false) { const c = flat(o.frame); for (let i = 0; i <= n; i++) { const x = x0 + (i * W) / n; box(bb, x - 0.14, x + 0.14, 0, 3.75, 0, 0.2, c); } for (let i = 0; i < n; i++) { const xa = x0 + (i * W) / n + 0.2, xb = x0 + ((i + 1) * W) / n - 0.2, door = i === Math.floor(n / 2); if (door) { box(bb, xa + 0.1, xb - 0.1, 0.15, 2.7, -0.02, 0.08, flat("#6e3b2c")); box(bb, xa + 0.3, xb - 0.3, 1.2, 2.5, 0.05, 0.1, g); box(bb, xa, xb, 0, 0.15, 0, 0.5, flat("#b7aa98")); } else { box(bb, xa, xb, 0, 0.7, 0, 0.14, c); box(bb, xa, xb, 0.7, 3.2, -0.02, 0.03, g); box(bb, (xa + xb) / 2 - 0.03, (xa + xb) / 2 + 0.03, 0.7, 3.2, 0, 0.08, c); } box(bb, xa, xb, 3.2, 3.3, 0, 0.14, c); }
    if (o.awning) { const A = lam("awn" + o.awning, () => ({ side: THREE.DoubleSide, map: ctex("awn" + o.awning, 256, 64, (q) => { q.fillStyle = "#f5ecd6"; q.fillRect(0, 0, 256, 64); q.fillStyle = o.awning!; for (let i = 0; i < 4; i++) q.fillRect(i * 64, 0, 32, 64); }) })); bb.add(quad(V(x0 + 0.1, 2.75, 1.5), V(x1 - 0.1, 2.75, 1.5), V(x1 - 0.1, 3.6, 0.1), V(x0 + 0.1, 3.6, 0.1), W / 1.6, 1), A); bb.add(quad(V(x0 + 0.1, 2.45, 1.52), V(x1 - 0.1, 2.45, 1.52), V(x1 - 0.1, 2.75, 1.5), V(x0 + 0.1, 2.75, 1.5), W / 1.6, 0.4), A); } }
  for (const x of [x0 + W * 0.2, x0 + W * 0.75]) { box(bb, x - 0.4, x + 0.4, H, H + 1.3, -4, -3.3, brickM("#d9a58c"), 2); for (const d of [-0.18, 0.18]) cyl(bb, x + d, H + 1.3, H + 1.65, -3.65, 0.12, 0.1, flat("#b5573a"), 10); }
  bb.build(loc); loc.position.z = z; if (M === null) { loc.rotation.y = Math.PI; }
  loc.updateMatrixWorld(true); loc.children.forEach((c) => b.add((c as THREE.Mesh).geometry, (c as THREE.Mesh).material as THREE.Material, loc.matrix));
};
export const WH = { x: 6.5, z: -4.6, top: 9.3 };
const buildStreet = (root: THREE.Group) => {
  const b = new Batch(), r = rng(31), kerb = lam("kerb", () => ({ map: rep(stoneHD(), 0.5, 0.5) }));
  b.add(quad(V(-70, 0, 7), V(70, 0, 7), V(70, 0, -2.2), V(-70, 0, -2.2), 28, 1.85), cobM());
  for (const [z0, z1] of [[-6.2, -2.2], [7, 11]]) { box(b, -70, 70, 0, 0.16, z0, z1, flagsM(), 2.4); } box(b, -70, 70, 0, 0.18, -2.3, -2.05, kerb, 2); box(b, -70, 70, 0, 0.18, 6.9, 7.12, kerb, 2);
  // near side: shop row with the brick warehouse
  const red = brickM("#e59a80"), buff = plaster("buff", "#dcb878"), cream = plaster("cream", "#e8d6ae"), brown = plaster("brown", "#b87a58"), sage = plaster("sage", "#9db08a");
  rowHouse(b, -6.5, 0.9, 11.2, 4, buff, 4, { trim: "#f0e4c8", frame: "#2f6a5a", awning: "#c2452f", arch: true });
  rowHouse(b, -13.5, -6.6, 13.4, 5, brickM("#d98a72"), 3, { trim: "#eadcc0", frame: "#3a4a6a", awning: "#3f6fa5" }); rowHouse(b, -21.5, -13.6, 10.4, 4, cream, 4, { trim: "#c98a5a", frame: "#7a3a34", awning: "#4f8a58", arch: true }); rowHouse(b, -30, -21.6, 12.6, 4, brown, 4, { trim: "#ecd9b8", frame: "#3a4a3a" }); rowHouse(b, -40, -30.1, 11, 4, sage, 4, { trim: "#efe3c8", frame: "#5a3b2a", awning: "#c2452f" });
  rowHouse(b, 12.2, 19.4, 11.6, 4, sage, 4, { trim: "#f0e4c8", frame: "#6a3a2e", awning: "#e0a63a", arch: true }); rowHouse(b, 19.5, 27, 13.6, 5, brickM("#d98a72"), 3, { trim: "#eadcc0", frame: "#2f5a5f" }); rowHouse(b, 27.1, 36, 10.6, 4, cream, 4, { trim: "#c98a5a", frame: "#3a4a6a", awning: "#c2452f" }); rowHouse(b, 36.1, 46, 12.4, 4, brown, 4, { trim: "#ecd9b8", frame: "#3a4a3a" });
  // far side (behind the lens in most shots, closes the street in the long views)
  const far = [red, buff, brickM("#d98a72"), cream, brown, sage]; for (let i = 0; i < 9; i++) rowHouse(b, -44 + i * 9.6, -44 + i * 9.6 + 9.5, 10 + 3.5 * r(), 4, far[i % 6], 4, { trim: "#efe3c8", frame: ["#3a4a6a", "#6a3a2e", "#2f6a5a"][i % 3], awning: i % 2 ? "#3f6fa5" : undefined, arch: i % 3 === 0 }, 11, -1);
  { // warehouse, x 1 .. 12, open hoist bay in the middle
    const x0 = 1, x1 = 12.1, H = 12.4, z = -6, tr = flat("#d9c4a0"), ir = ironD(), w = woodM(), gl = GLASS(), fr = flat("#4a3a34"), cx = WH.x;
    box(b, x0, cx - 1.75, 0, H, -15, z, red, 3); box(b, cx + 1.75, x1, 0, H, -15, z, red, 3); box(b, cx - 1.75, cx + 1.75, 9.9, H, -15, z, red, 3); box(b, cx - 1.75, cx + 1.75, 0, 9.9, -9.6, -9.3, flat("#5b4438"));
    for (const s of [-1, 1]) box(b, cx + s * 1.75, cx + s * 1.98, 0, 9.9, z, z + 0.14, tr); box(b, cx - 2.1, cx + 2.1, 9.9, 10.25, z, z + 0.24, tr);
    for (const y of [3.2, 6.4]) { box(b, cx - 1.75, cx + 1.75, y - 0.2, y, -9.3, z - 0.1, w, 2); for (let i = 0; i < 3; i++) crate(b, cx - 1 + i * 0.95, y, -8 + 0.5 * (i % 2), 0.8, 0.7, 0.7, i); }
    box(b, x0, x1, H, H + 0.2, -15, z + 0.34, tr); for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.8) box(b, x, x + 0.26, H - 0.4, H, z, z + 0.28, tr);
    for (let f = 0; f < 3; f++) for (const x of [2.3, 3.85, 9.2, 10.8]) if (f || x > 9 || x < 3) windowInto(b, x, 1.2 + f * 3.5, z, { w: 1.0, h: 1.5, arch: true }, fr, tr, gl); for (const y of [3.6, 7.1]) { box(b, x0, cx - 1.98, y, y + 0.16, z, z + 0.1, tr); box(b, cx + 1.98, x1, y, y + 0.16, z, z + 0.1, tr); }
    // hoist frame in front of the bay: posts, head beam, sheave
    for (const s of [-1, 1]) box(b, cx + s * 1.62, cx + s * 1.84, 0.16, WH.top + 0.6, WH.z - 0.12, WH.z + 0.12, w, 2); box(b, cx - 2.3, cx + 2.3, WH.top + 0.35, WH.top + 0.72, WH.z - 0.17, WH.z + 0.17, w, 2); for (const s of [-1, 1]) { bar(b, V(cx + s * 1.73, WH.top + 0.5, WH.z), V(cx + s * 1.73, WH.top - 0.3, z), 0.12, w); }
    sheaveInto(b, cx, WH.top, WH.z - 0.34); box(b, cx - 0.12, cx + 0.12, WH.top, WH.top + 0.4, WH.z - 0.5, WH.z - 0.42, ir); box(b, cx - 0.12, cx + 0.12, WH.top, WH.top + 0.4, WH.z - 0.26, WH.z - 0.18, ir);
    barrel(b, 2.0, 0.16, -4.9); barrel(b, 2.75, 0.16, -5.2); barrel(b, 2.35, 0.16, -4.2); crate(b, 10.4, 0.16, -4.8, 1.1, 0.95, 1, 0.1); crate(b, 10.3, 1.11, -4.9, 0.7, 0.6, 0.7, -0.3); crate(b, 11.5, 0.16, -4.5, 0.8, 0.7, 0.8, 0.4); barrel(b, 9.4, 0.16, -5.2); }
  { // Otis's pitch: demo hoist frame, sign, little table
    const w = woodM(), ox = -2.9, oz = -3.9; const M = T(ox, 0.16, oz); const q = new Batch(), gg = new THREE.Group(); guides(q, 4.7); box(q, -2.15, 2.15, 4.55, 4.85, -0.16, 0.16, w, 2); sheaveInto(q, 0, 4.35, -0.3, 0.26); q.build(gg); gg.children.forEach((c) => b.add((c as THREE.Mesh).geometry, (c as THREE.Mesh).material as THREE.Material, M));
    const sg = lam("signO", () => ({ map: ctex("signO", 1024, 300, (g) => { g.fillStyle = "#1f4a5a"; g.fillRect(0, 0, 1024, 300); g.strokeStyle = "#f0cf6a"; g.lineWidth = 12; g.strokeRect(22, 22, 980, 256); g.fillStyle = "#f6ead0"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 138px Georgia, serif"; g.fillText("SAFE HOISTS", 512, 158, 920); }) }));
    box(b, ox - 1.75, ox + 1.75, 5.02, 6.08, oz - 0.06, oz + 0.06, flat("#1f4a5a")); b.add(quad(V(ox - 1.72, 5.05, oz + 0.07), V(ox + 1.72, 5.05, oz + 0.07), V(ox + 1.72, 6.05, oz + 0.07), V(ox - 1.72, 6.05, oz + 0.07)), sg); }
  const lit = glowMat("#ffdf9a", 1.7); for (const x of [-34, -25, -16, -7.3, 1.2, 13.4, 23, 32, 41]) gaslamp(b, root, x, -2.6, lit); for (const x of [-30, -12, 6, 20, 34]) gaslamp(b, root, x, 7.5, lit);
  { // hand cart and freight wagon
    const red2 = flat("#b5452f"), yel = flat("#e0a63a"), cart = (x: number, z: number, s: number) => { box(b, x - 1.5 * s, x + 1.5 * s, 0.85 * s, 0.98 * s, z - 0.7 * s, z + 0.7 * s, woodM(), 2); for (const q of [-1, 1]) { box(b, x - 1.5 * s, x + 1.5 * s, 0.98 * s, 1.35 * s, z + q * 0.7 * s, z + q * 0.64 * s, red2); for (const a of [-0.95, 0.95]) wheelRim(b, x + a * s, 0.55 * s, z + q * 0.84 * s, 0.53 * s, yel, red2, 8, 0, 0.055 * s); } barrel(b, x - 0.9 * s, 0.98 * s, z, 0.95 * s); barrel(b, x - 0.1 * s, 0.98 * s, z + 0.1, 0.95 * s); crate(b, x + 0.85 * s, 0.98 * s, z, 0.9 * s, 0.7 * s, 0.9 * s, 0.1); bar(b, V(x + 1.5 * s, 0.9 * s, z + 0.3), V(x + 3 * s, 0.35, z + 0.3), 0.08, woodM()); bar(b, V(x + 1.5 * s, 0.9 * s, z - 0.3), V(x + 3 * s, 0.35, z - 0.3), 0.08, woodM()); };
    cart(17, 0.5, 1); cart(-16, 3.6, 1); cart(33, 3.8, 1.05); }
  // church at the bend, harbour masts beyond
  { const st = plaster("church", "#b98f6c"), sl = flat("#5f7a86"), tr = flat("#e6d3ae"), gl = flat("#3a4f66"), face = (x: number, y: number, z: number, r: number, t: number, m: THREE.Material) => b.add(new THREE.CylinderGeometry(r, r, t, 24).rotateZ(Math.PI / 2), m, T(x, y, z));
    for (const y of [7.6, 15.9, 19.6]) box(b, 59.6, 60.1, y, y + 0.5, -9.2, 0.2, tr); for (const z of [-9, -6.0, -3.2, -0.4]) box(b, 59.7, 60.05, 0, 19.6, z, z + 0.45, tr); for (const y of [20.2, 26.6]) box(b, 61.7, 67.2, y, y + 0.45, -7.3, -1.7, tr);
    face(59.9, 17.9, -4.5, 1.35, 0.3, tr); face(59.8, 17.9, -4.5, 1.1, 0.3, gl); box(b, 59.8, 60.05, 0, 5.2, -5.7, -3.3, flat("#6e3b2c")); face(59.95, 5.2, -4.5, 1.2, 0.3, gl); face(61.85, 24, -4.5, 1.25, 0.4, tr); face(61.7, 24, -4.5, 1.02, 0.4, flat("#fbf4e0")); box(b, 61.4, 61.5, 24, 24.8, -4.56, -4.44, gl); box(b, 61.4, 61.5, 23.94, 24.06, -4.5, -3.95, gl);
    box(b, 60, 69, 0, 20, -9, 0, st, 4); box(b, 62, 67, 20, 27, -7, -2, st, 4); b.add(new THREE.ConeGeometry(3.6, 17, 8), sl, T(64.5, 35.5, -4.5)); for (const [x, z] of [[62, -7], [67, -7], [62, -2], [67, -2]]) b.add(new THREE.ConeGeometry(0.6, 4, 6), sl, T(x, 29, z)); for (const z of [-6.3, -4.5, -2.7]) { box(b, 59.9, 60.02, 9, 15, z - 0.5, z + 0.5, flat("#3a4f66")); box(b, 61.9, 62.02, 21, 25, z * 0.5 - 2.7, z * 0.5 - 2, flat("#3a4f66")); }
    const mast = flat("#6a4a36"), sail = flat("#f0e3c6", THREE.DoubleSide); for (const [x, z, h] of [[78, 3, 24], [80, 7, 28], [82, 11, 22], [77, 15, 20]]) { cyl(b, x, 0, h, z, 0.28, 0.12, mast, 8); for (const y of [0.45, 0.66, 0.84]) { box(b, x - 0.1, x + 0.1, h * y, h * y + 0.22, z - 3.4 * (1.25 - y), z + 3.4 * (1.25 - y), mast); if (z > 5) box(b, x - 0.12, x, h * y - 2.3, h * y, z - 3 * (1.25 - y), z + 3 * (1.25 - y), sail); } } box(b, 74, 90, 0, 3, -2, 24, flat("#4a3a40")); }
  b.build(root);
};
/** warehouse hoist (no safety gear): y = platform height, cut = seconds since the rope snapped */
export class OldHoist {
  g = new THREE.Group(); private car = new THREE.Group(); private rope: THREE.Mesh; private stub: THREE.Mesh; private fib: THREE.Mesh;
  constructor(root: THREE.Object3D) {
    root.add(this.g); this.g.position.set(WH.x, 0, WH.z); this.g.add(this.car); const b = new Batch(), w = woodM(), I = iron();
    box(b, -1.5, 1.5, -0.13, 0, -0.9, 0.9, deckMat(), 2); for (const s of [-1, 1]) { box(b, s * 1.36, s * 1.5, 0, 2.3, -0.07, 0.07, w, 2); bar(b, V(s * 1.43, 2.25, 0), V(0, 2.95, 0), 0.06, I); } box(b, -1.5, 1.5, 2.2, 2.38, -0.09, 0.09, w, 2);
    crate(b, -0.75, 0, -0.1, 1.05, 0.95, 0.95, 0.05); crate(b, 0.5, 0, 0.0, 1.2, 1.05, 1.0, -0.06); crate(b, -0.2, 1.05, -0.05, 0.85, 0.7, 0.8, 0.2); barrel(b, 1.1, 0, 0.55, 0.8); b.build(this.car);
    this.rope = new THREE.Mesh(new THREE.BufferGeometry(), ropeM()); this.stub = new THREE.Mesh(new THREE.BufferGeometry(), ropeM()); for (const m of [this.rope, this.stub]) { m.frustumCulled = false; m.castShadow = true; this.g.add(m); }
    const fb = new Batch(), r = rng(8), fg = new THREE.Group(); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, k = i % 2 ? 1 : -1; bar(fb, V(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05), V(Math.cos(a) * (0.13 + 0.12 * r()), k * (0.1 + 0.16 * r()), Math.sin(a) * (0.13 + 0.12 * r())), 0.016, flat("#f0cd8c")); } fb.build(fg); this.fib = fg.children[0] as THREE.Mesh; this.fib.matrixAutoUpdate = true; this.g.add(this.fib);
  }
  static CUT = WH.top - 1.1;
  pose(y: number, fray: number, cut: number | null, tilt = 0) {
    this.car.position.y = y; this.car.rotation.z = tilt; const r0 = y + 2.95, C = OldHoist.CUT; this.fib.visible = fray > 0 || cut !== null;
    const thin = (m: THREE.Mesh, a: THREE.Vector3[], r: number) => tube(m, a, r);
    if (cut === null) { thin(this.rope, [V(0, C, 0), V(0, (C + WH.top) / 2, 0), V(0, WH.top, 0)], 0.065 * (1 - 0.25 * fray)); thin(this.stub, [V(0, r0, 0), V(0, (r0 + C) / 2, 0), V(0, C, 0)], 0.065 * (1 - 0.25 * fray)); this.fib.position.set(0, C, 0); this.fib.scale.setScalar(0.4 + 1.1 * fray); }
    else { const s = 0.35 * Math.sin(cut * 9) * Math.exp(-cut); thin(this.rope, [V(s, C + 0.35, 0), V(s * 0.5, C + 0.7, 0), V(0, WH.top, 0)], 0.055); thin(this.stub, [V(0, r0, 0), V(0.18, r0 + 0.7, 0.05), V(-0.16, r0 + 1.4, 0), V(0.2, r0 + 2.0, 0.05)], 0.055); this.fib.position.set(s, C + 0.3, 0); this.fib.scale.setScalar(1.3); }
  }
}

// ---------------- set 3: the shop on Broadway, sliced open ----------------
export const FH = 3.6, FLOORS = 5, TX = 6.4; // floor height, storeys, half width
/** servants' stair: flight f (0..4) between floors, in front of the right-hand rooms; returns x, y for u 0..1 */
export const stairAt = (f: number, u: number): [number, number] => { const a = 2.4, c = 5.7; return [f % 2 ? c + (a - c) * u : a + (c - a) * u, f * FH + FH * u]; };
const buildTower = (root: THREE.Group) => {
  const b = new Batch(), cr = flat("#e9dcbc"), gd = flat(GOLD), cut = flat("#7a4a3f"), w = woodM(), fl = floorM(), H = FH * FLOORS, D = -5, ir = flat("#33566b"), glD = GLASS();
  const papers = [paperM("#c9665a", "#bf584d", "#e6b36a"), paperM("#7fa88e", "#739b81", "#d8dcae"), paperM("#6f97b8", "#638aab", "#e3d3a2"), paperM("#d3a557", "#c8994b", "#f1dca0")];
  // pavement + street
  box(b, -40, 40, -0.25, -0.05, 0.1, 5, flagsM(), 2.4); b.add(quad(V(-40, -0.22, 26), V(40, -0.22, 26), V(40, -0.22, 5), V(-40, -0.22, 5), 16, 4.2), cobM());
  for (let f = 0; f < FLOORS; f++) {
    const y = f * FH, attic = f === FLOORS - 1, wall = attic ? plaster("atticW", "#cbb694") : papers[f];
    { // floor slab with the lift shaft and the stairwell left open
      const o0 = f % 2 ? 3.1 : 2.35, o1 = f % 2 ? 5.75 : 5.0, S = (x0: number, x1: number, z0: number, z1: number) => { box(b, x0, x1, y - 0.24, y - 0.04, z0, z1, cut); box(b, x0, x1, y - 0.04, y, z0, z1 - 0.01, fl, 4); };
      S(-TX, -1.35, D, 0); if (f) { S(1.35, TX, D, -2.0); S(1.35, o0, -2.0, 0); S(o1, TX, -2.0, 0); } else { S(1.35, TX, D, 0); S(-1.35, 1.35, D, 0); }
    }
    b.add(quad(V(-TX, y, D + 0.05), V(TX, y, D + 0.05), V(TX, y + FH - 0.24, D + 0.05), V(-TX, y + FH - 0.24, D + 0.05), TX, 1.7), wall);
    if (!attic) { box(b, -TX, TX, y, y + 0.9, D, D + 0.1, flat("#8a5a3c")); box(b, -TX, TX, y + 0.9, y + 1, D, D + 0.16, flat("#a9744c")); box(b, -TX, TX, y + FH - 0.42, y + FH - 0.24, D, D + 0.2, cr); }
    for (const s of [-1, 1]) { b.add(quad(...(s < 0 ? [V(-TX + 0.02, y, 0), V(-TX + 0.02, y, D), V(-TX + 0.02, y + FH - 0.24, D), V(-TX + 0.02, y + FH - 0.24, 0)] : [V(TX - 0.02, y, D), V(TX - 0.02, y, 0), V(TX - 0.02, y + FH - 0.24, 0), V(TX - 0.02, y + FH - 0.24, D)]) as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3], 2.5, 1.7), wall);
      box(b, s * 1.35, s * 1.5, y, y + FH - 0.24, D, -0.02, attic ? plaster("atticW", "#cbb694") : cr); }
    for (const x of [-4.9, -3.1]) windowInto(b, x, y + 1.15, D + 0.07, { w: 0.9, h: attic ? 1.0 : 1.5, arch: !attic }, cr, cr, glD);
  }
  // slice edges, cast-iron corner columns, cornice
  for (const s of [-1, 1]) { box(b, s * TX, s * (TX + 0.4), -0.05, H, D, 0.05, cut); for (let f = 0; f < FLOORS; f++) { lathe(b, [[0.2, 0], [0.2, 0.25], [0.14, 0.4], [0.12, FH - 0.7], [0.2, FH - 0.45], [0.22, FH - 0.25]], s * (TX + 0.2), f * FH, 0.16, cr, 1, 12); box(b, s * (TX - 0.05), s * (TX + 0.5), f * FH - 0.25, f * FH - 0.02, 0, 0.42, cr); } }
  box(b, -TX - 0.5, TX + 0.5, H - 0.24, H + 0.25, D, 0.3, cr); box(b, -TX - 0.7, TX + 0.7, H + 0.25, H + 0.5, D, 0.65, cr); for (let x = -TX - 0.3; x < TX + 0.4; x += 0.62) box(b, x, x + 0.22, H - 0.1, H + 0.25, 0.3, 0.55, gd); box(b, -2, 2, H + 0.5, H + 2.2, D, -1.2, ir); box(b, -2.2, 2.2, H + 2.2, H + 2.4, D - 0.2, -1, cr); cyl(b, 4.5, H + 0.5, H + 5.5, -1.5, 0.06, 0.04, flat("#6a4a36"), 8); cloth(b, 3.25, H + 5.4, -1.5, 2.4, 1.35, flag31(), 0, 0.1);
  // elevator shaft: back wall, guides, sheave
  box(b, -1.35, 1.35, 0, H - 0.24, D + 0.8, D + 1, flat("#4a5a6e")); for (const s of [-1, 1]) for (const z of [-1.9]) { box(b, s * 1.22, s * 1.34, 0, H - 0.24, z - 0.08, z + 0.08, flat("#98a2b0")); } for (let y = 0.9; y < H - 0.5; y += 0.9) box(b, -1.33, 1.33, y, y + 0.05, D + 1, D + 1.06, flat("#3a4a5e")); sheaveInto(b, 0, H - 0.45, -1.9, 0.22);
  // shop floors: counters with china, lamps, mirrors, cloth
  const china = ["#f4efe2", "#3f78ab", "#d8a93a", "#c2604a"]; const r = rng(12);
  for (let f = 0; f < 4; f++) { const y = f * FH; box(b, -5.9, -2.2, y, y + 0.95, -2.5, -1.75, flat(["#7a3f34", "#4a6a58", "#3f587a", "#7a5a34"][f])); box(b, -6.0, -2.1, y + 0.95, y + 1.05, -2.6, -1.65, flat("#ecdcb8")); for (let x = -5.6; x < -2.3; x += 1.2) box(b, x, x + 0.95, y + 0.14, y + 0.8, -1.76, -1.72, gd);
    for (let k = 0; k < 2; k++) { box(b, -5.95, -5.55 + 3.4, y + 1.9 + k * 0.6, y + 1.96 + k * 0.6, D + 0.1, D + 0.55, w); } for (let i = 0; i < 9; i++) { const m = flat(china[Math.floor(r() * 4)]); if (f % 2 === 0) urn(b, -5.6 + i * 0.4, y + 1.05, -2.1 - 0.15 * (i % 2), 0.38 + 0.18 * r(), m); else if (f === 1) { b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 12).rotateX(Math.PI / 2), m, T(-5.6 + i * 0.4, y + 1.17, -2.1)); } else { cyl(b, -5.6 + i * 0.4, y + 1.05, y + 1.3, -2.1, 0.05, 0.03, gd, 8); b.add(new THREE.SphereGeometry(0.1, 12, 10), flat("#fff0c4"), T(-5.6 + i * 0.4, y + 1.4, -2.1)); } }
    for (let i = 0; i < 10; i++) urn(b, -5.7 + i * 0.38, y + 1.96 + (i % 2) * 0.6, D + 0.33, 0.32, flat(china[(i + f) % 4]));
    cyl(b, -4, y + 2.75, y + FH - 0.24, -1.7, 0.02, 0.02, gd, 6); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; bar(b, V(-4, y + 2.8, -1.7), V(-4 + 0.42 * Math.cos(a), y + 2.72, -1.7 + 0.42 * Math.sin(a)), 0.035, gd); b.add(new THREE.SphereGeometry(0.08, 10, 8), glowMat("#ffe2a0", 1.35), T(-4 + 0.42 * Math.cos(a), y + 2.83, -1.7 + 0.42 * Math.sin(a))); } root.add(glowSprite("#ffb55a", 1.5, -4, y + 2.8, -1.5)); }
  atticInto(b, -3.95, 4 * FH);
  // servants' stair on the right, floor to floor
  for (let f = 0; f < 4; f++) { const n = 14; for (let i = 0; i < n; i++) { const [xa, ya] = stairAt(f, i / n), [xb] = stairAt(f, (i + 1) / n); box(b, xa, xb, ya, ya + FH / n, -1.9, -0.6, lam("stairW", () => ({ color: "#c39259" }))); } const [x0, y0] = stairAt(f, 0), [x1, y1] = stairAt(f, 1); bar(b, V(x0, y0 - 0.1, -0.56), V(x1, y1 - 0.1, -0.56), 0.28, flat("#8a5a3c"), 0.07); bar(b, V(x0, y0 + 1.05, -1.95), V(x1, y1 + 1.05, -1.95), 0.07, flat("#8a5a3c")); for (let i = 0; i <= 7; i++) { const [x, y] = stairAt(f, i / 7); box(b, x - 0.025, x + 0.025, y, y + 1.05, -1.97, -1.92, flat("#8a5a3c")); } }
  // neighbours
  const nb = new THREE.Group(), b2 = new Batch(); rowHouse(b2, -18, -7.2, 13, 4, brickM("#d98a72"), 3, { trim: "#eadcc0", frame: "#3a4a6a", awning: "#3f6fa5" }, 0); rowHouse(b2, 7.2, 18, 11.4, 4, plaster("buff", "#dcb878"), 4, { trim: "#f0e4c8", frame: "#2f6a5a", awning: "#c2452f", arch: true }, 0); rowHouse(b2, -30, -18.1, 11, 4, plaster("sage", "#9db08a"), 4, { trim: "#efe3c8", frame: "#5a3b2a" }, 0); rowHouse(b2, 18.1, 30, 13.5, 5, plaster("brown", "#b87a58"), 4, { trim: "#ecd9b8", frame: "#3a4a3a" }, 0); b2.build(nb); root.add(nb);
  const lit = glowMat("#ffdf9a", 1.6); for (const x of [-10, -5, 5, 10]) gaslamp(b, root, x, 4.4, lit);
  b.build(root);
};
/** poor top-floor bedroom, about 4.8 m wide round x = cx */
const atticInto = (b: Batch, cx: number, y: number) => {
  const ir = flat("#4a4f5c"), gray = flat("#a7a08f"), pat = lam("quilt", () => ({ map: ctex("quilt", 256, 256, (g, r) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = jit(r, ["#8f9a8a", "#a89a7c", "#8a7a86", "#b0a890"][(i * 3 + j * 5) % 4], 0.1); g.fillRect(i * 32, j * 32, 32, 32); g.strokeStyle = "rgba(60,50,60,0.5)"; g.strokeRect(i * 32, j * 32, 32, 32); } }) }));
  for (const [x, z] of [[cx - 1.35, -3.6], [cx + 0.95, -3.6]]) { box(b, x - 0.9, x + 0.9, y + 0.42, y + 0.62, z - 0.42, z + 0.42, gray); box(b, x - 0.55, x + 0.92, y + 0.6, y + 0.72, z - 0.45, z + 0.46, pat); box(b, x - 0.55, x + 0.92, y + 0.25, y + 0.66, z + 0.44, z + 0.47, pat); box(b, x - 0.86, x - 0.58, y + 0.62, y + 0.76, z - 0.3, z + 0.3, flat("#efe6d2")); for (const sx of [-0.92, 0.92]) for (const sz of [-0.42, 0.42]) cyl(b, x + sx, y, y + (sx < 0 ? 1.15 : 0.8), z + sz, 0.03, 0.03, ir, 8); for (const k of [0.45, 0.8, 1.1]) box(b, x - 0.94, x - 0.9, y + k, y + k + 0.04, z - 0.42, z + 0.42, ir); }
  bar(b, V(cx - 2.3, y + 2.75, -1.4), V(cx + 2.4, y + 2.68, -1.4), 0.025, flat("#d9c49a")); [["#efe6d2", 0.7, 0.9], ["#8f9db0", 0.5, 0.75], ["#efe6d2", 0.35, 0.5], ["#c9a98a", 0.6, 0.85]].forEach(([c, w, h], i) => cloth(b, cx - 1.7 + i * 0.95, y + 2.73, -1.38, w as number, h as number, flat(c as string, THREE.DoubleSide), 0, 0.03));
  for (const x of [cx - 2.2, cx + 2.3]) bar(b, V(x, y + 2.2, -4.8), V(x, y + 3.3, -1), 0.16, woodM()); lathe(b, [[0, 0], [0.16, 0], [0.2, 0.34], [0.18, 0.34], [0.15, 0.04], [0, 0.04]], cx + 2.0, y, -1.5, flat("#8d98a6"), 1, 14); crate(b, cx - 0.2, y, -4.3, 0.5, 0.5, 0.45); cyl(b, cx - 0.2, y + 0.5, y + 0.68, -4.3, 0.035, 0.03, flat("#f3ead2"), 8); b.add(new THREE.SphereGeometry(0.035, 8, 6).scale(1, 1.6, 1), glowMat("#ffd27a", 2), T(cx - 0.2, y + 0.75, -4.3));
};
/** passenger car in the sliced tower */
export class TowerCar {
  g = new THREE.Group(); private rope: THREE.Mesh;
  constructor(root: THREE.Object3D) { root.add(this.g); const b = new Batch(), gd = flat(GOLD), rd = flat("#9a3040"); box(b, -1.15, 1.15, -0.12, 0, -2.8, -1.0, rd); box(b, -1.15, 1.15, 2.45, 2.6, -2.8, -1.0, gd); box(b, -1.15, 1.15, 0, 2.45, -2.8, -2.72, lam("carWall", () => ({ map: ctex("carWall", 256, 256, (g) => { g.fillStyle = "#8f5a34"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#e0b04a"; g.lineWidth = 7; for (const x of [14, 138]) { g.strokeRect(x, 16, 104, 224); } }) })));
    for (const s of [-1, 1]) { box(b, s * 1.07, s * 1.15, 0, 2.45, -1.08, -1.0, gd); box(b, s * 1.07, s * 1.15, 0, 2.45, -2.8, -2.7, gd); box(b, s * 1.09, s * 1.13, 0.95, 1.02, -2.8, -1, gd); } arcXY(b, 0, 2.05, -1.04, 1.07, 0.035, gd, 20, 2.2, 0.47); b.build(this.g); this.rope = new THREE.Mesh(new THREE.BufferGeometry(), ropeM()); this.rope.frustumCulled = false; root.add(this.rope); }
  pose(y: number) { this.g.position.y = y; tube(this.rope, [V(0, y + 2.6, -1.9), V(0, (y + FH * FLOORS + 2) / 2, -1.9), V(0, FH * FLOORS - 0.45, -1.9)], 0.045); }
}

// ---------------- set 4: the penthouse at night (same room, same camera) ----------------
const cityTex = (k: number, lit: boolean) => ctex(`city${k}${lit}`, 256, 512, (g) => { const r = rng(k * 31 + 5); g.fillStyle = lit ? "#000" : ["#3a4a86", "#4a4484", "#34557f", "#4f4a78"][k % 4]; g.fillRect(0, 0, 256, 512); for (let y = 14; y < 500; y += 26) for (let x = 12; x < 240; x += 24) { const on = r() < 0.5; g.fillStyle = on ? (r() < 0.75 ? "#ffcf7a" : "#9fd0ff") : lit ? "#000" : "#26336a"; g.fillRect(x, y, 13, 16); } });
export const PX = 4.6, PH = 4.3;
const buildPent = (root: THREE.Group) => {
  const b = new Batch(), gd = flat(GOLD), wall = paperM("#3f5f8a", "#39577f", "#d8b05a"), D = -4.6, dark = flat("#2e2f4e"), mar = lam("marF", () => ({ map: ctex("marbleF", 512, 512, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#f0e6d2" : "#4a4564"; g.fillRect(i * 256, j * 256, 256, 256); } g.strokeStyle = "rgba(150,130,140,0.35)"; g.lineWidth = 3; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(k * 60, 0); g.bezierCurveTo(k * 60 + 80, 170, k * 60 - 60, 330, k * 60 + 40, 512); g.stroke(); } }) }));
  box(b, -PX - 3, PX + 3, -0.2, 0, D, 4, mar, 1.6); box(b, -PX - 3, PX + 3, PH, PH + 0.2, D, 4, flat("#e8dcc0"));
  // window wall: three tall arches with the city behind
  const X = [-3.05, -0.9]; const seg = (x0: number, x1: number) => b.add(quad(V(x0, 0, D), V(x1, 0, D), V(x1, PH, D), V(x0, PH, D), (x1 - x0) / 1.6, PH / 1.6, x0 / 1.6), wall);
  seg(-PX - 3, -3.95); seg(-2.15, -1.8); seg(0.0, PX + 3); for (const x of X) { b.add(quad(V(x - 0.9, 3.5, D), V(x + 0.9, 3.5, D), V(x + 0.9, PH, D), V(x - 0.9, PH, D), 1.1, 0.5), wall); box(b, x - 0.9, x + 0.9, 0, 0.5, D - 0.1, D + 0.1, gd); for (const k of [-0.9, -0.3, 0.3, 0.9]) box(b, x + k - 0.035, x + k + 0.035, 0.5, 3.5, D - 0.05, D + 0.07, gd); for (const y of [1.5, 2.5, 3.46]) box(b, x - 0.9, x + 0.9, y, y + 0.06, D - 0.05, D + 0.07, gd);
    for (const s of [-1, 1]) cloth(b, x + s * 0.98, 3.75, D + 0.2, 0.5, 3.7, flat("#a32f45", THREE.DoubleSide), 0, 0.09); box(b, x - 1.3, x + 1.3, 3.68, 3.95, D + 0.05, D + 0.36, flat("#a32f45")); box(b, x - 1.3, x + 1.3, 3.64, 3.7, D + 0.05, D + 0.38, gd); }
  box(b, -PX - 3, PX + 3, 0, 0.3, D, D + 0.07, dark); box(b, -PX - 3, PX + 3, PH - 0.3, PH, D, D + 0.22, gd);
  // gilded elevator door, open, car behind
  const ex = 2.35; for (const s of [-1, 1]) { box(b, ex + s * 1.1, ex + s * 1.38, 0, 3.1, D, D + 0.3, gd); box(b, ex + s * 0.86, ex + s * 1.1, 0, 3.0, D + 0.1, D + 0.2, flat("#c08a2e")); } box(b, ex - 1.45, ex + 1.45, 3.05, 3.35, D, D + 0.34, gd); box(b, ex - 1.1, ex + 1.1, 0.0, 3.05, D + 0.01, D + 0.04, lam("carWall2", () => ({ map: ctex("carWall2", 256, 256, (g) => { const a = g.createLinearGradient(0, 0, 0, 256); a.addColorStop(0, "#d99a56"); a.addColorStop(1, "#8f4a34"); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#f0cf6a"; g.lineWidth = 7; for (const x of [14, 138]) g.strokeRect(x, 16, 104, 224); }) })));
  b.add(new THREE.CircleGeometry(0.42, 24, 0, Math.PI), flat("#f3ead2"), T(ex, 3.4, D + 0.3)); arcXY(b, ex, 3.4, D + 0.3, 0.44, 0.04, gd, 18); bar(b, V(ex, 3.42, D + 0.34), V(ex + 0.27, 3.66, D + 0.34), 0.035, flat("#a32f45"));
  // chaise, rug, table, piano-black console, palms, chandelier
  box(b, -3.6, 1.0, 0.005, 0.03, -3.6, -1.2, lam("rugP", () => ({ map: ctex("rugP", 512, 256, (g) => { g.fillStyle = "#8f2f45"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#e6bd5c"; g.lineWidth = 12; g.strokeRect(20, 20, 472, 216); g.lineWidth = 5; g.strokeRect(42, 42, 428, 172); g.fillStyle = "#e6bd5c"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(96 + i * 80, 128, 26, 46, 0, 0, 6.3); g.fill(); } g.fillStyle = "#3f5f8a"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(96 + i * 80, 128, 13, 27, 0, 0, 6.3); g.fill(); } }) })));
  const vel = flat("#2f8a80"), vd = flat("#256e68"); box(b, -3.35, -0.55, 0.3, 0.62, -3.5, -2.55, vel); box(b, -3.4, -0.5, 0.2, 0.32, -3.55, -2.5, gd); box(b, -3.35, -0.55, 0.6, 1.25, -3.6, -3.35, vd); for (const x of [-3.42, -0.48]) { b.add(new THREE.CylinderGeometry(0.2, 0.2, 1.05, 18).rotateX(Math.PI / 2), vel, T(x, 0.82, -3.03)); } for (const x of [-3.25, -0.65]) for (const z of [-3.45, -2.6]) cyl(b, x, 0, 0.22, z, 0.04, 0.06, gd, 8); for (const [x, c] of [[-2.9, "#e6bd5c"], [-1.05, "#a32f45"]] as const) b.add(new THREE.BoxGeometry(0.42, 0.42, 0.16), flat(c), new THREE.Matrix4().makeRotationZ(0.3).setPosition(x, 0.86, -3.25));
  cyl(b, 0.35, 0, 0.72, -2.7, 0.2, 0.05, gd); b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24), flat("#f0e6d2"), T(0.35, 0.74, -2.7)); urn(b, 0.35, 0.77, -2.7, 0.55, flat("#3f78ab")); palm(b, -4.15, 0, -3.9, 2.3, 3); palm(b, 4.25, 0, -3.9, 2.4, 5);
  const cy = 3.3, cx = -1.6; cyl(b, cx, cy, PH, -2.4, 0.025, 0.025, gd, 8); lathe(b, [[0, -0.3], [0.1, -0.2], [0.06, 0], [0.16, 0.12], [0.04, 0.3]], cx, cy, -2.4, gd); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283, x = cx + 0.72 * Math.cos(a), z = -2.4 + 0.72 * Math.sin(a); bar(b, V(cx, cy, -2.4), V(x, cy - 0.06, z), 0.035, gd); cyl(b, x, cy - 0.05, cy + 0.12, z, 0.035, 0.03, flat("#fbf3dc"), 8); b.add(new THREE.SphereGeometry(0.05, 8, 6).scale(1, 1.5, 1), glowMat("#ffe2a0", 2.2), T(x, cy + 0.19, z)); b.add(new THREE.OctahedronGeometry(0.05), glowMat("#dff0ff", 1.05), T(x, cy - 0.17, z)); } b.add(new THREE.TorusGeometry(0.72, 0.025, 6, 30).rotateX(Math.PI / 2), gd, T(cx, cy - 0.06, -2.4));
  root.add(glowSprite("#ffb55a", 3.2, cx, cy + 0.1, -2.2));
  for (const x of [1.0, 3.75]) { box(b, x - 0.04, x + 0.04, 2.0, 2.3, D, D + 0.14, gd); b.add(new THREE.SphereGeometry(0.12, 12, 10), glowMat("#ffe2a0", 1.6), T(x, 2.42, D + 0.2)); root.add(glowSprite("#ffb55a", 1.3, x, 2.42, D + 0.3)); }
  // skyline
  const r = rng(77); for (let i = 0; i < 34; i++) { const x = -75 + i * 4.4 + r() * 2, z = -42 - r() * 45, h = 10 + 26 * r(), w = 5 + 4 * r(); b.add(boxGeo(V(x, -45, z), V(x + w, h - 13, z + 6)), lam("city" + (i % 4), () => ({ map: cityTex(i % 4, false), emissiveMap: cityTex(i % 4, true), emissive: "#ffffff", emissiveIntensity: 1 }))); if (i % 4 === 0) b.add(new THREE.ConeGeometry(0.5, 8, 6), dark, T(x + w / 2, h - 9, z + 3)); }
  b.build(root);
};
export const SETS = { palace: buildPalace, street: buildStreet, tower: buildTower, pent: buildPent };
export type SetName = keyof typeof SETS;
