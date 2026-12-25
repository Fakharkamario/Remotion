// Effects, text and the signature "translation" bubble.
import React from 'react';
import {clamp, pop, rnd, ramp, lerp} from '../core';
import {glow, lit, line, light, shade, vert} from './paint';

export const INK = '#24162e';
export const SCRIPT_FONTS = "'Noto Sans', 'Noto Sans JP', 'Noto Sans KR', 'Noto Sans SC', 'Noto Sans Arabic', 'Noto Sans Devanagari', 'Noto Sans Thai', sans-serif";

/** Chunky outlined title text with a soft drop shadow. */
export const BigText: React.FC<{x: number; y: number; text: string; size?: number; color?: string; k?: number; rot?: number; anchor?: 'middle' | 'start' | 'end'; font?: string; stroke?: string}> = ({x, y, text, size = 100, color = '#fff', k = 1, rot = 0, anchor = 'middle', font = 'Luckiest Guy', stroke = INK}) => {
	if (k <= 0.001) return null;
	const sw = Math.max(7, size * 0.13);
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`} opacity={clamp(k * 1.5)}>
			<text x={5} y={size * 0.1 + 8} textAnchor={anchor} fontFamily={font} fontSize={size} fill="#1a0f30" stroke="#1a0f30" strokeWidth={sw} strokeLinejoin="round" opacity={0.35}>
				{text}
			</text>
			<text x={0} y={size * 0.1} textAnchor={anchor} fontFamily={font} fontSize={size} fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" paintOrder="stroke">
				{text}
			</text>
			<text x={0} y={size * 0.1} textAnchor={anchor} fontFamily={font} fontSize={size} fill="#fff" opacity={0.25} clipPath="none" style={{mixBlendMode: 'soft-light'}}>
				{text}
			</text>
		</g>
	);
};

/** Label with a down arrow pointing at (x, y). */
export const Label: React.FC<{x: number; y: number; text: string; color?: string; k?: number; size?: number}> = ({x, y, text, color = '#ffd23f', k = 1, size = 56}) => {
	if (k <= 0.001) return null;
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<path d="M0,-10 L0,-70 M-20,-34 L0,-8 L20,-34" stroke={INK} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
			<path d="M0,-10 L0,-70 M-20,-34 L0,-8 L20,-34" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
			<BigText x={0} y={-92} text={text} size={size} color={color} />
		</g>
	);
};

/**
 * Speech bubble that shows the original language first, then "translates":
 * a golden shimmer sweeps across and the English line slides in underneath.
 * at = frame the bubble appears, tr = frame translation starts.
 */
export const TBubble: React.FC<{f: number; x: number; y: number; w: number; at: number; tr?: number; out?: number; orig: string; en?: string; tail?: [number, number]; size?: number; rtl?: boolean; dark?: boolean}> = ({f, x, y, w, at, tr, out, orig, en, tail = [-80, 120], size = 40, rtl, dark}) => {
	const k = pop(f, at, 9) * (out !== undefined ? 1 - clamp((f - out) / 8) : 1);
	if (k <= 0.001) return null;
	const t = tr !== undefined ? clamp((f - tr) / 14) : 0;
	const hasEn = !!en && tr !== undefined && f >= tr;
	const lines = wrap(orig, Math.floor(w / (size * 0.64)));
	const enLines = en ? wrap(en, Math.floor(w / (size * 0.52))) : [];
	const h1 = lines.length * size * 1.25 + 44;
	const h2 = hasEn ? enLines.length * size * 1.15 + 34 : 0;
	const h = h1 + h2 * ramp(f, tr ?? 0, 10);
	const fill = dark ? '#2b2440' : '#fffdf8';
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<g filter="url(#drop)">
				<path d={`M${-w * 0.1},${h / 2 - 14} L${tail[0]},${tail[1]} L${w * 0.08},${h / 2 - 14} Z`} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill={fill} stroke={INK} strokeWidth={5} />
				<path d={`M${-w * 0.1 + 5},${h / 2 - 3} L${w * 0.08 - 5},${h / 2 - 3}`} stroke={fill} strokeWidth={9} />
			</g>
			<clipPath id={`tbc${Math.round(x)}${Math.round(y)}`}>
				<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} />
			</clipPath>
			<g clipPath={`url(#tbc${Math.round(x)}${Math.round(y)})`}>
				{lines.map((ln, i) => (
					<text key={i} x={0} y={-h / 2 + 22 + size * 0.95 + i * size * 1.25} textAnchor="middle" fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={size} fill={dark ? '#fff' : INK} opacity={hasEn ? lerp(1, 0.55, t) : 1} direction={rtl ? 'rtl' : undefined}>
						{ln}
					</text>
				))}
				{tr !== undefined && f >= tr && f < tr + 18 ? (
					<rect x={lerp(-w / 2 - 160, w / 2, clamp((f - tr) / 16))} y={-h / 2} width={160} height={h} fill={glow('#ffd23f', 0.9)} transform={`skewX(-20)`} />
				) : null}
				{hasEn ? (
					<g opacity={t} transform={`translate(0,${(1 - t) * 14})`}>
						<path d={`M${-w / 2 + 30},${-h / 2 + h1 - 6} L${w / 2 - 30},${-h / 2 + h1 - 6}`} stroke="#e8c26a" strokeWidth={3} strokeDasharray="8 8" />
						{enLines.map((ln, i) => (
							<text key={i} x={0} y={-h / 2 + h1 + size * 0.85 + i * size * 1.15} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={size * 0.92} fill="#c9731a">
								{ln}
							</text>
						))}
					</g>
				) : null}
			</g>
			{hasEn && f < tr! + 22 ? [0, 1, 2, 3, 4].map((i) => <Sparkle key={i} x={(rnd(i) - 0.5) * w} y={-h / 2 + rnd(i + 3) * h} s={0.5 * Math.sin(clamp((f - tr!) / 22) * Math.PI)} />) : null}
		</g>
	);
};

