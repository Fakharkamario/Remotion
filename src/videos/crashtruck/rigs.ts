// The motorway set and its machines: road, barriers, lamps, skyline, work zone (static batches), plus the posed rigs:
// the yellow shadow truck (arrow board + accordion crash cushion), the cars (see-through cabins, crumpling nose).
// Axes: traffic drives along +x, y up, +z = the driver's right. Truck rear bed edge at local x = 0, its nose at x = 8.6.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, lam, quad, boxGeo, Batch, prop } from "./build";
import { rng, ctex, rep, grassHD, stoneHD } from "./paint";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import { CUSH_L, CUSH_N, SEAT_Z } from "./dims";

const T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const flat = (key: string, color: string, side: THREE.Side = THREE.FrontSide) => lam(key, () => ({ color, side }));
const rbox = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, r = 0.08) => {
  const g = new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, Math.min(r, (x1 - x0) / 2.01, (y1 - y0) / 2.01, (z1 - z0) / 2.01));
  return g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
};
const bar = (a: THREE.Vector3, c: THREE.Vector3, th: number, tz = th) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(c), tz);
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
};
/** self-lit material whose level is set per frame (bulbs, lamp heads): color * level, blooms above 1 */
export const glowMat = (color: string) => new THREE.MeshBasicMaterial({ color, fog: false, toneMapped: false });
const additive = (map: THREE.Texture | null, color: string, opacity: number) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });

// ---------------- textures ----------------
/** one carriageway, 16 m across (v: z -7.5 .. 8.5) x 12 m along (u): dark asphalt, painted lines baked in */
const roadTex = () => ctex("roadHD", 1536, 2048, (g, r) => {
  const X = 1536, Z = 2048, m = 128; // px per metre
  g.fillStyle = "#6d7080"; g.fillRect(0, 0, X, Z);
  for (let i = 0; i < 26000; i++) { const k = r(); g.fillStyle = k < 0.5 ? `rgba(40,40,58,${0.12 + 0.2 * r()})` : `rgba(190,192,210,${0.06 + 0.16 * r()})`; const s = 1 + 3 * r(); g.fillRect(r() * X, r() * Z, s, s); }
  for (const zc of [3.9, 7.5, 11.1]) for (const o of [-0.8, 0.8]) { const y = (zc + o) * m, gr = g.createLinearGradient(0, y - 46, 0, y + 46); gr.addColorStop(0, "rgba(40,40,60,0)"); gr.addColorStop(0.5, "rgba(40,40,60,0.28)"); gr.addColorStop(1, "rgba(40,40,60,0)"); g.fillStyle = gr; g.fillRect(0, y - 46, X, 92); }
  g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 7; i++) { let x = r() * X, y = r() * Z; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (0.35 + r() * 0.65) * 60; y += (r() - 0.45) * 46; g.lineTo(x, y); } g.strokeStyle = "rgba(40,40,58,0.55)"; g.lineWidth = 2 + 2 * r(); g.stroke(); }
  for (let i = 0; i < 2; i++) { g.fillStyle = "rgba(52,53,70,0.6)"; g.beginPath(); g.roundRect(r() * 1200, 400 + r() * 1100, 200 + r() * 180, 90 + r() * 80, 14); g.fill(); }
  const line = (zm: number, x0: number, w: number, col: string) => { g.fillStyle = col; g.fillRect(x0, zm * m - 11, w, 22); g.fillStyle = "rgba(90,92,110,0.35)"; for (let i = 0; i < w / 14; i++) g.fillRect(x0 + r() * w, zm * m - 11 + r() * 20, 2 + 7 * r(), 2 + 3 * r()); };
  line(1.9, 0, X, "#ffc93a"); line(13.1, 0, X, "#f2f3f8");
  for (const z of [5.7, 9.3]) line(z, 100, 560, "#f2f3f8");
});
const hazardTex = (key: string, a: string, b: string, n: number, chev = false) => ctex(key, 512, 256, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 512, 256); g.fillStyle = b;
  const w = 512 / n;
  for (let i = -n; i < n * 2; i += 2) for (const s of chev ? [-1, 1] : [1]) {
    if (chev) { const y0 = i * 64; g.beginPath(); g.moveTo(256, y0); g.lineTo(256 + s * 260, y0 + 230); g.lineTo(256 + s * 260, y0 + 294); g.lineTo(256, y0 + 64); g.fill(); }
    else { g.beginPath(); g.moveTo(i * w, 0); g.lineTo((i + 1) * w, 0); g.lineTo((i + 1) * w - 200, 256); g.lineTo(i * w - 200, 256); g.fill(); }
  }
});
const windowsTex = (k: number, lit: boolean) => ctex(`bld${k}${lit}`, 256, 512, (g) => {
  const r = rng(k * 31 + 5); g.fillStyle = lit ? "#000000" : ["#7a86b8", "#8a7fae", "#6d8fb0", "#9a8698"][k % 4]; g.fillRect(0, 0, 256, 512);
  for (let y = 14; y < 500; y += 26) for (let x = 12; x < 240; x += 24) { const on = r() < 0.42, c = r() < 0.75 ? "#ffcf7a" : "#9fd0ff"; g.fillStyle = on ? c : lit ? "#000000" : "#3d4a80"; g.fillRect(x, y, 14, 16); }
});
const beamTex = () => ctex("beamFade", 256, 64, (g) => {
  const im = g.createImageData(256, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 256; x++) { const i = (y * 256 + x) * 4, a = (1 - x / 255) ** 1.7; im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.round(255 * a); im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
});
const glowTex = () => ctex("glowDot", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(150,150,150,1)"); gr.addColorStop(1, "rgba(0,0,0,1)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
/** soft additive glow sprite */
export const glowSprite = (color: string, size: number) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); s.layers.set(NOINK); s.renderOrder = 6; return s; };
/** see-through light beam: open cone from the origin along +x */
export const beamCone = (len: number, r0: number, r1: number, color: string, op: number) => {
  const g = new THREE.CylinderGeometry(r1, r0, len, 20, 1, true); g.rotateZ(-Math.PI / 2); g.translate(len / 2, 0, 0);
  const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / len, 0.5);
  const m = new THREE.Mesh(g, additive(beamTex(), color, op)); m.layers.set(NOINK); m.renderOrder = 5; return m;
};

