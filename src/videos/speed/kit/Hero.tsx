// "The Narrator" rig, built from the character sheet: big round head, curly top, ring eyes,
// black hoodie with drawstrings + kangaroo pocket, thin grey jeans, dark shoes with grey soles.
// The same rig (different hair / clothes) draws the rest of the cast so everyone matches.
// Feet at y=0, ~340 px tall at s=1. Arm/leg angles in degrees, 0 = hanging down,
// positive swings toward +x (screen right; flip mirrors everything).
import React from 'react';
import {ball, lit, line, shade, light, mix, SOFT} from '../../lang/kit/paint';

export const INK = '#231a26';
export const NARR = {curls: '#4a3226', skin: '#f6dcc6', hoodie: '#2e2e34', jeans: '#6a6e78', shoes: '#2a2c34', soles: '#8a8e98'};

export type HExpr =
	| 'neutral' | 'smile' | 'laugh' | 'talk' | 'think' | 'worried' | 'sad' | 'sadtalk' | 'shock' | 'squint'
	| 'grin' | 'dazed' | 'content' | 'nervous' | 'relieved' | 'serious' | 'sleep' | 'determined' | 'tired' | 'wink';

export type HHair = 'curls' | 'ponytail' | 'bob' | 'bun' | 'short' | 'spiky' | 'cap' | 'bald' | 'long' | 'pigtails';
export type HLook = {
	skin: string;
	hair: HHair;
	hairC: string;
	top: string;
	topStyle?: 'hoodie' | 'tee' | 'shirt' | 'dress' | 'sweater' | 'jacket' | 'cardigan';
	top2?: string; // collar / inner / accent
	pants: string;
	shorts?: boolean;
	shoes: string;
	soles?: string;
	iris?: string;
	glasses?: boolean;
	mustache?: boolean;
	beard?: boolean;
	apron?: string;
	pearls?: boolean;
	blush?: boolean;
	capC?: string;
	headScale?: number;
	bodyScale?: number; // torso width
	legScale?: number; // leg length (kids < 1)
};

export const NARRATOR: HLook = {skin: NARR.skin, hair: 'curls', hairC: NARR.curls, top: NARR.hoodie, topStyle: 'hoodie', pants: NARR.jeans, shoes: NARR.shoes, soles: NARR.soles, iris: '#3b2314'};

export type HPose = {
	armL: [number, number];
	armR: [number, number];
	legL: [number, number];
	legR: [number, number];
	bob?: number; // hip drop (sitting / crouch)
	lean?: number; // torso lean (deg)
	tilt?: number; // head tilt (deg)
	backL?: boolean; // arm drawn behind the body
	backR?: boolean;
	handL?: 'fist' | 'point' | 'open';
	handR?: 'fist' | 'point' | 'open';
};

// ---------------------------------------------------------------- poses (sheet names)
export const P_HERO: HPose = {armL: [12, -22], armR: [-12, 22], legL: [0, 0], legR: [0, 0], backL: true, backR: true};
export const P_STAND: HPose = {armL: [-10, -6], armR: [10, 6], legL: [-2, 0], legR: [2, 0]};
export const P_POINT: HPose = {armL: [-10, -6], armR: [118, 18], legL: [-2, 0], legR: [3, 0], handR: 'point', lean: -2};
export const P_THINK: HPose = {armL: [-10, 70], armR: [24, 128], legL: [-2, 0], legR: [2, 0], tilt: -6};
export const P_SHRUG: HPose = {armL: [-62, -78], armR: [62, 78], legL: [-3, 0], legR: [3, 0], handL: 'open', handR: 'open', tilt: 5};
export const P_LOOKUP: HPose = {armL: [-10, -6], armR: [150, 52], legL: [-2, 0], legR: [2, 0], tilt: -4};
export const P_EXPLAIN: HPose = {armL: [-10, -6], armR: [55, 75], legL: [-2, 0], legR: [2, 0], handR: 'open'};
export const P_EXPLAIN2: HPose = {armL: [-55, -75], armR: [10, 6], legL: [-2, 0], legR: [2, 0], handL: 'open'};
export const P_ARMSUP: HPose = {armL: [-160, -10], armR: [160, 10], legL: [-4, 0], legR: [4, 0], handL: 'open', handR: 'open'};
export const P_CHEER: HPose = {armL: [-150, -20], armR: [150, 20], legL: [-6, 0], legR: [6, 0], handL: 'fist', handR: 'fist'};
export const P_HANDSHIPS: HPose = {armL: [-40, 100], armR: [40, -100], legL: [-4, 0], legR: [4, 0]};
export const P_SIT: HPose = {armL: [10, 50], armR: [20, 50], legL: [88, 88], legR: [92, 92], bob: 52};
export const P_REACH: HPose = {armL: [60, 10], armR: [80, 10], legL: [-10, 0], legR: [14, 10], lean: 8, handL: 'open', handR: 'open'};
export const P_FACEPALM: HPose = {armL: [-10, -6], armR: [40, 140], legL: [-2, 0], legR: [2, 0], tilt: 8};

