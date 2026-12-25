// Shots: Thursday (0.01x, time-lapse) → Friday (100x) part 1.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {BigText, Grade, Sparkle, Sweat, Motes, Bubble, SpeedLines, Flash, Impact, FocusLines} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, blurId, mix} from '../lang/kit/paint';
import {Hero, INK, NARRATOR, MOM, DAD, MAYA, LEO, KID_A, KID_B, KID_C, GRANDMA, P_STAND, P_POINT, P_THINK, P_SHRUG, P_EXPLAIN, P_EXPLAIN2, P_CHEER, P_SIT, P_LOOKUP, P_HANDSHIPS, P_REACH, P_FACEPALM, P_ARMSUP, walk, run, breathe, blinkAt, mixP} from './kit/Hero';
import {Dial, Toothbrush, GrowPlant, IceCream, Shoe, Phone, Pebble, Car, Bird, Fountain, Ball, Speedometer, WallClock, Calendar, Ghost, MilkGlass, Moon, SPEED_C, dialAngle} from './kit/Props';
import {Bathroom, Bedroom, Street, Park, SkyCycle, Skyline} from './kit/Sets';
import {ShotFC, cam, shake, SpeedGrade, Badge, DayCard, Host, Studio, Caption, Chip, Wind, Streak, SoundText, Panel, Fill, Fact, Frozen} from './shared';

const SL = '0.01';

// ---------------------------------------------------------------- Thursday title
export const Thu1: ShotFC = ({f}) => {
	const B = beats('thu1');
	return <DayCard f={f} day="THURSDAY" from="10" to="0.01" dur={B.dur} />;
};