// ---------------- static set ----------------
export const LAMPS: number[] = Array.from({ length: 13 }, (_, i) => -230 + i * 44);
export type SetGlow = { lamp: THREE.MeshBasicMaterial; halos: THREE.Sprite[]; windows: THREE.MeshLambertMaterial[] };
export const buildHighway = (root: THREE.Object3D): SetGlow => {
  const b = new Batch(), r = rng(77), pick = <U,>(a: U[]) => a[Math.floor(r() * a.length) % a.length];
  const X0 = -460, X1 = 460, L = X1 - X0;
  const road = lam("roadM", () => ({ map: roadTex() })), grass = lam("grassM", () => ({ map: grassHD() }));
  const conc = lam("conc", () => ({ map: stoneHD("copeHD", ["#c9c6c4", "#bebbba", "#d3d0cc", "#b6b3b4"], "#8d8a92") }));
  const plain = (x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.Material, tx: number, tz: number, flip = false) =>
    b.add(quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tx, flip ? 0 : (z1 - z0) / tz, 0, flip ? (z1 - z0) / tz : 0), m);
  // v = 0 at the canvas bottom: z 8.5 (near edge) must be the bottom row of the texture
  plain(X0, X1, -7.5, 8.5, 0, road, 12, 16); plain(X0, X1, -25.2, -9.2, 0, road, 12, 16);
  plain(X0, X1, 8.5, 220, -0.06, grass, 9, 9); plain(X0, X1, -220, -25.2, -0.06, grass, 9, 9);
  plain(X0, X1, -9.2, -7.5, 0.0, conc, 3, 3);
  // jersey barrier on the median (6 m pieces, a gap line between pieces)
  const prof: [number, number][] = [[-0.38, 0], [-0.3, 0.28], [-0.12, 0.42], [-0.09, 1.0], [0.09, 1.0], [0.12, 0.42], [0.3, 0.28], [0.38, 0]];
  const sh = new THREE.Shape(prof.map(([z, y]) => new THREE.Vector2(z, y)));
  const seg = new THREE.ExtrudeGeometry(sh, { depth: 5.9, bevelEnabled: false }); seg.rotateY(Math.PI / 2);
  for (let x = -240; x < 330; x += 6) b.add(seg, flat("jersey", "#c3c1c4"), T(x, 0, -8.3));
  // guard rails: W beam + posts
  const steel = flat("rail", "#aab3c2"), post = flat("railPost", "#7b8494");
  for (const z of [9.0, -25.9]) {
    b.add(boxGeo(V(-240, 0.5, z - 0.05), V(330, 0.66, z + 0.05)), steel); b.add(boxGeo(V(-240, 0.7, z - 0.05), V(330, 0.86, z + 0.05)), steel);
    for (let x = -240; x < 330; x += 4) b.add(boxGeo(V(x, 0, z - 0.02), V(x + 0.14, 0.92, z + 0.16)), post);
  }
  // lamp posts on the median, arms over both carriageways
  const pole = flat("lampPole", "#59627c");
  const lamp = glowMat("#ffdca0"), halos: THREE.Sprite[] = [];
  const heads = new Batch();
  for (const x of LAMPS) {
    b.add(new THREE.CylinderGeometry(0.1, 0.17, 9.2, 10).translate(x, 4.6, -8.3), pole);
    b.add(boxGeo(V(x - 0.3, 1.0, -8.6), V(x + 0.3, 1.35, -8.0)), pole);
    for (const s of [-1, 1]) {
      b.add(bar(V(x, 9.1, -8.3), V(x, 9.6, -8.3 + s * 3.4), 0.13), pole);
      b.add(rbox(x - 0.24, x + 0.24, 9.5, 9.72, -8.3 + s * 3.9 - 0.65, -8.3 + s * 3.9 + 0.65, 0.08), pole);
      heads.add(boxGeo(V(x - 0.17, 9.44, -8.3 + s * 3.9 - 0.5), V(x + 0.17, 9.5, -8.3 + s * 3.9 + 0.5), 0, true), lamp);
      const h = glowSprite("#ffb55a", 4.2); h.position.set(x, 9.4, -8.3 + s * 3.9); halos.push(h); root.add(h);
    }
  }
  heads.build(root, false);
  // overhead sign gantry with arrows only
  const gx = 92, sign = lam("signM", () => ({ map: ctex("gantry", 1024, 320, (g) => {
    g.fillStyle = "#1f8a5b"; g.fillRect(0, 0, 1024, 320); g.strokeStyle = "#f4fbf6"; g.lineWidth = 14; g.beginPath(); g.roundRect(18, 18, 988, 284, 34); g.stroke();
    g.fillStyle = "#f4fbf6"; for (const x of [190, 512, 834]) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 70, 140); g.lineTo(x + 26, 140); g.lineTo(x + 26, 258); g.lineTo(x - 26, 258); g.lineTo(x - 26, 140); g.lineTo(x - 70, 140); g.fill(); }
  }) }));
  b.add(boxGeo(V(gx - 0.2, 0, -8.5), V(gx + 0.2, 8.6, -8.1)), pole); b.add(boxGeo(V(gx - 0.2, 0, 9.5), V(gx + 0.2, 8.6, 9.9)), pole);
  b.add(boxGeo(V(gx - 0.14, 8.2, -8.5), V(gx + 0.14, 8.5, 9.9), 0, true), pole); b.add(boxGeo(V(gx - 0.14, 6.6, -8.5), V(gx + 0.14, 6.9, 9.9), 0, true), pole);
  for (let z = -8.2; z < 9.6; z += 1.5) b.add(bar(V(gx, 6.9, z), V(gx, 8.2, z + 0.75), 0.1), pole);
  b.add(boxGeo(V(gx - 0.35, 5.9, -6), V(gx - 0.28, 9.1, 7)), flat("signEdge", "#e8eef0"));
  b.add(quad(V(gx - 0.36, 5.95, -5.95), V(gx - 0.36, 5.95, 6.95), V(gx - 0.36, 9.05, 6.95), V(gx - 0.36, 9.05, -5.95)), sign);
  // hills, trees, skyline
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [flat("hillA", "#5d9a5a"), flat("hillB", "#4f8a58"), flat("hillC", "#6aa562")];
  ([[-330, 170, 170, 34, 90], [-120, 190, 190, 42, 100], [120, 200, 170, 36, 100], [-260, -190, 190, 40, 110], [-20, -200, 200, 46, 110], [220, -190, 150, 32, 90], [-470, 20, 120, 40, 150], [330, 170, 130, 30, 80]] as const)
    .forEach(([x, z, sx, sy, sz], i) => b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz))));
  const trees = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone"];
  for (const s of [1, -1]) {
    for (let x = -210; x < 260; x += 9 + r() * 9) prop(b, {}, pick(trees), x, -0.1, s > 0 ? 15 + r() * 10 : -32 - r() * 10, 6 + r() * 4, r() * 6);
    for (let i = 0; i < 46; i++) prop(b, {}, pick(trees), -260 + r() * 540, -0.1, s > 0 ? 32 + r() * 60 : -50 - r() * 60, 8 + r() * 5, r() * 6);
    for (let x = -120; x < 120; x += 7 + r() * 8) prop(b, {}, pick(["plant_bush", "plant_bushLarge", "plant_bushDetailed"]), x, -0.1, s > 0 ? 10.8 + r() * 2 : -28 - r() * 2, 0.9 + r() * 0.7, r() * 6);
  }
  const windows: THREE.MeshLambertMaterial[] = [];
  for (let k = 0; k < 4; k++) { const m = twoTone(new THREE.MeshLambertMaterial({ map: windowsTex(k, false), emissiveMap: windowsTex(k, true), emissive: "#ffffff" })); windows.push(m); }
  for (let i = 0; i < 34; i++) {
    const x = 330 + r() * 90, z = -170 + i * 10.4, w = 9 + r() * 8, h = 18 + r() * 34 + 34 * Math.exp(-(((z + 10) / 60) ** 2));
    b.add(boxGeo(V(x, 0, z), V(x + 12, h, z + w)), windows[i % 4]);
    if (i % 5 === 0) b.add(boxGeo(V(x + 5, h, z + w / 2 - 0.3), V(x + 5.6, h + 9, z + w / 2 + 0.3)), pole);
  }
  b.build(root);
  return { lamp, halos, windows };
};

