// Chibi cartoon character rig: big round head, bean torso, thick outlined limbs.
// Local space: feet at y = 0, facing +x, ~300 px tall at s = 1.
import React from 'react';
import {INK, OL} from '../core';

export type Expr =
	| 'neutral' | 'smile' | 'grin' | 'shock' | 'smug' | 'worried' | 'sleep' | 'determined'
	| 'happy' | 'angry' | 'wind' | 'sad' | 'think' | 'scream' | 'chew';
export type Hair =
	| 'none' | 'tuft' | 'bob' | 'pigtails' | 'spiky' | 'cap' | 'police' | 'bald' | 'slick' | 'bun' | 'long' | 'curly' | 'short';
export type Acc =
	| 'backpack' | 'whistle' | 'glasses' | 'shades' | 'mustache' | 'apron' | 'tie' | 'badge' | 'headband' | 'hairnet' | 'bow' | 'blush';

export type Look = {
	skin: string;
	hair: Hair;
	hairColor?: string;
	top: string; // shirt / hoodie colour
	topStyle?: 'hoodie' | 'shirt' | 'tank' | 'jacket' | 'dress' | 'uniform';
	pants: string;
	legs?: 'pants' | 'shorts' | 'skirt';
	shoes: string;
	shoeAccent?: string;
	acc?: Acc[];
	accColor?: string;
};

export type Pose = {
	lean: number; // degrees, forward
	armB: [number, number]; // shoulder, elbow (deg)
	armF: [number, number];
	legB: [number, number]; // hip, knee (deg)
	legF: [number, number];
	bob: number; // px, negative = up
	tilt: number; // head tilt deg
};

export const STAND: Pose = {lean: 0, armB: [-6, 10], armF: [6, 10], legB: [-4, 2], legF: [4, 2], bob: 0, tilt: 0};

const TAU = Math.PI * 2;
/** Run cycle. t in seconds, cadence = strides per second. */
export const runPose = (t: number, cadence = 2.6, amp = 1, lean = 14): Pose => {
	const p = t * cadence * TAU;
	const leg = (ph: number): [number, number] => {
		const s = Math.sin(ph);
		const hip = 48 * amp * s;
		const knee = 15 + 85 * amp * Math.max(0, Math.sin(ph - 1.2)) ** 1.2;
		return [hip, knee];
	};
	return {
		lean,
		legF: leg(p),
		legB: leg(p + Math.PI),
		armF: [-52 * amp * Math.sin(p), 85],
		armB: [52 * amp * Math.sin(p), 85],
		bob: -10 * amp * Math.abs(Math.cos(p)),
		tilt: 0,
	};
};
/** Walk cycle. */
export const walkPose = (t: number, cadence = 1.0): Pose => {
	const p = t * cadence * TAU;
	return {
		lean: 3,
		legF: [24 * Math.sin(p), 10 + 25 * Math.max(0, Math.sin(p - 1.3))],
		legB: [24 * Math.sin(p + Math.PI), 10 + 25 * Math.max(0, Math.sin(p + Math.PI - 1.3))],
		armF: [-20 * Math.sin(p), 18],
		armB: [20 * Math.sin(p), 18],
		bob: -5 * Math.abs(Math.cos(p)),
		tilt: 0,
	};
};
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
	const m = (x: number, y: number) => x + (y - x) * t;
	const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
	return {
		lean: m(a.lean, b.lean), armB: m2(a.armB, b.armB), armF: m2(a.armF, b.armF),
		legB: m2(a.legB, b.legB), legF: m2(a.legF, b.legF), bob: m(a.bob, b.bob), tilt: m(a.tilt, b.tilt),
	};
};

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (a: number) => [Math.sin(rad(a)), Math.cos(rad(a))];

const LEG1 = 44;
const LEG2 = 44;
const HIP_Y = -(LEG1 + LEG2) - 6;
const SH_Y = HIP_Y - 84;
const HEAD_R = 62;
const HEAD_Y = SH_Y - HEAD_R + 8;
const ARM1 = 36;
const ARM2 = 34;

