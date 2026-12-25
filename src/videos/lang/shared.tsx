// Helpers shared by every shot file.
import React from 'react';
import {clamp, lerp, rnd, pop} from './core';
import {HEAD_CENTER_Y, Person, Pose, STAND, Expr, Look, blinkAt} from './kit/Person';
import {glow, lit, line, ball} from './kit/paint';
import {Blanket} from './kit/Scenes';
import {SCRIPT_FONTS, INK} from './kit/Fx';
import {YOU, YOU_PJ} from './kit/cast';

export type ShotFC = React.FC<{f: number}>;

export const cam = (x: number, y: number, z = 1, r = 0, sx = 0, sy = 0) => `translate(${960 + sx},${540 + sy}) rotate(${r}) scale(${z}) translate(${-x},${-y})`;

/** World position of a person's head centre (ignores lean). */
export const headAt = (x: number, y: number, s = 1, pose: Pose = STAND, flip = false, headScale = 1): [number, number] => [x + (flip ? -6 : 6) * s, y + (pose.bob + HEAD_CENTER_Y - (headScale - 1) * 58) * s];

/** Mouth position (for speech bubble tails). */
export const mouthAt = (x: number, y: number, s = 1, pose: Pose = STAND, flip = false): [number, number] => {
	const [hx, hy] = headAt(x, y, s, pose, flip);
	return [hx + (flip ? -26 : 26) * s, hy + 26 * s];
};

export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

/** Glyphs from many scripts spiralling into a point (the "understanding" effect). */
const GLYPHS = ['あ', '한', 'ع', 'ß', 'ñ', 'क', '中', 'Ж', 'ç', 'ω', 'ก', 'é', 'ö', 'ש', 'ü', '語', 'ã', 'λ', 'ğ', 'ø'];
export const Understand: React.FC<{f: number; at: number; x: number; y: number; r?: number; len?: number; n?: number}> = ({f, at, x, y, r = 240, len = 50, n = 16}) => {
	const d = f - at;
	if (d < 0 || d > len + 20) return null;
	const ring = clamp(d / 14) * (1 - clamp((d - len) / 20));
	return (
		<g>
			<circle cx={x} cy={y} r={r * 0.9} fill={glow('#ffd36b', 0.55 * ring)} />
			<circle cx={x} cy={y} r={r * (0.4 + 0.25 * clamp(d / 20))} fill="none" stroke="#ffe680" strokeWidth={5} opacity={ring * 0.8} filter="url(#bloom)" />
			{Array.from({length: n}).map((_, i) => {
				const t = clamp((d - i * 1.6) / 26);
				if (t <= 0 || t >= 1) return null;
				const a = rnd(i) * Math.PI * 2 + t * 3;
				const rr = r * (1.6 - 1.5 * t);
				return (
					<text key={i} x={x + Math.cos(a) * rr} y={y + Math.sin(a) * rr + 14} textAnchor="middle" fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={44 * (1.1 - t * 0.6)} fill="#fff3b0" stroke="#c9731a" strokeWidth={3} paintOrder="stroke" opacity={Math.sin(t * Math.PI)}>
						{GLYPHS[i % GLYPHS.length]}
					</text>
				);
			})}
		</g>
	);
};

/** Floating "hello" bubbles in many scripts, used in the hook and outro. */
export const HELLOS = ['Hello!', '¡Hola!', 'Bonjour!', 'Ciao!', 'こんにちは', '안녕하세요', 'مرحبا', 'नमस्ते', '你好', 'Olá!', 'Hallo!', 'Привет', 'Merhaba', 'สวัสดี', 'Jambo!', 'Hej!', 'Γεια σου', 'Salut!', 'Xin chào', 'Kia ora'];

