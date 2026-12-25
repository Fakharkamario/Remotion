// Shaded character rig ("2.5D"): lit gradients, coloured outlines, cylinder-shaded limbs,
// glossy anime-style eyes and hair sheen. Local space: feet at y = 0, facing +x, ~330 px tall at s = 1.
import React from 'react';
import {ball, line, lit, light, shade, SOFT} from './paint';

export type Expr =
	| 'neutral' | 'smile' | 'grin' | 'shock' | 'smug' | 'worried' | 'sleep' | 'determined'
	| 'happy' | 'angry' | 'sad' | 'think' | 'scream' | 'dizzy' | 'soft' | 'tearful';
export type Hair =
	| 'none' | 'tuft' | 'bob' | 'long' | 'bun' | 'braid' | 'spiky' | 'short' | 'curly' | 'cap' | 'sunhat' | 'bald' | 'slick' | 'ponytail' | 'shepherd' | 'baby' | 'wild';
export type Acc = 'backpack' | 'glasses' | 'shades' | 'mustache' | 'beard' | 'scarf' | 'apron' | 'vest' | 'tie' | 'labcoat' | 'shawl' | 'camera' | 'earring' | 'blush' | 'bow' | 'lashes' | 'tigerpaint' | 'smudge';

export type Look = {
	skin: string;
	hair: Hair;
	hairColor?: string;
	eye?: string; // iris colour
	top: string;
	topStyle?: 'hoodie' | 'shirt' | 'tee' | 'jacket' | 'dress' | 'cardigan' | 'pajamas' | 'coat' | 'leaf';
	top2?: string; // secondary (cardigan inner, vest, collar)
	pants: string;
	legs?: 'pants' | 'shorts' | 'skirt';
	shoes: string;
	shoeAccent?: string;
	acc?: Acc[];
	accColor?: string;
	headScale?: number;
};

export type Pose = {
	lean: number;
	armB: [number, number];
	armF: [number, number];
	legB: [number, number];
	legF: [number, number];
	bob: number;
	tilt: number;
};
export const STAND: Pose = {lean: 0, armB: [-7, 12], armF: [7, 12], legB: [-4, 2], legF: [5, 2], bob: 0, tilt: 0};
export const SIT: Pose = {lean: 4, armB: [30, 50], armF: [40, 50], legB: [86, 88], legF: [92, 90], bob: 52, tilt: 0};

const TAU = Math.PI * 2;
export const walkPose = (t: number, cadence = 1.0, amp = 1): Pose => {
	const p = t * cadence * TAU;
	return {
		lean: 3,
		legF: [26 * amp * Math.sin(p), 8 + 28 * amp * Math.max(0, Math.sin(p - 1.3))],
		legB: [26 * amp * Math.sin(p + Math.PI), 8 + 28 * amp * Math.max(0, Math.sin(p + Math.PI - 1.3))],
		armF: [-22 * amp * Math.sin(p), 16],
		armB: [22 * amp * Math.sin(p), 16],
		bob: -5 * amp * Math.abs(Math.cos(p)),
		tilt: Math.sin(p) * 1.5,
	};
};
export const runPose = (t: number, cadence = 2.4, amp = 1, lean = 14): Pose => {
	const p = t * cadence * TAU;
	const leg = (ph: number): [number, number] => [46 * amp * Math.sin(ph), 15 + 80 * amp * Math.max(0, Math.sin(ph - 1.2)) ** 1.2];
	return {lean, legF: leg(p), legB: leg(p + Math.PI), armF: [-50 * amp * Math.sin(p), 85], armB: [50 * amp * Math.sin(p), 85], bob: -10 * amp * Math.abs(Math.cos(p)), tilt: 0};
};
/** Idle breathing so nobody ever stands perfectly still. */
export const idle = (f: number, seed = 0, base: Pose = STAND): Pose => {
	const b = Math.sin((f + seed * 17) / 22);
	return {...base, bob: base.bob + b * 1.6, tilt: base.tilt + Math.sin((f + seed * 31) / 41) * 2, armF: [base.armF[0] + b * 2, base.armF[1]], armB: [base.armB[0] - b * 2, base.armB[1]]};
};
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
	const m = (x: number, y: number) => x + (y - x) * t;
	const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
	return {lean: m(a.lean, b.lean), armB: m2(a.armB, b.armB), armF: m2(a.armF, b.armF), legB: m2(a.legB, b.legB), legF: m2(a.legF, b.legF), bob: m(a.bob, b.bob), tilt: m(a.tilt, b.tilt)};
};
export const blinkAt = (f: number, seed = 1) => {
	const period = 80 + Math.floor((Math.sin(seed * 9.1) * 0.5 + 0.5) * 70);
	return (f + seed * 37) % period < 4;
};
/** Mouth flap for a speaking character (between frames a and b). */
export const talking = (f: number, a: number, b: number) => f >= a && f < b && Math.floor((f - a) / 3) % 3 !== 2;

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (a: number) => [Math.sin(rad(a)), Math.cos(rad(a))];

const LEG1 = 50;
const LEG2 = 48;
const HIP_Y = -(LEG1 + LEG2) - 6;
const SH_Y = HIP_Y - 96;
const HEAD_R = 58;
const ARM1 = 40;
const ARM2 = 38;
const OLW = 4.5;

