// Helpers shared by the "choose your speed" shot files.
import React from 'react';
import {clamp, pop, lerp, rnd, mouthIn, ramp} from './core';
import {glow, lit, line, vert, mix, blurId} from '../lang/kit/paint';
import {BigText, Card, Grade} from '../lang/kit/Fx';
import {Hero, HeroProps, INK, breathe, blinkAt, P_EXPLAIN} from './kit/Hero';
import {Dial, SPEED_C, dialAngle, speedIdx} from './kit/Props';
import {HostBG} from './kit/Sets';

export {cam, shake} from '../lang/shared';
export {Fact, NameTag, Bars, Hearts, Halo, Measure, NoCard} from '../tiger/shared';
export type ShotFC = React.FC<{f: number}>;

/** Filters used across shots (frozen world desaturation, etc). Render once per frame. */
export const SpeedDefs: React.FC = () => (
	<defs>
		<filter id="desat" x="-10%" y="-10%" width="120%" height="120%">
			<feColorMatrix type="saturate" values="0.28" />
			<feComponentTransfer>
				<feFuncR type="linear" slope="0.9" intercept="0.06" />
				<feFuncG type="linear" slope="0.92" intercept="0.07" />
				<feFuncB type="linear" slope="0.95" intercept="0.1" />
			</feComponentTransfer>
		</filter>
		<filter id="desatHalf">
			<feColorMatrix type="saturate" values="0.5" />
		</filter>
		<filter id="cool">
			<feColorMatrix type="matrix" values="0.8 0 0 0 0  0 0.9 0 0 0.02  0 0 1.1 0 0.06  0 0 0 1 0" />
		</filter>
	</defs>
);

/** Wrap a "frozen" world: desaturated (k=1) mixed with full colour. */
export const Frozen: React.FC<{k?: number; children: React.ReactNode}> = ({k = 1, children}) =>
	k <= 0.01 ? (
		<g>{children}</g>
	) : k >= 0.99 ? (
		<g filter="url(#desat)">{children}</g>
	) : (
		<g>
			<g>{children}</g>
			<g filter="url(#desat)" opacity={k}>
				{children}
			</g>
		</g>
	);

/** Speed colour grade. */
export const SpeedGrade: React.FC<{sp: string; a?: number; vig?: number}> = ({sp, a = 0.12, vig = 0.45}) => <Grade tint={SPEED_C[sp] ?? '#ffb36b'} tintA={a} vig={vig} />;

/** HUD pill: day + speed (top-left). */
export const Badge: React.FC<{f: number; day: string; sp: string; at?: number; x?: number; y?: number; time?: string}> = ({f, day, sp, at = 0, x = 70, y = 64, time}) => {
	const k = pop(f, at, 12);
	if (k <= 0.01) return null;
	const c = SPEED_C[sp] ?? '#ffd23f';
	const w = day.length * 26 + 190 + (time ? 160 : 0);
	return (
		<g transform={`translate(${x},${y}) scale(${k})`} opacity={0.96}>
			<rect x={0} y={0} width={w} height={74} rx={37} fill="#141428" opacity={0.78} stroke={c} strokeWidth={4} />
			<circle cx={37} cy={37} r={22} fill={glow(c, 0.9)} />
			<circle cx={37} cy={37} r={13} fill={c} opacity={0.6 + 0.4 * Math.sin(f / 6)} />
			<text x={72} y={50} fontFamily="Fredoka" fontWeight={700} fontSize={36} fill="#fff">
				{day}
			</text>
			<text x={day.length * 26 + 90} y={52} fontFamily="Luckiest Guy" fontSize={42} fill={c}>
				{sp}X
			</text>
			{time ? (
				<text x={w - 30} y={50} textAnchor="end" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#dfe3ff">
					{time}
				</text>
			) : null}
		</g>
	);
};

