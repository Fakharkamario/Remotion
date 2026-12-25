// Shots: Wednesday (10x).
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {BigText, Grade, Sparkle, Sweat, Motes, Bubble, SpeedLines, Note} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, blurId, mix} from '../lang/kit/paint';
import {Classroom} from '../lang/kit/Scenes';
import {Hero, INK, MAYA, LEO, KID_A, KID_B, KID_C, KIDBOY, P_STAND, P_POINT, P_THINK, P_SHRUG, P_EXPLAIN, P_EXPLAIN2, P_CHEER, P_SIT, P_LOOKUP, P_HANDSHIPS, P_REACH, P_FACEPALM, walk, run, breathe, blinkAt} from './kit/Hero';
import {Dial, Bird, Whale, Raindrop, Speedometer, Car, WallClock, Calendar, Bench, Ball, Ghost, SPEED_C, dialAngle} from './kit/Props';
import {Bedroom, Street, Park} from './kit/Sets';
import {Desk} from './shotsB';
import {ShotFC, cam, SpeedGrade, Badge, DayCard, Host, Studio, Caption, Chip, Wind, Wave, SoundText, Panel, Fill, Fact, Frozen} from './shared';

const SP = '10';

// ---------------------------------------------------------------- Wednesday title
export const Wed1: ShotFC = ({f}) => {
	const B = beats('wed1');
	return <DayCard f={f} day="WEDNESDAY" from="0.5" to="10" dur={B.dur} />;
};

// ---------------------------------------------------------------- wed1b: everything sounds deep; the bird is a whale
export const Wed1b: ShotFC = ({f}) => {
	const B = beats('wed1b');
	const whale = ramp(f, B.s(4), 16);
	const sing = f > B.s(3);
	return (
		<g>
			<g transform={cam(lerp(800, 520, ramp(f, B.s(3) - 10, 30)), lerp(620, 420, ramp(f, B.s(3) - 10, 30)), lerp(1.1, 1.7, ramp(f, B.s(3) - 10, 30)))}>
				<Bedroom f={f * 0.1} dialA={dialAngle(4)} dialActive={SP} dialGlow={0.6} clock={[7, 0]} />
				{/* bird on the window ledge */}
				<g transform="translate(560,520)">
					<g opacity={1 - whale}>
						<Bird f={f * 0.1} s={1.3} flap={0.1} sing={sing} />
					</g>
					{whale > 0.01 ? (
						<g transform={`translate(0,-100) scale(${0.6 * whale})`}>
							<Whale f={f} />
						</g>
					) : null}
				</g>
				<Hero x={900} y={985} s={1.42} pose={f > B.s(3) ? P_LOOKUP : P_STAND} expr={whale > 0.5 ? 'shock' : f > B.s(1) ? 'squint' : 'neutral'} lookX={-1} lookY={f > B.s(3) ? -0.6 : 0} turn={-0.4} f={f} blink={blinkAt(f, 3)} />
				{sing
					? [0, 1, 2].map((i) => {
							const d = (f - B.s(3) - i * 30) % 90;
							if (f - B.s(3) - i * 30 < 0) return null;
							return (
								<g key={i} transform={`translate(${620 + d * 1.2},${470 - d * 0.6}) scale(${1.4 + d * 0.01})`} opacity={1 - d / 90}>
									<Note x={0} y={0} s={1.6} color="#7b5cff" />
								</g>
							);
						})
					: null}
			</g>
			{f > B.s(1) - 4 && f < B.s(3) ? (
				<g>
					<Wave x={200} y={300} w={1520} amp={70} cyc={lerp(6, 1.2, ramp(f, B.s(1), 40))} c={SPEED_C[SP]} ph={f / 30} sw={10} />
					<BigText x={960} y={170} text={f > B.s(2) ? 'REALLY DEEP.' : 'DEEP.'} size={110} color={SPEED_C[SP]} k={pop(f, B.s(1), 10)} />
				</g>
			) : null}
			{whale > 0.5 ? <SoundText f={f} at={B.s(4) + 8} x={1300} y={260} text="WHOOOOOM" size={80} c="#5fb4ff" life={120} drift={0.4} /> : null}
			<Badge f={f} day="WEDNESDAY" sp={SP} time="7:00" />
			<SpeedGrade sp={SP} a={0.12} />
		</g>
	);
};

