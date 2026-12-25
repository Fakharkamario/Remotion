// Weight effects: dust, debris, cracks, quakes, heavy footsteps, water, ropes, plus host/caption helpers.
import React from 'react';
import {clamp, easeOut, lerp, mouthIn, pop, ramp, rnd} from '../core';
import {ball, glow, light, line, lit, mix, shade, vert} from '../../lang/kit/paint';
import {BigText, Card, Grade, Motes, Sparkle} from '../../lang/kit/Fx';
import {HPose, INK, breathe, blinkAt, P_EXPLAIN, walk} from '../../speed/kit/Hero';
import {You, YouProps} from './You';

export {cam} from '../../lang/shared';
export {Fact, NameTag, Bars, Hearts, NoCard} from '../../tiger/shared';
export type ShotFC = React.FC<{f: number}>;

export const GOLD = '#ffd23f';
export const RED = '#ff5a5a';

// ---------------------------------------------------------------- impacts
/** Ring of dust puffs thrown out along the ground from an impact at frame `at`. */
export const Dust: React.FC<{f: number; at: number; x: number; y: number; s?: number; n?: number; c?: string; len?: number}> = ({f, at, x, y, s = 1, n = 12, c = '#e8dcc8', len = 34}) => {
	const d = f - at;
	if (d < 0 || d > len) return null;
	const t = easeOut(d / len);
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			{Array.from({length: n}).map((_, i) => {
				const side = i % 2 ? 1 : -1;
				const r = 0.35 + rnd(i * 7 + at) * 0.75;
				const px = side * (30 + t * 260 * r);
				const py = -t * 70 * rnd(i * 3 + 1) - 6;
				const rr = (16 + rnd(i + 5) * 26) * (0.5 + t * 1.1);
				return <circle key={i} cx={px} cy={py} r={rr} fill={i % 3 ? c : light(c, 0.08)} opacity={0.85 * (1 - d / len)} />;
			})}
		</g>
	);
};
/** Chunks flying up on ballistic arcs. */
export const Debris: React.FC<{f: number; at: number; x: number; y: number; n?: number; c?: string | string[]; pow?: number; size?: number; spread?: number; life?: number; seed?: number}> = ({f, at, x, y, n = 14, c = '#a5683a', pow = 1, size = 22, spread = 1, life = 60, seed = 0}) => {
	const d = f - at;
	if (d < 0 || d > life) return null;
	const cs = Array.isArray(c) ? c : [c];
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const k = i + seed * 31;
				const vx = (rnd(k * 3 + 1) - 0.5) * 34 * spread * pow;
				const vy = -(14 + rnd(k * 5 + 2) * 26) * pow;
				const px = x + vx * d;
				const py = y + vy * d + 0.75 * d * d;
				const w = size * (0.6 + rnd(k + 9));
				const cc = cs[i % cs.length];
				return <path key={i} transform={`translate(${px},${py}) rotate(${d * (rnd(k) - 0.5) * 34})`} d={`M${-w},${-w * 0.4} L${w * 0.5},${-w * 0.6} L${w},${w * 0.2} L${-w * 0.3},${w * 0.6}Z`} fill={cc} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
			})}
		</g>
	);
};
/** Ground cracks spreading from a point (flattened for perspective). k = 0..1 growth. */
export const Cracks: React.FC<{x: number; y: number; k: number; s?: number; n?: number; seed?: number; c?: string; flat?: number; hole?: boolean}> = ({x, y, k, s = 1, n = 9, seed = 1, c = '#2a1c24', flat = 0.34, hole = true}) => {
	if (k <= 0.01) return null;
	return (
		<g transform={`translate(${x},${y}) scale(${s},${s * flat})`}>
			{hole ? <ellipse rx={110 * k} ry={100 * k} fill={c} opacity={0.35} /> : null}
			{Array.from({length: n}).map((_, i) => {
				const a = (i / n) * Math.PI * 2 + rnd(seed + i) * 0.5;
				const len = (190 + rnd(seed * 3 + i) * 220) * k;
				let d = 'M0,0';
				for (let j = 1; j <= 4; j++) {
					const r = (len * j) / 4;
					const aa = a + (rnd(seed * 7 + i * 5 + j) - 0.5) * 0.45;
					d += ` L${(Math.cos(aa) * r).toFixed(1)},${(Math.sin(aa) * r * (Math.sin(aa) < 0 ? 0.4 : 1)).toFixed(1)}`;
				}
				return <path key={i} d={d} stroke={c} strokeWidth={13 * (0.6 + rnd(i + seed) * 0.6)} fill="none" strokeLinejoin="round" strokeLinecap="round" />;
			})}
		</g>
	);
};
/** Ellipse crater with raised rim. */
export const Crater: React.FC<{x: number; y: number; r?: number; k?: number; c?: string}> = ({x, y, r = 200, k = 1, c = '#8a6a4a'}) =>
	k <= 0.01 ? null : (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<ellipse rx={r * 1.14} ry={r * 0.34} fill={lit(light(c, 0.08))} stroke={INK} strokeWidth={5} />
			<ellipse cy={6} rx={r * 0.96} ry={r * 0.24} fill={vert(shade(c, 0.26), shade(c, 0.12))} />
		</g>
	);

