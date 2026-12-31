// Chunky low-poly puppets for "Tear Here": chamfered blocks, octagon eyes, real noses and ears, IK arms.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** smootherstep of x between a and b */
export const ss = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); };
/** springy 0 -> 1 with overshoot, starting at t = a, lasting ~d */
export const pop = (a: number, d: number, x: number) => { const t = (x - a) / d; if (t <= 0) return 0; if (t >= 2.5) return 1; return 1 - Math.exp(-4.2 * t) * Math.cos(7.5 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const mats = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (c: string, o: Partial<{ e: number; r: number; m: number; op: number; side: THREE.Side }> = {}) => {
	const k = c + JSON.stringify(o);
	let m = mats.get(k);
	if (!m) {
		m = new THREE.MeshStandardMaterial({ color: c, flatShading: true, vertexColors: true, roughness: o.r ?? 0.85, metalness: o.m ?? 0, side: o.side ?? THREE.FrontSide });
		if (o.e) { m.emissive = new THREE.Color(c); m.emissiveIntensity = o.e; }
		if (o.op !== undefined) { m.transparent = true; m.opacity = o.op; m.depthWrite = false; }
		mats.set(k, m);
	}
	return m;
};

/** vertex-colour shading: darker towards the bottom (cheap contact shade) */
export const shadeGeo = (g: THREE.BufferGeometry, lo = 0.78, hi = 1.06) => {
	g.computeBoundingBox();
	const b = g.boundingBox!, p = g.attributes.position, c = new Float32Array(p.count * 3), h = Math.max(1e-6, b.max.y - b.min.y);
	for (let i = 0; i < p.count; i++) { const v = mix(lo, hi, (p.getY(i) - b.min.y) / h); c[i * 3] = v; c[i * 3 + 1] = v; c[i * 3 + 2] = v; }
	g.setAttribute("color", new THREE.BufferAttribute(c, 3));
	return g;
};

type BoxO = { r?: number; tx?: number; tz?: number; bx?: number; bz?: number; lo?: number; hi?: number };
/** chamfered block; tx/tz scale the top face, bx/bz the bottom face */
export const box = (w: number, h: number, d: number, m: THREE.Material, o: BoxO = {}) => {
	const g = new RoundedBoxGeometry(w, h, d, 1, o.r ?? Math.min(w, h, d) * 0.12);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const t = cl(p.getY(i) / h + 0.5);
		p.setX(i, p.getX(i) * mix(o.bx ?? 1, o.tx ?? 1, t));
		p.setZ(i, p.getZ(i) * mix(o.bz ?? 1, o.tz ?? 1, t));
	}
	g.computeVertexNormals();
	const me = new THREE.Mesh(shadeGeo(g, o.lo, o.hi), m);
	me.castShadow = me.receiveShadow = true;
	return me;
};
export const cyl = (r1: number, r2: number, h: number, n: number, m: THREE.Material, lo?: number, hi?: number) => {
	const me = new THREE.Mesh(shadeGeo(new THREE.CylinderGeometry(r1, r2, h, n), lo, hi), m);
	me.castShadow = me.receiveShadow = true;
	return me;
};
export const geo = (g: THREE.BufferGeometry, m: THREE.Material) => { const me = new THREE.Mesh(shadeGeo(g), m); me.castShadow = me.receiveShadow = true; return me; };
export const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const grp = (...k: THREE.Object3D[]) => { const g = new THREE.Group(); if (k.length) g.add(...k); return g; };

const N = 10;
class Mouth {
	g = new THREE.Group();
	parts: { m: THREE.Mesh; p: THREE.BufferAttribute }[] = [];
	constructor(public gap: boolean) {
		["#5a2027", "#2c0b12", "#fdf6e3", "#e0606a", "#2c0b12"].forEach((c, i) => {
			const g = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3), idx: number[] = [];
			for (let k = 0; k < N; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
			g.setAttribute("position", p); g.setIndex(idx);
			const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
			m.position.z = i * 0.0025; m.frustumCulled = false;
			this.g.add(m); this.parts.push({ m, p });
		});
	}
	set(w: number, open: number, curve: number, teeth: number) {
		const mid = (u: number) => curve * (u * u - 0.4) * w;
		const bulge = (u: number) => Math.pow(1 - Math.pow(Math.abs(u), 3), 0.7);
		const up = (u: number) => mid(u) + open * 0.42 * bulge(u);
		const lo = (u: number) => mid(u) - open * 0.58 * bulge(u);
		const T = 0.055, strip = (i: number, a: (u: number) => number, b: (u: number) => number, u0 = -1, u1 = 1, e = 0) => {
			const p = this.parts[i].p;
			for (let k = 0; k <= N; k++) { const u = mix(u0, u1, k / N), x = u * (w / 2 + e); p.setXYZ(k * 2, x, a(u) + e, 0); p.setXYZ(k * 2 + 1, x, b(u) - e, 0); }
			p.needsUpdate = true;
		};
		strip(0, up, lo, -1, 1, 0.012);
		strip(1, up, lo);
		strip(2, up, (u) => Math.max(lo(u), up(u) - T), -0.9, 0.9);
		strip(3, (u) => Math.min(up(u), lo(u) + open * 0.3), lo, -0.6, 0.6);
		strip(4, up, (u) => Math.max(lo(u), up(u) - T - 0.004), 0.05, 0.4);
		this.parts[2].m.visible = teeth > 0 && open > 0.02; this.parts[3].m.visible = open > 0.07; this.parts[4].m.visible = this.gap && open > 0.02;
	}
}

export type Spec = {
	skin: string; hw?: number; hh?: number; hd?: number; top?: number; jaw?: number; tw?: number; th?: number; td?: number; belly?: number; legs?: number;
	shirt: string; sleeve?: string; short?: boolean; pants: string; shoe?: string; iris: string; brow: string; browW?: number; browH?: number;
	nose?: [number, number, number]; eye?: number; gap?: boolean; lash?: boolean; scale?: number; lid?: string; noseC?: string; hand?: string; lip?: string;
	dress?: (h: THREE.Group, b: THREE.Group, s: Required<Pick<Spec, "hw" | "hh" | "hd" | "tw" | "th" | "td">>) => void;
};
export type Pose = Partial<{
	pos: THREE.Vector3; ry: number; lean: number; roll: number; yaw: number; pitch: number; hroll: number; lx: number; ly: number; lid: number; lidLow: number; wide: number;
	bl: number; br: number; ba: number; mw: number; mo: number; mc: number; teeth: number; hl: THREE.Vector3 | null; hr: THREE.Vector3 | null; gl: number; gr: number; tl: number; tr: number; crouch: number; seed: number; blink: boolean; elbow: number;
}>;

class Hand {
	g = new THREE.Group(); f: THREE.Group[] = []; th: THREE.Group;
	constructor(c: string) {
		const m = mat(c);
		this.g.add(at(box(0.13, 0.13, 0.07, m, { r: 0.02 }), 0, 0.06, 0));
		for (let i = 0; i < 4; i++) { const p = grp(at(box(0.028, 0.055, 0.045, m, { r: 0.008 }), 0, 0.024, 0)); const q = grp(at(box(0.026, 0.05, 0.04, m, { r: 0.008 }), 0, 0.022, 0)); q.position.y = 0.05; p.add(q); at(p, -0.048 + i * 0.032, 0.12, 0); this.g.add(p); this.f.push(p); }
		this.th = grp(at(box(0.036, 0.085, 0.042, m, { r: 0.01 }), 0, 0.035, 0)); at(this.th, 0.06, 0.04, 0.01, 0, 0, -0.7); this.g.add(this.th);
	}
	grip(c: number, side: number) { this.f.forEach((p) => { p.rotation.x = c * 1.25; p.children[1].rotation.x = c * 1.35; }); this.th.position.x = 0.062 * side; this.th.rotation.set(c * 0.9, 0, -0.7 * side * (1 - c * 0.5)); }
}
const UP = V(0, 1, 0);

export class Person {
	root = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group(); face = new THREE.Group();
	eyes: { g: THREE.Group; ir: THREE.Group; lid: THREE.Mesh; low: THREE.Mesh; brow: THREE.Mesh }[] = [];
	mouth: Mouth; arms: { up: THREE.Mesh; lo: THREE.Mesh; cuff: THREE.Mesh; h: Hand; sh: THREE.Vector3; side: number }[] = []; legs: THREE.Mesh[] = [];
	s; sc: number; spec: Spec; neckY: number; hip: number;
	static UL = 0.36; static LL = 0.34;
	constructor(sp: Spec) {
		this.spec = sp; this.sc = sp.scale ?? 1.15;
		const s = (this.s = { hw: sp.hw ?? 0.58, hh: sp.hh ?? 0.64, hd: sp.hd ?? 0.5, tw: sp.tw ?? 0.56, th: sp.th ?? 0.6, td: sp.td ?? 0.32 });
		this.hip = sp.legs ?? 0.55;
		const skin = mat(sp.skin), dark = mat(sp.lid ?? "#" + new THREE.Color(sp.skin).multiplyScalar(0.72).getHexString());
		const shirt = mat(sp.shirt);
		// legs
		for (const x of [-1, 1]) { const l = box(s.tw * 0.42, this.hip, s.td * 0.8, mat(sp.pants)); at(l, x * s.tw * 0.24, this.hip / 2, 0); const sh = box(s.tw * 0.44, 0.12, s.td * 1.25, mat(sp.shoe ?? "#2b2230")); at(sh, x * s.tw * 0.24, 0.06, 0.06); this.legs.push(l); this.root.add(l, sh); }
		// torso
		this.body.position.y = this.hip;
		this.body.add(at(box(s.tw, s.th, s.td, shirt, { bx: sp.belly ?? 0.86, bz: (sp.belly ?? 0.95) * 1.08 }), 0, s.th / 2, 0));
		this.body.add(at(box(0.2, 0.14, 0.18, dark), 0, s.th + 0.03, 0));
		// head: pivot at the neck
		this.neckY = s.th + 0.07; this.head.position.y = this.neckY; this.body.add(this.head);
		this.head.add(at(box(s.hw, s.hh, s.hd, skin, { r: 0.055, tx: sp.top ?? 0.94, tz: 0.95, bx: sp.jaw ?? 0.96, bz: 0.96, lo: 0.86, hi: 1.04 }), 0, s.hh / 2, 0));
		for (const x of [-1, 1]) this.head.add(at(box(0.06, 0.14, 0.1, skin, { r: 0.02 }), x * (s.hw / 2 + 0.012), s.hh * 0.45, -0.02), at(box(0.02, 0.07, 0.05, dark, { r: 0.008 }), x * (s.hw / 2 + 0.036), s.hh * 0.45, -0.01));
		const z = s.hd / 2;
		this.face.position.set(0, 0, z); this.head.add(this.face);
		// nose
		const n = sp.nose ?? [0.1, 0.13, 0.1];
		this.face.add(at(box(n[0], n[1], n[2], mat(sp.noseC ?? "#" + new THREE.Color(sp.skin).multiplyScalar(0.93).getHexString()), { r: 0.022, tx: 0.55, tz: 0.35 }), 0, s.hh * 0.43, n[2] * 0.35));
		// eyes
		const e = sp.eye ?? 0.082, lidH = e * 2.15;
		for (const x of [-1, 1]) {
			const g = new THREE.Group(); at(g, x * s.hw * 0.23, s.hh * 0.575, 0.002);
			const disc = (r: number, d: number, m: THREE.Material) => { const c = cyl(r, r, d, 8, m, 0.95, 1.02); c.rotation.set(Math.PI / 2, Math.PI / 8, 0, "XYZ"); c.castShadow = false; return grp(c); };
			const rim = disc(e * 1.13, 0.012, dark);
			const w = disc(e, 0.022, mat("#fffaf0", { e: 0.12 }));
			const ir = grp(disc(e * 0.58, 0.01, mat(sp.iris)), at(disc(e * 0.36, 0.01, mat("#0d0a12")), 0, 0, 0.004), at(box(e * 0.26, e * 0.26, 0.008, mat("#ffffff", { e: 0.9 }), { r: 0.002 }), e * 0.22, e * 0.24, 0.008));
			ir.position.z = 0.012;
			const lid = box(e * 2.3, lidH, 0.03, dark, { r: 0.008 }), low = box(e * 2.3, lidH, 0.028, dark, { r: 0.008 });
			lid.castShadow = low.castShadow = false;
			const brow = box(sp.browW ?? 0.17, sp.browH ?? 0.045, 0.045, mat(sp.brow), { r: 0.012 });
			g.add(rim, w, ir, lid, low, brow); this.face.add(g);
			if (sp.lash) for (let k = 0; k < 3; k++) lid.add(at(box(0.012, 0.045, 0.012, mat("#1b1016"), { r: 0.003 }), x * (e * 0.45 + k * e * 0.4), -lidH / 2 + 0.012, 0.022, 0, 0, -x * (0.35 + k * 0.3)));
			this.eyes.push({ g, ir, lid, low, brow });
		}
		this.mouth = new Mouth(!!sp.gap); at(this.mouth.g, 0, s.hh * 0.215, 0.012); this.face.add(this.mouth.g);
		if (sp.lip) (this.mouth.parts[0].m.material as THREE.MeshBasicMaterial).color.set(sp.lip);
		// arms (index 0 = the character's right hand, screen-left when facing the lens)
		for (const side of [-1, 1]) {
			const sl = mat(sp.sleeve ?? sp.shirt);
			const up = box(0.17, Person.UL + 0.06, 0.17, sl, { r: 0.03 }), lo = box(0.135, Person.LL, 0.135, sp.short ? skin : sl, { r: 0.025 }), cuff = box(0.16, 0.05, 0.16, sp.short ? skin : mat("#" + new THREE.Color(sp.sleeve ?? sp.shirt).multiplyScalar(0.75).getHexString()), { r: 0.015 });
			const h = new Hand(sp.hand ?? sp.skin); this.body.add(up, lo, cuff, h.g);
			this.arms.push({ up, lo, cuff, h, side, sh: V(side * (s.tw / 2 + 0.02), s.th - 0.09, 0) });
		}
		sp.dress?.(this.head, this.body, s);
		this.root.add(this.body); this.root.scale.setScalar(this.sc);
	}
	/** pose for time t (seconds). Hand targets are WORLD positions of the wrist. */
	pose(t: number, p: Pose) {
		const s = this.s, seed = p.seed ?? 1;
		this.root.visible = true;
		if (p.pos) this.root.position.copy(p.pos);
		this.root.position.y = (p.pos?.y ?? 0) - (p.crouch ?? 0);
		this.root.rotation.y = p.ry ?? 0;
		const br = Math.sin(t * 2.3 + seed * 2.1) * 0.006;
		this.body.position.y = this.hip + br; this.body.rotation.set(p.lean ?? 0, 0, p.roll ?? 0);
		const nod = (p.mo ?? 0) * 0.06;
		this.head.rotation.set((p.pitch ?? 0) - nod + Math.sin(t * 1.3 + seed) * 0.012, p.yaw ?? 0, (p.hroll ?? 0) + Math.sin(t * 0.9 + seed * 3) * 0.012, "YXZ");
		// blink
		let lid = p.lid ?? 0.12;
		if (p.blink !== false) { const per = 1.7 + rnd(seed) * 1.3, ph = (t + rnd(seed + 5) * per) % per; if (ph < 0.14) lid = Math.max(lid, Math.sin((ph / 0.14) * Math.PI)); }
		const e = this.spec.eye ?? 0.082, H = e * 2.15, wide = p.wide ?? 1;
		this.eyes.forEach((E, i) => {
			E.g.scale.setScalar(wide);
			E.ir.position.x = cl(p.lx ?? 0, -1, 1) * e * 0.42; E.ir.position.y = cl(p.ly ?? 0, -1, 1) * e * 0.38;
			const vis = (m: THREE.Mesh, k: number, dir: number) => { m.visible = k > 0.03; m.scale.y = Math.max(0.03, k); m.position.set(0, dir * (e * 1.06 - (H * k) / 2), 0.014); };
			vis(E.lid, lid, 1); vis(E.low, p.lidLow ?? 0, -1);
			const side = i ? 1 : -1, raise = i ? p.br ?? 0 : p.bl ?? 0;
			at(E.brow, 0, e * 1.5 + raise * 0.05 - (lid > 0.9 ? 0.012 : 0), 0.025, 0, 0, side * (p.ba ?? 0));
		});
		this.mouth.set(p.mw ?? 0.2, p.mo ?? 0, p.mc ?? 0, p.teeth ?? 1);
		this.root.updateMatrixWorld(true);
		this.arms.forEach((a, i) => {
			const w = i ? p.hl : p.hr, tw = i ? p.tl : p.tr, gr = (i ? p.gl : p.gr) ?? 0.35;
			const T = w ? this.body.worldToLocal(w.clone()) : V(a.side * (s.tw / 2 + 0.12), s.th - 0.72, 0.1);
			const d = T.clone().sub(a.sh), L = Math.min(d.length(), Person.UL + Person.LL - 0.005);
			d.normalize(); const end = a.sh.clone().addScaledVector(d, L);
			const pole = V(a.side * (p.elbow ?? 0.7), -1, -0.35); pole.addScaledVector(d, -pole.dot(d)).normalize();
			const x = (Person.UL ** 2 - Person.LL ** 2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, Person.UL ** 2 - x * x));
			const el = a.sh.clone().addScaledVector(d, x).addScaledVector(pole, h);
			const put = (m: THREE.Object3D, A: THREE.Vector3, B: THREE.Vector3) => { m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize()); };
			put(a.up, a.sh, el); put(a.lo, el, end); put(a.cuff, el.clone().lerp(end, 0.9), end);
			const q = new THREE.Quaternion().setFromUnitVectors(UP, end.clone().sub(el).normalize());
			a.h.g.position.copy(end); a.h.g.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(UP, tw ?? a.side * -0.5));
			a.h.grip(gr, -a.side);
		});
		this.root.updateMatrixWorld(true);
	}
	/** world position of a point in head space */
	hp(x: number, y: number, z: number) { return this.head.localToWorld(V(x, y, z)); }
}
