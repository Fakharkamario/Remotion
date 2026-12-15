// Shaded tiger rig ("2.5D"): side body with IK legs (walk / run / crouch / sit / lie),
// a 3/4 head and a front-facing head for close-ups. Local space: paws on y = 0, facing +x.
import React, {useId} from 'react';
import {ball, glow, line, lit, light, mix, shade, SOFT} from '../../lang/kit/paint';

export const ORANGE = '#f0892a';
export const STRIPE = '#2a1722';
export const CREAM = '#fff4e4';
const INK = '#24162e';
const OL = 4.5;

export type TigerExpr = 'calm' | 'happy' | 'wide' | 'angry' | 'sleep' | 'sad' | 'soft' | 'sniff';
export type TigerMode = 'stand' | 'sit' | 'lie';

export type TigerProps = {
	x: number;
	y: number;
	s?: number;
	flip?: boolean;
	cub?: boolean;
	/** gait phase in cycles (e.g. f / 30) */
	phase?: number;
	/** 0 = standing still, 1 = full walk */
	walk?: number;
	run?: boolean;
	crouch?: number;
	mode?: TigerMode;
	expr?: TigerExpr;
	mouth?: number;
	tongue?: number;
	/** head tilt (deg) and extra head offset */
	tilt?: number;
	headDY?: number;
	lookX?: number;
	tail?: number;
	gray?: number;
	notch?: boolean;
	blink?: boolean;
	color?: string;
	noShadow?: boolean;
	/** something held in the mouth, drawn at the jaw */
	carry?: React.ReactNode;
	rim?: string;
};

type Pt = [number, number];
const TAU = Math.PI * 2;
const ik = (r: Pt, t: Pt, l1: number, l2: number, sign: number): Pt => {
	const dx = t[0] - r[0];
	const dy = t[1] - r[1];
	const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5);
	const base = Math.atan2(dy, dx);
	const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
	return [r[0] + l1 * Math.cos(base + sign * a), r[1] + l1 * Math.sin(base + sign * a)];
};
const reach = (r: Pt, t: Pt, max: number): Pt => {
	const dx = t[0] - r[0];
	const dy = t[1] - r[1];
	const d = Math.hypot(dx, dy);
	return d <= max ? t : [r[0] + (dx / d) * max, r[1] + (dy / d) * max];
};
const P = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** Thick shaded limb segment chain. */
const Seg: React.FC<{pts: Pt[]; w: number[]; c: string; stripes?: boolean}> = ({pts, w, c, stripes = true}) => (
	<g strokeLinecap="round" strokeLinejoin="round" fill="none">
		{pts.slice(1).map((p, i) => (
			<path key={`o${i}`} d={`M${P(pts[i])} L${P(p)}`} stroke={line(c)} strokeWidth={w[i] + OL * 2} />
		))}
		{pts.slice(1).map((p, i) => (
			<path key={`s${i}`} d={`M${P(pts[i])} L${P(p)}`} stroke={shade(c, 0.12)} strokeWidth={w[i]} />
		))}
		{pts.slice(1).map((p, i) => (
			<path key={`b${i}`} d={`M${P(pts[i])} L${P(p)}`} stroke={c} strokeWidth={w[i] * 0.7} transform="translate(-2,-2)" />
		))}
		{stripes
			? pts.slice(1).map((p, i) => {
					const a = pts[i];
					const dx = p[0] - a[0];
					const dy = p[1] - a[1];
					const L = Math.hypot(dx, dy) || 1;
					const nx = -dy / L;
					const ny = dx / L;
					return [0.35, 0.68].map((t, j) => {
						const cx = a[0] + dx * t;
						const cy = a[1] + dy * t;
						const hw = w[i] * 0.5;
						return <path key={`t${i}${j}`} d={`M${cx - nx * hw},${cy - ny * hw} Q${cx + dx * 0.05},${cy + dy * 0.05} ${cx + nx * hw * 0.2},${cy + ny * hw * 0.2}`} stroke={STRIPE} strokeWidth={6} opacity={0.85} />;
					});
				})
			: null}
	</g>
);

const Paw: React.FC<{p: Pt; c: string; k: number; flat?: boolean}> = ({p, c, k, flat}) => (
	<g transform={`translate(${p[0]},${p[1]}) scale(${k})`}>
		<path d={flat ? 'M-30,-14 Q-34,2 -20,4 L26,4 Q40,2 36,-12 Q28,-24 -2,-24 Q-26,-24 -30,-14Z' : 'M-24,-16 Q-30,2 -14,4 L28,4 Q40,2 36,-12 Q28,-26 4,-26 Q-20,-26 -24,-16Z'} fill={lit(light(c, 0.12))} stroke={line(c)} strokeWidth={OL} strokeLinejoin="round" />
		<path d="M8,-2 L8,-12 M20,-2 L20,-12" stroke={line(c)} strokeWidth={3} strokeLinecap="round" />
	</g>
);