export const walk = (t: number, amp = 1): HPose => {
	const s = Math.sin(t * Math.PI * 2);
	const c = Math.cos(t * Math.PI * 2);
	return {
		armL: [-22 * s * amp, -18 * amp - 10 * Math.max(0, s)],
		armR: [22 * s * amp, 18 * amp + 10 * Math.max(0, -s)],
		legL: [26 * s * amp, Math.max(0, c) * 40 * amp],
		legR: [-26 * s * amp, Math.max(0, -c) * 40 * amp],
		bob: -Math.abs(c) * 4 * amp,
		lean: 3 * amp,
	};
};
export const run = (t: number, amp = 1): HPose => {
	const s = Math.sin(t * Math.PI * 2);
	const c = Math.cos(t * Math.PI * 2);
	return {
		armL: [-55 * s * amp, 80],
		armR: [55 * s * amp, 80],
		legL: [48 * s * amp, 20 + Math.max(0, c) * 85 * amp],
		legR: [-48 * s * amp, 20 + Math.max(0, -c) * 85 * amp],
		bob: 4 - Math.abs(c) * 10 * amp,
		lean: 12 * amp,
		handL: 'fist',
		handR: 'fist',
	};
};
export const mixP = (a: HPose, b: HPose, t: number): HPose => {
	const m = (x: number, y: number) => x + (y - x) * t;
	const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
	return {
		armL: m2(a.armL, b.armL), armR: m2(a.armR, b.armR), legL: m2(a.legL, b.legL), legR: m2(a.legR, b.legR),
		bob: m(a.bob ?? 0, b.bob ?? 0), lean: m(a.lean ?? 0, b.lean ?? 0), tilt: m(a.tilt ?? 0, b.tilt ?? 0),
		backL: t < 0.5 ? a.backL : b.backL, backR: t < 0.5 ? a.backR : b.backR,
		handL: t < 0.5 ? a.handL : b.handL, handR: t < 0.5 ? a.handR : b.handR,
	};
};
export const breathe = (f: number, p: HPose, seed = 0): HPose => ({...p, bob: (p.bob ?? 0) + Math.sin(f / 22 + seed) * 1.2, tilt: (p.tilt ?? 0) + Math.sin(f / 37 + seed * 2) * 1.5});
export const blinkAt = (f: number, seed = 0) => {
	const T = 97 + (seed % 5) * 13;
	return (f + seed * 31) % T < 4;
};

// ---------------------------------------------------------------- geometry
const D = (a: number) => (a * Math.PI) / 180;
const dir = (a: number): [number, number] => [Math.sin(D(a)), Math.cos(D(a))];

const SH_Y = -222;
const HIP_Y = -122;
const HEAD_Y = -284;
const HEAD_R = 50;

const Limb: React.FC<{x: number; y: number; a1: number; a2: number; l1: number; l2: number; w: number; c: string; end?: React.ReactNode; cap?: string}> = ({x, y, a1, a2, l1, l2, w, c, end, cap}) => {
	const [dx1, dy1] = dir(a1);
	const ex = x + dx1 * l1;
	const ey = y + dy1 * l1;
	const [dx2, dy2] = dir(a1 + a2);
	const hx = ex + dx2 * l2;
	const hy = ey + dy2 * l2;
	const d = `M${x},${y} L${ex},${ey} L${hx},${hy}`;
	return (
		<g>
			<path d={d} stroke={INK} strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			<path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			<path d={`M${x - 2},${y + 2} L${ex - 2},${ey} L${hx - 2},${hy}`} stroke={light(c, 0.12)} strokeWidth={w * 0.3} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
			{cap ? <circle cx={hx} cy={hy} r={w / 2} fill={cap} /> : null}
			<g transform={`translate(${hx},${hy}) rotate(${-(a1 + a2)})`}>{end}</g>
		</g>
	);
};

const Hand: React.FC<{skin: string; kind?: 'fist' | 'point' | 'open'}> = ({skin, kind}) => (
	<g>
		{kind === 'point' ? (
			<path d="M-2,4 L-3,22" stroke={INK} strokeWidth={9.5} strokeLinecap="round" />
		) : null}
		{kind === 'point' ? <path d="M-2,4 L-3,22" stroke={skin} strokeWidth={4.5} strokeLinecap="round" /> : null}
		{kind === 'open' ? (
			<>
				{[-30, -10, 10, 30].map((a) => (
					<g key={a} transform={`rotate(${a})`}>
						<path d="M0,6 L0,16" stroke={INK} strokeWidth={8} strokeLinecap="round" />
						<path d="M0,6 L0,16" stroke={skin} strokeWidth={3.6} strokeLinecap="round" />
					</g>
				))}
			</>
		) : null}
		<circle r={9} cy={3} fill={ball(skin)} stroke={INK} strokeWidth={3.4} />
	</g>
);