/** Damped shake from a list of hit frames. */
export const quake = (f: number, hits: number[], amp = 16, len = 14): [number, number] => {
	let x = 0;
	let y = 0;
	for (const h of hits) {
		const d = f - h;
		if (d < 0 || d > len) continue;
		const k = amp * Math.pow(1 - d / len, 1.6);
		x += Math.sin(d * 7.3) * k * 0.6;
		y += Math.cos(d * 5.1) * k;
	}
	return [x, y];
};

// ---------------------------------------------------------------- heavy footsteps
/** Frames at which a foot lands for a trudge of period T (2 steps per cycle), from 0 to `to`. */
export const stomps = (T: number, to: number, from = 0) => {
	const out: number[] = [];
	for (let k = 0; ; k++) {
		const h = Math.round(from + T * (0.25 + 0.5 * k));
		if (h > to) return out;
		out.push(h);
	}
};
export const trudgePose = (f: number, T: number, amp = 1): HPose => {
	const p = walk(f / T, amp);
	const d = (((f - T * 0.25) % (T / 2)) + T / 2) % (T / 2);
	return {...p, bob: (p.bob ?? 0) + 9 * Math.exp(-d / 3.2) * amp, lean: 5 * amp};
};
/** You, trudging from x0 at v px/frame: pose, squash on each landing, dust and foot cracks. */
export const Trudge: React.FC<Omit<YouProps, 'x' | 'pose' | 'f'> & {f: number; x0: number; v: number; T?: number; until?: number; from?: number; amp?: number; marks?: boolean; dustC?: string; stopPose?: HPose; markC?: string}> = ({f, x0, v, T = 30, until = 99999, from = 0, amp = 1, marks, dustC, stopPose, markC, s = 1.42, y, ...rest}) => {
	const t = clamp(f, from, until);
	const x = x0 + v * (t - from);
	const moving = f >= from && f < until;
	const hits = stomps(T, Math.min(f, until), from);
	const last = hits.length ? f - hits[hits.length - 1] : 99;
	const foot = (h: number, i: number) => x0 + v * (h - from) + (v >= 0 ? 1 : -1) * 34 * s * (i % 2 ? 0.9 : 1);
	return (
		<g>
			{marks ? hits.map((h, i) => <Cracks key={h} x={foot(h, i)} y={y + 4} k={0.42 * clamp((f - h) / 4 + 0.4)} s={0.7 * s} n={7} seed={i + 3} c={markC} />) : null}
			<You {...rest} f={f} x={x} y={y} s={s} flip={v < 0} still={moving} pose={moving ? trudgePose(f - from, T, amp) : (stopPose ?? {armL: [-10, -6], armR: [10, 6], legL: [-2, 0], legR: [2, 0]})} sq={moving || last < 8 ? 0.06 * Math.exp(-last / 2.5) : 0} />
			{hits.slice(-3).map((h, i) => (
				<Dust key={h} f={f} at={h} x={foot(h, hits.length - 3 + i)} y={y + 4} s={0.5 * s} n={8} c={dustC} len={24} />
			))}
		</g>
	);
};