export const wrap = (s: string, n: number) => {
	const words = s.split(' ');
	const out: string[] = [];
	let cur = '';
	for (const w of words) {
		if ((cur + ' ' + w).trim().length > n && cur) {
			out.push(cur.trim());
			cur = w;
		} else cur += ' ' + w;
	}
	if (cur.trim()) out.push(cur.trim());
	return out;
};

/** Plain bubble with arbitrary content (used for thought bubbles and icons). */
export const Bubble: React.FC<{x: number; y: number; w: number; h: number; k?: number; tail?: [number, number]; think?: boolean; fill?: string; children?: React.ReactNode}> = ({x, y, w, h, k = 1, tail = [-60, 110], think, fill = '#fffdf8', children}) => {
	if (k <= 0.001) return null;
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<g filter="url(#drop)">
				{think ? (
					<>
						<circle cx={tail[0] * 0.55} cy={tail[1] * 0.62} r={17} fill={fill} stroke={INK} strokeWidth={5} />
						<circle cx={tail[0] * 0.85} cy={tail[1] * 0.92} r={10} fill={fill} stroke={INK} strokeWidth={5} />
					</>
				) : (
					<path d={`M${-w * 0.1},${h / 2 - 14} L${tail[0]},${tail[1]} L${w * 0.08},${h / 2 - 14} Z`} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				)}
				<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={think ? h / 2 : 34} fill={fill} stroke={INK} strokeWidth={5} />
				{!think ? <path d={`M${-w * 0.1 + 5},${h / 2 - 3} L${w * 0.08 - 5},${h / 2 - 3}`} stroke={fill} strokeWidth={9} /> : null}
			</g>
			{children}
		</g>
	);
};

export const Sparkle: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#fff6b0'}) =>
	s <= 0.01 ? null : (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<circle r={30} fill={glow(color, 0.7)} />
			<path d="M0,-30 Q4,-4 30,0 Q4,4 0,30 Q-4,4 -30,0 Q-4,-4 0,-30 Z" fill={color} stroke="#f2b134" strokeWidth={2} />
		</g>
	);