/** A limb with cylinder shading: dark rim, base colour, light streak on the lit side. */
const Limb: React.FC<{d: string; w: number; color: string}> = ({d, w, color}) => (
	<g strokeLinecap="round" strokeLinejoin="round" fill="none">
		<path d={d} stroke={line(color)} strokeWidth={w + OLW * 2} />
		<path d={d} stroke={shade(color, 0.16)} strokeWidth={w} />
		<path d={d} stroke={color} strokeWidth={w * 0.72} transform="translate(-1.5,-1.5)" />
		<path d={d} stroke={light(color, 0.12)} strokeWidth={w * 0.22} transform={`translate(${-w * 0.22},${-w * 0.12})`} opacity={0.7} />
	</g>
);

const Leg: React.FC<{hx: number; a: [number, number]; look: Look; back?: boolean}> = ({hx, a, look, back}) => {
	const [h, kk] = a;
	const d1 = dir(h);
	const d2 = dir(h - kk);
	const kx = hx + d1[0] * LEG1;
	const ky = HIP_Y + d1[1] * LEG1;
	const fx = kx + d2[0] * LEG2;
	const fy = ky + d2[1] * LEG2;
	const pantsLong = !look.legs || look.legs === 'pants';
	const thigh = look.legs === 'skirt' ? look.skin : look.pants;
	const shin = pantsLong ? look.pants : look.skin;
	const c = (x: string) => (back ? shade(x, 0.08) : x);
	return (
		<g>
			<Limb d={`M${hx},${HIP_Y} L${kx},${ky}`} w={28} color={c(thigh)} />
			<Limb d={`M${kx},${ky} L${fx},${fy}`} w={25} color={c(shin)} />
			<g transform={`translate(${fx},${fy}) rotate(${-(h - kk)})`}>
				<path d="M-17,-7 Q-19,13 0,13 L32,13 Q39,13 37,2 Q32,-11 13,-13 L-11,-13 Q-17,-13 -17,-7 Z" fill={lit(c(look.shoes))} stroke={line(look.shoes)} strokeWidth={OLW} strokeLinejoin="round" />
				<path d="M-16,8 L35,8" stroke={look.shoeAccent ?? shade(look.shoes, 0.25)} strokeWidth={5} strokeLinecap="round" />
				<path d="M2,-8 Q14,-10 24,-4" stroke="#fff" strokeWidth={3} opacity={0.55} fill="none" strokeLinecap="round" />
			</g>
		</g>
	);
};

const Arm: React.FC<{sx: number; a: [number, number]; look: Look; holding?: React.ReactNode; back?: boolean}> = ({sx, a, look, holding, back}) => {
	const [s, e] = a;
	const d1 = dir(s);
	const d2 = dir(s + e);
	const ex = sx + d1[0] * ARM1;
	const ey = SH_Y + 14 + d1[1] * ARM1;
	const hx = ex + d2[0] * ARM2;
	const hy = ey + d2[1] * ARM2;
	const sleeve = look.topStyle === 'tee' ? look.skin : look.top;
	const c = (x: string) => (back ? shade(x, 0.08) : x);
	return (
		<g>
			<Limb d={`M${sx},${SH_Y + 14} L${ex},${ey}`} w={22} color={c(look.topStyle === 'tee' ? look.top : sleeve)} />
			<Limb d={`M${ex},${ey} L${hx},${hy}`} w={20} color={c(sleeve)} />
			<circle cx={hx} cy={hy} r={13.5} fill={ball(c(look.skin))} stroke={line(look.skin)} strokeWidth={OLW} />
			{holding ? <g transform={`translate(${hx},${hy})`}>{holding}</g> : null}
		</g>
	);
};

