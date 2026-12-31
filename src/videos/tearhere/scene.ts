// Shot list and acting for "Tear Here". Times in seconds; everything is a pure function of the frame.
import * as THREE from "three";
import lines from "./lines.json";
import { at, box, cl, geo, mat, mix, Person, pop, Pose, rnd, ss, V } from "./people";
import { cap, crowd, mother, neil, rosa, walt } from "./cast";
import { clamshell, Diner, HotDog, Office, Packet } from "./diner";

export const FPS = 30;
export const CUTS = [0, 2.3, 4.6, 7.4, 10.3, 13.1, 14.5, 15.9, 19.4, 21.3, 23.7, 27.0, 30.0, 35.2, 39.0];
export const TOTAL = Math.round(CUTS[CUTS.length - 1] * FPS);
export const shotAt = (t: number) => { let i = 0; while (i < CUTS.length - 2 && t >= CUTS[i + 1] - 1e-4) i++; return i; };
const talk = (id: string, t: number) => { const l = lines.find((x) => x.id === id)!; const i = (t - l.t) * 30; if (i < 0 || i >= l.env.length) return 0; const a = l.env[Math.floor(i)], b = l.env[Math.min(l.env.length - 1, Math.floor(i) + 1)]; return mix(a, b, i % 1); };
/** crowd x: nurse, clown, kid, officer, office worker */
const CX = [0.76, 0.72, -0.78, -0.7, 0.04];
/** mouth shape from the voice level */
const say = (id: string, t: number, size = 0.17): Pose => { const o = talk(id, t); return o > 0.05 ? { mo: 0.03 + o * size, mw: 0.2 + 0.05 * Math.sin(t * 23) } : {}; };