const Stroke: React.FC<{d: string; w: number; color: string}> = ({d, w, color}) => (
	<>
		<path d={d} stroke={INK} strokeWidth={w + OL * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
		<path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
	</>
);

const Leg: React.FC<{hx: number; a: [number, number]; look: Look; blur?: boolean}> = ({hx, a, look}) => {
	const [h, k] = a;
	const d1 = dir(h);
	const d2 = dir(h - k);
	const kx = hx + d1[0] * LEG1;
	const ky = HIP_Y + d1[1] * LEG1;
	const fx = kx + d2[0] * LEG2;
	const fy = ky + d2[1] * LEG2;
	const shin = look.legs === 'pants' || !look.legs ? look.pants : look.skin;
	const thigh = look.legs === 'skirt' ? look.skin : look.pants;
	const shoeRot = -(h - k);
	return (
		<g>
			<Stroke d={`M${hx},${HIP_Y} L${kx},${ky}`} w={27} color={thigh} />
			<Stroke d={`M${kx},${ky} L${fx},${fy}`} w={24} color={shin} />
			{look.legs === 'shorts' || look.legs === 'skirt' ? null : (
				<path d={`M${kx},${ky} L${fx},${fy}`} stroke={shin} strokeWidth={24} strokeLinecap="round" />
			)}
			<g transform={`translate(${fx},${fy}) rotate(${shoeRot})`}>
				<path d="M-16,-6 Q-18,12 0,12 L30,12 Q36,12 34,2 Q30,-10 12,-12 L-10,-12 Q-16,-12 -16,-6 Z" fill={look.shoes} stroke={INK} strokeWidth={OL - 1} strokeLinejoin="round" />
				{look.shoeAccent ? <path d="M-8,4 L26,4" stroke={look.shoeAccent} strokeWidth={5} strokeLinecap="round" /> : null}
			</g>
		</g>
	);
};

const Arm: React.FC<{sx: number; a: [number, number]; look: Look; holding?: React.ReactNode}> = ({sx, a, look, holding}) => {
	const [s, e] = a;
	const d1 = dir(s);
	const d2 = dir(s + e);
	const ex = sx + d1[0] * ARM1;
	const ey = SH_Y + 12 + d1[1] * ARM1;
	const hx = ex + d2[0] * ARM2;
	const hy = ey + d2[1] * ARM2;
	const sleeve = look.topStyle === 'tank' || look.topStyle === 'dress' ? look.skin : look.top;
	return (
		<g>
			<Stroke d={`M${sx},${SH_Y + 12} L${ex},${ey} L${hx},${hy}`} w={21} color={sleeve} />
			<circle cx={hx} cy={hy} r={14} fill={look.skin} stroke={INK} strokeWidth={OL - 1} />
			{holding ? <g transform={`translate(${hx},${hy})`}>{holding}</g> : null}
		</g>
	);
};

const Torso: React.FC<{look: Look}> = ({look}) => {
	const st = look.topStyle ?? 'hoodie';
	const top = SH_Y - 2;
	const bot = HIP_Y + 10;
	const flare = st === 'dress' ? 22 : 0;
	const d = `M-36,${top + 18} Q-38,${top} -18,${top} L18,${top} Q38,${top} 36,${top + 18} L${38 + flare},${bot - 8} Q${38 + flare},${bot} ${28 + flare},${bot} L${-28 - flare},${bot} Q${-38 - flare},${bot} ${-38 - flare},${bot - 8} Z`;
	return (
		<g>
			{/* hips / pants block */}
			{st !== 'dress' ? <rect x={-34} y={HIP_Y - 14} width={68} height={26} rx={12} fill={look.legs === 'skirt' ? look.top : look.pants} stroke={INK} strokeWidth={OL} /> : null}
			<path d={d} fill={look.top} stroke={INK} strokeWidth={OL} strokeLinejoin="round" />
			{st === 'hoodie' ? (
				<>
					<path d={`M-20,${bot - 30} Q0,${bot - 38} 22,${bot - 30} L20,${bot - 12} L-18,${bot - 12} Z`} fill="rgba(0,0,0,0.12)" stroke={INK} strokeWidth={4} />
					<path d={`M2,${top + 4} L2,${bot - 40}`} stroke="rgba(255,255,255,0.85)" strokeWidth={4} />
					<path d={`M14,${top + 8} L16,${top + 34}`} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
					<path d={`M26,${top + 8} L28,${top + 30}`} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
				</>
			) : null}
			{st === 'jacket' || st === 'uniform' ? (
				<>
					<path d={`M8,${top + 2} L8,${bot}`} stroke={INK} strokeWidth={4} />
					<circle cx={16} cy={top + 30} r={3.5} fill={INK} />
					<circle cx={16} cy={top + 52} r={3.5} fill={INK} />
				</>
			) : null}
			{st === 'tank' ? <path d={`M-14,${top} Q4,${top + 22} 22,${top}`} fill={look.skin} stroke={INK} strokeWidth={4} /> : null}
			{look.acc?.includes('apron') ? (
				<path d={`M-18,${top + 18} L26,${top + 18} L30,${bot + 14} L-22,${bot + 14} Z`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			) : null}
			{look.acc?.includes('tie') ? <path d={`M10,${top + 2} L18,${top + 2} L20,${top + 50} L14,${top + 60} L8,${top + 50} Z`} fill={look.accColor ?? '#d62f3a'} stroke={INK} strokeWidth={4} /> : null}
			{look.acc?.includes('badge') ? <polygon points={starPts(22, top + 26, 11, 5)} fill="#ffd23f" stroke={INK} strokeWidth={3.5} /> : null}
			{look.acc?.includes('whistle') ? (
				<>
					<path d={`M-10,${top} Q6,${top + 40} 20,${top}`} stroke="#e8e8e8" strokeWidth={3} fill="none" />
					<rect x={0} y={top + 28} width={18} height={11} rx={4} fill="#c9ced8" stroke={INK} strokeWidth={3} />
				</>
			) : null}
		</g>
	);
};

export const starPts = (cx: number, cy: number, r: number, n = 5, inner = 0.45) => {
	const pts: string[] = [];
	for (let i = 0; i < n * 2; i++) {
		const a = (i * Math.PI) / n - Math.PI / 2;
		const rr = i % 2 === 0 ? r : r * inner;
		pts.push(`${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`);
	}
	return pts.join(' ');
};

const HairBack: React.FC<{look: Look}> = ({look}) => {
	const c = look.hairColor ?? '#3a2a1e';
	const R = HEAD_R;
	switch (look.hair) {
		case 'long':
			return <path d={`M${-R - 6},-10 Q${-R - 14},${R + 40} ${-R + 10},${R + 60} L${R - 30},${R + 50} Q${R - 10},${R} ${R - 6},0 Z`} fill={c} stroke={INK} strokeWidth={OL} />;
		case 'pigtails':
			return (
				<>
					<ellipse cx={-R - 14} cy={-6} rx={22} ry={34} fill={c} stroke={INK} strokeWidth={OL} transform={`rotate(25 ${-R - 14} -6)`} />
					<ellipse cx={R - 2} cy={-30} rx={18} ry={28} fill={c} stroke={INK} strokeWidth={OL} transform={`rotate(-30 ${R - 2} -30)`} />
				</>
			);
		case 'bob':
			return <path d={`M${-R - 8},-10 Q${-R - 12},${R - 4} ${-R + 18},${R - 2} L${R - 6},${R - 10} Q${R + 6},0 ${R},-16 Z`} fill={c} stroke={INK} strokeWidth={OL} />;
		case 'bun':
			return <circle cx={-R + 4} cy={-R + 6} r={26} fill={c} stroke={INK} strokeWidth={OL} />;
		default:
			return null;
	}
};

const HairFront: React.FC<{look: Look}> = ({look}) => {
	const c = look.hairColor ?? '#3a2a1e';
	const R = HEAD_R;
	const sw = OL;
	switch (look.hair) {
		case 'tuft':
			return <path d={`M-6,${-R + 4} Q-14,${-R - 30} 10,${-R - 34} Q0,${-R - 20} 18,${-R - 18} Q8,${-R - 8} 10,${-R + 4}`} fill={c} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
		case 'spiky':
			return <path d={`M${-R + 2},-14 L${-R - 10},${-R + 14} L${-R + 24},${-R + 2} L-10,${-R - 26} L10,${-R - 4} L30,${-R - 22} L36,${-R + 8} L${R + 10},${-R + 10} L${R - 4},-10 Q0,${-R - 6} ${-R + 2},-14 Z`} fill={c} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
		case 'short':
		case 'curly':
		case 'bob':
		case 'long':
		case 'pigtails':
		case 'bun': {
			const curls = look.hair === 'curly';
			return (
				<path
					d={
						curls
							? `M${-R - 4},4 Q${-R - 16},${-R} -10,${-R - 12} Q20,${-R - 22} ${R - 4},${-R + 6} Q${R + 10},-6 ${R - 4},-6 Q${R - 24},${-R + 20} 0,${-R + 22} Q${-R + 14},${-R + 30} ${-R + 10},6 Z`
							: `M${-R - 2},8 Q${-R - 6},${-R - 6} 0,${-R - 8} Q${R + 6},${-R - 4} ${R + 2},-8 Q${R - 10},${-R + 18} 14,${-R + 26} Q${-R + 20},${-R + 30} ${-R + 12},10 Z`
					}
					fill={c}
					stroke={INK}
					strokeWidth={sw}
					strokeLinejoin="round"
				/>
			);
		}
		case 'slick':
			return <path d={`M${-R - 2},0 Q${-R},${-R - 10} 6,${-R - 6} Q${R + 14},${-R + 4} ${R + 4},-14 Q${R - 30},${-R + 14} ${-R + 14},${-R + 30} Z`} fill={c} stroke={INK} strokeWidth={sw} />;
		case 'cap':
			return (
				<>
					<path d={`M${-R + 2},-16 Q${-R + 2},${-R - 6} 0,${-R - 6} Q${R - 2},${-R - 6} ${R - 2},-16 Z`} fill={look.accColor ?? '#2f6fe0'} stroke={INK} strokeWidth={sw} />
					<path d={`M${R - 18},-18 L${R + 38},-14 Q${R + 42},-6 ${R + 30},-6 L${R - 18},-8 Z`} fill={look.accColor ?? '#2f6fe0'} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
				</>
			);
		case 'police':
			return (
				<>
					<path d={`M${-R},-18 L${-R + 8},${-R - 16} Q0,${-R - 34} ${R - 8},${-R - 16} L${R},-18 Z`} fill="#1f3a78" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
					<path d={`M${-R + 4},-20 L${R + 26},-20 Q${R + 26},-8 ${R + 10},-8 L${-R + 4},-8 Z`} fill="#13254f" stroke={INK} strokeWidth={sw - 1} />
					<polygon points={starPts(4, -R + 4, 10, 5)} fill="#ffd23f" stroke={INK} strokeWidth={3} />
				</>
			);
		case 'bald':
			return <path d={`M${-R + 4},-4 Q${-R - 8},-30 ${-R + 14},-36`} stroke={c} strokeWidth={12} strokeLinecap="round" fill="none" />;
		default:
			return null;
	}
};

const Face: React.FC<{expr: Expr; look: Look; blink: boolean; eyeX: number; eyeY: number}> = ({expr, look, blink, eyeX, eyeY}) => {
	const fx = 14;
	const ex1 = fx - 20;
	const ex2 = fx + 24;
	const ey = -2;
	const k = INK;
	const closed = blink || expr === 'sleep' || expr === 'happy';
	const eyes = () => {
		if (expr === 'wind')
			return (
				<>
					<path d={`M${ex1 - 10},${ey - 8} L${ex1 + 6},${ey} L${ex1 - 10},${ey + 8}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M${ex2 + 10},${ey - 8} L${ex2 - 6},${ey} L${ex2 + 10},${ey + 8}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				</>
			);
		if (closed) {
			const up = expr === 'happy';
			return (
				<>
					<path d={up ? `M${ex1 - 10},${ey + 4} Q${ex1},${ey - 10} ${ex1 + 10},${ey + 4}` : `M${ex1 - 10},${ey} Q${ex1},${ey + 8} ${ex1 + 10},${ey}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" />
					<path d={up ? `M${ex2 - 10},${ey + 4} Q${ex2},${ey - 10} ${ex2 + 10},${ey + 4}` : `M${ex2 - 10},${ey} Q${ex2},${ey + 8} ${ex2 + 10},${ey}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" />
				</>
			);
		}
		const big = expr === 'shock' || expr === 'scream';
		const rx = big ? 15 : 11.5;
		const ry = big ? 18 : 15;
		const pr = big ? 4.5 : 7;
		const lid = expr === 'smug' || expr === 'determined' || expr === 'angry';
		return (
			<>
				{[ex1, ex2].map((x, i) => (
					<g key={i}>
						<ellipse cx={x} cy={ey} rx={rx} ry={ry} fill="#fff" stroke={k} strokeWidth={4} />
						<circle cx={x + 2 + eyeX * 4} cy={ey + 2 + eyeY * 4} r={pr} fill={k} />
						<circle cx={x + 4 + eyeX * 4} cy={ey - 2 + eyeY * 4} r={pr * 0.35} fill="#fff" />
						{lid ? <path d={`M${x - rx - 1},${ey - 3} Q${x},${ey - ry - 6} ${x + rx + 1},${ey - 3} Z`} fill={look.skin} stroke={k} strokeWidth={4} /> : null}
					</g>
				))}
			</>
		);
	};
	const brows = () => {
		const by = ey - 24;
		switch (expr) {
			case 'angry':
			case 'determined':
				return (
					<>
						<path d={`M${ex1 - 12},${by - 4} L${ex1 + 10},${by + 6}`} stroke={k} strokeWidth={6} strokeLinecap="round" />
						<path d={`M${ex2 - 10},${by + 6} L${ex2 + 12},${by - 4}`} stroke={k} strokeWidth={6} strokeLinecap="round" />
					</>
				);
			case 'worried':
			case 'sad':
				return (
					<>
						<path d={`M${ex1 - 12},${by + 4} L${ex1 + 8},${by - 4}`} stroke={k} strokeWidth={5} strokeLinecap="round" />
						<path d={`M${ex2 - 8},${by - 4} L${ex2 + 12},${by + 4}`} stroke={k} strokeWidth={5} strokeLinecap="round" />
					</>
				);
			case 'shock':
			case 'scream':
				return (
					<>
						<path d={`M${ex1 - 12},${by - 6} Q${ex1},${by - 16} ${ex1 + 10},${by - 8}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" />
						<path d={`M${ex2 - 10},${by - 8} Q${ex2},${by - 16} ${ex2 + 12},${by - 6}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" />
					</>
				);
			case 'smug':
			case 'think':
				return (
					<>
						<path d={`M${ex1 - 12},${by + 2} L${ex1 + 10},${by + 2}`} stroke={k} strokeWidth={5} strokeLinecap="round" />
						<path d={`M${ex2 - 10},${by - 4} Q${ex2},${by - 14} ${ex2 + 12},${by - 6}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" />
					</>
				);
			default:
				return (
					<>
						<path d={`M${ex1 - 10},${by} Q${ex1},${by - 6} ${ex1 + 10},${by}`} stroke={k} strokeWidth={4.5} fill="none" strokeLinecap="round" />
						<path d={`M${ex2 - 10},${by} Q${ex2},${by - 6} ${ex2 + 10},${by}`} stroke={k} strokeWidth={4.5} fill="none" strokeLinecap="round" />
					</>
				);
		}
	};
	const my = 28;
	const mx = fx + 3;
	const mouth = () => {
		switch (expr) {
			case 'smile':
				return <path d={`M${mx - 14},${my - 2} Q${mx},${my + 12} ${mx + 14},${my - 2}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" />;
			case 'grin':
			case 'happy':
				return <path d={`M${mx - 18},${my - 6} Q${mx},${my - 2} ${mx + 18},${my - 6} Q${mx + 14},${my + 22} ${mx},${my + 22} Q${mx - 14},${my + 22} ${mx - 18},${my - 6} Z`} fill="#7a1f2b" stroke={k} strokeWidth={4.5} strokeLinejoin="round" />;
			case 'shock':
				return <ellipse cx={mx} cy={my + 4} rx={9} ry={12} fill="#7a1f2b" stroke={k} strokeWidth={4.5} />;
			case 'scream':
				return <ellipse cx={mx} cy={my + 6} rx={15} ry={18} fill="#7a1f2b" stroke={k} strokeWidth={4.5} />;
			case 'smug':
				return <path d={`M${mx - 12},${my + 2} Q${mx + 4},${my + 6} ${mx + 16},${my - 6}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" />;
			case 'worried':
			case 'sad':
				return <path d={`M${mx - 13},${my + 6} Q${mx - 6},${my - 2} ${mx},${my + 4} Q${mx + 6},${my - 2} ${mx + 13},${my + 4}`} stroke={k} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
			case 'angry':
				return <path d={`M${mx - 12},${my + 6} Q${mx},${my - 4} ${mx + 12},${my + 6}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" />;
			case 'determined':
			case 'wind':
				return (
					<g>
						<rect x={mx - 16} y={my - 6} width={32} height={16} rx={5} fill="#fff" stroke={k} strokeWidth={4} />
						<path d={`M${mx - 16},${my + 2} L${mx + 16},${my + 2}`} stroke={k} strokeWidth={2.5} />
					</g>
				);
			case 'sleep':
				return <ellipse cx={mx} cy={my + 2} rx={5} ry={6} fill="#7a1f2b" stroke={k} strokeWidth={3.5} />;
			case 'chew':
				return <path d={`M${mx - 14},${my} Q${mx},${my + 10} ${mx + 14},${my}`} stroke={k} strokeWidth={5} fill="none" strokeLinecap="round" />;
			case 'think':
				return <path d={`M${mx - 8},${my + 2} L${mx + 10},${my}`} stroke={k} strokeWidth={5} strokeLinecap="round" />;
			default:
				return <path d={`M${mx - 9},${my} Q${mx},${my + 5} ${mx + 9},${my}`} stroke={k} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
		}
	};
	const blush = look.acc?.includes('blush') || expr === 'happy';
	return (
		<g>
			{blush ? (
				<>
					<ellipse cx={ex1 - 8} cy={ey + 22} rx={11} ry={6} fill="#ff7b9c" opacity={0.55} />
					<ellipse cx={ex2 + 8} cy={ey + 22} rx={11} ry={6} fill="#ff7b9c" opacity={0.55} />
				</>
			) : null}
			{eyes()}
			{brows()}
			{mouth()}
			{look.acc?.includes('mustache') ? <path d={`M${mx - 22},${my - 8} Q${mx - 10},${my - 18} ${mx},${my - 10} Q${mx + 10},${my - 18} ${mx + 22},${my - 8} Q${mx + 10},${my - 2} ${mx},${my - 6} Q${mx - 10},${my - 2} ${mx - 22},${my - 8} Z`} fill={look.hairColor ?? '#4a3020'} stroke={k} strokeWidth={3.5} /> : null}
			{look.acc?.includes('glasses') ? (
				<g fill="rgba(255,255,255,0.25)" stroke={k} strokeWidth={4}>
					<circle cx={ex1} cy={ey} r={17} />
					<circle cx={ex2} cy={ey} r={17} />
					<path d={`M${ex1 + 17},${ey} L${ex2 - 17},${ey}`} />
				</g>
			) : null}
			{look.acc?.includes('shades') ? (
				<g>
					<path d={`M${ex1 - 20},${ey - 12} L${ex2 + 20},${ey - 12} L${ex2 + 16},${ey + 8} Q${ex2},${ey + 14} ${(ex1 + ex2) / 2 + 4},${ey + 2} Q${ex1},${ey + 14} ${ex1 - 16},${ey + 8} Z`} fill="#15121f" stroke={k} strokeWidth={4} />
					<path d={`M${ex1 - 10},${ey - 6} L${ex1 - 2},${ey - 6}`} stroke="#8fd3ff" strokeWidth={3} strokeLinecap="round" />
				</g>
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
	/** replace legs with a cartoon wheel-blur */
	wheel?: number; // phase in radians, undefined = normal legs
	holdF?: React.ReactNode;
	holdB?: React.ReactNode;
	headOnly?: boolean;
	squash?: number; // 1 = none
};

const Wheel: React.FC<{phase: number; look: Look}> = ({phase, look}) => {
	const cx = 6;
	const cy = HIP_Y + 46;
	return (
		<g>
			<ellipse cx={cx} cy={cy} rx={62} ry={52} fill={look.pants} opacity={0.35} />
			{[0, 1, 2, 3, 4].map((i) => {
				const a = phase + (i * Math.PI * 2) / 5;
				return (
					<path
						key={i}
						d={`M${cx + Math.cos(a) * 18},${cy + Math.sin(a) * 15} A60,50 0 0 1 ${cx + Math.cos(a + 1.1) * 58},${cy + Math.sin(a + 1.1) * 48}`}
						stroke={i % 2 ? look.shoes : look.pants}
						strokeWidth={14}
						fill="none"
						strokeLinecap="round"
						opacity={0.9}
					/>
				);
			})}
			<ellipse cx={cx} cy={cy} rx={64} ry={54} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="30 22" strokeDashoffset={-phase * 40} opacity={0.6} />
			<rect x={-34} y={HIP_Y - 14} width={68} height={26} rx={12} fill={look.pants} stroke={INK} strokeWidth={OL} />
		</g>
	);
};

export const Person: React.FC<PersonProps> = ({
	x, y, s = 1, flip = false, look, pose = STAND, expr = 'neutral', blink = false, eyeX = 0, eyeY = 0, rot = 0, wheel, holdF, holdB, headOnly, squash = 1,
}) => {
	const backpack = look.acc?.includes('backpack');
	const head = (
		<g transform={`translate(${6},${HEAD_Y}) rotate(${pose.tilt})`}>
			{look.topStyle === 'hoodie' || !look.topStyle ? <path d={`M${-HEAD_R + 4},20 Q${-HEAD_R - 4},${HEAD_R + 10} 0,${HEAD_R + 12} Q${HEAD_R},${HEAD_R + 8} ${HEAD_R - 10},30`} fill={look.top} stroke={INK} strokeWidth={OL} /> : null}
			<HairBack look={look} />
			<circle r={HEAD_R} fill={look.skin} stroke={INK} strokeWidth={OL} />
			<ellipse cx={-HEAD_R + 6} cy={6} rx={10} ry={14} fill={look.skin} stroke={INK} strokeWidth={5} />
			<HairFront look={look} />
			{look.acc?.includes('headband') ? <path d={`M${-HEAD_R + 2},-30 Q0,-52 ${HEAD_R - 2},-30 L${HEAD_R},-18 Q0,-40 ${-HEAD_R},-18 Z`} fill={look.accColor ?? '#ff3b3b'} stroke={INK} strokeWidth={4} /> : null}
			{look.acc?.includes('hairnet') ? <path d={`M${-HEAD_R + 2},-14 Q0,${-HEAD_R - 18} ${HEAD_R - 2},-14`} fill="rgba(255,255,255,0.35)" stroke="#fff" strokeWidth={3} strokeDasharray="6 5" /> : null}
			{look.acc?.includes('bow') ? <g transform={`translate(${-20},${-HEAD_R + 2})`}><path d="M0,0 L-22,-14 L-22,14 Z M0,0 L22,-14 L22,14 Z" fill={look.accColor ?? '#ff4f9a'} stroke={INK} strokeWidth={4} strokeLinejoin="round" /><circle r={7} fill={look.accColor ?? '#ff4f9a'} stroke={INK} strokeWidth={4} /></g> : null}
			<Face expr={expr} look={look} blink={blink} eyeX={eyeX} eyeY={eyeY} />
		</g>
	);
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${(flip ? -1 : 1) * s},${s * squash})`}>
			<ellipse cx={0} cy={4} rx={60} ry={10} fill="rgba(20,10,40,0.22)" />
			{headOnly ? (
				head
			) : (
				<g transform={`translate(0,${pose.bob})`}>
					<g transform={`rotate(${pose.lean} 0 ${HIP_Y})`}>
						<Arm sx={-18} a={pose.armB} look={look} holding={holdB} />
						{backpack ? <rect x={-62} y={SH_Y + 6} width={36} height={66} rx={12} fill={look.accColor ?? '#ffc23a'} stroke={INK} strokeWidth={OL} /> : null}
					</g>
					{wheel === undefined ? <Leg hx={-6} a={pose.legB} look={look} /> : null}
					{wheel !== undefined ? <Wheel phase={wheel} look={look} /> : null}
					<g transform={`rotate(${pose.lean} 0 ${HIP_Y})`}>
						<Torso look={look} />
						{backpack ? <path d={`M-30,${SH_Y + 4} Q-8,${SH_Y + 34} -14,${SH_Y + 66}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /> : null}
					</g>
					{wheel === undefined ? <Leg hx={8} a={pose.legF} look={look} /> : null}
					<g transform={`rotate(${pose.lean} 0 ${HIP_Y})`}>
						{head}
						<Arm sx={20} a={pose.armF} look={look} holding={holdF} />
					</g>
				</g>
			)}
		</g>
	);
};

/** Blink on a fixed pseudo-random rhythm, 4 frames long. */
export const blinkAt = (f: number, seed = 1) => {
	const period = 70 + Math.floor((Math.sin(seed * 9.1) * 0.5 + 0.5) * 60);
	return (f + seed * 37) % period < 4;
};