/** Manga focus lines (soft). */
export const FocusLines: React.FC<{f: number; cx?: number; cy?: number; amount?: number; color?: string; inner?: number}> = ({f, cx = 960, cy = 540, amount = 1, color = '#ffffff', inner = 420}) => (
	<g opacity={clamp(amount)}>
		{Array.from({length: 56}).map((_, i) => {
			const a = (i / 56) * Math.PI * 2 + rnd(i) * 0.05;
			const r0 = inner + rnd(i * 13 + Math.floor(f / 2)) * 120;
			const w = 3 + rnd(i * 3) * 9;
			const c = Math.cos(a), s = Math.sin(a), r1 = 1400;
			return <path key={i} d={`M${cx + c * r0},${cy + s * r0} L${cx + c * r1 - s * w},${cy + s * r1 + c * w} L${cx + c * r1 + s * w},${cy + s * r1 - c * w} Z`} fill={color} opacity={0.55} />;
		})}
	</g>
);

export const SpeedLines: React.FC<{f: number; amount?: number; color?: string; y0?: number; y1?: number; speed?: number}> = ({f, amount = 1, color = '#fff', y0 = 0, y1 = 1080, speed = 90}) => (
	<g opacity={clamp(amount)}>
		{Array.from({length: 22}).map((_, i) => {
			const len = 180 + rnd(i * 3) * 380;
			const y = y0 + rnd(i * 7) * (y1 - y0);
			const span = 2500;
			const x = 2100 - ((f * speed * (0.7 + rnd(i) * 0.6) + rnd(i * 11) * span) % span);
			return <path key={i} d={`M${x},${y} L${x + len},${y}`} stroke={color} strokeWidth={2 + rnd(i * 5) * 5} strokeLinecap="round" opacity={0.6} />;
		})}
	</g>
);

export const Impact: React.FC<{f: number; at: number; x: number; y: number; s?: number; color?: string}> = ({f, at, x, y, s = 1, color = '#ffd23f'}) => {
	const d = f - at;
	if (d < 0 || d > 14) return null;
	const k = pop(f, at, 5) * (1 - Math.max(0, d - 8) / 6);
	const pts = Array.from({length: 20}).map((_, i) => {
		const a = (i * Math.PI) / 10;
		const r = i % 2 ? 55 : 120;
		return `${Math.cos(a) * r},${Math.sin(a) * r}`;
	});
	return (
		<g transform={`translate(${x},${y}) scale(${s * k})`}>
			<circle r={140} fill={glow('#fff3b0', 0.8)} />
			<polygon points={pts.join(' ')} fill={lit(color)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		</g>
	);
};

export const Surprise: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) =>
	s <= 0.01 ? null : (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
			{[-40, 0, 40].map((a) => (
				<g key={a} transform={`rotate(${a})`}>
					<path d="M0,-30 L0,-78" stroke={INK} strokeWidth={15} strokeLinecap="round" />
					<path d="M0,-30 L0,-78" stroke="#ffd23f" strokeWidth={7} strokeLinecap="round" />
				</g>
			))}
		</g>
	);

export const Sweat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<path transform={`translate(${x},${y}) scale(${s})`} d="M0,-26 Q16,0 12,10 Q0,24 -12,10 Q-16,0 0,-26 Z" fill={lit('#9fdcff')} stroke={INK} strokeWidth={3.5} />
);

export const Heart: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#ff4f7a'}) => (
	<path transform={`translate(${x},${y}) scale(${s})`} d="M0,30 C-50,-6 -40,-44 -14,-40 C-4,-38 0,-28 0,-24 C0,-28 4,-38 14,-40 C40,-44 50,-6 0,30 Z" fill={lit(color)} stroke={INK} strokeWidth={4} />
);

export const Note: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#7b5cff'}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M0,0 L0,-60 L34,-70 L34,-10" stroke={INK} strokeWidth={6} fill="none" />
		<ellipse cx={-8} cy={2} rx={12} ry={9} fill={lit(color)} stroke={INK} strokeWidth={4} />
		<ellipse cx={26} cy={-8} rx={12} ry={9} fill={lit(color)} stroke={INK} strokeWidth={4} />
	</g>
);