/** Big day transition card: day name, the dial turns from `from` speed to `to`, speed label slams in. */
export const DayCard: React.FC<{f: number; day: string; from?: string; to: string; dur: number; sub?: string}> = ({f, day, from = '1', to, dur, sub}) => {
	const c = SPEED_C[to];
	const turn = ramp(f, 6, 16);
	const a = lerp(dialAngle(speedIdx(from)), dialAngle(speedIdx(to)), turn);
	const out = clamp((f - (dur - 6)) / 6);
	return (
		<g opacity={1 - out}>
			<rect x={-200} y={-200} width={2400} height={1500} fill={vert(mix(c, '#101028', 0.55), '#0b0b1e')} />
			<g transform={`translate(960,540) rotate(${f * 0.6})`} opacity={0.18}>
				{Array.from({length: 24}).map((_, i) => (
					<path key={i} d="M0,0 L-60,-1200 L60,-1200Z" fill={c} transform={`rotate(${i * 15})`} />
				))}
			</g>
			<circle cx={960} cy={560} r={520} fill={glow(c, 0.35 + 0.2 * pop(f, 22, 8))} />
			<BigText x={960} y={190} text={day} size={96} color="#ffffff" k={pop(f, 0, 10)} />
			<g transform={`translate(960,590) scale(${1.8 + 0.08 * pop(f, 22, 8)})`}>
				<Dial a={a} glowK={0.5 + turn * 0.5} f={f} active={turn > 0.95 ? to : undefined} />
			</g>
			<BigText x={960} y={1010} text={`${to}X SPEED`} size={110} color={c} k={pop(f, 20, 10)} rot={-2} />
			{sub ? <BigText x={960} y={300} text={sub} size={48} color="#dfe3ff" k={pop(f, 26, 10)} /> : null}
		</g>
	);
};

/** Narrator in "host mode": talks to the camera with lip-sync. */
export const Host: React.FC<Omit<HeroProps, 'talk' | 'f'> & {f: number; id: string; seed?: number}> = ({f, id, seed = 0, pose = P_EXPLAIN, expr = 'talk', ...rest}) => {
	const t = mouthIn(id, f);
	return <Hero f={f} pose={breathe(f, pose, seed)} expr={t > 0.05 && expr === 'neutral' ? 'talk' : expr} talk={t} blink={blinkAt(f, seed)} {...rest} />;
};

/** Studio host shot backdrop with accent colour. */
export const Studio: React.FC<{f: number; sp?: string; c1?: string}> = ({f, sp = '1', c1}) => {
	const c = SPEED_C[sp] ?? '#ffd23f';
	return <HostBG f={f} c1={c1 ?? mix(c, '#1b1d44', 0.72)} c2="#0e0f24" accent={c} />;
};

/** Caption strip at the bottom, words of emphasis. */
export const Caption: React.FC<{f: number; at: number; out?: number; text: string; y?: number; color?: string; size?: number}> = ({f, at, out, text, y = 960, color = '#ffffff', size = 64}) => {
	const k = out !== undefined ? clamp((f - at) / 6) * (1 - clamp((f - out) / 6)) : clamp((f - at) / 6);
	if (k <= 0.01) return null;
	return <BigText x={960} y={y + (1 - k) * 30} text={text} size={size} color={color} k={0.9 + 0.1 * k} />;
};

/** Small info chip with an icon slot. */
export const Chip: React.FC<{f: number; at: number; out?: number; x: number; y: number; text: string; c?: string; w?: number}> = ({f, at, out, x, y, text, c = '#ffd23f', w}) => {
	const k = pop(f, at, 9) * (out !== undefined ? 1 - clamp((f - out) / 8) : 1);
	if (k <= 0.01) return null;
	const ww = w ?? text.length * 24 + 80;
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<rect x={-ww / 2} y={-40} width={ww} height={80} rx={40} fill={lit(c)} stroke={line(c)} strokeWidth={5} filter="url(#drop)" />
			<text y={16} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={42} fill={INK}>
				{text}
			</text>
		</g>
	);
};