type Geo = {shx: number; shy: number; hpx: number; hpy: number; fl1: number; fl2: number; hl1: number; hl2: number; hl3: number; tk: number; ty: number; lw: number; hk: number};
const ADULT: Geo = {shx: 140, shy: -190, hpx: -150, hpy: -186, fl1: 80, fl2: 74, hl1: 82, hl2: 74, hl3: 44, tk: 1, ty: 1.3, lw: 1.08, hk: 1.32};
const CUB: Geo = {shx: 66, shy: -100, hpx: -70, hpy: -98, fl1: 38, fl2: 36, hl1: 40, hl2: 36, hl3: 22, tk: 0.62, ty: 0.72, lw: 0.72, hk: 1.3};

const torsoPath = (g: Geo) => {
	const {shx: sx, shy: sy, hpx: hx, hpy: hy, tk: t, ty: v} = g;
	return [
		`M${sx + 62 * t},${sy + 15 * v}`,
		`C${sx + 64 * t},${sy - 40 * v} ${sx + 10 * t},${sy - 46 * v} ${sx - 30 * t},${sy - 40 * v}`,
		`C${sx - 120 * t},${sy - 30 * v} ${hx + 90 * t},${hy - 44 * v} ${hx + 10 * t},${hy - 42 * v}`,
		`C${hx - 54 * t},${hy - 38 * v} ${hx - 76 * t},${hy + 10 * v} ${hx - 52 * t},${hy + 50 * v}`,
		`C${hx - 40 * t},${hy + 78 * v} ${hx + 10 * t},${hy + 82 * v} ${hx + 40 * t},${hy + 68 * v}`,
		`C${hx + 120 * t},${hy + 80 * v} ${sx - 90 * t},${sy + 88 * v} ${sx - 20 * t},${sy + 78 * v}`,
		`C${sx + 30 * t},${sy + 72 * v} ${sx + 66 * t},${sy + 56 * v} ${sx + 62 * t},${sy + 15 * v} Z`,
	].join(' ');
};

