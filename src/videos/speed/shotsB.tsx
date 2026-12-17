// Shots: Monday at school (2x) → Tuesday (0.5x).
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {BigText, Grade, FocusLines, Flash, Sparkle, Sweat, Motes, Bubble, Impact, SpeedLines, Card} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, blurId, mix, shade} from '../lang/kit/paint';
import {Classroom, Cafeteria} from '../lang/kit/Scenes';
import {Hero, HLook, INK, NARRATOR, MOM, MAYA, LEO, TEACHER, KID_A, KID_B, KID_C, KIDBOY, DAD, P_STAND, P_POINT, P_THINK, P_SHRUG, P_EXPLAIN, P_EXPLAIN2, P_CHEER, P_ARMSUP, P_SIT, P_LOOKUP, P_HANDSHIPS, P_REACH, P_FACEPALM, walk, run, breathe, blinkAt, mixP} from './kit/Hero';
import {Dial, AlarmClock, Plate, Ball, JuiceBox, Bus, WallClock, Calendar, Ghost, SPEED_C, dialAngle} from './kit/Props';
import {Bedroom, Kitchen, Gym, Street, Park, Table, Room, SkyCycle} from './kit/Sets';
import {ShotFC, cam, shake, SpeedGrade, Badge, DayCard, Host, Studio, Caption, Chip, Wind, SoundText, Panel, Fill, Fact} from './shared';

/** Simple school desk (top surface at y=0). */
export const Desk: React.FC<{w?: number; paper?: boolean; c?: string}> = ({w = 300, paper, c = '#d9a066'}) => (
	<g>
		<ellipse cy={190} rx={w * 0.6} ry={18} fill="#000" opacity={0.12} />
		<rect x={-w / 2 + 16} y={20} width={16} height={170} fill={lit('#6a6e78')} stroke={INK} strokeWidth={3} />
		<rect x={w / 2 - 32} y={20} width={16} height={170} fill={lit('#6a6e78')} stroke={INK} strokeWidth={3} />
		<rect x={-w / 2} y={0} width={w} height={26} rx={6} fill={lit(c)} stroke={INK} strokeWidth={4} />
		<rect x={-w / 2 + 10} y={26} width={w - 20} height={60} fill={lit(shade(c, 0.25))} stroke={INK} strokeWidth={3} />
		{paper ? <path d="M-60,2 L50,-6 L60,4 L-50,10Z" fill="#fff" stroke={INK} strokeWidth={2} /> : null}
	</g>
);
const Seated: React.FC<{x: number; look?: HLook; f: number; expr?: Parameters<typeof Hero>[0]['expr']; s?: number; pose?: Parameters<typeof Hero>[0]['pose']; seed?: number; flip?: boolean; talk?: number; lookX?: number; turn?: number; paper?: boolean; y?: number}> = ({x, look, f, expr = 'neutral', s = 1.25, pose, seed = 0, flip, talk, lookX, turn, paper, y = 985}) => (
	<g>
		<Hero x={x} y={y} s={s} look={look} pose={pose ?? breathe(f, {...P_SIT, armL: [40, 70], armR: [-40, -70]}, seed)} expr={expr} f={f} blink={blinkAt(f, seed)} flip={flip} talk={talk} lookX={lookX} turn={turn} />
		<g transform={`translate(${x},${y - 150 * s})`}>
			<Desk w={300 * s} paper={paper} />
		</g>
	</g>
);