// ---------------------------------------------------------------- water
export const Splash: React.FC<{f: number; at: number; x: number; y: number; s?: number; c?: string; n?: number}> = ({f, at, x, y, s = 1, c = '#8fd8ff', n = 26}) => {
	const d = f - at;
	if (d < 0 || d > 70) return null;
	const col = Math.sin(clamp(d / 40) * Math.PI);
	return (
		<g>
			<path d={`M${x - 150 * s},${y} C${x - 90 * s},${y - 60 * col * s} ${x - 60 * s},${y - 380 * col * s} ${x},${y - 520 * col * s} C${x + 60 * s},${y - 380 * col * s} ${x + 90 * s},${y - 60 * col * s} ${x + 150 * s},${y}Z`} fill={vert('#f4fcff', c)} stroke={INK} strokeWidth={4} opacity={0.92} />
			{Array.from({length: n}).map((_, i) => {
				const vx = (rnd(i * 3) - 0.5) * 30 * s;
				const vy = -(16 + rnd(i * 5) * 28) * s;
				const py = y + vy * d + 0.8 * d * d;
				if (py > y + 30) return null;
				return <ellipse key={i} cx={x + vx * d} cy={py} rx={(6 + rnd(i) * 12) * s} ry={(9 + rnd(i) * 14) * s} fill={i % 3 ? c : '#e8f9ff'} stroke={INK} strokeWidth={2.5} />;
			})}
			<ellipse cx={x} cy={y} rx={60 * s + d * 14 * s} ry={14 * s + d * 1.6} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - d / 70} />
		</g>
	);
};
export const Bubbles: React.FC<{f: number; x: number; y: number; n?: number; h?: number; w?: number; r?: number; seed?: number}> = ({f, x, y, n = 14, h = 600, w = 60, r = 10, seed = 0}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const T = 60 + rnd(i + seed) * 60;
			const t = ((f + rnd(i * 3 + seed) * T) % T) / T;
			return <circle key={i} cx={x + Math.sin(t * 9 + i) * w * 0.5 + (rnd(i * 7 + seed) - 0.5) * w} cy={y - t * h} r={r * (0.4 + rnd(i + 2 + seed)) * (0.6 + t * 0.7)} fill="#e8fbff" fillOpacity={0.35} stroke="#ffffff" strokeWidth={2.5} opacity={1 - t * 0.7} />;
		})}
	</g>
);
export const Rain: React.FC<{f: number; k?: number; n?: number; slant?: number; c?: string}> = ({f, k = 1, n = 80, slant = 0.22, c = '#dcecff'}) => (
	<g opacity={0.5 * k} stroke={c} strokeLinecap="round">
		{Array.from({length: n}).map((_, i) => {
			const sp = 46 + rnd(i) * 26;
			const y = ((rnd(i * 3) * 1400 + f * sp) % 1400) - 160;
			const x = rnd(i * 7) * 2300 - 60 - y * slant;
			const l = 46 + rnd(i + 5) * 40;
			return <path key={i} d={`M${x},${y} l${-l * slant},${l}`} strokeWidth={2 + rnd(i + 1) * 2.5} />;
		})}
	</g>
);
/** Rope through points with a thick braided look. */
export const Rope: React.FC<{d: string; w?: number}> = ({d, w = 13}) => (
	<g fill="none" strokeLinecap="round" strokeLinejoin="round">
		<path d={d} stroke={INK} strokeWidth={w + 8} />
		<path d={d} stroke="#d9a864" strokeWidth={w} />
		<path d={d} stroke="#a5743a" strokeWidth={w * 0.55} strokeDasharray="6 12" />
	</g>
);