const Torso: React.FC<{look: Look}> = ({look}) => {
	const st = look.topStyle ?? 'hoodie';
	const top = SH_Y - 4;
	const bot = HIP_Y + 12;
	const fl = st === 'dress' ? 26 : st === 'coat' ? 10 : 0;
	const d =
		st === 'leaf'
			? `M-34,${top + 22} Q-36,${top + 4} -18,${top + 2} L18,${top + 2} Q36,${top + 4} 34,${top + 22} L42,${bot + 6} L30,${bot - 6} L22,${bot + 12} L10,${bot - 4} L0,${bot + 14} L-10,${bot - 4} L-22,${bot + 12} L-30,${bot - 6} L-42,${bot + 6} Z`
			: `M-38,${top + 20} Q-40,${top} -18,${top} L18,${top} Q40,${top} 38,${top + 20} L${40 + fl},${bot - 8} Q${40 + fl},${bot} ${30 + fl},${bot} L${-30 - fl},${bot} Q${-40 - fl},${bot} ${-40 - fl},${bot - 8} Z`;
	const ol = line(look.top);
	return (
		<g>
			{st !== 'dress' ? <rect x={-35} y={HIP_Y - 16} width={70} height={28} rx={13} fill={lit(look.legs === 'skirt' ? look.top2 ?? look.top : look.pants)} stroke={line(look.pants)} strokeWidth={OLW} /> : null}
			<path d={d} fill={lit(look.top)} stroke={ol} strokeWidth={OLW} strokeLinejoin="round" />
			{/* folds */}
			<path d={`M-24,${bot - 14} Q-14,${bot - 30} -20,${bot - 46}`} stroke={shade(look.top, 0.14)} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
			<path d={`M26,${bot - 10} Q18,${bot - 26} 24,${bot - 40}`} stroke={shade(look.top, 0.14)} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
			<path d={`M-28,${top + 14} Q-30,${top + 40} -26,${top + 60}`} stroke={light(look.top, 0.14)} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5} />
			{st === 'hoodie' ? (
				<>
					<path d={`M-22,${bot - 34} Q0,${bot - 42} 24,${bot - 34} L22,${bot - 12} L-20,${bot - 12} Z`} fill={shade(look.top, 0.07)} stroke={ol} strokeWidth={3} opacity={0.9} />
					<path d={`M14,${top + 8} L16,${top + 38}`} stroke="#f4f1ea" strokeWidth={4} strokeLinecap="round" />
					<path d={`M27,${top + 8} L29,${top + 34}`} stroke="#f4f1ea" strokeWidth={4} strokeLinecap="round" />
				</>
			) : null}
			{st === 'cardigan' || st === 'jacket' || st === 'coat' || st === 'labcoat' as string ? (
				<>
					<path d={`M-4,${top + 2} L6,${bot} L22,${bot} L22,${top + 2} Z`} fill={lit(look.top2 ?? '#ffffff')} stroke={ol} strokeWidth={3} />
					<circle cx={0} cy={top + 34} r={3.5} fill={ol} />
					<circle cx={2} cy={top + 58} r={3.5} fill={ol} />
				</>
			) : null}
			{st === 'leaf' ? (
				<g stroke={shade(look.top, 0.2)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8}>
					<path d={`M-18,${top + 10} L-20,${bot}`} />
					<path d={`M-19,${top + 30} l-12,-8 M-19,${top + 50} l-12,-8 M-19,${top + 30} l10,-8 M-19,${top + 50} l10,-8`} />
					<path d={`M16,${top + 14} L20,${bot}`} />
					<path d={`M17,${top + 36} l-10,-8 M18,${top + 58} l-10,-8 M17,${top + 36} l12,-8 M18,${top + 58} l12,-8`} />
					<path d={`M-34,${top + 24} Q0,${top + 36} 34,${top + 24}`} stroke="#8a5a2b" strokeWidth={5} />
				</g>
			) : null}
			{st === 'shirt' ? <path d={`M-6,${top + 2} L8,${top + 22} L22,${top + 2}`} fill={lit(look.top2 ?? light(look.top, 0.2))} stroke={ol} strokeWidth={3} strokeLinejoin="round" /> : null}
			{st === 'pajamas' ? [0, 1, 2, 3].map((i) => <circle key={i} cx={-20 + (i % 2) * 30} cy={top + 20 + i * 16} r={5} fill={light(look.top, 0.25)} />) : null}
			{look.acc?.includes('vest') ? <path d={`M-38,${top + 22} L-6,${top + 4} L-2,${bot} L-30,${bot} Q-40,${bot} -40,${bot - 8} Z M38,${top + 22} L16,${top + 4} L14,${bot} L30,${bot} Q40,${bot} 40,${bot - 8} Z`} fill={lit(look.accColor ?? '#7a1f2b')} stroke={ol} strokeWidth={3} /> : null}
			{look.acc?.includes('apron') ? <path d={`M-20,${top + 22} L28,${top + 22} L32,${bot + 18} L-24,${bot + 18} Z`} fill={lit('#fbf7ef')} stroke={line('#d8d2c4')} strokeWidth={3.5} strokeLinejoin="round" /> : null}
			{look.acc?.includes('tie') ? <path d={`M10,${top + 4} L18,${top + 4} L20,${top + 52} L14,${top + 62} L8,${top + 52} Z`} fill={lit(look.accColor ?? '#d62f3a')} stroke={line(look.accColor ?? '#d62f3a')} strokeWidth={3} /> : null}
			{look.acc?.includes('shawl') ? <path d={`M-44,${top + 14} Q0,${top + 70} 44,${top + 14} L40,${top} Q0,${top + 30} -40,${top} Z`} fill={lit(look.accColor ?? '#8e3b46')} stroke={line(look.accColor ?? '#8e3b46')} strokeWidth={3.5} /> : null}
			{look.acc?.includes('scarf') ? <path d={`M-30,${top + 2} Q4,${top + 20} 34,${top + 2} L34,${top + 14} Q4,${top + 32} -30,${top + 14} Z M18,${top + 14} L26,${top + 56} L36,${top + 54} L30,${top + 12} Z`} fill={lit(look.accColor ?? '#e63946')} stroke={line(look.accColor ?? '#e63946')} strokeWidth={3} /> : null}
			{look.acc?.includes('camera') ? (
				<g transform={`translate(10,${top + 46})`}>
					<path d={`M-34,${-46} L-6,0`} stroke="#2b2b2b" strokeWidth={3} />
					<rect x={-12} y={-12} width={40} height={28} rx={6} fill={lit('#3a3f58')} stroke={line('#3a3f58')} strokeWidth={3} />
					<circle cx={8} cy={2} r={8} fill={ball('#9fb4d8')} stroke="#111" strokeWidth={2.5} />
				</g>
			) : null}
		</g>
	);
};

