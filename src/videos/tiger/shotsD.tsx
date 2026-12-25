// Shots: Notch → the roar → you stand up → Sundarbans masks → Amba returns → siblings leave → camera trap.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {Person, STAND, idle, blinkAt, walkPose, runPose} from '../lang/kit/Person';
import {BigText, Grade, FocusLines, Flash, Sparkle, Surprise, Sweat, INK, Card, Impact, TBubble, Bubble} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, horiz, blurId} from '../lang/kit/paint';
import {Tiger, TigerFace, NightEyes} from './kit/Tiger';
import {Jungle, TallGrass, Frame, Den, Trunk, Mangrove, River, Rain} from './kit/Jungle';
import {Branch, CameraTrap, Laptop, Mask, Jeep, Zzz, Shadow} from './kit/Wild';
import {KID, RES_F, RES_M, RES_B, VILLAGER_A, VILLAGER_B} from './kit/cast';
import {ShotFC, cam, Fact, NameTag, Hearts, shake, Bars, Chuff, mouthAt} from './shared';

const NOTCH_C = '#d26a24';

// ---------------------------------------------------------------- notch
export const Notch: ShotFC = ({f}) => {
	const B = beats('notch');
	const close = B.s(1);
	const danger = B.s(3);
	const away = B.s(4);
	if (f < close - 4) {
		return (
			<g>
				<g transform={cam(1100, 600, lerp(0.95, 1.05, f / close))}>
					<Jungle f={f} tod="night" />
					<Tiger x={lerp(2200, 1300, easeOut(ramp(f, 0, close)))} y={930} s={1.4} flip phase={f / 34} walk={1} expr="angry" notch color={NOTCH_C} gray={0.2} />
					<Frame f={f} tod="night" />
				</g>
				<Bars k={1} />
				<BigText x={960} y={200} text="HE'S HUGE." size={110} color="#ff6b6b" k={pop(f, 6)} />
				<Grade tint="#3a5aa8" tintA={0.16} vig={0.75} />
			</g>
		);
	}
	if (f < danger - 4) {
		return (
			<g>
				<g transform={cam(960, 540, lerp(1.0, 1.1, (f - close) / (danger - close)))}>
					<Jungle f={f} tod="night" />
					<g transform="translate(960,560) scale(2.6)">
						<TigerFace expr="angry" notch c={NOTCH_C} gray={0.25} lookX={-1} />
					</g>
				</g>
				<Bars k={1} />
				<NameTag f={f} at={B.w('notch')} x={1500} y={300} name="NOTCH" color="#a33b2a" />
				<BigText x={420} y={300} text="TORN EAR" size={64} color="#fff" k={pop(f, B.w('torn'))} rot={-6} />
				<Grade tint="#3a5aa8" tintA={0.16} vig={0.7} />
			</g>
		);
	}
	if (f < away - 4) {
		return (
			<g>
				<g transform={cam(960, 640, 1.1)}>
					<Jungle f={f} tod="night" />
					<Tiger x={760} y={940} s={0.7} cub expr="wide" mode="lie" />
					<Tiger x={1060} y={945} s={0.55} cub expr="wide" mode="lie" flip />
					<Person x={1300} y={945} s={0.88} look={KID} expr="worried" pose={idle(f, 1)} blink={blinkAt(f, 1)} />
				</g>
				<Fact f={f} at={danger} big="DANGER" sub="males can attack cubs that aren't theirs" x={960} y={200} w={860} color="#ff6b6b" />
				<Grade tint="#3a5aa8" tintA={0.16} vig={0.7} />
			</g>
		);
	}
	return (
		<g>
			<g transform={cam(960, 560, 1.0)}>
				<Jungle f={f} tod="night" />
				<g transform="translate(1600,620) scale(0.4)" opacity={0.8}>
					<Tiger x={0} y={0} s={1} phase={f / 30} walk={1} expr="calm" />
				</g>
			</g>
			<BigText x={960} y={240} text="AND AMBA IS... AWAY." size={100} color="#ffb627" k={pop(f, away, 10)} />
			<Grade tint="#3a5aa8" tintA={0.18} vig={0.75} />
		</g>
	);
};