/** cone with two white bands, base at the origin */
export const coneInto = (b: Batch, x: number, z: number, s = 1, tilt = 0) => {
  const o = flat("coneO", "#ff6a1f"), w = flat("coneW", "#f6f7fb"), m = new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, tilt)), V(s, s, s));
  const ring = (y0: number, y1: number, mat: THREE.Material) => { const R = (y: number) => 0.21 * (1 - y / 0.86) + 0.035; b.add(new THREE.CylinderGeometry(R(y1), R(y0), y1 - y0, 16, 1).translate(0, (y0 + y1) / 2, 0), mat, m); };
  b.add(rbox(-0.26, 0.26, 0, 0.07, -0.26, 0.26, 0.03), o, m);
  ring(0.07, 0.3, o); ring(0.3, 0.43, w); ring(0.43, 0.56, o); ring(0.56, 0.66, w); ring(0.66, 0.84, o);
};
export const WORK_X = 40;
/** the crew's patch of broken road, 30 m ahead of the truck, with cones, compressor and a flood-light mast */
export const buildWorkzone = (root: THREE.Object3D) => {
  const g = new THREE.Group(), b = new Batch(), r = rng(5);
  for (let x = 12; x <= 60; x += 6) coneInto(b, x, -1.9);
  for (let i = 0; i <= 6; i++) coneInto(b, -40 + i * 6, 5.5 - i * 0.62);
  // dug-up patch
  const dirt = flat("dirt", "#5b4438"), rub = [flat("rubA", "#5c6076"), flat("rubB", "#777b90"), flat("rubC", "#474a5e")];
  b.add(boxGeo(V(35.4, 0, -1.2), V(46.6, 0.03, 4.9)), dirt);
  for (let i = 0; i < 46; i++) {
    const a = i / 46, edge = i < 30, x = edge ? (i % 2 ? 35.4 + r() * 11.2 : r() < 0.5 ? 35.4 : 46.6) : 36 + r() * 10, z = edge ? (i % 2 ? (r() < 0.5 ? -1.2 : 4.9) : -1.2 + r() * 6) : -0.6 + r() * 5, s = 0.14 + r() * 0.3;
    b.add(new THREE.DodecahedronGeometry(s, 0), rub[i % 3], new THREE.Matrix4().compose(V(x, 0.05 + a * 0.05, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, 0)), V(1.3, 0.7, 1)));
  }
  // compressor trailer
  const cy = flat("compY", "#f2b21c"), dk = flat("dk", "#3b3f50");
  b.add(rbox(48.6, 51.4, 0.55, 1.75, 2.4, 4.2, 0.18), cy); b.add(boxGeo(V(48.9, 0.8, 2.36), V(50.2, 1.5, 2.4)), dk); b.add(boxGeo(V(49, 0.4, 2.6), V(51, 0.55, 4)), dk);
  for (const z of [2.35, 4.25]) b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.2, 18).rotateX(Math.PI / 2).translate(50, 0.36, z), dk);
  // flood-light mast
  b.add(new THREE.CylinderGeometry(0.06, 0.09, 5.4, 10).translate(47.8, 2.7, -0.2), dk);
  for (const a of [0, 2.1, 4.2]) b.add(bar(V(47.8, 0.9, -0.2), V(47.8 + Math.cos(a) * 0.9, 0, -0.2 + Math.sin(a) * 0.9), 0.07), dk);
  b.add(boxGeo(V(47.7, 5.2, -1.1), V(47.9, 5.34, 0.7)), dk);
  const lampM = glowMat("#fff3d0"), lb = new Batch();
  for (const z of [-0.85, 0.05]) { b.add(rbox(47.42, 47.8, 5.3, 5.95, z - 0.05, z + 0.65, 0.05), dk); lb.add(boxGeo(V(47.38, 5.36, z + 0.02), V(47.42, 5.89, z + 0.58)), lampM); }
  lampM.color.multiplyScalar(2.6);
  lb.build(g, false);
  const h = glowSprite("#ffe6b0", 6); h.position.set(47.2, 5.6, -0.2); g.add(h);
  const cone = beamCone(11, 0.5, 4.2, "#ffe9b8", 0.2); cone.position.set(47.3, 5.6, -0.1); cone.rotation.set(0, 0, Math.PI + 0.62); cone.rotation.order = "YXZ"; g.add(cone);
  b.build(g); root.add(g);
  return g;
};

