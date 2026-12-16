// The whole place as one three.js scene: sky, the red-rock canyon (build.ts buildCanyon), the river, OUR bridge
// (orange steel arch, the six-inch gap and the comb joint at its east end, x = JX) and the RIVAL bridge (blue, ends
// jammed into the rock; it creaks, sheds bolts, buckles and twists), cars, tower cranes for the construction race,
// the closure barrier, the boss's wheelbarrow of concrete, and the cast (cast.ts).
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
import * as THREE from "three";
import { V, lam, buildCanyon, buildBridge, Bridge, Kit, Ray, kitClone, boxGeo, Batch, RIVER_Y, NPAN, PANW } from "./build";
import { ctex, waterNear, waterFar, cloudHD, steelTex, concreteTex } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LFB, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, camAt, V3, smooth, clamp01, FOREGROUND, ShotDef, RIM, BZ, RZ, DW, DECK, JX, gapAt, plateDrop, PLATE_A, PLATE_B,
  buckleAt, twistAt, SNAP_F, buildAt, carsAt, BOLTS, BARRIER_X, bossWalkX, BOSS,
} from "./story";

// ---------------- assets: everything is drawn here (no external kit) ----------------
let kitP: Promise<Kit> | null = null;
export const loadKit = () => { if (!kitP) kitP = Promise.resolve({} as Kit); return kitP; };

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
const stripeTex = () => ctex("stripes", 512, 128, (g) => {
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 512, 128);
  g.fillStyle = "#d9453a"; for (let x = -128; x < 640; x += 128) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 64, 128); g.lineTo(x + 128, 0); g.lineTo(x + 64, 0); g.fill(); }
});

/** every lens position of the film looking at its subject: centre, sides and top of frame (trees there are left out) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 3) {
    const c = camAt(s.id, Math.max(s.a, Math.min(f, s.b - 1))), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = Math.min(fw.length() + 30, 160);
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.7, 0], [0.7, 0], [0, 0.6], [0, -0.5], [-0.6, -0.6], [0.6, -0.6]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

const CAR_COLS = ["#d9453a", "#f2c641", "#3f86c9", "#5aa83c", "#efe6d2"];
const steelMat = (col: string) => { const m = twoTone(new THREE.MeshPhongMaterial({ color: "#ffffff", map: steelTex(col), specular: "#7a7a7a", shininess: 30 }), 0.15); return m; };

/** a cartoon car, 4 m long along +x, wheels on the ground at y = 0 */
const makeCar = (col: string) => {
  const g = new THREE.Group(), b = new Batch(), body = lam("car" + col, () => ({ color: col })), dark = lam("carDark", () => ({ color: "#33343a" }));
  const glass = lam("carGlass", () => ({ color: "#a9d3ea" })), lightW = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.25, 1.0) }), lightR = new THREE.MeshBasicMaterial({ color: "#c0302a" });
  b.add(boxGeo(V(-2.0, 0.3, -0.86), V(2.0, 0.98, 0.86), 0, true), body);
  const cab = new THREE.BoxGeometry(2.1, 0.62, 1.56); cab.translate(-0.2, 1.29, 0);
  const cp = cab.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cp.count; i++) if (cp.getY(i) > 1.3) { const x = cp.getX(i); cp.setX(i, x > 0 ? x - 0.42 : x + 0.25); cp.setZ(i, cp.getZ(i) * 0.9); }
  cab.computeVertexNormals();
  b.add(cab, glass);
  b.add(boxGeo(V(-1.08, 1.58, -0.72), V(0.42, 1.66, 0.72), 0, true), body);
  b.add(boxGeo(V(-0.42, 0.98, -0.8), V(-0.3, 1.6, 0.8)), body); // door pillar
  for (const x of [-2.06, 2.0]) b.add(boxGeo(V(x, 0.3, -0.88), V(x + 0.08, 0.5, 0.88)), dark); // bumpers
  b.build(g);
  for (const s of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.3), lightW); hl.position.set(2.02, 0.76, s * 0.56); g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.26), lightR); tl.position.set(-2.02, 0.78, s * 0.58); g.add(tl);
  }
  const wheels: THREE.Mesh[] = [];
  const wg = new THREE.CylinderGeometry(0.34, 0.34, 0.28, 18); wg.rotateX(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.15, 0.15, 0.3, 12); hub.rotateX(Math.PI / 2);
  for (const x of [-1.35, 1.35]) for (const z of [-0.8, 0.8]) {
    const w = new THREE.Mesh(wg, dark); w.position.set(x, 0.34, z);
    const h = new THREE.Mesh(hub, lam("hub", () => ({ color: "#c9ccd2" }))); w.add(h);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.31), lam("hubDark", () => ({ color: "#6a6e76" }))); w.add(spoke);
    wheels.push(w); g.add(w);
  }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const body2 = new THREE.Group(); // body pivot: jolts / pitches over the wheels
  for (const c of [...g.children]) if (!wheels.includes(c as THREE.Mesh)) body2.add(c);
  g.add(body2);
  return { g, body: body2, wheels };
};
type CarObj = ReturnType<typeof makeCar>;