// ---------------------------------------------------------------- hair
const curlSpots: [number, number, number][] = [
	[-54, 12, 11], [54, 12, 11], [-56, -2, 14], [56, -2, 14], [-51, -18, 16], [51, -18, 16],
	[-38, -36, 18], [-19, -50, 18], [2, -55, 19], [23, -50, 18], [40, -36, 18],
	[-29, -31, 15], [-10, -36, 16], [9, -37, 16], [27, -31, 15],
];
const Curls: React.FC<{c: string; turn: number}> = ({c, turn}) => {
	const dk = shade(c, 0.28);
	const lt = light(c, 0.16);
	return (
		<g transform={`translate(${turn * 4},0)`}>
			{/* back mass + outline */}
			<path d="M-63,14 C-70,-18 -54,-64 -14,-72 C20,-78 58,-62 65,-28 C69,-6 67,8 63,16 L56,4 C46,-22 -46,-22 -56,4Z" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			{curlSpots.map(([x, y, r], i) => (
				<g key={i} transform={`translate(${x},${y})`}>
					<circle r={r + 3.5} fill={INK} />
				</g>
			))}
			{curlSpots.map(([x, y, r], i) => (
				<g key={`c${i}`} transform={`translate(${x},${y})`}>
					<circle r={r} fill={ball(c)} />
					<path d={`M${-r * 0.55},${r * 0.1} a${r * 0.5},${r * 0.5} 0 1,1 ${r * 0.62},${r * 0.42} a${r * 0.28},${r * 0.28} 0 1,1 ${-r * 0.1},${-r * 0.5}`} stroke={dk} strokeWidth={2.4} fill="none" strokeLinecap="round" />
					<path d={`M${-r * 0.5},${-r * 0.45} q${r * 0.3},${-r * 0.3} ${r * 0.7},${-r * 0.15}`} stroke={lt} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
				</g>
			))}
		</g>
	);
};

const HairBack: React.FC<{look: HLook; turn: number}> = ({look, turn}) => {
	const c = look.hairC;
	switch (look.hair) {
		case 'long':
			return <path d={`M${-56 + turn * 4},-20 C-66,40 -60,90 -40,104 L40,104 C60,90 66,40 ${56 + turn * 4},-20Z`} fill={lit(c)} stroke={INK} strokeWidth={3.5} />;
		case 'ponytail':
			return <path d={`M${44 - turn * 30},-30 C90,-30 96,30 80,70 C74,40 62,0 ${40 - turn * 30},-6Z`} fill={lit(c)} stroke={INK} strokeWidth={3.5} />;
		case 'pigtails':
			return (
				<>
					<path d="M-48,-6 C-84,0 -90,50 -74,70 C-70,40 -60,20 -44,14Z" fill={lit(c)} stroke={INK} strokeWidth={3.5} />
					<path d="M48,-6 C84,0 90,50 74,70 C70,40 60,20 44,14Z" fill={lit(c)} stroke={INK} strokeWidth={3.5} />
				</>
			);
		case 'bob':
			return <path d="M-58,-14 C-62,30 -56,52 -40,56 L40,56 C56,52 62,30 58,-14Z" fill={lit(c)} stroke={INK} strokeWidth={3.5} />;
		case 'bun':
			return <circle cx={turn * 6} cy={-56} r={22} fill={ball(c)} stroke={INK} strokeWidth={3.5} />;
		default:
			return null;
	}
};

const HairFront: React.FC<{look: HLook; turn: number}> = ({look, turn}) => {
	const c = look.hairC;
	const tx = turn * 5;
	switch (look.hair) {
		case 'curls':
			return <Curls c={c} turn={turn} />;
		case 'short':
			return <path d={`M${-50 + tx},-2 C-56,-40 -30,-58 0,-58 C34,-58 56,-40 ${50 + tx},-2 C40,-22 20,-30 ${4 + tx},-28 C-14,-32 -36,-22 ${-50 + tx},-2Z`} fill={lit(c)} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />;
		case 'spiky':
			return <path d={`M-50,-2 L-58,-30 L-40,-34 L-44,-56 L-20,-48 L-10,-70 L8,-52 L26,-68 L30,-46 L52,-50 L46,-28 L58,-12 L50,-2 C30,-26 -30,-26 -50,-2Z`} transform={`translate(${tx},0)`} fill={lit(c)} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />;
		case 'cap':
			return (
				<g transform={`translate(${tx},0)`}>
					<path d="M-52,-8 C-54,-50 -28,-60 0,-60 C28,-60 54,-50 52,-8Z" fill={lit(look.capC ?? '#e63946')} stroke={INK} strokeWidth={3.5} />
					<path d="M8,-14 C40,-20 70,-14 80,-6 C60,-2 30,-4 8,-6Z" fill={shade(look.capC ?? '#e63946', 0.15)} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
				</g>
			);
		case 'bald':
			return look.mustache ? <path d="M-50,0 C-54,-14 -52,-24 -46,-30 M50,0 C54,-14 52,-24 46,-30" stroke={lit(c)} strokeWidth={8} fill="none" strokeLinecap="round" /> : null;
		case 'bun':
		case 'bob':
		case 'long':
		case 'ponytail':
		case 'pigtails':
		default:
			return (
				<path d={`M${-52 + tx},6 C-58,-40 -26,-60 2,-60 C34,-60 58,-40 ${52 + tx},6 C46,-14 36,-24 ${18 + tx},-26 C8,-14 -12,-10 -26,-20 C-36,-12 -44,-4 ${-52 + tx},6Z`} fill={lit(c)} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
			);
	}
};