/** 3/4 head facing +x. Origin = head centre; ~ 150 px wide. */
export const TigerHead: React.FC<{expr?: TigerExpr; mouth?: number; tongue?: number; lookX?: number; gray?: number; notch?: boolean; blink?: boolean; c?: string; cub?: boolean; carry?: React.ReactNode}> = ({expr = 'calm', mouth = 0, tongue = 0, lookX = 0, gray = 0, notch, blink, c = ORANGE, cub, carry}) => {
	const id = useId().replace(/:/g, '');
	const fur = gray > 0 ? mix(c, '#b8aca2', gray * 0.55) : c;
	const white = CREAM;
	const muzzleC = gray > 0 ? mix(white, '#d9d4cf', gray) : white;
	const ang = expr === 'angry';
	const jaw = Math.max(0, mouth) * 26;
	const eyeK = cub ? 1.25 : 1;
	const closed = blink || expr === 'sleep' || expr === 'happy';
	const ear = (x: number, y: number, r: number, k: number, far?: boolean) => (
		<g transform={`translate(${x},${y}) rotate(${r + (ang ? (far ? 30 : -30) : 0)}) scale(${k})`}>
			<path d="M-26,8 Q-30,-34 0,-38 Q30,-34 26,8 Z" fill={lit(far ? shade(fur, 0.06) : fur)} stroke={line(fur)} strokeWidth={OL} strokeLinejoin="round" />
			<path d="M-16,4 Q-18,-24 0,-27 Q18,-24 16,4 Z" fill={far ? '#2a1a22' : '#f7e3d2'} />
			{!far ? <path d="M-12,2 Q-6,-14 0,-18 M12,2 Q6,-14 0,-18" stroke="#fff" strokeWidth={3} opacity={0.8} fill="none" /> : null}
			{notch && !far ? <path d="M-10,-36 L0,-22 L10,-37 L0,-42Z" fill="#2a1722" opacity={0} /> : null}
			{notch && !far ? <path d="M-6,-40 L2,-24 L12,-36" fill="#fff" stroke="none" /> : null}
		</g>
	);
	const eye = (x: number, y: number, k: number, far?: boolean) => {
		const rx = 17 * k * eyeK;
		const ry = (expr === 'wide' ? 17 : 13) * k * eyeK;
		if (closed) {
			const up = expr === 'happy';
			return <path d={up ? `M${x - rx},${y + 3} Q${x},${y - ry * 1.1} ${x + rx},${y + 3}` : `M${x - rx},${y} Q${x},${y + ry * 0.8} ${x + rx},${y}`} stroke={INK} strokeWidth={5 * k} fill="none" strokeLinecap="round" />;
		}
		const ir = ry * (expr === 'soft' || cub ? 0.95 : 0.85);
		const px = x + lookX * 4 * k + (far ? 1 : 2);
		const cid = `${id}e${far ? 1 : 0}`;
		const lidA = ang ? 0.55 : expr === 'calm' || expr === 'sniff' ? 0.25 : expr === 'sad' ? 0.4 : 0;
		return (
			<g>
				<clipPath id={cid}>
					<path d={`M${x - rx},${y} Q${x - rx * 0.2},${y - ry * 1.5} ${x + rx},${y - ry * 0.2} Q${x + rx * 0.3},${y + ry * 1.3} ${x - rx},${y}Z`} />
				</clipPath>
				<path d={`M${x - rx},${y} Q${x - rx * 0.2},${y - ry * 1.5} ${x + rx},${y - ry * 0.2} Q${x + rx * 0.3},${y + ry * 1.3} ${x - rx},${y}Z`} fill="#f6e7b0" />
				<g clipPath={`url(#${cid})`}>
					<circle cx={px} cy={y} r={ir} fill={ball(gray > 0.5 ? '#d9b25a' : '#f2b134')} />
					<ellipse cx={px} cy={y} rx={ir * (expr === 'wide' || cub || expr === 'soft' ? 0.62 : 0.45)} ry={ir * 0.72} fill={INK} />
					{lidA > 0 ? <path d={ang ? `M${x - rx - 4},${y - ry * 1.4} L${x + rx + 4},${y - ry * 1.4} L${x + rx + 4},${y - ry * (1.2 - lidA * 1.6)} L${x - rx - 4},${y - ry * 0.4}Z` : expr === 'sad' ? `M${x - rx - 4},${y - ry * 1.4} L${x + rx + 4},${y - ry * 1.4} L${x + rx + 4},${y - ry * 0.1} L${x - rx - 4},${y - ry * 1.0}Z` : `M${x - rx - 4},${y - ry * 1.4} L${x + rx + 4},${y - ry * 1.4} L${x + rx + 4},${y - ry * (1.3 - lidA * 2.4)} L${x - rx - 4},${y - ry * (1.3 - lidA * 2.4)}Z`} fill={fur} /> : null}
				</g>
				<path d={`M${x - rx},${y} Q${x - rx * 0.2},${y - ry * 1.5} ${x + rx},${y - ry * 0.2}`} stroke={INK} strokeWidth={4.5 * k} fill="none" strokeLinecap="round" />
				<path d={`M${x - rx},${y} Q${x + rx * 0.3},${y + ry * 1.3} ${x + rx},${y - ry * 0.2}`} stroke={INK} strokeWidth={2.5 * k} fill="none" opacity={0.7} />
				<circle cx={px + ir * 0.35} cy={y - ir * 0.4} r={ir * 0.3} fill="#fff" />
				<circle cx={px - ir * 0.3} cy={y + ir * 0.35} r={ir * 0.13} fill="#fff" opacity={0.9} />
			</g>
		);
	};
	return (
		<g>
			{/* cheek ruff (behind) */}
			<path d="M-46,-40 L-86,-30 L-70,-12 L-98,0 L-76,12 L-98,30 L-70,34 L-84,56 L-50,52 L-46,74 L-14,62 L0,80 L14,62 Z" fill={lit(fur)} stroke={line(fur)} strokeWidth={OL} strokeLinejoin="round" />
			<path d="M-56,14 L-84,24 L-60,32 L-72,50 L-44,46 L-38,64 L-12,52Z" fill={white} />
			{ear(-34, -54, -18, 1)}
			{ear(50, -56, 22, 0.78, true)}
			{/* skull */}
			<ellipse cx={0} cy={0} rx={76} ry={66} fill={ball(fur)} stroke={line(fur)} strokeWidth={OL} />
			{/* cheeks + brows white */}
			<path d="M-62,10 Q-60,48 -10,52 Q10,40 6,20 Q-20,26 -40,6 Z" fill={white} opacity={0.95} />
			<ellipse cx={-10} cy={-30} rx={16} ry={8} fill={white} opacity={0.9} transform="rotate(-10 -10 -30)" />
			<ellipse cx={40} cy={-32} rx={12} ry={6} fill={white} opacity={0.9} transform="rotate(14 40 -32)" />
			{/* stripes */}
			<g fill={STRIPE}>
				<path d="M10,-64 Q14,-46 8,-36 Q20,-48 18,-64Z" />
				<path d="M-8,-60 Q-4,-48 -14,-40 Q4,-46 2,-62Z" />
				<path d="M28,-60 Q24,-48 32,-40 Q38,-52 36,-60Z" />
				<path d="M-74,-8 Q-50,-10 -36,-2 Q-52,-2 -74,4Z" />
				<path d="M-72,16 Q-52,14 -40,20 Q-54,22 -70,26Z" />
				<path d="M-60,-34 Q-44,-30 -36,-20 Q-50,-24 -64,-24Z" />
				<path d="M70,-14 Q58,-12 52,-4 Q62,-6 72,-4Z" />
			</g>
			{gray > 0 ? <ellipse cx={20} cy={20} rx={60} ry={40} fill="#e9e4de" opacity={gray * 0.7} /> : null}
			{/* eyes */}
			{eye(-8, -12, 1)}
			{eye(44, -14, 0.78, true)}
			{notch ? <path d="M-30,-36 L-2,8" stroke="#9c4b3a" strokeWidth={5} strokeLinecap="round" opacity={0.9} /> : null}
			{ang ? <path d="M-26,-30 L8,-22 M32,-26 L56,-34" stroke={INK} strokeWidth={5} strokeLinecap="round" /> : null}
			{/* open mouth + lower jaw */}
			{mouth > 0.05 ? (
				<g>
					<path d={`M-8,32 L66,30 Q${60 + jaw * 0.2},${36 + jaw * 0.9} ${50},${38 + jaw * 1.3} Q14,${40 + jaw * 1.2} -8,34 Z`} fill="#5a1420" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
					<path d={`M10,${36 + jaw * 0.9} Q34,${30 + jaw * 0.6} 54,${34 + jaw * 1.1}`} stroke="#ff7b8f" strokeWidth={10} strokeLinecap="round" fill="none" />
				</g>
			) : null}
			<g transform={`rotate(${jaw} -6 34)`}>
				<path d="M0,30 Q30,40 62,36 Q64,46 52,52 Q22,58 4,44 Z" fill={lit(muzzleC)} stroke={line(fur)} strokeWidth={OL} strokeLinejoin="round" />
				{mouth > 0.1 ? <path d="M42,38 l5,-14 l5,14 M18,40 l4,-10 l4,10" fill="#fff" stroke={INK} strokeWidth={2} /> : null}
			</g>
			{/* muzzle */}
			<path d="M4,22 Q0,0 30,-2 Q62,-6 76,16 Q80,34 60,38 Q34,44 4,22Z" fill={lit(muzzleC)} stroke={line(fur)} strokeWidth={3} strokeLinejoin="round" />
			<path d="M58,4 Q72,2 78,10 Q74,22 64,24 Q56,18 58,4Z" fill={ball('#d9776b')} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
			<path d="M64,24 L62,32" stroke={INK} strokeWidth={3} />
			{mouth <= 0.05 ? <path d={expr === 'happy' || expr === 'soft' ? 'M30,30 Q46,40 62,32 Q68,38 74,32' : 'M34,34 Q48,36 62,32 Q68,36 74,32'} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" /> : null}
			{tongue > 0.02 ? <path d={`M44,34 Q48,${40 + tongue * 40} 62,${42 + tongue * 38} Q74,${40 + tongue * 30} 68,34Z`} fill={ball('#ff8fa0')} stroke={INK} strokeWidth={3} /> : null}
			{[0, 1, 2].map((i) => (
				<circle key={i} cx={34 + i * 9} cy={20 + (i % 2) * 6} r={2} fill="#7a5a4a" />
			))}
			<g stroke="#fff" strokeWidth={2.4} opacity={0.9} strokeLinecap="round">
				<path d="M40,24 Q10,26 -14,22 M42,28 Q14,36 -10,40 M70,22 Q100,14 124,16 M70,26 Q100,30 122,36" fill="none" />
			</g>
			<path d="M-54,-38 A64,54 0 0 1 4,-60" stroke="#fff" strokeWidth={6} fill="none" opacity={0.3} strokeLinecap="round" />
			{carry ? <g transform={`translate(52,${44 + jaw})`}>{carry}</g> : null}
		</g>
	);
};

/** Front-facing tiger face for close-ups. Origin = head centre, ~260 px wide. */
export const TigerFace: React.FC<{expr?: TigerExpr; mouth?: number; tongue?: number; lookX?: number; lookY?: number; gray?: number; notch?: boolean; blink?: boolean; c?: string; cub?: boolean; ears?: number}> = ({expr = 'calm', mouth = 0, tongue = 0, lookX = 0, lookY = 0, gray = 0, notch, blink, c = ORANGE, cub, ears = 0}) => {
	const id = useId().replace(/:/g, '');
	const fur = gray > 0 ? mix(c, '#b8aca2', gray * 0.55) : c;
	const muzzleC = gray > 0 ? mix(CREAM, '#dcd8d2', gray) : CREAM;
	const ang = expr === 'angry';
	const closed = blink || expr === 'sleep' || expr === 'happy';
	const jaw = Math.max(0, mouth);
	const ek = cub ? 1.25 : 1;
	const earRot = (ang ? 34 : 0) + ears;
	const eye = (sx: number) => {
		const x = sx * 40;
		const y = -14;
		const rx = 23 * ek;
		const ry = (expr === 'wide' ? 23 : 17) * ek;
		if (closed) {
			const up = expr === 'happy';
			return <path d={up ? `M${x - rx},${y + 4} Q${x},${y - ry * 1.2} ${x + rx},${y + 4}` : `M${x - rx},${y} Q${x},${y + ry} ${x + rx},${y}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
		}
		const shape = `M${x - rx * sx},${y + ry * 0.3} Q${x - rx * 0.4 * sx},${y - ry * 1.3} ${x + rx * sx},${y - ry * 0.4} Q${x + rx * 0.5 * sx},${y + ry * 1.1} ${x - rx * sx},${y + ry * 0.3}Z`;
		const cid = `${id}f${sx > 0 ? 1 : 0}`;
		const ir = ry * (cub || expr === 'soft' ? 1.0 : 0.88);
		const px = x + lookX * 5;
		const py = y + lookY * 4;
		const lid = ang ? 0.55 : expr === 'calm' || expr === 'sniff' ? 0.22 : expr === 'sad' ? 0.35 : 0;
		return (
			<g>
				<clipPath id={cid}>
					<path d={shape} />
				</clipPath>
				<path d={shape} fill="#f6e7b0" />
				<g clipPath={`url(#${cid})`}>
					<circle cx={px} cy={py} r={ir} fill={ball(gray > 0.5 ? '#d9b25a' : '#f2b134')} />
					<ellipse cx={px} cy={py} rx={ir * (expr === 'wide' || cub || expr === 'soft' ? 0.6 : 0.42)} ry={ir * 0.74} fill={INK} />
					{lid > 0 ? <rect x={x - rx - 6} y={y - ry * 1.6} width={rx * 2 + 12} height={ry * (0.6 + lid * 1.8)} fill={fur} transform={ang ? `rotate(${sx * 16} ${x} ${y})` : expr === 'sad' ? `rotate(${-sx * 14} ${x} ${y})` : undefined} /> : null}
				</g>
				<path d={shape} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
				<circle cx={px + ir * 0.35} cy={py - ir * 0.4} r={ir * 0.3} fill="#fff" />
				<circle cx={px - ir * 0.32} cy={py + ir * 0.36} r={ir * 0.13} fill="#fff" />
			</g>
		);
	};
	const ruff = (sx: number) => (
		<g transform={`scale(${sx},1)`}>
			<path d="M60,-50 L120,-40 L100,-18 L136,-4 L104,12 L134,30 L98,40 L112,64 L72,60 L64,86 L30,70Z" fill={lit(fur)} stroke={line(fur)} strokeWidth={OL} strokeLinejoin="round" />
			<path d="M76,18 L110,28 L84,40 L96,60 L66,56 L58,76 L36,62Z" fill={CREAM} />
		</g>
	);
	const ear = (sx: number) => (
		<g transform={`translate(${sx * 70},-70) rotate(${sx * (-12 + earRot)})`}>
			<path d="M-30,10 Q-34,-40 0,-44 Q34,-40 30,10 Z" fill={lit(fur)} stroke={line(fur)} strokeWidth={OL} strokeLinejoin="round" />
			<path d="M-19,6 Q-20,-28 0,-31 Q20,-28 19,6 Z" fill="#f7e3d2" />
			{notch && sx < 0 ? <path d="M-8,-46 L2,-28 L14,-44Z" fill="#fff" /> : null}
		</g>
	);
	return (
		<g>
			{ruff(1)}
			{ruff(-1)}
			{ear(-1)}
			{ear(1)}
			<ellipse cx={0} cy={0} rx={104} ry={88} fill={ball(fur)} stroke={line(fur)} strokeWidth={OL} />
			{/* white face markings */}
			<path d="M-96,10 Q-92,58 -30,64 Q-6,44 -8,30 Q-50,36 -70,4Z" fill={CREAM} />
			<path d="M96,10 Q92,58 30,64 Q6,44 8,30 Q50,36 70,4Z" fill={CREAM} />
			<ellipse cx={-44} cy={-42} rx={20} ry={9} fill={CREAM} transform="rotate(-12 -44 -42)" />
			<ellipse cx={44} cy={-42} rx={20} ry={9} fill={CREAM} transform="rotate(12 44 -42)" />
			<g fill={STRIPE}>
				<path d="M-6,-86 Q-2,-66 -10,-52 Q4,-60 6,-86Z" />
				<path d="M-26,-82 Q-20,-68 -28,-58 Q-12,-64 -14,-84Z" />
				<path d="M26,-82 Q20,-68 28,-58 Q12,-64 14,-84Z" />
				{[-1, 1].map((sx) => (
					<g key={sx} transform={`scale(${sx},1)`}>
						<path d="M102,-14 Q76,-14 62,-4 Q80,-2 102,-2Z" />
						<path d="M100,14 Q78,12 66,20 Q82,22 98,26Z" />
						<path d="M90,-50 Q72,-44 64,-30 Q80,-34 96,-38Z" />
					</g>
				))}
			</g>
			{gray > 0 ? <ellipse cx={0} cy={28} rx={80} ry={44} fill="#ece7e1" opacity={gray * 0.75} /> : null}
			{eye(-1)}
			{eye(1)}
			{notch ? <path d="M-62,-44 L-30,18" stroke="#9c4b3a" strokeWidth={6} strokeLinecap="round" /> : null}
			{ang ? <path d="M-64,-36 L-22,-24 M64,-36 L22,-24" stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
			{jaw > 0.05 ? (
				<g>
					<path d={`M-44,36 L44,36 L42,${60 + jaw * 44} Q0,${78 + jaw * 50} -42,${60 + jaw * 44}Z`} fill="#5a1420" stroke={INK} strokeWidth={4} />
					<path d={`M-24,${46 + jaw * 34} Q0,${32 + jaw * 30} 24,${46 + jaw * 34}`} stroke="#ff7b8f" strokeWidth={16} fill="none" strokeLinecap="round" />
					<path d="M-34,48 l7,24 l7,-24 M20,48 l7,24 l7,-24" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
					<path d={`M-32,${66 + jaw * 44} l6,-18 l6,18 M20,${66 + jaw * 44} l6,-18 l6,18`} fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
				</g>
			) : null}
			<g transform={`translate(0,${jaw * 50})`}>
				<path d="M-34,46 Q0,54 34,46 Q34,66 0,70 Q-34,66 -34,46Z" fill={lit(muzzleC)} stroke={line(fur)} strokeWidth={OL} />
			</g>
			{/* muzzle */}
			<path d="M-46,30 Q-50,4 -16,2 L16,2 Q50,4 46,30 Q46,52 0,52 Q-46,52 -46,30Z" fill={lit(muzzleC)} stroke={line(fur)} strokeWidth={3} />
			<path d="M-20,4 Q0,-2 20,4 Q18,22 0,28 Q-18,22 -20,4Z" fill={ball('#d9776b')} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<path d="M0,28 L0,38" stroke={INK} strokeWidth={3.5} />
			{jaw <= 0.05 ? <path d={expr === 'happy' || expr === 'soft' ? 'M-26,36 Q-12,50 0,38 Q12,50 26,36' : 'M-22,40 Q-10,46 0,38 Q10,46 22,40'} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
			{tongue > 0.02 ? <path d={`M-16,42 Q-18,${56 + tongue * 50} 0,${60 + tongue * 50} Q18,${56 + tongue * 50} 16,42Z`} fill={ball('#ff8fa0')} stroke={INK} strokeWidth={3.5} /> : null}
			{[-1, 1].map((sx) =>
				[0, 1, 2].map((i) => <circle key={`${sx}${i}`} cx={sx * (14 + i * 9)} cy={34 + (i % 2) * 6} r={2.4} fill="#7a5a4a" />),
			)}
			<g stroke="#fff" strokeWidth={2.6} opacity={0.9} fill="none" strokeLinecap="round">
				<path d="M40,36 Q90,26 140,30 M40,42 Q90,48 136,60 M-40,36 Q-90,26 -140,30 M-40,42 Q-90,48 -136,60" />
			</g>
			<path d="M-70,-50 A90,76 0 0 1 -6,-82" stroke="#fff" strokeWidth={7} fill="none" opacity={0.3} strokeLinecap="round" />
		</g>
	);
};

/** Full tiger, side view. */
export const Tiger: React.FC<TigerProps> = ({x, y, s = 1, flip, cub, phase = 0, walk = 0, run, crouch = 0, mode = 'stand', expr = 'calm', mouth = 0, tongue = 0, tilt = 0, headDY = 0, lookX = 0, tail, gray = 0, notch, blink, color = ORANGE, noShadow, carry, rim}) => {
	const id = useId().replace(/:/g, '');
	const g = cub ? CUB : ADULT;
	const c = gray > 0 ? mix(color, '#b8aca2', gray * 0.4) : color;
	const p = phase * TAU;
	const amp = run ? 1 : walk;
	const A = (run ? 105 : 50) * g.lw;
	const H = (run ? 60 : 26) * g.lw;
	// body frame transform
	let bodyDY = crouch * 70 * g.lw;
	let bodyRot = 0;
	if (run) {
		bodyDY += -18 * g.lw - 14 * g.lw * Math.sin(p * 1) ** 2;
		bodyRot = 6 * Math.sin(p);
	} else bodyDY += -4 * amp * Math.abs(Math.cos(p));
	if (mode === 'sit') {
		bodyRot = -44;
		bodyDY = (-g.hpy - 70 * g.ty);
	}
	if (mode === 'lie') bodyDY = -g.shy - 82 * g.ty;
	const tr = (pt: Pt): Pt => {
		// rotate around hip then translate
		const a = (bodyRot * Math.PI) / 180;
		const dx = pt[0] - g.hpx;
		const dy = pt[1] - g.hpy;
		return [g.hpx + dx * Math.cos(a) - dy * Math.sin(a), g.hpy + dx * Math.sin(a) + dy * Math.cos(a) + bodyDY];
	};
		// legs
	const foot = (baseX: number, off: number, front: boolean): Pt => {
		const ph = p + off;
		const dx = A * amp * Math.sin(ph) * (front ? 1 : 1);
		const lift = H * amp * Math.max(0, Math.cos(ph));
		return [baseX + dx, -lift];
	};
	const offs = run ? [0, 0.35, Math.PI, Math.PI + 0.35] : [0, Math.PI, Math.PI / 2, Math.PI * 1.5];
	const frontLeg = (off: number, dxBase: number, far: boolean) => {
		const lc = far ? shade(c, 0.1) : c;
		const w = [50 * g.lw, 40 * g.lw];
		if (mode === 'lie') {
			const root = tr([g.shx + (far ? -10 : 0), g.shy + 25 * g.tk]);
			const elbow: Pt = [root[0] + 10 * g.lw, -18 * g.lw];
			const paw: Pt = [elbow[0] + (far ? 70 : 100) * g.lw, -14 * g.lw];
			return (
				<g key={`fl${far}`}>
					<Seg pts={[root, elbow, paw]} w={w} c={lc} />
					<Paw p={[paw[0] + 8 * g.lw, -2]} c={lc} k={g.lw * 1.05} flat />
				</g>
			);
		}
		const root = tr([g.shx + (far ? -14 : 0), g.shy + 40 * g.ty]);
		const t = foot(g.shx + 12 * g.lw + dxBase + (mode === 'sit' ? 40 * g.lw : 0), off, true);
		const wrist = reach(root, [t[0] - 4, t[1] - 16 * g.lw], g.fl1 + g.fl2 - 0.5);
		const elbow = ik(root, wrist, g.fl1, g.fl2, 1);
		return (
			<g key={`fl${far}`}>
				<Seg pts={[root, elbow, wrist]} w={w} c={lc} />
				<Paw p={[wrist[0] + 4 * g.lw, wrist[1] + 16 * g.lw]} c={lc} k={g.lw * 1.05} />
			</g>
		);
	};
	const hindLeg = (off: number, dxBase: number, far: boolean) => {
		const lc = far ? shade(c, 0.1) : c;
		if (mode === 'sit' || mode === 'lie') {
			const hip = tr([g.hpx + (far ? 10 : 0), g.hpy + 20 * g.tk]);
			const paw: Pt = [hip[0] + (mode === 'sit' ? 70 : 60) * g.lw, -2];
			return (
				<g key={`hl${far}`}>
					<Seg pts={[[hip[0] + 30 * g.lw, -26 * g.lw], paw]} w={[34 * g.lw]} c={lc} stripes={false} />
					<Paw p={[paw[0] + 6 * g.lw, -2]} c={lc} k={g.lw} flat />
					{!far ? <ellipse cx={hip[0] + 10 * g.lw} cy={hip[1] + 26 * g.lw} rx={74 * g.lw} ry={58 * g.lw} fill={lit(lc)} stroke={line(c)} strokeWidth={OL} /> : null}
					{!far ? <path d={`M${hip[0] - 30 * g.lw},${hip[1] + 4 * g.lw} q30,-10 50,10 M${hip[0] - 34 * g.lw},${hip[1] + 34 * g.lw} q30,-10 50,10`} stroke={STRIPE} strokeWidth={8 * g.lw} fill="none" strokeLinecap="round" /> : null}
				</g>
			);
		}
		const root = tr([g.hpx + 4 + (far ? 12 : 0), g.hpy + 40 * g.ty]);
		const t = foot(g.hpx + 6 * g.lw + dxBase, off, false);
		const hock: Pt = [t[0] - 18 * g.lw, t[1] - g.hl3];
		const hk = reach(root, hock, g.hl1 + g.hl2 - 0.5);
		const knee = ik(root, hk, g.hl1, g.hl2, -1);
		const pawPt: Pt = [hk[0] + 14 * g.lw, hk[1] + g.hl3];
		return (
			<g key={`hl${far}`}>
				<Seg pts={[root, knee, hk, pawPt]} w={[62 * g.lw, 38 * g.lw, 30 * g.lw]} c={lc} />
				<Paw p={[pawPt[0] + 6 * g.lw, pawPt[1]]} c={lc} k={g.lw * 1.05} />
			</g>
		);
	};
	// tail
	const tw = tail ?? Math.sin(phase * TAU * 0.5 + 1) * 0.5;
	const tb = tr([g.hpx - 56 * g.tk, g.hpy - 6 * g.ty]);
	const tl = 1 * g.tk;
	const low = mode === 'lie' ? 1 : crouch;
	const tailD =
		mode === 'lie'
			? `M${P(tb)} C${tb[0] - 60 * tl},${tb[1] + 40 * tl} ${tb[0] - 120 * tl},${-10} ${tb[0] - 40 * tl + tw * 30},${-8 * tl}`
			: `M${P(tb)} C${tb[0] - 70 * tl},${tb[1] + 40 * tl} ${tb[0] - 90 * tl + tw * 40},${tb[1] + (150 - 40 * (1 - low)) * tl} ${tb[0] - 150 * tl + tw * 70},${tb[1] + (120 + 70 * low - (run ? 120 : 0)) * tl}`;
	const tailW = 24 * g.tk;
	// head placement
	const shT = tr([g.shx, g.shy]);
	const hpos: Pt =
		mode === 'lie'
			? [g.shx + 88 * g.tk, bodyDY + g.shy - 30 * g.ty + (expr === 'sleep' ? 40 * g.ty : 0)]
			: mode === 'sit'
				? [shT[0] + 50 * g.tk, shT[1] - 40 * g.ty]
				: [shT[0] + (86 + 24 * crouch) * g.tk, shT[1] + (-30 + 40 * crouch) * g.ty];
	const headS = g.hk;
	const bodyT = `translate(0,${bodyDY}) rotate(${bodyRot} ${g.hpx} ${g.hpy})`;
	const tp = torsoPath(g);
	const n = cub ? 9 : 13;
	const stripes = Array.from({length: n}).map((_, i) => {
		const u = (i + 0.5) / n;
		const sx = g.hpx - 50 * g.tk + u * (g.shx - g.hpx + 40 * g.tk);
		const top = g.hpy - 60 * g.ty - Math.sin(u * Math.PI) * 4 * g.ty;
		const len = (46 + 52 * Math.abs(Math.sin(i * 2.3 + 0.7))) * g.ty;
		const w = (9 + 5 * Math.abs(Math.cos(i * 1.7))) * g.tk;
		const bend = (-16 - 10 * Math.sin(i * 1.3)) * g.tk;
		const main = `M${sx - w},${top} Q${sx + bend},${top + len * 0.55} ${sx + bend * 0.5},${top + len} Q${sx + bend + w * 0.9},${top + len * 0.5} ${sx + w},${top} Z`;
		const fork = i % 3 === 1 ? ` M${sx + bend * 0.7},${top + len * 0.5} Q${sx + bend * 1.6},${top + len * 0.7} ${sx + bend * 2.2},${top + len * 0.62} Q${sx + bend * 1.4},${top + len * 0.56} ${sx + bend * 0.7 + w},${top + len * 0.4} Z` : '';
		const low = i % 2 === 0 ? ` M${sx + 14 * g.tk},${g.hpy + 64 * g.ty} Q${sx + 4 * g.tk},${g.hpy + 30 * g.ty} ${sx + 8 * g.tk},${g.hpy + 12 * g.ty} Q${sx + 18 * g.tk},${g.hpy + 34 * g.ty} ${sx + 26 * g.tk},${g.hpy + 64 * g.ty} Z` : '';
		return main + fork + low;
	});
	return (
		<g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`}>
			{!noShadow ? <ellipse cx={(g.shx + g.hpx) / 2 + 10} cy={2} rx={(g.shx - g.hpx) * 0.82 + 30} ry={(mode === 'lie' ? 34 : 26) * g.tk} fill={SOFT()} /> : null}
			{/* far legs */}
			{hindLeg(offs[1], -16 * g.lw, true)}
			{frontLeg(offs[3], -18 * g.lw, true)}
			{/* tail */}
			<g fill="none" strokeLinecap="round">
				<path d={tailD} stroke={line(c)} strokeWidth={tailW + OL * 2} />
				<path d={tailD} stroke={lit(c)} strokeWidth={tailW} />
				<path d={tailD} stroke={STRIPE} strokeWidth={tailW} strokeDasharray={`${10 * g.tk} ${26 * g.tk}`} strokeDashoffset={-30 * g.tk} strokeLinecap="butt" opacity={0.9} />
			</g>
			{/* body */}
			<g transform={bodyT}>
				<clipPath id={`${id}t`}>
					<path d={tp} />
				</clipPath>
				<path d={tp} fill={lit(c)} />
				<g clipPath={`url(#${id}t)`}>
					<path d={`M${g.hpx + 10 * g.tk},${g.hpy + 120 * g.tk} L${g.hpx + 30 * g.tk},${g.hpy + 56 * g.tk} C${g.hpx + 120 * g.tk},${g.hpy + 64 * g.tk} ${g.shx - 80 * g.tk},${g.shy + 64 * g.tk} ${g.shx + 10 * g.tk},${g.shy + 40 * g.tk} C${g.shx + 50 * g.tk},${g.shy + 30 * g.tk} ${g.shx + 70 * g.tk},${g.shy + 20 * g.tk} ${g.shx + 80 * g.tk},${g.shy + 40 * g.tk} L${g.shx + 80 * g.tk},${g.shy + 140 * g.tk} Z`} fill={lit(CREAM)} />
					<ellipse cx={g.shx + 50 * g.tk} cy={g.shy + 40 * g.ty} rx={40 * g.tk} ry={60 * g.ty} fill={CREAM} />
					<g fill={STRIPE} opacity={0.95}>
						{stripes.map((d, i) => (
							<path key={i} d={d} />
						))}
					</g>
					<ellipse cx={(g.shx + g.hpx) / 2} cy={g.hpy - 46 * g.ty} rx={(g.shx - g.hpx) * 0.5} ry={16 * g.ty} fill="#fff" opacity={0.18} />
					{rim ? <path d={tp} fill="none" stroke={rim} strokeWidth={10} opacity={0.5} transform="translate(-4,-3)" /> : null}
					{gray > 0 ? <rect x={g.hpx - 100} y={g.shy - 100} width={g.shx - g.hpx + 200} height={300} fill="#bdb3aa" opacity={gray * 0.12} /> : null}
				</g>
				<path d={tp} fill="none" stroke={line(c)} strokeWidth={OL} strokeLinejoin="round" />
			</g>
			{/* near legs */}
			{hindLeg(offs[0], 0, false)}
			{frontLeg(offs[2], 0, false)}
			{/* head */}
			<g transform={`translate(${hpos[0]},${hpos[1] + headDY}) rotate(${tilt + (mode === 'lie' && expr === 'sleep' ? 8 : 0)}) scale(${headS})`}>
				<TigerHead expr={expr} mouth={mouth} tongue={tongue} lookX={lookX} gray={gray} notch={notch} blink={blink} c={c} cub={cub} carry={carry} />
			</g>
		</g>
	);
};

/** Soft glow eyes in the dark (night shots). */
export const NightEyes: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) =>
	k <= 0.01 ? null : (
		<g transform={`translate(${x},${y}) scale(${s})`} opacity={k}>
			{[-30, 30].map((dx) => (
				<g key={dx}>
					<circle cx={dx} cy={0} r={40} fill={glow('#d7ff7a', 0.7)} />
					<ellipse cx={dx} cy={0} rx={14} ry={10} fill="#e9ff9a" />
					<ellipse cx={dx} cy={0} rx={4} ry={9} fill="#1a2a10" />
				</g>
			))}
		</g>
	);
