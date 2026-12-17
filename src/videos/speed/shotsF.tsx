// Shots: Saturday party (2x) → Sunday (1x) → ranking → ending.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {BigText, Grade, Sparkle, Sweat, Motes, Bubble, Flash, Impact, Heart, Note, Bokeh} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, blurId, mix} from '../lang/kit/paint';
import {Hero, INK, MOM, DAD, MAYA, LEO, KID_A, KID_B, KID_C, GRANDMA, P_STAND, P_POINT, P_THINK, P_SHRUG, P_EXPLAIN, P_EXPLAIN2, P_CHEER, P_SIT, P_LOOKUP, P_HANDSHIPS, P_REACH, P_FACEPALM, P_ARMSUP, walk, run, breathe, blinkAt, mixP} from './kit/Hero';
import {Dial, Cake, Balloon, Camera, Plate, Calendar, WallClock, Ghost, SPEED_C, SPEEDS, dialAngle, speedIdx} from './kit/Props';
import {Bedroom, Room, Table, Bunting} from './kit/Sets';
import {ShotFC, cam, shake, SpeedGrade, Badge, DayCard, Host, Studio, Caption, Chip, SoundText, Panel, Fill, Fact, Hearts, Bars} from './shared';

const Party: React.FC<{f: number}> = ({f}) => (
	<g>
		<Room f={f} c="#ffd8e8" floor="#c98d5a" />
		<Bunting f={f} y={110} />
		<g transform="translate(960,330)">
			<rect x={-420} y={-50} width={840} height={100} rx={20} fill={lit('#ff6b9a')} stroke={INK} strokeWidth={5} />
			<text y={22} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill="#fff">
				HAPPY BIRTHDAY MAYA!
			</text>
		</g>
		{['#ff6b6b', '#ffd23f', '#5fb4ff', '#7bd36a', '#c08bff'].map((c, i) => (
			<g key={i} transform={`translate(${[120, 300, 1620, 1790, 1460][i]},${[520, 420, 450, 560, 380][i]})`}>
				<Balloon c={c} f={f} seed={i} s={1.2} />
			</g>
		))}
	</g>
);

