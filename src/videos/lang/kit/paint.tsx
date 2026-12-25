// Shading system: colour maths + a gradient registry so any shape can be "lit" with one call.
// Light comes from the top-left; shadows shift cool (blue-violet), highlights shift warm.
import React from 'react';

type HSL = [number, number, number];
const hexToRgb = (h: string): [number, number, number] => {
	const x = h.replace('#', '');
	const n = parseInt(x.length === 3 ? x.split('').map((c) => c + c).join('') : x, 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (r: number, g: number, b: number) =>
	'#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const rgbToHsl = (r: number, g: number, b: number): HSL => {
	r /= 255; g /= 255; b /= 255;
	const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
	let h = 0, s = 0;
	const l = (mx + mn) / 2;
	if (mx !== mn) {
		const d = mx - mn;
		s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
		h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
		h /= 6;
	}
	return [h, s, l];
};
const hslToHex = (h: number, s: number, l: number) => {
	const f = (n: number) => {
		const k = (n + h * 12) % 12;
		const a = s * Math.min(l, 1 - l);
		return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
	};
	return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
};
const hueToward = (h: number, target: number, amt: number) => {
	let d = target - h;
	if (d > 0.5) d -= 1;
	if (d < -0.5) d += 1;
	return (h + d * amt + 1) % 1;
};

/** Shadow tone: darker, a bit more saturated, hue pulled toward violet. */
export const shade = (c: string, amt = 0.22) => {
	const [h, s, l] = rgbToHsl(...hexToRgb(c));
	return hslToHex(hueToward(h, 0.72, 0.18 * amt * 4), Math.min(1, s * 1.05 + 0.05), Math.max(0, l - amt));
};
/** Highlight tone: lighter, hue pulled toward warm yellow. */
export const light = (c: string, amt = 0.14) => {
	const [h, s, l] = rgbToHsl(...hexToRgb(c));
	return hslToHex(hueToward(h, 0.12, 0.12 * amt * 4), s, Math.min(0.97, l + amt));
};
/** Outline colour for a fill: a deep version of the same hue. */
export const line = (c: string) => {
	const [h, s] = rgbToHsl(...hexToRgb(c));
	return hslToHex(hueToward(h, 0.75, 0.3), Math.min(0.6, s * 0.7 + 0.15), 0.14);
};
export const mix = (a: string, b: string, t: number) => {
	const x = hexToRgb(a), y = hexToRgb(b);
	return rgbToHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
};

// ---------------------------------------------------------------- gradient registry
type Def = {id: string; el: React.ReactElement};
const REG = new Map<string, Def>();
const add = (id: string, el: React.ReactElement) => {
	if (!REG.has(id)) REG.set(id, {id, el});
	return `url(#${id})`;
};
const k = (c: string) => c.replace('#', '');

/** Body/cloth fill: lit top-left, shadowed bottom-right. */
export const lit = (c: string) =>
	add(`L${k(c)}`, (
		<linearGradient id={`L${k(c)}`} x1="0.1" y1="0" x2="0.85" y2="1">
			<stop offset="0" stopColor={light(c, 0.1)} />
			<stop offset="0.45" stopColor={c} />
			<stop offset="1" stopColor={shade(c, 0.2)} />
		</linearGradient>
	));
/** Sphere fill (heads, balls, fruit). */
export const ball = (c: string) =>
	add(`B${k(c)}`, (
		<radialGradient id={`B${k(c)}`} cx="0.36" cy="0.32" r="0.78" fx="0.32" fy="0.26">
			<stop offset="0" stopColor={light(c, 0.07)} />
			<stop offset="0.55" stopColor={c} />
			<stop offset="0.92" stopColor={shade(c, 0.13)} />
			<stop offset="1" stopColor={shade(c, 0.18)} />
		</radialGradient>
	));
/** Vertical fill: top lighter → bottom darker (walls, skies, floors). */
export const vert = (top: string, bottom: string) =>
	add(`V${k(top)}${k(bottom)}`, (
		<linearGradient id={`V${k(top)}${k(bottom)}`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor={top} />
			<stop offset="1" stopColor={bottom} />
		</linearGradient>
	));
/** Horizontal fill. */
export const horiz = (left: string, right: string) =>
	add(`H${k(left)}${k(right)}`, (
		<linearGradient id={`H${k(left)}${k(right)}`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stopColor={left} />
			<stop offset="1" stopColor={right} />
		</linearGradient>
	));
/** Radial glow: colour at centre fading to transparent. */
export const glow = (c: string, a = 1) =>
	add(`G${k(c)}${Math.round(a * 100)}`, (
		<radialGradient id={`G${k(c)}${Math.round(a * 100)}`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stopColor={c} stopOpacity={a} />
			<stop offset="0.45" stopColor={c} stopOpacity={a * 0.45} />
			<stop offset="1" stopColor={c} stopOpacity={0} />
		</radialGradient>
	));
/** Soft contact shadow. */
export const SOFT = () =>
	add('SOFT', (
		<radialGradient id="SOFT" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stopColor="#1a0f30" stopOpacity={0.42} />
			<stop offset="0.6" stopColor="#1a0f30" stopOpacity={0.16} />
			<stop offset="1" stopColor="#1a0f30" stopOpacity={0} />
		</radialGradient>
	));

/** Filters used across scenes: blur levels for depth of field, glow, inner shading. */
const Filters: React.FC = () => (
	<>
		{[1.5, 3, 5, 8, 12].map((b) => (
			<filter key={b} id={`blur${String(b).replace('.', '_')}`} x="-10%" y="-10%" width="120%" height="120%">
				<feGaussianBlur stdDeviation={b} />
			</filter>
		))}
		<filter id="bloom" x="-50%" y="-50%" width="200%" height="200%">
			<feGaussianBlur stdDeviation="10" result="b" />
			<feMerge>
				<feMergeNode in="b" />
				<feMergeNode in="SourceGraphic" />
			</feMerge>
		</filter>
		<filter id="drop" x="-20%" y="-20%" width="140%" height="150%">
			<feDropShadow dx="6" dy="10" stdDeviation="7" floodColor="#1a0f30" floodOpacity="0.28" />
		</filter>
	</>
);

/** Render once per frame, AFTER all drawing (it reads what the drawing registered). */
export const PaintDefs: React.FC = () => (
	<defs>
		<Filters />
		{Array.from(REG.values()).map((d) => React.cloneElement(d.el, {key: d.id}))}
	</defs>
);

export const blurId = (b: 1.5 | 3 | 5 | 8 | 12) => `url(#blur${String(b).replace('.', '_')})`;