/** tower crane (construction race): mast, jib toward the canyon, counter-jib, cab, cable + hook */
const makeCrane = () => {
  const g = new THREE.Group(), b = new Batch(), y = lam("craneY", () => ({ map: steelTex("#e8b830") })), ct = lam("concrete", () => ({ map: concreteTex() }));
  const H = 34;
  b.add(boxGeo(V(-0.9, 0, -0.9), V(0.9, H, 0.9)), y);
  for (let h = 2; h < H; h += 3) b.add(boxGeo(V(-0.95, h, -0.95), V(0.95, h + 0.18, 0.95)), y);
  b.add(boxGeo(V(-1.2, H, -1.2), V(1.2, H + 2.4, 1.2)), lam("craneCab", () => ({ color: "#f4f1ea" })));
  b.add(boxGeo(V(-10, H + 2.4, -0.6), V(34, H + 3.4, 0.6), 0, true), y);
  b.add(boxGeo(V(-0.4, H + 3.4, -0.4), V(0.4, H + 8, 0.4)), y);
  b.add(boxGeo(V(-9.5, H - 0.8, -1.0), V(-6.5, H + 2.4, 1.0)), ct); // counterweight
  b.add(boxGeo(V(-2.5, -0.5, -2.5), V(2.5, 0.4, 2.5)), ct);
  b.add(boxGeo(V(24.95, H - 10, -0.04), V(25.05, H + 2.4, 0.04)), lam("cable", () => ({ color: "#2a2a30" })));
  b.add(boxGeo(V(24.4, H - 11, -0.5), V(25.6, H - 10, 0.5)), lam("hook", () => ({ color: "#d9453a" })));
  b.build(g);
  return g;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private WU: Record<string, THREE.IUniform>;
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private ours: Bridge; private rival: Bridge;
  private combDeck = new THREE.Group(); private combAbut = new THREE.Group();
  private cars: CarObj[] = [];
  private cranes: THREE.Object3D[] = [];
  private barrier = new THREE.Group(); private barrow = new THREE.Group();
  private splice = new THREE.Group(); private bolts: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.3, d = 640 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 140 + (i % 4) * 34;
      m.position.set(Math.cos(a) * d, 130 + (i % 4) * 40, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- canyon ----
    buildCanyon(R, sightLines());

    // ---- river (the harbour shader of the molasses short, now a canyon river) ----
    const wNear = waterNear(), wFar = waterFar();
    for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
    this.WU = {
      wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
      wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
      wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
    };
    const waterM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    waterM.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.WU);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", WATER_DECL)
        .replace("#include <map_fragment>", WATER_COL)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
    };
    waterM.customProgramCacheKey = () => "river1";
    const wg = new THREE.PlaneGeometry(40, 600); wg.rotateX(-Math.PI / 2); wg.translate(0, RIVER_Y + 0.35, -50);
    const wm = new THREE.Mesh(wg, waterM); wm.receiveShadow = true; R.add(wm);

    // ---- the two bridges ----
    this.ours = buildBridge("#c4562f", "ours", true);
    this.rival = buildBridge("#3f6fa6", "rival");
    this.ours.root.position.z = BZ; this.rival.root.position.z = RZ;
    R.add(this.ours.root, this.rival.root);

    // ---- comb plates (finger joint): deck comb rides on our deck end, abutment comb fixed at JX ----
    const plateM = steelMat("#6c737b"), FW = 0.13, PITCH = 0.15, Z0 = -(DW - 1.3), Z1 = DW - 1.3, TH = 0.04;
    const comb = (grp: THREE.Group, side: -1 | 1) => { // side -1: deck comb (fingers point +x), +1: abutment comb (fingers point -x)
      const b = new Batch();
      b.add(boxGeo(V(side < 0 ? -0.6 : 0.25, 0, Z0), V(side < 0 ? -0.25 : 0.6, TH, Z1), 0, true), plateM);
      let k = 0;
      for (let z = Z0 + PITCH / 2; z < Z1; z += PITCH, k++) {
        if ((k % 2 === 0) !== (side < 0)) continue;
        b.add(boxGeo(V(side < 0 ? -0.25 : -0.25, 0, z - FW / 2), V(side < 0 ? 0.25 : 0.25, TH, z + FW / 2), 0, true), plateM);
      }
      b.build(grp);
      for (let x = -0.55; x < 0.6; x += 0.5) for (let zz = Z0 + 0.4; zz < Z1; zz += 1.2) { // bolt heads on the base plate
        const bh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 6), plateM);
        bh.position.set(side < 0 ? -0.43 : 0.43, TH + 0.012, zz); grp.add(bh);
      }
    };
    comb(this.combDeck, -1); comb(this.combAbut, 1);
    this.combAbut.position.set(JX, DECK, BZ);
    R.add(this.combDeck, this.combAbut);

    // ---- cars ----
    for (let i = 0; i < 6; i++) { const c = makeCar(CAR_COLS[i % 5]); c.g.visible = false; this.cars.push(c); R.add(c.g); }

    // ---- tower cranes for the race ----
    for (const z of [RZ + 16]) { const c = makeCrane(); c.position.set(-48, 0, z); this.cranes.push(c); R.add(c); }
    for (const z of [BZ + 16, RZ - 16]) { const c = makeCrane(); c.position.set(48, 0, z); c.rotation.y = Math.PI; this.cranes.push(c); R.add(c); }

    // ---- closure barrier + cones on the rival's east approach ----
    const bb = new Batch(), stripe = lam("stripe", () => ({ map: stripeTex() })), white = lam("white", () => ({ color: "#efe9dc" }));
    for (const z of [-2.6, 2.6]) {
      bb.add(boxGeo(V(-0.05, 0.75, z - 2.1), V(0.05, 1.15, z + 2.1), 0, true), stripe);
      bb.add(boxGeo(V(-0.05, 0.25, z - 2.1), V(0.05, 0.5, z + 2.1), 0, true), stripe);
      for (const dz of [-1.9, 1.9]) for (const s of [-1, 1]) bb.add(new THREE.BoxGeometry(0.07, 1.25, 0.07).rotateZ(s * 0.25).translate(s * 0.14, 0.62, z + dz), white);
    }
    const coneM = lam("cone", () => ({ color: "#f08a2c" }));
    for (let k = 0; k < 6; k++) {
      const z = -4 + k * 1.6, x = -2.2 + (k % 2) * 0.5;
      bb.add(new THREE.ConeGeometry(0.22, 0.75, 14).translate(x, 0.4, z), coneM);
      bb.add(new THREE.CylinderGeometry(0.16, 0.19, 0.12, 14).translate(x, 0.42, z), white);
      bb.add(boxGeo(V(x - 0.3, 0, z - 0.3), V(x + 0.3, 0.05, z + 0.3)), coneM);
    }
    bb.build(this.barrier);
    this.barrier.position.set(BARRIER_X, DECK, RZ); this.barrier.visible = false; R.add(this.barrier);

    // ---- the boss's wheelbarrow of wet concrete (front wheel at the group origin, handles toward +x) ----
    const wb = new Batch(), tray = lam("barrow", () => ({ color: "#3f8a5a" })), conc = lam("wetConcrete", () => ({ color: "#9b968d" })), irn = lam("barrowIron", () => ({ color: "#3a3c42" }));
    const tg = new THREE.BoxGeometry(1.1, 0.45, 0.72, 1, 1, 1); const tp = tg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < tp.count; i++) if (tp.getY(i) < 0) { tp.setX(i, tp.getX(i) * 0.7); tp.setZ(i, tp.getZ(i) * 0.75); }
    tg.computeVertexNormals(); tg.translate(0.75, 0.62, 0); wb.add(tg, tray);
    const cg = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); wb.add(cg, conc, new THREE.Matrix4().compose(V(0.75, 0.8, 0), new THREE.Quaternion(), V(0.5, 0.14, 0.32)));
    for (const s of [-1, 1]) {
      wb.add(boxGeo(V(0.05, 0.42, s * 0.3 - 0.03), V(2.0, 0.48, s * 0.3 + 0.03)), irn);
      wb.add(new THREE.BoxGeometry(0.05, 0.5, 0.05).translate(1.15, 0.22, s * 0.28), irn);
    }
    const whg = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 16); whg.rotateX(Math.PI / 2); whg.translate(0, 0.24, 0); wb.add(whg, irn);
    wb.build(this.barrow); this.barrow.visible = false; R.add(this.barrow);

    // ---- splice plate + bolts on the rival's outer girder (moves with its panel) ----
    const sp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 0.06), steelMat("#35618f")); this.splice.add(sp);
    const boltM = steelMat("#9aa0a8");
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 6), boltM); m.rotation.x = Math.PI / 2;
      m.position.set(-0.45 + 0.45 * (i % 3), i < 3 ? 0.3 : -0.3, -0.06); this.bolts.push(m); this.splice.add(m);
    }
    this.splice.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    R.add(this.splice);

    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.12; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 110);
    if (s.light === "golden") Rr = Math.max(Rr, 34);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 520; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden" || !!s.disc;
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.disc ? 2.4 : 1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.disc ? 30 : 24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(s.disc ? "#fff1c8" : L.sunDisc).multiplyScalar(s.disc ? 1.0 : 1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    const W = this.WU, wc = K.water;
    untone(wc.near, W.wNearC.value); untone(wc.mid, W.wMidC.value); untone(wc.far, W.wFarC.value);
    untone(wc.crest, W.wCrest.value); untone(wc.trough, W.wTrough.value); untone(wc.glint, W.wGlint.value);
    W.wShade.value.set(...wc.shade); W.wTime.value = t;
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- set pieces ----
    this.poseBridges(id, f);
    this.poseCars(id, f);
    for (const cr of this.cranes) cr.visible = id === 4;
    this.barrier.visible = id >= 34 && id !== 35;
    this.poseBarrow(id, f);
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, quat: cam.quaternion });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else if (p.face !== undefined) e2.mesh.rotation.set(0, p.face, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e3 of fused) e3.bind();
    return focus;
  }

  private poseBridges(id: number, f: number) {
    const [bo, br] = buildAt(f);
    const built = (i: number, frac: number) => Math.min(i, NPAN - 1 - i) < (frac * NPAN) / 2 - 1e-6;
    // ours: the deck grows toward the abutment as the gap closes (scaled about its fixed west end)
    const g = gapAt(f), sx = (2 * RIM - g) / (2 * RIM);
    this.ours.root.scale.x = sx; this.ours.root.position.x = -RIM + RIM * sx;
    this.ours.panels.forEach((p, i) => {
      p.visible = id !== 4 || built(i, bo);
      p.traverse((o) => { if (o.name === "bunting") o.visible = id >= 14 && id <= 15; });
    });
    // comb plates (lowered in during shot 11; absent before it)
    const xe = JX - g, dA = plateDrop(f, PLATE_A), dB = plateDrop(f, PLATE_B);
    this.combDeck.visible = dA >= 0 && id >= 11; this.combAbut.visible = dB >= 0 && id >= 11;
    this.combDeck.position.set(xe, DECK + Math.max(0, dA), BZ);
    this.combAbut.position.set(JX, DECK + Math.max(0, dB), BZ);
    // rival: hump + twist about its axis, kinks open at the panel joints once the bolts have snapped
    const B = buckleAt(f), Tw = twistAt(f), snapped = f >= SNAP_F[0];
    this.rival.panels.forEach((p, i) => {
      const xc = p.userData.xc as number, u = (xc + RIM) / (2 * RIM);
      const y = B * Math.sin(Math.PI * u) ** 2 * (1 + (snapped ? 0.25 * Math.sin(i * 2.3) : 0));
      const slope = B * 2 * Math.sin(Math.PI * u) * Math.cos(Math.PI * u) * (Math.PI / (2 * RIM)) * (1 + (snapped ? 0.6 * Math.sin(i * 1.7) : 0));
      p.position.set(xc, DECK + y, 0);
      p.rotation.set(Tw * Math.sin(Math.PI * u) * (1 + (snapped ? 0.3 * Math.cos(i * 1.3) : 0)), snapped ? 0.012 * Math.sin(i * 2.9) * clamp01((f - SNAP_F[0]) / 20) : 0, slope);
      p.visible = id !== 4 || built(i, br);
    });
    // splice plate rides on the panel it bolts (panel containing BOLTS x)
    const pi = Math.min(NPAN - 1, Math.max(0, Math.floor((BOLTS[0] + RIM) / PANW))), pp = this.rival.panels[pi];
    pp.updateMatrix();
    const local = V(BOLTS[0] - (pp.userData.xc as number), BOLTS[1] - DECK, BOLTS[2] - RZ + 0.02);
    this.splice.position.copy(local.applyMatrix4(pp.matrix)).add(V(0, 0, RZ));
    this.splice.rotation.copy(pp.rotation);
    this.splice.visible = id === 23 || id === 31 || id === 22 || id === 30 || id === 18;
    this.bolts.forEach((b, i) => {
      const k = SNAP_F[Math.floor(i / 1.5)] ?? 1e9;
      b.visible = f < k + 1 || i === 4;
      b.rotation.y = f >= 2201 ? -0.6 * smooth((f - 2201) / 6) : 0; // "tightened": a quarter-ish turn
    });
  }

  private poseCars(id: number, f: number) {
    const list = carsAt(id, f);
    this.cars.forEach((c, i) => {
      const k = list[i];
      c.g.visible = !!k;
      if (!k) return;
      // on the rival deck the cars ride its hump
      let y = DECK + k.y;
      if (Math.abs(k.z - RZ) < 6 && Math.abs(k.x) < RIM) { const u = (k.x + RIM) / (2 * RIM); y += buckleAt(f) * Math.sin(Math.PI * u) ** 2; }
      const ours = Math.abs(k.z - BZ) < 6;
      c.g.position.set(k.x, ours ? DECK : y, k.z);
      c.g.rotation.set(0, k.dir > 0 ? 0 : Math.PI, 0);
      c.body.position.y = ours ? k.y : 0; c.body.rotation.z = k.pitch;
      for (const w of c.wheels) w.rotation.z = -k.x * k.dir / 0.34;
    });
  }

  private poseBarrow(id: number, f: number) {
    const on = id === 26 || id === 27;
    this.barrow.visible = on;
    if (!on) return;
    if (id === 26) { const x = bossWalkX(f) - 1.75; this.barrow.position.set(x, DECK, 1.55); this.barrow.rotation.set(0, 0, 0); }
    else { this.barrow.position.set(BOSS[0] + 0.6, DECK, BOSS[2] + 1.6); this.barrow.rotation.set(0, 0.5, 0); }
  }
}

const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(0.05 * wTime, 0.6 * wTime);
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;