// ---------------------------------------------------------------- mon5: test
export const Mon5: ShotFC = ({f}) => {
	const B = beats('mon5');
	const prog = clamp(f / (B.dur - 20));
	return (
		<g>
			<g transform={cam(900, 640, 1.12)}>
				<Classroom
					f={f * 0.5}
					desks={false}
					board={
						<g>
							<text x={0} y={-60} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={110} fill="#f4f1ea">
								TEST
							</text>
							<text x={0} y={60} textAnchor="middle" fontFamily="Fredoka" fontWeight={500} fontSize={56} fill="#ffd9a8" opacity={0.8}>
								12 × 7 = ?
							</text>
						</g>
					}
				/>
				<g transform="translate(1640,200) scale(0.9)">
					<WallClock hh={9} mm={10 + f * 0.01} />
				</g>
				<Seated x={420} look={KID_A} f={f * 0.5} expr="worried" seed={1} paper />
				<Seated x={1380} look={KID_B} f={f * 0.5} expr="nervous" seed={2} paper />
				<Ghost n={3} dx={10} o={0.2}>
					<Seated x={900} f={f} expr="grin" seed={3} paper pose={{...P_SIT, armR: [-60 + Math.sin(f * 2.5) * 16, -90], armL: [40, 70]}} />
				</Ghost>
				<Sweat x={470} y={560} s={1.2} />
				<Sweat x={1430} y={560} s={1.2} />
				{/* finished papers flying up */}
				{[0, 1, 2].map((i) => {
					const d = f - B.s(1) - i * 14;
					if (d < 0) return null;
					return <path key={i} d="M-40,-30 L40,-34 L44,30 L-36,34Z" fill="#fff" stroke={INK} strokeWidth={3} transform={`translate(${900 + d * 6},${700 - d * 5}) rotate(${d * 4})`} />;
				})}
			</g>
			<Chip f={f} at={B.s(1)} x={960} y={180} text="2X TIME TO THINK" c={SPEED_C['2']} />
			<g transform={`translate(1680,860) scale(${pop(f, B.s(1) + 40, 10)}) rotate(-10)`}>
				<circle r={90} fill={ball('#e63946')} stroke={INK} strokeWidth={6} />
				<text y={30} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={90} fill="#fff">
					A+
				</text>
			</g>
			<Badge f={f} day="MONDAY" sp="2" time="9:10" />
			<SpeedGrade sp="2" a={0.08} />
			<rect width={1920} height={8} y={1072} fill={SPEED_C['2']} transform={`scale(${prog},1)`} opacity={0} />
		</g>
	);
};

