// Shots: bath time → alone → growing up → first word (chuff) → sleep → night → swim.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {Person, STAND, idle, blinkAt, walkPose} from '../lang/kit/Person';
import {BigText, Grade, FocusLines, Flash, Sparkle, Surprise, Sweat, INK, Card, Impact} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, blurId} from '../lang/kit/paint';
import {Cat} from '../lang/kit/Props';
import {Tiger, TigerFace, NightEyes, ORANGE} from './kit/Tiger';
import {Jungle, TallGrass, Frame, Den, River} from './kit/Jungle';
import {Basket, Butterfly, Zzz} from './kit/Wild';
import {KID, TODDLER, CRAWL} from './kit/cast';
import {ShotFC, cam, Baby, Chuff, Fact, NameTag, Hearts, Halo, shake} from './shared';

// ---------------------------------------------------------------- lick
export const Lick: ShotFC = ({f}) => {
	const B = beats('lick');
	const hooks = B.s(1);
	const licks = [B.s(2), B.s(4), B.s(5), B.s(6)];
	const lastLick = licks.filter((l) => f >= l - 6).length;
	const lk = licks.reduce((a, l) => Math.max(a, span(f, l - 6, l + 10, 5)), 0);
	const [sx, sy] = shake(f, B.s(6), 16, 12);
	if (f > hooks - 4 && f < B.s(2) - 4) {
		const g = f - hooks;
		return (
			<g>
				<rect width={1920} height={1080} fill={vert('#ffb3c0', '#ff8fa0')} />
				{Array.from({length: 60}).map((_, i) => {
					const x = 120 + (i % 12) * 150 + (Math.floor(i / 12) % 2) * 75;
					const y = 200 + Math.floor(i / 12) * 170;
					const k = pop(g, 4 + i * 0.6, 8);
					return (
						<g key={i} transform={`translate(${x},${y}) scale(${k})`}>
							<path d="M-30,30 Q-10,-30 26,-50 Q10,-10 30,30Z" fill={ball('#fff0f2')} stroke="#c9566a" strokeWidth={4} />
						</g>
					);
				})}
				<Card x={960} y={160} w={900} h={190} k={pop(g, 6)}>
					<BigText x={0} y={20} text="HUNDREDS OF TINY HOOKS" size={66} color="#ff6b8a" />
				</Card>
				<BigText x={960} y={1000} text="(for scraping meat off bones)" size={50} color="#fff" k={pop(g, 50)} />
				<Grade vig={0.5} />
			</g>
		);
	}
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, 560, keys(f, [[0, 1.0], [B.s(2), 1.08], [B.s(6), 1.2]]))}>
				<Den f={f} />
				<g transform={`translate(${720 + lk * 60},${480 - lk * 20}) rotate(${lk * 10}) scale(2.1)`}>
					<TigerFace expr={lk > 0.3 ? 'happy' : 'soft'} tongue={lk} lookX={1} />
				</g>
				<g transform="translate(1260,1000)">
					<Basket s={1.2} blanket="#c9a46a">
						<Baby x={0} y={-36} s={0.55} f={f} expr={lk > 0.2 ? 'scream' : f > B.s(2) ? 'worried' : 'happy'} />
						{/* hair gets wilder with every lick */}
						{lastLick > 0 ? (
							<g transform="translate(6,-205)">
								{Array.from({length: 2 + lastLick * 2}).map((_, i) => (
									<path key={i} d={`M${-30 + i * 9},0 l${-6 + i * 3},${-26 - (i % 3) * 10} l10,22`} fill={lit('#ff8a1f')} stroke="#5a2a10" strokeWidth={3} />
								))}
							</g>
						) : null}
					</Basket>
				</g>
				{licks.map((l, i) => (f > l - 2 && f < l + 12 ? <Impact key={i} f={f} at={l - 2} x={1270} y={720} s={0.6} color="#ff8fa0" /> : null))}
			</g>
			<BigText x={960} y={170} text="BATH TIME" size={110} color="#9ad0ff" k={span(f, 2, hooks - 6)} />
			{['OUCH.', 'OUCH.', 'OUCH!!'].map((t, i) => (
				<BigText key={i} x={[1500, 1620, 1450][i]} y={[300, 420, 560][i]} text={t} size={[70, 90, 130][i]} color="#ff6b6b" k={span(f, licks[i + 1], B.dur)} rot={[-8, 6, -4][i]} />
			))}
			<Grade tint="#ffb36b" tintA={0.08} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- alone1: mom leaves
