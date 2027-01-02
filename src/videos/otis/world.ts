// The whole film as one three.js scene: sky (sunset -> night time-lapse, stars, moon), the motorway set (rigs.ts), the
// shadow truck, the sleeper's car, traffic, local lights, and the cast (cast.ts).
// update(shot, frame, camera) poses everything; apply() re-sets the shared shader uniforms right before each render.
import * as THREE from "three";
import { V, Kit } from "./build";
import { ctex, cloudHD, rng, CLOUD_DAY } from "./paint";
import { LIGHTS, LOOK, Light, LightPreset, blendLight, blendLook } from "./lights";
import { TONE, CHAR, PL, LocalLight, setLocal, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Hoist, OldHoist, TowerCar, SETS, SetName, PX } from "./rigs";
import { SHOTS, camAt, ShotDef, stateAt, State, B } from "./story";

export const loadKit = () => Promise.resolve({} as Kit);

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
const starTex = () => ctex("stars", 2048, 1024, (g) => {
  const r = rng(9); g.clearRect(0, 0, 2048, 1024);
  for (let i = 0; i < 420; i++) { const k = r(); g.fillStyle = `rgba(${k < 0.2 ? "255,236,200" : "226,236,255"},${0.35 + 0.65 * r()})`; g.beginPath(); g.arc(r() * 2048, r() * 900, k < 0.06 ? 2.6 : 0.8 + 0.9 * r(), 0, 6.3); g.fill(); }
});
const moonTex = () => ctex("moon", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#f3f6ff"; g.beginPath(); g.arc(128, 128, 118, 0, 6.3); g.fill();
  g.fillStyle = "rgba(170,186,232,0.55)"; for (const [x, y, q] of [[90, 90, 26], [150, 130, 36], [100, 170, 20], [170, 70, 15], [70, 130, 12], [160, 190, 14]]) { g.beginPath(); g.arc(x, y, q, 0, 6.3); g.fill(); }
});

export class World {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private fog = new THREE.Fog("#2f4a9a", 45, 480);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite; private moon: THREE.Sprite; private stars: THREE.Mesh;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Light, THREE.Texture[]>; private clouds: THREE.Mesh[] = [];
  private sets = new Map<SetName, THREE.Group>(); private hoist!: Hoist; private stall!: Hoist; private old!: OldHoist; private car!: TowerCar;
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private L: LightPreset = LIGHTS.night; private K = LOOK.night; private locals: LocalLight[] = []; private cam: THREE.Camera | null = null;