// ---------------- wheels ----------------
const wheelInto = (g: THREE.Group, x: number, z: number, rad: number, w: number) => {
  const wg = new THREE.Group(), b = new Batch();
  b.add(new THREE.CylinderGeometry(rad, rad, w, 26).rotateX(Math.PI / 2), flat("tyre", "#2b2d3a"));
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(rad * 0.58, rad * 0.58, 0.03, 20).rotateX(Math.PI / 2).translate(0, 0, s * (w / 2 + 0.01)), flat("rim", "#c5ccd8")); for (let i = 0; i < 5; i++) b.add(boxGeo(V(-0.05 * rad, rad * 0.18, -0.02), V(0.05 * rad, rad * 0.5, 0.02)), flat("hubD", "#5f687c"), new THREE.Matrix4().makeRotationZ((i * Math.PI * 2) / 5).setPosition(0, 0, s * (w / 2 + 0.03))); }
  b.build(wg); wg.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
  wg.position.set(x, rad, z); g.add(wg); return wg;
};

// ---------------- shadow truck ----------------
export class Truck {
  g = new THREE.Group(); wheels: THREE.Group[] = []; bulbs: THREE.MeshBasicMaterial; beacon: THREE.MeshBasicMaterial; beaconHalo: THREE.Sprite; arrowHalo: THREE.Sprite;
  head: THREE.MeshBasicMaterial; brake: THREE.MeshBasicMaterial; hh: THREE.Sprite[] = []; glass: THREE.Mesh[] = [];
  private cush: THREE.Mesh; private plates: THREE.Mesh[] = []; private cpos: Float32Array; private face: THREE.Group;
  constructor(root: THREE.Object3D) {
    const b = new Batch(), yel = flat("truckY", "#f7b51e"), yd = flat("truckYd", "#d98f14"), dk = flat("dk", "#3b3f50"), dk2 = flat("dk2", "#272a38"), wh = flat("truckW", "#f1f3f8"), gr = flat("truckG", "#8d96a8");
    const haz = lam("haz", () => ({ map: hazardTex("haz", "#f7f7f9", "#ff5a24", 8) }));
    // chassis + flat bed with side boards
    b.add(boxGeo(V(-0.2, 0.62, -0.5), V(8.2, 0.9, 0.5), 0, true), dk);
    b.add(boxGeo(V(0, 0.9, -1.25), V(5.3, 1.12, 1.25), 0, true), dk);
    for (const s of [-1, 1]) { b.add(boxGeo(V(0, 1.12, s * 1.25 - 0.05), V(5.3, 1.62, s * 1.25 + 0.05)), yel); b.add(boxGeo(V(0, 0.86, s * 1.29 - 0.03), V(5.3, 1.12, s * 1.29 + 0.03)), haz); for (let x = 0.05; x < 5.3; x += 1.3) b.add(boxGeo(V(x, 1.1, s * 1.3 - 0.06), V(x + 0.1, 1.68, s * 1.3 + 0.06)), yd); }
    b.add(boxGeo(V(5.2, 1.12, -1.25), V(5.3, 1.8, 1.25)), yel);
    // load: sandbags of spare cones + a tool chest
    b.add(rbox(3.9, 5.0, 1.12, 1.75, -1.0, 0.2, 0.06), flat("chest", "#3f78c9"));
    for (const [x, z] of [[1.0, -0.7], [1.0, 0.0], [1.0, 0.7]]) { const c = new Batch(); for (let k = 0; k < 3; k++) coneInto(c, 0, 0); void c; for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.05, 0.22, 0.8, 14).translate(x, 1.55 + k * 0.16, z), flat("coneO", "#ff6a1f")); b.add(new THREE.CylinderGeometry(0.095, 0.15, 0.2, 14).translate(x, 1.9, z), flat("coneW", "#f6f7fb")); }
    // cab: solid lower body, open windows, roof on pillars
    b.add(rbox(5.55, 7.75, 0.7, 1.86, -1.25, 1.25, 0.12), yel);
    b.add(rbox(7.5, 8.6, 0.7, 1.72, -1.18, 1.18, 0.2), yel);
    b.add(rbox(5.5, 7.8, 3.02, 3.24, -1.27, 1.27, 0.1), yel);
    for (const s of [-1, 1]) {
      b.add(bar(V(7.72, 1.8, s * 1.17), V(7.5, 3.08, s * 1.17), 0.13), yel); b.add(bar(V(5.62, 1.8, s * 1.17), V(5.62, 3.08, s * 1.17), 0.15), yel); b.add(boxGeo(V(5.7, 1.85, s * 1.17 - 0.05), V(6.0, 3.05, s * 1.17 + 0.05)), yel);
      b.add(boxGeo(V(6.02, 0.98, s * 1.26 - 0.012), V(7.42, 1.8, s * 1.26 + 0.012)), yd); b.add(boxGeo(V(6.1, 1.5, s * 1.3 - 0.03), V(6.4, 1.57, s * 1.3 + 0.03)), dk);
      b.add(boxGeo(V(5.6, 0.72, s * 1.27 - 0.015), V(8.3, 0.94, s * 1.27 + 0.015)), haz);
      // wing mirror on its bracket
      b.add(bar(V(7.55, 2.1, s * 1.2), V(7.5, 2.2, s * 1.62), 0.05), dk); b.add(rbox(7.42, 7.56, 1.98, 2.72, s * 1.62 - 0.25, s * 1.62 + 0.25, 0.05), dk);
      b.add(rbox(8.5, 8.66, 0.98, 1.3, s * 0.85 - 0.22, s * 0.85 + 0.22, 0.04), dk);
      b.add(rbox(6.62, 7.82, 0.62, 1.12, s * 1.27 - 0.06, s * 1.27 + 0.06, 0.05), dk);
    }
    b.add(boxGeo(V(5.55, 1.8, -1.15), V(5.63, 2.02, 1.15)), yel); b.add(boxGeo(V(5.55, 2.86, -1.15), V(5.63, 3.05, 1.15)), yel);
    b.add(rbox(8.45, 8.78, 0.55, 0.86, -1.24, 1.24, 0.06), wh); for (let i = 0; i < 4; i++) b.add(boxGeo(V(8.58, 1.0 + i * 0.13, -0.52), V(8.63, 1.06 + i * 0.13, 0.52)), dk);
    b.add(rbox(7.12, 7.66, 1.74, 2.03, -1.1, 1.1, 0.07), dk2); // dashboard
    b.add(boxGeo(V(5.66, 1.84, -1.1), V(7.6, 1.88, 1.1)), dk2); b.add(boxGeo(V(5.64, 2.98, -1.12), V(7.5, 3.03, 1.12), 0, true), flat("lining", "#5a6488"));
    for (const [z, c] of [[0.35, "#e0392f"], [0.55, "#49b36b"], [0.75, "#ffd028"]] as const) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10).rotateZ(Math.PI / 2).translate(7.1, 1.94, z), flat("btn" + c, c));
    for (const z of [SEAT_Z, 0.55]) { b.add(rbox(5.98, 6.16, 1.5, 2.4, z - 0.3, z + 0.3, 0.07), dk2); b.add(rbox(5.98, 6.14, 2.42, 2.84, z - 0.19, z + 0.19, 0.06), dk2); }
    // arrow board on its mast, above roof height so the rear window stays clear
    for (const z of [-0.8, 0.8]) b.add(boxGeo(V(2.72, 1.1, z - 0.07), V(2.88, 3.7, z + 0.07)), gr);
    b.add(rbox(2.62, 2.84, 3.45, 5.15, -1.5, 1.5, 0.06), dk2); b.add(boxGeo(V(2.84, 3.5, -1.4), V(2.9, 5.1, 1.4)), gr);
    for (let y = 3.7; y < 5; y += 0.4) b.add(boxGeo(V(2.9, y, -1.35), V(2.95, y + 0.06, 1.35)), dk);
    this.bulbs = glowMat("#ff9a1f"); this.beacon = glowMat("#ff8a1a"); this.head = glowMat("#fff0c8"); this.brake = glowMat("#ff2a1e");
    const bb = new Batch();
    const P: [number, number][] = [[-1.2, 0], [-0.9, 0.24], [-0.9, -0.24], [-0.6, 0.48], [-0.6, -0.48], [-0.8, 0], [-0.4, 0], [0, 0], [0.4, 0], [0.8, 0], [1.2, 0]]; // points to -z = the driver's left
    for (const [z, y] of P) bb.add(new THREE.SphereGeometry(0.105, 12, 8).scale(0.55, 1, 1).translate(2.6, 4.3 + y, z), this.bulbs);
    for (const s of [-1, 1]) bb.add(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 14).translate(6.6, 3.35, s * 0.75), this.beacon);
    b.add(boxGeo(V(6.4, 3.2, -1.0), V(6.8, 3.25, 1.0)), dk);
    for (const s of [-1, 1]) { bb.add(boxGeo(V(8.62, 1.02, s * 0.85 - 0.17), V(8.69, 1.26, s * 0.85 + 0.17)), this.head); bb.add(boxGeo(V(-0.24, 0.66, s * 0.95 - 0.18), V(-0.2, 0.86, s * 0.95 + 0.18)), this.brake); b.add(boxGeo(V(-0.2, 0.62, s * 0.95 - 0.22), V(0.02, 0.9, s * 0.95 + 0.22)), dk); }
    b.build(this.g); bb.build(this.g, false);
    this.arrowHalo = glowSprite("#ff8a1a", 5.5); this.arrowHalo.position.set(2.3, 4.3, -0.1); this.g.add(this.arrowHalo);
    this.beaconHalo = glowSprite("#ff7a10", 3); this.beaconHalo.position.set(6.6, 3.45, 0); this.g.add(this.beaconHalo);
    for (const s of [-1, 1]) { const h = glowSprite("#ffe2a0", 1.5); h.position.set(8.8, 1.14, s * 0.85); this.hh.push(h); this.g.add(h); }
    this.wheels.push(...[-1.06, 1.06].flatMap((z) => [wheelInto(this.g, 7.2, z, 0.52, 0.34), wheelInto(this.g, 1.35, z, 0.52, 0.42), wheelInto(this.g, 2.5, z, 0.52, 0.42)]));
    // windscreen glint
    const gl = (a: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, e: THREE.Vector3) => { const m = new THREE.Mesh(quad(a, c, d, e), additive(null, "#9fc4ff", 0.1)); m.layers.set(NOINK); m.renderOrder = 4; this.glass.push(m); this.g.add(m); };
    gl(V(7.7, 1.95, 0.95), V(7.7, 1.95, 0.6), V(7.52, 3.0, 0.15), V(7.52, 3.0, 0.5)); gl(V(7.7, 1.95, 0.45), V(7.7, 1.95, 0.37), V(7.52, 3.0, -0.08), V(7.52, 3.0, 0.0));
    // crash cushion: accordion skin rebuilt per length + bay frames + chevron face
    const nQ = CUSH_N * 2 * 4, geo = new THREE.BufferGeometry(); this.cpos = new Float32Array(nQ * 18);
    const col = new Float32Array(nQ * 18), c1 = new THREE.Color("#c9d2e0"), c2 = new THREE.Color("#98a3b8");
    for (let i = 0; i < nQ * 6; i++) { const c = Math.floor(i / 24) % 2 ? c2 : c1; col.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute("position", new THREE.BufferAttribute(this.cpos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nQ * 18), 3));
    this.cush = new THREE.Mesh(geo, twoTone(new THREE.MeshPhongMaterial({ vertexColors: true, specular: "#ffffff", shininess: 40, side: THREE.DoubleSide }), 0.3));
    this.cush.castShadow = this.cush.receiveShadow = true; this.cush.frustumCulled = false; this.g.add(this.cush);
    for (let i = 0; i < CUSH_N; i++) { const p = new THREE.Mesh(rbox(-0.045, 0.045, 0.3, 1.5, -1.2, 1.2, 0.03), yel); p.castShadow = p.receiveShadow = true; this.plates.push(p); this.g.add(p); }
    this.face = new THREE.Group(); const fb = new Batch();
    fb.add(rbox(-0.1, 0.08, 0.26, 1.56, -1.26, 1.26, 0.04), dk);
    fb.add(quad(V(-0.11, 0.32, -1.2), V(-0.11, 0.32, 1.2), V(-0.11, 1.5, 1.2), V(-0.11, 1.5, -1.2)), lam("chev", () => ({ map: hazardTex("chev", "#ffd028", "#23242f", 4, true) })));
    for (const s of [-1, 1]) fb.add(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 14).rotateX(Math.PI / 2).translate(0.1, 0.16, s * 1.0), dk2);
    fb.build(this.face); this.face.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; }); this.g.add(this.face);
    root.add(this.g);
  }
  /** pose: world x, cushion length, wheel spin from x, arrow / beacon / lamp levels (0..1+), squash pitch */
  pose(o: { x: number; cush: number; arrow: number; beacon: number; lights: number; brake: number; pitch: number; dy: number; night: number }) {
    this.g.position.set(o.x, o.dy, 0); this.g.rotation.z = o.pitch;
    for (const w of this.wheels) w.rotation.z = -o.x / 0.52;
    const set = (m: THREE.MeshBasicMaterial, off: string, on: string, k: number, gain: number) => { const A = new THREE.Color(off), B = new THREE.Color(on).multiplyScalar(gain); m.color.copy(A).lerp(B, k); };
    set(this.bulbs, "#4a2c14", "#ffa028", o.arrow, 2.6); set(this.beacon, "#a04a10", "#ff9020", o.beacon, 2.4); set(this.head, "#c9c3b0", "#fff0c8", o.lights, 2.2); set(this.brake, "#8a1a18", "#ff3020", o.brake, 2.0);
    const h = 0.35 + 0.65 * o.night;
    (this.arrowHalo.material as THREE.SpriteMaterial).opacity = 0.5 * o.arrow * h; (this.beaconHalo.material as THREE.SpriteMaterial).opacity = 0.75 * o.beacon * h; for (const s of this.hh) (s.material as THREE.SpriteMaterial).opacity = 0.8 * o.lights * h;
    // accordion: every bay has two half folds of constant slant length; shortening pushes the mid edge outwards
    const Lc = o.cush, bay = Lc / CUSH_N, s0 = (CUSH_L / CUSH_N / 2) * 1.02, hb = Math.min(s0 - 1e-3, bay / 2), out = Math.min(0.34, Math.sqrt(s0 * s0 - hb * hb) * 1.25);
    const X0 = -0.25, P = this.cpos; let n = 0;
    const Q = (a: number[], b2: number[], c: number[], d: number[]) => { for (const v of [a, b2, c, a, c, d]) { P[n++] = v[0]; P[n++] = v[1]; P[n++] = v[2]; } };
    for (let i = 0; i < CUSH_N * 2; i++) {
      const xa = X0 - i * (bay / 2), xb = X0 - (i + 1) * (bay / 2), ra = i % 2 ? out : 0, rb = i % 2 ? 0 : out, jag = (k: number) => (out > 0.12 ? 0.05 * Math.sin(k * 7.3) * (out / 0.34) : 0);
      const R = (x: number, e: number, k: number) => { const z = 1.08 + e + jag(k), y1 = 1.38 + e * 0.8 + jag(k + 3), y0 = 0.42 - Math.min(0.3, e * 0.8); return [[x, y0, -z], [x, y1, -z], [x, y1, z], [x, y0, z]]; };
      const A = R(xa, ra, i), B = R(xb, rb, i + 1);
      Q(A[0], B[0], B[1], A[1]); Q(A[1], B[1], B[2], A[2]); Q(A[2], B[2], B[3], A[3]); Q(A[3], B[3], B[0], A[0]);
    }
    const geo = this.cush.geometry; geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    const cr = 1 - Lc / CUSH_L;
    this.plates.forEach((p, i) => { p.position.set(X0 - i * bay, 0.04 * cr * Math.sin(i * 5.1), 0); p.rotation.set(0.1 * cr * Math.sin(i * 3.7), 0.09 * cr * Math.sin(i * 2.3), 0.12 * cr * Math.sin(i * 4.9)); p.scale.setScalar(1 - 0.0 * i); });
    this.face.position.set(X0 - Lc, 0, 0); this.face.rotation.z = -0.1 * cr;
  }
}

