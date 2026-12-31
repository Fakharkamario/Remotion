// The cast of "Tear Here". All original designs.
import * as THREE from "three";
import { at, box, cyl, geo, grp, mat, Person, rnd, Spec } from "./people";

const txt = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
	const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const label = (w: number, h: number, tex: THREE.Texture, o: { glow?: boolean } = {}) =>
	new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.glow ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8 }));
export { txt };
export const F = "'Lilita One'";

const collar = (b: THREE.Group, s: { tw: number; th: number; td: number }, c: string) => { for (const x of [-1, 1]) b.add(at(box(0.16, 0.09, 0.05, mat(c), { r: 0.012 }), x * 0.09, s.th - 0.03, s.td / 2 + 0.01, 0.2, 0, x * -0.5)); };

export const rosa = () => new Person({
	skin: "#a9683f", hw: 0.56, hh: 0.62, jaw: 0.84, top: 1.0, shirt: "#f2b632", sleeve: "#f2b632", short: true, pants: "#7b2d3b", iris: "#5b3a1e", brow: "#1c1014", browW: 0.18, browH: 0.05, nose: [0.11, 0.12, 0.09], lash: true, tw: 0.54, lip: "#b3263a",
	dress: (h, b, s) => {
		const hair = "#23141a";
		// big curls: a cloud of chamfered chunks behind and beside the face
		for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 1.7 - Math.PI * 0.35, r = 0.36 + rnd(i) * 0.06; const x = Math.cos(a) * r, y = s.hh * 0.55 + Math.sin(a) * (r + 0.02); if (y < 0.08) continue; const k = 0.16 + rnd(i + 40) * 0.09; h.add(at(box(k, k, k, mat(i % 3 ? hair : "#331d24")), x, y, -0.1 - rnd(i + 9) * 0.16, rnd(i) * 2, rnd(i + 1) * 2, rnd(i + 2) * 2)); }
		// polka-dot bandana with a knot
		h.add(at(box(s.hw + 0.05, 0.12, s.hd + 0.05, mat("#d8313f"), { r: 0.03 }), 0, s.hh - 0.06, 0, -0.1));
		for (let i = 0; i < 6; i++) h.add(at(box(0.03, 0.03, 0.012, mat("#fff3dc"), { r: 0.005 }), -0.24 + i * 0.096, s.hh - 0.085 + (i % 2) * 0.05, s.hd / 2 + 0.028 - (i % 2) * 0.004, 0, 0, 0.78));
		h.add(at(box(0.13, 0.17, 0.07, mat("#d8313f"), { tx: 1.4 }), -0.07, s.hh + 0.09, 0.2, 0, 0, 0.6), at(box(0.13, 0.17, 0.07, mat("#c22736"), { tx: 1.4 }), 0.07, s.hh + 0.09, 0.2, 0, 0, -0.6), at(box(0.09, 0.09, 0.09, mat("#b81f30")), 0, s.hh + 0.03, 0.22));
		for (const x of [-1, 1]) { const e = geo(new THREE.TorusGeometry(0.06, 0.012, 5, 10), mat("#ffd35c", { m: 0.3, r: 0.4 })); h.add(at(e, x * (s.hw / 2 + 0.03), s.hh * 0.27, -0.01, 0, 0.5 * x, 0)); }
		h.add(at(box(0.022, 0.022, 0.01, mat("#4a2718"), { r: 0.003 }), 0.15, s.hh * 0.24, s.hd / 2 + 0.003));
		collar(b, s, "#fff6e4");
		b.add(at(box(s.tw * 0.62, s.th * 0.72, 0.03, mat("#fff6e4"), { r: 0.012 }), 0, s.th * 0.36, s.td / 2 + 0.022));
		for (const x of [-1, 1]) b.add(at(box(0.05, s.th * 0.36, 0.025, mat("#fff6e4"), { r: 0.008 }), x * 0.15, s.th * 0.84, s.td / 2 + 0.018));
		b.add(at(box(0.16, 0.07, 0.02, mat("#d8313f"), { r: 0.01 }), 0.13, s.th * 0.6, s.td / 2 + 0.045));
		b.add(at(label(0.14, 0.055, txt(280, 110, (g) => { g.fillStyle = "#fff6e4"; g.font = `90px ${F}`; g.textAlign = "center"; g.fillText("ROSA", 140, 88); })), 0.13, s.th * 0.6, s.td / 2 + 0.057));
		b.add(at(box(s.tw * 0.9, 0.06, s.td + 0.05, mat("#d8313f")), 0, 0.03, 0));
	},
});