export class Scene {
	root = new THREE.Group(); d = new Diner(); of = new Office(); rosa = rosa(); neil = neil(); walt = walt(); mom = mother(); crowd = crowd(); cap = cap(); pack = new Packet(); clam = clamshell(); dog = new HotDog(); shake = new THREE.Group();
	key = new THREE.DirectionalLight("#ffe2b8", 2.6); rim = new THREE.DirectionalLight("#ff5fa8", 1.5); fill = new THREE.DirectionalLight("#59c8ff", 0.7); hemi = new THREE.HemisphereLight("#ffd9b8", "#4a3a78", 1.25);
	rays: THREE.Mesh[] = []; rayG = new THREE.Group(); tearDrop: THREE.Mesh; sweat: THREE.Mesh[] = []; spark: THREE.Mesh; macroBg: THREE.Mesh; flash = 0; blobs = new THREE.Group(); splash = new THREE.Group(); straw!: THREE.Object3D;
	constructor() {
		const R = this.root; this.of.g.position.set(60, 0, 0);
		// strawberry milkshake
		this.shake.add(at(geo(new THREE.CylinderGeometry(0.075, 0.05, 0.24, 9), mat("#ff9fb8")), 0, 0.12, 0), at(geo(new THREE.CylinderGeometry(0.082, 0.078, 0.03, 9), mat("#eaf6ff")), 0, 0.245, 0), at(box(0.13, 0.08, 0.13, mat("#fffaf0"), { tx: 0.4, tz: 0.4 }), 0, 0.29, 0), at(box(0.035, 0.035, 0.035, mat("#d8313f")), -0.01, 0.345, 0), at(box(0.018, 0.28, 0.018, mat("#e84a55")), 0.035, 0.34, 0, 0, 0, -0.2), at(geo(new THREE.CylinderGeometry(0.07, 0.075, 0.02, 9), mat("#eaf6ff")), 0, 0.01, 0));
		this.tearDrop = geo(new THREE.OctahedronGeometry(0.026, 0), mat("#8fdcff", { e: 0.5 })); for (let i = 0; i < 3; i++) this.sweat.push(geo(new THREE.OctahedronGeometry(0.02, 0), mat("#8fdcff", { e: 0.5 })));
		this.spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), new THREE.MeshBasicMaterial({ color: "#fffbe0" })); this.spark.scale.set(0.35, 1.6, 0.35);
		for (let i = 0; i < 14; i++) { const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-0.09, 2.2), new THREE.Vector2(0.09, 2.2)]); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: i % 2 ? "#ffd968" : "#ffab4d", transparent: true, opacity: 0.4, depthWrite: false })); m.rotation.z = (i / 14) * Math.PI * 2; this.rays.push(m); this.rayG.add(m); }
		this.macroBg = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: "#3a1230" }));
		R.add(this.d.root, this.of.g, this.rosa.root, this.neil.root, this.walt.root, this.mom.root, this.pack.g, this.clam, this.dog.g, this.shake, this.tearDrop, ...this.sweat, this.spark, this.rayG, this.macroBg, ...this.crowd.map((c) => c.root));
		this.walt.head.add(this.cap);
		this.key.castShadow = true; this.key.shadow.mapSize.set(2048, 2048); const c = this.key.shadow.camera; c.left = c.bottom = -3; c.right = c.top = 3; c.near = 0.5; c.far = 14; this.key.shadow.bias = -0.0006; this.key.shadow.normalBias = 0.012; this.key.shadow.radius = 5;
		R.add(this.key, this.key.target, this.rim, this.rim.target, this.fill, this.fill.target, this.hemi);
	}
	light(tx: THREE.Vector3, k: [number, number, number], r: [number, number, number], fl: [number, number, number], o: { k?: string; ki?: number; r?: string; ri?: number; f?: string; fi?: number; h?: number; ext?: number } = {}) {
		const set = (l: THREE.DirectionalLight, d: number[], c: string, i: number) => { l.target.position.copy(tx); l.position.set(tx.x + d[0], tx.y + d[1], tx.z + d[2]); l.color.set(c); l.intensity = i; l.target.updateMatrixWorld(); };
		set(this.key, k, o.k ?? "#ffe2b8", o.ki ?? 2.5); set(this.rim, r, o.r ?? "#ff5fa8", o.ri ?? 1.6); set(this.fill, fl, o.f ?? "#59c8ff", o.fi ?? 0.8); this.hemi.intensity = o.h ?? 1.3;
		const e = o.ext ?? 2.4, c = this.key.shadow.camera; if (c.right !== e) { c.left = c.bottom = -e; c.right = c.top = e; c.updateProjectionMatrix(); }
	}
	/** crowd behind the divider, facing the counter (-z) */
	crowdPose(t: number, f: (i: number) => Pose, waltP: Pose | null, zoff = 0) {
		const X = CX, Z = [2.74, 3.42, 2.72, 3.42, 3.46], Y = [0, 0.46, 0.04, 0.44, 0.52];
		this.crowd.forEach((c, i) => c.pose(t, { pos: V(X[i], Y[i], Z[i] + zoff), ry: Math.PI + X[i] * 0.16, seed: i + 2, mw: 0.16, ...f(i) }));
		if (waltP) this.walt.pose(t, { pos: V(-0.02, 0, 2.7 + zoff), ry: Math.PI, seed: 11, ...waltP });
	}
	/** returns nothing; sets the camera and poses everything */
	update(frame: number, cam: THREE.PerspectiveCamera) {
		const t = frame / FPS, s = shotAt(t), a = CUTS[s], u = t - a, L = CUTS[s + 1] - a, k = u / L;
		const { rosa: R, neil: N, walt: W, mom: M, pack: P, d: D } = this;
		for (const p of [R, N, W, M, ...this.crowd]) p.root.visible = false;
		for (const o of [P.g, this.clam, this.dog.g, this.shake, this.tearDrop, this.spark, this.rayG, this.macroBg, ...this.sweat]) o.visible = false;
		this.cap.position.set(0, W.s.hh + 0.05, 0); this.cap.rotation.set(-0.05, 0, 0); this.cap.visible = true; if (this.cap.parent !== W.head) W.head.add(this.cap);
		D.root.visible = s !== 13; this.of.g.visible = s === 13; D.update(t); this.flash = 0; P.set(0); P.g.rotation.set(0, 0, 0); P.g.scale.setScalar(1); D.front.visible = s !== 3; // big off-camera walls crossing the lens plane glitch the software rasterizer
		
		const look = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov: number, roll = 0) => { const D = [1.22, 1.75, 1.55, 1.62, 1.6, 1.65, 1.5, 1.12, 1.68, 1.55, 1.75, 1.5, 1.55, 1.55][s];
			cam.position.set(lx + (px - lx) * D, ly + (py - ly) * D, lz + (pz - lz) * D); cam.up.set(0, 1, 0); cam.fov = fov; cam.near = 0.22; cam.far = 60; cam.lookAt(lx, ly, lz); cam.rotateZ(roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
		const shake = (t0: number, amp: number) => { const q = (t - t0) * 30; return q >= 0 && q < 8 ? (Math.floor(q) % 2 ? -1 : 1) * amp * (1 - q / 8) : 0; };
		const rosaPos = V(0, 0.08, -0.85);

		if (s === 0) { // teeth on the packet
			const pull = Math.max(0, Math.sin(t * 9)) * (t < 0.95 ? 0.35 : 1) * (t < 2.1 ? 1 : 0.3), sh = Math.sin(t * 57) * 0.006 * pull;
			const give = t < 1.05 ? 1 : 1 - ss(1.0, 1.15, t);
			const pp = V(-0.02 + sh, 1.4 - pull * 0.02 - (1 - give) * 0.045, -0.36 + pull * 0.03);
			R.pose(t, { pos: rosaPos, ry: 0, lean: 0.14, hroll: 0.09 + sh * 3, pitch: -0.05 - pull * 0.07, ba: 0.42, bl: -0.35, br: -0.2, lid: t < 1.0 ? 0.36 : 0.05, wide: t < 1.0 ? 1 : 1.12, ly: -0.55, lx: 0, lidLow: 0.14, mo: 0.09, mw: 0.27, mc: -0.12, ...say("c1", t, 0.18), hr: V(-0.24 + sh, 1.17, -0.44), hl: V(0.24 + sh, 1.17, -0.44), gr: 0.75, gl: 0.75, tr: 2.2, tl: -2.2, blink: false });
			P.g.visible = true; P.g.position.copy(pp); P.set(0, pull * 0.9); P.g.rotation.set(-0.18, 0, -0.12 + sh * 4);
			look(0.03 + sh, 1.52, 0.72 - k * 0.09, 0, 1.6, -0.6, 47, -0.06 + shake(1.12, 0.02));
			this.light(V(0, 1.5, -0.6), [-1.6, 2.4, 2.6], [2.4, 1.2, -1.6], [2.5, 0.2, 2], { ki: 2.7 });
		} else if (s === 1) { // the designer in his booth
			const sip = 1 - ss(0.25, 0.5, u), n = V(-0.05, 0, 4.15);
			const hand = V(mix(-0.09, -0.2, 1 - sip), mix(1.4, 1.2, 1 - sip), 3.67);
			const y = say("g1", t, 0.13);
			N.pose(t, { pos: n, ry: Math.PI - 0.12, seed: 3, lid: 0.3, lx: u < 0.55 ? 0.7 : 0.1, bl: ss(0.5, 0.7, u) * 0.9, br: ss(0.5, 0.7, u) * 0.9, yaw: mix(0.18, 0, ss(0.45, 0.75, u)), mw: sip > 0.5 ? 0.07 : 0.17, mo: sip > 0.5 ? 0.025 : 0, mc: 0.12, ...y, hroll: ss(1.7, 2.0, u) * 0.1, hl: hand, gl: 0.55, tl: -1.5, hr: V(0.5, 1.02, 3.75), gr: 0.2 });
			this.shake.visible = true; this.shake.position.copy(hand).add(V(0.055, -0.03, -0.05)); this.shake.rotation.set(0, 0, 0);
			look(0.32 - k * 0.05, 1.5, 2.42 + k * 0.14, 0.0, 1.62, 4.15, 38, 0.02); D.divider.visible = false;
			this.light(V(0, 1.4, 4.1), [1.8, 2.6, -2.6], [-2.2, 1.2, 1.8], [-2.4, 0.4, -2], { ki: 2.4, r: "#4fe3ea" });
		} else if (s === 2) { // the slow look
			const turn = ss(0.35, 1.05, u), nar = ss(1.15, 1.4, u);
			R.pose(t, { pos: rosaPos, ry: 0.12, yaw: mix(-0.95, 0.02, turn), pitch: mix(0.28, 0.04, turn), lean: mix(0.05, 0.13, nar), lx: mix(-0.2, 0.05, turn), ly: mix(-0.6, 0.05, turn), ba: 0.12 + nar * 0.38, bl: -nar * 0.5, br: -nar * 0.5, lid: 0.12 + nar * 0.3, lidLow: nar * 0.22, mw: 0.19, mc: -0.22, ...say("c2", t, 0.14), hr: V(-0.3, 1.06, -0.36), hl: V(0.33, 1.06, -0.36), gr: 0.4, gl: 0.4, blink: u > 0.7 && u < 1.0 });
			P.g.visible = true; P.g.position.set(-0.26, 1.03, -0.2); P.g.rotation.set(-1.5, 0, 0.5); P.g.scale.setScalar(0.85);
			look(0.16, 1.42 + k * 0.05, 1.05 - ss(1.1, 1.7, u) * 0.22 - k * 0.08, 0.02, 1.66, -0.85, 40, -0.03 - nar * 0.03);
			this.light(V(0, 1.5, -0.7), [-1.8, 2.4, 2.4], [2.2, 1.6, -1.8], [2.4, 0.2, 2], { ki: 2.5 });
		} else if (s === 3) { // "Then open one." the packet slides down the counter
			const sl = ss(0.35, 0.95, u), hitT = 0.95;
			const px = mix(-0.02, 0.02, sl), pz = mix(-0.42, 0.24, sl);
			R.pose(t, { pos: V(-0.12, 0.08, -0.74), ry: 0.42, yaw: 0.02, lean: 0.16, ba: 0.4, bl: -0.3, br: -0.1, lid: 0.25, lx: 0.45, mc: -0.14, ...say("c3", t), hr: V(-0.42, 1.06, -0.5), hl: V(px + 0.05, 1.06, mix(-0.5, -0.12, sl)), gl: 0.1, gr: 0.5, blink: false });
			N.pose(t, { pos: V(0.0, 0, 0.8), ry: Math.PI - 0.62, seed: 3, yaw: mix(0.1, 0.05, k), pitch: ss(hitT, hitT + 0.25, u) * 0.24 * (1 - ss(1.7, 2, u)), lid: 0.18, ly: ss(hitT, hitT + 0.2, u) * -0.6 * (1 - ss(1.7, 2, u)), bl: 0.3 + pop(hitT, 0.3, u) * 0.6, br: 0.3 + pop(hitT, 0.3, u) * 0.6, mw: 0.13, mc: 0.05, lx: -0.35, hl: V(-0.3, 1.13, 0.55), gl: 0.55, tl: -1.5, hr: V(0.55, 1.06, 0.55), gr: 0.3 });
			this.shake.visible = true; this.shake.position.set(-0.25, 1.06, 0.5);
			P.g.visible = true; P.g.position.set(px, 1.035, pz); P.g.rotation.set(-Math.PI / 2, 0, mix(-0.5, -1.35, sl)); P.g.scale.setScalar(0.85);
			look(2.537 - k * 0.117, 1.623, 0.171, -0.1, 1.45 + shake(8.35, 0.008), 0.05, 50, 0.015); D.divider.visible = false;
			this.light(V(0, 1.4, 0), [2.6, 2.6, 0.3], [-2.4, 1.4, 1.2], [1.6, 0.2, 2.4], { ki: 2.3 });
		} else if (s === 4) { // "There's a little notch."
			const up = ss(0.1, 0.55, u), tilt = ss(1.0, 1.25, u);
			const c = V(-0.02, mix(1.1, 1.39, up), 0.28);
			N.pose(t, { pos: V(0, 0, 0.92), ry: Math.PI, seed: 3, pitch: 0.12 - tilt * 0.06, lid: 0.26, ly: mix(-0.6, 0.05, tilt), lx: 0, bl: tilt * 0.7, br: tilt * 0.3, hroll: tilt * -0.09, mw: 0.18, mc: 0.16, ...say("g2", t, 0.13), hl: V(c.x - 0.22, c.y - 0.16, 0.36), hr: V(c.x + 0.22, c.y - 0.16, 0.36), gl: 0.7, gr: 0.7, tl: 2.4, tr: -2.4 });
			P.g.visible = true; P.g.position.copy(c); P.g.rotation.set(0.1, Math.PI, 0.04);
			this.crowdPose(t, (i) => ({ lx: (i < 2 ? 0.4 : -0.3), bl: 0.3, br: 0.3, mo: 0 }), { bl: 0.3, br: 0.2, lid: 0.25 });
			look(-0.1 + k * 0.06, 1.56, -0.92 + k * 0.1, 0, 1.62, 0.9, 42, 0.02);
			this.light(V(0, 1.4, 0.9), [1.6, 2.6, -2.4], [-2.2, 1.4, 1.8], [-2.4, 0.3, -2], { ki: 2.4, r: "#ff5fa8", ext: 3 });
		} else if (s === 5) { // "It's gonna squirt!"
			const q = Math.sin(t * 34) * 0.008;
			this.crowdPose(t, (i) => ({ wide: 1.05, bl: 0.6, br: 0.6, lx: i < 2 ? 0.3 : -0.3, mo: 0.02 }), { lean: 0.1, wide: 1.12, bl: 0.9, br: 0.9, ba: -0.2, lid: 0.02, pitch: q, yaw: 0.12, mc: -0.1, mw: 0.24, ...say("t1", t, 0.2), hl: V(-0.75, 1.32, 2.15), hr: V(0.42, 1.55 + q, 2.05), gr: 0.05, gl: 0.6 });
			look(0.06, 1.64, 1.12 - k * 0.1, -0.02, 1.62, 2.8, 47, 0.05 - k * 0.02);
			this.light(V(-0.2, 1.4, 2.7), [1.8, 2.4, -2.6], [-2.2, 1.6, 1.8], [-2.4, 0.3, -2], { ki: 2.4, ext: 3 });
		} else if (s === 6) { // everybody down, except the kid who is late
			const dn = (i: number) => { const d = [0.42, 0.34, 1.02, 0.38, 0.5][i], v = cl((u - d) / 0.2); return v * v * 2.2; };
			const wd = cl((u - 0.3) / 0.22);
			this.crowdPose(t, (i) => { const c = dn(i), late = i === 2; return { crouch: c, wide: 1.12, lid: 0, bl: 0.9, br: 0.9, mo: late && u < 0.62 ? 0 : 0.1, mw: 0.17, yaw: late ? (u < 0.55 ? 0 : Math.sin((u - 0.55) * 14) * 0.6) : 0, hl: V(this.crowd[i].root.position.x - 0.32, 1.75 - c, 2.5), hr: V(this.crowd[i].root.position.x + 0.32, 1.75 - c, 2.5), gl: 0, gr: 0, ...(late ? { hl: null, hr: null } : {}) }; }, { crouch: wd * wd * 1.75, wide: 1.12, lid: 0, bl: 1, br: 1, mo: 0.14, mw: 0.26, hl: V(-0.44, 1.98 - wd * 1.7, 2.6), hr: V(0.4, 1.98 - wd * 1.7, 2.6), gl: 0.3, gr: 0.3 });
			look(0, 1.72, 0.15, 0, 1.45, 2.8, 54 - k * 2, -0.02 + shake(15.1, 0.012));
			this.light(V(0, 1.2, 2.8), [1.6, 2.6, -2.4], [-2.2, 1.6, 1.8], [-2.4, 0.3, -2], { ki: 2.4, ext: 3.4 });
		} else if (s === 7) { // macro: the perfect tear (slow motion)
			const tr = cl(ss(0.95, 2.75, u) * 0.96 + 0.0), o = V(0, 1.45, 30);
			P.g.visible = true; P.g.position.copy(o); P.g.scale.setScalar(1); P.set(tr); P.g.rotation.set(-0.06, 0.16 - k * 0.26, 0.05);
			N.pose(t, { pos: V(0, 0, 29.5), ry: 0, hr: V(-0.29 + tr * 0.17, 1.43 + tr * 0.17, 30.02 + tr * 0.1), hl: V(0.29, 1.27, 29.98), gr: 0.85, gl: 0.85, tr: 2.2, tl: -2.2 }); N.head.visible = false;
			this.macroBg.visible = true; this.macroBg.position.set(0, 1.5, 29.2); D.root.visible = false;
			(this.macroBg.material as THREE.MeshBasicMaterial).color.set("#2b1140").lerp(new THREE.Color("#b5432f"), ss(0.95, 2.6, u) * 0.75);
			this.rayG.visible = true; at(this.rayG, 0, 1.56, 29.35, 0, 0, t * 0.22); this.rayG.scale.setScalar(0.02 + ss(0.95, 1.9, u) * 1);
			this.spark.visible = u > 0.45 && u < 1.0; const sp = Math.sin(cl((u - 0.45) / 0.55) * Math.PI); this.spark.position.copy(P.g.localToWorld(V(-0.15, (P.cut - 0.5) * P.H, 0.05))); this.spark.scale.set(0.5 * sp, 1.9 * sp, 0.5 * sp); this.spark.rotation.z = u * 2;
			look(-0.06 + k * 0.08, 1.5 + k * 0.05, 30.86 - ss(0, 2.8, u) * 0.1, -0.0, 1.5, 30, 42, 0.1 - k * 0.14);
			this.light(V(0, 1.5, 30), [-1.4, 2, 2.6], [2, 1.6, -1.2], [2.4, 0.3, 2], { ki: 2.7, r: "#ffd070", ri: 2.4 });
		} else if (s === 8) { // flawless
			const g = ss(0.1, 1.45, u); at(this.dog.g, 0, 1.02, 0.05, 0, 0.95, 0); this.dog.g.updateMatrixWorld(true); this.dog.g.visible = true;
			const tip = this.dog.set(g), lift = ss(1.45, 1.75, u) * 0.4;
			P.g.visible = true; P.set(1); P.strip.visible = false; P.g.scale.set(0.8, 0.8 * (1 - g * 0.1), 0.8); P.g.rotation.set(0.35, 0, Math.PI - 0.32); P.g.position.copy(tip).add(V(-0.02, 0.17 + lift, 0.0));
			N.pose(t, { pos: V(0.62, 0, 1.0), ry: Math.PI + 0.35, hr: P.g.position.clone().add(V(0.13, 0.09, 0.1)), gr: 0.9, tr: 1.2, hl: null }); N.head.visible = false;
			look(-0.3 + k * 0.1, 2.12, -0.8 + k * 0.05, 0.02, 1.2, 0.06, 42, 0.06);
			this.light(V(0, 1.1, 0), [-1.4, 2.6, -1.2], [2.2, 1.2, 1.4], [-2, 0.5, -2], { ki: 2.6, ext: 1.4 }); D.divider.visible = false;
		} else if (s === 9) { // heads rise
			const rs = (i: number) => (1 - pop(0.12 + [0.3, 0, 0.55, 0.42, 0.18][i], 0.45, u)) * 1.9 + (i === 0 || i === 2 ? 0.05 : 0);
			const jaw = ss(1.1, 1.35, u);
			this.crowdPose(t, (i) => ({ crouch: rs(i), wide: 1.0 + jaw * 0.16, lid: 0, bl: 0.4 + jaw * 0.7, br: 0.4 + jaw * 0.7, mo: jaw * 0.17, mw: 0.16, teeth: 0, lx: i < 2 ? 0.35 : -0.35, ly: -0.3, blink: i === 1, ...(i === 0 || i === 2 ? { hl: V(CX[i] - 0.2, 1.2 - Math.max(0, rs(i) - 0.1), 2.16), hr: V(CX[i] + 0.2, 1.2 - Math.max(0, rs(i) - 0.1), 2.16), gl: 0.8, gr: 0.8 } : {}) }), { crouch: (1 - pop(0.5, 0.45, u)) * 1.4 + 0.06, wide: 1 + jaw * 0.16, lid: 0, bl: 0.4 + jaw, br: 0.4 + jaw, mo: jaw * 0.2, mw: 0.22, teeth: 1, ly: -0.3 });
			look(0.05, 1.5 + k * 0.04, 0.3 + k * 0.16, 0, 1.55, 2.8, 52, 0.02);
			this.light(V(0, 1.2, 2.8), [1.6, 2.6, -2.4], [-2.2, 1.6, 1.8], [-2.4, 0.3, -2], { ki: 2.6, ext: 3.4, k: "#ffd79a" });
		} else if (s === 10) { // thirty years
			const off = ss(0.0, 0.5, u), sm = ss(2.75, 3.05, u);
			const cp = V(0.0, mix(1.98, 1.2, off), mix(2.45, 2.18, off));
			this.crowdPose(t, (i) => ({ lx: i < 2 ? -0.4 : 0.4, bl: 0.5, br: 0.5, mc: -0.1 }), { lean: 0.04, pitch: 0.05, ba: -0.42, bl: 0.5, br: 0.5, lid: 0.2, lidLow: 0.12 + sm * 0.2, ly: 0.1, wide: 1.06, mc: -0.2 + sm * 0.5, mw: 0.2 + sm * 0.1, mo: sm * 0.09, ...say("t2", t, 0.15), hroll: 0.07, hr: V(0.36, cp.y - 0.03, cp.z), hl: V(-0.36, cp.y - 0.03, cp.z), gr: 0.7, gl: 0.7 });
			this.root.attach(this.cap); this.cap.scale.setScalar(0.95); this.cap.position.copy(cp); this.cap.rotation.set(-0.35 + off * 0.2, Math.PI, 0);
			const dr = cl((u - 0.9) / 1.6), h = W.hp(0.16, 0.27 - dr * 0.25, W.s.hd / 2 + 0.035); this.tearDrop.visible = u > 0.75 && dr < 1; this.tearDrop.position.copy(h); this.tearDrop.scale.set(1.2, 1.9, 1).multiplyScalar(ss(0.75, 1, u));
			look(0.06, 1.56, 1.3 - k * 0.2, -0.01, 1.58, 2.8, 43, -0.03);
			this.light(V(-0.2, 1.4, 2.7), [1.8, 2.4, -2.6], [-2.2, 1.6, 1.8], [-2.4, 0.3, -2], { ki: 2.3, ext: 3 });
		} else if (s === 11) { // "Now open these."
			const th = ss(1.02, 1.28, u), hid = u < 0.95;
			const cp = V(mix(0.2, 0.2, th), mix(0.8, 1.2, th), mix(-0.5, 0.1, th));
			R.pose(t, { pos: rosaPos, ry: 0, lean: 0.06 + th * 0.14, hroll: -0.06, ba: 0.3, bl: 0.5, br: -0.35, lid: 0.3, lidLow: 0.08, mc: 0.16, mw: 0.24, lx: 0, ...say("c5", t), hr: V(-0.42, 1.08, -0.42), hl: hid ? V(0.45, 1.08, -0.42) : cp.clone().add(V(0.2, -0.2, -0.05)), gl: 0.8, tl: -2.2, gr: 0.4 });
			this.clam.visible = u > 0.98; this.clam.position.copy(cp).add(V(0, 0, 0.02)); this.clam.rotation.set(-0.12, -0.12, 0.08 + (1 - th) * 0.7); this.clam.scale.setScalar(1);
			look(-0.08, 1.52, 1.12 - k * 0.1, 0.0, 1.56, -0.7, 44, 0.04 + shake(28.3, 0.014));
			this.light(V(0, 1.5, -0.6), [-1.6, 2.4, 2.6], [2.4, 1.2, -1.6], [2.5, 0.2, 2], { ki: 2.6 });
		} else if (s === 12) { // dread
			const dread = ss(2.0, 2.6, u), look2 = ss(2.35, 2.55, u);
			const c = V(0.0, 1.22, 0.3);
			N.head.visible = true;
			N.pose(t, { pos: V(0, 0, 0.92), ry: Math.PI, seed: 3, pitch: mix(0.17, -0.02, look2), ly: mix(-0.75, 0.05, look2), lid: 0.1 * (1 - dread), wide: 1 + dread * 0.14, ba: -0.1 - dread * 0.34, bl: 0.4 + dread * 0.6, br: 0.4 + dread * 0.6, mw: 0.16, mc: -0.1 - dread * 0.15, ...say("g3", t, 0.12), ...say("g4", t, 0.12), hroll: Math.sin(t * 40) * 0.005 * dread, hl: V(c.x - 0.25, c.y - 0.14, 0.42), hr: V(c.x + 0.25, c.y - 0.14, 0.42), gl: 0.75, gr: 0.75, tl: 2.4, tr: -2.4, blink: u < 2.3 });
			this.clam.visible = true; this.clam.position.copy(c); this.clam.rotation.set(0.12, Math.PI + Math.sin(u * 1.6) * 0.16, Math.sin(t * 38) * 0.008 * dread); this.clam.scale.setScalar(0.92);
			this.crowdPose(t, (i) => ({ lx: i < 2 ? 0.4 : -0.3, bl: 0.4 + dread * 0.5, br: 0.4 + dread * 0.5, mo: dread * 0.05, mc: -0.12, wide: 1 + dread * 0.1 }), { bl: 0.6, br: 0.6, ba: -0.2, mc: -0.1 });
			this.sweat.forEach((d, i) => { const q = ((u - 1.9 - i * 0.55) % 1.7) / 1.7; d.visible = u > 1.9 + i * 0.55 && q > 0 && q < 0.95; d.position.copy(N.hp([-0.2, 0.19, 0.02][i], 0.62 - q * 0.42, N.s.hd / 2 + 0.02)); d.scale.set(0.9, 1.5, 0.9); });
			look(0.05 - k * 0.05, 1.6, -0.94 + ss(1.8, 5.0, u) * 0.52, 0, 1.6 + ss(1.8, 5, u) * 0.1, 0.9, 43, 0.02 + dread * 0.03);
			const dim = 1 - dread * 0.45; this.light(V(0, 1.4, 0.9), [1.6, 2.6, -2.4], [-2.2, 1.4, 1.8], [-2.4, 0.3, -2], { ki: 2.4 * dim, r: mixC("#ff5fa8", "#9a5cff", dread), h: 1.3 * dim, ext: 3 });
		} else { // Mother
			const O = 60, sm = ss(2.75, 3.1, u), lk = ss(0.5, 0.9, u);
			const fl = [0.12, 0.3, 2.86, 3.02].reduce((m, x) => Math.max(m, u >= x ? Math.exp(-(u - x) * 11) : 0), 0); this.flash = fl * 0.22;
			const c = V(O - 0.02, 1.33, 0.42);
			M.pose(t, { pos: V(O, 0.0, -0.28), ry: 0, seed: 7, pitch: mix(0.24, 0.05, lk), ly: mix(-0.7, 0, lk), lid: 0.34, lidLow: sm * 0.28, ba: 0.24, bl: -0.1, br: 0.55 * lk, mw: 0.15 + sm * 0.09, mc: 0.12 + sm * 0.45, ...say("m1", t, 0.13), hroll: 0.05 + sm * 0.05, hr: V(O - 0.23, 1.16, 0.36), hl: V(O + 0.16 + Math.sin(t * 2.4) * 0.03, 1.32 + Math.cos(t * 2.4) * 0.07, 0.55), gr: 0.7, gl: 0.55, tr: 2.2, tl: 1.6 });
			this.clam.visible = true; this.clam.scale.setScalar(0.72); this.clam.position.copy(c).add(V(0, -0.02, 0)); this.clam.rotation.set(-0.15, 0.12, 0.05);
			look(O - 0.1, 1.5 + k * 0.08, 2.0 - k * 0.42, O, 1.62, -0.2, 45, -0.04 + k * 0.03);
			this.light(V(O, 1.4, 0), [-1.6, 2.2, 2.4], [1.8, 1.8, -2.0], [2.4, -0.2, 2], { ki: 1.9 + fl * 3, k: "#ffd6b0", r: "#a06bff", ri: 2.6 + fl * 6, f: "#ff5fa8", fi: 1.0, h: 0.95 + fl * 1.5, ext: 2.6 });
			this.of.sky.color.setScalar(1 + fl * 3);
		}
		if (s !== 7 && s !== 8) N.head.visible = true;
		D.divider.visible = [2, 4, 5, 6, 9, 10, 12].includes(s) || s === 11; P.strip.visible = s !== 8;
	}
}
const mixC = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
void rnd; void Person;