export const Alone1: ShotFC = ({f}) => {
	const B = beats('alone1');
	const rule = B.s(1);
	return (
		<g>
			<g transform={cam(lerp(900, 700, f / B.dur), 620, 1.05)}>
				<Den f={f} light={1 - ramp(f, 60, 80) * 0.5} />
				<Tiger x={lerp(900, -500, ramp(f, 10, 120))} y={900} s={1.15} flip phase={f / 30} walk={f < 130 ? 1 : 0} expr="calm" />
				<Tiger x={1100} y={920} s={0.7} cub mode="lie" expr={f > rule ? 'wide' : 'sad'} />
				<Tiger x={1400} y={925} s={0.55} cub mode="lie" expr={f > rule ? 'wide' : 'sad'} flip />
				<g transform="translate(1260,930)">
					<Basket s={0.55} blanket="#c9a46a">
						<Baby x={0} y={-30} s={0.28} f={f} expr="neutral" />
					</Basket>
				</g>
			</g>
			<Fact f={f} at={B.w('whole')} out={rule - 4} big="UP TO A DAY" sub="tiger moms hunt alone" x={960} y={190} w={620} />
			<Card x={960} y={210} w={860} h={240} k={pop(f, rule, 10)} rot={-2}>
				<BigText x={0} y={-30} text="THE RULE:" size={60} color="#ff8a1f" />
				<BigText x={0} y={60} text="STAY QUIET. STAY HIDDEN." size={64} color="#fff" k={pop(f, B.w('quiet'), 8)} />
			</Card>
			<Grade tint="#ffb36b" tintA={0.08} vig={0.65} />
		</g>
	);
};

// ---------------------------------------------------------------- alone2: not quiet
export const Alone2: ShotFC = ({f}) => {
	const B = beats('alone2');
	const loud = B.s(3);
	const [sx, sy] = shake(f, loud, 26, 40);
	const g = f - loud;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(1200, 700, f > loud ? 1.1 : lerp(1.6, 1.4, f / loud))}>
				<Den f={f} light={0.5} />
				<Tiger x={1000} y={920} s={0.7} cub mode="lie" expr={f > loud ? 'wide' : 'calm'} />
				<Tiger x={1500} y={925} s={0.55} cub mode="lie" expr={f > loud ? 'wide' : 'calm'} flip />
				<g transform="translate(1260,930)">
					<Basket s={0.75} blanket="#c9a46a">
						<Baby x={0} y={-30} s={0.38} f={f} expr={f > loud ? 'scream' : f > B.s(1) ? 'smug' : 'neutral'} />
					</Basket>
				</g>
				{f > loud
					? [0, 1, 2, 3].map((i) => {
							const r = ((g * 6 + i * 60) % 240) + 40;
							return <circle key={i} cx={1260} cy={780} r={r * 2} fill="none" stroke="#fff" strokeWidth={10} opacity={0.5 * (1 - r / 280)} />;
						})
					: null}
			</g>
			<BigText x={600} y={250} text="HUMAN BABY" size={90} color="#9ad0ff" k={span(f, B.s(1), loud - 4)} rot={-4} />
			<BigText x={960} y={220} text="WAAAAAAH!!" size={190} color="#ff6b6b" k={pop(f, loud + 4, 8)} rot={-3} />
			<Grade tint="#ffb36b" tintA={0.08} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- alone3: the stripy blanket