export const neil = () => new Person({
	skin: "#f0c3a2", hw: 0.52, hh: 0.72, jaw: 0.86, top: 0.86, shirt: "#1f8f8a", sleeve: "#c78a2c", pants: "#4b4a68", iris: "#3e8fd0", brow: "#c4581f", browW: 0.15, browH: 0.035, nose: [0.09, 0.2, 0.14], tw: 0.48, th: 0.62, legs: 0.6, eye: 0.075, shoe: "#e9e1d2",
	dress: (h, b, s) => {
		const g = "#d2641f", g2 = "#b95216";
		// bald dome, ginger wrap-around beard, tiny man-bun is NOT here on purpose
		h.add(at(box(s.hw * 0.8, 0.07, s.hd * 0.8, mat("#f0c3a2"), { tx: 0.75, tz: 0.75, r: 0.03 }), 0, s.hh + 0.015, 0));
		for (const x of [-1, 1]) for (let i = 0; i < 4; i++) h.add(at(box(0.06, 0.13, 0.2 - i * 0.012, mat(i % 2 ? g : g2)), x * (s.hw / 2 - 0.005 + (i === 0 ? 0 : 0.008)), 0.05 + i * 0.105, 0.07 + (i < 2 ? 0.08 : 0)));
		for (let i = 0; i < 5; i++) h.add(at(box(0.115, 0.15 + (i === 2 ? 0.05 : i % 2 ? 0.03 : 0), 0.09, mat(i % 2 ? g2 : g), { bx: 0.7 }), -0.2 + i * 0.1, 0.0 - (i === 2 ? 0.03 : 0), s.hd / 2 - 0.0));
		h.add(at(box(0.11, 0.035, 0.03, mat(g), { r: 0.01 }), -0.06, s.hh * 0.3, s.hd / 2 + 0.02, 0, 0, 0.22), at(box(0.11, 0.035, 0.03, mat(g), { r: 0.01 }), 0.06, s.hh * 0.3, s.hd / 2 + 0.02, 0, 0, -0.22));
		// round tortoiseshell glasses pushed up on the head
		for (const x of [-1, 1]) { h.add(at(geo(new THREE.TorusGeometry(0.075, 0.013, 5, 10), mat("#6b3a1c")), x * 0.095, s.hh - 0.035, s.hd / 2 + 0.03, -0.35)); }
		h.add(at(box(0.05, 0.016, 0.016, mat("#6b3a1c")), 0, s.hh - 0.03, s.hd / 2 + 0.035));
		// turtleneck + open mustard corduroy jacket
		b.add(at(box(0.27, 0.13, 0.25, mat("#1f8f8a"), { r: 0.03 }), 0, s.th + 0.01, 0.01));
		for (const x of [-1, 1]) { b.add(at(box(s.tw * 0.36, s.th * 0.98, s.td + 0.05, mat("#c78a2c"), { r: 0.03 }), x * s.tw * 0.36, s.th / 2, 0)); b.add(at(box(0.07, s.th * 0.6, 0.03, mat("#a56e1d"), { r: 0.01 }), x * 0.115, s.th * 0.66, s.td / 2 + 0.035, 0, 0, x * 0.2)); }
		// brand pin: a tiny ketchup packet
		b.add(at(box(0.05, 0.07, 0.015, mat("#d8313f"), { r: 0.006 }), 0.19, s.th * 0.7, s.td / 2 + 0.04, 0, 0, 0.15));
	},
});

