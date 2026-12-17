// Manga-style effects and bold on-screen text.
import React from 'react';
import {INK, clamp, pop, rnd} from '../core';
import {starPts} from './Person';

/** Horizontal speed streaks moving left. */
export const SpeedLines: React.FC<{f: number; amount?: number; color?: string; y0?: number; y1?: number; speed?: number; seed?: number}> = ({f, amount = 1, color = '#fff', y0 = 0, y1 = 1080, speed = 90, seed = 1}) => {
	const n = Math.round(26 * amount);
	return (
		<g opacity={clamp(amount)}>
			{Array.from({length: n}).map((_, i) => {
				const len = 180 + rnd(i * 3 + seed) * 420;
				const y = y0 + rnd(i * 7 + seed) * (y1 - y0);
				const span = 1920 + len + 400;
				const x = 1920 + 200 - ((f * speed * (0.7 + rnd(i + seed) * 0.6) + rnd(i * 11 + seed) * span) % span);
				return <path key={i} d={`M${x},${y} L${x + len},${y}`} stroke={color} strokeWidth={3 + rnd(i * 5) * 6} strokeLinecap="round" opacity={0.75} />;
			})}
		</g>
	);
};

/** Radial focus lines around (cx, cy). */
export const FocusLines: React.FC<{f: number; cx?: number; cy?: number; amount?: number; color?: string; inner?: number}> = ({f, cx = 960, cy = 540, amount = 1, color = INK, inner = 380}) => {
	const n = 60;
	return (
		<g opacity={clamp(amount)}>
			{Array.from({length: n}).map((_, i) => {
				const a = (i / n) * Math.PI * 2 + rnd(i) * 0.05;
				const jitter = rnd(i * 13 + Math.floor(f / 2)) * 120;
				const r0 = inner + jitter;
				const w = 4 + rnd(i * 3) * 10;
				const c = Math.cos(a);
				const s = Math.sin(a);
				const r1 = 1400;
				return <path key={i} d={`M${cx + c * r0},${cy + s * r0} L${cx + c * r1 - s * w},${cy + s * r1 + c * w} L${cx + c * r1 + s * w},${cy + s * r1 - c * w} Z`} fill={color} opacity={0.8} />;
			})}
		</g>
	);
};

/** Dust puffs that spawn at (x, y) every few frames and drift back. */
export const DustTrail: React.FC<{f: number; x: number; y: number; on?: boolean; every?: number; drift?: number; color?: string; size?: number}> = ({f, x, y, on = true, every = 3, drift = -26, color = '#f4efe6', size = 1}) => {
	if (!on) return null;
	const items = [];
	for (let k = 0; k < 9; k++) {
		const born = Math.floor(f / every) * every - k * every;
		const age = f - born;
		const t = age / (every * 9);
		const r = (18 + t * 46) * size * (0.7 + rnd(born) * 0.6);
		items.push(
			<circle key={k} cx={x + age * drift * (0.8 + rnd(born + 1) * 0.4)} cy={y - age * 1.5 - rnd(born + 2) * 20} r={r} fill={color} stroke={INK} strokeWidth={4} opacity={clamp(1 - t)} />,
		);
	}
	return <g>{items}</g>;
};

/** Rising smoke from (x,y). */
export const Smoke: React.FC<{f: number; x: number; y: number; amount?: number}> = ({f, x, y, amount = 1}) => (
	<g opacity={clamp(amount)}>
		{Array.from({length: 8}).map((_, k) => {
			const age = (f + k * 7) % 56;
			const t = age / 56;
			return <circle key={k} cx={x + Math.sin((f + k * 20) / 9) * 14 + (k % 2 ? 10 : -10)} cy={y - t * 170} r={12 + t * 34} fill="#c9c6d6" stroke={INK} strokeWidth={3} opacity={clamp(1.2 - t)} />;
		})}
	</g>
);

/** Star burst impact. */
export const Impact: React.FC<{f: number; at: number; x: number; y: number; s?: number; color?: string}> = ({f, at, x, y, s = 1, color = '#ffd23f'}) => {
	const d = f - at;
	if (d < 0 || d > 14) return null;
	const k = pop(f, at, 5) * (1 - Math.max(0, d - 8) / 6);
	return (
		<g transform={`translate(${x},${y}) scale(${s * k})`}>
			<polygon points={starPts(0, 0, 120, 10, 0.5)} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<polygon points={starPts(0, 0, 60, 10, 0.5)} fill="#fff" />
		</g>
	);
};