const HairBack: React.FC<{look: Look; R: number}> = ({look, R}) => {
	const c = look.hairColor ?? '#3a2a1e';
	const ol = line(c);
	switch (look.hair) {
		case 'long':
			return <path d={`M${-R - 8},-14 Q${-R - 20},${R + 50} ${-R + 8},${R + 78} Q${-10},${R + 92} ${R - 18},${R + 66} Q${R + 2},${R} ${R - 2},0 Z`} fill={lit(c)} stroke={ol} strokeWidth={OLW} />;
		case 'braid':
			return (
				<g>
					{[0, 1, 2, 3, 4].map((i) => (
						<ellipse key={i} cx={-R + 6 - i * 3} cy={10 + i * 26} rx={17 - i} ry={16} fill={lit(c)} stroke={ol} strokeWidth={3.5} />
					))}
				</g>
			);
		case 'bob':
			return <path d={`M${-R - 10},-12 Q${-R - 14},${R} ${-R + 16},${R + 4} L${R - 4},${R - 8} Q${R + 8},0 ${R},-18 Z`} fill={lit(c)} stroke={ol} strokeWidth={OLW} />;
		case 'bun':
			return <circle cx={-R + 2} cy={-R + 2} r={25} fill={ball(c)} stroke={ol} strokeWidth={OLW} />;
		case 'ponytail':
			return <path d={`M${-R + 4},-20 Q${-R - 50},0 ${-R - 30},${R + 30} Q${-R - 10},${R - 10} ${-R + 14},0 Z`} fill={lit(c)} stroke={ol} strokeWidth={OLW} />;
		case 'wild':
			return (
				<path
					d={Array.from({length: 15})
						.map((_, i) => {
							const a = Math.PI * (0.62 + (i / 14) * 1.5);
							const r = R * (1.28 + 0.16 * Math.sin(i * 2.7));
							const a2 = a + 0.11;
							return `${i === 0 ? 'M' : 'L'}${Math.cos(a) * r * 0.82},${Math.sin(a) * r * 0.82 + 6} L${Math.cos(a2) * r},${Math.sin(a2) * r + 6}`;
						})
						.join(' ') + ' Z'}
					fill={lit(look.hairColor ?? '#3a2a1e')}
					stroke={line(look.hairColor ?? '#3a2a1e')}
					strokeWidth={OLW}
					strokeLinejoin="round"
				/>
			);
		case 'sunhat':
			return <ellipse cx={4} cy={-R * 0.55} rx={R * 1.75} ry={R * 0.42} fill={lit(look.accColor ?? '#f2d27a')} stroke={line(look.accColor ?? '#f2d27a')} strokeWidth={OLW} />;
		default:
			return null;
	}
};

