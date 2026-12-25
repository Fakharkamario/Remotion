// Helpers shared by tiger shot files.
import React from 'react';
import {clamp, pop, rnd, lerp} from './core';
import {glow, lit, line, ball} from '../lang/kit/paint';
import {BigText, INK, Card} from '../lang/kit/Fx';

export {cam, headAt, mouthAt, shake, Baby, BABY, MiniBubble, fmt} from '../lang/shared';
export type ShotFC = React.FC<{f: number}>;

/** Puff of air from a nose (the chuff), with optional label. */
export const Chuff: React.FC<{f: number; at: number; x: number; y: number; s?: number; dir?: number; label?: boolean}> = ({f, at, x, y, s = 1, dir = 1, label = true}) => {
	const d = f - at;
	if (d < 0 || d > 34) return null;
	const t = d / 34;
	return (
		<g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
			{[0, 1, 2, 3].map((i) => {
				const tt = clamp(t * 1.4 - i * 0.08);
				return <circle key={i} cx={30 + tt * (80 + i * 30)} cy={(i - 1.5) * 18 * tt} r={14 + tt * 26} fill="#ffffff" opacity={0.75 * (1 - tt)} />;
			})}
			{label ? (
				<g transform={`scale(${dir},1)`}>
					<BigText x={dir * 150} y={-60} text="CHUFF!" size={60} color="#ffe08a" k={pop(d, 0, 8) * (1 - clamp((d - 24) / 10))} rot={-6} />
				</g>
			) : null}
		</g>
	);
};

/** Big pop-in fact card with a headline number and a caption line. */
export const Fact: React.FC<{f: number; at: number; out?: number; x?: number; y?: number; big: string; sub: string; color?: string; w?: number; rot?: number}> = ({f, at, out, x = 960, y = 200, big, sub, color = '#ffd23f', w = 760, rot = -2}) => {
	const k = pop(f, at, 10) * (out !== undefined ? 1 - clamp((f - out) / 8) : 1);
	if (k <= 0.01) return null;
	return (
		<Card x={x} y={y} w={w} h={230} k={k} rot={rot} color="#fffdf6">
			<BigText x={0} y={-10} text={big} size={96} color={color} />
			<text x={0} y={72} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={INK}>
				{sub}
			</text>
		</Card>
	);
};

/** Name tag that pops in with a little string. */
export const NameTag: React.FC<{f: number; at: number; x: number; y: number; name: string; color?: string; out?: number}> = ({f, at, x, y, name, color = '#ff8a1f', out}) => {
	const k = pop(f, at, 10) * (out !== undefined ? 1 - clamp((f - out) / 8) : 1);
	if (k <= 0.01) return null;
	const w = name.length * 36 + 70;
	return (
		<g transform={`translate(${x},${y}) scale(${k}) rotate(${Math.sin(f / 12) * 3})`}>
			<path d="M0,40 L0,90" stroke={INK} strokeWidth={4} />
			<rect x={-w / 2} y={-40} width={w} height={80} rx={20} fill={lit(color)} stroke={line(color)} strokeWidth={5} filter="url(#drop)" />
			<text x={0} y={18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={54} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">
				{name}
			</text>
		</g>
	);
};

/** Measurement arrow between two x positions at y. */
export const Measure: React.FC<{x0: number; x1: number; y: number; k: number; text: string}> = ({x0, x1, y, k, text}) => {
	if (k <= 0.01) return null;
	const xm = lerp(x0, x1, 0.5);
	const xa = lerp(xm, x0, k);
	const xb = lerp(xm, x1, k);
	return (
		<g>
			<path d={`M${xa},${y} L${xb},${y} M${xa},${y - 26} L${xa},${y + 26} M${xb},${y - 26} L${xb},${y + 26}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
			<path d={`M${xa},${y} L${xb},${y} M${xa},${y - 26} L${xa},${y + 26} M${xb},${y - 26} L${xb},${y + 26}`} stroke="#ffd23f" strokeWidth={6} strokeLinecap="round" />
			<BigText x={xm} y={y - 50} text={text} size={64} color="#ffd23f" k={clamp(k * 1.3)} />
		</g>
	);
};

/** Crossed-out icon card (e.g. ZOO / PET). */
export const NoCard: React.FC<{f: number; at: number; x: number; y: number; text: string; children?: React.ReactNode}> = ({f, at, x, y, text, children}) => {
	const k = pop(f, at, 9);
	if (k <= 0.01) return null;
	const xk = clamp((f - at - 10) / 8);
	return (
		<Card x={x} y={y} w={360} h={360} k={k} rot={rnd(x) * 8 - 4}>
			{children}
			<BigText x={0} y={140} text={text} size={60} color="#ffffff" />
			<path d={`M-130,-130 L${-130 + 260 * xk},${-130 + 260 * xk}`} stroke="#e63946" strokeWidth={26} strokeLinecap="round" />
			<path d={`M130,-130 L${130 - 260 * clamp(xk * 2 - 1)},${-130 + 260 * clamp(xk * 2 - 1)}`} stroke="#e63946" strokeWidth={26} strokeLinecap="round" opacity={xk > 0.5 ? 1 : 0} />
		</Card>
	);
};

/** Floating hearts rising (affection). */
export const Hearts: React.FC<{f: number; at: number; x: number; y: number; n?: number; c?: string}> = ({f, at, x, y, n = 6, c = '#ff4f7a'}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const d = f - at - i * 6;
			if (d < 0 || d > 60) return null;
			const t = d / 60;
			const hx = x + Math.sin(d / 8 + i) * 40 + (rnd(i) - 0.5) * 160;
			const hy = y - t * 260;
			return (
				<path key={i} transform={`translate(${hx},${hy}) scale(${0.8 + rnd(i + 2)})`} d="M0,12 C-30,-10 -18,-34 0,-18 C18,-34 30,-10 0,12Z" fill={ball(c)} stroke={INK} strokeWidth={3} opacity={Math.sin(t * Math.PI)} />
			);
		})}
	</g>
);

/** Glow orb behind a subject for emphasis. */
export const Halo: React.FC<{x: number; y: number; r: number; c?: string; a?: number}> = ({x, y, r, c = '#fff3c0', a = 0.5}) => <circle cx={x} cy={y} r={r} fill={glow(c, a)} />;

/** Letterbox bars for dramatic moments. */
export const Bars: React.FC<{k: number}> = ({k}) =>
	k <= 0.01 ? null : (
		<g>
			<rect x={0} y={0} width={1920} height={110 * k} fill="#000" />
			<rect x={0} y={1080 - 110 * k} width={1920} height={110 * k} fill="#000" />
		</g>
	);
