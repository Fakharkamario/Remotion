// The "Late Shift" diner (night, rain, neon), props, and Mother's office.
import * as THREE from "three";
import { at, box, cl, cyl, geo, grp, mat, mix, rnd, shadeGeo, ss, V } from "./people";
import { F, label, txt } from "./cast";

const glow = (c: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
const g2d = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, max?: number, font = F) => { c.fillStyle = col; c.font = `${size}px ${font}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, x, y, max); };

export const cityTex = () => txt(1536, 768, (g) => {
	const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, "#141a44"); gr.addColorStop(0.6, "#3a2a6a"); gr.addColorStop(1, "#7a3f7d"); g.fillStyle = gr; g.fillRect(0, 0, 1536, 768);
	for (let i = 0; i < 26; i++) { const x = i * 62 - 20, h = 180 + rnd(i) * 300; g.fillStyle = i % 2 ? "#1d1a45" : "#252055"; g.fillRect(x, 768 - h, 70, h); for (let k = 0; k < 14; k++) if (rnd(i * 20 + k) > 0.5) { g.fillStyle = rnd(k + i) > 0.5 ? "#ffcf7a" : "#7fd6ff"; g.globalAlpha = 0.65; g.fillRect(x + 10 + (k % 3) * 18, 768 - h + 18 + Math.floor(k / 3) * 34, 9, 15); g.globalAlpha = 1; } }
	for (let i = 0; i < 40; i++) { g.fillStyle = ["#ff5fa8", "#ffc163", "#5fe0ff", "#ff7a5a"][i % 4]; g.globalAlpha = 0.28; g.beginPath(); g.arc(rnd(i) * 1536, 560 + rnd(i + 50) * 190, 10 + rnd(i + 90) * 22, 0, 7); g.fill(); } g.globalAlpha = 1;
});

export class Diner {
	root = new THREE.Group(); rain: THREE.Mesh[] = []; neon: THREE.MeshBasicMaterial; divider = new THREE.Group(); front = new THREE.Group(); lamps = new THREE.Group();
	constructor() {
		const R = this.root, teal = mat("#2b7f86"), tealD = mat("#1f5f6b"), cream = mat("#f3e3c3"), chrome = mat("#c9d3de", { m: 0.35, r: 0.35 }), red = mat("#d43a45"), wood = mat("#8a4f34");
		// floor
		const ft = txt(512, 512, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#e9d9bd" : "#2e6a73"; g.fillRect(x * 128, y * 128, 128, 128); g.fillStyle = "rgba(20,10,40,.1)"; g.fillRect(x * 128, y * 128 + 120, 128, 8); g.fillRect(x * 128 + 120, y * 128, 8, 128); } });
		ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(6, 5);
		const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 11), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.6 })); fl.receiveShadow = true; at(fl, 0, 0, 1.4, -Math.PI / 2); R.add(fl);
		// back wall (behind the counter)
		R.add(at(box(14, 1.5, 0.2, tealD, { r: 0.01 }), 0, 0.75, -2.5), at(box(14, 2.4, 0.2, cream, { r: 0.01, lo: 0.72, hi: 0.95 }), 0, 2.7, -2.5));
		for (let i = 0; i < 40; i++) R.add(at(box(0.3, 0.14, 0.03, mat(i % 2 ? "#e8574f" : "#f7ecd6"), { r: 0.01 }), -6 + i * 0.31, 1.53, -2.38));
		// pass-through window to the kitchen with tickets
		R.add(at(box(2.7, 0.95, 0.06, mat("#ffb057", { e: 0.55 }), { r: 0.01, lo: 0.6, hi: 1.05 }), 0.9, 2.15, -2.39));
		for (const y of [1.65, 2.65]) R.add(at(box(2.9, 0.1, 0.3, chrome), 0.9, y, -2.3)); for (const x of [-0.5, 2.3]) R.add(at(box(0.1, 1.05, 0.25, chrome), x, 2.15, -2.3));
		for (let i = 0; i < 7; i++) R.add(at(box(0.2, 0.3 + rnd(i) * 0.1, 0.012, mat(i % 3 ? "#fff3d6" : "#ffd9e0"), { r: 0.004 }), -0.25 + i * 0.36, 2.44, -2.12, 0.05, 0, (rnd(i + 3) - 0.5) * 0.2));
		for (let i = 0; i < 4; i++) R.add(at(cyl(0.12, 0.1, 0.14 + (i % 2) * 0.12, 10, mat(["#5b6b7a", "#a14a3a", "#5b6b7a", "#c9d3de"][i])), 0 + i * 0.55, 1.79, -2.3));
		// shelves: mugs, pies, bottles
		for (const y of [1.75, 2.3]) { R.add(at(box(1.9, 0.05, 0.3, wood), -1.85, y, -2.25)); for (let i = 0; i < 8; i++) R.add(at(y < 2 ? cyl(0.075, 0.065, 0.15, 8, mat(["#f3e3c3", "#e8574f", "#44b3ae", "#f2b632"][i % 4])) : cyl(0.05, 0.06, 0.2 + rnd(i) * 0.1, 7, mat(["#d43a45", "#f2b632", "#7a4a8f", "#5a9e55"][i % 4])), -2.65 + i * 0.23, y + (y < 2 ? 0.1 : 0.15), -2.22)); }
		// neon sign on the back wall
		this.neon = glow("#ff4f9a", 1.15);
		const sg = label(2.6, 0.72, txt(1040, 288, (g) => { g.shadowColor = "#ff2f86"; g.shadowBlur = 34; g2d(g, "LATE SHIFT", 520, 150, 170, "#ffd9ea"); g.shadowBlur = 18; g.strokeStyle = "#ff5fa8"; g.lineWidth = 7; g.strokeText("LATE SHIFT", 520, 150); }), { glow: true }); R.add(at(sg, 0.9, 3.22, -2.33));
		R.add(at(new THREE.Mesh(new THREE.BoxGeometry(12, 0.04, 0.04), glow("#4fe3ea", 1.1)), 0, 3.72, -2.35));
		// counter
		R.add(at(box(8.4, 0.92, 0.66, red, { r: 0.03 }), 0, 0.46, 0), at(geo(new THREE.BoxGeometry(8.6, 0.09, 0.9, 24, 1, 3), cream), 0, 0.965, 0));
		for (const z of [0.455, -0.455]) R.add(at(box(8.6, 0.05, 0.03, chrome, { r: 0.01 }), 0, 0.965, z)); for (let i = 0; i < 20; i++) R.add(at(box(0.04, 0.8, 0.04, chrome), -4 + i * 0.42, 0.48, 0.34));
		// counter props (napkin box, sugar, menus, cake dome)
		const cp = (x: number) => { R.add(at(box(0.18, 0.2, 0.14, chrome), x, 1.11, -0.22), at(box(0.12, 0.06, 0.1, mat("#ffffff")), x, 1.22, -0.22), at(cyl(0.05, 0.06, 0.2, 8, mat("#f2b632")), x + 0.2, 1.11, -0.24), at(cyl(0.05, 0.05, 0.04, 8, mat("#d43a45")), x + 0.2, 1.23, -0.24)); };
		cp(-1.75); cp(2.9);
		// stools
		for (const x of [-3, -2, 1.7, 2.7]) R.add(at(cyl(0.24, 0.24, 0.12, 12, red), x, 0.7, 0.95), at(cyl(0.25, 0.25, 0.04, 12, chrome), x, 0.63, 0.95), at(cyl(0.04, 0.04, 0.62, 8, chrome), x, 0.31, 0.95), at(cyl(0.2, 0.22, 0.05, 12, chrome), x, 0.03, 0.95));
		// window wall
		const W = this.front; R.add(W);
		const city = new THREE.Mesh(new THREE.PlaneGeometry(17, 6), new THREE.MeshBasicMaterial({ map: cityTex() })); at(city, 0, 2.2, 7.6, 0, Math.PI); W.add(city);
		W.add(at(box(14, 0.95, 0.2, tealD), 0, 0.47, 5.6), at(box(14, 0.8, 0.2, teal), 0, 3.7, 5.6)); for (let i = 0; i < 6; i++) W.add(at(box(0.14, 2.6, 0.22, chrome), -5.5 + i * 2.2, 2.1, 5.6)); W.add(at(box(14, 0.09, 0.28, chrome), 0, 0.98, 5.55), at(box(14, 0.07, 0.2, chrome), 0, 2.75, 5.58));
		const os = label(1.5, 0.75, txt(600, 300, (g) => { g.lineWidth = 12; g.strokeStyle = "#5fe9ff"; g.shadowColor = "#28c8ff"; g.shadowBlur = 30; g.beginPath(); g.ellipse(300, 150, 270, 118, 0, 0, 7); g.stroke(); g.shadowColor = "#ff3f8f"; g2d(g, "OPEN", 300, 120, 120, "#ffd0e2"); g2d(g, "ALL NIGHT", 300, 205, 52, "#ffe9a8"); }), { glow: true }); W.add(at(os, 2.15, 2.25, 5.42, 0, Math.PI));
		for (let i = 0; i < 90; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.32, 0.012), new THREE.MeshBasicMaterial({ color: "#a9c4ff", transparent: true, opacity: 0.35 })); r.rotation.z = 0.12; r.userData = { x: -6 + rnd(i) * 12, z: 5.9 + rnd(i + 200) * 1.4, o: rnd(i + 400), s: 1.6 + rnd(i + 600) }; this.rain.push(r); W.add(r); }
		// booths along the window
		for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) { W.add(at(box(0.32, 1.25, 1.35, red, { r: 0.07 }), x + 1.1, 0.72, 4.75), at(box(0.34, 0.08, 1.37, cream), x + 1.1, 1.36, 4.75), at(box(0.9, 0.07, 1.1, cream), x, 0.8, 4.8), at(cyl(0.05, 0.05, 0.8, 8, chrome), x, 0.4, 4.8), at(box(0.14, 0.15, 0.1, chrome), x + 0.1, 0.91, 5.2), at(cyl(0.035, 0.045, 0.2, 7, mat("#d43a45")), x - 0.12, 0.93, 5.2)); }
		// room divider the crowd stands behind
		const D = this.divider; R.add(D); D.add(at(box(6.2, 1.05, 0.26, red, { r: 0.05 }), 0, 0.55, 0), at(box(6.3, 0.1, 0.32, chrome), 0, 1.1, 0)); for (let i = 0; i < 13; i++) D.add(at(box(0.05, 0.9, 0.05, mat("#a92835")), -3 + i * 0.5, 0.55, -0.13)); D.position.z = 2.15;
		// side walls, jukebox at -x, door at +x
		R.add(at(box(0.2, 4.2, 9, teal, { r: 0.01, lo: 0.65, hi: 0.95 }), -5.2, 2.1, 1.6), at(box(0.2, 4.2, 9, teal, { r: 0.01, lo: 0.65, hi: 0.95 }), 5.6, 2.1, 1.6));
		const J = grp(box(0.95, 1.3, 0.6, wood), at(box(0.8, 0.5, 0.1, mat("#ffb84f", { e: 0.9 })), 0, 0.15, 0.3), at(box(0.8, 0.35, 0.08, mat("#e84a8a", { e: 0.5 })), 0, -0.35, 0.3), at(box(0.1, 1.3, 0.1, mat("#4fe3ea", { e: 0.9 })), -0.46, 0, 0.3), at(box(0.1, 1.3, 0.1, mat("#4fe3ea", { e: 0.9 })), 0.46, 0, 0.3)); const dome = cyl(0.475, 0.475, 0.6, 16, mat("#e84a8a", { e: 0.35 })); dome.rotation.x = Math.PI / 2; dome.position.y = 0.65; J.add(dome); at(J, -4.75, 0.7, 1.0, 0, Math.PI / 2); R.add(J);
		for (let i = 0; i < 4; i++) { const c = ["#f2b632", "#e84a8a", "#4fb7e8", "#fff3dc"][i]; R.add(at(box(0.05, 0.62, 0.5, mat("#3a2230")), -5.07, 2.45 + (i % 2) * 0.35, -0.9 + i * 0.95), at(box(0.06, 0.5, 0.38, mat(c)), -5.06, 2.45 + (i % 2) * 0.35, -0.9 + i * 0.95)); }
		// ceiling + pendant lamps
		R.add(at(box(14, 0.1, 11, mat("#3a2b52"), { lo: 0.9, hi: 1 }), 0, 4.15, 1.6));
		for (const [x, z] of [[-2.6, 0.1], [-0.9, 0.1], [0.9, 0.1], [2.6, 0.1], [-2.2, 4.5], [0, 4.5], [2.2, 4.5]]) { const l = grp(at(cyl(0.012, 0.012, 1.0, 5, mat("#2c2430")), 0, 0.6, 0), cyl(0.08, 0.3, 0.24, 10, red), at(cyl(0.12, 0.12, 0.08, 10, mat("#ffe3a1", { e: 1.6 })), 0, -0.13, 0)); at(l, x, 3.05, z); this.lamps.add(l); } R.add(this.lamps);
	}
	update(t: number) {
		for (const r of this.rain) { const d = r.userData, y = 3.6 - ((t * d.s * 3.2 + d.o * 4) % 3.6); r.position.set(d.x + y * -0.12, y, d.z); }
	}
}

// ---------------------------------------------------------------- the packet
const packTex = () => txt(720, 1040, (g) => {
	g.fillStyle = "#dd2a35"; g.fillRect(0, 0, 720, 1040);
	const c = g.createLinearGradient(0, 0, 720, 0); c.addColorStop(0, "rgba(90,0,20,.35)"); c.addColorStop(0.2, "rgba(255,120,110,.22)"); c.addColorStop(0.55, "rgba(0,0,0,0)"); c.addColorStop(1, "rgba(90,0,20,.4)"); g.fillStyle = c; g.fillRect(0, 0, 720, 1040);
	g.fillStyle = "#fff3dc"; g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, r = i % 2 ? 262 : 292; g.lineTo(360 + Math.cos(a) * r, 590 + Math.sin(a) * r * 0.98); } g.fill();
	g.fillStyle = "#e63a3f"; g.beginPath(); g.ellipse(360, 545, 150, 122, 0, 0, 7); g.fill(); g.fillStyle = "#ff7a6b"; g.beginPath(); g.ellipse(305, 505, 34, 20, -0.5, 0, 7); g.fill();
	g.fillStyle = "#3f9a4c"; for (let i = 0; i < 5; i++) { g.save(); g.translate(360, 440); g.rotate(-1.2 + i * 0.6); g.beginPath(); g.moveTo(-14, 0); g.lineTo(0, -58); g.lineTo(14, 0); g.fill(); g.restore(); }
	g2d(g, "KETCHUP", 360, 730, 98, "#8d1626", 420); g2d(g, "TANGY! TRUSTY! TIGHT!", 360, 938, 50, "#ffd968", 560);
	g.setLineDash([26, 16]); g.lineWidth = 8; g.strokeStyle = "#fff3dc"; g.beginPath(); g.moveTo(0, 226); g.lineTo(720, 226); g.stroke(); g.setLineDash([]);
	g2d(g, "◄ TEAR HERE", 340, 150, 92, "#fff3dc", 560);
	g.fillStyle = "rgba(80,0,16,.28)"; for (let i = 0; i < 36; i++) { g.fillRect(i * 20, 0, 8, 66); g.fillRect(i * 20, 990, 8, 50); }
});
export class Packet {
	g = new THREE.Group(); body: THREE.Mesh; strip: THREE.Mesh; inner: THREE.Mesh; W = 0.3; H = 0.43; cut = 0.785; base: Float32Array[] = [];
	constructor(tex?: THREE.Texture) {
		const t = tex ?? packTex(), m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, metalness: 0.08, side: THREE.DoubleSide, flatShading: true });
		const make = (v0: number, v1: number, ny: number) => {
			const g = new THREE.PlaneGeometry(this.W, this.H * (v1 - v0), 14, ny), uv = g.attributes.uv, p = g.attributes.position;
			for (let i = 0; i < p.count; i++) {
				const v = mix(v0, v1, uv.getY(i)), u = uv.getX(i); uv.setY(i, v);
				const bul = Math.pow(cl(Math.sin(u * Math.PI)), 0.6) * Math.pow(cl(Math.sin(cl((v - 0.05) / 0.86) * Math.PI)), 0.6) * 0.055 + (rnd(i * 3.7) - 0.5) * 0.007;
				p.setY(i, (v - 0.5) * this.H); p.setZ(i, bul);
			}
			this.base.push((p.array as Float32Array).slice()); const me = new THREE.Mesh(g, m); me.castShadow = true; me.receiveShadow = true; return me;
		};
		this.body = make(0, this.cut, 12); this.strip = make(this.cut, 1, 4);
		this.inner = new THREE.Mesh(new THREE.BoxGeometry(this.W * 0.8, 0.012, 0.03), new THREE.MeshStandardMaterial({ color: "#a80f1e", roughness: 0.2 })); this.inner.position.set(0, (this.cut - 0.5) * this.H - 0.004, 0.008);
		const back = this.body.clone(); back.scale.z = -0.6; const bs = grp(back); this.g.add(this.body, this.strip, this.inner, bs);
	}
	/** tear 0..1 from the left edge; stretch = cook's hopeless pulling */
	set(tear: number, stretch = 0) {
		const p = this.strip.geometry.attributes.position as THREE.BufferAttribute, b = this.base[1];
		for (let i = 0; i < p.count; i++) {
			const x = b[i * 3], y = b[i * 3 + 1], u = x / this.W + 0.5, k = Math.max(0, tear * 1.08 - u), yy = y - (this.cut - 0.5) * this.H;
			// peeled part curls up and towards the camera
			const a = Math.min(k * 2.1, 1.5);
			p.setXYZ(i, x + Math.sin(a) * k * 0.12, y + k * 0.17 * Math.cos(a * 0.6) + yy * stretch * 0.5, b[i * 3 + 2] + Math.sin(a) * k * 0.2 + yy * Math.sin(a) * 0.5);
		}
		p.needsUpdate = true; this.strip.geometry.computeVertexNormals(); this.inner.visible = tear > 0.03; this.inner.scale.x = Math.max(0.01, tear); this.inner.position.x = -this.W * 0.4 * (1 - tear);
		this.g.scale.y = 1 + stretch * 0.12;
	}
}

// ---------------------------------------------------------------- scissors sealed in plastic
export const clamshell = (item: "scissors" | "trophy" | "plant" | "lamp" = "scissors") => {
	const g = new THREE.Group(), W = 0.36, H = 0.56;
	const card = txt(540, 840, (c) => {
		c.fillStyle = item === "scissors" ? "#28a79a" : "#7a4fb0"; c.fillRect(0, 0, 540, 840); c.fillStyle = "#ffd968"; c.fillRect(0, 0, 540, 190); c.fillStyle = "#26304f"; c.beginPath(); c.arc(270, 38, 20, 0, 7); c.fill();
		g2d(c, item === "scissors" ? "SCISSORS" : "PROPERTY", 270, 124, 104, "#26304f", 480);
		if (item === "scissors") { c.fillStyle = "#e8344a"; c.save(); c.translate(420, 730); c.rotate(-0.2); c.beginPath(); for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283, r = i % 2 ? 84 : 104; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); g2d(c, "EASY", 0, -22, 56, "#fff"); g2d(c, "OPEN!", 0, 30, 56, "#fff"); c.restore(); }
	});
	g.add(at(box(W, H, 0.012, mat("#e6e0d4"), { r: 0.004 }), 0, 0, -0.012), at(label(W * 0.98, H * 0.98, card), 0, 0, 0));
	const inner = new THREE.Group(); inner.position.z = 0.03; g.add(inner);
	if (item === "scissors") {
		for (const x of [-1, 1]) {
			const s = new THREE.Group(); s.add(at(box(0.036, 0.25, 0.012, mat("#dfe7ee", { m: 0.4, r: 0.3 }), { tx: 0.25, r: 0.004 }), 0, 0.12, 0)); const h = geo(new THREE.TorusGeometry(0.052, 0.017, 6, 10), mat("#ff8a2b")); h.scale.y = 1.25; s.add(at(h, x * 0.022, -0.115, 0), at(box(0.034, 0.08, 0.02, mat("#ff8a2b")), 0, -0.03, 0)); s.rotation.z = x * 0.2; s.position.set(0, -0.03, x * 0.006); inner.add(s);
		}
		inner.add(at(cyl(0.013, 0.013, 0.03, 8, mat("#8b97a5")), 0, -0.02, 0.01, Math.PI / 2));
	} else if (item === "trophy") inner.add(at(cyl(0.09, 0.04, 0.15, 8, mat("#ffc94a", { r: 0.3 })), 0, 0.03, 0.03), at(cyl(0.015, 0.03, 0.1, 8, mat("#ffc94a")), 0, -0.08, 0.03), at(box(0.13, 0.06, 0.08, mat("#5b3a2a")), 0, -0.15, 0.03));
	else if (item === "plant") { inner.add(at(cyl(0.07, 0.05, 0.11, 8, mat("#d2643a")), 0, -0.15, 0.03)); for (let i = 0; i < 5; i++) inner.add(at(box(0.045, 0.2, 0.02, mat(i % 2 ? "#5aa65a" : "#418a4d"), { tx: 0.3 }), (i - 2) * 0.03, 0.0, 0.03, 0, 0, (2 - i) * 0.32)); }
	else inner.add(at(cyl(0.05, 0.11, 0.12, 9, mat("#ffd98a", { e: 0.4 })), 0, 0.05, 0.03), at(cyl(0.012, 0.012, 0.16, 6, mat("#8b97a5")), 0, -0.07, 0.03), at(cyl(0.06, 0.07, 0.03, 9, mat("#8b97a5")), 0, -0.16, 0.03));
	const pl = new THREE.MeshPhysicalMaterial({ color: "#dff4ff", transparent: true, opacity: 0.2, roughness: 0.12, metalness: 0, flatShading: true, depthWrite: false, clearcoat: 1 });
	const sh = new THREE.Mesh(shadeGeo(new THREE.BoxGeometry(W * 0.9, H * 0.68, 0.1), 1, 1), pl); sh.position.set(0, -0.045, 0.05); g.add(sh);
	const fl = new THREE.Mesh(new THREE.BoxGeometry(W * 1.08, H * 1.05, 0.008), pl); fl.position.z = 0.004; g.add(fl);
	const gl = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.42, depthWrite: false }); for (const [x, w] of [[-0.09, 0.035], [-0.04, 0.012]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, H * 0.6), gl); at(s, x, -0.045, 0.102, 0, 0, -0.22); g.add(s); }
	return g;
};

// ---------------------------------------------------------------- hot dog with a growing, perfect ketchup squiggle
export class HotDog {
	g = new THREE.Group(); tube: THREE.Mesh; curve: THREE.CatmullRomCurve3; n = 160; rad = 8;
	constructor() {
		const loaf = (r: number, l: number, c: string, sz = 1) => { const m = geo(new THREE.CapsuleGeometry(r, l, 3, 9), mat(c)); m.rotation.z = Math.PI / 2; m.scale.z = sz; return grp(m); };
		this.g.add(at(loaf(0.13, 0.72, "#d9924a"), 0, 0.12, 0.1), at(loaf(0.13, 0.72, "#d9924a"), 0, 0.12, -0.1), at(loaf(0.085, 0.86, "#b5462f"), 0, 0.24, 0));
		this.g.add(at(box(1.5, 0.03, 0.66, mat("#f7efe0"), { r: 0.01 }), 0, 0.0, 0)); for (let i = 0; i < 12; i++) this.g.add(at(box(0.09, 0.012, 0.66, mat("#e04a50"), { r: 0.003 }), -0.68 + i * 0.124, 0.014, 0));
		for (let i = 0; i < 12; i++) this.g.add(at(box(0.055, 0.055, 0.36 + rnd(i) * 0.1, mat(i % 2 ? "#ffcf5c" : "#f5b83d")), -0.5 + rnd(i + 3) * 1.0, 0.05 + rnd(i + 6) * 0.06, 0.4 + rnd(i + 9) * 0.1, 0, rnd(i) * 3, 0));
		this.curve = new THREE.CatmullRomCurve3(Array.from({ length: 29 }, (_, i) => V(-0.46 + (i / 28) * 0.92, 0.33 - Math.abs(Math.sin((i * Math.PI) / 2)) * 0.02, Math.sin((i * Math.PI) / 2) * 0.062)));
		this.tube = new THREE.Mesh(new THREE.TubeGeometry(this.curve, this.n, 0.022, this.rad), new THREE.MeshStandardMaterial({ color: "#e01d2b", roughness: 0.22 })); this.tube.castShadow = true; this.g.add(this.tube);
	}
	set(k: number) { this.tube.geometry.setDrawRange(0, Math.floor(this.n * cl(k)) * this.rad * 6); return this.g.localToWorld(this.curve.getPointAt(cl(k))); }
}

export class Office {
	g = new THREE.Group(); sky: THREE.MeshBasicMaterial;
	constructor() {
		const G = this.g, wall = mat("#3d2658"), dk = mat("#251539"), gold = mat("#e8b64c", { m: 0.3, r: 0.4 });
		G.add(at(box(9, 5, 0.2, wall, { lo: 0.55, hi: 0.95, r: 0.01 }), 0, 2.3, -2.4), at(box(9, 0.1, 7, dk), 0, -0.05, 0));
		this.sky = new THREE.MeshBasicMaterial({ map: cityTex() });
		G.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3), this.sky), 0, 2.3, -2.28));
		for (const x of [-0.9, 0, 0.9]) G.add(at(box(0.08, 3.1, 0.12, gold), x, 2.3, -2.25)); for (const y of [0.8, 2.0, 3.0, 3.85]) G.add(at(box(1.85, 0.07, 0.12, gold), 0, y, -2.25));
		for (const x of [-1.35, 1.35]) G.add(at(box(0.7, 3.8, 0.2, mat("#7b2548"), { lo: 0.6, hi: 1 }), x, 2.2, -2.15));
		const items = ["trophy", "plant", "scissors", "lamp"] as const; let n = 0;
		for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const k = clamshell(items[n++ % 4]); k.scale.setScalar(1.25); at(k, s * (2.0 + c * 0.56), 0.75 + r * 0.82, -2.18, 0, 0, (rnd(n) - 0.5) * 0.08); G.add(k); }
		// throne + desk, everything sealed
		G.add(at(box(1.25, 2.5, 0.26, mat("#8a2f5c"), { tx: 0.8, r: 0.07 }), 0, 1.4, -0.75), at(box(1.4, 0.12, 0.3, gold, { r: 0.04 }), 0, 2.66, -0.75, 0, 0, 0)); for (let i = 0; i < 9; i++) G.add(at(box(0.05, 0.05, 0.03, gold), ((i % 3) - 1) * 0.34, 1.6 + Math.floor(i / 3) * 0.36, -0.61, 0, 0, 0.78));
		G.add(at(box(3.4, 0.12, 0.95, mat("#5a2f2a")), 0, 0.98, 0.55), at(box(3.2, 0.95, 0.8, mat("#452320")), 0, 0.47, 0.55));
		const a = clamshell("lamp"), b = clamshell("plant"); a.scale.setScalar(1.15); b.scale.setScalar(1.05); at(a, -0.78, 1.36, 0.45, -0.06, 0.35); at(b, 0.8, 1.33, 0.45, -0.06, -0.35); G.add(a, b);
		const np = label(0.62, 0.133, txt(750, 160, (g) => { g.fillStyle = "#e8b64c"; g.fillRect(0, 0, 750, 160); g2d(g, "HEAD OF PACKAGING", 375, 84, 92, "#38173a", 700); })); at(np, 0, 1.12, 0.98, -0.15); G.add(np, at(box(0.66, 0.16, 0.05, mat("#8a6424")), 0, 1.12, 0.94, -0.15));
	}
}
void ss;
