// Shots: found at the river → choosing → home → words → life with humans → ranger → Amba again → outro.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {Person, STAND, SIT, idle, blinkAt, walkPose, runPose} from '../lang/kit/Person';
import {BigText, Grade, FocusLines, Flash, Sparkle, INK, Card, TBubble, Heart, Motes} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, horiz, blurId} from '../lang/kit/paint';
import {Bedroom, LivingRoom, Field, Wall, Floor, Window} from '../lang/kit/Scenes';
import {Cat} from '../lang/kit/Props';
import {Tiger, TigerFace, NightEyes} from './kit/Tiger';
import {Jungle, TallGrass, Frame, River, Village, Fern} from './kit/Jungle';
import {Mango, Vacuum, Rope, Jeep, Zzz, Shadow} from './kit/Wild';
import {KID, KID_HOME, KID_SCHOOL, RANGER, RES_F, RES_M, RES_B, MOM_V, DAD_V, VILLAGER_A, VILLAGER_B, PE_TEACHER, CLASSMATE, CROUCH} from './kit/cast';
import {ShotFC, cam, Fact, NameTag, Hearts, Bars, Chuff, NoCard, Baby} from './shared';

const KNEEL = {...STAND, lean: 10, legB: [70, 140] as [number, number], legF: [-10, 100] as [number, number], bob: 60, armF: [80, 10] as [number, number]};
const HAND_OUT = {...STAND, armF: [88, 6] as [number, number]};

const Tears: React.FC<{f: number; x: number; y: number; k?: number}> = ({f, x, y, k = 1}) =>
	k <= 0.01 ? null : (
		<g opacity={k}>
			{[0, 1, 2].map((i) => {
				const t = ((f + i * 11) % 34) / 34;
				return (
					<g key={i}>
						<path d={`M${x - 26},${y + t * 90} q-9,14 0,20 q9,-6 0,-20Z`} fill="#8fd3ff" stroke="#3a7fb0" strokeWidth={2} opacity={1 - t} />
						<path d={`M${x + 26},${y + ((t + 0.5) % 1) * 90} q-9,14 0,20 q9,-6 0,-20Z`} fill="#8fd3ff" stroke="#3a7fb0" strokeWidth={2} opacity={1 - ((t + 0.5) % 1)} />
					</g>
				);
			})}
		</g>
	);

const Dots: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
	const k = pop(f, at, 8);
	if (k <= 0.01) return null;
	return (
		<g transform={`translate(${x},${y}) scale(${k})`}>
			<rect x={-90} y={-46} width={180} height={92} rx={46} fill="#fffdf8" stroke={INK} strokeWidth={5} />
			{[0, 1, 2].map((i) => (
				<circle key={i} cx={-44 + i * 44} cy={0} r={11} fill={INK} opacity={clamp((f - at - i * 8) / 6)} />
			))}
		</g>
	);
};