// ---------------------------------------------------------------- mon6: dodgeball
export const Mon6: ShotFC = ({f}) => {
	const B = beats('mon6');
	const balloon = ramp(f, B.s(2), 16);
	const balls = [
		{x0: 300, y0: 560, x1: 1500, y1: 520, d: 0, c: '#e63946'},
		{x0: 1700, y0: 640, x1: 400, y1: 700, d: 30, c: '#ff8a1f'},
		{x0: 200, y0: 820, x1: 1600, y1: 760, d: 60, c: '#5a8cff'},
	];
	const lean = Math.sin(f / 12) * 14;
	return (
		<g>
			<g transform={cam(960, 620, 1.05)}>
				<Gym f={f} />
				<Hero x={180} y={980} s={1.3} look={LEO} pose={{...P_POINT, armR: [100, 60]}} expr="determined" f={f * 0.5} turn={0.5} />
				<Hero x={1760} y={980} s={1.3} look={KID_B} pose={{...P_POINT, armR: [100, 60]}} flip expr="squint" f={f * 0.5} turn={-0.5} />
				<Hero x={960} y={985} s={1.45} pose={{...P_HANDSHIPS, lean: lean}} rot={lean * 0.4} expr={f > B.s(1) ? 'grin' : 'content'} f={f} blink={blinkAt(f, 2)} />
				{balls.map((b, i) => {
					const t = clamp((f - b.d) / 260);
					const x = lerp(b.x0, b.x1, t);
					const y = lerp(b.y0, b.y1, t) + Math.sin(t * Math.PI) * -40;
					return (
						<g key={i} transform={`translate(${x},${y})`}>
							{balloon > 0.01 ? (
								<g opacity={balloon}>
									<path d={`M0,40 q${Math.sin(f / 9 + i) * 12},50 0,100`} stroke={INK} strokeWidth={2.5} fill="none" />
									<ellipse rx={48} ry={58} fill={ball(b.c)} stroke={INK} strokeWidth={4} />
									<ellipse cx={-14} cy={-22} rx={10} ry={16} fill="#fff" opacity={0.5} />
								</g>
							) : null}
							<g opacity={1 - balloon}>
								<Ball r={44} c={b.c} rot={f} />
							</g>
						</g>
					);
				})}
			</g>
			<BigText x={960} y={180} text="UNTOUCHABLE." size={110} color={SPEED_C['2']} k={pop(f, B.s(1), 10)} rot={-2} />
			<Badge f={f} day="MONDAY" sp="2" time="11:00" />
			<SpeedGrade sp="2" a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- mon6b: Leo's juice
export const Mon6b: ShotFC = ({f}) => {
	const B = beats('mon6b');
	const knock = B.s(1) + 70;
	const catchAt = B.s(1) + 150;
	const fallT = clamp((f - knock) / 220);
	const caught = f > catchAt;
	const jx = caught ? 1080 : lerp(1180, 1260, fallT);
	const jy = caught ? 690 : lerp(770, 960, fallT * fallT);
	const dash = ramp(f, catchAt - 24, 24);
	const ninja = f > B.s(2) - 10;
	return (
		<g>
			<g transform={cam(1000, 640, lerp(1.1, 1.3, ramp(f, knock, 80)))}>
				<Cafeteria f={f} />
				<Hero x={1260} y={985} s={1.35} look={LEO} pose={f > knock ? {...P_STAND, armL: [-40, -60], armR: [70, 20]} : {...P_EXPLAIN, armR: [50, 80]}} expr={ninja ? 'shock' : f > knock ? 'worried' : 'laugh'} f={f * 0.5} flip turn={-0.3} />
				<Hero x={600} y={985} s={1.35} look={MAYA} pose={ninja ? P_ARMSUP : P_STAND} expr={ninja ? 'shock' : 'smile'} f={f * 0.5} turn={0.4} />
				<g transform="translate(1000,800)">
					<Table w={700} c="#d9a066" />
					<g transform="translate(-200,-14)">
						<Plate food="sandwich" />
					</g>
				</g>
				<g transform={`translate(${jx},${jy}) rotate(${caught ? 0 : fallT * 200})`}>
					<JuiceBox s={1.5} />
				</g>
				{/* the hero dashes from the left */}
				<Ghost n={dash > 0 && dash < 1 ? 5 : 0} dx={60} o={0.25}>
					<Hero x={lerp(850, 1000, dash)} y={985} s={1.35} pose={caught ? (ninja ? {...P_STAND, armR: [100, 20], armL: [-40, -100], legL: [-20, 0], legR: [20, 0]} : P_REACH) : f > knock ? {...P_THINK} : P_HANDSHIPS} expr={ninja ? 'grin' : f > knock ? 'determined' : 'content'} f={f} turn={0.5} holdR={caught ? <JuiceBox s={1.5} /> : undefined} blink={blinkAt(f, 3)} />
				</Ghost>
				{f > knock && !caught ? <SoundText f={f} at={knock} x={1240} y={700} text="oooops..." size={40} life={90} drift={0.5} /> : null}
			</g>
			{f > catchAt ? <Flash f={f} at={catchAt} len={6} /> : null}
			<BigText x={960} y={170} text="NINJA!" size={150} color="#ff6b6b" k={pop(f, B.s(2), 10)} rot={-4} />
			<Badge f={f} day="MONDAY" sp="2" time="12:10" />
			<SpeedGrade sp="2" a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- mon7: starving
const FOODS: {label: string; food: 'pancake' | 'burger' | 'salad' | 'sandwich'}[] = [
	{label: 'BREAKFAST', food: 'pancake'},
	{label: '2ND BREAKFAST', food: 'pancake'},
	{label: 'LUNCH', food: 'burger'},
	{label: '2ND LUNCH', food: 'sandwich'},
	{label: 'SNACK', food: 'salad'},
	{label: "SNACK'S SNACK", food: 'burger'},
];
export const Mon7: ShotFC = ({f}) => {
	const B = beats('mon7');
	const listing = f > B.s(2) - 6;
	const battery = 1 - clamp((f - B.s(1)) / 110);
	const growl = f < B.s(1) ? Math.max(0, Math.sin(f / 4)) : 0;
	return (
		<g>
			<g transform={cam(960, 620, listing ? 1.12 : 1.25)}>
				<Cafeteria f={f} />
				<Hero x={960} y={985 + kick(f, 30, 4)} s={1.45} pose={listing ? {...P_SIT, bob: 30, armR: [110 + Math.sin(f * 1.4) * 30, 150], armL: [-30, -60]} : {...P_STAND, armL: [-30, 80], armR: [30, -80]}} expr={listing ? (Math.sin(f * 1.4) > 0 ? 'laugh' : 'content') : 'worried'} f={f} blink={blinkAt(f, 4)} />
				<g transform="translate(960,800)">
					<Table w={900} c="#d9a066" />
				</g>
				{FOODS.map((it, i) => {
					const at = B.s(2 + i);
					if (f < at) return null;
					const k = pop(f, at, 10);
					const x = 600 + (i % 3) * 360;
					const row = Math.floor(i / 3);
					const empty = f > at + 40;
					return (
						<g key={i} transform={`translate(${x},${786 - row * 30}) scale(${k})`}>
							<Plate food={empty ? 'none' : it.food} s={1.05} />
						</g>
					);
				})}
				{growl > 0 ? <SoundText f={f} at={8} x={1110} y={780} text="GRRROWL" size={48} c="#ff8a1f" life={50} /> : null}
			</g>
			{FOODS.map((it, i) => (
				<Chip key={i} f={f} at={B.s(2 + i)} x={330 + (i % 3) * 630} y={130 + Math.floor(i / 3) * 100} text={it.label} c={['#ffd23f', '#ffb627', '#ff8a1f', '#ff6b6b', '#7bd36a', '#5fb4ff'][i]} />
			))}
			{/* energy battery */}
			{!listing ? (
				<g transform={`translate(1580,360) scale(${pop(f, B.s(1), 10)})`}>
					<rect x={-80} y={-150} width={160} height={300} rx={20} fill="#1c1c30" stroke={INK} strokeWidth={8} />
					<rect x={-30} y={-176} width={60} height={26} rx={6} fill="#1c1c30" stroke={INK} strokeWidth={6} />
					<rect x={-62} y={132 - 270 * battery} width={124} height={270 * battery} rx={10} fill={battery > 0.4 ? '#7bd36a' : battery > 0.2 ? '#ffd23f' : '#e63946'} />
					<BigText x={0} y={220} text="ENERGY x2 BURN" size={40} color="#ff8a1f" />
				</g>
			) : null}
			<BigText x={600} y={200} text="10 A.M. STARVING" size={80} color="#ffffff" k={span(f, B.s(0), B.s(1) - 4)} />
			<Badge f={f} day="MONDAY" sp="2" time={listing ? '12:30' : '10:00'} y={980} />
			<SpeedGrade sp="2" a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- mon8: aging (host)
const Candles: React.FC<{n: number; f: number}> = ({n, f}) => (
	<g>
		{Array.from({length: n}).map((_, i) => (
			<g key={i} transform={`translate(${(i - (n - 1) / 2) * 26},0)`}>
				<rect x={-6} y={-60} width={12} height={60} fill={['#ff6b9a', '#5fb4ff', '#ffd23f', '#7bd36a'][i % 4]} stroke={INK} strokeWidth={2} />
				<ellipse cy={-72 + Math.sin(f / 3 + i) * 1.5} rx={7} ry={12} fill="#ffb627" />
			</g>
		))}
	</g>
);
export const Mon8: ShotFC = ({f}) => {
	const B = beats('mon8');
	const days = Math.floor(clamp((f - B.s(1)) / 150) * 6);
	const tired = f > B.s(4) - 4;
	return (
		<g>
			<Studio f={f} sp="2" />
			<Host f={f} id="mon8" x={tired ? 960 : 520} y={1070} s={1.8} pose={tired ? {...P_STAND, armL: [-4, 0], armR: [4, 0], lean: 6, tilt: 12} : f > B.s(3) ? P_CHEER : f > B.s(1) ? P_EXPLAIN : P_THINK} expr={tired ? 'tired' : f > B.s(3) ? 'grin' : 'talk'} />
			{f > B.s(1) - 6 && f < B.s(3) ? (
				<g>
					<Panel f={f} at={B.s(1)} x={1050} y={420} w={420} h={480} rot={-3}>
						<BigText x={0} y={-180} text="YOU" size={64} color={SPEED_C['1']} />
						<g transform="translate(0,20) scale(1.3)">
							<Calendar label={String(1 + Math.floor(days / 2))} sub="DAYS" c={SPEED_C['1']} />
						</g>
					</Panel>
					<Panel f={f} at={B.s(1) + 20} x={1550} y={420} w={420} h={480} rot={3}>
						<BigText x={0} y={-180} text="ME" size={64} color={SPEED_C['2']} />
						<g transform="translate(0,20) scale(1.3)">
							<Calendar label={String(2 + days)} sub="DAYS" c={SPEED_C['2']} />
						</g>
					</Panel>
					<BigText x={1300} y={860} text="2X OLDER, 2X FASTER" size={64} color="#ff6b6b" k={pop(f, B.s(2), 10)} />
				</g>
			) : null}
			<BigText x={1300} y={190} text="NOBODY TELLS YOU..." size={70} color="#fff" k={span(f, B.s(0), B.s(1) - 4)} />
			<BigText x={1350} y={420} text="MONDAY = FUN" size={90} color="#ffd23f" k={span(f, B.s(3), B.s(4) - 4)} rot={-3} />
			<BigText x={960} y={260} text="BUT IT WAS A LOT." size={100} color="#ffffff" k={pop(f, B.s(4), 10)} />
			<SpeedGrade sp="2" a={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- Tuesday title
export const Tue1: ShotFC = ({f}) => {
	const B = beats('tue1');
	return (
		<g>
			{f < B.s(1) - 8 ? (
				<g>
					<g transform={cam(1300, 650, 2.0)}>
						<Bedroom f={f} dialA={lerp(dialAngle(3), dialAngle(1), ramp(f, 40, 30))} dialGlow={0.7} dialActive={f > 70 ? '0.5' : undefined} clock={[7, 0]} />
						<Hero x={1150} y={985} s={1.35} pose={{...P_STAND, armR: [66, 30]}} expr="determined" lookX={1} lookY={0.5} turn={0.5} f={f} />
					</g>
					<BigText x={960} y={170} text="THE OTHER DIRECTION" size={80} color="#fff" k={pop(f, 6, 10)} />
				</g>
			) : (
				<DayCard f={f - (B.s(1) - 8)} day="TUESDAY" from="2" to="0.5" dur={B.dur - (B.s(1) - 8)} />
			)}
		</g>
	);
};

// ---------------------------------------------------------------- tue1b: world on fast-forward
export const Tue1b: ShotFC = ({f}) => {
	const B = beats('tue1b');
	const momX = 300 + ((f * 34) % 1500);
	const dadX = 1700 - ((f * 41 + 600) % 1500);
	const yell = f > B.s(2) - 4;
	return (
		<g>
			<g transform={cam(960, 620, 1.1)}>
				<Kitchen f={f * 4} table={false} />
				{yell ? null : (
					<Ghost n={5} dx={-36} o={0.2}>
						<Hero x={momX} y={985} s={1.4} look={MOM} pose={run(f / 4, 0.8)} expr="talk" talk={Math.abs(Math.sin(f))} f={f * 4} flip={false} turn={0.5} />
					</Ghost>
				)}
				<Ghost n={5} dx={40} o={0.2}>
					<Hero x={dadX} y={990} s={1.42} look={DAD} pose={run(f / 4 + 0.3, 0.8)} expr="smile" f={f * 4} flip turn={-0.5} holdR={<rect x={-20} y={-24} width={40} height={50} rx={6} fill={lit('#ffffff')} stroke={INK} strokeWidth={3} />} />
				</Ghost>
				<Hero x={1000} y={985} s={1.45} pose={breathe(f * 0.5, {...P_SIT, bob: 30, armR: [60 + Math.sin(f / 30) * 10, 110]})} expr="dazed" f={f * 0.5} blink={blinkAt(f * 0.5, 2)} />
				<g transform="translate(1000,780)">
					<Table w={760} />
					<g transform="translate(-160,-14)">
						<Plate food="pancake" s={1.1} />
					</g>
				</g>
				{yell ? (
					<g>
						<Hero x={500} y={985} s={1.42} look={MOM} pose={{...P_POINT, armR: [110, 30]}} expr="shock" talk={0.5 + 0.5 * Math.sin(f * 1.8)} f={f * 4} turn={0.4} />
						<Bubble x={560} y={420} w={420} h={110} k={pop(f, B.s(2), 4)} tail={[-40, 100]}>
							<text y={8} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill={INK}>
								sweetie-you're-gonna-miss-the-bus!!
							</text>
						</Bubble>
					</g>
				) : null}
				<g transform="translate(1540,250) scale(0.8)">
					<WallClock hh={7} mm={(f * 1.5) % 60} />
				</g>
			</g>
			<BigText x={960} y={170} text="FAST-FORWARD WORLD" size={84} color={SPEED_C['0.5']} k={span(f, B.s(0) + 20, B.s(2) - 4)} />
			<Badge f={f} day="TUESDAY" sp="0.5" time="7:20" />
			<SpeedGrade sp="0.5" a={0.12} />
		</g>
	);
};

// ---------------------------------------------------------------- tue2: missed the bus. Twice.
export const Tue2: ShotFC = ({f}) => {
	const B = beats('tue2');
	const busX = (at: number) => lerp(-900, 3000, clamp((f - at) / 14));
	return (
		<g>
			<g transform={cam(960, 620, 1)}>
				<Street f={f} />
				<Hero x={1100} y={905} s={1.3} pose={{...P_STAND, armR: [130 + Math.sin(f / 10) * 10, 120]}} expr={f > B.s(1) ? 'sad' : 'shock'} f={f * 0.5} turn={0.2} lookX={1} />
				{[B.s(0) + 6, B.s(1) + 4].map((at, i) => (
					<g key={i} transform={`translate(${busX(at)},1000)`}>
						<Ghost n={4} dx={160} o={0.2}>
							<Bus f={f} moving />
						</Ghost>
					</g>
				))}
				{f > B.s(0) + 6 ? <SpeedLines f={f} amount={0.5 * (1 - clamp((f - B.s(0) - 20) / 10))} y0={600} y1={1060} /> : null}
			</g>
			<BigText x={960} y={200} text="TWICE." size={150} color="#ff6b6b" k={pop(f, B.s(1), 8)} rot={-4} />
			<Badge f={f} day="TUESDAY" sp="0.5" time="7:31" />
			<SpeedGrade sp="0.5" a={0.12} />
		</g>
	);
};

// ---------------------------------------------------------------- tue3: math class flies by
export const Tue3: ShotFC = ({f}) => {
	const B = beats('tue3');
	const fast = f > B.s(2);
	return (
		<g>
			<g transform={cam(900, 600, 1.1)}>
				<Classroom
					f={f * 4}
					desks={false}
					board={
						<g>
							{Array.from({length: fast ? Math.min(6, Math.floor((f - B.s(2)) / 8)) : 2}).map((_, i) => (
								<text key={i} x={-400} y={-130 + i * 60} fontFamily="Fredoka" fontWeight={500} fontSize={46} fill="#f4f1ea" opacity={0.85}>
									{['x + 3 = 7', '2x = 18', 'y = mx + b', '√49 = 7', '3² + 4² = 5²', 'π ≈ 3.14'][i]}
								</text>
							))}
						</g>
					}
				/>
				<g transform="translate(1640,200) scale(0.9)">
					<WallClock hh={10} mm={fast ? (f - B.s(2)) * 1.2 : 0} blur={fast ? 1 : 0} />
				</g>
				<Ghost n={fast ? 4 : 0} dx={50} o={0.2}>
					<Hero x={fast ? 400 + ((f * 18) % 700) : 500} y={985} s={1.4} look={TEACHER} pose={fast ? walk(f / 5) : P_POINT} expr="talk" talk={Math.abs(Math.sin(f / (fast ? 1 : 4)))} f={fast ? f * 4 : f} turn={0.4} />
				</Ghost>
				<Seated x={1300} f={f * 0.5} expr={fast ? 'grin' : 'content'} seed={2} paper />
			</g>
			<BigText x={960} y={170} text="THE GOOD PART" size={86} color="#7bd36a" k={span(f, B.s(0), B.s(1) + 30)} />
			<Fact f={f} at={B.s(3)} big="1 HOUR = 30 MIN" sub="math class, for me" x={960} y={220} w={760} color={SPEED_C['0.5']} />
			<Badge f={f} day="TUESDAY" sp="0.5" time={fast ? `10:${String(Math.min(59, Math.floor((f - B.s(2)) / 2))).padStart(2, '0')}` : '10:00'} y={980} />
			<SpeedGrade sp="0.5" a={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- tue4: soccer + lunch, missed
export const Tue4: ShotFC = ({f}) => {
	const B = beats('tue4');
	const lunch = f > B.s(2) - 6;
	if (!lunch) {
		const kick0 = B.s(1) + 20;
		const bt = clamp((f - kick0) / 10);
		const turn = ramp(f, kick0 + 20, 70);
		return (
			<g>
				<g transform={cam(960, 600, 1.05)}>
					<Park f={f * 2} />
					{/* goal */}
					<g transform="translate(1600,900)">
						<rect x={-20} y={-300} width={300} height={300} fill="none" stroke="#fff" strokeWidth={14} />
						<g opacity={0.5} stroke="#fff" strokeWidth={3}>
							{Array.from({length: 9}).map((_, i) => (
								<path key={i} d={`M${-20 + i * 37},-300 L${-20 + i * 37},0`} />
							))}
							{Array.from({length: 8}).map((_, i) => (
								<path key={i} d={`M-20,${-300 + i * 37} L280,${-300 + i * 37}`} />
							))}
						</g>
					</g>
					<Ghost n={4} dx={60} o={0.2}>
						<Hero x={lerp(200, 600, clamp(f / kick0))} y={960} s={1.25} look={KID_B} pose={run(f / 4)} expr="grin" f={f * 4} turn={0.6} />
					</Ghost>
					<g transform={`translate(${lerp(700, 1700, bt)},${lerp(930, 760, bt) + (bt >= 1 ? Math.min(140, (f - kick0 - 10) * 4) : 0)})`}>
						<Ball r={34} kind="soccer" rot={f * 20} />
					</g>
					{bt > 0 && bt < 1 ? <path d={`M700,930 L${lerp(700, 1700, bt)},${lerp(930, 760, bt)}`} stroke="#fff" strokeWidth={10} opacity={0.5} strokeLinecap="round" /> : null}
					<Hero x={1100} y={965} s={1.3} pose={P_STAND} expr={turn > 0.8 ? 'shock' : 'content'} f={f * 0.5} turn={lerp(-0.6, 0.6, turn)} flip={turn < 0.5} />
				</g>
				<BigText x={1600} y={300} text="GOAL!" size={120} color="#ffd23f" k={pop(f, kick0 + 12, 8)} rot={6} />
				<BigText x={600} y={180} text="THE BAD PART" size={86} color="#ff6b6b" k={span(f, B.s(0), B.s(1) - 4)} />
				<Badge f={f} day="TUESDAY" sp="0.5" time="11:00" y={980} />
				<SpeedGrade sp="0.5" a={0.1} />
			</g>
		);
	}
	const g = f - B.s(2);
	const unwrap = clamp(g / 200);
	return (
		<g>
			<g transform={cam(960, 640, 1.2)}>
				<Cafeteria f={f * 4} />
				{[300, 640, 1500, 1750].map((x, i) => (
					<Ghost key={i} n={4} dx={-40} o={0.2}>
						<Hero x={x + ((g * (20 + i * 6)) % 1400) - 300} y={985} s={1.3} look={[MAYA, LEO, KID_A, KID_C][i]} pose={run(f / 4 + i * 0.3)} expr="laugh" f={f * 4} flip turn={-0.5} />
					</Ghost>
				))}
				<Hero x={960} y={985} s={1.42} pose={{...P_SIT, bob: 30, armR: [100, 140], armL: [-100, -140]}} expr="dazed" f={f * 0.5} />
				<g transform="translate(960,800)">
					<Table w={700} c="#d9a066" />
					<g transform="translate(0,-14)">
						<Plate food="none" s={1.1} />
						<path d={`M-60,-14 L60,-14 L${60 - unwrap * 30},${-50 + unwrap * 10} L${-60 + unwrap * 30},${-50 + unwrap * 10}Z`} fill="#e8e4dc" stroke={INK} strokeWidth={3} />
					</g>
				</g>
			</g>
			<Chip f={f} at={B.s(2) + 70} x={960} y={190} text="LUNCH BREAK: OVER" c="#ff6b6b" />
			<SoundText f={f} at={B.s(2) + 60} x={1500} y={330} text="RRRING!" size={60} c="#ffd23f" />
			<Badge f={f} day="TUESDAY" sp="0.5" time="12:45" y={980} />
			<SpeedGrade sp="0.5" a={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- tue5: the day just went by
const Film: React.FC<{f: number; x: number; y: number; k: number; blanks?: boolean}> = ({f, x, y, k, blanks}) => (
	<g transform={`translate(${x},${y})`} opacity={k}>
		<rect x={-1400} y={-110} width={2800} height={220} fill="#1a1a24" stroke={INK} strokeWidth={6} />
		{Array.from({length: 40}).map((_, i) => (
			<rect key={i} x={-1390 + i * 70} y={-100} width={34} height={20} rx={4} fill="#efe7da" />
		))}
		{Array.from({length: 40}).map((_, i) => (
			<rect key={`b${i}`} x={-1390 + i * 70} y={80} width={34} height={20} rx={4} fill="#efe7da" />
		))}
		{Array.from({length: 11}).map((_, i) => (
			<rect key={`c${i}`} x={-1350 + i * 250} y={-70} width={220} height={140} fill={blanks && i % 4 !== 1 ? '#3a3a4a' : vert('#9fd0ff', '#ffd08a')} opacity={0.9} />
		))}
	</g>
);
export const Tue5: ShotFC = ({f}) => {
	const B = beats('tue5');
	const zip = ramp(f, B.s(2), 24);
	return (
		<g>
			<g transform={cam(960, 620, 1.1)}>
				<Bedroom f={f} dawn clock={[8, 30]} dialA={dialAngle(1)} />
				<Fill c="#3a2f70" a={0.35} />
				<Hero x={760} y={985} s={1.45} pose={{...P_SIT, bob: 70, armL: [10, 30], armR: [-10, -30]}} expr="dazed" f={f * 0.5} blink={blinkAt(f, 1)} />
			</g>
			<g transform={`translate(${lerp(0, -2600, zip)},0)`}>
				<Film f={f} x={960 + lerp(400, 0, ramp(f, 0, 40))} y={300} k={ramp(f, 0, 20)} blanks />
			</g>
			<BigText x={1320} y={620} text="IT JUST..." size={100} color="#fff" k={span(f, B.s(1), B.s(2) + 20)} />
			<BigText x={1320} y={780} text="WENT BY." size={130} color={SPEED_C['0.5']} k={pop(f, B.s(2), 10)} />
			<Badge f={f} day="TUESDAY" sp="0.5" time="20:30" y={980} />
			<SpeedGrade sp="0.5" a={0.12} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- tue6: memories & time (host)
export const Tue6: ShotFC = ({f}) => {
	const B = beats('tue6');
	const sci = f > B.s(1) - 4;
	const vanish = ramp(f, B.s(2) + 20, 80);
	const pages = 7;
	return (
		<g>
			<Studio f={f} sp="0.5" />
			<Host f={f} id="tue6" x={sci ? 480 : 960} y={1070} s={1.8} pose={sci ? P_EXPLAIN : P_SHRUG} expr={f > B.s(2) ? 'think' : 'talk'} turn={sci ? 0.3 : 0} />
			{!sci ? (
				<g>
					<Hero x={1500} y={1000} s={1.3} look={DAD} pose={P_SHRUG} expr="tired" f={f} turn={-0.4} blink={blinkAt(f, 4)} />
					<Hero x={420} y={1000} s={1.3} look={MOM} pose={P_THINK} expr="worried" f={f} turn={0.4} blink={blinkAt(f, 5)} />
					<BigText x={960} y={190} text={'"WHERE DID THE YEAR GO?"'} size={76} color="#fff" k={pop(f, B.w('grownups'), 10)} />
				</g>
			) : (
				<g>
					{/* stack of identical days */}
					{Array.from({length: pages}).map((_, i) => {
						const k = pop(f, B.s(1) + 20 + i * 8, 10);
						const fade = 1 - clamp(vanish * 1.6 - (pages - 1 - i) * 0.12);
						return (
							<g key={i} transform={`translate(${1000 + i * 110},${440 - i * 8}) rotate(${(i - 3) * 3}) scale(${k * 0.9})`} opacity={fade}>
								<Calendar label={['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][i]} sub="SAME DAY" c="#6a6e78" />
							</g>
						);
					})}
					<Chip f={f} at={B.w('fewer')} x={1380} y={760} text="FEWER NEW MEMORIES" c={SPEED_C['0.5']} />
					<g transform={`translate(1380,${270}) scale(${pop(f, B.s(2), 10)})`}>
						<BigText x={0} y={0} text="TIME VANISHES" size={80} color="#ffffff" />
					</g>
				</g>
			)}
			<SpeedGrade sp="0.5" a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- tue7: go big
export const Tue7: ShotFC = ({f}) => {
	const B = beats('tue7');
	const t = ramp(f, B.s(1), 16);
	return (
		<g>
			<Studio f={f} sp={t > 0.5 ? '10' : '0.5'} />
			<g transform={`translate(1350,560) scale(${1.6 + t * 0.3})`}>
				<Dial a={lerp(dialAngle(1), dialAngle(4), t)} glowK={0.6 + t} f={f} active={t > 0.9 ? '10' : undefined} />
			</g>
			<Host f={f} id="tue7" x={560} y={1070} s={1.8} pose={t > 0.3 ? P_CHEER : P_FACEPALM} expr={t > 0.3 ? 'grin' : 'serious'} turn={0.3} />
			<BigText x={560} y={190} text="NO MORE SLOW." size={86} color="#ffffff" k={span(f, B.s(0), B.s(1) - 4)} />
			<BigText x={1350} y={170} text="GO BIG." size={140} color={SPEED_C['10']} k={pop(f, B.w('big'), 8)} rot={-4} />
			<SpeedGrade sp={t > 0.5 ? '10' : '0.5'} a={0.08} />
		</g>
	);
};