/** Little yellow "surprise" strokes near a head. */
export const Surprise: React.FC<{x: number; y: number; s?: number; rot?: number; color?: string}> = ({x, y, s = 1, rot = 0, color = '#ffd23f'}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		{[-40, 0, 40].map((a) => (
			<path key={a} d="M0,-30 L0,-80" transform={`rotate(${a})`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
		))}
		{[-40, 0, 40].map((a) => (
			<path key={`c${a}`} d="M0,-30 L0,-80" transform={`rotate(${a})`} stroke={color} strokeWidth={8} strokeLinecap="round" />
		))}
	</g>
);

export const Sweat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<path transform={`translate(${x},${y}) scale(${s})`} d="M0,-26 Q16,0 12,10 Q0,24 -12,10 Q-16,0 0,-26 Z" fill="#8fd3ff" stroke={INK} strokeWidth={4} />
);

export const Heart: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#ff4f7a'}) => (
	<path transform={`translate(${x},${y}) scale(${s})`} d="M0,30 C-50,-6 -40,-44 -14,-40 C-4,-38 0,-28 0,-24 C0,-28 4,-38 14,-40 C40,-44 50,-6 0,30 Z" fill={color} stroke={INK} strokeWidth={5} />
);

export const Zzz: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => (
	<g>
		{[0, 1, 2].map((i) => {
			const t = ((f + i * 20) % 60) / 60;
			return (
				<text key={i} x={x + t * 60 + i * 10} y={y - t * 120} fontFamily="Luckiest Guy" fontSize={40 + i * 10} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke" opacity={1 - t}>
					Z
				</text>
			);
		})}
	</g>
);

/** Speech / thought bubble with a tail pointing at (tx, ty) relative to its centre. */
export const Bubble: React.FC<{x: number; y: number; w: number; h: number; tx?: number; ty?: number; k?: number; think?: boolean; children?: React.ReactNode; fill?: string}> = ({x, y, w, h, tx = -60, ty = 120, k = 1, think, children, fill = '#fff'}) => (
	<g transform={`translate(${x},${y}) scale(${k})`}>
		{think ? (
			<>
				<circle cx={tx * 0.55} cy={ty * 0.6} r={18} fill={fill} stroke={INK} strokeWidth={5} />
				<circle cx={tx * 0.85} cy={ty * 0.9} r={10} fill={fill} stroke={INK} strokeWidth={5} />
			</>
		) : (
			<path d={`M${-w * 0.12},${h / 2 - 12} L${tx},${ty} L${w * 0.08},${h / 2 - 12} Z`} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		)}
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={think ? h / 2 : 40} fill={fill} stroke={INK} strokeWidth={6} />
		{!think ? <path d={`M${-w * 0.12 + 6},${h / 2 - 3} L${w * 0.08 - 6},${h / 2 - 3}`} stroke={fill} strokeWidth={10} /> : null}
		{children}
	</g>
);

/** Chunky outlined cartoon text. */
export const BigText: React.FC<{x: number; y: number; text: string; size?: number; color?: string; k?: number; rot?: number; anchor?: 'middle' | 'start' | 'end'; stroke?: number; font?: string}> = ({x, y, text, size = 110, color = '#fff', k = 1, rot = 0, anchor = 'middle', stroke, font = 'Luckiest Guy'}) => {
	if (k <= 0.001) return null;
	const sw = stroke ?? Math.max(8, size * 0.14);
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
			<text x={4} y={size * 0.1 + 6} textAnchor={anchor} fontFamily={font} fontSize={size} fill={INK} stroke={INK} strokeWidth={sw} strokeLinejoin="round">
				{text}
			</text>
			<text x={0} y={size * 0.1} textAnchor={anchor} fontFamily={font} fontSize={size} fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" paintOrder="stroke">
				{text}
			</text>
		</g>
	);
};