// ---------------------------------------------------------------- wed2: why (host + waves)
export const Wed2: ShotFC = ({f}) => {
	const B = beats('wed2');
	const slow = ramp(f, B.s(1) + 40, 50);
	const low = f > B.s(2);
	return (
		<g>
			<Studio f={f} sp={SP} />
			<Host f={f} id="wed2" x={430} y={1070} s={1.8} pose={f > B.s(1) ? P_EXPLAIN : P_THINK} expr="talk" turn={0.3} />
			<Panel f={f} at={B.s(0) + 20} x={1240} y={480} w={1100} h={640} rot={-1}>
				<text x={-500} y={-240} fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={INK}>
					SOUND = VIBRATIONS IN THE AIR
				</text>
				<g transform="translate(-500,-90)">
					<text x={0} y={-50} fontFamily="Fredoka" fontWeight={700} fontSize={32} fill="#888">
						what you hear
					</text>
					<Wave x={0} y={0} w={1000} amp={50} cyc={12} c="#7bd36a" ph={f / 2} sw={7} />
				</g>
				<g transform="translate(-500,150)" opacity={pop(f, B.s(1), 10)}>
					<text x={0} y={-60} fontFamily="Fredoka" fontWeight={700} fontSize={32} fill="#888">
						what I hear at 10X
					</text>
					<Wave x={0} y={0} w={1000} amp={50} cyc={lerp(12, 1.2, slow)} c={SPEED_C[SP]} ph={f / 20} sw={7} />
				</g>
				{low ? (
					<g transform={`translate(380,250) scale(${pop(f, B.s(2), 10)})`}>
						<rect x={-140} y={-46} width={280} height={92} rx={46} fill={lit(SPEED_C[SP])} stroke={INK} strokeWidth={5} />
						<text y={18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={52} fill="#fff">
							= LOWER
						</text>
					</g>
				) : null}
			</Panel>
			<SpeedGrade sp={SP} a={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- rain field (slow drops)
const Rain: React.FC<{f: number; speed: number; n?: number; seed?: number; x0?: number; x1?: number; y0?: number; y1?: number; stretch?: number; flake?: number}> = ({f, speed, n = 60, seed = 0, x0 = -200, x1 = 2200, y0 = -100, y1 = 1100, stretch = 1, flake = 0}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const h = y1 - y0;
			const y = y0 + (((rnd(i + seed) * h + f * speed * (0.8 + rnd(i + 9) * 0.4)) % h) + h) % h;
			const x = x0 + rnd(i * 3 + seed) * (x1 - x0) + Math.sin(f / 30 + i) * 14 * flake;
			return (
				<g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(f / 20 + i) * 20 * flake})`}>
					<Raindrop r={7 + rnd(i + 4) * 4} stretch={stretch} />
				</g>
			);
		})}
	</g>
);

// ---------------------------------------------------------------- wed3: rain that doesn't fall
export const Wed3: ShotFC = ({f}) => {
	const B = beats('wed3');
	const drift = ramp(f, B.s(3), 20);
	const spd = lerp(f < B.s(1) ? 40 : 4, 1.2, drift);
	return (
		<g>
			<g transform={cam(960, lerp(560, 600, ramp(f, B.s(3), 60)), lerp(1.0, 1.25, ramp(f, B.s(3), 60)))}>
				<Street f={f} rain />
				<Hero x={1000} y={905} s={1.4} pose={f > B.s(3) + 30 ? {...P_REACH, armL: [-10, -6], armR: [150, 30], handR: 'point'} : P_LOOKUP} expr={f > B.s(3) ? 'smile' : 'think'} lookY={-1} turn={0.2} f={f} blink={blinkAt(f, 2)} />
				<Rain f={f} speed={spd} n={70} stretch={f < B.s(1) ? 2.2 : 1} flake={drift} />
				{f > B.s(3) + 30 ? (
					<g transform={`translate(${1000 + 150},${905 - 330 + Math.sin(f / 12) * 4})`}>
						<Raindrop r={16} />
						<Sparkle x={20} y={-30} s={0.5} />
					</g>
				) : null}
			</g>
			<Fact f={f} at={B.s(2)} out={B.s(3) - 2} big="30 KM/H" sub="how fast a raindrop falls" x={960} y={220} w={700} color="#5fb4ff" />
			<BigText x={960} y={190} text="LIKE SNOWFLAKES" size={100} color="#ffffff" k={pop(f, B.w('snowflake'), 10)} />
			<Badge f={f} day="WEDNESDAY" sp={SP} time="7:40" y={980} />
			<SpeedGrade sp={SP} a={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- wed3b: walking between the drops
export const Wed3b: ShotFC = ({f}) => {
	const B = beats('wed3b');
	const t = f / B.dur;
	return (
		<g>
			<g transform={cam(lerp(600, 1300, t), 600, 1.15)}>
				<Street f={f} rain scroll={0} />
				<Hero x={lerp(400, 1500, t)} y={905 + Math.sin(f / 6) * 4} s={1.35} pose={{...walk(f / 18, 0.9), lean: Math.sin(f / 9) * 14}} rot={Math.sin(f / 9) * 6} expr="grin" turn={0.5} f={f} blink={blinkAt(f, 1)} />
				<Rain f={f} speed={1.2} n={90} flake={1} />
				{/* wet frozen pedestrian with umbrella */}
				<g transform="translate(1800,905)">
					<Hero x={0} y={0} s={1.3} look={KID_C} pose={{...P_STAND, armR: [150, 170]}} expr="neutral" flip turn={-0.3} holdR={<path d="M0,-10 L0,-200 M-120,-200 Q0,-320 120,-200Z" stroke={INK} strokeWidth={5} fill={lit('#e63946')} />} />
				</g>
			</g>
			<Chip f={f} at={B.s(1)} x={960} y={190} text="100% DRY" c="#7bd36a" />
			<Badge f={f} day="WEDNESDAY" sp={SP} time="7:41" y={980} />
			<SpeedGrade sp={SP} a={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- wed4: walking = 50 km/h
export const Wed4: ShotFC = ({f}) => {
	const B = beats('wed4');
	const v = lerp(0, 50, ramp(f, B.w('fifty') - 10, 30));
	const car = ramp(f, B.s(1) - 10, 30);
	return (
		<g>
			<g transform={cam(960, 640, 1.08)}>
				<Street f={f} scroll={f * 30} />
				{car > 0 ? (
					<g transform={`translate(${lerp(-600, 600, car)},1010)`}>
						<Car moving f={f} c="#2f6fe0" />
					</g>
				) : null}
				<Hero x={1150} y={905} s={1.4} pose={walk(f / 22, 1)} expr={f > B.s(2) ? 'squint' : 'grin'} turn={0.6} f={f} wind={f > B.s(2) ? 1 : 0.4} blink={blinkAt(f, 2)} />
			</g>
			<Wind f={f} k={f > B.s(2) ? 1 : 0.4} y0={200} y1={900} />
			<g transform={`translate(1600,300) scale(${pop(f, B.s(0) + 30, 10) * 1.2})`}>
				<Speedometer v={v} max={120} />
			</g>
			<Caption f={f} at={B.s(1)} out={B.s(2) - 4} text="AS FAST AS A CAR IN THE CITY" y={170} size={60} />
			<BigText x={700} y={180} text="WIND. ALWAYS." size={90} color="#ffffff" k={pop(f, B.s(2), 10)} />
			<Badge f={f} day="WEDNESDAY" sp={SP} time="7:43" y={980} />
			<SpeedGrade sp={SP} a={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- wed4b: a month of homework
export const Wed4b: ShotFC = ({f}) => {
	const B = beats('wed4b');
	const pages = Math.floor(clamp((f - B.s(1)) / (B.dur - B.s(1))) * 30);
	const month = f > B.s(2);
	return (
		<g>
			<g transform={cam(1000, 620, 1.15)}>
				<Classroom
					f={f * 0.1}
					desks={false}
					board={
						<g>
							<text x={-400} y={-120} fontFamily="Fredoka" fontWeight={500} fontSize={56} fill="#f4f1ea" opacity={0.9}>
								HOMEWORK
							</text>
							<text x={-400} y={-30} fontFamily="Fredoka" fontWeight={500} fontSize={44} fill="#f4f1ea" opacity={0.75}>
								p. 12 - 340, all exercises
							</text>
							<text x={-400} y={50} fontFamily="Fredoka" fontWeight={500} fontSize={44} fill="#ffd9a8" opacity={0.75}>
								due: next month
							</text>
						</g>
					}
				/>
				<g transform="translate(1640,200) scale(0.9)">
					<WallClock hh={10} mm={20 + (f > B.s(1) + 60 ? 1 : 0)} />
				</g>
				<Hero x={520} y={985} s={1.3} look={TEACHER_FROZEN} pose={P_POINT} expr="talk" talk={0.5} turn={0.4} />
				<Ghost n={3} dx={10} o={0.2}>
					<Hero x={1100} y={985} s={1.3} pose={{...P_SIT, armR: [-60 + Math.sin(f * 2) * 18, -90], armL: [40, 70]}} expr="determined" f={f} blink={blinkAt(f, 2)} />
				</Ghost>
				<g transform="translate(1100,790)">
					<Desk w={390} />
					{Array.from({length: pages}).map((_, i) => (
						<path key={i} d="M-60,-4 L60,-8 L64,4 L-56,8Z" fill="#fff" stroke={INK} strokeWidth={2} transform={`translate(${130 + (i % 2) * 4},${-i * 7})`} />
					))}
				</g>
			</g>
			{f > B.s(1) ? (
				<g transform={`translate(1600,860) scale(${pop(f, B.s(1), 8)})`}>
					<circle r={70} fill="#141428" opacity={0.85} />
					<text y={20} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={50} fill="#fff">
						TICK
					</text>
				</g>
			) : null}
			<BigText x={960} y={170} text="PERKS!" size={120} color="#ffd23f" k={span(f, B.s(0), B.s(1) - 4)} />
			{month ? (
				<g transform={`translate(380,340) scale(${pop(f, B.s(2), 10) * 1.2})`}>
					<Calendar label="30" sub="DAYS OF HOMEWORK" c={SPEED_C[SP]} />
				</g>
			) : null}
			<Badge f={f} day="WEDNESDAY" sp={SP} time="10:20" y={980} />
			<SpeedGrade sp={SP} a={0.1} />
		</g>
	);
};
const TEACHER_FROZEN = {skin: '#c98b5e', hair: 'short' as const, hairC: '#2a1b14', top: '#5a6aa8', topStyle: 'shirt' as const, top2: '#e8ecff', pants: '#3a3a44', shoes: '#2a2020', glasses: true, mustache: true};

// ---------------------------------------------------------------- wed5: mosquito with hiccups
export const Wed5: ShotFC = ({f}) => {
	const B = beats('wed5');
	const talk = f > B.s(1) - 2 && f < B.s(2) - 4;
	const mosq = f > B.s(2) - 4;
	return (
		<g>
			<g transform={cam(960, 640, 1.2)}>
				<Park f={f * 0.1} />
				<Hero x={1300} y={985} s={1.42} look={MAYA} pose={P_STAND} expr={mosq ? 'squint' : 'neutral'} turn={-0.4} flip f={f * 0.1} lookX={-1} />
				<Hero x={700} y={985} s={1.42} pose={talk ? {...P_EXPLAIN, armR: [60 + Math.sin(f * 1.5) * 20, 80]} : f > B.s(0) ? P_HANDSHIPS : walk(f / 20)} expr={talk ? 'talk' : 'grin'} talk={talk ? Math.abs(Math.sin(f * 1.3)) : 0} turn={0.5} f={f} blink={blinkAt(f, 2)} />
				{talk ? (
					<Bubble x={760} y={460} w={380} h={80} k={pop(f, B.s(1), 4)} tail={[-40, 90]}>
						<text y={8} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={20} fill={INK}>
							heymayaguesswhatI'mtentimesfaster!
						</text>
					</Bubble>
				) : null}
				{mosq ? (
					<g transform={`translate(${1000 + Math.sin(f / 2) * 50},${560 + Math.sin(f / 1.3) * 30 + kick(f, B.s(2) + 30, 20)})`}>
						<ellipse rx={18} ry={10} fill={INK} />
						<path d="M-10,-6 Q-30,-40 -6,-30 M10,-6 Q30,-40 6,-30" stroke="#bfe6ff" strokeWidth={4} fill="#e8f6ff" opacity={0.8} />
						<path d="M18,0 L44,6" stroke={INK} strokeWidth={3} />
						<SoundText f={f} at={B.s(2) + 30} x={40} y={-60} text="hic!" size={40} life={30} />
						<SoundText f={f} at={B.s(2) + 70} x={-30} y={-60} text="hic!" size={40} life={30} />
						<SoundText f={f} at={B.s(2) + 4} x={60} y={-20} text="bzzzz" size={30} life={50} />
					</g>
				) : null}
			</g>
			<Caption f={f} at={B.s(2)} text="(A MOSQUITO WITH HICCUPS)" y={980} size={56} color="#ffd23f" />
			<Badge f={f} day="WEDNESDAY" sp={SP} time="10:30" />
			<SpeedGrade sp={SP} a={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- wed6: the longest school day / alone at recess
export const Wed6: ShotFC = ({f}) => {
	const B = beats('wed6');
	const recess = f > B.s(3) - 6;
	if (!recess) {
		const len = ramp(f, B.s(1) + 40, 60);
		return (
			<g>
				<Studio f={f} sp={SP} />
				<Host f={f} id="wed6" x={420} y={1070} s={1.8} pose={f > B.s(2) ? P_FACEPALM : P_EXPLAIN} expr={f > B.s(2) ? 'tired' : 'worried'} turn={0.3} />
				<BigText x={1200} y={190} text="THE WORST PART" size={90} color="#ff6b6b" k={span(f, B.s(0), B.s(1) - 4)} />
				{f > B.s(1) - 4 ? (
					<g>
						<g transform="translate(760,420)">
							<text x={0} y={-30} fontFamily="Fredoka" fontWeight={700} fontSize={40} fill="#fff">
								YOUR SCHOOL DAY
							</text>
							<rect x={0} y={0} width={300} height={60} rx={30} fill={lit('#7bd36a')} stroke={INK} strokeWidth={4} />
							<text x={150} y={42} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill="#fff">
								6 HOURS
							</text>
						</g>
						<g transform="translate(760,600)" opacity={pop(f, B.s(1) + 30, 10)}>
							<text x={0} y={-30} fontFamily="Fredoka" fontWeight={700} fontSize={40} fill="#fff">
								MY SCHOOL DAY
							</text>
							<rect x={0} y={0} width={300 + 800 * len} height={60} rx={30} fill={lit(SPEED_C[SP])} stroke={INK} strokeWidth={4} />
							<text x={150 + 400 * len} y={42} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill="#fff">
								2.5 DAYS
							</text>
						</g>
						<Chip f={f} at={B.s(2)} x={1260} y={850} text="EVERY LESSON = A WEEK" c="#ffd23f" />
					</g>
				) : null}
				<SpeedGrade sp={SP} a={0.06} />
			</g>
		);
	}
	const g = f - B.s(3);
	return (
		<g>
			<g transform={cam(lerp(960, 1100, ramp(g, 0, 300)), 640, lerp(1.0, 1.25, ramp(g, 0, 300)))}>
				<Frozen k={0.7}>
					<Park f={0} />
					<Hero x={260} y={980} s={1.25} look={KID_A} pose={{...P_CHEER, legL: [-30, 20], legR: [30, 40]}} expr="laugh" f={0} rot={-4} />
					<g transform="translate(0,-120)">
						<Hero x={520} y={980} s={1.2} look={KIDBOY} pose={{...P_ARMSUP_FREEZE}} expr="grin" f={0} />
					</g>
					<Hero x={1680} y={985} s={1.3} look={LEO} pose={run(0.3)} expr="grin" f={0} turn={0.5} />
					<g transform="translate(1520,780)">
						<Ball r={30} c="#e63946" />
					</g>
					<Hero x={1900} y={985} s={1.3} look={KID_B} pose={{...P_POINT, armR: [110, 70]}} expr="laugh" flip f={0} />
				</Frozen>
				<g transform="translate(1100,985)">
					<Bench s={1.2} />
				</g>
				<Hero x={1100} y={985} s={1.35} pose={{...P_SIT, bob: 58, armL: [10, 40], armR: [-10, -40]}} expr="sad" f={f} blink={blinkAt(f, 2)} />
			</g>
			<BigText x={960} y={190} text="RECESS. ALONE." size={100} color="#ffffff" k={pop(f, B.w('alone'), 10)} />
			<Caption f={f} at={B.w('statue')} text="EVERYONE IS A STATUE" y={330} size={56} color="#c9a0ff" />
			<Badge f={f} day="WEDNESDAY" sp={SP} time="10:45" y={980} />
			<SpeedGrade sp={SP} a={0.12} vig={0.6} />
		</g>
	);
};
const P_ARMSUP_FREEZE = {armL: [-150, -20] as [number, number], armR: [150, 20] as [number, number], legL: [-40, 60] as [number, number], legR: [30, 70] as [number, number]};

// ---------------------------------------------------------------- wed7: a whole week in one day
export const Wed7: ShotFC = ({f}) => {
	const B = beats('wed7');
	const flips = Math.min(7, Math.floor(f / 14));
	const turn = ramp(f, B.s(1), 20);
	return (
		<g>
			<g transform={cam(lerp(960, 1300, ramp(f, B.s(1) - 20, 30)), 620, lerp(1.1, 2.0, ramp(f, B.s(1) - 20, 30)))}>
				<Bedroom f={f} night dialA={lerp(dialAngle(4), dialAngle(0), turn)} dialActive={turn > 0.9 ? '0.01' : SP} dialGlow={0.6 + turn} clock={[11, 55]} />
				<Hero x={1150} y={985} s={1.35} pose={turn > 0 ? {...P_STAND, armR: [66, 30], lean: 6} : {...P_STAND, lean: 8, tilt: 12, armL: [-2, 0], armR: [2, 0]}} expr={turn > 0.5 ? 'determined' : 'tired'} lookX={turn > 0 ? 1 : 0} turn={turn > 0 ? 0.5 : 0} f={f} blink={blinkAt(f, 4)} />
			</g>
			{f < B.s(1) ? (
				<g transform="translate(560,420) scale(1.4)">
					{Array.from({length: 7}).map((_, i) =>
						i < flips ? null : (
							<g key={i} transform={`translate(${(6 - i) * 4},${(6 - i) * 4})`}>
								<Calendar label={['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][6 - i]} sub="WEDNESDAY" c={SPEED_C[SP]} />
							</g>
						),
					)}
				</g>
			) : null}
			<BigText x={600} y={180} text="A WEEK IN ONE DAY" size={90} color="#ffffff" k={span(f, B.s(0) + 10, B.s(1) - 4)} />
			<BigText x={960} y={180} text="REALLY SLOW." size={120} color={SPEED_C['0.01']} k={pop(f, B.s(2), 10)} rot={-2} />
			<SpeedGrade sp={turn > 0.5 ? '0.01' : SP} a={0.12} vig={0.6} />
		</g>
	);
};