export const Alone3: ShotFC = ({f}) => {
	const B = beats('alone3');
	const pile = ramp(f, 10, 30);
	const pile2 = ramp(f, 30, 30);
	return (
		<g>
			<g transform={cam(1000, 760, lerp(1.25, 1.5, f / B.dur))}>
				<Den f={f} light={0.6} />
				<Baby x={1000} y={930} s={0.42} f={f} expr={f > 60 ? 'happy' : 'tearful'} pose={{...STAND, bob: 0}} />
				<Tiger x={lerp(640, 960, pile)} y={lerp(930, 900, pile)} s={0.85} cub mode="lie" expr={f > 60 ? 'sleep' : 'calm'} />
				<Tiger x={lerp(1400, 1020, pile2)} y={lerp(930, 830, pile2)} s={0.6} cub mode="lie" expr="sleep" flip />
				{f > 70 ? <Zzz f={f} x={1150} y={700} /> : null}
				<Hearts f={f} at={70} x={1000} y={700} n={6} />
			</g>
			<BigText x={960} y={200} text="THE STRIPIEST BLANKET" size={96} color="#ffb627" k={pop(f, B.s(1), 10)} />
			<Grade tint="#ffb36b" tintA={0.12} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- grow1: six months later
export const Grow1: ShotFC = ({f}) => {
	const B = beats('grow1');
	const peb = B.s(1);
	const you = B.s(2);
	const look = B.s(4);
	if (f < peb - 4) {
		return (
			<g>
				<g transform={cam(960, 600, 1.0)}>
					<Jungle f={f} tod="day" />
					<Tiger x={800} y={920} s={0.95} cub={false} phase={f / 28} walk={0.3} expr="happy" />
					<g opacity={pop(f, B.w('dog'), 10)}>
						<path d="M1300,920 l0,-170 q-20,-40 20,-70 l90,-10 q30,-30 60,0 l10,40 q-10,30 -40,30 l0,180 l-30,0 l0,-100 l-80,0 l0,100z" fill="#2a3a4a" opacity={0.55} />
						<BigText x={1380} y={660} text="BIG DOG" size={56} color="#fff" />
					</g>
				</g>
				<Fact f={f} at={0} big="6 MONTHS LATER" sub="Thunder is HUGE now" x={960} y={170} w={760} />
				<NameTag f={f} at={20} x={760} y={430} name="THUNDER" />
				<Grade />
			</g>
		);
	}
	if (f < you - 4) {
		const g = f - peb;
		const jump = ramp(g, 50, 16);
		return (
			<g>
				<g transform={cam(960, 640, 1.15)}>
					<Jungle f={f} tod="day" />
					<g transform={`translate(${lerp(1300, 1220, jump) + Math.sin(f / 9) * 40},${lerp(560, 760, jump) + Math.cos(f / 7) * 30})`}>
						<Butterfly f={f} s={1.6} />
					</g>
					<Tiger x={lerp(700, 1050, jump)} y={930 - Math.sin(jump * Math.PI) * 160} s={0.75} cub crouch={jump > 0 ? 0 : 1} run={jump > 0 && jump < 1} phase={0.2} expr="angry" />
					{jump >= 1 ? <Impact f={f} at={peb + 66} x={1200} y={880} s={0.7} /> : null}
					<TallGrass f={f} y={1080} h={160} />
				</g>
				<NameTag f={f} at={peb} x={700} y={400} name="PEBBLE" color="#ff6b9a" />
				<BigText x={960} y={170} text="AMBUSH PRACTICE" size={90} color="#fff" k={pop(f, peb + 10)} />
				<Grade />
			</g>
		);
	}
	const g = f - you;
	const roll = ramp(g, B.w('roll') - you, 24);
	return (
		<g>
			<g transform={cam(960, 700, f > look ? 1.0 : 1.35)}>
				<Jungle f={f} tod="day" />
				<rect x={600} y={880} width={700} height={60} rx={30} fill="#5a8a3a" opacity={0.5} />
				<g transform={`rotate(${lerp(-90, 90, roll)} 960 860)`}>
					<Baby x={960} y={920} s={0.48} f={f} expr={roll > 0.9 ? 'grin' : 'think'} pose={{...STAND, bob: 0, armF: [90 + Math.sin(f / 5) * 30, 20]}} />
				</g>
				{f > look ? (
					<g transform={`translate(560,${560}) scale(1.4)`}>
						<TigerFace expr="wide" lookX={1} lookY={1} />
					</g>
				) : null}
				{f > look ? <Surprise x={660} y={330} s={1.2} /> : null}
			</g>
			<BigText x={960} y={190} text={roll > 0.5 ? 'ROLLED OVER!' : 'AND YOU...'} size={110} color={roll > 0.5 ? '#ffb627' : '#fff'} k={pop(f, roll > 0.5 ? you + B.w('roll') - you + 20 : you, 10)} />
			{f > look ? <BigText x={1400} y={420} text="...BROKEN?" size={90} color="#ff9fb2" k={pop(f, look + 10)} rot={6} /> : null}
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- grow2: you stand up
export const Grow2: ShotFC = ({f}) => {
	const B = beats('grow2');
	const up = B.s(1);
	const st = ramp(f, up + 6, 30);
	const wob = Math.sin(f / 4) * 6 * (1 - ramp(f, up + 40, 40));
	const shock = B.s(3);
	return (
		<g>
			<g transform={cam(960, 660, keys(f, [[0, 1.0], [up, 1.25], [shock, 1.0]]))}>
				<Jungle f={f} tod="day" />
				<TallGrass f={f} y={960} h={140} blur={3} seed={3} />
				<Tiger x={lerp(400, 560, ramp(f, 0, up))} y={940} s={0.9} cub crouch={f < shock ? 1 : 0} phase={f / 30} walk={f < up ? 0.5 : 0} expr={f > shock ? 'wide' : 'angry'} />
				<Tiger x={lerp(1600, 1480, ramp(f, 0, up))} y={945} s={0.72} cub crouch={f < shock ? 1 : 0} flip phase={f / 26} walk={f < up ? 0.5 : 0} expr={f > shock ? 'wide' : 'angry'} />
				<Tiger x={300} y={900} s={1.1} mode="sit" expr={f > shock ? 'wide' : 'calm'} />
				<Person x={1000} y={945} s={0.6} look={TODDLER} expr={st > 0.9 ? 'grin' : 'determined'} rot={wob} pose={st < 0.05 ? CRAWL(f / 30) : {...STAND, armB: [110 - st * 20, 20], armF: [100 - st * 10, 20]}} blink={blinkAt(f, 2)} />
				{f > shock ? <Surprise x={420} y={500} /> : null}
				{f > shock ? <Surprise x={1520} y={650} s={0.8} /> : null}
				{f > shock ? <Surprise x={620} y={680} s={0.8} /> : null}
			</g>
			<Fact f={f} at={0} out={up - 4} big="1 YEAR OLD" sub="the cubs learn to stalk" x={960} y={170} w={640} />
			<BigText x={960} y={190} text="ON TWO LEGS!" size={130} color="#ffb627" k={pop(f, B.s(2), 10)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- grow3: Thunder tries it
export const Grow3: ShotFC = ({f}) => {
	const B = beats('grow3');
	const fall = B.s(1) + 8;
	const rise = ramp(f, 4, 20);
	const fl = ramp(f, fall, 10);
	const rot = f < fall ? -60 * rise + Math.sin(f / 3) * 6 : lerp(-60, 20, fl);
	return (
		<g>
			<g transform={cam(960, 700, 1.2)}>
				<Jungle f={f} tod="day" />
				<g transform={`rotate(${rot} 860 940)`}>
					<Tiger x={960} y={940} s={0.9} cub expr={f > fall + 10 ? 'sleep' : 'wide'} />
				</g>
				<Person x={1360} y={945} s={0.6} look={TODDLER} expr={f > fall + 10 ? 'grin' : 'happy'} pose={idle(f, 2)} />
				{f > fall + 8 ? <Impact f={f} at={fall + 8} x={1150} y={900} s={0.9} /> : null}
			</g>
			<BigText x={960} y={210} text="THUD." size={170} color="#ffe08a" k={pop(f, fall + 10, 8)} rot={-5} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- chuff1: first word
export const Chuff1: ShotFC = ({f}) => {
	const B = beats('chuff1');
	const thisW = B.s(2);
	const ch = B.e(2) + 6;
	return (
		<g>
			<g transform={cam(1000, 640, keys(f, [[0, 1.2], [thisW, 2.0]]))}>
				<Den f={f} />
				<Person x={1000} y={930} s={0.62} look={TODDLER} expr={f > ch && f < ch + 30 ? 'happy' : 'smile'} pose={idle(f, 2)} blink={blinkAt(f, 2)} />
				<Chuff f={f} at={ch} x={1040} y={760} s={0.7} />
			</g>
			<Card x={960} y={200} w={760} h={200} k={span(f, 4, thisW + 14)} rot={-2}>
				<BigText x={-140} y={20} text="FIRST WORD:" size={60} color="#ff8a1f" />
				<BigText x={220} y={20} text="MAMA" size={70} color="#ff9fb2" k={pop(f, B.w('mama'), 8)} />
				{f > B.w('mama') + 12 ? <path d={`M110,0 L${110 + 220 * ramp(f, B.w('mama') + 12, 8)},40`} stroke="#e63946" strokeWidth={14} strokeLinecap="round" /> : null}
			</Card>
			<Grade tint="#ffb36b" tintA={0.08} vig={0.55} />
		</g>
	);
};

// ---------------------------------------------------------------- chuff2: explaining the chuff
export const Chuff2: ShotFC = ({f}) => {
	const B = beats('chuff2');
	const purr = B.s(1);
	const puff = B.s(2);
	const hug = B.s(3);
	if (f < puff - 4) {
		return (
			<g>
				<g transform={cam(960, 560, lerp(1.0, 1.06, f / puff))}>
					<Jungle f={f} tod="dusk" />
					<g transform="translate(620,560) scale(1.8)">
						<TigerFace expr={f < 26 ? 'happy' : 'calm'} />
					</g>
					<Chuff f={f} at={6} x={660} y={600} s={1.2} label={false} />
					<g transform="translate(1400,860)" opacity={pop(f, purr)}>
						<Cat f={f} s={1.2} expr="smug" />
						{[0, 1, 2].map((i) => (
							<path key={i} d={`M${120 + i * 30},-260 q10,20 0,40 q-10,20 0,40`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.8} />
						))}
					</g>
				</g>
				<BigText x={620} y={170} text="CHUFF" size={140} color="#ffb627" k={pop(f, 2)} />
				<BigText x={1400} y={250} text="PURR?" size={90} color="#fff" k={pop(f, purr, 10)} />
				<path d={`M1250,180 L${1250 + 300 * ramp(f, purr + 30, 10)},320`} stroke="#e63946" strokeWidth={18} strokeLinecap="round" />
				<BigText x={1400} y={450} text="BIG CATS CAN'T" size={56} color="#ffd23f" k={pop(f, purr + 34, 10)} />
				<Grade tint="#ff9f5a" tintA={0.1} />
			</g>
		);
	}
	const g = f - puff;
	return (
		<g>
			<g transform={cam(960, 620, lerp(1.0, 1.15, g / (B.dur - puff)))}>
				<Jungle f={f} tod="dusk" />
				<Tiger x={760} y={940} s={1.15} mode="sit" expr={f > hug ? 'happy' : 'soft'} />
				<Person x={1120} y={945} s={0.62} look={TODDLER} expr="happy" pose={f > hug ? {...STAND, armB: [100, 30], armF: [110, 30], lean: -6} : idle(f, 2)} />
				<Chuff f={f} at={puff + 10} x={860} y={520} s={0.8} />
				<Chuff f={f} at={puff + 40} x={1130} y={760} s={0.6} dir={-1} label={false} />
				<Hearts f={f} at={hug} x={960} y={560} n={9} />
			</g>
			<Card x={960} y={190} w={880} h={200} k={span(f, B.w('hey'), hug - 4)} rot={2}>
				<text x={0} y={20} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={50} fill={INK}>
					"Hey friend, happy to see you!"
				</text>
			</Card>
			<BigText x={960} y={190} text="A TIGER HUG" size={120} color="#ff9fb2" k={pop(f, hug, 10)} />
			<Grade tint="#ff9f5a" tintA={0.12} />
		</g>
	);
};

// ---------------------------------------------------------------- sleep: 18 hours
export const Sleep: ShotFC = ({f}) => {
	const B = beats('sleep');
	const h18 = B.s(1);
	const pie = ramp(f, h18, 50) * 0.75;
	const school = B.s(2);
	const a = pie * Math.PI * 2;
	return (
		<g>
			<g transform={cam(960, 700, lerp(1.0, 1.1, f / B.dur))}>
				<Den f={f} light={0.7} />
				<Tiger x={700} y={930} s={1.05} mode="lie" expr="sleep" />
				<Tiger x={1180} y={940} s={0.62} cub mode="lie" expr="sleep" />
				<Tiger x={1500} y={945} s={0.5} cub mode="lie" expr="sleep" flip />
				<Person x={1330} y={905} s={0.58} look={TODDLER} expr="sleep" rot={-84} pose={{...STAND, armF: [150, 30]}} noShadow />
				<Zzz f={f} x={760} y={600} s={1.2} />
				<Zzz f={f + 20} x={1350} y={760} />
			</g>
			<g transform={`translate(380,300) scale(${pop(f, h18 - 4, 10)})`}>
				<circle r={160} fill={lit('#fffdf6')} stroke={INK} strokeWidth={8} filter="url(#drop)" />
				{pie > 0.01 ? <path d={`M0,0 L0,-150 A150,150 0 ${pie > 0.5 ? 1 : 0} 1 ${Math.sin(a) * 150},${-Math.cos(a) * 150} Z`} fill="#7b5cff" opacity={0.85} /> : null}
				<BigText x={0} y={20} text="18H" size={80} color="#fff" />
				<BigText x={0} y={220} text="ASLEEP" size={56} color="#b9a8ff" />
			</g>
			<Card x={1440} y={250} w={560} h={200} k={pop(f, school, 10)} rot={3}>
				<BigText x={0} y={-20} text="SCHOOL: NONE" size={60} color="#ff8a1f" />
				<BigText x={0} y={60} text="PERFECT." size={60} color="#5fe04a" k={pop(f, B.s(3))} />
			</Card>
			<Grade tint="#7b5cff" tintA={0.08} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- night1: tiger eyes
export const Night1: ShotFC = ({f}) => {
	const B = beats('night1');
	const six = B.s(2);
	const bright = B.s(3);
	const tv = ramp(f, bright, 14);
	return (
		<g>
			<g transform={cam(960, 600, lerp(1.0, 1.1, f / B.dur))}>
				<Jungle f={f} tod="night" scroll={f * 2} />
				<Tiger x={lerp(300, 900, f / B.dur)} y={920} s={1.1} phase={f / 34} walk={1} expr="calm" />
				<Tiger x={lerp(-100, 500, f / B.dur)} y={930} s={0.7} cub phase={f / 24} walk={1} expr="wide" />
				<NightEyes x={1500} y={700} s={0.6} k={ramp(f, 30, 20)} />
			</g>
			{/* tiger-vision overlay */}
			{tv > 0 ? (
				<g opacity={tv}>
					<rect width={1920} height={1080} fill="#b8ffb0" opacity={0.42} style={{mixBlendMode: 'screen'}} />
					<circle cx={960} cy={540} r={760} fill="none" stroke="#000" strokeWidth={360} opacity={0.6} />
					<BigText x={960} y={980} text="TIGER VISION" size={90} color="#c8ff9a" />
				</g>
			) : null}
			<Fact f={f} at={six} out={bright - 4} big="6x BETTER" sub="night vision than yours" x={960} y={190} w={640} color="#c8ff9a" />
			<BigText x={960} y={190} text="NIGHT SHIFT" size={110} color="#9ad0ff" k={span(f, 4, six - 4)} />
			<Grade tint="#3a5aa8" tintA={0.12} vig={0.65} />
		</g>
	);
};

// ---------------------------------------------------------------- night2: bonk
export const Night2: ShotFC = ({f}) => {
	const B = beats('night2');
	const dark = B.s(1);
	const bonks = [B.s(2) - 8, B.s(3) - 8, B.s(4) - 8];
	const [sx, sy] = bonks.reduce((acc, b) => {
		const s = shake(f, b, 18, 10);
		return [acc[0] + s[0], acc[1] + s[1]];
	}, [0, 0]);
	if (f < dark) {
		return (
			<g>
				<g transform={cam(960, 600, 1.0)}>
					<Jungle f={f} tod="night" />
				</g>
				<rect width={1920} height={1080} fill="#000" opacity={ramp(f, 0, dark) * 0.9} />
				<BigText x={960} y={540} text="TO YOU..." size={110} color="#9ad0ff" k={pop(f, 4)} />
			</g>
		);
	}
	return (
		<g transform={`translate(${sx},${sy})`}>
			<rect width={1920} height={1080} fill="#020306" />
			{bonks.map((b, i) => (
				<g key={i}>
					<Flash f={f} at={b} len={4} color="#334" />
					{f > b ? (
						<g opacity={1 - clamp((f - b - 30) / 10)}>
							<BigText x={[560, 1360, 960][i]} y={[420, 520, 640][i]} text={['BONK!', 'BONK!!', 'GRRR?'][i]} size={[110, 130, 120][i]} color={['#ffe08a', '#ffe08a', '#ffb627'][i]} k={pop(f, b, 6)} rot={[-8, 6, 0][i]} />
							{i < 2 ? <Sparkle x={[560, 1360][i] + 140} y={[420, 520][i] - 120} s={1.2} color="#ffe08a" /> : null}
						</g>
					) : null}
				</g>
			))}
			<NightEyes x={960} y={430} s={1.6} k={ramp(f, bonks[2] + 4, 8)} />
			<BigText x={960} y={1000} text={f < bonks[0] ? '(this is the jungle)' : f < bonks[2] ? 'TREE.' : 'THUNDER.'} size={56} color="#556" k={pop(f, dark + 6)} />
		</g>
	);
};

// ---------------------------------------------------------------- swim
export const Swim: ShotFC = ({f}) => {
	const B = beats('swim');
	const love = B.s(2);
	const champ = B.s(5);
	const wl = 700;
	const water = (
		<g>
			<rect x={-800} y={wl} width={3600} height={1200} fill={vert('#3fa0b8', '#1f6a8a')} opacity={0.82} />
			<path d={`M-800,${wl} ${Array.from({length: 40}).map((_, i) => `Q${-760 + i * 100},${wl - 10 + Math.sin(f / 6 + i) * 6} ${-720 + i * 100},${wl}`).join(' ')}`} stroke="#bfeaf2" strokeWidth={6} fill="none" />
		</g>
	);
	return (
		<g>
			<g transform={cam(lerp(900, 1060, f / B.dur), 600, keys(f, [[0, 1.0], [love, 1.05], [champ, 1.25]]))}>
				<Jungle f={f} tod="day" gy={660} />
				<River f={f} y0={wl} />
				<g opacity={f < love - 4 ? 1 : 0}>
					<g transform={`translate(1400,${wl})`}>
						<Cat f={f} s={1} expr="wide" c="#9a9aaa" />
					</g>
					<BigText x={1400} y={400} text="NOPE." size={80} color="#fff" k={pop(f, B.s(1), 10)} />
				</g>
				<Tiger x={lerp(500, 900, f / B.dur)} y={wl + 170} s={1.1} phase={f / 40} walk={0.6} expr="happy" noShadow />
				<Tiger x={lerp(200, 520, f / B.dur)} y={wl + 110} s={0.6} cub phase={f / 30} walk={0.8} expr="wide" noShadow />
				<Person x={lerp(1100, 1350, f / B.dur)} y={wl + 170} s={0.68} look={KID} expr={f > champ ? 'grin' : 'happy'} pose={{...STAND, lean: 20, armF: [100 + Math.sin(f / 4) * 40, 20], armB: [100 - Math.sin(f / 4) * 40, 20]}} noShadow />
				{water}
				{[0, 1, 2].map((i) => (
					<circle key={i} cx={lerp(1100, 1350, f / B.dur) + 60 + i * 30} cy={wl - 10 - ((f * 3 + i * 20) % 60)} r={8} fill="#fff" opacity={0.6} />
				))}
			</g>
			<BigText x={960} y={170} text="TIGERS LOVE WATER" size={96} color="#9ad0ff" k={span(f, love, champ - 4)} />
			{f > champ ? (
				<g transform={`translate(1500,300) scale(${pop(f, champ)}) rotate(${Math.sin(f / 8) * 6})`}>
					<path d="M-30,-120 L0,-40 L30,-120" stroke="#e63946" strokeWidth={22} fill="none" />
					<circle r={70} fill={ball('#ffd23f')} stroke={INK} strokeWidth={6} />
					<BigText x={0} y={20} text="1" size={80} color="#fff" />
				</g>
			) : null}
			<BigText x={900} y={190} text="CHAMPION SWIMMER" size={100} color="#ffd23f" k={pop(f, champ + 6)} />
			<Grade tint="#9ad0ff" tintA={0.06} />
		</g>
	);
};