// ---------------------------------------------------------------- the big iron weight + age cards
export const IronWeight: React.FC<{s?: number; text?: string; sub?: string; c?: string}> = ({s = 1, text = '1000', sub, c = '#4b5162'}) => (
	<g transform={`scale(${s})`}>
		<path d="M-52,-232 C-70,-320 70,-320 52,-232" fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" />
		<path d="M-52,-232 C-70,-320 70,-320 52,-232" fill="none" stroke={light(c, 0.08)} strokeWidth={30} strokeLinecap="round" />
		<path d="M-104,-230 L104,-230 Q124,-228 130,-206 L176,-22 Q180,0 156,0 L-156,0 Q-180,0 -176,-22 L-130,-206 Q-124,-228 -104,-230Z" fill={lit(c)} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
		<path d="M-112,-204 Q-104,-216 -90,-216 L40,-216" stroke={light(c, 0.35)} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.8} />
		<text y={sub ? -78 : -62} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={text.length > 3 ? 112 : 150} fill={GOLD} stroke={INK} strokeWidth={10} paintOrder="stroke">
			{text}
		</text>
		{sub ? (
			<text y={-24} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={42} fill="#e8ecf6">
				{sub}
			</text>
		) : null}
	</g>
);
/** Chapter card: the iron weight with your age on it slams down, the ground cracks, you bounce up beside it. */
export const AgeCard: React.FC<{f: number; age: number; c: string; dur: number; expr?: YouProps['expr']; vest?: boolean}> = ({f, age, c, expr = 'shock'}) => {
	const hit = 9;
	const fall = f < hit ? lerp(-900, 0, (f / hit) ** 2) : 0;
	const d = f - hit;
	const [sx, sy] = quake(f, [hit], 46, 18);
	const hop = d >= 0 ? Math.max(0, Math.sin(clamp(d / 16) * Math.PI)) * 190 + Math.max(0, Math.sin(clamp((d - 16) / 9) * Math.PI)) * 50 : 0;
	const land = d > 25 ? 0.1 * Math.exp(-(d - 25) / 3) : 0;
	const sqw = d >= 0 ? 0.1 * Math.exp(-d / 4) * Math.cos(d * 1.1) : 0;
	return (
		<g>
			<rect x={-100} y={-100} width={2200} height={1300} fill={vert(mix(c, '#ffffff', 0.12), mix(c, '#141230', 0.55))} />
			<g transform={`translate(960,820) rotate(${f * 0.7})`} opacity={0.16}>
				{Array.from({length: 20}).map((_, i) => (
					<path key={i} d="M0,0 L-90,-1500 L90,-1500Z" fill="#fff" transform={`rotate(${i * 18})`} />
				))}
			</g>
			<g transform={`translate(${sx},${sy})`}>
				<rect x={-200} y={830} width={2400} height={500} fill={vert(mix(c, '#141230', 0.4), mix(c, '#0a0818', 0.75))} />
				<rect x={-200} y={826} width={2400} height={10} fill={INK} />
				<Cracks x={840} y={880} k={easeOut(d / 7)} s={2.7} n={13} seed={age} />
				<g transform={`translate(840,${890 + fall}) scale(${1 + sqw},${1 - sqw})`}>
					<IronWeight s={2.1} text={String(age)} sub="AGE" />
				</g>
				<You age={age} x={1480} y={900 - hop} s={1.75} expr={d < 0 ? 'neutral' : d < 26 ? 'shock' : expr} f={f} lookX={-0.8} sq={land} pose={{armL: [d > 0 && d < 26 ? -140 : -20, -10], armR: [d > 0 && d < 26 ? 140 : 20, 10], legL: [-4, hop > 20 ? 30 : 0], legR: [4, hop > 20 ? 30 : 0]}} noShadow={hop > 60} />
				<Dust f={f} at={hit} x={840} y={900} s={2.6} n={20} len={40} c={mix(c, '#ffffff', 0.6)} />
				<Dust f={f} at={hit + 25} x={1480} y={900} s={1} n={10} c={mix(c, '#ffffff', 0.6)} />
				<Debris f={f} at={hit} x={840} y={860} n={16} pow={1.5} spread={1.8} c={[mix(c, '#141230', 0.4), mix(c, '#141230', 0.2)]} size={26} />
			</g>
			<Grade tint={c} tintA={0.05} vig={0.45} />
		</g>
	);
};