// ---------------------------------------------------------------- found1: they don't chuff back
export const Found1: ShotFC = ({f}) => {
	const B = beats('found1');
	const ch = B.s(1);
	const no = B.s(2);
	const rude = B.s(3);
	return (
		<g>
			<g transform={cam(lerp(900, 1000, f / B.dur), 620, keys(f, [[0, 1.0], [rude - 4, 1.08], [rude, 1.35]]))}>
				<Jungle f={f} tod="day" gy={860} trunks shafts />
				<River f={f} y0={1000} tod="day" />
				<Person x={600} y={940} s={0.95} look={KID} expr={f > rude ? 'angry' : f > no ? 'think' : 'happy'} pose={idle(f, 1, f < no ? CROUCH : STAND)} blink={blinkAt(f, 1)} />
				<Chuff f={f} at={ch} x={690} y={680} s={0.8} />
				{[RES_F, RES_M, RES_B].map((l, i) => (
					<Person key={i} x={1180 + i * 190} y={950 - (i % 2) * 10} s={0.95} flip look={l} expr={f > ch + 8 ? 'shock' : 'neutral'} pose={idle(f, 2 + i)} blink={blinkAt(f, 2 + i)} />
				))}
				<Dots f={f} at={no} x={1370} y={520} />
			</g>
			<BigText x={960} y={190} text="RUDE." size={150} color="#ff6b6b" k={pop(f, rude, 8)} rot={-5} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- found2: Amba watches
export const Found2: ShotFC = ({f}) => {
	const B = beats('found2');
	const z = lerp(1.0, 1.9, easeOut(ramp(f, 10, B.dur - 20)));
	return (
		<g>
			<g transform={cam(lerp(960, 1320, ramp(f, 10, B.dur - 20)), lerp(600, 690, ramp(f, 10, B.dur - 20)), z)}>
				<Jungle f={f} tod="dusk" gy={880} trunks />
				<rect x={900} y={300} width={1100} height={700} fill={glow('#0c1a10', 0.85)} />
				<Tiger x={1380} y={890} s={1.0} mode="sit" expr={f > B.s(2) ? 'soft' : 'calm'} lookX={-1} blink={blinkAt(f, 4)} />
				<TallGrass f={f} x0={1050} x1={1750} y={900} h={230} c="#2f5a2a" n={34} seed={4} />
				<Fern x={1120} y={910} s={1.2} />
				<Fern x={1650} y={910} s={1.1} flip />
			</g>
			<BigText x={960} y={170} text="SHE DOESN'T COME." size={90} color="#fff" k={span(f, B.s(1), B.s(2) - 6)} />
			<BigText x={960} y={170} text="MAYBE SHE ALWAYS KNEW." size={90} color="#ffd23f" k={pop(f, B.s(3))} />
			<Bars k={1} />
			<Grade tint="#ff9a5a" tintA={0.1} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- found3: you choose
export const Found3: ShotFC = ({f}) => {
	const B = beats('found3');
	const choose = B.s(1);
	const take = B.s(2);
	const bye = B.s(3);
	const deep = B.s(4);
	const back = B.s(5);
	if (f < bye - 4) {
		const z = keys(f, [[0, 1.0], [choose, 1.25], [take, 1.6]]);
		const kx = lerp(700, 820, ramp(f, take, 30));
		return (
			<g>
				<g transform={cam(lerp(960, 930, ramp(f, choose, 40)), lerp(620, 700, ramp(f, choose, 40)), z)}>
					<Jungle f={f} tod="day" gy={880} trunks shafts />
					<Person x={1120} y={950} s={1.0} flip look={RES_F} expr="soft" pose={idle(f, 3, KNEEL)} blink={blinkAt(f, 3)} />
					<Person x={kx} y={950} s={0.95} look={KID} expr={f > take ? 'soft' : 'think'} pose={idle(f, 1, f > take - 10 ? HAND_OUT : STAND)} eyeY={f < choose ? 4 : 0} blink={blinkAt(f, 1)} />
					{f > take + 20 ? <Sparkle x={960} y={760} s={0.8 + Math.sin(f / 4) * 0.2} /> : null}
				</g>
				<BigText x={960} y={180} text="YOU CHOOSE." size={110} color="#ffd23f" k={span(f, choose, take + 20)} />
				<Bars k={ramp(f, choose, 20)} />
				<Grade />
			</g>
		);
	}
	if (f < deep - 4) {
		const g = f - bye;
		return (
			<g>
				<g transform={cam(860, 640, 1.25)}>
					<Jungle f={f} tod="day" gy={880} trunks shafts />
					<Person x={1120} y={950} s={1.0} flip look={RES_F} expr="smile" pose={idle(f, 3, STAND)} blink={blinkAt(f, 3)} />
					<Person x={820} y={950} s={0.95} flip look={KID} expr="sad" pose={idle(f, 1)} blink={blinkAt(f, 1)} />
					<Chuff f={f} at={8} x={700} y={680} s={0.9} dir={-1} />
				</g>
				<BigText x={960} y={180} text="GOODBYE." size={100} color="#fff" k={pop(g, 6, 8)} />
				<Grade tint="#ffb36b" tintA={0.1} />
			</g>
		);
	}
	const g = f - deep;
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.0, 1.25, g / (B.dur - deep)))}>
				<Jungle f={f} tod="night" gy={900} trunks mist={0.6} />
				<NightEyes x={1300} y={640} s={1.0} k={ramp(f, back - 30, 20)} />
				<Chuff f={f} at={back} x={1230} y={600} s={1.0} dir={-1} />
			</g>
			<BigText x={960} y={200} text="...AND AMBA CHUFFS BACK." size={84} color="#ffd23f" k={pop(f, back + 12)} />
			<Bars k={1} />
			<Grade tint="#3a5aa8" tintA={0.16} vig={0.75} />
		</g>
	);
};

// ---------------------------------------------------------------- home1: back to the village
const Poster: React.FC<{k: number}> = ({k}) => (
	<g transform={`scale(${k}) rotate(-4)`}>
		<rect x={-130} y={-170} width={260} height={330} fill="#fbf3dd" stroke={INK} strokeWidth={5} />
		<text y={-120} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={48} fill="#e63946">
			MISSING
		</text>
		<circle cy={-10} r={70} fill="#ffe7c8" stroke={INK} strokeWidth={4} />
		<g transform="translate(0,60)">
			<Baby x={0} y={0} s={0.32} expr="happy" />
		</g>
		<text y={140} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill={INK}>
			have you seen our baby?
		</text>
	</g>
);