export const walt = () => new Person({
	skin: "#e2a07c", hw: 0.72, hh: 0.58, hd: 0.56, jaw: 1.08, top: 0.86, shirt: "#b23a35", pants: "#38507a", iris: "#5f7f4a", brow: "#8d8a88", browW: 0.2, browH: 0.06, nose: [0.17, 0.14, 0.14], noseC: "#d6826a", tw: 0.8, th: 0.62, td: 0.46, belly: 1.12, gap: true, eye: 0.075,
	dress: (h, b, s) => {
		const g = "#a5a19d";
		for (const x of [-1, 1]) for (let i = 0; i < 3; i++) h.add(at(box(0.07, 0.14, 0.2 - i * 0.03, mat(i % 2 ? "#8f8b88" : g)), x * (s.hw / 2 + 0.012), 0.1 + i * 0.12, 0.08));
		// plaid
		for (const y of [0.12, 0.32, 0.5]) b.add(at(box(s.tw + 0.05, 0.035, s.td + 0.05, mat("#2c2430"), { bx: 1, r: 0.006 }), 0, y, 0));
		for (const x of [-0.27, -0.12, 0.12, 0.27]) b.add(at(box(0.022, s.th * 0.97, 0.012, mat("#e8b25a"), { r: 0.002 }), x, s.th / 2, s.td * 0.553 + 0.004, -0.08));
		collar(b, s, "#93302c");
	},
});
/** Walt's trucker cap (separate, so that he can take it off) */
export const cap = () => {
	const g = grp(box(0.7, 0.2, 0.56, mat("#2f7d4f"), { tx: 0.8, tz: 0.8, r: 0.05 }), at(box(0.46, 0.17, 0.03, mat("#f6efdd"), { tx: 0.85, r: 0.01 }), 0, 0, 0.275, -0.18), at(box(0.56, 0.035, 0.28, mat("#24633e"), { r: 0.015 }), 0, -0.09, 0.38, 0.12));
	g.add(at(label(0.36, 0.13, txt(360, 130, (c) => { c.fillStyle = "#d8313f"; c.font = `76px ${F}`; c.textAlign = "center"; c.fillText("BIG WALT", 180, 92, 340); })), 0, 0, 0.296, -0.18));
	return g;
};

export const mother = () => new Person({
	skin: "#eec6b0", hw: 0.48, hh: 0.74, jaw: 0.78, top: 0.96, shirt: "#5a2a6e", pants: "#2b1838", iris: "#3e8fd0", brow: "#dcd6e4", browW: 0.16, browH: 0.028, nose: [0.08, 0.2, 0.15], lash: true, tw: 0.46, th: 0.64, eye: 0.075, lip: "#8d1838", hand: "#2a1a34",
	dress: (h, b, s) => {
		const w = "#e9e6f0", w2 = "#cfcadb";
		for (let i = 0; i < 4; i++) h.add(at(box(s.hw * (1.08 - i * 0.14), 0.15, s.hd * (1.06 - i * 0.16), mat(i % 2 ? w2 : w), { r: 0.04 }), 0, s.hh + 0.0 + i * 0.12, -0.04, 0, i * 0.22, 0));
		for (const x of [-1, 1]) h.add(at(box(0.05, 0.42, s.hd * 0.7, mat(w2)), x * (s.hw / 2 + 0.005), s.hh * 0.72, -0.1), at(box(0.04, 0.09, 0.04, mat("#8fe3d4", { r: 0.3, e: 0.2 })), x * (s.hw / 2 + 0.03), s.hh * 0.3, 0.02));
		h.add(at(box(0.26, 0.09, 0.05, mat(w)), 0.08, s.hh - 0.02, s.hd / 2 + 0.01, 0, 0, -0.25), at(box(0.22, 0.08, 0.05, mat(w2)), -0.12, s.hh - 0.01, s.hd / 2 + 0.01, 0, 0, 0.25));
		// cheekbones + high collar + pearls
		for (const x of [-1, 1]) h.add(at(box(0.09, 0.02, 0.012, mat("#cf9c88"), { r: 0.004 }), x * 0.17, s.hh * 0.36, s.hd / 2 + 0.002, 0, 0, x * 0.6));
		b.add(at(box(0.42, 0.24, 0.12, mat("#3c1a4c"), { tx: 1.4, r: 0.02 }), 0, s.th + 0.06, -0.15));
		for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8); b.add(at(box(0.042, 0.042, 0.042, mat("#fbf4e6", { r: 0.3, e: 0.1 }), { r: 0.014 }), Math.cos(a) * 0.15, s.th + 0.0 - Math.sin(a) * 0.12, s.td / 2 + 0.025)); }
	},
});