// ---------------------------------------------------------------- host / text helpers
export const HostYou: React.FC<Omit<YouProps, 'talk' | 'f'> & {f: number; id: string}> = ({f, id, pose = P_EXPLAIN, expr = 'talk', ...rest}) => {
	const t = mouthIn(id, f);
	return <You f={f} pose={pose} expr={t > 0.05 && expr === 'neutral' ? 'talk' : expr} talk={t} {...rest} />;
};
/** Explainer backdrop: dark studio with a slowly swinging iron weight and drafting grid. */
export const Lab: React.FC<{f: number; c?: string}> = ({f, c = '#2b3a78'}) => (
	<g>
		<rect x={-1400} y={-800} width={4800} height={2700} fill={vert(mix(c, '#ffffff', 0.05), mix(c, '#0a0a20', 0.65))} />
		<circle cx={960} cy={430} r={760} fill={glow(light(c, 0.25), 0.6)} />
		<g opacity={0.12} stroke="#fff" strokeWidth={2}>
			{Array.from({length: 30}).map((_, i) => (
				<path key={i} d={`M${-300 + i * 90 + ((f * 0.4) % 90)},-200 L${-300 + i * 90 + ((f * 0.4) % 90)},1300`} />
			))}
			{Array.from({length: 15}).map((_, i) => (
				<path key={`h${i}`} d={`M-300,${i * 90} L2300,${i * 90}`} />
			))}
		</g>
		<Motes f={f} n={22} color={GOLD} />
		<rect x={-1400} y={985} width={4800} height={600} fill={vert(mix(c, '#0a0a20', 0.45), '#07071a')} />
		<rect x={-1400} y={982} width={4800} height={6} fill={light(c, 0.15)} opacity={0.6} />
	</g>
);
/** Caption popping per word-beat. */
export const Say: React.FC<{f: number; at: number; out?: number; text: string; x?: number; y?: number; size?: number; color?: string; rot?: number; stamp?: boolean}> = ({f, at, out, text, x = 960, y = 160, size = 96, color = '#fff', rot = -2, stamp}) => {
	if (f < at || (out !== undefined && f > out + 7)) return null;
	const o = out !== undefined ? 1 - clamp((f - out) / 7) : 1;
	const k = stamp ? lerp(2.4, 1, easeOut((f - at) / 6)) * o : pop(f, at, 9) * o;
	return <BigText x={x} y={y} text={text} size={size} color={color} k={k} rot={rot + Math.sin((f - at) / 18) * 0.8} />;
};
/** Comic sound word that bursts and fades. */
export const Bang: React.FC<{f: number; at: number; x: number; y: number; text: string; size?: number; color?: string; rot?: number; life?: number}> = ({f, at, x, y, text, size = 130, color = GOLD, rot = -8, life = 22}) => {
	const d = f - at;
	if (d < 0 || d > life) return null;
	const k = pop(f, at, 6) * (1 + d * 0.006) * (1 - clamp((d - life + 6) / 6));
	return <BigText x={x + Math.sin(d * 3) * 4 * (1 - d / life)} y={y} text={text} size={size} color={color} k={k} rot={rot} />;
};
export const Pill: React.FC<{f: number; at: number; out?: number; x: number; y: number; text: string; c?: string; size?: number}> = ({f, at, out, x, y, text, c = GOLD, size = 42}) => {
	const k = pop(f, at, 9) * (out !== undefined ? 1 - clamp((f - out) / 8) : 1);
	if (k <= 0.01) return null;
	const w = text.length * size * 0.58 + 76;
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.9} rx={size * 0.95} fill={lit(c)} stroke={line(c)} strokeWidth={5} filter="url(#drop)" />
			<text y={size * 0.36} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={size} fill={INK}>
				{text}
			</text>
		</g>
	);
};
/** Speech bubble for character lines. */
export const Talk: React.FC<{f: number; at: number; out: number; x: number; y: number; text: string; tail?: number; size?: number}> = ({f, at, out, x, y, text, tail = -1, size = 50}) => {
	const k = pop(f, at, 7) * (1 - clamp((f - out) / 7));
	if (k <= 0.01) return null;
	const w = text.length * size * 0.56 + 80;
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<path d={`M${tail * 20 - 22},30 L${tail * 60},100 L${tail * 20 + 22},30Z`} fill="#fffdf8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<rect x={-w / 2} y={-size} width={w} height={size * 1.95} rx={size * 0.8} fill="#fffdf8" stroke={INK} strokeWidth={6} />
			<path d={`M${tail * 20 - 18},${size * 0.95 - 3} L${tail * 20 + 18},${size * 0.95 - 3}`} stroke="#fffdf8" strokeWidth={9} />
			<text y={size * 0.33} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={size} fill={INK}>
				{text}
			</text>
		</g>
	);
};
export const Fill: React.FC<{c: string; a?: number}> = ({c, a = 1}) => (a <= 0.005 ? null : <rect x={-1400} y={-900} width={4800} height={2900} fill={c} opacity={a} />);
/** Red digital scale readout with counting number. */
export const ScaleRead: React.FC<{v: number; unit?: string; c?: string; w?: number}> = ({v, unit = 'LB', c = '#ff5a5a', w = 330}) => (
	<g>
		<rect x={-w / 2} y={-56} width={w} height={112} rx={18} fill="#1a1626" stroke={INK} strokeWidth={7} />
		<text x={-8} y={30} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={82} fill={c}>
			{Math.round(v).toLocaleString('en-US')}
			<tspan fontSize={38} dx={12}>
				{unit}
			</tspan>
		</text>
	</g>
);
export {Card, Sparkle, ramp, breathe, ball};