/** Wind streaks blowing past (toward -x). */
export const Wind: React.FC<{f: number; k?: number; y0?: number; y1?: number; n?: number; speed?: number}> = ({f, k = 1, y0 = 100, y1 = 1000, n = 26, speed = 70}) =>
	k <= 0.01 ? null : (
		<g opacity={k}>
			{Array.from({length: n}).map((_, i) => {
				const len = 160 + rnd(i) * 300;
				const x = 2200 - (((f * speed * (0.6 + rnd(i + 3)) + rnd(i + 7) * 3000) % 2800));
				const y = y0 + rnd(i + 11) * (y1 - y0);
				return <path key={i} d={`M${x},${y} q${len / 2},${-12 + rnd(i) * 24} ${len},0`} stroke="#ffffff" strokeWidth={3 + rnd(i + 1) * 4} strokeLinecap="round" fill="none" opacity={0.25 + rnd(i + 5) * 0.4} />;
			})}
		</g>
	);

/** Time-lapse streak of a moving object (light trail). */
export const Streak: React.FC<{x0: number; x1: number; y: number; c: string; w?: number; a?: number}> = ({x0, x1, y, c, w = 14, a = 0.8}) => (
	<g filter={blurId(3)}>
		<path d={`M${x0},${y} L${x1},${y}`} stroke={c} strokeWidth={w} strokeLinecap="round" opacity={a} />
		<path d={`M${x0},${y} L${x1},${y}`} stroke="#ffffff" strokeWidth={w * 0.35} strokeLinecap="round" opacity={a} />
	</g>
);

/** Sound wave drawing (frequency = cycles across width). */
export const Wave: React.FC<{x: number; y: number; w: number; amp: number; cyc: number; c?: string; ph?: number; sw?: number}> = ({x, y, w, amp, cyc, c = '#5fb4ff', ph = 0, sw = 8}) => {
	const pts: string[] = [];
	for (let i = 0; i <= 160; i++) {
		const t = i / 160;
		pts.push(`${(x + t * w).toFixed(1)},${(y + Math.sin(t * cyc * Math.PI * 2 + ph) * amp).toFixed(1)}`);
	}
	return (
		<g>
			<polyline points={pts.join(' ')} fill="none" stroke={INK} strokeWidth={sw + 6} strokeLinejoin="round" strokeLinecap="round" />
			<polyline points={pts.join(' ')} fill="none" stroke={c} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
		</g>
	);
};

/** "zzz"/tiny sound letters drifting. */
export const SoundText: React.FC<{f: number; at: number; x: number; y: number; text: string; c?: string; size?: number; drift?: number; life?: number}> = ({f, at, x, y, text, c = '#fff', size = 56, drift = -1, life = 40}) => {
	const d = f - at;
	if (d < 0 || d > life) return null;
	const t = d / life;
	return <BigText x={x + Math.sin(d / 5) * 10} y={y + drift * t * 90} text={text} size={size} color={c} k={pop(f, at, 6) * (1 - clamp((t - 0.75) * 4))} rot={Math.sin(d / 7) * 6} />;
};

/** Thought card with a picture inside (used for flash-forwards / lists). */
export const Panel: React.FC<{f: number; at: number; out?: number; x: number; y: number; w: number; h: number; rot?: number; c?: string; children?: React.ReactNode}> = ({f, at, out, x, y, w, h, rot = 0, c = '#fffdf6', children}) => {
	const k = pop(f, at, 10) * (out !== undefined ? 1 - clamp((f - out) / 8) : 1);
	if (k <= 0.01) return null;
	return (
		<Card x={x} y={y} w={w} h={h} k={k} rot={rot} color={c}>
			{children}
		</Card>
	);
};

/** Fill the screen with a colour (helper for flash cuts). */
export const Fill: React.FC<{c: string; a?: number}> = ({c, a = 1}) => <rect x={-1400} y={-800} width={4800} height={2700} fill={c} opacity={a} />;