/** the night crowd */
export const crowd = () => {
	const S: Spec[] = [
		{ skin: "#8a5537", shirt: "#7fc8d8", pants: "#7fc8d8", iris: "#3a2417", brow: "#2a1713", lash: true, dress: (h, b, s) => { // nurse
			h.add(at(box(s.hw + 0.06, 0.2, s.hd + 0.06, mat("#5b2f22"), { r: 0.05 }), 0, s.hh, -0.02), at(box(0.3, 0.13, 0.06, mat("#ffffff"), { tx: 1.2 }), 0, s.hh + 0.08, 0.24), at(box(0.09, 0.028, 0.01, mat("#d8313f")), 0, s.hh + 0.08, 0.276), at(box(0.028, 0.09, 0.01, mat("#d8313f")), 0, s.hh + 0.08, 0.276));
			for (const x of [-1, 1]) h.add(at(box(0.14, 0.42, 0.3, mat("#5b2f22")), x * 0.31, 0.38, -0.12)); collar(b, s, "#ffffff"); } },
		{ skin: "#fbf5ee", shirt: "#ff8a3c", sleeve: "#4fb7e8", pants: "#4fb7e8", iris: "#3b9a55", brow: "#2f6fd0", browH: 0.03, noseC: "#e8283c", nose: [0.15, 0.15, 0.13], hw: 0.62, lip: "#e8283c", dress: (h, b, s) => { // off-duty clown
			for (const x of [-1, 1]) for (let i = 0; i < 5; i++) h.add(at(box(0.2, 0.2, 0.2, mat(i % 2 ? "#8a3fd1" : "#a457e6")), x * (0.33 + rnd(i + x) * 0.08), 0.28 + i * 0.09, -0.06 + rnd(i + 7) * 0.1, i, i * 2, i * 3));
			for (let i = 0; i < 3; i++) b.add(at(box(0.09, 0.09, 0.05, mat("#fff3dc")), 0, 0.12 + i * 0.17, s.td / 2 + 0.03, 0, 0, i)); b.add(at(box(0.5, 0.1, 0.44, mat("#fff3dc")), 0, s.th, 0, 0, 0.3)); } },
		{ skin: "#f3cfae", shirt: "#2b2a33", pants: "#3a3946", iris: "#7b5bd0", brow: "#ec3fa0", browH: 0.03, hw: 0.52, legs: 0.42, dress: (h, b, s) => { // skater kid with a mohawk
			for (let i = 0; i < 6; i++) h.add(at(box(0.08, 0.24 - Math.abs(i - 2) * 0.02, 0.11, mat(i % 2 ? "#ec3fa0" : "#ff62b8"), { tx: 0.4 }), 0, s.hh + 0.08, 0.2 - i * 0.09, -0.12 * i + 0.2)); b.add(at(box(0.2, 0.16, 0.02, mat("#b9ff5e")), 0, 0.36, s.td / 2 + 0.02, 0, 0, 0.78)); } },
		{ skin: "#c98f62", shirt: "#3b4b86", pants: "#2c375f", iris: "#4a3018", brow: "#1b1518", tw: 0.64, jaw: 1.02, dress: (h, b, s) => { // officer
			h.add(at(box(0.7, 0.16, 0.62, mat("#2c375f"), { tx: 1.12, tz: 1.12, r: 0.04 }), 0, s.hh + 0.06, 0), at(box(0.5, 0.03, 0.2, mat("#15131c")), 0, s.hh - 0.02, 0.32, 0.25), at(box(0.09, 0.1, 0.02, mat("#ffd35c")), 0, s.hh + 0.06, 0.34));
			for (const x of [-1, 1]) h.add(at(box(0.13, 0.06, 0.05, mat("#1b1518"), { r: 0.015 }), x * 0.06, s.hh * 0.31, s.hd / 2 + 0.03, 0, 0, x * -0.25)); b.add(at(box(0.09, 0.1, 0.02, mat("#ffd35c")), 0.17, s.th * 0.7, s.td / 2 + 0.02)); collar(b, s, "#2c375f"); } },
		{ skin: "#e9b592", shirt: "#f4efe6", pants: "#5b5a68", iris: "#58708a", brow: "#7a5a3a", hh: 0.66, dress: (h, b, s) => { // tired office worker
			h.add(at(box(s.hw + 0.03, 0.12, s.hd + 0.03, mat("#8c6642"), { r: 0.04 }), 0, s.hh, -0.01), at(box(0.3, 0.09, 0.1, mat("#9a7048")), 0.08, s.hh + 0.0, 0.25, 0, 0, -0.2)); collar(b, s, "#ffffff"); b.add(at(box(0.08, 0.4, 0.02, mat("#d8313f"), { tx: 0.6 }), 0.02, 0.36, s.td / 2 + 0.03, 0, 0, 0.12)); } },
	];
	return S.map((s) => new Person(s));
};
void cyl;