  constructor() {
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
    this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, CLOUD_DAY)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)), night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.night[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    this.stars = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, side: THREE.BackSide, depthWrite: false, fog: false }));
    (this.stars.material as THREE.MeshBasicMaterial).map!.repeat.set(4, 1); this.stars.layers.set(NOINK); this.stars.renderOrder = -0.9; this.stars.frustumCulled = false; R.add(this.stars);
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), color: new THREE.Color(1.15, 1.17, 1.25), transparent: true, fog: false, depthWrite: false })); this.moon.layers.set(NOINK); this.moon.renderOrder = -0.8; this.moon.frustumCulled = false; R.add(this.moon);
  }

  /** sets are built the first time a shot needs them */
  private show(name: SetName) {
    let g = this.sets.get(name);
    if (!g) {
      g = new THREE.Group(); SETS[name](g); this.sets.set(name, g); this.root.add(g);
      if (name === "palace") this.hoist = new Hoist(g, "show");
      if (name === "street") { this.old = new OldHoist(g); this.stall = new Hoist(g, "empty", 4.35); this.stall.g.position.set(-2.9, 0.16, -3.9); }
      if (name === "tower") this.car = new TowerCar(g);
    }
    for (const [k, x] of this.sets) x.visible = k === name;
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(s.k, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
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

  /** shared uniforms: set again before every render, so two stacked canvases can show different light */
  private apply = () => {
    const L = this.L, K = this.K;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); PL.uAmb.value = L.amb;
    if (this.cam) setLocal(this.locals, this.cam);
  };

  /** the (at most six) local lights that matter in this frame */
  private lightUp(k: string, st: State, look: THREE.Vector3): LocalLight[] {
    const out: LocalLight[] = [], col = (r: number, g: number, b: number, m: number): [number, number, number] => [r * m, g * m, b * m];
    const warm = (p: [number, number, number], r: number, m: number) => out.push({ p, r, c: col(1.0, 0.78, 0.46, m) });
    if (st.hoist) { const y = st.hoist.y; if (["mech", "bent", "jam"].includes(k)) { out.push({ p: [-0.6, y + 4, 3.4], r: 8, c: col(1, 0.95, 0.85, 1.1) }); if (k === "jam") out.push({ p: [1.7, y + 3.0, 0.5], r: 1.5, c: col(1, 0.5, 0.15, 1.6 * (st.hoist.hi ?? 0)) }); } else out.push({ p: [-1.5, y + 2.2, 5.5], r: 9, c: col(1, 0.93, 0.8, 0.55) }); }
    if (k === "ride") warm([0, st.car! + 2.3, -0.9], 4, 0.9);
    if (["shop", "ride", "stairs"].includes(k)) { const f = Math.max(0, Math.min(3, Math.round((look.y - 1.5) / 3.6))); for (const d of k === "shop" ? [0, 1, 2, 3] : [f - 1, f, f + 1]) if (d >= 0 && d < 4) warm([-3.9, d * 3.6 + 2.5, -1.2], 5, 0.8); }
    if (k === "attic") { warm([-4.15, 15.5, -3.5], 4.5, 2.0); out.push({ p: [-3.6, 16.6, 1.0], r: 7, c: col(1, 0.88, 0.7, 0.7) }); }
    if (k === "stairs") out.push({ p: [3.6, 14, 2.5], r: 7, c: col(1, 0.92, 0.8, 0.5) });
    if (["pent", "again", "end"].includes(k)) { warm([-1.6, 3.2, -2.0], 9, 1.9); warm([1.0, 2.4, -3.9], 4.5, 1.0); warm([3.75, 2.4, -3.9], 4.5, 1.0); out.push({ p: [0.6, 2.2, 1.2], r: 7, c: col(1, 0.86, 0.68, 0.75) }); warm([2.35, 2.5, -3.2], 3, 0.6); }
    return out.slice(0, 6);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], st = stateAt(s.k, f), mix = s.light2 ? s.mix!(f) : 0;
    const L = (this.L = s.light2 ? blendLight(s.light, s.light2, mix) : LIGHTS[s.light]), K = (this.K = s.light2 ? blendLook(s.light, s.light2, mix) : LOOK[s.light]);
    const night = s.light === "night" ? 1 : 0; this.show(s.set);
    const sca = this.sets.get("palace")?.getObjectByName("scaffold"); if (sca) sca.visible = !["mech", "bent", "jam"].includes(s.k);
    // ---- camera ----
    const c = camAt(s.k, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const sunDir = this.shotSun(id, s, L).clone();
    if (s.light2) { // time-lapse: the sun sinks, then the moon takes over
      if (mix < 0.5) sunDir.y = Math.max(0.03, sunDir.y * (1 - 1.9 * mix)); else sunDir.set(-0.5, 0.72, 0.5);
      sunDir.normalize();
    }
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.0 + 6, 9, 40);
    if (["mech", "bent", "jam"].includes(s.k)) Rr = 7;
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 9);
    // ---- sky ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.stars.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    (this.stars.material as THREE.MeshBasicMaterial).opacity = Math.max(0, night * 1.6 - 0.6); this.stars.visible = night > 0.4;
    // the moon hangs up-right of wherever the shot looks (kept inside the tall frame)
    const fw = V(0, 0, 0); cam.getWorldDirection(fw); fw.y = 0; fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)), md = fw.multiplyScalar(1).addScaledVector(rt, 0.17).addScaledVector(V(0, 1, 0), 0.33 + 0.1 * Math.sin(id * 2.3)).normalize();
    this.moon.position.copy(cam.position).addScaledVector(md, 940); this.moon.scale.setScalar(64); this.moon.visible = night > 0.5; (this.moon.material as THREE.SpriteMaterial).opacity = Math.max(0, night * 2 - 1);
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.1)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3 * (1 - 2 * mix));
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z); mat.map = this.cloudMaps[s.light][i % 4]; mat.opacity = s.light2 ? Math.min(1, Math.abs(mix - 0.5) * 4) : 1;
    }
    // ---- machines ----
    if (st.hoist) this.hoist.pose(st.hoist);
    if (st.old) this.old.pose(st.old.y, st.old.fray, st.old.cut, st.old.tilt);
    if (st.stall) this.stall.pose({ y: 0.16, bend: 1, cut: null });
    if (st.car !== null) this.car.pose(st.car);
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), info = { pos: cam.position, right, sun: sunDir };
    const sg = stage(s.k, f, st, info);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0; const used: Actor[] = [];
    for (const p of sg.places) {
      const k2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * k2, p.z), 1.6))) continue;
      const a = this.actor(ai++), [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(-(p.pitch ?? 0), p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -k2 : k2, k2, k2); a.mesh.castShadow = L.actorShadow; used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0; const fused: Fx[] = [];
    for (const p of sg.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const q = this.fx(fi++); q.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); q.use(!!p.soft); q.soft.opacity = p.op ?? 1;
      q.mesh.visible = true; q.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) q.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { q.mesh.quaternion.copy(cam.quaternion); q.mesh.rotateZ(p.rot ?? 0); }
      q.mesh.scale.set(p.mirror ? -p.w : p.w, p.h, 1); fused.push(q);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush(); for (const a of used) a.bind(); for (const q of fused) q.bind();
    // ---- shared uniforms ----
    this.locals = this.lightUp(s.k, st, focus); this.cam = cam; this.apply(); scene.onBeforeRender = this.apply;
    return focus;
  }
}