const HairFront: React.FC<{look: Look; R: number}> = ({look, R}) => {
	const c = look.hairColor ?? '#3a2a1e';
	const ol = line(c);
	const sheen = (d: string) => <path d={d} stroke={light(c, 0.3)} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />;
	switch (look.hair) {
		case 'tuft':
			return (
				<g>
					<path d={`M-8,${-R + 4} Q-16,${-R - 32} 10,${-R - 36} Q0,${-R - 21} 19,${-R - 19} Q8,${-R - 8} 10,${-R + 4}`} fill={lit(c)} stroke={ol} strokeWidth={OLW} strokeLinejoin="round" />
					{sheen(`M-4,${-R - 14} Q0,${-R - 26} 6,${-R - 30}`)}
				</g>
			);
		case 'spiky':
			return <path d={`M${-R + 2},-14 L${-R - 10},${-R + 14} L${-R + 24},${-R + 2} L-10,${-R - 24} L10,${-R - 4} L30,${-R - 20} L36,${-R + 8} L${R + 8},${-R + 10} L${R - 4},-10 Q0,${-R - 6} ${-R + 2},-14 Z`} fill={lit(c)} stroke={ol} strokeWidth={OLW} strokeLinejoin="round" />;
		case 'short':
		case 'curly':
		case 'bob':
		case 'long':
		case 'bun':
		case 'braid':
		case 'ponytail': {
			const curls = look.hair === 'curly';
			const fringe = look.hair === 'bob' || look.hair === 'long' || look.hair === 'braid' || look.hair === 'ponytail';
			const d = curls
				? `M${-R - 6},6 Q${-R - 18},${-R} -10,${-R - 14} Q22,${-R - 24} ${R - 2},${-R + 6} Q${R + 12},-6 ${R - 2},-6 Q${R - 22},${-R + 20} 0,${-R + 22} Q${-R + 14},${-R + 30} ${-R + 10},6 Z`
				: fringe
					? `M${-R - 4},12 Q${-R - 8},${-R - 8} 2,${-R - 10} Q${R + 8},${-R - 6} ${R + 4},-2 Q${R - 6},${-R + 8} ${R - 16},${-R + 26} Q20,${-R + 14} 8,${-R + 30} Q-6,${-R + 16} -22,${-R + 30} Q${-R + 16},${-R + 26} ${-R + 10},14 Z`
					: `M${-R - 2},8 Q${-R - 6},${-R - 6} 0,${-R - 9} Q${R + 6},${-R - 5} ${R + 2},-8 Q${R - 10},${-R + 18} 14,${-R + 25} Q${-R + 20},${-R + 30} ${-R + 12},10 Z`;
			return (
				<g>
					<path d={d} fill={lit(c)} stroke={ol} strokeWidth={OLW} strokeLinejoin="round" />
					{sheen(`M${-R * 0.55},${-R * 0.62} Q${-R * 0.1},${-R * 0.95} ${R * 0.35},${-R * 0.85}`)}
				</g>
			);
		}
		case 'slick':
			return <path d={`M${-R - 2},0 Q${-R},${-R - 10} 6,${-R - 6} Q${R + 14},${-R + 4} ${R + 4},-14 Q${R - 30},${-R + 14} ${-R + 14},${-R + 30} Z`} fill={lit(c)} stroke={ol} strokeWidth={OLW} />;
		case 'cap': {
			const cc = look.accColor ?? '#2f6fe0';
			return (
				<>
					<path d={`M${-R + 2},-16 Q${-R + 2},${-R - 6} 0,${-R - 6} Q${R - 2},${-R - 6} ${R - 2},-16 Z`} fill={lit(cc)} stroke={line(cc)} strokeWidth={OLW} />
					<path d={`M${R - 18},-18 L${R + 38},-14 Q${R + 42},-6 ${R + 30},-6 L${R - 18},-8 Z`} fill={lit(shade(cc, 0.05))} stroke={line(cc)} strokeWidth={OLW} strokeLinejoin="round" />
				</>
			);
		}
		case 'sunhat': {
			const cc = look.accColor ?? '#f2d27a';
			return (
				<>
					<path d={`M${-R + 4},${-R * 0.5} Q${-R + 6},${-R - 34} 4,${-R - 34} Q${R - 2},${-R - 34} ${R - 4},${-R * 0.5} Z`} fill={lit(cc)} stroke={line(cc)} strokeWidth={OLW} />
					<path d={`M${-R + 6},${-R * 0.58} Q4,${-R * 0.5} ${R - 6},${-R * 0.58}`} stroke="#e63946" strokeWidth={8} fill="none" />
					<path d={`M${-R * 1.7},${-R * 0.52} Q4,${-R * 0.2} ${R * 1.75},${-R * 0.52}`} stroke={line(cc)} strokeWidth={OLW} fill="none" />
				</>
			);
		}
		case 'shepherd': {
			const cc = look.accColor ?? '#5b4636';
			return (
				<>
					<ellipse cx={4} cy={-R * 0.62} rx={R * 1.35} ry={R * 0.3} fill={lit(cc)} stroke={line(cc)} strokeWidth={OLW} />
					<path d={`M${-R * 0.62},${-R * 0.66} Q${-R * 0.6},${-R * 1.5} 4,${-R * 1.48} Q${R * 0.66},${-R * 1.5} ${R * 0.66},${-R * 0.66} Z`} fill={lit(cc)} stroke={line(cc)} strokeWidth={OLW} />
				</>
			);
		}
		case 'bald':
			return <path d={`M${-R + 4},-4 Q${-R - 8},-30 ${-R + 14},-36`} stroke={lit(c)} strokeWidth={12} strokeLinecap="round" fill="none" />;
		case 'wild':
			return (
				<g>
					<path d={`M${-R - 6},14 L${-R - 14},${-R * 0.3} L${-R + 6},${-R * 0.55} L${-R * 0.5},${-R - 22} L${-R * 0.15},${-R + 2} L${R * 0.1},${-R - 26} L${R * 0.3},${-R + 8} L${R * 0.62},${-R - 14} L${R * 0.6},${-R + 22} L${R + 14},${-R * 0.45} L${R - 2},-4 Q${R - 14},${-R + 24} ${R * 0.35},${-R + 26} L${R * 0.12},${-R + 40} L0,${-R + 24} L${-R * 0.28},${-R + 38} L${-R * 0.42},${-R + 22} Q${-R + 14},${-R + 34} ${-R + 10},16 Z`} fill={lit(c)} stroke={ol} strokeWidth={OLW} strokeLinejoin="round" />
					{sheen(`M${-R * 0.55},${-R * 0.62} Q${-R * 0.1},${-R * 0.95} ${R * 0.35},${-R * 0.85}`)}
					<path d={`M${R * 0.3},${-R - 4} l10,-10 l4,8 Z`} fill="#4f9a3a" stroke="#1e3d16" strokeWidth={2.5} />
				</g>
			);
		case 'baby':
			return <path d={`M-6,${-R + 2} Q2,${-R - 22} 14,${-R - 14} Q4,${-R - 10} 6,${-R + 2}`} fill={lit(c)} stroke={ol} strokeWidth={3.5} />;
		default:
			return null;
	}
};