// ---------------------------------------------------------------- thu1b: brushing teeth, the morning is gone
export const Thu1b: ShotFC = ({f}) => {
	const B = beats('thu1b');
	const tl = ramp(f, B.s(1) + 30, 70); // morning passing
	const up = f > B.s(2) - 10;
	const mm = (f * (f > B.s(1) ? 6 : 1.5)) % 60;
	const hh = 7 + tl * 5;
	return (
		<g>
			<g transform={cam(960, 560, 1.25)}>
				<Bathroom f={f * 20} />
				{/* light moving across the wall (time-lapse) */}
				<path d={`M${lerp(-200, 1800, tl)},100 l300,0 l-200,900 l-300,0Z`} fill="#fff3c0" opacity={0.25} />
				<g transform="translate(1600,240) scale(0.9)">
					<WallClock hh={hh} mm={mm} blur={f > B.s(1) ? 1 : 0} />
				</g>
				{/* family flickering past */}
				{[0, 1, 2].map((i) => {
					const k = Math.max(0, Math.sin(f / 3 + i * 2));
					return k > 0.6 ? <Hero key={i} x={300 + ((f * 37 + i * 500) % 1400)} y={1010} s={1.45} look={[MOM, DAD, MOM][i]} pose={walk(f / 2 + i)} expr="smile" f={f * 20} turn={0.5} /> : null;
				}).map((el, i) => (
					<g key={i} opacity={0.3}>
						{el}
					</g>
				))}
				<Hero x={960} y={1010} s={1.5} pose={{...P_STAND, armR: [150, 160 + Math.sin(f / 30) * 6]}} expr={up ? 'shock' : 'content'} lookY={up ? -0.6 : 0} f={f} holdR={<Toothbrush rot={90} />} blink={blinkAt(f, 2)} />
			</g>
			<Fact f={f} at={B.s(0) + 30} out={B.s(1) - 4} big="1 SEC = 100 SEC" sub="mine vs. everyone else's" x={960} y={200} w={760} color={SPEED_C[SL]} />
			<BigText x={960} y={190} text="THE MORNING IS GONE." size={90} color="#ffffff" k={pop(f, B.s(2), 10)} />
			<Badge f={f} day="THURSDAY" sp={SL} time={`${Math.floor(hh)}:${String(Math.floor(mm)).padStart(2, '0')}`} y={980} />
			<SpeedGrade sp={SL} a={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- thu2: river of light
export const Thu2: ShotFC = ({f}) => {
	const B = beats('thu2');
	const t = 9 + (f / B.dur) * 9; // 9h → 18h
	return (
		<g>
			<SkyCycle t={t} f={f} cloudSpeed={3} />
			<Skyline t={t} gy={860} trails={pop(f, B.s(1) - 10, 10)} f={f} />
			{/* ghost pedestrians */}
			{f > B.s(2) - 10
				? Array.from({length: 10}).map((_, i) => (
						<g key={i} opacity={0.18 + 0.12 * Math.sin(f / 2 + i)}>
							<Hero x={100 + ((i * 210 + f * (i % 2 ? 23 : -19)) % 1900 + 1900) % 1900} y={1000} s={0.9} look={[MOM, DAD, KID_A, LEO, MAYA][i % 5]} pose={walk(f / 2 + i)} expr="neutral" turn={i % 2 ? 0.5 : -0.5} flip={i % 2 === 0} noShadow />
						</g>
					))
				: null}
			{/* the hero sitting on the window sill, foreground */}
			<rect x={-100} y={1000} width={2200} height={120} fill={vert('#3a3a50', '#1a1a28')} />
			<Hero x={1640} y={1120} s={1.4} pose={{...P_SIT, armL: [20, 40], armR: [-20, -40]}} expr="content" lookX={-1} lookY={-0.3} turn={-0.4} f={f} />
			<BigText x={760} y={160} text="A RIVER OF LIGHT" size={90} color="#fff6c0" k={span(f, B.s(0) + 10, B.s(1) + 30)} />
			<BigText x={760} y={160} text="PEOPLE = GHOSTS" size={90} color="#dfe3ff" k={span(f, B.s(2), B.s(3) - 4)} />
			<Fact f={f} at={B.s(3) + 10} big="7 MINUTES" sub="for the sun to cross the sky" x={760} y={220} w={720} color="#ffb627" />
			<Badge f={f} day="THURSDAY" sp={SL} time={`${Math.floor(t)}:${String(Math.floor((t % 1) * 60)).padStart(2, '0')}`} y={980} />
			<SpeedGrade sp={SL} a={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- thu2b: moon balloon & boiling clouds
export const Thu2b: ShotFC = ({f}) => {
	const B = beats('thu2b');
	const t = 18.5 + (f / B.dur) * 3;
	const my = lerp(1000, 260, easeOut(f / (B.s(1) + 20)));
	return (
		<g>
			<SkyCycle t={t} f={f} cloudSpeed={8} stars={3} />
			<g transform={`translate(${760 + Math.sin(f / 20) * 20},${my})`}>
				<path d={`M0,70 q${Math.sin(f / 7) * 12},60 0,120`} stroke="#ffffff" strokeWidth={3} fill="none" opacity={0.6} />
				<Moon r={90} />
			</g>
			{/* boiling clouds */}
			{f > B.s(1) - 10 ? (
				<g filter={blurId(3)}>
					{Array.from({length: 14}).map((_, i) => {
						const p = (f / 20 + i * 0.4) % 1;
						return <circle key={i} cx={200 + i * 130 + Math.sin(f / 6 + i) * 30} cy={330 - Math.sin(p * Math.PI) * 120 + (i % 3) * 40} r={70 + Math.sin(f / 5 + i) * 30} fill="#f4e8ff" opacity={0.55 * Math.sin(p * Math.PI)} />;
					})}
				</g>
			) : null}
			<Skyline t={t} gy={900} trails={1} f={f} />
			<BigText x={1350} y={190} text="LIKE A BALLOON" size={80} color="#ffffff" k={span(f, B.w('balloon') - 6, B.s(1) - 4)} />
			<BigText x={1350} y={190} text="BOILING CLOUDS" size={80} color="#f4e8ff" k={pop(f, B.s(1), 10)} />
			<Badge f={f} day="THURSDAY" sp={SL} time="19:50" y={980} />
			<SpeedGrade sp={SL} a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- thu3: dancing plant, melting ice cream
export const Thu3: ShotFC = ({f}) => {
	const B = beats('thu3');
	const ice = f > B.s(1) - 6;
	const melt = clamp((f - B.s(1)) / 70);
	return (
		<g>
			{!ice ? (
				<g>
					<SkyCycle t={10 + f * 0.08} f={f} cloudSpeed={6} />
					<rect x={0} y={700} width={1920} height={400} fill={vert('#c98d5a', '#a5683a')} />
					<rect x={0} y={680} width={1920} height={40} fill={lit('#f4f1ea')} stroke={INK} strokeWidth={4} />
					<g transform={`translate(960,700) scale(2.4) rotate(${Math.sin(f / 4) * 3})`}>
						<GrowPlant g={clamp(f / 120)} f={f * 6} bloom={clamp((f - 80) / 40)} />
					</g>
					<BigText x={960} y={170} text="DANCING PLANT" size={96} color="#7bd36a" k={pop(f, 20, 10)} />
				</g>
			) : (
				<g>
					<g transform={cam(960, 560, 1.5)}>
						<Park f={f * 20} />
						<Hero x={960} y={1000} s={1.45} pose={{...P_STAND, armR: [40, 120]}} expr={melt > 0.7 ? 'sad' : 'content'} lookX={0.5} lookY={0.4} f={f} holdR={<IceCream melt={melt} rot={-20} />} blink={blinkAt(f, 2)} />
						{melt > 0.3 ? <ellipse cx={1010} cy={1000} rx={40 * melt} ry={10 * melt} fill="#ff9fc0" /> : null}
					</g>
					<BigText x={960} y={170} text="GONE IN ONE LICK" size={96} color="#ff9fc0" k={pop(f, B.s(1) + 20, 10)} />
				</g>
			)}
			<Badge f={f} day="THURSDAY" sp={SL} time="11:30" y={980} />
			<SpeedGrade sp={SL} a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- thu4: tying shoes takes an hour
export const Thu4: ShotFC = ({f}) => {
	const B = beats('thu4');
	const t = lerp(15, 23.5, ramp(f, 20, B.s(2) - 10));
	const stand = ramp(f, B.s(2), 30);
	const crouch = {...P_SIT, bob: 120, armL: [30, 80] as [number, number], armR: [-30, -80] as [number, number], legL: [70, 140] as [number, number], legR: [-20, 40] as [number, number], lean: 30};
	return (
		<g>
			<SkyCycle t={t} f={f} cloudSpeed={6} stars={1} />
			{stand > 0 ? (
				<g transform="translate(960,300)" opacity={stand}>
					{Array.from({length: 40}).map((_, i) => {
						const r = 80 + i * 22;
						const a0 = rnd(i) * 360 + f * 0.8;
						return <path key={i} d={`M${Math.cos((a0 * Math.PI) / 180) * r},${Math.sin((a0 * Math.PI) / 180) * r} A${r},${r} 0 0,1 ${Math.cos(((a0 + 40) * Math.PI) / 180) * r},${Math.sin(((a0 + 40) * Math.PI) / 180) * r}`} stroke="#ffffff" strokeWidth={2.5} fill="none" opacity={0.5} strokeLinecap="round" />;
					})}
				</g>
			) : null}
			<rect x={0} y={880} width={1920} height={300} fill={vert(mix('#5aa04a', '#1a2a30', clamp((t - 17) / 4)), mix('#3f8f3a', '#0e1a20', clamp((t - 17) / 4)))} />
			<Hero x={960} y={980} s={1.5} pose={mixP(crouch, P_LOOKUP, stand)} expr={stand > 0.5 ? 'shock' : 'determined'} lookY={stand > 0.5 ? -1 : 0.6} f={f} blink={blinkAt(f, 3)} />
			<g transform="translate(1050,972)">
				<Shoe s={0.8} lace={clamp(f / B.s(2))} />
			</g>
			<Chip f={f} at={B.s(1)} out={B.s(2) - 4} x={960} y={190} text="TIME TAKEN: 1 HOUR" c={SPEED_C[SL]} />
			<BigText x={960} y={190} text="IT'S DARK." size={110} color="#ffffff" k={pop(f, B.s(2) + 10, 10)} />
			<Badge f={f} day="THURSDAY" sp={SL} time={`${Math.floor(t) % 24}:${String(Math.floor((t % 1) * 60)).padStart(2, '0')}`} y={980} />
			<SpeedGrade sp={SL} a={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- thu4b: the most beautiful day
export const Thu4b: ShotFC = ({f}) => {
	const B = beats('thu4b');
	const t = 4 + (f / B.dur) * 20;
	return (
		<g>
			<SkyCycle t={t % 24} f={f} cloudSpeed={10} stars={4} />
			{/* hill */}
			<path d="M-100,1100 Q600,760 1300,860 Q1700,920 2100,820 L2100,1200 L-100,1200Z" fill={mix('#3f8f3a', '#0e1a30', Math.max(0, -Math.sin(((t - 6) / 12) * Math.PI)))} stroke={INK} strokeWidth={5} />
			<Hero x={760} y={905} s={1.1} pose={{...P_SIT, armL: [-40, -60], armR: [40, 60]}} expr="content" lookY={-1} f={f} />
			<g transform="translate(760,240)">
				<Fact f={f} at={B.s(0) + 40} out={B.s(1) - 4} big="1 DAY = 14 MIN" sub="for me, at 0.01X" x={300} y={0} w={700} color="#ffb627" />
			</g>
			<BigText x={960} y={190} text="BEAUTIFUL." size={130} color="#fff6c0" k={pop(f, B.w('beautiful'), 12)} />
			<Grade tint="#ffb36b" tintA={0.1} vig={0.55} />
		</g>
	);
};

// ---------------------------------------------------------------- thu5: midnight, 47 messages
export const Thu5: ShotFC = ({f}) => {
	const B = beats('thu5');
	const n = Math.floor(lerp(0, 47, ramp(f, B.s(0) + 60, 50)));
	const msgs = ['Maya: FINAL!!', 'Pop quiz!', 'Grandma: call me', 'Grandma (2)'];
	const shown = f < B.s(2) ? 0 : f < B.s(3) ? 1 : f < B.s(4) ? 2 : f < B.s(5) ? 3 : 4;
	const buzz = f > B.s(0) + 60 ? Math.sin(f * 2) * 4 * (1 - ramp(f, B.s(1) + 30, 20)) : 0;
	return (
		<g>
			<g transform={cam(960, 600, 1.1)}>
				<Bedroom f={f} night clock={[12, 0]} dialA={dialAngle(0)} />
				<Hero x={760} y={985} s={1.42} pose={{...P_STAND, armR: [40, 130], armL: [-20, -40]}} expr={shown >= 3 ? 'worried' : shown > 0 ? 'shock' : 'neutral'} lookX={0.6} lookY={0.4} turn={0.3} f={f} blink={blinkAt(f, 2)} />
			</g>
			<g transform={`translate(${1320 + buzz},560) scale(${1.9 * pop(f, B.s(0) + 40, 10)}) rotate(${-4 + buzz})`}>
				<Phone n={n} lines={msgs.slice(0, shown)} buzz={buzz !== 0 ? 1 : 0} f={f} />
			</g>
			<BigText x={560} y={180} text="MIDNIGHT" size={110} color="#ffffff" k={span(f, B.s(0) + 10, B.s(1) - 4)} />
			<BigText x={560} y={180} text="47 MESSAGES" size={100} color="#ff6b6b" k={span(f, B.s(1), B.s(2) - 4)} />
			<BigText x={560} y={180} text="TWICE." size={130} color="#ff6b6b" k={pop(f, B.s(5), 8)} rot={-3} />
			<SpeedGrade sp="1" a={0.06} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- thu5b: missed a day tying my shoes
export const Thu5b: ShotFC = ({f}) => {
	const B = beats('thu5b');
	return (
		<g>
			<g transform={cam(960, 760, 1.9)}>
				<Bedroom f={f} night clock={[12, 1]} dialA={dialAngle(0)} />
				<Hero x={960} y={985} s={1.42} pose={{...P_SIT, bob: 80, armL: [20, 60], armR: [-20, -60]}} expr="sad" lookY={0.8} f={f} blink={blinkAt(f, 1)} />
				<g transform="translate(1020,985)">
					<Shoe s={0.9} lace={1} />
				</g>
			</g>
			<BigText x={960} y={200} text="...TYING MY SHOES." size={100} color="#ffffff" k={pop(f, B.s(1), 10)} />
			<Grade tint="#5a8cff" tintA={0.1} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- thu6: Friday, all the way up
export const Thu6: ShotFC = ({f}) => {
	const B = beats('thu6');
	const t = ramp(f, B.s(1) + 10, 24);
	const [sx, sy] = shake(f, B.s(1) + 30, 16, 16);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<Studio f={f} sp={t > 0.5 ? '100' : '0.01'} />
			<g transform={`translate(1300,540) scale(${2 + t * 0.4})`}>
				<Dial a={lerp(dialAngle(0), dialAngle(5), t) + kick(f, B.s(1) + 34, 4)} glowK={0.6 + t * 1.2} f={f} active={t > 0.9 ? '100' : undefined} />
			</g>
			<Host f={f} id="thu6" x={500} y={1070} s={1.8} pose={t > 0.2 ? P_CHEER : P_POINT} expr={t > 0.2 ? 'determined' : 'talk'} turn={0.3} wind={t} />
			{t > 0.6 ? <Wind f={f} k={t} /> : null}
			<BigText x={1300} y={170} text="ALL THE WAY UP." size={100} color={SPEED_C['100']} k={pop(f, B.s(1) + 30, 8)} rot={-3} />
			<SpeedGrade sp={t > 0.5 ? '100' : '0.01'} a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- Friday title
export const Fri1: ShotFC = ({f}) => {
	const B = beats('fri1');
	return <DayCard f={f} day="FRIDAY" from="0.01" to="100" dur={B.dur} />;
};

// ---------------------------------------------------------------- fri1b: where we came in (rewind to the glass)
export const Fri1b: ShotFC = ({f}) => {
	const B = beats('fri1b');
	return (
		<g>
			<g transform={cam(1400, 760, lerp(1.6, 1.3, ramp(f, 0, B.dur)))}>
				<Frozen>
					<Kitchen0 />
				</Frozen>
				<Hero x={1640} y={985} s={1.42} pose={{...P_POINT, lean: 10}} flip expr="grin" lookX={-1} lookY={0.4} f={f} turn={-0.3} blink={blinkAt(f, 1)} />
			</g>
			{/* rewind lines */}
			<g opacity={1 - ramp(f, 0, 20)}>
				{Array.from({length: 12}).map((_, i) => (
					<rect key={i} x={0} y={(i * 97 + f * 40) % 1080} width={1920} height={6} fill="#ffffff" opacity={0.3} />
				))}
			</g>
			<BigText x={960} y={170} text="◀◀ WHERE WE CAME IN" size={70} color="#ffffff" k={pop(f, 2, 8)} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:15:02" />
			<Grade tint="#b0c4ff" tintA={0.1} vig={0.55} />
		</g>
	);
};
import {Kitchen, Table} from './kit/Sets';
import {Plate, MilkStream} from './kit/Props';
const Kitchen0: React.FC = () => (
	<g>
		<Kitchen f={0} table={false} />
		<g transform="translate(1000,780)">
			<Table w={760} />
			<g transform="translate(-200,-14)">
				<Plate food="pancake" s={1.1} />
			</g>
		</g>
		<g transform="translate(1430,822) scale(1.4)">
			<g transform="rotate(38)">
				<MilkStream />
			</g>
			<MilkGlass rot={38} />
		</g>
	</g>
);

// ---------------------------------------------------------------- fri2: the world has stopped
export const Fri2: ShotFC = ({f}) => {
	const B = beats('fri2');
	const x = keys(f, [[0, 700], [B.s(1), 760], [B.s(2), 1000], [B.s(3), 1450], [B.dur, 1550]]);
	const y = keys(f, [[0, 600], [B.s(1), 420], [B.s(2), 640], [B.s(3), 620]]);
	const z = keys(f, [[0, 1.0], [B.s(1), 1.6], [B.s(2), 1.5], [B.s(3), 1.7]]);
	return (
		<g>
			<g transform={cam(x, y, z)}>
				<Frozen>
					<Park f={0} />
					{[
						[600, 300, 1.2, 0.8],
						[820, 380, 1, -0.6],
						[700, 460, 0.9, 0.2],
					].map(([bx, by, bs, fl], i) => (
						<g key={i} transform={`translate(${bx},${by})`}>
							<Bird s={bs} flap={fl} />
						</g>
					))}
					<g transform="translate(1000,840) scale(1.1)">
						<Fountain frozen />
					</g>
					<Hero x={1700} y={985} s={1.3} look={KID_B} pose={{...run(0.2), lean: 10}} expr="grin" turn={-0.5} flip />
					<g transform="translate(1450,620)">
						<Ball r={36} kind="soccer" />
					</g>
				</Frozen>
				<g transform="translate(1450,620)">
					<circle r={60} fill={glow('#ffffff', 0.5)} />
				</g>
				<Hero x={lerp(400, 1300, ramp(f, 0, B.dur))} y={985} s={1.35} pose={walk(f / 40, 0.6)} expr="smile" turn={0.5} f={f} lookY={-0.3} blink={blinkAt(f, 1)} />
			</g>
			<BigText x={960} y={170} text="THE WORLD HAS STOPPED." size={90} color="#ffffff" k={span(f, B.s(0) + 6, B.s(1) - 4)} />
			<Caption f={f} at={B.s(2)} out={B.s(3) - 4} text="A FOUNTAIN OF GLASS" y={180} size={70} />
			<Caption f={f} at={B.s(3)} text="A TINY PLANET" y={180} size={70} color="#ffd23f" />
			<Badge f={f} day="FRIDAY" sp="100" time="10:15:10" y={980} />
			<Grade tint="#b0c4ff" tintA={0.08} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- fri3: silent museum
export const Fri3: ShotFC = ({f}) => {
	const B = beats('fri3');
	const t = f / B.dur;
	return (
		<g>
			<g transform={cam(lerp(500, 1500, t), 620, 1.15)}>
				<Frozen>
					<Park f={0} />
					{[
						{x: 300, look: MOM, pose: {...P_EXPLAIN}, expr: 'laugh' as const, flip: false},
						{x: 520, look: DAD, pose: P_SHRUG, expr: 'smile' as const, flip: true},
						{x: 900, look: KID_A, pose: P_CHEER, expr: 'laugh' as const, flip: false},
						{x: 1300, look: GRANDMA, pose: P_STAND, expr: 'content' as const, flip: false},
						{x: 1650, look: LEO, pose: run(0.4), expr: 'grin' as const, flip: true},
						{x: 2000, look: MAYA, pose: P_POINT, expr: 'talk' as const, flip: true},
					].map((p, i) => (
						<g key={i}>
							<Hero x={p.x} y={985} s={1.3} look={p.look} pose={p.pose} expr={p.expr} flip={p.flip} turn={p.flip ? -0.4 : 0.4} />
							{/* museum plaque */}
							<g transform={`translate(${p.x},1040)`}>
								<rect x={-70} y={-16} width={140} height={32} rx={4} fill="#c9a46a" stroke={INK} strokeWidth={3} />
								<text y={8} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={18} fill={INK}>
									{['MOM, LAUGHING', 'MAN, SHRUG', 'GIRL, JUMPING', 'GRANDMA', 'BOY, RUNNING', 'GIRL, POINTING'][i]}
								</text>
							</g>
						</g>
					))}
				</Frozen>
				<Hero x={lerp(350, 1650, t)} y={990} s={1.35} pose={{...walk(f / 50, 0.5), backL: true, backR: true, armL: [12, -22], armR: [-12, 22]}} expr="content" turn={0.5} f={f} blink={blinkAt(f, 2)} />
			</g>
			{/* mute icon */}
			<g transform={`translate(1700,170) scale(${pop(f, B.s(0), 10)})`}>
				<circle r={70} fill="#141428" opacity={0.85} />
				<path d="M-36,-18 L-14,-18 L10,-40 L10,40 L-14,18 L-36,18Z" fill="#fff" />
				<path d="M24,-20 L54,20 M54,-20 L24,20" stroke="#ff4d5a" strokeWidth={8} strokeLinecap="round" />
			</g>
			<BigText x={760} y={170} text="SILENT." size={110} color="#ffffff" k={span(f, B.s(0), B.s(2) - 4)} />
			<BigText x={760} y={170} text="A MUSEUM OF ONE" size={90} color="#ffd23f" k={pop(f, B.s(2), 10)} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:15:18" y={980} />
			<Grade tint="#b0c4ff" tintA={0.08} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- F1 car (for the comparison)
const F1: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<ellipse cy={4} rx={260} ry={18} fill="#000" opacity={0.2} />
		<path d="M-260,-30 L-200,-60 L-40,-64 L10,-100 L80,-100 L110,-64 L230,-50 L260,-26 L250,-10 L-250,-10Z" fill={lit('#e63946')} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<rect x={-270} y={-80} width={40} height={50} fill={lit('#2b2d40')} stroke={INK} strokeWidth={4} />
		<rect x={230} y={-40} width={50} height={14} fill={lit('#2b2d40')} stroke={INK} strokeWidth={4} />
		<circle cx={30} cy={-92} r={20} fill={ball('#ffd23f')} stroke={INK} strokeWidth={3} />
		{[-170, 170].map((x) => (
			<circle key={x} cx={x} cy={-30} r={34} fill={ball('#2b2d40')} stroke={INK} strokeWidth={4} />
		))}
	</g>
);

// ---------------------------------------------------------------- fri4: physics: 500 km/h, wall of air
export const Fri4: ShotFC = ({f}) => {
	const B = beats('fri4');
	const v = lerp(0, 500, ramp(f, B.s(1) + 40, 60));
	const f1 = f > B.s(2) - 4 && f < B.s(3);
	const wall = f > B.s(3) - 4;
	return (
		<g>
			<g transform={cam(960, 640, 1.08)}>
				<Frozen>
					<Street f={0} />
				</Frozen>
				{f1 ? (
					<g transform={`translate(${lerp(-400, 600, ramp(f, B.s(2), 60))},1010)`}>
						<F1 s={1.1} />
						<BigText x={0} y={-160} text="350 KM/H" size={50} color="#fff" />
					</g>
				) : null}
				<Hero x={1150} y={905} s={1.45} pose={wall ? {...walk(f / 40, 0.6), lean: 22, armL: [40, 120], armR: [60, 140]} : walk(f / 30, 0.8)} expr={wall ? 'squint' : f > B.s(1) ? 'shock' : 'content'} turn={0.6} f={f} wind={wall ? 1 : 0.3} blink={blinkAt(f, 2)} />
				{f1 ? <BigText x={1150} y={440} text="500 KM/H" size={60} color={SPEED_C['100']} /> : null}
			</g>
			{wall ? (
				<g>
					<Wind f={f} k={1} n={44} speed={140} />
					<path d={`M1320,200 Q${1360 + Math.sin(f / 2) * 10},540 1320,1000`} stroke="#ffffff" strokeWidth={30} opacity={0.15} fill="none" />
				</g>
			) : null}
			<g transform={`translate(1640,300) scale(${pop(f, B.s(1), 10) * 1.2 * (f1 ? 0 : 1)})`}>
				<Speedometer v={v} max={600} />
			</g>
			<BigText x={700} y={180} text="PHYSICS." size={110} color="#ffffff" k={span(f, B.s(0), B.s(1) - 4)} />
			<BigText x={700} y={180} text="FASTER THAN F1" size={100} color={SPEED_C['100']} k={span(f, B.s(2), B.s(3) - 4)} rot={-2} />
			<BigText x={700} y={180} text="A WALL OF AIR" size={110} color="#ffffff" k={pop(f, B.s(3), 10)} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:15:40" y={980} />
			<Grade tint="#b0c4ff" tintA={0.08} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- fri4b: walk... very... slowly
export const Fri4b: ShotFC = ({f}) => {
	const B = beats('fri4b');
	const step = (k: number) => clamp((f - k) / 30);
	const t = step(0) * 0.25 + step(B.s(1)) * 0.25 + step(B.s(2)) * 0.25;
	return (
		<g>
			<g transform={cam(960, 700, 1.4)}>
				<Frozen>
					<Street f={0} />
				</Frozen>
				<Hero x={900 + t * 300} y={905} s={1.5} pose={{...walk(t * 2, 0.7), armL: [-60, -80], armR: [60, 80], lean: -4}} expr="nervous" turn={0.5} f={f} lookY={0.6} blink={blinkAt(f, 1)} />
			</g>
			<BigText x={500} y={200} text="VERY..." size={100} color="#ffffff" k={pop(f, B.s(1), 10)} />
			<BigText x={1300} y={200} text="SLOWLY." size={110} color="#ffd23f" k={pop(f, B.s(2), 10)} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:15:41" y={980} />
			<Grade tint="#b0c4ff" tintA={0.08} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- fri4c: the pebble
export const Fri4c: ShotFC = ({f}) => {
	const B = beats('fri4c');
	const toss = B.s(1) + 30;
	const fly = clamp((f - toss) / 50);
	const px = lerp(1050, 1560, fly);
	const py = lerp(560, 870, fly) - Math.sin(fly * Math.PI) * 80;
	const hit = B.s(5) + 30;
	const scary = f > B.s(6) - 6;
	if (scary) {
		const [sx, sy] = shake(f, B.s(7), 14, 12);
		return (
			<g transform={`translate(${sx},${sy})`}>
				<Studio f={f} sp="100" c1="#3a1020" />
				<Host f={f} id="fri4c" x={960} y={1070} s={1.9} pose={f > B.s(7) ? P_FACEPALM : P_EXPLAIN} expr={f > B.s(7) ? 'worried' : 'serious'} />
				<BigText x={960} y={200} text="NOT JUST FAST." size={90} color="#ffffff" k={span(f, B.s(6), B.s(7) - 4)} />
				<BigText x={960} y={200} text="DANGEROUS." size={150} color={SPEED_C['100']} k={pop(f, B.s(7), 8)} rot={-3} />
				<Grade tint="#ff4d5a" tintA={0.12} vig={0.65} />
			</g>
		);
	}
	const world = f > B.s(3) - 6;
	return (
		<g>
			<g transform={cam(world ? 1300 : 1100, 700, world ? 1.2 : 1.35)}>
				<Frozen>
					<Street f={0} />
					<g transform="translate(1600,1010)">
						<Car c="#ffb627" flip broken={f > hit} />
					</g>
				</Frozen>
				<Hero x={900} y={905} s={1.45} pose={f > toss - 10 && f < toss + 30 ? {...P_STAND, armR: [100, 40], handR: 'open'} : {...P_STAND, armR: [40, 120]}} expr={f > hit ? 'shock' : 'content'} turn={0.5} f={f} lookX={1} blink={blinkAt(f, 2)} />
				{f > toss && f < hit + 10 ? (
					<g>
						{world ? <Streak x0={1000} x1={px} y={py} c="#ff4d5a" w={10} /> : null}
						<g transform={`translate(${px},${py})`}>
							<Pebble s={1.4} />
						</g>
					</g>
				) : null}
				{f > hit ? (
					<g>
						<Impact f={f} at={hit} x={1560} y={870} s={1.2} color="#ffffff" />
						{Array.from({length: 12}).map((_, i) => {
							const d = f - hit;
							return <path key={i} d="M0,0 l14,-6 l-4,16Z" fill="#cfe8ff" stroke={INK} strokeWidth={2} transform={`translate(${1560 + Math.cos(i) * d * (3 + rnd(i) * 3)},${870 + Math.sin(i * 1.7) * d * 2 + d * d * 0.03}) rotate(${d * 10 + i * 30})`} />;
						})}
					</g>
				) : null}
			</g>
			{f > hit ? <Flash f={f} at={hit} len={6} /> : null}
			<Caption f={f} at={B.s(1)} out={B.s(3) - 6} text="JUST A GENTLE TOSS..." y={180} size={70} />
			<Fact f={f} at={B.s(3) + 30} out={B.s(5) - 4} big="10,000 KM/H" sub="faster than a bullet" x={1320} y={200} w={720} color={SPEED_C['100']} />
			<BigText x={760} y={200} text="CRASH!" size={140} color="#ffffff" k={pop(f, hit, 6)} rot={-6} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:16:02" y={980} />
			<Grade tint="#b0c4ff" tintA={0.08} vig={0.5} />
		</g>
	);
};