// ---------------------------------------------------------------- roar
export const Roar: ShotFC = ({f}) => {
	const B = beats('roar');
	const km = B.s(1);
	const ribs = B.s(2);
	const freeze = B.s(3);
	const r0 = 4;
	const [sx, sy] = shake(f, r0, 30, 50);
	if (f < km - 4) {
		return (
			<g transform={`translate(${sx},${sy})`}>
				<g transform={cam(960, 560, lerp(1.0, 1.18, ramp(f, 0, 40)))}>
					<Jungle f={f} tod="night" />
					{[0, 1, 2, 3, 4].map((i) => {
						const r = ((f * 14 + i * 120) % 600) + 60;
						return <circle key={i} cx={960} cy={620} r={r * 1.6} fill="none" stroke="#ffe08a" strokeWidth={14} opacity={0.5 * (1 - r / 660)} />;
					})}
					<g transform="translate(960,560) scale(2.7)">
						<TigerFace expr="angry" mouth={ramp(f, 0, 6)} notch c={NOTCH_C} gray={0.25} />
					</g>
				</g>
				<FocusLines f={f} amount={0.9} />
				<BigText x={960} y={200} text="ROOOAAARRR!!" size={170} color="#ffb627" k={pop(f, 4, 8)} rot={-3} />
				<Grade tint="#3a5aa8" tintA={0.14} vig={0.7} />
			</g>
		);
	}
	if (f < ribs - 4) {
		const g = f - km;
		return (
			<g>
				<rect width={1920} height={1080} fill={vert('#203a2a', '#0f1f16')} />
				<g transform="translate(960,600)">
					{[1, 2, 3].map((i) => (
						<circle key={i} r={i * 140 * pop(g, i * 6)} fill="none" stroke="#ffd23f" strokeWidth={6} strokeDasharray="20 14" opacity={0.8} />
					))}
					<circle r={34} fill={ball('#ff8a1f')} stroke={INK} strokeWidth={5} />
				</g>
				<BigText x={960} y={200} text="HEARD UP TO 3 KM AWAY" size={90} color="#ffd23f" k={pop(g, 0)} />
				<BigText x={1420} y={620} text="3 KM" size={70} color="#fff" k={pop(g, 22)} />
				<Grade vig={0.6} />
			</g>
		);
	}
	const blow = Math.sin(f / 2) * 4;
	const fr = ramp(f, freeze, 10);
	return (
		<g>
			<g transform={cam(1100, 700, 1.25)}>
				<Jungle f={f} tod="night" />
				<Tiger x={760} y={940} s={0.7} cub expr="wide" mode="lie" />
				<Tiger x={1060} y={945} s={0.55} cub expr="wide" mode="lie" flip />
				<Person x={1320 + blow} y={945} s={0.88} look={KID} expr="shock" pose={{...STAND, lean: -8, armB: [-30, 40], armF: [-20, 40]}} />
				{Array.from({length: 10}).map((_, i) => (
					<path key={i} d={`M${1700 - ((f * 30 + i * 90) % 600)},${600 + i * 30} l-120,0`} stroke="#fff" strokeWidth={4} opacity={0.4} />
				))}
			</g>
			{fr > 0 ? <rect width={1920} height={1080} fill="#9fd8ff" opacity={0.25 * fr} style={{mixBlendMode: 'screen'}} /> : null}
			<BigText x={960} y={200} text="IN YOUR RIBS" size={90} color="#fff" k={span(f, ribs, freeze - 4)} />
			<BigText x={760} y={500} text="FREEZE!" size={110} color="#bfe8ff" k={pop(f, freeze, 8)} rot={-6} />
			<Grade tint="#3a5aa8" tintA={0.14} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- stand1: you stand up and scream
export const Stand1: ShotFC = ({f}) => {
	const B = beats('stand1');
	const up = B.s(1);
	const raise = B.s(4);
	const eyes = B.w('eyes');
	const scream = B.s(5);
	const st = ramp(f, up, 24);
	const br = ramp(f, raise, 20);
	const [sx, sy] = shake(f, scream, 20, 30);
	if (f > eyes - 4 && f < scream - 2) {
		return (
			<g>
				<rect width={1920} height={1080} fill="#000" />
				<g transform="translate(480,540) scale(3.6)">
					<Person x={0} y={0} s={1} look={KID} expr="determined" headOnly />
				</g>
				<g transform="translate(1440,560) scale(2.3) scale(-1,1)">
					<TigerFace expr="angry" notch c={NOTCH_C} gray={0.25} />
				</g>
				<rect x={954} y={0} width={12} height={1080} fill="#fff" />
				<Bars k={1.4} />
			</g>
		);
	}
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(lerp(1100, 1200, st), lerp(760, 600, st), lerp(1.3, 1.05, st))}>
				<Jungle f={f} tod="night" />
				<Tiger x={400} y={950} s={1.35} expr="angry" notch color={NOTCH_C} gray={0.2} crouch={f > scream ? 0 : 0.5} phase={0} />
				<Person
					x={1250}
					y={950}
					s={lerp(0.88, 1.05, st)}
					flip
					look={KID}
					expr={f > scream ? 'scream' : st > 0.5 ? 'determined' : 'worried'}
					pose={st < 0.02 ? {...STAND, legB: [80, 90], legF: [90, 90], bob: 50} : {...STAND, armB: [lerp(10, 170, br), 0], armF: [lerp(10, 175, br), 0]}}
					holdF={br > 0 ? <Branch s={1.3} rot={-10 + Math.sin(f / 3) * (f > scream ? 10 : 2)} f={f} /> : undefined}
				/>
				<Tiger x={1500} y={960} s={0.6} cub mode="lie" expr="wide" flip />
				{f > scream ? <FocusLines f={f} cx={1250} cy={600} amount={1} /> : null}
			</g>
			<BigText x={960} y={190} text="STAND UP." size={120} color="#fff" k={span(f, up, B.s(2) + 10)} />
			<BigText x={960} y={190} text="TALL." size={140} color="#ffd23f" k={span(f, B.s(2) + 10, B.s(3) + 10)} />
			<BigText x={960} y={190} text="ON TWO LEGS." size={120} color="#ffb627" k={span(f, B.s(3) + 10, raise + 20)} />
			<BigText x={960} y={210} text="AAAAAAHHH!!!" size={190} color="#ff6b6b" k={pop(f, scream + 4, 8)} rot={-4} />
			<Grade tint="#3a5aa8" tintA={0.12} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- masks: Sundarbans
const MaskWalker: React.FC<{x: number; y: number; s: number; f: number; look: typeof VILLAGER_A; seed: number}> = ({x, y, s, f, look, seed}) => (
	<g>
		<Person x={x} y={y} s={s} look={look} expr="neutral" pose={walkPose(f / 30 + seed, 0.9)} blink={blinkAt(f, seed)} />
		<g transform={`translate(${x - 50 * s},${y - 252 * s}) scale(${s * 0.95})`}>
			<Mask s={1} />
		</g>
	</g>
);
export const Masks: ShotFC = ({f}) => {
	const B = beats('masks');
	const sund = B.s(1);
	return (
		<g>
			<g transform={cam(lerp(900, 1050, f / B.dur), 560, 1.05)}>
				<Mangrove f={f} gy={820} />
				<path d="M-600,820 L2600,820 L2600,1300 L-600,1300Z" fill={vert('#8a7a52', '#5a4a32')} />
				{f > sund ? (
					<>
						<MaskWalker x={lerp(900, 1500, f / B.dur)} y={900} s={0.9} f={f} look={VILLAGER_A} seed={1} />
						<MaskWalker x={lerp(1200, 1800, f / B.dur)} y={920} s={0.85} f={f} look={VILLAGER_B} seed={2} />
					</>
				) : null}
				<g filter={blurId(1.5)}>
					<Tiger x={lerp(-200, f > sund + 60 ? 300 : 500, ramp(f, 0, sund))} y={960} s={1.2} crouch={1} expr={f > sund + 50 ? 'wide' : 'calm'} phase={f / 30} walk={f < sund ? 0.4 : 0} />
				</g>
				{f > sund + 50 ? <Surprise x={520} y={560} s={1.2} /> : null}
				{f > sund + 50 ? <BigText x={640} y={500} text="?!" size={110} color="#fff" /> : null}
			</g>
			<BigText x={960} y={180} text="ATTACK FROM BEHIND" size={100} color="#ff6b6b" k={span(f, 4, sund - 4)} />
			<Fact f={f} at={sund} big="SUNDARBANS" sub="masks worn on the backs of heads" x={960} y={180} w={800} color="#7fd1ff" />
			<Grade tint="#9ad0ff" tintA={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- masks2: Notch backs off
export const Masks2: ShotFC = ({f}) => {
	const B = beats('masks2');
	const idea = B.s(1);
	const run = B.s(2);
	const back = ramp(f, idea, run - idea);
	const flee = ramp(f, run + 10, 40);
	return (
		<g>
			<g transform={cam(900, 620, 1.05)}>
				<Jungle f={f} tod="night" />
				<Tiger x={lerp(500, 300, back) - flee * 1400} y={950} s={1.35} flip={flee > 0} expr={f > idea ? 'wide' : 'angry'} notch color={NOTCH_C} gray={0.2} phase={f / 14} walk={back > 0 && back < 1 ? 0.6 : 0} run={flee > 0} />
				<Person x={1250} y={950} s={1.05} flip look={KID} expr={flee > 0.3 ? 'grin' : 'scream'} pose={{...STAND, armB: [170, 0], armF: [175, 0]}} holdF={<Branch s={1.3} rot={-10 + Math.sin(f / 3) * 10} f={f} />} />
				<Tiger x={1500} y={960} s={0.6} cub mode="lie" expr={flee > 0.3 ? 'happy' : 'wide'} flip />
			</g>
			<Bubble x={520} y={260} w={420} h={220} think k={pop(f, idea, 10) * (1 - ramp(f, run + 6, 8))} tail={[80, 160]}>
				<BigText x={0} y={20} text="??? WHAT IS THAT" size={46} color="#fff" />
			</Bubble>
			<BigText x={960} y={190} text="NOPE." size={170} color="#ffd23f" k={pop(f, run + 10, 8)} />
			<Grade tint="#3a5aa8" tintA={0.12} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- amba returns
export const Amba: ShotFC = ({f}) => {
	const B = beats('amba');
	const night = B.s(2);
	const lick = B.s(3);
	if (f < night - 4) {
		const ax = lerp(-400, 640, ramp(f, 0, 40));
		return (
			<g>
				<g transform={cam(960, 620, 1.0)}>
					<Jungle f={f} tod="night" />
					<Tiger x={ax} y={950} s={1.3} run={f < 40} phase={f / 8} expr="angry" mouth={f < 60 ? 0.8 : 0} />
					<Tiger x={lerp(1560, 2700, ramp(f, B.s(1) - 20, 34))} y={950} s={1.3} run phase={f / 8} expr="wide" notch color={NOTCH_C} gray={0.2} />
					<Frame f={f} tod="night" />
				</g>
				{f < 40 ? <FocusLines f={f} amount={0.7} /> : null}
				<NameTag f={f} at={6} x={700} y={300} name="AMBA" />
				<BigText x={1500} y={300} text="RUN, NOTCH!" size={80} color="#ffd23f" k={pop(f, B.s(1))} rot={6} />
				<Grade tint="#3a5aa8" tintA={0.12} vig={0.65} />
			</g>
		);
	}
	const lk = span(f, lick, lick + 30, 6);
	return (
		<g>
			<g transform={cam(1000, 760, lerp(1.2, 1.45, (f - night) / (B.dur - night)))}>
				<Den f={f} night light={0.7} />
				<Tiger x={760} y={950} s={1.25} mode="lie" expr={lk > 0.2 ? 'happy' : 'soft'} tongue={lk} />
				<Person x={1090} y={945} s={0.88} look={KID} expr={lk > 0.2 ? 'scream' : 'happy'} pose={{...STAND, legB: [80, 90], legF: [90, 90], bob: 52}} />
				<Tiger x={1300} y={955} s={0.6} cub mode="lie" expr="sleep" flip />
				<Tiger x={1480} y={958} s={0.5} cub mode="lie" expr="sleep" flip />
				<Hearts f={f} at={B.s(5)} x={1000} y={640} n={9} />
				{f > night + 30 ? <Zzz f={f} x={1350} y={760} /> : null}
			</g>
			<BigText x={1300} y={280} text="OUCH." size={90} color="#ff6b6b" k={pop(f, B.s(4))} rot={-6} />
			<BigText x={960} y={190} text="A HAPPY OUCH" size={110} color="#ff9fb2" k={pop(f, B.s(5), 10)} />
			<Grade tint="#ffb36b" tintA={0.1} vig={0.65} />
		</g>
	);
};

// ---------------------------------------------------------------- leave1: 2 years vs 18
export const Leave1: ShotFC = ({f}) => {
	const B = beats('leave1');
	const tg = B.s(1);
	const hm = B.s(2);
	const climb = B.s(3);
	if (f < climb - 4) {
		return (
			<g>
				<rect width={1920} height={1080} fill={vert('#2b3a67', '#141c38')} />
				<BigText x={960} y={200} text="THE HARD PART" size={110} color="#fff" k={pop(f, 4) * (1 - ramp(f, tg - 6, 6))} />
				<g transform="translate(260,460)" opacity={pop(f, tg)}>
					<BigText x={0} y={0} text="TIGER" size={60} color="#ffb627" anchor="start" />
					<rect x={280} y={-50} width={1300 * (2 / 18) * ramp(f, tg, 20)} height={60} rx={30} fill={horiz('#ffb627', '#ff6b3a')} />
					<BigText x={300 + 1300 * (2 / 18) * ramp(f, tg, 20) + 20} y={0} text="2 YEARS" size={56} color="#fff" anchor="start" k={pop(f, tg + 20)} />
				</g>
				<g transform="translate(260,660)" opacity={pop(f, hm)}>
					<BigText x={0} y={0} text="HUMAN" size={60} color="#9ad0ff" anchor="start" />
					<rect x={280} y={-50} width={1300 * ramp(f, hm, 50)} height={60} rx={30} fill={horiz('#9ad0ff', '#7b5cff')} />
					<BigText x={1300} y={100} text="18 YEARS" size={56} color="#fff" k={pop(f, hm + 50)} />
				</g>
				<Grade vig={0.5} />
			</g>
		);
	}
	const g = f - climb;
	return (
		<g>
			<g transform={cam(960, 560, 1.0)}>
				<Jungle f={f} tod="dawn" />
				<Trunk x={600} y={940} w={110} f={f} />
				<Person x={600} y={lerp(900, 640, ramp(g, 0, 60))} s={0.8} look={KID} expr="determined" pose={{...STAND, armB: [160 + Math.sin(f / 5) * 10, 0], armF: [170 - Math.sin(f / 5) * 10, 0], legF: [40 + Math.sin(f / 5) * 20, 40], legB: [20, 40]}} />
				<Tiger x={lerp(1100, 1800, ramp(g, 0, B.dur - climb))} y={940} s={1.1} phase={f / 30} walk={1} expr="calm" />
				<Tiger x={lerp(1350, 2050, ramp(g, 0, B.dur - climb))} y={950} s={0.95} phase={f / 28} walk={1} expr="calm" />
			</g>
			<BigText x={1450} y={330} text="MOVING OUT" size={90} color="#ffb627" k={pop(g, 20)} />
			<Grade tint="#ffb36b" tintA={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- leave2: they walk away
export const Leave2: ShotFC = ({f}) => {
	const B = beats('leave2');
	const away = B.s(2);
	if (f < away - 4) {
		return (
			<g>
				<rect width={1920} height={1080} fill={vert('#cfe3b0', '#9ac07a')} />
				{[[480, 520, '#ffb627'], [1000, 420, '#ff6b9a'], [1450, 620, '#7fd1ff'], [800, 820, '#c8ff9a']].map(([x, y, c], i) => (
					<g key={i} transform={`translate(${x},${y}) scale(${pop(f, B.s(1) + i * 6)})`}>
						<path d="M-220,0 Q-200,-160 -20,-170 Q180,-180 220,-20 Q240,150 40,170 Q-200,180 -220,0Z" fill={c as string} opacity={0.35} stroke={c as string} strokeWidth={8} strokeDasharray="20 12" />
						<g transform="scale(0.45)">
							<TigerFace expr="calm" />
						</g>
					</g>
				))}
				<BigText x={960} y={170} text="TIGERS LIVE ALONE" size={110} color="#2f4a3a" stroke="#fff" k={pop(f, 4)} />
				<Grade vig={0.4} />
			</g>
		);
	}
	const g = f - away;
	const peb = B.s(4);
	return (
		<g>
			<g transform={cam(960, 600, 1.0)}>
				<Jungle f={f} tod="dawn" />
				<g transform={`translate(${lerp(900, 1500, ramp(g, 0, 140))},0)`}>
					<Tiger x={0} y={lerp(940, 820, ramp(g, 0, 140))} s={lerp(1.1, 0.5, ramp(g, 0, 140))} phase={f / 30} walk={1} expr="calm" />
				</g>
				{f > peb ? <Tiger x={lerp(600, 1300, ramp(f, peb, 120))} y={lerp(950, 860, ramp(f, peb, 120))} s={lerp(1, 0.6, ramp(f, peb, 120))} phase={f / 30} walk={1} expr="calm" /> : null}
				<Person x={300} y={960} s={0.85} look={KID} expr="sad" pose={idle(f, 1, {...STAND, armF: [130 + Math.sin(f / 6) * 20, 30]})} blink={blinkAt(f, 1)} />
			</g>
			<NameTag f={f} at={away + 4} out={peb - 4} x={1100} y={420} name="THUNDER" />
			<NameTag f={f} at={peb + 4} x={900} y={460} name="PEBBLE" color="#ff6b9a" />
			<BigText x={960} y={180} text="NO GOODBYES." size={100} color="#fff" k={pop(f, B.s(5), 10)} />
			<Grade tint="#ffb36b" tintA={0.12} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- leave3: Pebble looks back
export const Leave3: ShotFC = ({f}) => {
	const B = beats('leave3');
	const turn = ramp(f, 4, 16);
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.0, 1.12, f / B.dur))}>
				<Jungle f={f} tod="dawn" />
				<circle cx={960} cy={540} r={600} fill={glow('#ffd08a', 0.45)} />
				<g transform={`translate(960,560) scale(2.4) scale(${turn > 0.5 ? 1 : -1},1)`}>
					<TigerFace expr="soft" lookX={turn > 0.5 ? -1 : 1} blink={blinkAt(f, 7)} />
				</g>
			</g>
			<Bars k={1} />
			<BigText x={960} y={980} text="JUST ONCE." size={90} color="#ffd08a" k={pop(f, B.s(1), 10)} />
			<Grade tint="#ffb36b" tintA={0.14} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- big: you become the big sibling
export const Big: ShotFC = ({f}) => {
	const B = beats('big');
	const born = B.s(3);
	const climb = B.s(5);
	const swim = B.s(6);
	const quiet = B.s(7);
	const well = B.s(8);
	if (f < born - 4) {
		return (
			<g>
				<g transform={cam(1000, 640, lerp(1.0, 1.15, f / born))}>
					<Den f={f} />
					<Tiger x={720} y={940} s={1.2} mode="lie" expr={f > B.s(2) ? 'soft' : 'calm'} />
					<Person x={1140} y={945} s={0.8} look={KID} expr={f > B.s(2) ? 'happy' : 'worried'} pose={idle(f, 1)} blink={blinkAt(f, 1)} />
				</g>
				<BigText x={960} y={190} text="SHE LETS YOU STAY" size={100} color="#ffb627" k={pop(f, B.s(2), 10)} />
				<Hearts f={f} at={B.s(2) + 10} x={900} y={560} />
				<Grade tint="#ffb36b" tintA={0.1} vig={0.6} />
			</g>
		);
	}
	if (f < climb - 4) {
		return (
			<g>
				<g transform={cam(1000, 700, 1.3)}>
					<Den f={f} />
					<Person x={1000} y={945} s={0.8} look={KID} expr="grin" pose={{...STAND, armF: [100, 40], armB: [100, 40]}} />
					{[0, 1, 2].map((i) => (
						<Tiger key={i} x={820 + i * 180} y={955} s={pop(f, born + i * 8) * 0.42} cub mode="lie" expr={i === 1 ? 'happy' : 'sleep'} flip={i === 2} />
					))}
				</g>
				<g transform={`translate(1500,300) scale(${pop(f, B.s(4))}) rotate(-6)`}>
					<circle r={140} fill={ball('#ffd23f')} stroke={INK} strokeWidth={8} />
					<BigText x={0} y={-10} text="BIG" size={64} color="#fff" />
					<BigText x={0} y={56} text="SIBLING" size={46} color="#fff" />
				</g>
				<Grade tint="#ffb36b" tintA={0.1} vig={0.6} />
			</g>
		);
	}
	if (f < quiet - 4) {
		const isSwim = f >= swim - 4;
		return (
			<g>
				<g transform={cam(960, 600, 1.05)}>
					<Jungle f={f} tod="day" gy={isSwim ? 660 : 900} />
					{isSwim ? (
						<>
							<River f={f} y0={700} />
							<Person x={900} y={870} s={0.8} look={KID} expr="happy" pose={{...STAND, lean: 20, armF: [100 + Math.sin(f / 4) * 40, 20]}} noShadow />
							<Tiger x={1200} y={800} s={0.5} cub phase={f / 20} walk={0.8} expr="wide" noShadow />
							<rect x={-600} y={700} width={3200} height={800} fill={vert('#3fa0b8', '#1f6a8a')} opacity={0.8} />
						</>
					) : (
						<>
							<Trunk x={1000} y={910} w={120} f={f} />
							<Person x={900} y={760} s={0.8} look={KID} expr="grin" pose={{...STAND, armB: [160, 0], armF: [100, 30], legF: [40, 40]}} />
							<Tiger x={1080} y={lerp(900, 700, ramp(f, climb, 60))} s={0.5} cub expr="wide" phase={f / 20} walk={0.5} />
						</>
					)}
				</g>
				<BigText x={960} y={180} text={isSwim ? 'SWIM.' : 'CLIMB.'} size={140} color="#ffb627" k={pop(f, isSwim ? swim : climb, 8)} />
				<Grade />
			</g>
		);
	}
	const g = f - quiet;
	const loud = f > well;
	const [sx, sy] = shake(f, well + 20, 14, 20);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(1000, 700, 1.3)}>
				<Jungle f={f} tod="day" />
				<Person x={1000} y={945} s={0.85} look={KID} expr={loud ? 'scream' : 'determined'} talk={!loud && g > 4 && g < 30} pose={loud ? {...STAND, armF: [150, 20], armB: [150, 20]} : {...STAND, armF: [150, 120]}} />
				<Tiger x={760} y={955} s={0.5} cub mode="sit" expr={loud ? 'wide' : 'calm'} />
				<Tiger x={1250} y={958} s={0.45} cub mode="sit" expr={loud ? 'wide' : 'calm'} flip />
			</g>
			<BigText x={960} y={180} text="SHHH!" size={130} color="#fff" k={span(f, quiet, well)} />
			<BigText x={960} y={180} text="(QUIETER THAN YOU WERE)" size={76} color="#ffd23f" k={pop(f, B.s(9), 10)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- cam1: years go by / the box
export const Cam1: ShotFC = ({f}) => {
	const B = beats('cam1');
	const box = B.s(2);
	const click = B.s(5);
	if (f < box - 4) {
		const t = f / box;
		const tods = ['day', 'dusk', 'night', 'dawn', 'day', 'storm'] as const;
		const tod = tods[Math.floor(t * 5.99)];
		return (
			<g>
				<g transform={cam(960, 600, 1.0)}>
					<Jungle f={f * 6} tod={tod} />
					{tod === 'storm' ? <Rain f={f} /> : null}
					<Person x={960} y={940} s={lerp(0.7, 0.95, t)} look={KID} expr="smile" pose={idle(f, 1)} />
				</g>
				<BigText x={960} y={180} text="YEARS GO BY..." size={110} color="#fff" k={pop(f, 2)} />
				<Fact f={f} at={B.s(1)} big="AGE 10" sub="fully wild" x={1450} y={760} w={460} />
				<Grade />
			</g>
		);
	}
	const led = (f > B.s(4) && Math.floor(f / 8) % 2 === 0) || f > click;
	return (
		<g>
			<g transform={cam(lerp(960, 1080, ramp(f, box, 60)), 560, keys(f, [[box, 1.0], [B.s(3), 1.3], [click, 1.5]]))}>
				<Jungle f={f} tod="day" />
				<Trunk x={1300} y={940} w={130} f={f} />
				<g transform="translate(1300,560)">
					<CameraTrap s={1} led={led} flash={f > click ? 1 - clamp((f - click) / 10) : 0} />
				</g>
				<Person x={1000} y={940} s={0.95} look={KID} expr={f > click ? 'shock' : f > B.s(3) ? 'think' : 'worried'} pose={{...STAND, lean: 12, armF: [100, 30]}} eyeX={1} blink={blinkAt(f, 1)} />
			</g>
			<Flash f={f} at={click} len={10} />
			<BigText x={960} y={190} text="CLICK." size={150} color="#fff" k={pop(f, click + 2, 8)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- cam2: stripes are fingerprints
export const Cam2: ShotFC = ({f}) => {
	const B = beats('cam2');
	const res = B.s(1);
	const uniq = B.s(2);
	if (f < uniq - 4) {
		return (
			<g>
				<g transform={cam(960, 560, 1.0)}>
					<Jungle f={f} tod="day" />
					<g transform="translate(-200,0)">
						<Jeep f={f} s={1} moving />
					</g>
					<g transform={`translate(${lerp(-400, 600, ramp(f, res, 80))},940)`}>
						<Jeep f={f} s={1} moving={f < res + 80} />
					</g>
					<Person x={1200} y={940} s={0.95} look={RES_F} expr="smile" pose={idle(f, 2)} />
					<Person x={1450} y={940} s={0.95} flip look={RES_M} expr="neutral" pose={idle(f, 3, {...STAND, armF: [120, 60]})} />
				</g>
				<Fact f={f} at={4} big="CAMERA TRAP" sub="a hidden camera that counts tigers" x={960} y={180} w={760} />
				<Grade />
			</g>
		);
	}
	const g = f - uniq;
	const flank = (seed: number) => (
		<g>
			<rect x={-300} y={-160} width={600} height={320} rx={40} fill={lit('#f0892a')} stroke={INK} strokeWidth={6} />
			{Array.from({length: 9}).map((_, i) => {
				const x = -260 + i * 62 + rnd(i + seed) * 20;
				const l = 120 + rnd(i * 3 + seed) * 140;
				return <path key={i} d={`M${x - 12},-160 Q${x - 30 + rnd(seed + i) * 40},${-160 + l * 0.5} ${x - 6},${-160 + l} Q${x + 4},${-160 + l * 0.5} ${x + 12},-160Z`} fill="#2a1722" />;
			})}
		</g>
	);
	return (
		<g>
			<rect width={1920} height={1080} fill={vert('#2b3a67', '#141c38')} />
			<g transform={`translate(520,560) scale(${pop(g, 0)})`}>{flank(1)}</g>
			<g transform={`translate(1400,560) scale(${pop(g, 8)})`}>{flank(7)}</g>
			<BigText x={520} y={820} text="TIGER A" size={60} color="#ffb627" k={pop(g, 6)} />
			<BigText x={1400} y={820} text="TIGER B" size={60} color="#ffb627" k={pop(g, 14)} />
			<BigText x={960} y={190} text="STRIPES = FINGERPRINTS" size={100} color="#fff" k={pop(g, 20)} />
			<BigText x={960} y={960} text="NO TWO ALIKE" size={70} color="#c8ff9a" k={pop(f, B.s(3))} />
			<Grade vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- cam3: "wait, that's a kid!"
const Photo: React.FC<{f: number; kind: number}> = ({f, kind}) => (
	<g>
		<g transform="scale(0.333)">
			<Jungle f={0} tod="night" shafts={false} />
		</g>
		<rect width={640} height={400} fill="#9fd8a0" opacity={0.35} style={{mixBlendMode: 'screen'}} />
		{kind === 0 ? <Tiger x={300} y={340} s={0.5} phase={0.2} walk={1} expr="calm" /> : null}
		{kind === 1 ? <Tiger x={360} y={340} s={0.55} flip phase={0.5} walk={1} expr="calm" /> : null}
		{kind === 2 ? (
			<g>
				<Tiger x={250} y={340} s={0.45} phase={0.3} walk={1} expr="calm" />
				<Person x={460} y={340} s={0.42} look={KID} expr="neutral" pose={walkPose(0.3)} />
			</g>
		) : null}
		<text x={20} y={380} fontFamily="monospace" fontSize={20} fill="#fff">
			CAM 07 03:12 AM
		</text>
	</g>
);
export const Cam3: ShotFC = ({f}) => {
	const B = beats('cam3');
	const hi = B.l('hi1');
	const en = B.l('en1');
	const kind = f < B.s(1) - 4 ? 0 : f < B.s(2) - 4 ? 1 : 2;
	const zoom = ramp(f, en.a + 4, 30);
	return (
		<g>
			<g transform={cam(lerp(960, 1080, zoom), lerp(560, 430, zoom), lerp(1.0, 2.2, zoom))}>
				<rect x={-600} y={-600} width={3200} height={2400} fill={vert('#c9b88a', '#8a7a52')} />
				<rect x={-600} y={800} width={3200} height={800} fill={vert('#8a6a42', '#5a4430')} />
				<g transform="translate(960,860)">
					<Laptop s={1.25} id="cam3scr">
						<Photo f={f} kind={kind} />
					</Laptop>
				</g>
				<Person x={330} y={1100} s={1.4} look={RES_M} expr={f > hi.a ? 'shock' : 'neutral'} talk={f > hi.a && f < hi.b} pose={idle(f, 3)} />
				<Person x={1620} y={1100} s={1.4} flip look={RES_F} expr={f > en.a ? 'determined' : f > hi.a ? 'shock' : 'smile'} talk={f > en.a && f < en.b} pose={idle(f, 2, {...STAND, armF: [100, 30]})} />
			</g>
			{f < en.a ? (
				<>
					<BigText x={960} y={160} text={kind === 0 ? 'TIGER #47' : kind === 1 ? 'TIGER #112' : 'TIGER #... UH...'} size={90} color="#ffd23f" k={pop(f, kind === 0 ? 2 : kind === 1 ? B.s(1) : B.s(2), 8)} />
					<TBubble f={f} x={560} y={300} w={560} at={hi.a} tr={hi.a + 18} out={en.a + 4} orig={hi.text} en={hi.en} tail={[-160, 160]} size={44} />
				</>
			) : null}
			<BigText x={960} y={190} text="ZOOM IN. ZOOM IN!" size={100} color="#fff" k={pop(f, en.a, 8)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- cam4: search team
export const Cam4: ShotFC = ({f}) => {
	const B = beats('cam4');
	const team = B.s(1);
	if (f < team - 4) {
		return (
			<g>
				<rect width={1920} height={1080} fill="#101418" />
				<g transform={`translate(960,520) scale(${lerp(2.2, 2.6, f / team)}) translate(-320,-200)`}>
					<Photo f={f} kind={2} />
				</g>
				<circle cx={1290} cy={640} r={lerp(420, 170, ramp(f, 0, 30))} fill="none" stroke="#e63946" strokeWidth={10} />
				<BigText x={960} y={180} text="A HUMAN CHILD?!" size={100} color="#fff" k={pop(f, 4)} />
				<Grade vig={0.5} />
			</g>
		);
	}
	const g = f - team;
	return (
		<g>
			<g transform={cam(960, 600, 1.0)}>
				<Jungle f={f} tod="day" scroll={g * 3} />
				<g transform={`translate(${lerp(-300, 700, ramp(g, 0, 90))},940)`}>
					<Jeep f={f} s={0.9} moving={g < 90} />
				</g>
				{[0, 1, 2].map((i) => (
					<Person key={i} x={lerp(900, 1400, ramp(g, 10, 140)) + i * 160} y={945} s={0.9} look={[RES_F, RES_M, RES_B][i]} expr="determined" pose={walkPose(f / 30 + i * 0.3)} />
				))}
			</g>
			<BigText x={960} y={180} text="SEARCH TEAM" size={110} color="#ffd23f" k={pop(g, 2)} />
			<Fact f={f} at={team + 20} big="1 WEEK" sub="later..." x={1500} y={360} w={420} />
			<Grade />
		</g>
	);
};