export const Home1: ShotFC = ({f}) => {
	const B = beats('home1');
	const later = B.s(1);
	const hi = B.l('hi2');
	if (f < later - 4) {
		return (
			<g>
				<g transform={cam(lerp(500, 640, f / later), 600, 1.35)}>
					<Village f={f} storm={false} gy={860} />
					<g transform="translate(560,600)">
						<Poster k={1} />
					</g>
					<Person x={900} y={960} s={1.0} look={MOM_V} expr="sad" pose={idle(f, 4)} blink={blinkAt(f, 4)} />
				</g>
				<BigText x={960} y={170} text="THEY NEVER STOPPED LOOKING." size={84} color="#fff" k={pop(f, 6)} />
				<Grade tint="#ffb36b" tintA={0.08} />
			</g>
		);
	}
	const g = f - later;
	const run = hi.a + 6;
	const kx = lerp(-200, 700, easeOut(ramp(g, 0, 110)));
	const mx = f < run ? 1450 : lerp(1450, 960, easeOut(ramp(f, run, 40)));
	return (
		<g>
			<g transform={cam(960, 600, keys(f, [[later, 1.0], [hi.a, 1.05], [hi.a + 30, 1.25]]))}>
				<Village f={f} storm={false} gy={860} />
				<Person x={kx - 220} y={955} s={0.9} look={RES_F} expr="smile" pose={g < 110 ? walkPose(f / 30, 1) : idle(f, 3)} blink={blinkAt(f, 3)} />
				<Person x={kx} y={960} s={0.9} look={KID} expr={f > hi.a ? 'shock' : 'neutral'} pose={g < 110 ? walkPose(f / 30 + 0.4, 1) : idle(f, 1)} blink={blinkAt(f, 1)} />
				<Person x={1700} y={955} s={0.95} flip look={VILLAGER_A} expr={f > hi.a ? 'shock' : 'neutral'} pose={idle(f, 6)} blink={blinkAt(f, 6)} />
				<Person x={mx} y={960} s={1.0} flip look={MOM_V} expr={f > hi.a ? 'tearful' : 'neutral'} talk={f > hi.a && f < hi.b} pose={f > run && f < run + 40 ? runPose(f / 30) : idle(f, 4, f > run ? {...STAND, armF: [80, 20], armB: [70, 20]} : STAND)} blink={blinkAt(f, 4)} />
			</g>
			<Fact f={f} at={later + 4} out={hi.a - 4} big="10 YEARS LATER" sub="the baby from the basket" x={960} y={200} w={760} />
			<TBubble f={f} x={1300} y={300} w={460} at={hi.a} tr={hi.a + 18} orig={hi.text} en={hi.en} tail={[40, 170]} size={52} />
			<Grade tint="#ffb36b" tintA={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- home2: head rub
export const Home2: ShotFC = ({f}) => {
	const B = beats('home2');
	const rub = B.s(1);
	const cry = B.s(2);
	const r = f > rub ? Math.sin((f - rub) / 4) : 0;
	return (
		<g>
			<g transform={cam(980, 700, lerp(1.55, 1.75, f / B.dur))}>
				<Village f={f} storm={false} gy={860} />
				<Person x={1060} y={960} s={1.0} flip look={MOM_V} expr={f > cry ? 'tearful' : f > rub ? 'shock' : 'soft'} pose={idle(f, 4, {...STAND, armF: [70, 40], armB: [60, 40]})} blink={blinkAt(f, 4)} />
				<Person x={900 + (f > rub ? 30 + r * 10 : 0)} y={960} s={0.9} look={KID} expr="happy" pose={{...STAND, lean: f > rub ? 14 + r * 6 : 0, tilt: f > rub ? 18 + r * 10 : 0, armF: [40, 30], armB: [30, 30]}} blink={f > rub} />
				<Tears f={f} x={1040} y={680} k={ramp(f, cry, 10)} />
				<Hearts f={f} at={cry} x={980} y={560} n={7} />
			</g>
			<BigText x={960} y={170} text="TIGER HELLO" size={96} color="#ff9fb2" k={span(f, rub, cry - 6)} rot={-4} />
			<BigText x={960} y={170} text="SHE CRIES ANYWAY." size={96} color="#fff" k={pop(f, cry + 4)} />
			<Grade tint="#ffb36b" tintA={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- learn: words
const Window2: React.FC<{k: number; label: string}> = ({k, label}) => (
	<g>
		<rect x={-640} y={-30} width={1280} height={60} rx={30} fill="#2d2a40" stroke={INK} strokeWidth={5} />
		<rect x={-640} y={-30} width={1280 * 0.42 * k} height={60} rx={30} fill={horiz('#3ec1a5', '#7be3c9')} />
		<rect x={-640 + 1280 * 0.42} y={-30} width={1280 * 0.58 * clamp(k * 2 - 1)} height={60} rx={30} fill="#5a5470" opacity={0.8} />
		{[0, 2, 4, 6, 8, 10].map((y, i) => (
			<text key={y} x={-640 + i * 256} y={80} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill="#fff">
				{y}
			</text>
		))}
		<text x={-640 + 1280 * 0.21} y={-56} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill="#7be3c9" opacity={k}>
			{label}
		</text>
		<text x={0} y={140} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#cfc8e8">
			age (years)
		</text>
	</g>
);

export const Learn: ShotFC = ({f}) => {
	const B = beats('learn');
	const sci = B.s(1);
	const slow = B.s(2);
	const rslow = B.s(3);
	const months = B.s(4);
	const mango = B.s(5);
	const home = (kidExpr: 'think' | 'shock' | 'grin' | 'tearful', momExpr: 'smile' | 'shock' | 'happy' | 'tearful', talkKid = false) => (
		<>
			<LivingRoom f={f} />
			<Person x={760} y={960} s={1.05} look={KID_HOME} expr={kidExpr} pose={idle(f, 1, f > mango ? {...STAND, armF: [150, 10], armB: [150, 10]} : STAND)} talk={talkKid} blink={blinkAt(f, 1)} holdF={f > mango ? <Mango s={0.9} /> : undefined} />
			<Person x={1200} y={960} s={1.1} flip look={MOM_V} expr={momExpr} pose={idle(f, 4, {...STAND, armF: [90, 10]})} blink={blinkAt(f, 4)} holdF={f < mango ? <Mango s={0.8} /> : undefined} />
		</>
	);
	if (f < sci - 4) {
		return (
			<g>
				<g transform={cam(960, 600, 1.0)}>{home('think', 'smile')}</g>
				<BigText x={960} y={190} text="THE HARDEST PART: WORDS" size={92} color="#ffd23f" k={pop(f, 4)} />
				<Grade />
			</g>
		);
	}
	if (f < slow - 4) {
		return (
			<g>
				<rect width={1920} height={1080} fill={vert('#2a2a4a', '#1a1830')} />
				<g transform="translate(960,560)">
					<Window2 k={ramp(f, sci + 10, 60)} label="BEST TIME TO LEARN" />
				</g>
				<BigText x={1500} y={460} text="MISSED IT." size={70} color="#ff6b6b" k={pop(f, B.w('missed') - 2)} rot={6} />
				<Fact f={f} at={sci} big="LANGUAGE WINDOW" sub="the first years of life matter most" x={960} y={200} w={820} />
				<Grade tint="#7f6bff" tintA={0.05} />
			</g>
		);
	}
	if (f < months - 4) {
		const snail = lerp(300, 620, ramp(f, slow, months - slow));
		return (
			<g>
				<g transform={cam(960, 600, 1.0)}>{home('think', 'smile')}</g>
				<g transform={`translate(${snail},1010)`}>
					<ellipse rx={60} ry={14} cy={4} fill="rgba(0,0,0,0.2)" />
					<path d="M-60,0 Q-60,-20 -20,-20 L60,-20 Q80,-20 80,-40 L80,-70" stroke="#a5c860" strokeWidth={26} fill="none" strokeLinecap="round" />
					<circle cx={-10} cy={-50} r={44} fill={ball('#e09a5a')} stroke={INK} strokeWidth={5} />
					<path d="M-10,-50 m-22,0 a22,22 0 1,1 22,22" stroke={INK} strokeWidth={4} fill="none" />
				</g>
				<BigText x={960} y={190} text="SLOW." size={120} color="#fff" k={span(f, slow, rslow - 4)} />
				<BigText x={960} y={190} text="REALLY... SLOW." size={120} color="#ffd23f" k={pop(f, rslow)} />
				<Grade />
			</g>
		);
	}
	const g = f - months;
	const said = f > mango;
	return (
		<g>
			<g transform={cam(960, 580, said ? lerp(1.0, 1.25, ramp(f, mango, 20)) : 1.0, 0, said ? kick(f, mango, 10) : 0)}>{home(said ? 'grin' : 'think', said ? 'tearful' : 'smile', f > mango - 4 && f < mango + 20)}</g>
			{!said ? (
				<g transform="translate(960,190)">
					{Array.from({length: 6}).map((_, i) => (
						<g key={i} transform={`translate(${(i - 2.5) * 170},0) scale(${pop(g, i * 8, 8)})`}>
							<rect x={-70} y={-60} width={140} height={120} rx={14} fill="#fffdf8" stroke={INK} strokeWidth={5} />
							<rect x={-70} y={-60} width={140} height={34} rx={10} fill="#e63946" />
							<text y={40} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={50} fill={INK}>
								{i + 1}
							</text>
						</g>
					))}
					<text y={120} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={50} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
						MONTHS OF PRACTICE
					</text>
				</g>
			) : null}
			<BigText x={960} y={200} text="“MANGO!”" size={170} color="#ffb627" k={pop(f, mango, 8)} rot={-4} />
			{said ? <Motes f={f} n={20} color="#ffd23f" /> : null}
			<Flash f={f} at={mango} len={6} color="#fff6b0" />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- life1: weird humans
const Clock: React.FC<{f: number}> = ({f}) => (
	<g>
		<circle r={110} fill={ball('#fffdf8')} stroke={INK} strokeWidth={8} />
		<line x1={0} y1={0} x2={0} y2={-80} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * 24})`} />
		<line x1={0} y1={0} x2={0} y2={-54} stroke="#e63946" strokeWidth={10} strokeLinecap="round" transform={`rotate(${f * 2})`} />
		<circle r={10} fill={INK} />
	</g>
);
const Shoe: React.FC = () => (
	<g>
		<path d="M-80,10 L-80,-40 Q-40,-50 -10,-20 L60,-10 Q90,-4 90,20 L-80,20Z" fill={lit('#2f6fe0')} stroke={INK} strokeWidth={5} />
		<rect x={-84} y={14} width={178} height={16} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
	</g>
);

export const Life1: ShotFC = ({f}) => {
	const B = beats('life1');
	const bed = B.s(1);
	const nap = B.s(2);
	const shoes = B.s(3);
	const vac = B.s(4);
	const enemy = B.s(5);
	if (f < bed - 4) {
		return (
			<g>
				<g transform={cam(960, 580, 1.0)}>
					<LivingRoom f={f} />
					<Person x={960} y={960} s={1.1} look={KID_HOME} expr="think" pose={idle(f, 1, CROUCH)} blink={blinkAt(f, 1)} />
				</g>
				<BigText x={960} y={190} text="HUMANS ARE WEIRD." size={100} color="#ffd23f" k={pop(f, 4)} />
				<Grade />
			</g>
		);
	}
	if (f < shoes - 4) {
		return (
			<g>
				<g transform={cam(960, 620, 1.05)}>
					<Bedroom f={f} night={f > nap} />
					<Person x={1150} y={1010} s={0.95} look={KID_HOME} expr="sleep" pose={{...STAND, armF: [100, 40], armB: [80, 40]}} rot={-88} noShadow />
					<Zzz f={f} x={1180} y={850} />
				</g>
				<BigText x={960} y={190} text="BED? TOO SOFT." size={96} color="#fff" k={span(f, bed + 4, nap - 4)} />
				<g transform={`translate(1560,300) scale(${pop(f, nap)})`}>
					<Clock f={f - nap} />
				</g>
				<BigText x={900} y={200} text="18-HOUR NAPS" size={100} color="#ffd23f" k={pop(f, nap + 6)} />
				<Grade tint={f > nap ? '#5a6aff' : '#ffb36b'} tintA={0.08} />
			</g>
		);
	}
	if (f < vac - 4) {
		return (
			<g>
				<rect width={1920} height={1080} fill={vert('#ffe7c8', '#f2c4a0')} />
				<NoCard f={f} at={shoes + 2} x={960} y={560} text="SHOES">
					<g transform="scale(1.6)">
						<Shoe />
					</g>
				</NoCard>
				<BigText x={960} y={190} text="A CRIME." size={110} color="#e63946" k={pop(f, shoes + 14)} rot={-4} />
				<Grade />
			</g>
		);
	}
	const on = f > vac + 10;
	return (
		<g>
			<g transform={cam(960, 640, keys(f, [[vac, 1.0], [enemy, 1.1], [enemy + 10, 1.4]]), 0, kick(f, enemy, 8))}>
				<LivingRoom f={f} />
				<g transform={`translate(${lerp(1500, 1300, ramp(f, vac + 10, 60))},960)`}>
					<Vacuum f={f} s={1.2} on={on} />
				</g>
				<Person x={720} y={960} s={1.05} look={KID_HOME} expr={on ? 'angry' : 'worried'} talk={f > enemy && f % 12 < 8} pose={idle(f, 1, CROUCH)} blink={blinkAt(f, 1)} />
				{on ? <FocusLines f={f} cx={1300} cy={880} amount={0.6} /> : null}
			</g>
			<BigText x={1300} y={500} text="HSSSSS!" size={90} color="#ff6b6b" k={pop(f, enemy + 4)} rot={-8} />
			<Fact f={f} at={enemy} big="MORTAL ENEMY" sub="the vacuum cleaner" x={960} y={190} w={760} color="#ff6b6b" />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- life2: bath, hide & seek, P.E.
const Tub: React.FC<{f: number}> = ({f}) => (
	<g>
		<path d="M-300,-80 L300,-80 Q300,90 160,110 L-160,110 Q-300,90 -300,-80Z" fill={lit('#f4f7fb')} stroke={INK} strokeWidth={7} />
		{Array.from({length: 14}).map((_, i) => (
			<circle key={i} cx={-260 + i * 40} cy={-86 - Math.abs(Math.sin(f / 9 + i)) * 20} r={26 + (i % 3) * 8} fill="#ffffff" stroke="#b8d8f0" strokeWidth={3} />
		))}
	</g>
);

export const Life2: ShotFC = ({f}) => {
	const B = beats('life2');
	const bath = B.s(1);
	const hide = B.s(3);
	const und = B.s(4);
	const pe = B.s(5);
	const climb = B.s(6);
	if (f < hide - 4) {
		return (
			<g>
				<g transform={cam(960, 600, 1.15)}>
					<Wall y={820} c="#bfe3ef" lightX={900} />
					<Floor y={820} c="#e7eef2" />
					<Person x={960} y={850} s={1.0} look={KID_HOME} expr={f > B.s(2) ? 'grin' : 'neutral'} pose={idle(f, 1, {...STAND, armF: [150 + Math.sin(f / 3) * 20, 10], armB: [140 - Math.sin(f / 3) * 20, 10]})} blink={blinkAt(f, 1)} />
					<g transform="translate(960,900)">
						<Tub f={f} />
					</g>
					{f > B.s(2) ? Array.from({length: 8}).map((_, i) => <circle key={i} cx={960 + Math.sin(i * 2.3) * 300} cy={700 - ((f * 6 + i * 40) % 260)} r={12} fill="#8fd3ff" stroke="#3a7fb0" strokeWidth={3} />) : null}
				</g>
				<BigText x={960} y={170} text="BATH TIME?" size={96} color="#fff" k={span(f, bath, B.s(2) - 2)} />
				<BigText x={960} y={170} text="YOU LOVE IT." size={96} color="#8fd3ff" k={pop(f, B.s(2))} />
				<Fact f={f} at={B.s(2) + 10} big="TIGERS SWIM" sub="most cats hate water. tigers don't." x={1400} y={420} w={620} rot={3} />
				<Grade />
			</g>
		);
	}
	if (f < pe - 4) {
		return (
			<g>
				<g transform={cam(960, 600, 1.0)}>
					<LivingRoom f={f} />
					<Person x={1500} y={960} s={1.0} look={CLASSMATE} expr={f > und ? 'shock' : 'neutral'} pose={idle(f, 5, f < und ? {...STAND, armF: [170, 150], armB: [170, 150]} : STAND)} blink={blinkAt(f, 5)} />
					<g transform="translate(560,960)">
						<rect x={-140} y={-300} width={280} height={300} rx={20} fill={lit('#6a8caf')} stroke={INK} strokeWidth={6} />
					</g>
					<g transform={`translate(560,${lerp(700, 660, ramp(f, und, 10))})`}>
						<circle cx={-40} r={14} fill="#fff" stroke={INK} strokeWidth={3} />
						<circle cx={40} r={14} fill="#fff" stroke={INK} strokeWidth={3} />
						<circle cx={-36} r={6} fill={INK} />
						<circle cx={44} r={6} fill={INK} />
					</g>
				</g>
				<BigText x={960} y={170} text="HIDE AND SEEK?" size={96} color="#fff" k={span(f, hide, und - 2)} />
				<BigText x={960} y={170} text="UNDEFEATED." size={110} color="#ffd23f" k={pop(f, und)} />
				<g transform={`translate(1500,420) scale(${pop(f, und + 10)})`}>
					<rect x={-150} y={-50} width={300} height={100} rx={20} fill="#fffdf8" stroke={INK} strokeWidth={5} />
					<text y={18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={44} fill={INK}>
						WINS: 312
					</text>
				</g>
				<Grade />
			</g>
		);
	}
	const up = ramp(f, climb, 40);
	const pounce = climb + 70;
	const pp = ramp(f, pounce, 16);
	const kx = f < pounce ? 760 : lerp(760, 1180, pp);
	const ky = f < pounce ? lerp(960, 520, up) : lerp(520, 930, pp * pp);
	return (
		<g>
			<g transform={cam(960, 560, 1.0, 0, kick(f, pounce + 16, 12))}>
				<Field f={f} />
				<rect x={700} y={60} width={120} height={30} rx={10} fill="#7a5a3a" />
				<Rope x={760} y0={80} y1={960} sway={f < pounce ? Math.sin(f / 10) * 6 : Math.sin(f / 4) * 30} />
				<Person x={1300} y={970} s={1.0} flip look={PE_TEACHER} expr={f > pounce + 10 ? 'dizzy' : f > climb + 30 ? 'shock' : 'neutral'} pose={idle(f, 6)} rot={f > pounce + 16 ? -70 : 0} blink={blinkAt(f, 6)} />
				<Person x={kx} y={ky} s={0.95} look={KID_SCHOOL} expr="grin" pose={f < pounce ? (f > climb && up < 1 ? {...STAND, armF: [170 + Math.sin(f) * 10, 10], armB: [160 - Math.sin(f) * 10, 10], legB: [40, 60], legF: [10, 60]} : idle(f, 1, f > climb ? {...STAND, armF: [170, 10], armB: [165, 10]} : STAND)) : {...STAND, lean: 40, armF: [120, 0], armB: [110, 0]}} noShadow={f > climb && f < pounce + 16} blink={blinkAt(f, 1)} />
			</g>
			<g transform={`translate(1560,240) scale(${pop(f, climb)})`}>
				<rect x={-170} y={-70} width={340} height={140} rx={30} fill="#2d2a40" stroke={INK} strokeWidth={6} />
				<text y={26} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={80} fill="#7be3c9">
					{(lerp(0, 4.0, up)).toFixed(1)}s
				</text>
			</g>
			<BigText x={760} y={190} text="P.E." size={110} color="#fff" k={span(f, pe, climb - 2)} />
			<BigText x={960} y={190} text="AMBUSH!" size={130} color="#ff6b6b" k={pop(f, pounce + 12)} rot={-6} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- life3: cats bow
export const Life3: ShotFC = ({f}) => {
	const B = beats('life3');
	const bow = B.s(2);
	const b = ramp(f, bow, 14);
	const cats: [number, number, string][] = [
		[480, 0.55, '#f2a65a'],
		[700, 0.45, '#9a9aa8'],
		[1260, 0.5, '#2b2d40'],
		[1480, 0.6, '#f7f1e6'],
	];
	return (
		<g>
			<g transform={cam(960, 600, lerp(1.0, 1.1, f / B.dur))}>
				<Village f={f} storm={false} gy={880} />
				<Person x={960} y={960} s={1.0} look={KID_HOME} expr={f > bow ? 'smug' : 'neutral'} pose={idle(f, 1)} blink={blinkAt(f, 1)} />
				{cats.map(([x, s, c], i) => (
					<g key={i} transform={`translate(${x},${960}) rotate(${(x < 960 ? 1 : -1) * 18 * b}) translate(0,${b * 10})`}>
						<g transform={x < 960 ? undefined : 'scale(-1,1)'}>
							<Cat f={f + i * 20} s={s} c={c} expr={f > bow ? 'sleep' : 'wide'} />
						</g>
					</g>
				))}
			</g>
			<BigText x={960} y={190} text="THEY DON'T HISS." size={96} color="#fff" k={span(f, B.s(1), bow - 4)} />
			<BigText x={960} y={190} text="THEY BOW." size={130} color="#ffd23f" k={pop(f, bow + 4)} />
			<Grade tint="#ffb36b" tintA={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- end1: ranger
const Pie: React.FC<{k: number}> = ({k}) => {
	const a = 270 * k;
	const rad = ((a - 90) * Math.PI) / 180;
	const R = 170;
	return (
		<g>
			<circle r={R} fill="#3a3550" stroke={INK} strokeWidth={6} />
			{k > 0.01 ? <path d={`M0,0 L0,${-R} A${R},${R} 0 ${a > 180 ? 1 : 0},1 ${Math.cos(rad) * R},${Math.sin(rad) * R}Z`} fill={ball('#ff8a1f')} stroke={INK} strokeWidth={5} /> : null}
			<text y={260} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill="#fff">
				~3/4 IN INDIA
			</text>
		</g>
	);
};

export const End1: ShotFC = ({f}) => {
	const B = beats('end1');
	const stat = B.s(1);
	const stripes = B.s(2);
	if (f < stat - 4) {
		return (
			<g>
				<g transform={cam(lerp(900, 1000, f / stat), 600, 1.05)}>
					<Jungle f={f} tod="day" gy={880} trunks shafts />
					<g transform="translate(1400,950)">
						<Jeep f={f} s={0.9} />
					</g>
					<Person x={860} y={960} s={1.1} look={RANGER} expr="smile" pose={idle(f, 1)} blink={blinkAt(f, 1)} />
				</g>
				<Fact f={f} at={4} big="20 YEARS LATER" sub="forest ranger" x={960} y={200} w={700} />
				<Grade />
			</g>
		);
	}
	if (f < stripes - 4) {
		const n = Math.round(lerp(0, 5000, easeOut(ramp(f, stat, 50))));
		return (
			<g>
				<rect width={1920} height={1080} fill={vert('#23324a', '#141b2a')} />
				<text x={600} y={560} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={200} fill="#ffd23f" stroke={INK} strokeWidth={10} paintOrder="stroke">
					~{n.toLocaleString('en-US')}
				</text>
				<text x={600} y={660} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={60} fill="#fff">
					WILD TIGERS LEFT
				</text>
				<g transform="translate(1360,480)">
					<Pie k={ramp(f, B.w('quarters') - 20, 40)} />
				</g>
				<Grade />
			</g>
		);
	}
	return (
		<g>
			<g transform={cam(960, 600, lerp(1.05, 1.2, (f - stripes) / (B.dur - stripes)))}>
				<Jungle f={f} tod="day" gy={880} trunks shafts />
				<Person x={760} y={960} s={1.1} look={RANGER} expr="happy" pose={idle(f, 1, {...STAND, armF: [70, 60]})} blink={blinkAt(f, 1)} />
				<Tiger x={1350} y={950} s={0.9} walk={1} phase={f / 34} flip expr="calm" />
			</g>
			<NameTag f={f} at={stripes + 10} x={1340} y={560} name="STRIPES #9" />
			<BigText x={960} y={190} text="YOU KNOW THEM BY THEIR STRIPES." size={78} color="#fff" k={pop(f, stripes)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- end2: an old tigress
export const End2: ShotFC = ({f}) => {
	const B = beats('end2');
	const gray = B.s(1);
	const slow = B.s(2);
	const sniff = B.s(3);
	const look = B.s(4);
	if (f < look - 4) {
		const tx = lerp(1900, 1300, easeOut(ramp(f, 0, slow + 40)));
		const z = keys(f, [[0, 1.0], [gray, 1.0], [gray + 20, 1.5], [slow, 1.5], [slow + 20, 1.1]]);
		return (
			<g>
				<g transform={cam(f > gray && f < slow ? tx - 60 : 1100, f > gray && f < slow ? 640 : 620, z)}>
					<Jungle f={f} tod="dusk" gy={880} trunks />
					<Person x={640} y={960} s={1.05} look={RANGER} expr={f > gray ? 'shock' : 'neutral'} pose={idle(f, 1)} blink={blinkAt(f, 1)} />
					<Tiger x={tx} y={950} s={1.0} flip walk={f < slow + 40 ? 0.6 : 0} phase={f / 44} gray={1} expr={f > sniff ? 'sniff' : 'calm'} headDY={f > sniff ? -10 : 0} blink={blinkAt(f, 3)} />
					<TallGrass f={f} x0={1500} x1={2300} y={900} h={200} c="#3a5a2a" n={26} seed={9} />
				</g>
				<BigText x={960} y={190} text="GRAY FACE." size={96} color="#d8d8e0" k={span(f, gray, slow - 4)} />
				<BigText x={960} y={190} text="SLOW STEPS." size={96} color="#d8d8e0" k={span(f, slow, sniff - 4)} />
				<Bars k={1} />
				<Grade tint="#ff9a5a" tintA={0.12} vig={0.6} />
			</g>
		);
	}
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.0, 1.15, (f - look) / (B.dur - look)))}>
				<Jungle f={f} tod="dusk" gy={880} />
				<g transform="translate(960,560) scale(2.8)">
					<TigerFace expr="soft" gray={1} lookX={0} blink={blinkAt(f, 3)} />
				</g>
			</g>
			<Bars k={1} />
			<Grade tint="#ff9a5a" tintA={0.12} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- end3: she chuffs
export const End3: ShotFC = ({f}) => {
	const B = beats('end3');
	const ch = B.s(1);
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.15, 1.35, f / B.dur))}>
				<Jungle f={f} tod="dusk" gy={880} />
				<g transform="translate(960,560) scale(2.8)">
					<TigerFace expr={f > ch ? 'happy' : 'soft'} gray={1} mouth={f > ch && f < ch + 14 ? 0.4 : 0} />
				</g>
				<Chuff f={f} at={ch} x={960} y={720} s={1.3} />
			</g>
			<Bars k={1} />
			<Grade tint="#ff9a5a" tintA={0.12} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- end4: yours has both
export const End4: ShotFC = ({f}) => {
	const B = beats('end4');
	const st = B.s(1);
	const dont = B.s(2);
	const both = B.s(3);
	return (
		<g>
			<g transform={cam(lerp(960, 960, 0), 620, lerp(1.25, 1.0, easeOut(ramp(f, 0, B.dur))))}>
				<Jungle f={f} tod="dusk" gy={880} trunks shafts />
				<Person x={600} y={960} s={1.05} look={RANGER} expr="happy" pose={idle(f, 1, KNEEL)} blink={blinkAt(f, 1)} />
				<Chuff f={f} at={4} x={680} y={700} s={0.8} />
				<Tiger x={1150} y={950} s={1.0} flip mode="lie" gray={1} expr="happy" blink={blinkAt(f, 3)} />
				<Hearts f={f} at={both} x={800} y={640} n={9} />
			</g>
			<BigText x={960} y={170} text="SOME FAMILIES HAVE STRIPES." size={84} color="#ffb627" k={span(f, st, dont - 4)} />
			<BigText x={960} y={170} text="SOME DON'T." size={96} color="#fff" k={span(f, dont, both - 4)} />
			<BigText x={960} y={170} text="YOURS HAS BOTH." size={120} color="#ffd23f" k={pop(f, both)} />
			<Grade tint="#ffb36b" tintA={0.14} vig={0.55} />
		</g>
	);
};

// ---------------------------------------------------------------- outro
export const Outro: ShotFC = ({f}) => {
	const B = beats('outro');
	const tell = B.s(1);
	const sib = B.s(2);
	const k1 = pop(f, 4, 10);
	const k2 = pop(f, 14, 10);
	return (
		<g>
			<rect width={1920} height={1080} fill={vert('#2b1f3a', '#140f20')} />
			<circle cx={960} cy={560} r={700} fill={glow('#ff8a1f', 0.25)} />
			<g transform={`translate(560,540) scale(${k1})`}>
				<circle r={240} fill={ball('#2f5a2a')} stroke={INK} strokeWidth={8} />
				<g transform="scale(1.5) translate(0,20)">
					<TigerFace expr="happy" />
				</g>
				<text y={320} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={72} fill="#ffb627" stroke={INK} strokeWidth={8} paintOrder="stroke">
					STAY WILD
				</text>
			</g>
			<text x={960} y={560} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={100} fill="#fff" opacity={k2}>
				OR
			</text>
			<g transform={`translate(1360,540) scale(${k2})`}>
				<circle r={240} fill={ball('#ffcf8a')} stroke={INK} strokeWidth={8} />
				<g transform="translate(0,150)">
					<Person x={0} y={0} s={0.9} look={KID_HOME} expr="grin" pose={idle(f, 1)} blink={blinkAt(f, 1)} noShadow />
				</g>
				<text y={320} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={72} fill="#8fd3ff" stroke={INK} strokeWidth={8} paintOrder="stroke">
					GO HOME
				</text>
			</g>
			<BigText x={960} y={150} text="WHAT WOULD YOU CHOOSE?" size={96} color="#ffd23f" k={pop(f, 2)} />
			<g transform={`translate(960,${1000}) scale(${span(f, tell, sib - 4)})`}>
				<rect x={-500} y={-60} width={1000} height={110} rx={55} fill={lit('#e63946')} stroke={INK} strokeWidth={6} />
				<text y={18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill="#fff">
					TELL ME IN THE COMMENTS ↓
				</text>
			</g>
			<g transform={`translate(960,1000) scale(${pop(f, sib)})`}>
				<rect x={-560} y={-60} width={1120} height={110} rx={55} fill={lit('#ff8a1f')} stroke={INK} strokeWidth={6} />
				<text y={18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={52} fill="#fff">
					WANT A TIGER SIBLING? YOU KNOW WHAT TO DO
				</text>
			</g>
			<Grade />
		</g>
	);
};