const Face: React.FC<{expr: Expr; look: Look; blink: boolean; eyeX: number; eyeY: number; talk: boolean}> = ({expr, look, blink, eyeX, eyeY, talk}) => {
	const k = line(look.skin);
	const ink = '#24162e';
	const fx = 14;
	const ex1 = fx - 21;
	const ex2 = fx + 23;
	const ey = 0;
	const iris = look.eye ?? '#6b3d24';
	const closed = blink || expr === 'sleep' || expr === 'happy';
	const lashes = look.acc?.includes('lashes');
	const eyes = () => {
		if (expr === 'dizzy')
			return [ex1, ex2].map((x, i) => <path key={i} d={`M${x - 9},${ey - 9} L${x + 9},${ey + 9} M${x + 9},${ey - 9} L${x - 9},${ey + 9}`} stroke={ink} strokeWidth={5} strokeLinecap="round" />);
		if (closed) {
			const up = expr === 'happy';
			return [ex1, ex2].map((x, i) => (
				<path key={i} d={up ? `M${x - 11},${ey + 4} Q${x},${ey - 11} ${x + 11},${ey + 4}` : `M${x - 11},${ey} Q${x},${ey + 8} ${x + 11},${ey}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
			));
		}
		const big = expr === 'shock' || expr === 'scream';
		const rx = big ? 14 : 12;
		const ry = big ? 18 : 16;
		const ir = big ? 7.5 : 9.5;
		const lid = expr === 'smug' || expr === 'determined' || expr === 'angry' || expr === 'soft';
		return [ex1, ex2].map((x, i) => {
			const px = x + 1.5 + eyeX * 4;
			const py = ey + 2 + eyeY * 4;
			return (
				<g key={i}>
					<ellipse cx={x} cy={ey} rx={rx} ry={ry} fill="#fdfcff" />
					<clipPath id={`eyeclip${i}_${rx}`}>
						<ellipse cx={x} cy={ey} rx={rx} ry={ry} />
					</clipPath>
					<g clipPath={`url(#eyeclip${i}_${rx})`}>
						<circle cx={px} cy={py} r={ir} fill={ball(iris)} />
						<circle cx={px} cy={py + 1} r={ir * 0.5} fill={ink} />
						<path d={`M${x - rx},${ey - ry * 0.2} Q${x},${ey - ry * 1.3} ${x + rx},${ey - ry * 0.2} L${x + rx},${ey - ry - 4} L${x - rx},${ey - ry - 4} Z`} fill="#1a1030" opacity={0.18} />
					</g>
					<circle cx={px + ir * 0.4} cy={py - ir * 0.45} r={ir * 0.36} fill="#fff" />
					<circle cx={px - ir * 0.35} cy={py + ir * 0.45} r={ir * 0.16} fill="#fff" opacity={0.9} />
					<path d={`M${x - rx - 1},${ey - 4} Q${x},${ey - ry - 7} ${x + rx + 2},${ey - 6}`} stroke={ink} strokeWidth={lashes ? 5.5 : 4.5} fill="none" strokeLinecap="round" />
					{lashes ? <path d={`M${x + rx},${ey - 8} l7,-6`} stroke={ink} strokeWidth={4} strokeLinecap="round" /> : null}
					{lid ? <path d={`M${x - rx - 2},${ey - 2} Q${x},${ey - ry - 8} ${x + rx + 2},${ey - 2} Z`} fill={look.skin} stroke={ink} strokeWidth={4} strokeLinejoin="round" /> : null}
				</g>
			);
		});
	};
	const brows = () => {
		const by = ey - 27;
		const c = look.hairColor && look.hair !== 'bald' ? shade(look.hairColor, 0.1) : ink;
		const sw = 5;
		const p = (d: string, i: number) => <path key={i} d={d} stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round" />;
		switch (expr) {
			case 'angry':
			case 'determined':
				return [p(`M${ex1 - 12},${by - 4} L${ex1 + 10},${by + 6}`, 0), p(`M${ex2 - 10},${by + 6} L${ex2 + 12},${by - 4}`, 1)];
			case 'worried':
			case 'sad':
			case 'tearful':
				return [p(`M${ex1 - 12},${by + 4} L${ex1 + 8},${by - 4}`, 0), p(`M${ex2 - 8},${by - 4} L${ex2 + 12},${by + 4}`, 1)];
			case 'shock':
			case 'scream':
				return [p(`M${ex1 - 12},${by - 8} Q${ex1},${by - 18} ${ex1 + 10},${by - 10}`, 0), p(`M${ex2 - 10},${by - 10} Q${ex2},${by - 18} ${ex2 + 12},${by - 8}`, 1)];
			case 'smug':
			case 'think':
				return [p(`M${ex1 - 12},${by + 2} L${ex1 + 10},${by + 2}`, 0), p(`M${ex2 - 10},${by - 4} Q${ex2},${by - 14} ${ex2 + 12},${by - 6}`, 1)];
			default:
				return [p(`M${ex1 - 10},${by} Q${ex1},${by - 6} ${ex1 + 10},${by}`, 0), p(`M${ex2 - 10},${by} Q${ex2},${by - 6} ${ex2 + 10},${by}`, 1)];
		}
	};
	const my = 30;
	const mx = fx + 3;
	const open = (w: number, h: number) => (
		<g>
			<path d={`M${mx - w},${my - 4} Q${mx},${my} ${mx + w},${my - 4} Q${mx + w * 0.8},${my + h} ${mx},${my + h} Q${mx - w * 0.8},${my + h} ${mx - w},${my - 4} Z`} fill="#6e1f33" stroke={ink} strokeWidth={4} strokeLinejoin="round" />
			<path d={`M${mx - w * 0.5},${my + h * 0.75} Q${mx},${my + h * 0.45} ${mx + w * 0.5},${my + h * 0.75}`} fill="#ff7b8f" />
			<path d={`M${mx - w * 0.75},${my - 2} L${mx + w * 0.75},${my - 2}`} stroke="#fff" strokeWidth={4} />
		</g>
	);
	const mouth = () => {
		if (talk && expr !== 'scream' && expr !== 'shock') return open(12, 14);
		switch (expr) {
			case 'smile':
			case 'soft':
				return <path d={`M${mx - 13},${my - 2} Q${mx},${my + 11} ${mx + 13},${my - 2}`} stroke={ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
			case 'grin':
			case 'happy':
				return open(17, 20);
			case 'shock':
				return <ellipse cx={mx} cy={my + 5} rx={9} ry={12} fill="#6e1f33" stroke={ink} strokeWidth={4} />;
			case 'scream':
				return open(16, 26);
			case 'smug':
				return <path d={`M${mx - 12},${my + 2} Q${mx + 4},${my + 6} ${mx + 16},${my - 6}`} stroke={ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
			case 'worried':
			case 'sad':
			case 'tearful':
			case 'dizzy':
				return <path d={`M${mx - 12},${my + 6} Q${mx - 5},${my - 1} ${mx},${my + 4} Q${mx + 5},${my - 1} ${mx + 12},${my + 4}`} stroke={ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
			case 'angry':
				return <path d={`M${mx - 12},${my + 6} Q${mx},${my - 4} ${mx + 12},${my + 6}`} stroke={ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
			case 'determined':
				return <path d={`M${mx - 12},${my + 2} L${mx + 12},${my}`} stroke={ink} strokeWidth={5} strokeLinecap="round" />;
			case 'sleep':
				return <ellipse cx={mx} cy={my + 2} rx={5} ry={6} fill="#6e1f33" stroke={ink} strokeWidth={3} />;
			case 'think':
				return <path d={`M${mx - 8},${my + 2} L${mx + 10},${my}`} stroke={ink} strokeWidth={4.5} strokeLinecap="round" />;
			default:
				return <path d={`M${mx - 9},${my} Q${mx},${my + 5} ${mx + 9},${my}`} stroke={ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
		}
	};
	const blush = look.acc?.includes('blush') || expr === 'happy' || expr === 'soft';
	return (
		<g>
			{blush ? (
				<>
					<ellipse cx={ex1 - 8} cy={ey + 22} rx={12} ry={6.5} fill="#ff6f91" opacity={0.42} />
					<ellipse cx={ex2 + 8} cy={ey + 22} rx={12} ry={6.5} fill="#ff6f91" opacity={0.42} />
				</>
			) : null}
			{look.acc?.includes('tigerpaint') ? (
				<g stroke="#3a2418" strokeWidth={4.5} strokeLinecap="round" opacity={0.8}>
					<path d={`M${ex1 - 26},${ey + 12} l14,4 M${ex1 - 27},${ey + 22} l14,1 M${ex1 - 24},${ey + 32} l13,-3`} />
					<path d={`M${ex2 + 26},${ey + 12} l-12,4 M${ex2 + 27},${ey + 22} l-12,1`} />
				</g>
			) : null}
			{look.acc?.includes('smudge') ? <ellipse cx={ex2 + 12} cy={ey + 30} rx={9} ry={5} fill="#7a5233" opacity={0.45} /> : null}
			{eyes()}
			{brows()}
			<path d={`M${mx + 4},${my - 16} q5,5 -1,8`} stroke={shade(look.skin, 0.16)} strokeWidth={3.5} fill="none" strokeLinecap="round" />
			{mouth()}
			{expr === 'tearful' ? <path d={`M${ex2 + 6},${ey + 14} q4,12 0,18 q-5,-6 0,-18`} fill="#9fdcff" stroke={ink} strokeWidth={2} /> : null}
			{look.acc?.includes('mustache') ? <path d={`M${mx - 22},${my - 8} Q${mx - 10},${my - 18} ${mx},${my - 10} Q${mx + 10},${my - 18} ${mx + 22},${my - 8} Q${mx + 10},${my - 2} ${mx},${my - 6} Q${mx - 10},${my - 2} ${mx - 22},${my - 8} Z`} fill={lit(look.hairColor ?? '#4a3020')} stroke={k} strokeWidth={3} /> : null}
			{look.acc?.includes('beard') ? <path d={`M${-HEAD_R + 14},10 Q${-HEAD_R + 20},${HEAD_R + 8} ${mx},${HEAD_R + 14} Q${HEAD_R},${HEAD_R} ${HEAD_R - 6},16 Q${mx + 10},${my + 22} ${mx},${my + 20} Q${mx - 14},${my + 22} ${-HEAD_R + 14},10 Z`} fill={lit(look.hairColor ?? '#4a3020')} stroke={line(look.hairColor ?? '#4a3020')} strokeWidth={3.5} /> : null}
			{look.acc?.includes('glasses') ? (
				<g fill="rgba(220,240,255,0.18)" stroke="#2a2440" strokeWidth={3.5}>
					<rect x={ex1 - 18} y={ey - 15} width={36} height={30} rx={11} />
					<rect x={ex2 - 18} y={ey - 15} width={36} height={30} rx={11} />
					<path d={`M${ex1 + 18},${ey} L${ex2 - 18},${ey}`} />
					<path d={`M${ex1 - 10},${ey - 8} l8,0`} stroke="#fff" strokeWidth={3} opacity={0.8} />
				</g>
			) : null}
			{look.acc?.includes('shades') ? (
				<path d={`M${ex1 - 20},${ey - 12} L${ex2 + 20},${ey - 12} L${ex2 + 16},${ey + 8} Q${ex2},${ey + 14} ${(ex1 + ex2) / 2 + 4},${ey + 2} Q${ex1},${ey + 14} ${ex1 - 16},${ey + 8} Z`} fill="#15121f" stroke="#000" strokeWidth={3} />
			) : null}
		</g>
	);
};

export type PersonProps = {
	x: number;
	y: number;
	s?: number;
	flip?: boolean;
	look: Look;
	pose?: Pose;
	expr?: Expr;
	blink?: boolean;
	eyeX?: number;
	eyeY?: number;
	rot?: number;
	talk?: boolean;
	holdF?: React.ReactNode;
	holdB?: React.ReactNode;
	headOnly?: boolean;
	noShadow?: boolean;
	/** rim light colour on the back edge (e.g. warm window light) */
	rim?: string;
};

export const Person: React.FC<PersonProps> = ({x, y, s = 1, flip = false, look, pose = STAND, expr = 'neutral', blink = false, eyeX = 0, eyeY = 0, rot = 0, talk = false, holdF, holdB, headOnly, noShadow, rim}) => {
	const R = HEAD_R * (look.headScale ?? 1);
	const HEAD_Y = SH_Y - R + 10;
	const backpack = look.acc?.includes('backpack');
	const headBackInner = (
		<>
			{look.topStyle === 'hoodie' || !look.topStyle ? <path d={`M${-R + 4},22 Q${-R - 6},${R + 12} 0,${R + 14} Q${R},${R + 10} ${R - 10},32`} fill={lit(shade(look.top, 0.06))} stroke={line(look.top)} strokeWidth={OLW} /> : null}
			<HairBack look={look} R={R} />
		</>
	);
	const headBack = <g transform={`translate(6,${HEAD_Y}) rotate(${pose.tilt})`}>{headBackInner}</g>;
	const head = (
		<g transform={`translate(6,${headOnly ? 0 : HEAD_Y}) rotate(${pose.tilt})`}>
			{headOnly ? headBackInner : null}
			<ellipse cx={4} cy={R * 0.92} rx={R * 0.5} ry={R * 0.16} fill="#1a0f30" opacity={0.18} />
			<circle r={R} fill={ball(look.skin)} stroke={line(look.skin)} strokeWidth={OLW} />
			{rim ? <path d={`M${-R * 0.86},${-R * 0.5} A${R},${R} 0 0 0 ${-R * 0.5},${R * 0.86}`} stroke={rim} strokeWidth={5} fill="none" opacity={0.85} strokeLinecap="round" /> : null}
			<ellipse cx={-R + 6} cy={8} rx={10} ry={14} fill={ball(look.skin)} stroke={line(look.skin)} strokeWidth={3.5} />
			<path d={`M${-R + 4},4 q4,4 0,10`} stroke={shade(look.skin, 0.15)} strokeWidth={3} fill="none" />
			<HairFront look={look} R={R} />
			{look.acc?.includes('bow') ? (
				<g transform={`translate(${-18},${-R + 4})`}>
					<path d="M0,0 L-22,-14 L-22,14 Z M0,0 L22,-14 L22,14 Z" fill={lit(look.accColor ?? '#ff4f9a')} stroke={line(look.accColor ?? '#ff4f9a')} strokeWidth={3.5} strokeLinejoin="round" />
					<circle r={7} fill={ball(look.accColor ?? '#ff4f9a')} />
				</g>
			) : null}
			{look.acc?.includes('earring') ? <circle cx={-R + 6} cy={26} r={5} fill={ball('#ffd23f')} /> : null}
			<Face expr={expr} look={look} blink={blink} eyeX={eyeX} eyeY={eyeY} talk={talk} />
			<path d={`M${-R * 0.55},${-R * 0.55} A${R * 0.8},${R * 0.8} 0 0 1 ${-R * 0.05},${-R * 0.82}`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.35} strokeLinecap="round" />
		</g>
	);
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${(flip ? -1 : 1) * s},${s})`}>
			{!noShadow && !headOnly ? <ellipse cx={0} cy={2} rx={78} ry={15} fill={SOFT()} /> : null}
			{headOnly ? (
				head
			) : (
				<g transform={`translate(0,${pose.bob})`}>
					<g transform={`rotate(${pose.lean} 0 ${HIP_Y})`}>
						<Arm sx={-19} a={pose.armB} look={look} holding={holdB} back />
						{backpack ? (
							<g>
								<rect x={-66} y={SH_Y + 8} width={38} height={72} rx={13} fill={lit(look.accColor ?? '#ffc23a')} stroke={line(look.accColor ?? '#ffc23a')} strokeWidth={OLW} />
								<rect x={-62} y={SH_Y + 44} width={30} height={22} rx={7} fill={shade(look.accColor ?? '#ffc23a', 0.08)} stroke={line(look.accColor ?? '#ffc23a')} strokeWidth={3} />
							</g>
						) : null}
					</g>
					<g transform={`rotate(${pose.lean} 0 ${HIP_Y})`}>{headBack}</g>
					<Leg hx={-7} a={pose.legB} look={look} back />
					<g transform={`rotate(${pose.lean} 0 ${HIP_Y})`}>
						<Torso look={look} />
						{backpack ? <path d={`M-31,${SH_Y + 6} Q-9,${SH_Y + 38} -15,${SH_Y + 72}`} stroke={shade(look.accColor ?? '#ffc23a', 0.3)} strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
					</g>
					<Leg hx={9} a={pose.legF} look={look} />
					<g transform={`rotate(${pose.lean} 0 ${HIP_Y})`}>
						{head}
						<Arm sx={21} a={pose.armF} look={look} holding={holdF} />
					</g>
				</g>
			)}
		</g>
	);
};

export const HEAD_CENTER_Y = SH_Y - HEAD_R + 10;