export const MiniBubble: React.FC<{x: number; y: number; text: string; k?: number; c?: string; size?: number; rot?: number}> = ({x, y, text, k = 1, c = '#fffdf8', size = 40, rot = 0}) => {
	if (k <= 0.01) return null;
	const em = Array.from(text).reduce((a, ch) => a + (/[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 1.05 : 0.6), 0);
	const w = Math.max(120, em * size + 50);
	const h = size * 1.7;
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
			<g filter="url(#drop)">
				<path d={`M-16,${h / 2 - 6} L-26,${h / 2 + 26} L12,${h / 2 - 6}Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
				<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={c} stroke={INK} strokeWidth={4} />
				<path d={`M-12,${h / 2 - 2} L8,${h / 2 - 2}`} stroke={c} strokeWidth={7} />
			</g>
			<text x={0} y={size * 0.36} textAnchor="middle" fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={size} fill={INK}>
				{text}
			</text>
		</g>
	);
};

/** Hero lying in bed (head on pillow). */
export const HeroInBed: React.FC<{f: number; expr: Expr; night?: boolean; sit?: number; look?: Look; eyeX?: number}> = ({f, expr, night, sit = 0, look = YOU_PJ, eyeX = 0}) => (
	<g>
		<Person x={1540} y={676} s={0.95} flip rot={lerp(90, 10, sit)} look={look} expr={expr} blink={expr !== 'sleep' && blinkAt(f, 3)} eyeX={eyeX} pose={{...STAND, armF: [lerp(20, 30, sit), 30]}} noShadow />
		<Blanket night={night} lift={sit * 20} />
	</g>
);

export const BABY: Look = {skin: '#ffe0c8', hair: 'baby', hairColor: '#ff8a1f', eye: '#3c6e2f', top: '#ffd6e8', topStyle: 'tee', pants: '#ffd6e8', legs: 'shorts', shoes: '#ffe0c8', acc: ['blush'], headScale: 1.45};

/** Baby: big head, small body. */
export const Baby: React.FC<{x: number; y: number; s?: number; expr?: Expr; talk?: boolean; f?: number; pose?: Pose; flip?: boolean; eyeX?: number}> = ({x, y, s = 0.6, expr = 'happy', talk, f = 0, pose, flip, eyeX}) => (
	<Person x={x} y={y} s={s} look={BABY} expr={expr} talk={talk} flip={flip} eyeX={eyeX} blink={blinkAt(f, 9)} pose={pose ?? {...STAND, legB: [70, 80], legF: [80, 80], bob: 70, armF: [40 + Math.sin(f / 8) * 20, 40], armB: [30, 40]}} />
);

export const ChefHat: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-46} y={-30} width={92} height={34} rx={6} fill={lit('#ffffff')} stroke={line('#d5dcec')} strokeWidth={4} />
		{[-34, 0, 34].map((cx, i) => (
			<circle key={i} cx={cx} cy={-50 - (i === 1 ? 16 : 0)} r={34} fill={ball('#ffffff')} stroke={line('#d5dcec')} strokeWidth={4} />
		))}
		<rect x={-42} y={-36} width={84} height={20} fill="#fff" />
	</g>
);

/** Toothpaste smear on a cheek. */
export const Smear: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) =>
	k <= 0.01 ? null : (
		<g transform={`translate(${x},${y}) scale(${s * k})`}>
			<path d="M-18,-6 Q-4,-20 16,-10 Q24,4 6,10 Q-16,14 -18,-6Z" fill={ball('#e8fbff')} stroke="#7fc8e8" strokeWidth={3} />
			<path d="M-6,-6 q8,-4 14,2" stroke="#6fd3c6" strokeWidth={4} fill="none" strokeLinecap="round" />
		</g>
	);

/** a quick shake helper for screen shake */
export const shake = (f: number, at: number, amp = 14, len = 10) => {
	const d = f - at;
	if (d < 0 || d > len) return [0, 0];
	const k = amp * (1 - d / len);
	return [Math.sin(d * 7.3) * k, Math.cos(d * 5.1) * k];
};

export const popIn = pop;
export {YOU};
