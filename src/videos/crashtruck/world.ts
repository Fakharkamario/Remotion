// The whole film as one three.js scene: sky (sunset -> night time-lapse, stars, moon), the motorway set (rigs.ts), the
// shadow truck, the sleeper's car, traffic, local lights, and the cast (cast.ts).
// update(shot, frame, camera) poses everything; apply() re-sets the shared shader uniforms right before each render.
import * as THREE from "three";
import { V, Kit } from "./build";
import { ctex, cloudHD, rng } from "./paint";
import { LIGHTS, LOOK, Light, LightPreset, blendLight, blendLook } from "./lights";
import { TONE, CHAR, PL, LocalLight, setLocal, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Truck, Car, buildHighway, buildWorkzone, SetGlow, LAMPS } from "./rigs";
import { SHOTS, camAt, ShotDef, stateAt, State } from "./story";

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
const PAINTS = ["#2f9fb5", "#f1f3f8", "#8a5ad0", "#3f9a5a", "#e0892c"];

export class World {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private fog = new THREE.Fog("#2f4a9a", 45, 480);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite; private moon: THREE.Sprite; private stars: THREE.Mesh;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<Light, THREE.Texture[]>; private clouds: THREE.Mesh[] = [];
  private set: SetGlow; private work: THREE.Group; private truck: Truck; private car: Car; private traffic: Car[];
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
    this.cloudMaps = { day: [], golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)), night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)) };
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
    this.set = buildHighway(R); this.work = buildWorkzone(R); this.truck = new Truck(R);
    this.car = new Car(R, "#e0392f", 0); this.traffic = PAINTS.map((c, i) => new Car(R, c, i + 1, false));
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
    const n = 0.25 + 0.75 * st.night, out: LocalLight[] = [], tr = st.truck, c = st.car;
    const col = (r: number, g: number, b: number, m: number): [number, number, number] => [r * m * n, g * m * n, b * m * n];
    if (tr.on) { out.push({ p: [tr.x + 1.2, 3.9, -0.2], r: 15, c: col(1.0, 0.5, 0.12, 0.25 + 1.35 * tr.arrow) }); }
    if (c && c.lights > 0) out.push({ p: [c.x + 2.1, 0.9, c.z], r: 42, c: col(1.0, 0.86, 0.58, 3.0 * c.lights), d: [1, -0.03, 0], cos: 0.86 });
    const cab = ["urge", "sit", "honk", "stay", "grip", "press", "jolt", "ghost"].includes(k);
    if (cab) { out.push({ p: [tr.x + 8.3, 2.75, 0.5], r: 4.2, c: col(0.95, 0.85, 1.0, 1.05) }); if (c) out.push({ p: [tr.x + 4.6, 2.3, -0.9], r: 3.6, c: col(1.0, 0.82, 0.5, Math.max(0, Math.min(2.6, 3.2 + 0.9 * (st.tc ?? -9))) ) }); }
    if (k === "asleep" || k === "wake" || k === "rush" || k === "rush2") out.push({ p: [c!.x + 1.9, 1.9, -1.1], r: 4, c: col(0.8, 0.86, 1.1, 0.85) });
    if (["crew", "jack", "deaf", "near", "point", "end", "whatif"].includes(k)) out.push({ p: [46.2, 4.6, 0.6], r: 21, c: col(1.0, 0.88, 0.62, 2.1) });
    if (["shout", "quiet", "out", "point"].includes(k)) out.push({ p: [k === "point" ? 5.2 : -1.4, 2.6, 6.2], r: 7, c: col(0.9, 0.9, 1.05, 0.7) });
    LAMPS.map((x) => [Math.abs(x - look.x), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([, x]) => out.push({ p: [x, 8.6, -4.6], r: 19, c: col(1.0, 0.66, 0.3, 1.15) }));
    if (tr.on && tr.lights > 0) out.push({ p: [tr.x + 8.9, 1.2, 0], r: 26, c: col(1.0, 0.88, 0.62, 1.5 * tr.lights), d: [1, -0.05, 0], cos: 0.84 });
    return out.slice(0, 6);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = SHOTS[id - 1], st = stateAt(s.k, f), mix = s.light2 ? s.mix!(f) : 0;
    const L = (this.L = s.light2 ? blendLight(s.light, s.light2, mix) : LIGHTS[s.light]), K = (this.K = s.light2 ? blendLook(s.light, s.light2, mix) : LOOK[s.light]);
    const night = st.night;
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
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 60);
    if (night < 0.5) Rr = Math.max(Rr, 30);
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
    const showSun = night < 0.5;
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.1)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3 * (1 - 2 * mix));
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z); mat.map = this.cloudMaps[night > 0.5 ? "night" : "golden"][i % 4]; mat.opacity = s.light2 ? Math.min(1, Math.abs(mix - 0.5) * 4) : 1;
    }
    // ---- machines ----
    const lampK = night > 0.35 ? 1 : 0;
    this.set.lamp.color.set(lampK ? "#ffdca0" : "#b9b4ac").multiplyScalar(lampK ? 2.2 : 1); for (const h of this.set.halos) h.visible = lampK > 0;
    for (const w of this.set.windows) w.emissiveIntensity = 0.15 + 0.95 * night;
    this.work.visible = true;
    const tr = st.truck; this.truck.g.visible = tr.on;
    this.truck.pose({ x: tr.x, cush: st.crash?.cush ?? 4.4, arrow: tr.arrow, beacon: tr.beacon, lights: tr.lights, brake: tr.brake, pitch: st.crash?.tp ?? 0, dy: 0, night });
    this.truck.g.position.z = tr.z; this.truck.g.rotation.y = tr.yaw;
    this.car.g.visible = !!st.car;
    if (st.car) this.car.pose({ ...st.car, night, spin: st.tc !== null && st.tc > 0 ? -7 : st.car.x, cone: s.k === "asleep" || s.k === "wake" ? 0 : 1 });
    this.traffic.forEach((a, i) => { const p = st.traffic[i]; a.g.visible = !!p; if (p) a.pose({ ...p, lights: 1, night: Math.max(0.2, night) }); });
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
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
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