export const Flash: React.FC<{f: number; at: number; len?: number; color?: string}> = ({f, at, len = 8, color = '#fff'}) => {
	const d = f - at;
	if (d < 0 || d > len) return null;
	return <rect x={-600} y={-600} width={3120} height={2280} fill={color} opacity={1 - d / len} />;
};

/** Floating dust motes in light (adds depth to interiors). */
export const Motes: React.FC<{f: number; n?: number; x0?: number; x1?: number; y0?: number; y1?: number; color?: string}> = ({f, n = 24, x0 = 0, x1 = 1920, y0 = 0, y1 = 1080, color = '#fff6d8'}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const x = x0 + ((rnd(i) * (x1 - x0) + f * (0.3 + rnd(i + 1) * 0.5)) % (x1 - x0));
			const y = y0 + ((rnd(i + 2) * (y1 - y0) - f * (0.2 + rnd(i + 3) * 0.3) + (y1 - y0) * 10) % (y1 - y0));
			return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 4) * 4} fill={color} opacity={0.25 + 0.35 * Math.sin(f / 20 + i)} />;
		})}
	</g>
);

/** Bokeh circles for night/evening backgrounds. */
export const Bokeh: React.FC<{f: number; n?: number; colors?: string[]; y0?: number; y1?: number}> = ({f, n = 18, colors = ['#ffd08a', '#ff9fb2', '#9fd3ff'], y0 = 0, y1 = 700}) => (
	<g>
		{Array.from({length: n}).map((_, i) => (
			<circle key={i} cx={(rnd(i) * 2200 - 140 + f * 0.2 * (rnd(i + 9) - 0.5)) % 2200} cy={y0 + rnd(i + 3) * (y1 - y0)} r={18 + rnd(i + 5) * 46} fill={glow(colors[i % colors.length], 0.5 + 0.2 * Math.sin(f / 30 + i))} />
		))}
	</g>
);

/** Light shafts from a window: polygon list of beams. */
export const Shafts: React.FC<{f: number; x: number; y: number; w: number; len?: number; angle?: number; color?: string; a?: number}> = ({f, x, y, w, len = 900, angle = 28, color = '#fff2c4', a = 0.22}) => {
	const dx = Math.tan((angle * Math.PI) / 180) * len;
	return (
		<g style={{mixBlendMode: 'screen'}} opacity={a * (0.85 + 0.15 * Math.sin(f / 40))}>
			{[0, 0.35, 0.7].map((o, i) => (
				<polygon key={i} points={`${x + o * w},${y} ${x + o * w + w * 0.25},${y} ${x + o * w + w * 0.25 + dx},${y + len} ${x + o * w + dx - 40},${y + len}`} fill={vert(color, '#000000')} opacity={0.9 - i * 0.2} />
			))}
		</g>
	);
};

/** Screen-space grade: vignette + warm/cool tint. Draw last, outside the camera. */
export const Grade: React.FC<{tint?: string; tintA?: number; vig?: number}> = ({tint = '#ffb36b', tintA = 0.06, vig = 0.42}) => (
	<g pointerEvents="none">
		<defs>
			<radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
				<stop offset="0.55" stopColor="#120a24" stopOpacity={0} />
				<stop offset="1" stopColor="#120a24" stopOpacity={vig} />
			</radialGradient>
		</defs>
		<rect width={1920} height={1080} fill={tint} opacity={tintA} style={{mixBlendMode: 'soft-light'}} />
		<rect width={1920} height={1080} fill="url(#vignette)" />
	</g>
);

/** A shaded panel/card used for facts. */
export const Card: React.FC<{x: number; y: number; w: number; h: number; k?: number; color?: string; rot?: number; children?: React.ReactNode}> = ({x, y, w, h, k = 1, color = '#fffdf8', rot = 0, children}) =>
	k <= 0.001 ? null : (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
			<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={36} fill={lit(color)} stroke={line(color)} strokeWidth={6} filter="url(#drop)" />
			<rect x={-w / 2 + 12} y={-h / 2 + 10} width={w - 24} height={h * 0.3} rx={28} fill={light(color, 0.2)} opacity={0.35} />
			{children}
		</g>
	);

export {shade, light};