// ---------------------------------------------------------------- sat1: Maya's party, "smart" plan
export const Sat1: ShotFC = ({f}) => {
	const B = beats('sat1');
	const dialK = pop(f, B.s(2), 10) * (1 - clamp((f - B.s(3) + 6) / 8));
	return (
		<g>
			<g transform={cam(960, 600, 1.05)}>
				<Party f={f} />
				<Hero x={1300} y={990} s={1.35} look={MAYA} pose={P_CHEER} expr="laugh" f={f * 0.5} turn={-0.3} flip />
				<Hero x={1560} y={990} s={1.3} look={LEO} pose={P_STAND} expr="smile" f={f * 0.5} turn={-0.4} flip />
				<Hero x={400} y={990} s={1.3} look={KID_A} pose={P_EXPLAIN} expr="laugh" f={f * 0.5} turn={0.4} />
				<Hero x={760} y={995} s={1.4} pose={f > B.s(1) ? P_THINK : P_HANDSHIPS} expr={f > B.s(1) ? 'squint' : 'grin'} turn={0.3} f={f} blink={blinkAt(f, 2)} />
			</g>
			{dialK > 0.01 ? (
				<g transform={`translate(760,330) scale(${dialK * 0.9})`}>
					<Dial a={lerp(dialAngle(2), dialAngle(3), ramp(f, B.s(2) + 6, 12))} active="2" f={f} glowK={1} />
				</g>
			) : null}
			<BigText x={960} y={170} text="SATURDAY" size={100} color="#ffffff" k={span(f, 4, B.s(1) - 4)} />
			<BigText x={960} y={170} text="I'M BEING SMART." size={90} color="#ffd23f" k={span(f, B.s(1), B.s(2) - 4)} />
			<Chip f={f} at={B.s(3)} x={1260} y={180} text="2X THE CAKE" c="#ff9fb2" />
			<Chip f={f} at={B.s(4)} x={1260} y={280} text="2X THE FUN" c="#ffd23f" />
			<Badge f={f} day="SATURDAY" sp="2" at={B.s(2) + 10} time="15:00" y={980} />
			<SpeedGrade sp="2" a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- sat1b: candles blown out before she breathes
export const Sat1b: ShotFC = ({f}) => {
	const B = beats('sat1b');
	const blow = 30;
	const out = f > blow + 8;
	const dash = ramp(f, blow - 6, 10) * (1 - ramp(f, blow + 10, 10));
	return (
		<g>
			<g transform={cam(960, 700, 1.4)}>
				<Party f={f} />
				<Hero x={1250} y={990} s={1.35} look={MAYA} pose={f > B.s(1) - 4 ? P_HANDSHIPS : {...P_STAND, lean: -8}} expr={f > B.s(1) - 4 ? 'serious' : f > blow + 8 ? 'shock' : 'content'} f={f * 0.5} flip turn={-0.4} />
				<g transform="translate(960,820)">
					<Table w={700} cloth="#ff9fb2" />
					<g transform="translate(0,-10)">
						<Cake lit={out ? 0 : 1} smoke={out ? clamp((f - blow - 8) / 40) : 0} f={f} s={1.2} />
					</g>
				</g>
				<Ghost n={dash > 0.05 ? 4 : 0} dx={40} o={0.2}>
					<Hero x={lerp(640, 880, dash)} y={995} s={1.38} pose={dash > 0.2 ? {...P_STAND, lean: 12} : P_HANDSHIPS} expr={dash > 0.2 ? 'determined' : out ? 'grin' : 'smile'} turn={0.4} f={f} talk={dash > 0.2 ? 0.8 : 0} />
				</Ghost>
				{f > blow && f < blow + 14 ? <SoundText f={f} at={blow} x={880} y={600} text="FFF!" size={50} life={14} /> : null}
			</g>
			<BigText x={960} y={180} text="NOT THRILLED." size={110} color="#ff6b6b" k={pop(f, B.s(1), 10)} rot={-3} />
			<Badge f={f} day="SATURDAY" sp="2" time="15:20" y={980} />
			<SpeedGrade sp="2" a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- sat2: the song
export const Sat2: ShotFC = ({f}) => {
	const B = beats('sat2');
	const done = f > B.s(1) + 30;
	return (
		<g>
			<g transform={cam(960, 640, 1.15)}>
				<Party f={f} />
				{[
					{x: 320, look: KID_A},
					{x: 560, look: LEO},
					{x: 1360, look: MOM},
					{x: 1600, look: KID_B},
				].map((p, i) => (
					<Hero key={i} x={p.x} y={990} s={1.25} look={p.look} pose={P_STAND} expr="talk" talk={0.5 + 0.3 * Math.sin(f / 12 + i)} f={f * 0.5} turn={i < 2 ? 0.4 : -0.4} flip={i >= 2} />
				))}
				<Hero x={960} y={995} s={1.4} pose={done ? {...P_STAND, armL: [-20, -30], armR: [20, 30]} : P_CHEER} expr={done ? 'nervous' : 'laugh'} talk={done ? 0 : Math.abs(Math.sin(f * 1.4))} f={f} blink={blinkAt(f, 2)} />
				{!done
					? [0, 1, 2, 3, 4].map((i) => {
							const d = (f * 3 + i * 25) % 120;
							return (
								<g key={i} transform={`translate(${980 + d * 2},${600 - d * 1.5})`} opacity={1 - d / 120}>
									<Note x={0} y={0} s={1.2} color="#7b5cff" />
								</g>
							);
						})
					: null}
			</g>
			<Bubble x={760} y={300} w={460} h={100} k={pop(f, B.s(0) + 20, 8)} tail={[0, 120]}>
				<text y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={INK}>
					{'H' + 'a'.repeat(Math.min(14, 1 + Math.floor(f / 8))) + '...'}
				</text>
			</Bubble>
			<BigText x={1300} y={500} text="DONE!" size={110} color="#ffd23f" k={pop(f, B.s(1) + 30, 8)} rot={6} />
			<Caption f={f} at={B.s(2)} text={'THEY\'RE STILL ON "HAPPY"'} y={980} size={56} />
			<Badge f={f} day="SATURDAY" sp="2" time="15:22" />
			<SpeedGrade sp="2" a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- sat3: the joke + the blurry photo
export const Sat3: ShotFC = ({f}) => {
	const B = beats('sat3');
	const photo = f > B.s(1) - 6;
	if (!photo) {
		const wait = clamp(f / B.s(1));
		return (
			<g>
				<g transform={cam(960, 640, 1.2)}>
					<Party f={f} />
					<Hero x={700} y={990} s={1.35} look={LEO} pose={P_EXPLAIN} expr="laugh" talk={0.4 + 0.4 * Math.sin(f / 10)} f={f * 0.5} turn={0.4} />
					<Hero x={1200} y={995} s={1.4} pose={{...P_HANDSHIPS, tilt: 10 * wait}} expr={wait > 0.5 ? 'tired' : 'neutral'} f={f} flip turn={-0.3} blink={blinkAt(f, 2)} />
					{/* cobweb grows while waiting */}
					<g transform="translate(1250,560)" opacity={wait} stroke="#ffffff" strokeWidth={2} fill="none">
						{[0, 1, 2, 3, 4].map((i) => (
							<path key={i} d={`M0,0 L${Math.cos(i * 0.6) * 100},${-Math.sin(i * 0.6) * 100}`} />
						))}
						{[30, 60, 90].map((r) => (
							<path key={r} d={`M${r},0 Q${r * 0.7},${-r * 0.4} ${r * 0.8},${-r * 0.6} Q${r * 0.3},${-r * 0.8} ${Math.cos(2.4) * r},${-Math.sin(2.4) * r}`} />
						))}
					</g>
				</g>
				<Bubble x={700} y={330} w={560} h={110} k={pop(f, 10, 10)} tail={[-20, 120]}>
					<text y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK}>
						{'So a penguin walks into a...'.slice(0, Math.min(29, Math.floor(f / 6)))}
					</text>
				</Bubble>
				<Chip f={f} at={B.w('forgot') - 6} x={1300} y={240} text="...HOW DID IT START?" c="#ffd23f" />
				<Badge f={f} day="SATURDAY" sp="2" time="15:40" y={980} />
				<SpeedGrade sp="2" a={0.08} />
			</g>
		);
	}
	const g = f - B.s(1);
	const snap = B.s(2) - B.s(1) - 6;
	return (
		<g>
			<Fill c="#1a1a28" />
			<g transform={`translate(960,520) rotate(${g > snap ? -3 : 0}) scale(${g > snap ? 0.85 : 1})`}>
				<rect x={-760} y={-420} width={1520} height={860} rx={10} fill="#ffffff" stroke={INK} strokeWidth={6} />
				<svg x={-730} y={-390} width={1460} height={700} viewBox="0 0 1920 920" overflow="hidden">
					<g transform={cam(960, 560, 1.2)}>
						<Party f={0} />
						{[
							{x: 420, look: KID_A},
							{x: 640, look: LEO},
							{x: 1120, look: MAYA},
							{x: 1340, look: MOM},
							{x: 1560, look: KID_B},
						].map((p, i) => (
							<Hero key={i} x={p.x} y={990} s={1.25} look={p.look} pose={i === 2 ? P_CHEER : P_STAND} expr="laugh" turn={0} />
						))}
						<Ghost n={6} dx={30} o={0.2}>
							<g opacity={0.6}>
								<Hero x={880} y={990} s={1.3} pose={walk(0.3)} expr="grin" />
							</g>
						</Ghost>
					</g>
				</svg>
				<text y={380} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill={INK}>
					Maya's party
				</text>
			</g>
			<Flash f={f} at={B.s(1) + snap} len={10} />
			<g transform={`translate(1640,860) scale(${pop(f, B.s(1), 8)})`}>
				<Camera flash={g > snap && g < snap + 8 ? 1 : 0} s={1.4} />
			</g>
			<BigText x={960} y={110} text="I'M JUST A BLUR." size={90} color="#ffd23f" k={pop(f, B.s(2), 10)} />
			<SpeedGrade sp="2" a={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- sat4: either way, alone (host)
export const Sat4: ShotFC = ({f}) => {
	const B = beats('sat4');
	const alone = f > B.s(3) - 6;
	return (
		<g>
			{alone ? <Fill c="#07071a" /> : <Studio f={f} sp="2" />}
			{alone ? (
				<g>
					<path d="M760,-100 L1160,-100 L1360,1100 L560,1100Z" fill="#fff6d0" opacity={0.12} />
					<ellipse cx={960} cy={1060} rx={300} ry={40} fill="#fff6d0" opacity={0.18} />
				</g>
			) : null}
			<Host f={f} id="sat4" x={960} y={1070} s={alone ? 1.9 : 1.7} pose={alone ? {...P_STAND, armL: [-4, 0], armR: [4, 0]} : f > B.s(2) ? P_EXPLAIN2 : f > B.s(1) ? P_EXPLAIN : P_THINK} expr={alone ? 'sad' : 'talk'} />
			{!alone && f > B.s(1) - 4 ? (
				<g>
					<Panel f={f} at={B.s(1)} x={420} y={430} w={560} h={480} rot={-3}>
						<BigText x={0} y={-170} text="FASTER" size={60} color={SPEED_C['10']} />
						<Hero x={-120} y={170} s={0.75} pose={{...P_HANDSHIPS}} expr="tired" />
						<g transform="translate(110,40) scale(0.8)">
							<WallClock hh={3} mm={(f * 6) % 60} />
						</g>
						<text y={210} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={INK}>
							always waiting for them
						</text>
					</Panel>
					<Panel f={f} at={B.s(2)} x={1500} y={430} w={560} h={480} rot={3}>
						<BigText x={0} y={-170} text="SLOWER" size={60} color={SPEED_C['0.5']} />
						{[-170, -60, 50].map((x, i) => (
							<Hero key={i} x={x} y={150} s={0.6} look={[MAYA, LEO, KID_A][i]} pose={P_HANDSHIPS} expr="tired" />
						))}
						<Hero x={170} y={150} s={0.65} pose={walk(f / 80)} expr="dazed" />
						<text y={210} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={INK}>
							everyone waits for you
						</text>
					</Panel>
				</g>
			) : null}
			<BigText x={960} y={170} text="IT CLICKS." size={100} color="#ffffff" k={span(f, B.s(0), B.s(1) - 4)} />
			<BigText x={960} y={200} text="EITHER WAY..." size={90} color="#dfe3ff" k={span(f, B.s(3), B.s(4) - 4)} />
			<BigText x={960} y={200} text="YOU'RE ALONE." size={120} color="#ffffff" k={pop(f, B.s(4), 12)} />
			<Grade tint="#5a8cff" tintA={alone ? 0.08 : 0.04} vig={alone ? 0.75 : 0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- sun1: setting the dial to one
export const Sun1: ShotFC = ({f}) => {
	const B = beats('sun1');
	const t = ramp(f, B.s(2) - 4, 16);
	return (
		<g>
			<g transform={cam(lerp(1000, 1300, ramp(f, B.s(1) - 20, 30)), 640, lerp(1.1, 2.2, ramp(f, B.s(1) - 20, 30)))}>
				<Bedroom f={f} dawn dialA={lerp(dialAngle(3), dialAngle(2), t)} dialActive={t > 0.9 ? '1' : undefined} dialGlow={0.4 + t} clock={[8, 0]} />
				<Hero x={1150} y={985} s={1.35} pose={f > B.s(1) - 10 ? {...P_STAND, armR: [66, 30]} : P_THINK} expr={t > 0.9 ? 'content' : 'think'} lookX={1} lookY={0.5} turn={0.5} f={f} blink={blinkAt(f, 3)} />
				{t > 0.9 ? <Sparkle x={1350} y={600} s={0.6} /> : null}
			</g>
			<BigText x={960} y={170} text="SUNDAY" size={100} color="#ffffff" k={span(f, 4, B.s(1) - 4)} />
			<BigText x={960} y={170} text="1X." size={150} color={SPEED_C['1']} k={pop(f, B.s(2), 10)} rot={-3} />
			<Grade tint="#ffd08a" tintA={0.1} vig={0.45} />
		</g>
	);
};

// ---------------------------------------------------------------- sun2: lunch with Grandma and Maya
export const Sun2: ShotFC = ({f}) => {
	const B = beats('sun2');
	const all = f > B.s(4) - 4;
	const mayaLaugh = f > B.s(3);
	return (
		<g>
			<g transform={cam(lerp(960, 1000, ramp(f, 0, B.dur)), 640, lerp(1.08, 1.2, ramp(f, 0, B.dur)))}>
				<Room f={f} c="#ffe8c8" floor="#b0784a" />
				<Hero x={480} y={990} s={1.35} look={GRANDMA} pose={f > B.s(2) && !all ? P_EXPLAIN : {...P_SIT, bob: 30, armL: [40, 70], armR: [-40, -70]}} expr={all ? 'laugh' : 'talk'} talk={f > B.s(2) && f < B.s(3) ? 0.3 + 0.4 * Math.abs(Math.sin(f / 7)) : 0} f={f} turn={0.4} blink={blinkAt(f, 1)} />
				<Hero x={960} y={995} s={1.4} pose={all ? P_CHEER : {...P_SIT, bob: 30, armL: [40, 70], armR: [-40, -70]}} expr={all ? 'laugh' : mayaLaugh ? 'grin' : 'smile'} talk={mayaLaugh && !all ? 0.4 * Math.abs(Math.sin(f / 6)) : 0} f={f} blink={blinkAt(f, 2)} />
				<Hero x={1440} y={990} s={1.35} look={MAYA} pose={mayaLaugh ? {...P_SIT, bob: 30, armL: [-60, -100], armR: [60, 100]} : {...P_SIT, bob: 30, armL: [40, 70], armR: [-40, -70]}} expr={mayaLaugh ? 'laugh' : 'smile'} f={f} flip turn={-0.4} blink={blinkAt(f, 3)} />
				<g transform="translate(960,800)">
					<Table w={1300} cloth="#fff3e0" />
					{[-420, 0, 420].map((x) => (
						<g key={x} transform={`translate(${x},-12)`}>
							<Plate food="pancake" />
						</g>
					))}
				</g>
				{all ? <Hearts f={f} at={B.s(4) + 10} x={960} y={560} n={8} /> : null}
			</g>
			<BigText x={960} y={170} text="NORMAL SPEED." size={100} color={SPEED_C['1']} k={span(f, B.s(0), B.s(2) - 4)} />
			<Caption f={f} at={B.s(2)} out={B.s(3) - 4} text="(THE SAME STORY AS ALWAYS)" y={180} size={56} />
			<Caption f={f} at={B.s(3)} out={B.s(4) - 4} text="(MY TERRIBLE JOKES)" y={180} size={56} />
			<BigText x={960} y={180} text="SAME TIME." size={110} color="#ffd23f" k={pop(f, B.w('exact'), 10)} />
			<Badge f={f} day="SUNDAY" sp="1" time="12:30" y={980} />
			<Grade tint="#ffb36b" tintA={0.12} vig={0.45} />
		</g>
	);
};

// ---------------------------------------------------------------- sun3: in it together
export const Sun3: ShotFC = ({f}) => {
	const B = beats('sun3');
	return (
		<g>
			<Studio f={f} sp="1" c1="#3a2a1a" />
			<Bokeh f={f} n={22} y0={0} y1={1080} colors={['#ffd08a', '#ff9fb2', '#fff3c0']} />
			<Hero x={520} y={1060} s={1.4} look={GRANDMA} pose={P_STAND} expr="content" f={f} turn={0.4} blink={blinkAt(f, 1)} />
			<Host f={f} id="sun3" x={960} y={1070} s={1.8} pose={f > B.s(1) ? {...P_ARMSUP, armL: [-80, -40], armR: [80, 40]} : P_EXPLAIN} expr={f > B.s(1) ? 'content' : 'talk'} />
			<Hero x={1400} y={1060} s={1.4} look={MAYA} pose={P_STAND} expr="smile" f={f} flip turn={-0.4} blink={blinkAt(f, 2)} />
			<BigText x={960} y={190} text="IN IT TOGETHER." size={120} color="#ffd23f" k={pop(f, B.w('together') - 4, 12)} />
			<Grade tint="#ffb36b" tintA={0.12} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- rank: the official ranking
const RANK: {sp: string; good: string; bad: string}[] = [
	{sp: '0.5', good: 'THE DENTIST', bad: ''},
	{sp: '2', good: 'TESTS', bad: 'YOUR STOMACH'},
	{sp: '10', good: 'RAIN', bad: 'FRIENDSHIPS'},
	{sp: '0.01', good: 'SUNSETS', bad: 'LOSING A DAY'},
	{sp: '100', good: 'BE A HERO', bad: 'LONELY + HUNGRY'},
];
export const Rank: ShotFC = ({f}) => {
	const B = beats('rank');
	const cur = [1, 2, 3, 4, 5].filter((i) => f >= B.s(i) - 4).length - 1;
	const hero = f > B.s(6) - 4;
	return (
		<g>
			<Studio f={f} sp={cur >= 0 ? RANK[cur].sp : '1'} />
			<Host f={f} id="rank" x={hero ? 1440 : 1560} y={1070} s={1.7} pose={hero ? P_CHEER : cur >= 0 ? {...P_POINT, armR: [-110, -30]} : P_EXPLAIN} flip={!hero && cur >= 0} expr={hero ? 'tired' : 'talk'} />
			{hero ? (
				<g>
					{/* cape */}
					<path d={`M1400,${760} Q${1300 + Math.sin(f / 6) * 20},900 ${1260 + Math.sin(f / 5) * 30},1010 L1500,1010 Q1480,880 1480,760Z`} fill={lit('#e63946')} stroke={INK} strokeWidth={5} opacity={0.95} />
					<SoundText f={f} at={B.s(6) + 30} x={1560} y={560} text="grrowl" size={44} c="#ff8a1f" life={60} />
				</g>
			) : null}
			<BigText x={700} y={140} text="OFFICIAL RANKING" size={86} color="#ffd23f" k={pop(f, B.s(0), 10)} />
			{RANK.map((r, i) => {
				const at = B.s(i + 1);
				const k = pop(f, at, 10);
				if (k <= 0.01) return null;
				const y = 260 + i * 150;
				const active = cur === i;
				return (
					<g key={i} transform={`translate(160,${y}) scale(${k})`} opacity={active || hero ? 1 : 0.6}>
						<rect x={0} y={-58} width={1060} height={120} rx={26} fill="#fffdf6" stroke={active ? SPEED_C[r.sp] : INK} strokeWidth={active ? 8 : 5} filter="url(#drop)" />
						<rect x={0} y={-58} width={190} height={120} rx={26} fill={lit(SPEED_C[r.sp])} stroke={INK} strokeWidth={5} />
						<text x={95} y={18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={r.sp.length > 3 ? 44 : 56} fill="#fff">
							{r.sp}X
						</text>
						<text x={220} y={14} fontFamily="Fredoka" fontWeight={700} fontSize={38} fill="#2f8f3a">
							+ {r.good}
						</text>
						{r.bad ? (
							<text x={640} y={14} fontFamily="Fredoka" fontWeight={700} fontSize={38} fill="#c0392b">
								− {r.bad}
							</text>
						) : null}
					</g>
				);
			})}
			<SpeedGrade sp={cur >= 0 ? RANK[cur].sp : '1'} a={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- end1: next Monday, still tempting
export const End1: ShotFC = ({f}) => {
	const B = beats('end1');
	const reach = ramp(f, B.s(3), 40);
	return (
		<g>
			<g transform={cam(lerp(1000, 1300, ramp(f, B.s(1), 40)), 640, lerp(1.1, 2.1, ramp(f, B.s(1), 40)))}>
				<Bedroom f={f} dawn dialA={dialAngle(2)} dialGlow={0.6 + 0.3 * Math.sin(f / 8)} clock={[7, 0]} ring={span(f, 10, 50) * 0.8} />
				<Hero x={1150} y={985} s={1.35} pose={{...P_STAND, armR: [lerp(10, 62, reach), lerp(6, 30, reach)], armL: [-10, -6]}} expr={f > B.s(4) ? 'wink' : f > B.s(2) ? 'grin' : 'squint'} lookX={1} lookY={0.5} turn={0.5} f={f} blink={blinkAt(f, 3)} />
			</g>
			<g transform={`translate(1700,700) scale(${span(f, B.s(1), B.s(3)) * 0.9})`}>
				<Calendar label="MON" sub="AGAIN" />
			</g>
			<BigText x={760} y={180} text="2X MONDAYS?" size={100} color={SPEED_C['2']} k={pop(f, B.s(3), 10)} rot={-2} />
			<BigText x={760} y={310} text="STILL VERY TEMPTING." size={70} color="#ffffff" k={pop(f, B.s(4), 10)} />
			<Grade tint="#ffb36b" tintA={0.1} vig={0.45} />
		</g>
	);
};

// ---------------------------------------------------------------- outro
export const Outro: ShotFC = ({f}) => {
	const B = beats('outro');
	const snacks = f > B.s(3) - 4;
	return (
		<g>
			<Studio f={f} sp={f > B.s(2) ? '100' : '1'} c1="#1b1d4e" />
			<g transform={`translate(1360,520) scale(${1.5 + 0.03 * Math.sin(f / 10)})`}>
				<Dial a={Math.sin(f / 18) * 130} glowK={1} f={f} />
			</g>
			<Host f={f} id="outro" x={520} y={1070} s={1.8} pose={snacks ? P_CHEER : f > B.s(1) ? P_POINT : P_EXPLAIN} expr={snacks ? 'wink' : 'talk'} />
			<BigText x={960} y={160} text="WHAT SPEED WOULD YOU CHOOSE?" size={76} color="#ffffff" k={pop(f, B.s(0), 10)} />
			{f > B.s(1) - 4 ? (
				<g transform={`translate(1360,900) scale(${pop(f, B.s(1), 10)})`}>
					<rect x={-280} y={-56} width={560} height={112} rx={56} fill={lit('#ffffff')} stroke={INK} strokeWidth={5} />
					<path d="M-220,-20 h60 a14,14 0 0 1 14,14 v30 a14,14 0 0 1 -14,14 h-30 l-20,18 v-18 h-10 a14,14 0 0 1 -14,-14 v-30 a14,14 0 0 1 14,-14z" fill={SPEED_C['2']} stroke={INK} strokeWidth={3} />
					<text x={40} y={16} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill={INK}>
						TELL ME BELOW!
					</text>
				</g>
			) : null}
			{snacks
				? Array.from({length: 18}).map((_, i) => {
						const d = f - B.s(3) - i * 3;
						if (d < 0) return null;
						const x = 100 + rnd(i) * 1720;
						const y = -80 + d * (8 + rnd(i + 1) * 6);
						return (
							<g key={i} transform={`translate(${x},${y}) rotate(${d * (rnd(i + 2) * 10 - 5)})`}>
								{i % 3 === 0 ? <Plate food="burger" s={0.7} /> : i % 3 === 1 ? <path d="M-24,-30 L24,-30 L20,30 L-20,30Z" fill={lit('#ffd23f')} stroke={INK} strokeWidth={3} /> : <circle r={22} fill={ball('#ff6b6b')} stroke={INK} strokeWidth={3} />}
							</g>
						);
					})
				: null}
			<BigText x={1360} y={360} text="PACK SNACKS." size={120} color={SPEED_C['100']} k={pop(f, B.s(3), 10)} rot={-4} />
			<SpeedGrade sp={f > B.s(2) ? '100' : '1'} a={0.05} />
		</g>
	);
};