// ---------------------------------------------------------------- face
const Eye: React.FC<{x: number; kind: string; lx: number; ly: number; iris: string; big?: number; skin?: string}> = ({x, kind, lx, ly, iris, big = 1, skin = '#f6dcc6'}) => {
	const W = 11 * big;
	if (kind === 'happy') return <path d={`M${x - 10},4 Q${x},-9 ${x + 10},4`} stroke={INK} strokeWidth={4.2} fill="none" strokeLinecap="round" />;
	if (kind === 'closed') return <path d={`M${x - 10},0 Q${x},8 ${x + 10},0`} stroke={INK} strokeWidth={4.2} fill="none" strokeLinecap="round" />;
	if (kind === 'flat') return <path d={`M${x - 10},2 L${x + 10},2`} stroke={INK} strokeWidth={4.2} strokeLinecap="round" />;
	if (kind === 'laughL') return <path d={`M${x - 9},-7 L${x + 7},0 L${x - 9},7`} stroke={INK} strokeWidth={4.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
	if (kind === 'laughR') return <path d={`M${x + 9},-7 L${x - 7},0 L${x + 9},7`} stroke={INK} strokeWidth={4.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
	if (kind === 'spiral')
		return (
			<g transform={`translate(${x},0)`}>
				<circle r={W} fill="#fff" stroke={INK} strokeWidth={3.4} />
				<path d="M0,0 a2.5,2.5 0 1,1 3,2 a5,5 0 1,1 -7,-5 a7.5,7.5 0 1,1 11,8" stroke={INK} strokeWidth={2.2} fill="none" />
			</g>
		);
	const lid = kind === 'half' ? 0.5 : kind === 'lowlid' ? 0.35 : kind === 'sleepy' ? 0.62 : 0;
	const pr = kind === 'wide' ? 3.8 : 5.8;
	return (
		<g transform={`translate(${x},0)`}>
			<circle r={W} fill="#fff" stroke={INK} strokeWidth={3.6} />
			<circle cx={lx * 4.5} cy={ly * 4 + (lid > 0 ? 2.5 : 0)} r={pr} fill={iris} />
			<circle cx={lx * 4.5} cy={ly * 4 + (lid > 0 ? 2.5 : 0)} r={pr * 0.55} fill="#120a10" />
			<circle cx={lx * 4.5 - 2.2} cy={ly * 4 - 2.4 + (lid > 0 ? 2.5 : 0)} r={1.9} fill="#fff" />
			{lid > 0 ? (
				<>
					<path d={`M${-W - 1},${-W * (1 - 2 * lid)} L${W + 1},${-W * (1 - 2 * lid)} L${W + 1},${-W - 2} L${-W - 1},${-W - 2}Z`} fill={skin} />
					<path d={`M${-W + 1},${-W * (1 - 2 * lid)} L${W - 1},${-W * (1 - 2 * lid)}`} stroke={INK} strokeWidth={3.6} strokeLinecap="round" />
				</>
			) : null}
		</g>
	);
};

type FaceSpec = {eyes: string | [string, string]; brows: [number, number, number]; mouth: string; sweat?: boolean; tear?: boolean; blush?: boolean; big?: number};
// brows: [y offset, inner angle (+ = inner raised = worried), extra raise for right brow]
const FACES: Record<HExpr, FaceSpec> = {
	neutral: {eyes: 'open', brows: [0, 0, 0], mouth: 'line'},
	smile: {eyes: 'open', brows: [0, 0, 0], mouth: 'smile'},
	laugh: {eyes: ['laughL', 'laughR'], brows: [-3, 6, 0], mouth: 'laugh'},
	talk: {eyes: 'open', brows: [-2, 0, 0], mouth: 'o'},
	think: {eyes: 'open', brows: [0, 0, -8], mouth: 'side'},
	worried: {eyes: 'open', brows: [-2, 14, 0], mouth: 'wavy'},
	sad: {eyes: 'lowlid', brows: [0, 16, 0], mouth: 'frown'},
	sadtalk: {eyes: 'lowlid', brows: [0, 16, 0], mouth: 'osad'},
	shock: {eyes: 'wide', brows: [-8, 4, 0], mouth: 'shock', big: 1.12},
	squint: {eyes: 'half', brows: [3, -10, 0], mouth: 'line'},
	grin: {eyes: 'happy', brows: [-3, 0, 0], mouth: 'grin'},
	dazed: {eyes: 'spiral', brows: [-2, 10, 0], mouth: 'wavy'},
	content: {eyes: 'happy', brows: [0, 0, 0], mouth: 'smile'},
	nervous: {eyes: 'open', brows: [-2, 14, 0], mouth: 'wavy', sweat: true},
	relieved: {eyes: 'closed', brows: [-1, 8, 0], mouth: 'smile'},
	serious: {eyes: 'half', brows: [3, -16, 0], mouth: 'frown'},
	sleep: {eyes: 'closed', brows: [2, 0, 0], mouth: 'o'},
	determined: {eyes: 'open', brows: [2, -14, 0], mouth: 'smirk'},
	tired: {eyes: 'sleepy', brows: [1, 8, 0], mouth: 'line'},
	wink: {eyes: ['open', 'happy'], brows: [0, 0, -4], mouth: 'smirk'},
};

const Mouth: React.FC<{kind: string; open: number; turn: number}> = ({kind, open, turn}) => {
	const tx = turn * 10;
	if (open > 0.06) {
		const h = 4 + open * 14;
		const w = 9 + open * 4;
		return (
			<g transform={`translate(${tx},0)`}>
				<ellipse cy={h * 0.35} rx={w} ry={h * 0.6} fill="#7a1f2e" stroke={INK} strokeWidth={3.2} />
				<ellipse cy={h * 0.62} rx={w * 0.55} ry={h * 0.22} fill="#e86a7a" />
			</g>
		);
	}
	switch (kind) {
		case 'smile':
			return <path d={`M${tx - 12},-2 Q${tx},10 ${tx + 12},-2`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />;
		case 'smirk':
			return <path d={`M${tx - 10},2 Q${tx + 2},6 ${tx + 12},-3`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />;
		case 'side':
			return <path d={`M${tx - 4},2 L${tx + 10},0`} stroke={INK} strokeWidth={4} strokeLinecap="round" />;
		case 'frown':
			return <path d={`M${tx - 10},5 Q${tx},-4 ${tx + 10},5`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />;
		case 'wavy':
			return <path d={`M${tx - 12},2 q3,-4 6,0 q3,4 6,0 q3,-4 6,0 q3,4 6,0`} stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" />;
		case 'o':
			return <ellipse cx={tx} cy={2} rx={4.5} ry={6} fill="#7a1f2e" stroke={INK} strokeWidth={3} />;
		case 'osad':
			return <ellipse cx={tx} cy={4} rx={5} ry={7} fill="#7a1f2e" stroke={INK} strokeWidth={3} />;
		case 'shock':
			return (
				<g transform={`translate(${tx},4)`}>
					<ellipse rx={10} ry={14} fill="#7a1f2e" stroke={INK} strokeWidth={3.4} />
					<ellipse cy={7} rx={6} ry={4} fill="#e86a7a" />
				</g>
			);
		case 'grin':
			return (
				<g transform={`translate(${tx},0)`}>
					<path d="M-15,-3 Q0,18 15,-3Z" fill="#7a1f2e" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
					<path d="M-12,-1 L12,-1 L10,3 L-10,3Z" fill="#fff" />
				</g>
			);
		case 'laugh':
			return (
				<g transform={`translate(${tx},0)`}>
					<path d="M-16,-4 Q0,24 16,-4Z" fill="#7a1f2e" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
					<path d="M-13,-2 L13,-2 L11,2 L-11,2Z" fill="#fff" />
					<ellipse cy={11} rx={7} ry={3.5} fill="#e86a7a" />
				</g>
			);
		case 'line':
		default:
			return <path d={`M${tx - 8},1 L${tx + 8},1`} stroke={INK} strokeWidth={4} strokeLinecap="round" />;
	}
};

const Face: React.FC<{expr: HExpr; turn: number; lookX: number; lookY: number; blink: boolean; talk: number; look: HLook}> = ({expr, turn, lookX, lookY, blink, talk, look}) => {
	const F = FACES[expr] ?? FACES.neutral;
	const fx = turn * 12;
	const iris = look.iris ?? '#3b2314';
	const [ek1, ek2] = Array.isArray(F.eyes) ? F.eyes : [F.eyes, F.eyes];
	const e1 = blink && !['happy', 'closed', 'flat'].includes(ek1) ? 'closed' : ek1;
	const e2 = blink && !['happy', 'closed', 'flat'].includes(ek2) ? 'closed' : ek2;
	const [by, bin, braise] = F.brows;
	const ex = 16;
	const sq = 1 - Math.abs(turn) * 0.12;
	return (
		<g>
			<g transform={`translate(${fx},4)`}>
				{/* brows */}
				<path d={`M${-ex - 9 + turn * 2},${-21 + by + bin * 0.3} L${-ex + 8},${-21 + by - bin * 0.45}`} stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
				<path d={`M${ex - 8},${-21 + by - bin * 0.45 + braise} L${ex + 9 + turn * 2},${-21 + by + bin * 0.3 + braise}`} stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
				<g transform={`scale(${sq},1)`}>
					<Eye x={-ex} kind={e1} lx={lookX} ly={lookY} iris={iris} big={F.big} skin={look.skin} />
					<Eye x={ex} kind={e2} lx={lookX} ly={lookY} iris={iris} big={F.big} skin={look.skin} />
				</g>
				{look.glasses ? (
					<g stroke={INK} strokeWidth={3} fill="none">
						<circle cx={-ex} r={13.5} />
						<circle cx={ex} r={13.5} />
						<path d={`M${-ex + 13.5},-2 Q0,-6 ${ex - 13.5},-2`} />
					</g>
				) : null}
				{/* nose */}
				<path d={`M${4 + turn * 4},10 L${-1 + turn * 4},17 L${4 + turn * 4},19`} stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				{look.mustache ? <path d={`M${-14 + turn * 6},25 Q${turn * 6},18 ${14 + turn * 6},25 Q${turn * 6},30 ${-14 + turn * 6},25Z`} fill={look.hairC} stroke={INK} strokeWidth={2.6} /> : null}
			</g>
			<g transform={`translate(${fx * 0.8},${26})`}>
				<Mouth kind={F.mouth} open={talk} turn={0} />
			</g>
			{F.blush || look.blush ? (
				<g opacity={0.45}>
					<ellipse cx={-32 + fx} cy={22} rx={9} ry={5} fill="#ff8a9a" />
					<ellipse cx={32 + fx} cy={22} rx={9} ry={5} fill="#ff8a9a" />
				</g>
			) : null}
			{F.sweat ? <path d="M54,-26 q-7,12 0,16 q7,-4 0,-16Z" fill="#8fd3ff" stroke="#3a7fb0" strokeWidth={2.4} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- body
const Torso: React.FC<{look: HLook; f: number; sway: number}> = ({look, f, sway}) => {
	const c = look.top;
	const st = look.topStyle ?? 'hoodie';
	const bw = look.bodyScale ?? 1;
	const W = 48 * bw;
	const dress = st === 'dress';
	const body = dress
		? `M${-W * 0.8},${SH_Y + 4} C${-W - 4},${SH_Y + 10} ${-W - 6},${SH_Y + 40} ${-W * 0.95},${HIP_Y - 20} L${-W * 1.25},${HIP_Y + 34} L${W * 1.25},${HIP_Y + 34} L${W * 0.95},${HIP_Y - 20} C${W + 6},${SH_Y + 40} ${W + 4},${SH_Y + 10} ${W * 0.8},${SH_Y + 4} Q0,${SH_Y - 6} ${-W * 0.8},${SH_Y + 4}Z`
		: `M${-W * 0.82},${SH_Y + 2} C${-W - 6},${SH_Y + 10} ${-W - 8},${SH_Y + 50} ${-W - 4},${HIP_Y - 16} C${-W},${HIP_Y + 2} ${-W * 0.7},${HIP_Y + 8} 0,${HIP_Y + 8} C${W * 0.7},${HIP_Y + 8} ${W},${HIP_Y + 2} ${W + 4},${HIP_Y - 16} C${W + 8},${SH_Y + 50} ${W + 6},${SH_Y + 10} ${W * 0.82},${SH_Y + 2} Q0,${SH_Y - 8} ${-W * 0.82},${SH_Y + 2}Z`;
	return (
		<g>
			{st === 'hoodie' ? <path d={`M-38,${SH_Y + 6} C-44,${SH_Y - 22} 44,${SH_Y - 22} 38,${SH_Y + 6}Z`} fill={shade(c, 0.12)} stroke={INK} strokeWidth={7} /> : null}
			<path d={body} fill={INK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			<path d={body} fill={lit(c)} />
			{/* soft side shading for volume */}
			<path d={`M${W * 0.45},${SH_Y + 16} C${W + 2},${SH_Y + 40} ${W},${HIP_Y - 10} ${W * 0.55},${HIP_Y + 4}`} stroke={shade(c, 0.25)} strokeWidth={10} fill="none" opacity={0.35} strokeLinecap="round" />
			{st === 'hoodie' ? (
				<g>
					<path d={`M-14,${SH_Y - 2} L0,${SH_Y + 16} L14,${SH_Y - 2}`} fill={shade(c, 0.35)} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
					{[-8, 8].map((x, i) => {
						const sw = Math.sin(f / 14 + i) * 2 + sway;
						return (
							<g key={x}>
								<path d={`M${x},${SH_Y + 8} Q${x + sw * 0.5},${SH_Y + 26} ${x + sw},${SH_Y + 40}`} stroke="#c9ccd4" strokeWidth={3.4} fill="none" strokeLinecap="round" />
								<circle cx={x + sw} cy={SH_Y + 42} r={3.6} fill="#e6e8ee" stroke={INK} strokeWidth={1.6} />
							</g>
						);
					})}
					<path d={`M-30,${HIP_Y - 34} L30,${HIP_Y - 34} L36,${HIP_Y} L-36,${HIP_Y}Z`} fill={shade(c, 0.1)} stroke={shade(c, 0.45)} strokeWidth={3} strokeLinejoin="round" />
					<path d={`M-36,${HIP_Y - 2} L36,${HIP_Y - 2}`} stroke={shade(c, 0.4)} strokeWidth={5} opacity={0.6} />
				</g>
			) : null}
			{st === 'shirt' || st === 'jacket' ? (
				<g>
					<path d={`M-16,${SH_Y - 2} L0,${SH_Y + 14} L16,${SH_Y - 2} L10,${SH_Y + 18} L0,${SH_Y + 14} L-10,${SH_Y + 18}Z`} fill={look.top2 ?? '#ffffff'} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
					<path d={`M0,${SH_Y + 14} L0,${HIP_Y + 4}`} stroke={shade(c, 0.35)} strokeWidth={3} />
					{st === 'shirt' ? [0, 1, 2].map((i) => <circle key={i} cx={4} cy={SH_Y + 34 + i * 24} r={2.6} fill={shade(c, 0.4)} />) : null}
				</g>
			) : null}
			{st === 'cardigan' ? (
				<g>
					<path d={`M-12,${SH_Y} L-6,${HIP_Y + 6} L6,${HIP_Y + 6} L12,${SH_Y}Z`} fill={look.top2 ?? '#ffffff'} stroke={INK} strokeWidth={2.6} />
					{[0, 1, 2].map((i) => <circle key={i} cx={-10} cy={SH_Y + 30 + i * 22} r={3} fill={light(c, 0.2)} stroke={INK} strokeWidth={1.4} />)}
				</g>
			) : null}
			{st === 'sweater' ? <path d={`M-40,${HIP_Y - 6} L40,${HIP_Y - 6}`} stroke={shade(c, 0.25)} strokeWidth={6} /> : null}
			{st === 'tee' || st === 'sweater' ? <path d={`M-14,${SH_Y - 2} Q0,${SH_Y + 12} 14,${SH_Y - 2}`} fill="none" stroke={shade(c, 0.4)} strokeWidth={3.4} /> : null}
			{st === 'dress' ? <path d={`M${-W * 1.2},${HIP_Y + 26} L${W * 1.2},${HIP_Y + 26}`} stroke={light(c, 0.25)} strokeWidth={5} /> : null}
			{look.apron ? <path d={`M-30,${SH_Y + 30} L30,${SH_Y + 30} L36,${HIP_Y + 10} L-36,${HIP_Y + 10}Z`} fill={lit(look.apron)} stroke={INK} strokeWidth={3} /> : null}
			{look.pearls ? Array.from({length: 9}).map((_, i) => <circle key={i} cx={-20 + i * 5} cy={SH_Y + 6 + Math.sin((i / 8) * Math.PI) * 10} r={3} fill="#fffaf0" stroke={INK} strokeWidth={1} />) : null}
		</g>
	);
};

export type HeroProps = {
	x: number;
	y: number;
	s?: number;
	f?: number;
	look?: HLook;
	pose?: HPose;
	expr?: HExpr;
	turn?: number; // -1..1 (3/4 left / front / 3/4 right)
	flip?: boolean;
	lookX?: number;
	lookY?: number;
	blink?: boolean;
	talk?: number; // 0..1 open mouth (lip-sync)
	rot?: number;
	noShadow?: boolean;
	wind?: number; // 0..1 clothes/hair flapping (fast-speed wind)
	blur?: number; // motion smear toward -x (0..1)
	holdR?: React.ReactNode;
	holdL?: React.ReactNode;
	headOnly?: boolean;
	gear?: React.ReactNode; // worn over the torso, under the arms (e.g. the iron vest)
	sq?: number; // squash (+) / stretch (-) around the feet
};

export const Hero: React.FC<HeroProps> = ({x, y, s = 1, f = 0, look = NARRATOR, pose = P_STAND, expr = 'neutral', turn = 0, flip, lookX = 0, lookY = 0, blink, talk = 0, rot = 0, noShadow, wind = 0, blur = 0, holdR, holdL, headOnly, gear, sq = 0}) => {
	const hs = look.headScale ?? 1;
	const ls = look.legScale ?? 1;
	const bob = pose.bob ?? 0;
	const lean = pose.lean ?? 0;
	const tilt = pose.tilt ?? 0;
	const legLen = 1 * ls;
	const hipY = HIP_Y * ls + (1 - ls) * 0;
	const hipDrop = -HIP_Y * (1 - ls);
	const skin = look.skin;
	const pants = look.pants;
	const shoes = look.shoes;
	const soles = look.soles ?? '#8a8e98';
	const top = look.top;
	const sleeve = look.topStyle === 'tee' || look.topStyle === 'dress' ? skin : top;
	const sleeveCap = look.topStyle === 'tee' || look.topStyle === 'dress' ? top : undefined;
	const flap = wind > 0 ? Math.sin(f * 1.7) * 6 * wind : 0;
	const legW = look.shorts ? 11 : 13;

	const shoe = (
		<g>
			<path d="M-8,-6 L18,-6 Q26,-6 26,2 L26,6 L-10,6 Q-12,-2 -8,-6Z" fill={lit(shoes)} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
			<rect x={-11} y={3} width={38} height={6} rx={3} fill={soles} stroke={INK} strokeWidth={2.6} />
		</g>
	);
	const legY = hipY + bob;
	const legs = (
		<g>
			{(
				[
					[-15, pose.legL],
					[15, pose.legR],
				] as [number, [number, number]][]
			).map(([lx, [a1, a2]], i) => {
				const l1 = 56 * legLen;
				const l2 = 54 * legLen;
				const [d1x, d1y] = dir(a1);
				const kx = lx + d1x * l1;
				const ky = legY + d1y * l1;
				const [d2x, d2y] = dir(a1 - a2);
				const fx = kx + d2x * l2;
				const fy = ky + d2y * l2;
				const lc = look.shorts ? skin : pants;
				return (
					<g key={i}>
						<path d={`M${lx},${legY} L${kx},${ky} L${fx},${fy}`} stroke={INK} strokeWidth={legW + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
						<path d={`M${lx},${legY} L${kx},${ky} L${fx},${fy}`} stroke={lc} strokeWidth={legW} fill="none" strokeLinecap="round" strokeLinejoin="round" />
						{look.shorts ? <path d={`M${lx},${legY} L${lx + d1x * 26},${legY + d1y * 26}`} stroke={pants} strokeWidth={legW + 6} strokeLinecap="butt" /> : null}
						<path d={`M${lx - 3},${legY + 4} L${kx - 3},${ky} L${fx - 3},${fy - 4}`} stroke={light(lc, 0.12)} strokeWidth={3} fill="none" opacity={0.5} strokeLinecap="round" />
						<g transform={`translate(${fx},${fy + 4}) rotate(${a1 - a2 > 60 ? 0 : 0})`}>{shoe}</g>
					</g>
				);
			})}
		</g>
	);

	const armAt = (side: -1 | 1, back: boolean) => {
		const p = side < 0 ? pose.armL : pose.armR;
		const hand = side < 0 ? pose.handL : pose.handR;
		const hold = side < 0 ? holdL : holdR;
		const bw = look.bodyScale ?? 1;
		return (
			<g opacity={back ? 0.98 : 1}>
				<Limb
					x={side * 46 * bw}
					y={SH_Y + 12}
					a1={p[0] + (wind ? -side * flap * 0.3 : 0)}
					a2={p[1]}
					l1={44}
					l2={40}
					w={17}
					c={back ? shade(sleeve, 0.12) : sleeve}
					cap={sleeveCap}
					end={
						<g>
							{hold}
							<Hand skin={skin} kind={hand} />
						</g>
					}
				/>
			</g>
		);
	};

	const head = (
		<g transform={`translate(0,${HEAD_Y}) rotate(${tilt}) scale(${hs})`}>
			{headOnly ? <HairBack look={look} turn={turn} /> : null}
			{/* ears */}
			<circle cx={-49 + turn * 6} cy={6} r={9} fill={ball(skin)} stroke={INK} strokeWidth={3.2} />
			<circle cx={49 + turn * 6} cy={6} r={9} fill={ball(skin)} stroke={INK} strokeWidth={3.2} />
			<circle r={HEAD_R} fill={ball(skin)} stroke={INK} strokeWidth={7} />
			<circle r={HEAD_R} fill={ball(skin)} />
			<ellipse cx={-14} cy={-20} rx={20} ry={11} fill="#ffffff" opacity={0.14} />
			<Face expr={expr} turn={turn} lookX={lookX} lookY={lookY} blink={!!blink} talk={talk} look={look} />
			{look.beard ? <path d="M-44,10 C-44,52 -16,62 0,62 C16,62 44,52 44,10 C30,34 -30,34 -44,10Z" fill={lit(look.hairC)} stroke={INK} strokeWidth={3} /> : null}
			<g transform={wind ? `translate(${-wind * 6},0) skewX(${-wind * 8 + flap * 0.5})` : undefined}>
				<HairFront look={look} turn={turn} />
			</g>
		</g>
	);

	if (headOnly)
		return (
			<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
				<g transform={`translate(0,${-HEAD_Y})`}>{head}</g>
			</g>
		);

	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${(flip ? -s : s) * (1 + sq * 0.6)},${s * (1 - sq)})`}>
			{!noShadow ? <ellipse cx={0} cy={4} rx={70} ry={11} fill={SOFT()} /> : null}
			{blur > 0
				? [3, 2, 1].map((k) => (
						<g key={k} opacity={0.12 * blur} transform={`translate(${-k * 26 * blur},0)`}>
							<ellipse cx={0} cy={-160} rx={60} ry={170} fill={mix(top, '#ffffff', 0.1)} />
						</g>
					))
				: null}
			{pose.backL || pose.backR ? (
				<g transform={`translate(0,${hipDrop})`}>
					{pose.backL ? armAt(-1, true) : null}
					{pose.backR ? armAt(1, true) : null}
				</g>
			) : null}
			{legs}
			<g transform={`translate(0,${bob + hipDrop}) rotate(${lean},0,${HIP_Y}) ${wind ? `skewX(${flap * 0.2})` : ''}`}>
				<g transform={`translate(0,${HEAD_Y}) rotate(${tilt}) scale(${hs})`}>
					<HairBack look={look} turn={turn} />
				</g>
				<Torso look={look} f={f} sway={wind ? -wind * 14 + flap : 0} />
				{gear}
				{!pose.backL ? armAt(-1, false) : null}
				{!pose.backR ? armAt(1, false) : null}
				{head}
			</g>
		</g>
	);
};

// ---------------------------------------------------------------- cast
export const MOM: HLook = {skin: '#f1c7a3', hair: 'bob', hairC: '#6b3a24', top: '#e76f51', topStyle: 'cardigan', top2: '#fff3e0', pants: '#3a4a6a', shoes: '#5a3a2a', iris: '#3b2314'};
export const MAYA: HLook = {skin: '#a8714a', hair: 'ponytail', hairC: '#1b1110', top: '#3ec1a5', topStyle: 'tee', pants: '#2f4a8c', shoes: '#ffffff', soles: '#e63946', iris: '#3b2314', legScale: 0.96};
export const LEO: HLook = {skin: '#ffe0c8', hair: 'spiky', hairC: '#f2b134', top: '#ff7a3d', topStyle: 'tee', pants: '#3a3a5a', shoes: '#2f6fe0', iris: '#2d6e8c'};
export const TEACHER: HLook = {skin: '#c98b5e', hair: 'short', hairC: '#2a1b14', top: '#5a6aa8', topStyle: 'shirt', top2: '#e8ecff', pants: '#3a3a44', shoes: '#2a2020', glasses: true, mustache: true};
export const GRANDMA: HLook = {skin: '#f1c7a3', hair: 'bun', hairC: '#d8d8e0', top: '#9b5de5', topStyle: 'cardigan', top2: '#f4e8ff', pants: '#6a5a7a', shoes: '#5a3a4a', glasses: true, pearls: true};
export const KIDBOY: HLook = {skin: '#7b4a2e', hair: 'short', hairC: '#1b1110', top: '#ffd23f', topStyle: 'tee', pants: '#e63946', shorts: true, shoes: '#2f6fe0', headScale: 1.1, legScale: 0.62, bodyScale: 0.8};
export const KID_A: HLook = {skin: '#f6d2b2', hair: 'pigtails', hairC: '#c9732a', top: '#ff6b9a', topStyle: 'dress', pants: '#ff6b9a', shoes: '#ffffff', legScale: 0.9};
export const KID_B: HLook = {skin: '#c98b5e', hair: 'cap', capC: '#2f6fe0', hairC: '#1b1110', top: '#ffffff', topStyle: 'tee', pants: '#6a6e78', shoes: '#e63946'};
export const KID_C: HLook = {skin: '#ffe0c8', hair: 'long', hairC: '#3b2a20', top: '#9b5de5', topStyle: 'sweater', pants: '#2a2a3a', shoes: '#2a2a3a'};
export const DAD: HLook = {skin: '#f1c7a3', hair: 'short', hairC: '#3b2a20', top: '#3a6a4a', topStyle: 'sweater', pants: '#c9b08a', shoes: '#4a3a2a', beard: true};