/** "YOU ↓" style label: text with an arrow pointing down to (x, y). */
export const Label: React.FC<{x: number; y: number; text: string; color?: string; k?: number; size?: number; up?: boolean}> = ({x, y, text, color = '#ffd23f', k = 1, size = 64, up}) => {
	if (k <= 0.001) return null;
	const dy = up ? 1 : -1;
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<path d={`M0,${dy * 10} L0,${dy * 70}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />
			<path d={`M0,${dy * 10} L0,${dy * 70}`} stroke={color} strokeWidth={8} strokeLinecap="round" />
			<path d={`M-22,${dy * 34} L0,${dy * 6} L22,${dy * 34}`} stroke={INK} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
			<path d={`M-22,${dy * 34} L0,${dy * 6} L22,${dy * 34}`} stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
			<BigText x={0} y={up ? 110 + size * 0.6 : -90} text={text} size={size} color={color} />
		</g>
	);
};

/** Speedometer gauge. value / max in mph. */
export const Gauge: React.FC<{x: number; y: number; value: number; max?: number; s?: number; unit?: string}> = ({x, y, value, max = 140, s = 1, unit = 'MPH'}) => {
	const a0 = -120;
	const a1 = 120;
	const a = a0 + (a1 - a0) * clamp(value / max);
	const arc = (r: number, from: number, to: number) => {
		const p = (d: number) => [Math.sin((d * Math.PI) / 180) * r, -Math.cos((d * Math.PI) / 180) * r];
		const [x0, y0] = p(from);
		const [x1, y1] = p(to);
		return `M${x0},${y0} A${r},${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1},${y1}`;
	};
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<circle r={170} fill="#1b1830" stroke={INK} strokeWidth={10} />
			<circle r={158} fill="none" stroke="#fff" strokeWidth={4} opacity={0.3} />
			<path d={arc(130, a0, 60)} stroke="#4dff7a" strokeWidth={18} fill="none" />
			<path d={arc(130, 60, 95)} stroke="#ffd23f" strokeWidth={18} fill="none" />
			<path d={arc(130, 95, a1)} stroke="#ff3b3b" strokeWidth={18} fill="none" />
			{Array.from({length: 8}).map((_, i) => {
				const d = a0 + (i * (a1 - a0)) / 7;
				const r = (d * Math.PI) / 180;
				return (
					<text key={i} x={Math.sin(r) * 96} y={-Math.cos(r) * 96 + 10} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill="#fff">
						{Math.round((i * max) / 7)}
					</text>
				);
			})}
			<g transform={`rotate(${a})`}>
				<path d="M-8,0 L0,-140 L8,0 Z" fill="#ff3b3b" stroke={INK} strokeWidth={4} />
			</g>
			<circle r={18} fill="#ddd" stroke={INK} strokeWidth={5} />
			<text x={0} y={90} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={54} fill="#fff">{Math.round(value)}</text>
			<text x={0} y={128} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill="#9aa0b5">{unit}</text>
		</g>
	);
};

export const Sparkle: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#fff6a8'}) => (
	<polygon transform={`translate(${x},${y}) scale(${s})`} points={starPts(0, 0, 30, 4, 0.3)} fill={color} stroke={INK} strokeWidth={3} />
);

/** Electric aura lines around a runner. */
export const Aura: React.FC<{f: number; x: number; y: number; r?: number; amount?: number}> = ({f, x, y, r = 170, amount = 1}) => (
	<g opacity={clamp(amount)}>
		<ellipse cx={x} cy={y} rx={r} ry={r * 1.25} fill="#fff36b" opacity={0.18} />
		{Array.from({length: 7}).map((_, i) => {
			const a = (i / 7) * Math.PI * 2 + f * 0.3;
			const rr = r * (0.9 + rnd(i + Math.floor(f / 3)) * 0.3);
			const x0 = x + Math.cos(a) * rr;
			const y0 = y + Math.sin(a) * rr * 1.25;
			return <path key={i} d={`M${x0},${y0} l${12},${-18} l${-8},${4} l${14},${-22}`} stroke="#fff36b" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
		})}
	</g>
);

export const Flash: React.FC<{f: number; at: number; len?: number; color?: string}> = ({f, at, len = 8, color = '#fff'}) => {
	const d = f - at;
	if (d < 0 || d > len) return null;
	return <rect x={-500} y={-500} width={2920} height={2080} fill={color} opacity={1 - d / len} />;
};
