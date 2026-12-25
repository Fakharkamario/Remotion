// "You" at every age: the Narrator character plus the 1,000-pound iron vest, and the rest of the cast.
import React from 'react';
import {ball, light, lit, shade, SOFT, horiz} from '../../lang/kit/paint';
import {Hero, HeroProps, HLook, HPose, INK, NARRATOR, MAYA, LEO, P_STAND, breathe, blinkAt} from '../../speed/kit/Hero';

const IRON = '#565c6c';
/** Iron vest in torso space of the Hero rig (shoulders y=-222, hips y=-122). w = half width. */
export const Vest: React.FC<{glowK?: number; label?: string; open?: number; w?: number}> = ({glowK = 0, label = '1000', open = 0, w = 56}) => {
	const half = (side: 1 | -1) => (
		<g transform={`translate(${side * open * 46},${open * 16}) rotate(${side * open * 24},${side * w},-218)`}>
			<path d={`M0,-206 L${side * 18},-222 L${side * 34},-228 L${side * w},-216 L${side * (w + 5)},-178 L${side * (w + 2)},-134 L${side * (w - 8)},-122 L0,-122Z`} fill={side < 0 ? horiz(light(IRON, 0.1), IRON) : horiz(IRON, shade(IRON, 0.14))} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
			<path d={`M${side * 20},-217 L${side * 34},-222 L${side * (w - 5)},-211`} stroke={light(IRON, 0.3)} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.9} />
			{[[w - 7, -204], [w - 5, -134], [10, -130]].map(([x, y], i) => (
				<circle key={i} cx={side * x} cy={y} r={3.6} fill={ball('#a8afc0')} stroke={INK} strokeWidth={1.8} />
			))}
		</g>
	);
	return (
		<g>
			{glowK > 0 ? <rect x={-w - 14} y={-236} width={2 * w + 28} height={126} rx={26} fill="#ffd23f" opacity={0.35 * glowK} filter="url(#blur5)" /> : null}
			{half(-1)}
			{half(1)}
			{open < 0.05 ? <path d="M0,-206 L0,-122" stroke={INK} strokeWidth={2.4} opacity={0.6} /> : null}
			<g transform={`translate(${-open * 46},${open * 16}) rotate(${-open * 24},${-w},-218)`} opacity={open > 0.05 ? 0.0 : 1}>
				<rect x={-w + 9} y={-197} width={2 * w - 18} height={46} rx={7} fill={lit('#3a3f4e')} stroke={INK} strokeWidth={3} />
				<text y={-162} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={37} fill={glowK > 0.4 ? '#fff0a0' : '#ffd23f'}>
					{label}
				</text>
				<text y={-134} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={15} fill="#dfe3ee">
					POUNDS
				</text>
			</g>
		</g>
	);
};

type AgeSpec = {s: number; look: HLook};
const mk = (s: number, legScale: number, headScale: number): AgeSpec => ({s, look: {...NARRATOR, legScale, headScale}});
export const AGES: Record<number, AgeSpec> = {
	1: mk(0.5, 0.42, 1.55),
	6: mk(0.66, 0.62, 1.32),
	9: mk(0.75, 0.74, 1.2),
	11: mk(0.82, 0.82, 1.14),
	13: mk(0.9, 0.9, 1.07),
	16: mk(1, 1, 1),
	17: mk(1, 1, 1),
};
const ageOf = (look: HLook, a: number): AgeSpec => {
	const A = AGES[a] ?? AGES[17];
	return {s: A.s, look: {...look, legScale: (look.legScale ?? 1) * (A.look.legScale ?? 1), headScale: A.look.headScale}};
};

export type YouProps = Omit<HeroProps, 'look'> & {age?: number; vest?: boolean; glowK?: number; open?: number; seed?: number; still?: boolean; label?: string};
export const You: React.FC<YouProps> = ({age = 17, vest = true, glowK, open, s = 1.42, f = 0, pose = P_STAND, seed = 1, still, blink, label, ...rest}) => {
	const A = AGES[age];
	return <Hero {...rest} f={f} s={s * A.s} look={A.look} pose={still ? pose : breathe(f, pose, seed)} blink={blink ?? blinkAt(f, seed)} gear={vest ? (
		<g transform={rest.flip ? 'scale(-1,1)' : undefined}>
			<Vest glowK={glowK} open={open} label={label} />
		</g>
	) : undefined} />;
};
export type PalProps = Omit<HeroProps, 'look'> & {age?: number; look: HLook; seed?: number; still?: boolean};
export const Pal: React.FC<PalProps> = ({age = 17, look, s = 1.42, f = 0, pose = P_STAND, seed = 2, still, blink, ...rest}) => {
	const A = ageOf(look, age);
	return <Hero {...rest} f={f} s={s * A.s} look={A.look} pose={still ? pose : breathe(f, pose, seed)} blink={blink ?? blinkAt(f, seed)} />;
};