// ---------------- cars ----------------
const PROF: [number, number][] = [[-2.15, 0.34], [-2.28, 0.5], [-2.3, 0.95], [-2.18, 1.06], [-1.2, 1.12], [0.9, 1.12], [1.5, 1.05], [2.05, 0.93], [2.24, 0.78], [2.28, 0.5], [2.15, 0.34]];
export class Car {
  g = new THREE.Group(); body = new THREE.Group(); wheels: THREE.Group[] = []; head: THREE.MeshBasicMaterial; tail: THREE.MeshBasicMaterial; halos: THREE.Sprite[] = []; beams: THREE.Mesh[] = [];
  private shell: THREE.Mesh; private base: Float32Array; private trim: THREE.Group; private dmg = -1;
  constructor(root: THREE.Object3D, color: string, k: number, detail = true) {
    const paint = twoTone(new THREE.MeshPhongMaterial({ color, specular: "#8a8fa8", shininess: 60, side: THREE.DoubleSide }), 0.4), b = new Batch(), dk = flat("dk", "#3b3f50"), dk2 = flat("dk2", "#272a38"), chrome = flat("chrome", "#d5dce8");
    // lower body: densely sampled side profile so the nose can crumple
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i < PROF.length; i++) { const [x0, y0] = PROF[i], [x1, y1] = PROF[(i + 1) % PROF.length], n = detail ? Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.16)) : 1; for (let j = 0; j < n; j++) pts.push(new THREE.Vector2(x0 + ((x1 - x0) * j) / n, y0 + ((y1 - y0) * j) / n)); }
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 1.7, steps: detail ? 8 : 1, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 2 }).translate(0, 0, -0.85);
    this.base = Float32Array.from(geo.attributes.position.array); this.shell = new THREE.Mesh(geo, paint); this.shell.castShadow = this.shell.receiveShadow = true; this.body.add(this.shell);
    // cabin
    for (const s of [-1, 1]) { b.add(bar(V(0.98, 1.08, s * 0.84), V(0.38, 1.82, s * 0.7), 0.1), paint); b.add(bar(V(-1.95, 1.05, s * 0.84), V(-1.32, 1.82, s * 0.7), 0.13), paint); b.add(bar(V(-0.52, 1.08, s * 0.85), V(-0.5, 1.82, s * 0.71), 0.1), paint);
      b.add(rbox(0.62, 0.86, 1.18, 1.36, s * 1.0 - 0.1, s * 1.0 + 0.1, 0.05), paint); b.add(boxGeo(V(-0.44, 0.5, s * 0.925 - 0.012), V(-0.42, 1.06, s * 0.925 + 0.012)), dk2); b.add(boxGeo(V(-0.32, 0.9, s * 0.93 - 0.02), V(-0.08, 0.95, s * 0.93 + 0.02)), chrome); }
    b.add(rbox(-1.42, 0.46, 1.78, 1.92, -0.78, 0.78, 0.07), paint);
    b.add(boxGeo(V(-1.7, 1.1, -0.8), V(0.85, 1.125, 0.8)), dk2);
    for (const z of [-0.4, 0.4]) { b.add(rbox(-0.72, -0.56, 1.0, 1.5, z - 0.25, z + 0.25, 0.06), dk2); b.add(rbox(-0.72, -0.6, 1.5, 1.72, z - 0.14, z + 0.14, 0.05), dk2); }
    b.build(this.body);
    this.trim = new THREE.Group(); const tb = new Batch(), gb = new Batch(), hb = new Batch();
    this.head = glowMat("#fff0c8"); this.tail = glowMat("#ff3626");
    for (const s of [-1, 1]) { tb.add(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 18).rotateZ(Math.PI / 2).translate(2.28, 0.76, s * 0.62), chrome); hb.add(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 18).rotateZ(Math.PI / 2).translate(2.3, 0.76, s * 0.62), this.head); gb.add(boxGeo(V(-2.39, 0.72, s * 0.66 - 0.18), V(-2.33, 0.94, s * 0.66 + 0.18)), this.tail); }
    tb.add(rbox(2.16, 2.42, 0.36, 0.56, -0.93, 0.93, 0.06), chrome); tb.add(boxGeo(V(2.3, 0.62, -0.34), V(2.34, 0.88, 0.34)), dk2);
    b.add(rbox(-2.46, -2.22, 0.36, 0.56, -0.93, 0.93, 0.06), chrome); b.build(this.body);
    tb.build(this.trim); hb.build(this.trim, false); gb.build(this.body, false); this.body.add(this.trim);
    this.trim.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
    for (const s of [-1, 1]) { const h = glowSprite("#ffe6b0", 1.9); h.position.set(2.5, 0.76, s * 0.62); this.halos.push(h); this.trim.add(h); const c = beamCone(12, 0.14, 1.7, "#ffe2a8", 0.13); c.position.set(2.36, 0.76, s * 0.62); c.rotation.z = -0.03; this.beams.push(c); this.trim.add(c); }
    this.g.add(this.body);
    this.wheels.push(...[-0.86, 0.86].flatMap((z) => [wheelInto(this.g, -1.4, z, 0.36, 0.24), wheelInto(this.g, 1.4, z, 0.36, 0.24)]));
    void k; root.add(this.g);
  }
  pose(o: { x: number; z: number; yaw?: number; dmg?: number; pitch?: number; lights?: number; spin?: number; night: number; cone?: number }) {
    const d = o.dmg ?? 0; this.g.visible = true;
    this.g.position.set(o.x, 0, o.z); this.g.rotation.y = o.yaw ?? 0; this.body.rotation.z = o.pitch ?? 0;
    this.body.position.y = -(o.pitch ?? 0) * 1.4;
    for (const w of this.wheels) w.rotation.z = -(o.spin ?? o.x) / 0.36;
    this.wheels[1].position.x = this.wheels[3].position.x = 1.4 - 0.28 * d;
    const L = o.lights ?? 1;
    this.head.color.set("#8f8c84").lerp(new THREE.Color("#fff0c8").multiplyScalar(2.6), L); this.tail.color.set("#b02018").lerp(new THREE.Color("#ff3626").multiplyScalar(1.7), 0.3 + 0.7 * o.night);
    for (const h of this.halos) (h.material as THREE.SpriteMaterial).opacity = L * (0.3 + 0.7 * o.night);
    for (const b of this.beams) { (b.material as THREE.MeshBasicMaterial).opacity = 0.13 * L * o.night * (o.cone ?? 1); }
    this.trim.position.set(-0.92 * d, 0.1 * d, 0); this.trim.rotation.z = -0.16 * d;
    if (Math.abs(d - this.dmg) > 1e-4) {
      this.dmg = d; const P = this.shell.geometry.attributes.position as THREE.BufferAttribute, B = this.base;
      for (let i = 0; i < P.count; i++) {
        const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2], u = Math.max(0, Math.min(1, (x - 0.75) / 1.5)), up = Math.max(0, (y - 0.5) / 0.6);
        const fold = Math.sin(u * 15 + 0.8 * Math.sin(z * 3.1)) * 0.5 + 0.5 * Math.sin(u * 7 + z * 2.3);
        P.setXYZ(i, x - d * 0.98 * u ** 1.15, y + d * u * up * (0.2 * fold + 0.16), z + d * u * 0.1 * Math.sin(y * 9 + u * 11) + d * u * 0.06 * Math.sign(z));
      }
      P.needsUpdate = true; this.shell.geometry.computeVertexNormals();
    }
  }
}
