// Shots: hook (frozen milk) → host intro → title → the dial → rules → Monday (2x) morning.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {BigText, Grade, FocusLines, Flash, Sparkle, Sweat, Motes, Bubble, Impact, SpeedLines} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, blurId, mix} from '../lang/kit/paint';
import {Hero, INK, NARRATOR, MOM, P_STAND, P_POINT, P_THINK, P_SHRUG, P_EXPLAIN, P_EXPLAIN2, P_CHEER, P_ARMSUP, P_SIT, P_LOOKUP, P_HERO, P_FACEPALM, P_HANDSHIPS, P_REACH, walk, run, breathe, blinkAt, mixP} from './kit/Hero';
import {Dial, AlarmClock, StickyNote, MilkGlass, MilkSplash, MilkStream, Plate, Toothbrush, Fly, Calendar, Bird, WallClock, SPEED_C, dialAngle, speedIdx, Ghost} from './kit/Props';
import {Bedroom, Kitchen, Bathroom, Table, SkyCycle} from './kit/Sets';
import {ShotFC, cam, shake, Frozen, SpeedGrade, Badge, DayCard, Host, Studio, Caption, Chip, Wind, Wave, SoundText, Panel, Fill, Fact} from './shared';

// The frozen kitchen used by the hook shots.
const FrozenKitchen: React.FC<{f: number; k?: number; momX?: number}> = ({f, k = 1, momX = 420}) => (
	<Frozen k={k}>
		<Kitchen f={0} table={false} />
		{/* bird hanging outside the window */}
		<g transform="translate(1420,300)">
			<Bird f={0} s={1.1} flap={0.6} />
		</g>
		<Hero x={momX} y={985} s={1.42} look={MOM} pose={{...P_EXPLAIN, armR: [70, 95]}} expr="talk" talk={0.6} turn={0.4} />
		{/* coffee steam frozen */}
		<g transform="translate(260,610)">
			<rect x={-30} y={-10} width={60} height={50} rx={8} fill={lit('#ffffff')} stroke={INK} strokeWidth={4} />
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M${-14 + i * 14},-16 q-12,-30 0,-56 q12,-26 0,-50`} stroke="#ffffff" strokeWidth={7} fill="none" opacity={0.7} strokeLinecap="round" />
			))}
		</g>
		<g transform="translate(1000,780)">
			<Table w={760} />
			<g transform="translate(-200,-14)">
				<Plate food="pancake" s={1.1} />
			</g>
		</g>
	</Frozen>
);
const Glass: React.FC<{x: number; y: number; rot: number; stream?: number; s?: number}> = ({x, y, rot, stream = 1, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<g transform={`rotate(${rot})`}>
			<MilkStream k={stream} />
		</g>
		<MilkGlass rot={rot} />
	</g>
);

// ---------------------------------------------------------------- hook: the frozen glass
export const Hook: ShotFC = ({f}) => {
	const B = beats('hook');
	const z = keys(f, [[0, 1.75], [B.s(1), 1.5], [B.s(2), 1.3], [B.dur, 1.24]]);
	const gy = 820 + f * 0.04;
	return (
		<g>
			<g transform={cam(lerp(1440, 1480, ramp(f, B.s(1), 60)), lerp(760, 720, ramp(f, B.s(1), 60)), z, lerp(-3, 0, ramp(f, 0, B.dur)))}>
				<FrozenKitchen f={f} />
				<Frozen>
					<Glass x={1430} y={gy} rot={38} s={1.4} />
				</Frozen>
				<Hero x={1640} y={985} s={1.42} pose={{...P_POINT, lean: 10}} flip expr={f < B.s(1) ? 'squint' : 'grin'} lookX={-1} lookY={0.4} blink={blinkAt(f, 2)} f={f} turn={-0.3} />
				<Motes f={0} n={30} x0={900} x1={1800} y0={500} y1={950} />
			</g>
			<Caption f={f} at={B.s(0) + 4} out={B.s(1) - 6} text="THIS GLASS IS FALLING." y={140} size={70} />
			<BigText x={960} y={160} text="RIGHT NOW." size={110} color="#ffffff" k={span(f, B.s(1), B.s(2) - 4)} rot={-2} />
			<BigText x={960} y={160} text="AT FULL SPEED." size={110} color={SPEED_C['100']} k={pop(f, B.s(2), 8)} rot={2} />
			<Badge f={f} day="FRIDAY" sp="100" at={6} time="10:15:02" />
			<Grade tint="#b0c4ff" tintA={0.1} vig={0.55} />
		</g>
	);
};

// ---------------------------------------------------------------- hook2: walk through the frozen kitchen
export const Hook2: ShotFC = ({f}) => {
	const B = beats('hook2');
	const hx = keys(f, [[0, 1700], [B.s(1) - 10, 820], [B.dur, 760]]);
	const walking = f < B.s(1) - 10;
	return (
		<g>
			<g transform={cam(lerp(1200, 900, ramp(f, 0, B.dur)), 640, lerp(1.08, 1.18, ramp(f, 0, B.dur)))}>
				<FrozenKitchen f={f} />
				<Frozen>
					<Glass x={1430} y={822} rot={38} s={1.4} />
				</Frozen>
				<Hero x={hx} y={990} s={1.42} pose={walking ? walk(f / 30, 0.9) : f > B.s(1) + 30 ? {...P_EXPLAIN2, armL: [-120, -40]} : P_STAND} flip={walking} turn={walking ? 0.4 : 0.2} expr={walking ? 'content' : 'grin'} f={f} blink={blinkAt(f, 1)} />
				{/* waving at mom */}
				{f > B.s(1) + 30 ? <SoundText f={f} at={B.s(1) + 34} x={560} y={500} text="HELLO-O?" size={44} life={60} /> : null}
			</g>
			<BigText x={960} y={170} text="100X FASTER" size={130} color={SPEED_C['100']} k={pop(f, B.w('hundred'), 10)} rot={-3} />
			<Caption f={f} at={B.w('everything')} text="...THAN EVERYTHING ELSE ON EARTH" y={300} size={52} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:15:02" />
			<Grade tint="#b0c4ff" tintA={0.08} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- hook3: 45 seconds
export const Hook3: ShotFC = ({f}) => {
	const B = beats('hook3');
	const sec = Math.max(0, 45 - Math.floor(f / 30));
	const save = B.s(1) + 18;
	const grab = ramp(f, save, 24);
	return (
		<g>
			<g transform={cam(1250, 700, 1.32)}>
				<FrozenKitchen f={f} />
				{f < save ? (
					<Frozen>
						<Glass x={1430} y={823} rot={38} s={1.4} />
					</Frozen>
				) : (
					<g transform={`translate(${lerp(1430, 1150, grab)},${lerp(823, 710, grab)}) scale(1.4)`}>
						<MilkGlass rot={lerp(38, 0, grab)} fill={0.75} />
						{grab > 0.98 ? <Sparkle x={50} y={-70} s={1.2} /> : null}
					</g>
				)}
				{f < save ? (
					<Hero x={1610} y={985} s={1.42} pose={P_HANDSHIPS} flip expr={f < B.s(1) ? 'content' : 'grin'} f={f} blink={blinkAt(f, 3)} turn={-0.4} lookX={-1} />
				) : (
					<Hero x={lerp(1610, 1420, grab)} y={985} s={1.42} pose={mixP(P_HANDSHIPS, P_REACH, grab)} flip expr="smile" f={f} blink={blinkAt(f, 3)} />
				)}
			</g>
			<g transform={`translate(1560,190) scale(${pop(f, 10, 10)})`}>
				<rect x={-200} y={-80} width={400} height={160} rx={30} fill="#141428" opacity={0.85} stroke={SPEED_C['100']} strokeWidth={6} />
				<text x={0} y={36} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={104} fill="#fff">
					0:{String(sec).padStart(2, '0')}
				</text>
				<text x={0} y={120} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">
					UNTIL SPLASH
				</text>
			</g>
			<BigText x={560} y={200} text="PLENTY OF TIME." size={84} color="#ffd23f" k={pop(f, B.s(1), 10)} rot={-3} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:15:02" />
			<Grade tint="#b0c4ff" tintA={0.08} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- hook4: host explains the premise
export const Hook4: ShotFC = ({f}) => {
	const B = beats('hook4');
	const stage = f < B.s(1) ? '1' : f < B.s(2) ? '2' : f < B.s(3) ? '0.5' : '100';
	const prev = f < B.s(1) ? '1' : f < B.s(2) ? '1' : f < B.s(3) ? '2' : '0.5';
	const at = f < B.s(1) ? 0 : f < B.s(2) ? B.s(1) : f < B.s(3) ? B.s(2) : B.s(3);
	const a = lerp(dialAngle(speedIdx(prev)), dialAngle(speedIdx(stage)), ramp(f, at, 14));
	const doom = ramp(f, B.s(6), 20);
	const sp = stage;
	const hx = keys(f, [[0, 620], [B.s(4) - 10, 620], [B.s(4) + 20, 960]]);
	const cheer = f > B.s(4) && f < B.s(6);
	const [sx, sy] = shake(f, B.s(6) + 6, 18, 14);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<Studio f={f} sp={doom > 0.5 ? '100' : sp} c1={doom > 0.5 ? '#3a1020' : undefined} />
			{/* dial on a pedestal */}
			<g transform={`translate(${lerp(1300, 1560, ramp(f, B.s(4) - 10, 30))},520) scale(${lerp(1.9, 1.2, ramp(f, B.s(4) - 10, 30))})`}>
				<Dial a={a + kick(f, B.s(6) + 6, 8)} glowK={0.8} f={f} active={f > B.s(1) ? sp : undefined} />
			</g>
			{/* ghosts for the speed of each stage */}
			{f > B.s(1) && f < B.s(2) ? (
				<Ghost n={3} dx={50} o={0.25}>
					<Hero x={hx} y={1060} s={1.8} pose={run(f / 10, 0.9)} expr="grin" f={f} turn={0.5} wind={0.6} />
				</Ghost>
			) : f > B.s(2) && f < B.s(3) ? (
				<Hero x={hx} y={1060} s={1.8} pose={walk(f / 90, 0.6)} expr="tired" f={f} turn={0.4} />
			) : (
				<Host f={f} id="hook4" x={hx} y={1060} s={1.8} pose={cheer ? P_CHEER : doom > 0.3 ? P_FACEPALM : f < B.s(1) ? P_EXPLAIN : P_STAND} expr={doom > 0.3 ? 'worried' : cheer ? 'grin' : 'talk'} wind={f > B.s(3) && f < B.s(4) ? 1 : 0} />
			)}
			{f > B.s(3) && f < B.s(4) ? <Wind f={f} k={1} /> : null}
			<BigText x={620} y={200} text="EVERY MORNING" size={80} color="#fff" k={span(f, B.s(0) + 10, B.s(1) - 4)} />
			<BigText x={620} y={200} text="2X FASTER" size={110} color={SPEED_C['2']} k={span(f, B.s(1), B.s(2) - 4)} rot={-2} />
			<BigText x={620} y={200} text="0.5X SLOWER" size={110} color={SPEED_C['0.5']} k={span(f, B.s(2), B.s(3) - 4)} rot={2} />
			<BigText x={620} y={200} text="100X FASTER!" size={120} color={SPEED_C['100']} k={span(f, B.s(3), B.s(4) - 4)} rot={-3} />
			<BigText x={960} y={190} text="A SUPERPOWER?" size={110} color="#ffd23f" k={span(f, B.s(4), B.s(6) - 4)} />
			<BigText x={960} y={190} text="IT ALMOST RUINS MY LIFE." size={90} color="#ff6b6b" k={pop(f, B.s(6) + 6, 8)} rot={-2} />
			{/* doom cracks */}
			{doom > 0 ? (
				<g opacity={doom} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round">
					<path d="M1560,520 L1700,420 L1760,450 L1880,340" />
					<path d="M1560,520 L1430,640 L1450,700 L1360,820" />
					<path d="M1560,520 L1640,660 L1720,680" />
				</g>
			) : null}
			{doom > 0 ? <Fill c="#ff2244" a={0.12 * doom} /> : null}
			<Grade tint={SPEED_C[sp]} tintA={0.08} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- title card
export const Title: ShotFC = ({f}) => {
	const B = beats('title');
	const spin = f * 9;
	return (
		<g>
			<rect x={0} y={0} width={1920} height={1080} fill={vert('#1b1d4e', '#0b0b1e')} />
			<g transform={`translate(960,560) rotate(${f * 0.5})`} opacity={0.25}>
				{Array.from({length: 24}).map((_, i) => (
					<path key={i} d="M0,0 L-60,-1300 L60,-1300Z" fill={['#5a8cff', '#3ec1d5', '#7bd36a', '#ffb627', '#b06bff', '#ff4d5a'][i % 6]} transform={`rotate(${i * 15})`} />
				))}
			</g>
			<g transform={`translate(960,640) scale(${1.7 * pop(f, 0, 12)})`}>
				<Dial a={Math.sin(spin / 60) * 130} glowK={1} f={f} />
			</g>
			<BigText x={960} y={200} text="WHAT IF YOU COULD" size={100} color="#ffffff" k={pop(f, B.s(1), 10)} />
			<BigText x={960} y={350} text="CHOOSE YOUR SPEED" size={150} color="#ffd23f" k={pop(f, B.w('choose'), 10)} rot={-2} />
			<BigText x={960} y={1010} text="EVERY MORNING?" size={100} color="#ffffff" k={pop(f, B.w('morning'), 10)} rot={1} />
			<Hero x={1660} y={1080} s={1.3} pose={P_LOOKUP} expr="smile" f={f} lookY={-1} lookX={-1} turn={-0.4} blink={blinkAt(f, 4)} />
			<Grade tint="#ffd23f" tintA={0.06} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- dial1: Monday, waking up, the dial appears
export const Dial1: ShotFC = ({f}) => {
	const B = beats('dial1');
	const up = ramp(f, B.s(1) + 30, 26);
	const zoom = ramp(f, B.s(2) - 20, 30);
	const z = lerp(1.0, 4.2, zoom);
	const cx = lerp(960, 1348, zoom);
	const cy = lerp(620, 660, zoom);
	return (
		<g>
			<g transform={cam(cx, cy, z)}>
				<Bedroom f={f} dawn dialA={dialAngle(2)} dialGlow={0.3 + zoom * 0.7} clock={[7, 0]} ring={span(f, B.s(1), B.s(1) + 30) * 1} />
				{/* the hero in bed */}
				<Hero x={lerp(740, 830, up)} y={lerp(830, 860, up)} s={1.1} pose={up < 0.5 ? {...P_SIT, armL: [-20, 20], armR: [20, -20]} : {...P_SIT, armR: [100, 60]}} expr={up < 0.3 ? 'sleep' : zoom > 0.1 ? 'shock' : 'dazed'} lookX={1} f={f} rot={lerp(-70, 0, up)} noShadow />
				<path d={`M${560},${740 - up * 10} Q760,${700} 1000,${730} L1000,805 Q760,830 540,800Z`} fill={lit('#ffb627')} stroke={INK} strokeWidth={5} />
				{f < B.s(1) + 30 ? <SoundText f={f} at={20} x={720} y={640} text="z z z" size={36} life={80} /> : null}
				{zoom > 0.6 ? (
					<g transform="translate(1348,655)">
						<Sparkle x={-40} y={-40} s={0.25 + 0.05 * Math.sin(f / 4)} />
						<Sparkle x={44} y={-20} s={0.18} />
					</g>
				) : null}
				{/* sticky note */}
				{f > B.s(5) ? (
					<g transform={`translate(1360,${lerp(560, 640, easeOut((f - B.s(5)) / 12))}) scale(${0.18 * pop(f, B.s(5), 10)}) rotate(-6)`}>
						<StickyNote text={['CHOOSE YOUR', 'SPEED.', 'resets at midnight']} />
					</g>
				) : null}
			</g>
			<g transform={`translate(1640,240) scale(${span(f, B.s(0), B.s(1) + 20) * 0.9})`}>
				<Calendar label="MON" sub="DAY 1" />
			</g>
			<Chip f={f} at={B.s(3)} out={B.s(5)} x={430} y={860} text="NO BOX" c="#ff6b6b" />
			<Chip f={f} at={B.s(4)} out={B.s(5)} x={430} y={960} text="NO INSTRUCTIONS" c="#ff6b6b" />
			<BigText x={960} y={170} text="A DIAL." size={120} color="#ffd23f" k={span(f, B.s(2), B.s(3) + 10)} />
			<Grade tint="#ffb36b" tintA={0.08} vig={0.45} />
		</g>
	);
};

// ---------------------------------------------------------------- dial2: the sticky note
export const Dial2: ShotFC = ({f}) => {
	const B = beats('dial2');
	return (
		<g>
			<rect x={0} y={0} width={1920} height={1080} fill={vert('#ffd9b0', '#e0a070')} />
			<circle cx={960} cy={520} r={600} fill={glow('#fff3c0', 0.6)} />
			<g transform={`translate(960,560) scale(${lerp(2.6, 2.9, ramp(f, 0, B.dur))}) rotate(${-4 + Math.sin(f / 30)})`}>
				<StickyNote text={['CHOOSE YOUR', 'SPEED.', '']} />
				{f > B.s(1) ? (
					<text x={0} y={70} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill="#e63946" opacity={clamp((f - B.s(1)) / 8)}>
						resets at midnight
					</text>
				) : null}
			</g>
			<g transform={`translate(1600,860) scale(${pop(f, B.s(1), 10) * 1.2})`}>
				<AlarmClock hh={12} mm={0} f={f} />
			</g>
			<Grade tint="#ffb36b" tintA={0.06} vig={0.4} />
		</g>
	);
};

// ---------------------------------------------------------------- rules (host)
const RuleCard: React.FC<{f: number; at: number; n: number; title: string; x: number; children: React.ReactNode; dim?: boolean}> = ({f, at, n, title, x, children, dim}) => {
	const k = pop(f, at, 10);
	if (k <= 0.01) return null;
	return (
		<g transform={`translate(${x},440) scale(${k}) rotate(${(n - 2) * 2})`} opacity={dim ? 0.55 : 1}>
			<rect x={-230} y={-250} width={460} height={500} rx={30} fill="#fffdf6" stroke={INK} strokeWidth={6} filter="url(#drop)" />
			<circle cx={-180} cy={-200} r={44} fill={ball('#ffd23f')} stroke={INK} strokeWidth={5} />
			<text x={-180} y={-184} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={50} fill={INK}>
				{n}
			</text>
			<g transform="translate(0,-10)">{children}</g>
			<text x={0} y={210} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={38} fill={INK}>
				{title}
			</text>
		</g>
	);
};
export const Rules: ShotFC = ({f}) => {
	const B = beats('rules');
	const active = f < B.s(2) ? 1 : f < B.s(3) ? 2 : 3;
	const hostX = f < B.s(1) ? 960 : 1720;
	const hx = keys(f, [[0, 960], [B.s(1) - 6, 960], [B.s(1) + 14, 1745]]);
	const me = f > B.s(4);
	return (
		<g>
			<Studio f={f} sp="2" />
			<BigText x={960} y={160} text="THE RULES" size={120} color="#ffd23f" k={span(f, B.s(0) + 10, B.s(1) + 10)} />
			{f > B.s(1) - 4 ? (
				<g transform="translate(-130,40)">
					<RuleCard f={f} at={B.s(1)} n={1} title="IT CHANGES ME" x={420} dim={active !== 1}>
						<circle r={90} cy={-20} fill={glow('#ffb627', 0.8)} />
						<Hero x={0} y={110} s={0.6} expr="grin" headOnly={false} pose={P_STAND} />
						<text x={0} y={150} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#888">
							not the world
						</text>
					</RuleCard>
					<RuleCard f={f} at={B.s(2)} n={2} title="STUCK TILL MIDNIGHT" x={920} dim={active !== 2}>
						<g transform="scale(1.3)">
							<AlarmClock hh={12} mm={0} f={f} />
						</g>
						<path d="M-60,60 L60,60 L60,140 L-60,140Z" fill={lit('#ffd23f')} stroke={INK} strokeWidth={5} transform="translate(80,-20) scale(0.6)" />
						<path d="M-36,60 L-36,20 Q0,-20 36,20 L36,60" fill="none" stroke={INK} strokeWidth={8} transform="translate(80,-20) scale(0.6)" />
					</RuleCard>
					<RuleCard f={f} at={B.s(3)} n={3} title="ONLY I SEE IT" x={1420} dim={active !== 3}>
						<g transform="translate(0,-10)">
							<path d="M-110,0 Q0,-90 110,0 Q0,90 -110,0Z" fill="#fff" stroke={INK} strokeWidth={6} />
							<circle r={36} fill={ball('#5a8cff')} stroke={INK} strokeWidth={4} />
							<circle r={14} fill={INK} />
						</g>
						<g transform="translate(0,-10) scale(0.5)" opacity={0.25}>
							<Dial a={dialAngle(3)} glowK={0} labels={false} />
						</g>
					</RuleCard>
				</g>
			) : null}
			<Host f={f} id="rules" x={hx} y={1070} s={f < B.s(1) ? 1.8 : 1.35} pose={me ? {...P_POINT, armR: [150, 130]} : f < B.s(1) ? P_THINK : P_EXPLAIN2} flip={f >= B.s(1)} expr={me ? 'grin' : 'talk'} turn={f < B.s(1) ? 0 : -0.3} />
			<BigText x={hostX - 40} y={560} text="JUST ME." size={70} color="#ffd23f" k={pop(f, B.s(4), 8)} rot={-4} />
			<Grade tint="#ffb627" tintA={0.06} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- rules2: turning the dial to 2
export const Rules2: ShotFC = ({f}) => {
	const B = beats('rules2');
	const t = ramp(f, 12, 18);
	return (
		<g>
			<g transform={cam(1280, 660, 2.3)}>
				<Bedroom f={f} dialA={lerp(dialAngle(2), dialAngle(3), t)} dialActive={t > 0.9 ? '2' : undefined} dialGlow={0.4 + t} clock={[6, 59]} />
				<Hero x={1150} y={985} s={1.35} pose={{...P_STAND, armR: [lerp(60, 72, t), lerp(40, 20, t)], handR: 'fist'}} expr={t > 0.9 ? 'grin' : 'determined'} lookX={1} lookY={0.5} turn={0.5} f={f} blink={blinkAt(f, 2)} />
				{t > 0.9 ? <Sparkle x={1350} y={600} s={0.6} /> : null}
			</g>
			<BigText x={960} y={170} text="START SMALL." size={100} color="#fff" k={pop(f, 4, 10)} />
			<Grade tint="#ffb627" tintA={0.08 + t * 0.06} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- Monday title
export const Mon1: ShotFC = ({f}) => {
	const B = beats('mon1');
	return <DayCard f={f} day="MONDAY" from="1" to="2" dur={B.dur} />;
};

// ---------------------------------------------------------------- mon1b: everything feels lazy, deep alarm
export const Mon1b: ShotFC = ({f}) => {
	const B = beats('mon1b');
	const ring = f > B.s(2) + 40;
	const lazy = pop(f, B.s(1), 14);
	return (
		<g>
			<g transform={cam(lerp(1000, 1180, ramp(f, B.s(2), 40)), 620, lerp(1.1, 1.5, ramp(f, B.s(2), 40)))}>
				{/* the world's motion is slow: curtains / motes at half rate */}
				<Bedroom f={f * 0.5} dialA={dialAngle(3)} dialActive="2" dialGlow={0.6} clock={[7, 0]} ring={ring ? 0.35 : 0} />
				<Hero x={1000} y={985} s={1.45} pose={ring ? {...P_STAND, armL: [-150, -160], armR: [150, 160]} : breathe(f * 2, P_HANDSHIPS)} expr={ring ? 'squint' : f > B.s(1) ? 'think' : 'grin'} f={f * 2} blink={blinkAt(f * 2, 1)} turn={ring ? 0.3 : 0} lookX={ring ? 1 : 0} />
				{ring ? (
					<g>
						{[0, 1, 2, 3].map((i) => (
							<SoundText key={i} f={f} at={B.s(2) + 44 + i * 20} x={1210 + i * 18} y={560} text={['BRRRRR', 'RRRRNG', 'BWOOOM', 'RRRNG'][i]} size={44} c="#c9a0ff" drift={1.4} life={70} />
						))}
					</g>
				) : null}
			</g>
			{/* "lazy" droops */}
			{lazy > 0.01 ? (
				<g transform={`translate(560,200) scale(${lazy})`}>
					{'lazy...'.split('').map((ch, i) => (
						<BigText key={i} x={i * 70 - 200} y={Math.max(0, (f - B.s(1) - i * 4) * 1.2) * (i > 1 ? 0.5 : 0.2)} text={ch} size={100} color="#ffb627" rot={Math.min(40, (f - B.s(1)) * 0.3 * i)} />
					))}
				</g>
			) : null}
			{ring ? <Wave x={1240} y={300} w={560} amp={60} cyc={1.5} c="#c9a0ff" ph={f / 20} /> : null}
			<Badge f={f} day="MONDAY" sp="2" time="7:00" />
			<SpeedGrade sp="2" a={0.12} />
		</g>
	);
};

// ---------------------------------------------------------------- mon2: speed routine montage
export const Mon2: ShotFC = ({f}) => {
	const B = beats('mon2');
	const part = f < B.s(1) - 4 ? 0 : f < B.s(2) - 4 ? 1 : 2;
	const timer = (label: string, at: number, c: string) => (
		<g transform={`translate(1600,200) scale(${pop(f, at, 10)})`}>
			<circle r={110} fill={ball('#ffffff')} stroke={INK} strokeWidth={8} />
			<path d={`M0,0 L${Math.sin(((f - at) * 24 * Math.PI) / 180) * 80},${-Math.cos(((f - at) * 24 * Math.PI) / 180) * 80}`} stroke="#e63946" strokeWidth={10} strokeLinecap="round" />
			<rect x={-20} y={-140} width={40} height={30} rx={6} fill={lit('#888')} stroke={INK} strokeWidth={4} />
			<BigText x={0} y={180} text={label} size={64} color={c} />
		</g>
	);
	return (
		<g>
			{part === 0 ? (
				<g>
					<g transform={cam(960, 560, 1.25)}>
						<Bathroom f={f} />
						<Ghost n={3} dx={14} o={0.25}>
							<Hero x={960} y={1010} s={1.5} pose={{...P_STAND, armR: [150 + Math.sin(f * 2.2) * 20, 160]}} expr="squint" f={f} holdR={<Toothbrush rot={90 + Math.sin(f * 2.2) * 30} />} />
						</Ghost>
						{[0, 1, 2, 3, 4].map((i) => (
							<circle key={i} cx={1000 + Math.sin(f / 2 + i) * 40} cy={500 - ((f * 3 + i * 30) % 120)} r={8 + i * 2} fill="#ffffff" opacity={0.8} stroke="#b8d8ec" strokeWidth={2} />
						))}
					</g>
					{timer('1 MIN', 10, '#5fb4ff')}
				</g>
			) : part === 1 ? (
				<g>
					<g transform={cam(860, 560, 1.2)}>
						<Bathroom f={f * 3} steam={0.6} />
						<Hero x={420} y={1010} s={1.5} pose={{...P_STAND, armL: [-150, -170], armR: [150, 170]}} expr="laugh" f={f} headOnly={false} />
						<path d="M120,104 L720,104 L720,960 L120,960Z" fill={vert('#ffd23f', '#ff9f40')} opacity={0.0} />
						{Array.from({length: 26}).map((_, i) => (
							<path key={i} d={`M${200 + (i % 13) * 40},${220 + ((f * 30 + i * 70) % 700)} l-6,30`} stroke="#9fd8ff" strokeWidth={5} strokeLinecap="round" />
						))}
					</g>
					{timer('3 MIN', B.s(1), '#3ec1d5')}
				</g>
			) : (
				<g>
					<g transform={cam(1000, 640, 1.2)}>
						<Kitchen f={f} table={false} />
						<Hero x={1000} y={985} s={1.45} pose={{...P_SIT, bob: 30, armR: [120 + Math.sin(f * 1.6) * 30, 150], armL: [-40, -80]}} expr={Math.sin(f * 1.6) > 0 ? 'laugh' : 'content'} f={f} />
						<g transform="translate(1000,780)">
							<Table w={760} />
							<g transform="translate(-100,-14)">
								<Plate food="pancake" s={1.1} />
							</g>
							<g transform="translate(220,-60)">
								<AlarmClock ring={1} f={f} />
							</g>
						</g>
						<SoundText f={f} at={B.s(2) + 20} x={1240} y={640} text="RIIIING" size={40} c="#c9a0ff" life={60} />
					</g>
					<Chip f={f} at={B.w('before')} x={960} y={960} text="ALARM: STILL RINGING" c="#ffb627" />
				</g>
			)}
			<Badge f={f} day="MONDAY" sp="2" time={part === 0 ? '7:00' : part === 1 ? '7:01' : '7:04'} />
			<SpeedGrade sp="2" a={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- mon3: mom in slow motion / you in fast-forward
export const Mon3: ShotFC = ({f}) => {
	const B = beats('mon3');
	const pov = f > B.s(3) - 4;
	if (!pov) {
		const mx = keys(f, [[0, -200], [B.s(1), 300], [B.s(3), 420]]);
		const under = ramp(f, B.s(2), 20);
		return (
			<g>
				<g transform={cam(800, 640, 1.15)}>
					<Kitchen f={f * 0.5} table={false} />
					<Hero x={mx} y={985} s={1.42} look={MOM} pose={f < B.s(1) ? walk(f / 120, 0.6) : {...P_EXPLAIN, armR: [100, 110]}} expr={f > B.s(1) ? 'smile' : 'content'} talk={f > B.s(1) && f < B.s(2) ? 0.4 + 0.4 * Math.sin(f / 9) : 0} f={f * 0.5} turn={0.4} />
					<Hero x={1180} y={985} s={1.42} pose={breathe(f * 2, f > B.s(2) ? P_THINK : P_HANDSHIPS)} expr={f > B.s(2) ? 'squint' : 'grin'} flip turn={-0.3} f={f * 2} blink={blinkAt(f * 2, 2)} />
					<g transform="translate(1000,780)">
						<Table w={760} />
					</g>
					{f > B.s(1) + 4 ? (
						<Bubble x={520} y={420} w={520} h={150} k={pop(f, B.s(1) + 4, 14)} tail={[-80, 110]}>
							<text y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={INK} transform={`scale(${1 + 0.06 * Math.sin(f / 14)},1)`}>
								Gooood moorniing, sweeetie...
							</text>
						</Bubble>
					) : null}
					{under > 0 ? (
						<g opacity={under}>
							{Array.from({length: 18}).map((_, i) => (
								<circle key={i} cx={200 + rnd(i) * 1400} cy={1000 - ((f * (1 + rnd(i + 2)) * 2 + rnd(i + 5) * 900) % 900)} r={6 + rnd(i + 1) * 16} fill="none" stroke="#bfe6ff" strokeWidth={3} />
							))}
						</g>
					) : null}
				</g>
				{under > 0 ? <Fill c="#2f8fcf" a={0.2 * under} /> : null}
				<Caption f={f} at={B.s(2)} text="(EVERYONE SOUNDS UNDERWATER)" y={980} size={50} color="#bfe6ff" />
				<Badge f={f} day="MONDAY" sp="2" time="7:05" />
				<SpeedGrade sp="2" a={0.08} />
			</g>
		);
	}
	// mom's POV: you are a blur
	const g = f - B.s(3);
	const zx = keys(g, [[0, 1500], [B.s(4) - B.s(3), 1300], [B.s(4) - B.s(3) + 30, -400]]);
	return (
		<g>
			<g transform={cam(900, 640, 1.15)}>
				<Kitchen f={f} table={false} />
				<Hero x={420} y={985} s={1.42} look={MOM} pose={{...P_EXPLAIN, armR: [100, 110]}} expr={g > 60 ? 'shock' : 'smile'} f={f} turn={0.4} wind={ramp(g, B.s(4) - B.s(3) + 10, 10) * (1 - ramp(g, B.s(4) - B.s(3) + 40, 20))} />
				<Ghost n={6} dx={-90} o={0.22}>
					<Hero x={zx} y={985} s={1.42} pose={run(f / 6, 1)} flip expr="grin" f={f} blur={1} wind={1} />
				</Ghost>
				<g transform="translate(1000,780)">
					<Table w={760} />
				</g>
				{g > B.s(4) - B.s(3) ? <SpeedLines f={f} amount={0.6} /> : null}
				{g > B.s(4) - B.s(3) - 2 ? (
					<Bubble x={1180} y={420} w={480} h={90} k={pop(f, B.s(4), 4)} tail={[60, 100]}>
						<text y={10} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill={INK}>
							mornin'momloveyoubye!
						</text>
					</Bubble>
				) : null}
			</g>
			<BigText x={960} y={170} text="MOM'S VIEW" size={70} color="#ffffff" k={pop(f, B.s(3), 8)} />
			<SpeedGrade sp="1" a={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- mon4: thinking faster (host + brain)
const Brain: React.FC<{f: number; spin: number; s?: number}> = ({f, spin, s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M-120,40 C-170,20 -170,-60 -120,-80 C-120,-140 -40,-150 -10,-120 C20,-160 110,-150 120,-90 C180,-70 180,20 130,40 C120,90 50,100 20,80 C-10,110 -100,100 -120,40Z" fill={ball('#ff9fb2')} stroke={INK} strokeWidth={6} />
		<path d="M-80,-60 q20,30 0,60 M0,-110 q-20,50 10,100 M70,-80 q-20,40 10,80" stroke={line('#ff9fb2')} strokeWidth={5} fill="none" strokeLinecap="round" />
		{[
			[-60, -10, 40, 1],
			[40, -30, 34, -1],
			[30, 50, 24, 1],
		].map(([x, y, r, d], i) => (
			<g key={i} transform={`translate(${x},${y}) rotate(${spin * d * (60 / r)})`}>
				{Array.from({length: 8}).map((_, j) => (
					<rect key={j} x={-7} y={-r - 10} width={14} height={18} fill="#ffd23f" stroke={INK} strokeWidth={3} transform={`rotate(${j * 45})`} />
				))}
				<circle r={r} fill={ball('#ffd23f')} stroke={INK} strokeWidth={4} />
				<circle r={r * 0.35} fill="#fff6d0" stroke={INK} strokeWidth={3} />
			</g>
		))}
	</g>
);
export const Mon4: ShotFC = ({f}) => {
	const B = beats('mon4');
	const fast = ramp(f, B.s(2), 10);
	const fly = pop(f, B.s(3) + 10, 12);
	return (
		<g>
			<Studio f={f} sp="2" />
			<Host f={f} id="mon4" x={560} y={1070} s={1.8} pose={f > B.s(3) ? P_POINT : f > B.s(1) ? P_THINK : P_EXPLAIN} expr={f > B.s(2) && f < B.s(3) ? 'grin' : 'talk'} turn={0.3} />
			<g transform={`translate(1300,460) scale(${pop(f, B.s(1), 12) * (1 - fly * 0.4)})`}>
				<Brain f={f} spin={f * (2 + fast * 10)} s={1.5} />
				{fast > 0 ? (
					<g opacity={fast}>
						{[0, 1, 2, 3, 4, 5].map((i) => (
							<path key={i} d={`M${200 + i * 6},${-120 + i * 50} l90,0`} stroke="#ffd23f" strokeWidth={8} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(f + i)} />
						))}
						<BigText x={0} y={-230} text="2X THOUGHTS" size={64} color="#ffd23f" k={pop(f, B.s(2), 10)} />
					</g>
				) : null}
			</g>
			{fly > 0.01 ? (
				<g transform={`translate(1500,${800 + Math.sin(f / 4) * 10}) scale(${fly * 1.3})`}>
					<Fly wing={f} />
				</g>
			) : null}
			<BigText x={1300} y={160} text="THE COOL PART" size={86} color="#ffffff" k={span(f, B.s(0), B.s(1) - 4)} />
			<SpeedGrade sp="2" a={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- mon4b: the housefly
export const Mon4b: ShotFC = ({f}) => {
	const B = beats('mon4b');
	const swat = f > B.s(1) - 10;
	const handY = swat ? lerp(-260, 330, clamp((f - B.s(1) + 10) / (B.s(2) + 70 - B.s(1)))) : -400;
	const dodge = ramp(f, B.s(2) + 30, 40);
	return (
		<g>
			<g transform={cam(960, 600, 1)}>
				<Kitchen f={f} table={false} />
				<g transform="translate(960,780)">
					<Table w={1200} cloth="#ffeaa0" />
				</g>
			</g>
			<Fill c="#000" a={0.08} />
			{/* the fly, big */}
			<g transform={`translate(${lerp(900, 1380, dodge)},${660 - dodge * 160}) scale(2.6) rotate(${dodge * 20})`}>
				<Fly wing={f} eyesGlow={pop(f, 20, 10)} />
			</g>
			{/* huge hand descending in slow motion */}
			<g transform={`translate(840,${handY}) rotate(8)`} filter={swat ? undefined : 'none'}>
				<path d="M-170,-400 L170,-400 L190,40 Q200,160 120,200 L-120,200 Q-210,160 -190,40Z" fill={lit(NARRATOR.skin)} stroke={INK} strokeWidth={8} />
				{[-120, -50, 20, 90].map((x) => (
					<rect key={x} x={x} y={140} width={56} height={150} rx={28} fill={lit(NARRATOR.skin)} stroke={INK} strokeWidth={6} />
				))}
			</g>
			<Fact f={f} at={B.w('four')} out={B.s(1) - 4} big="4X SLOWER" sub="how a fly sees your world" x={1400} y={220} w={720} />
			<BigText x={960} y={160} text="SLOW... MOTION..." size={84} color="#ffffff" k={pop(f, B.s(2) + 10, 10)} />
			<Grade tint="#7bd36a" tintA={0.06} vig={0.55} />
		</g>
	);
};