// ---------------------------------------------------------------- extra cast
export {MAYA, LEO};
export const GARY: HLook = {skin: '#e8b48c', hair: 'cap', capC: '#ffb627', hairC: '#7a4a24', top: '#ff8a3d', topStyle: 'jacket', top2: '#ffe66b', pants: '#3a4a6a', shoes: '#5a3a2a', mustache: true, bodyScale: 1.25};
export const DRIVER: HLook = {skin: '#8a5a3b', hair: 'cap', capC: '#2f4a8c', hairC: '#1b1110', top: '#5b8fd6', topStyle: 'shirt', top2: '#ffffff', pants: '#2b2d40', shoes: '#1b1b24', mustache: true, bodyScale: 1.12};
export const DOC: HLook = {skin: '#f1c7a3', hair: 'bun', hairC: '#3b2a20', top: '#ffffff', topStyle: 'jacket', top2: '#9fd3ff', pants: '#5a7a9a', shoes: '#3a3a4a', glasses: true};
export const PLAYER: HLook = {skin: '#c98b5e', hair: 'cap', capC: '#e63946', hairC: '#1b1110', top: '#e63946', topStyle: 'sweater', pants: '#f4f1ea', shoes: '#1b1b24', bodyScale: 1.35};
export const PLAYER2: HLook = {...PLAYER, skin: '#f6d2b2'};
export const PLAYER3: HLook = {...PLAYER, skin: '#7b4a2e'};
export const COACH: HLook = {skin: '#f1c7a3', hair: 'bald', hairC: '#8a8e98', top: '#2f6fe0', topStyle: 'jacket', top2: '#ffffff', pants: '#3a3a44', shoes: '#ffffff', mustache: true, bodyScale: 1.2};
export const LADY: HLook = {skin: '#c98b5e', hair: 'long', hairC: '#2a1b14', top: '#e63966', topStyle: 'dress', pants: '#c98b5e', shoes: '#e63966', pearls: true};
export const CHEF: HLook = {skin: '#ffe0c8', hair: 'short', hairC: '#b5652a', top: '#ffffff', topStyle: 'shirt', top2: '#e63946', pants: '#3a3a44', shoes: '#2a2020', mustache: true, apron: '#e63946', bodyScale: 1.15};

// ---------------------------------------------------------------- the baby
/** Baby in the vest. mode: 'lie' (on its back/sitting), 'crawl' (side-on). Origin = ground. */
export const VBaby: React.FC<{f: number; s?: number; mode?: 'sit' | 'crawl'; expr?: HeroProps['expr']; lookX?: number; lookY?: number; talk?: number; flip?: boolean; amp?: number; noShadow?: boolean}> = ({f, s = 1, mode = 'sit', expr = 'smile', lookX = 0, lookY = 0, talk = 0, flip, amp = 1, noShadow}) => {
	const skin = NARRATOR.skin;
	const w = Math.sin(f / 5) * amp;
	const nub = (x: number, y: number, a: number, len: number, c = skin) => (
		<g transform={`translate(${x},${y}) rotate(${a})`}>
			<path d={`M0,0 L0,${len}`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
			<path d={`M0,0 L0,${len}`} stroke={c} strokeWidth={22} strokeLinecap="round" />
		</g>
	);
	const head = (x: number, y: number) => (
		<Hero x={x} y={y} s={1.25} headOnly expr={expr} lookX={lookX} lookY={lookY} talk={talk} blink={blinkAt(f, 3)} look={{...NARRATOR, blush: true}} turn={mode === 'crawl' ? 0.5 : 0} />
	);
	return (
		<g transform={`scale(${flip ? -s : s},${s})`}>
			{!noShadow ? <ellipse cy={2} rx={100} ry={14} fill={SOFT()} /> : null}
			{mode === 'sit' ? (
				<g>
					{nub(-40, -26, 62 + w * 8, 34)}
					{nub(40, -26, -62 + w * 8, 34)}
					<path d="M-48,-44 Q0,8 48,-44 L46,-10 Q0,12 -46,-10Z" fill={lit('#ffffff')} stroke={INK} strokeWidth={5} />
					{nub(-58, -92, 40 + w * 18, 32)}
					{nub(58, -92, -40 - w * 18, 32)}
					<g transform="translate(0,96) scale(1.02)">
						<Vest />
					</g>
					{head(0, -168 + Math.sin(f / 11) * 2)}
				</g>
			) : (
				<g>
					{nub(-58, -56, 10 + w * 26, 40)}
					{nub(50, -56, -8 - w * 26, 44)}
					<path d="M-92,-94 Q-108,-30 -50,-38 L-40,-104Z" fill={lit('#ffffff')} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
					<g transform={`translate(-116,-74) rotate(90) scale(0.94)`}>
						<g transform="translate(0,115)">
							<Vest />
						</g>
					</g>
					{nub(-44, -52, -4 - w * 26, 38)}
					{nub(64, -52, 4 + w * 26, 42)}
					{head(94, -128 + Math.abs(w) * 4)}
				</g>
			)}
		</g>
	);
};
export type {HPose};
