// Shots: Friday (100x) part 2: the rescue, hunger, loneliness, midnight.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {BigText, Grade, Sparkle, Sweat, Motes, Bubble, Flash, Impact, FocusLines, Heart, Note} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, blurId, mix} from '../lang/kit/paint';
import {Hero, INK, MOM, DAD, MAYA, LEO, KID_A, KID_B, KID_C, KIDBOY, GRANDMA, P_STAND, P_POINT, P_THINK, P_SHRUG, P_EXPLAIN, P_CHEER, P_SIT, P_LOOKUP, P_HANDSHIPS, P_REACH, P_FACEPALM, P_ARMSUP, walk, run, breathe, blinkAt, mixP} from './kit/Hero';
import {Truck, Car, Ball, Vending, Bench, WallClock, Calendar, Dog, Bird, Ghost, SPEED_C} from './kit/Props';
import {Street, Park} from './kit/Sets';
import {ShotFC, cam, shake, SpeedGrade, Badge, Host, Studio, Caption, Chip, Wind, SoundText, Panel, Fill, Fact, Frozen, Bars} from './shared';

const FG: React.FC = () => <Grade tint="#b0c4ff" tintA={0.08} vig={0.5} />;
// The rescue street: kid at the kerb with a ball, truck coming round the corner.
const RescueStreet: React.FC<{kidX?: number; kidY?: number; kidLift?: number; truckX?: number; truckF?: number; desat?: number; f?: number}> = ({kidX = 1060, kidY = 1000, kidLift = 0, truckX = 1900, truckF = 0, desat = 1, f = 0}) => (
	<Frozen k={desat}>
		<Street f={0} />
		<g transform={`translate(${truckX},1030)`}>
			<Truck flip f={truckF} moving={truckF > 0} />
		</g>
		<g transform={`translate(${kidX + 90},${kidY - 40})`}>
			<Ball r={26} c="#e63946" />
		</g>
	</Frozen>
);

// ---------------------------------------------------------------- fri5: I see it
export const Fri5: ShotFC = ({f}) => {
	const B = beats('fri5');
	const z = keys(f, [[0, 1.0], [B.s(1), 1.3], [B.s(2), 1.2]]);
	const cx = keys(f, [[0, 960], [B.s(1), 1050], [B.s(2), 1400]]);
	return (
		<g>
			<g transform={cam(cx, 700, z)}>
				<RescueStreet />
				<Frozen>
					<Hero x={1060} y={1000} s={0.95} look={KIDBOY} pose={{...walk(0.3, 1.2), lean: 6}} expr="grin" turn={0.5} />
				</Frozen>
				<Hero x={420} y={905} s={1.4} pose={f > B.s(0) + 10 ? {...P_POINT, armR: [100, 30]} : P_STAND} expr={f > B.s(2) ? 'shock' : 'serious'} turn={0.5} lookX={1} f={f} blink={blinkAt(f, 2)} />
			</g>
			{f > B.s(2) ? (
				<g>
					<FocusLines f={f} cx={1500} cy={700} amount={0.6} color="#ff4d5a" />
				</g>
			) : null}
			<BigText x={960} y={170} text="A KID." size={110} color="#ffffff" k={span(f, B.s(1), B.s(2) - 4)} />
			<BigText x={960} y={170} text="A TRUCK." size={130} color={SPEED_C['100']} k={pop(f, B.s(2), 8)} rot={-3} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:16:30" y={980} />
			<FG />
		</g>
	);
};

// ---------------------------------------------------------------- fri6: almost push... stop
export const Fri6: ShotFC = ({f}) => {
	const B = beats('fri6');
	const runT = ramp(f, B.s(1), 60);
	const stop = f > B.s(2) - 4;
	const imagine = f > B.s(3);
	return (
		<g>
			<g transform={cam(lerp(800, 1100, runT), 720, 1.35)}>
				<RescueStreet />
				<Frozen>
					<Hero x={1060} y={1000} s={0.95} look={KIDBOY} pose={{...walk(0.3, 1.2), lean: 6}} expr="grin" turn={0.5} />
				</Frozen>
				<Hero x={lerp(500, 930, runT)} y={1000} s={1.3} pose={stop ? {...P_STAND, armL: [-30, -60], armR: [80, 30], handR: 'open', lean: -8} : runT > 0 && runT < 1 ? run(f / 24) : P_STAND} expr={imagine ? 'worried' : stop ? 'shock' : 'determined'} turn={0.6} f={f} blink={blinkAt(f, 1)} />
			</g>
			{imagine ? (
				<Panel f={f} at={B.s(3) + 10} x={1460} y={330} w={620} h={420} rot={3}>
					<text y={-160} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={36} fill={INK}>
						GENTLE PUSH AT 100X =
					</text>
					<g transform="translate(-40,100) scale(0.55)">
						<Truck />
					</g>
					<Impact f={f} at={B.s(3) + 30} x={150} y={40} s={0.8} color="#ff4d5a" />
				</Panel>
			) : null}
			<BigText x={700} y={180} text="ALL THE TIME IN THE WORLD" size={70} color="#ffffff" k={span(f, B.s(0), B.s(1) + 20)} />
			<BigText x={700} y={180} text="...STOP." size={120} color={SPEED_C['100']} k={span(f, B.s(2), B.s(3) - 4)} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:16:31" y={980} />
			<FG />
		</g>
	);
};

// ---------------------------------------------------------------- fri7: lifting him one millimetre at a time
export const Fri7: ShotFC = ({f}) => {
	const B = beats('fri7');
	const lift = ramp(f, B.s(0), B.dur - 10);
	const mm = Math.floor(lift * 2000);
	const hours = lift * 3;
	return (
		<g>
			<g transform={cam(960, 760, 1.45)}>
				<RescueStreet truckX={1900} />
				<Hero x={900} y={1000} s={1.3} pose={{...P_REACH, armL: [80, 60], armR: [100, 70], lean: 14}} expr="determined" turn={0.5} f={f} blink={blinkAt(f, 2)} />
				<g transform={`translate(${lerp(1060, 880, lift)},${lerp(1000, 940, lift)})`}>
					<Hero x={0} y={0} s={0.95} look={KIDBOY} pose={{...walk(0.3, 1.2), lean: 6}} expr="grin" turn={0.5} noShadow />
				</g>
				<Sweat x={990} y={620} s={1.1} />
			</g>
			<g transform={`translate(1560,240) scale(${pop(f, B.s(2), 10)})`}>
				<rect x={-250} y={-90} width={500} height={180} rx={30} fill="#141428" opacity={0.88} stroke={SPEED_C['100']} strokeWidth={5} />
				<text y={-20} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#dfe3ff">
					MOVED: {mm} mm
				</text>
				<text y={50} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill="#fff">
					ME: {hours.toFixed(1)} HOURS
				</text>
			</g>
			<Chip f={f} at={B.s(4)} x={1560} y={420} text="EVERYONE ELSE: < 2 MIN" c="#7bd36a" />
			<BigText x={560} y={180} text="GENTLY." size={110} color="#ffffff" k={span(f, B.s(1), B.s(3))} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:16:31" y={980} />
			<FG />
		</g>
	);
};

// ---------------------------------------------------------------- fri7b: the kid never knows (time resumes briefly in a cutaway)
export const Fri7b: ShotFC = ({f}) => {
	const B = beats('fri7b');
	const tx = lerp(1900, -400, clamp(f / (B.dur * 0.7)));
	return (
		<g>
			<g transform={cam(960, 700, 1.1)}>
				<Street f={f} />
				<g transform={`translate(${tx},1030)`}>
					<Ghost n={4} dx={-120} o={0.2}>
						<Truck flip f={f} moving />
					</Ghost>
				</g>
				<Hero x={820} y={905} s={0.95} look={KIDBOY} pose={P_SHRUG} expr="dazed" f={f} turn={0.2} blink={blinkAt(f, 3)} />
				<g transform="translate(920,860)">
					<Ball r={26} c="#e63946" />
				</g>
			</g>
			<SoundText f={f} at={4} x={700} y={560} text="?" size={90} life={60} c="#ffd23f" />
			<Caption f={f} at={6} text="(HE NEVER EVEN KNOWS)" y={180} size={64} />
			<SpeedGrade sp="1" a={0.04} />
		</g>
	);
};

// ---------------------------------------------------------------- fri8: starving again; a month-long school day
export const Fri8: ShotFC = ({f}) => {
	const B = beats('fri8');
	const pages = Math.floor(clamp((f - B.s(3)) / 80) * 30);
	return (
		<g>
			<Studio f={f} sp="100" />
			<Host f={f} id="fri8" x={f > B.s(3) ? 520 : 960} y={1070} s={1.85} pose={f > B.s(1) && f < B.s(3) ? {...P_STAND, armL: [-30, 80], armR: [30, -80]} : P_EXPLAIN} expr={f > B.s(1) && f < B.s(3) ? 'tired' : 'talk'} />
			{f > B.s(1) && f < B.s(3) ? <SoundText f={f} at={B.s(1) + 4} x={1150} y={700} text="GRRROWL" size={60} c="#ff8a1f" life={60} /> : null}
			<BigText x={960} y={180} text="STARVING." size={120} color="#ff8a1f" k={span(f, B.s(1), B.s(3) - 4)} />
			<BigText x={1250} y={300} text="AGAIN." size={90} color="#ffffff" k={span(f, B.s(2), B.s(3) - 4)} rot={4} />
			{f > B.s(3) - 4 ? (
				<g>
					<g transform={`translate(1300,520) scale(${pop(f, B.s(3), 10) * 1.6})`}>
						<Calendar label={String(Math.max(1, pages))} sub="DAYS - ONE SCHOOL DAY" c={SPEED_C['100']} />
					</g>
					<BigText x={1300} y={190} text="1 DAY = 1 MONTH" size={90} color={SPEED_C['100']} k={pop(f, B.s(3) + 20, 10)} />
				</g>
			) : null}
			<SpeedGrade sp="100" a={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- fri8b: vending machine, bench nap, still 10:15
export const Fri8b: ShotFC = ({f}) => {
	const B = beats('fri8b');
	const part = f < B.s(1) - 4 ? 0 : f < B.s(2) - 4 ? 1 : 2;
	return (
		<g>
			<g transform={cam(part === 0 ? 1100 : 900, 680, 1.25)}>
				<Frozen>
					<Park f={0} />
				</Frozen>
				<g transform="translate(1300,1000) scale(1.05)">
					<Vending empty={part === 0 ? clamp(f / 60) : 1} />
				</g>
				<g transform="translate(800,985) scale(1.3)">
					<Bench />
				</g>
				{part === 0 ? (
					<Hero x={1100} y={995} s={1.35} pose={{...P_STAND, armR: [100 + Math.sin(f * 1.6) * 30, 150]}} expr={Math.sin(f * 1.6) > 0 ? 'laugh' : 'content'} turn={0.5} f={f} />
				) : (
					<Hero x={800} y={940} s={1.35} pose={{...P_SIT, bob: 40, armL: [10, 40], armR: [-10, -40]}} rot={part === 1 ? -70 : 0} expr={part === 1 ? 'sleep' : 'shock'} f={f} blink={part === 2 && blinkAt(f, 1)} />
				)}
				{part === 1 ? <SoundText f={f} at={B.s(1) + 6} x={700} y={640} text="z z z" size={50} life={60} /> : null}
				{part === 0
					? Array.from({length: 8}).map((_, i) => <path key={i} d="M-14,-20 L14,-20 L14,20 L-14,20Z" fill={['#ff6b6b', '#ffd23f', '#7bd36a'][i % 3]} stroke={INK} strokeWidth={2} transform={`translate(${1000 + i * 30},${1000 - (i % 3) * 10}) rotate(${i * 40})`} />)
					: null}
			</g>
			{part === 2 ? (
				<g transform={`translate(1500,300) scale(${pop(f, B.s(2), 10) * 1.4})`}>
					<WallClock hh={10} mm={15} />
					<BigText x={0} y={170} text="STILL 10:15" size={56} color="#ffffff" />
				</g>
			) : null}
			<Chip f={f} at={4} out={B.s(1) - 6} x={960} y={180} text="EVERYTHING IN THE MACHINE" c="#ffd23f" />
			<Badge f={f} day="FRIDAY" sp="100" time="10:15:59" y={980} />
			<FG />
		</g>
	);
};

// ---------------------------------------------------------------- fri9: chirp; only a dog notices
export const Fri9: ShotFC = ({f}) => {
	const B = beats('fri9');
	const yell = f > B.s(0) && f < B.s(2) + 10;
	const dog = f > B.s(2) - 4;
	return (
		<g>
			<g transform={cam(dog ? 1200 : 960, 700, dog ? 1.4 : 1.15)}>
				<Frozen>
					<Park f={0} />
					<Hero x={300} y={985} s={1.3} look={MOM} pose={P_STAND} expr="smile" turn={0.4} />
					<Hero x={560} y={985} s={1.3} look={DAD} pose={P_EXPLAIN} expr="talk" flip turn={-0.4} />
					<Hero x={1700} y={985} s={1.3} look={KID_C} pose={P_STAND} expr="neutral" flip turn={-0.3} />
				</Frozen>
				<Hero x={1000} y={985} s={1.4} pose={yell ? {...P_ARMSUP, armL: [-130, -30], armR: [130, 30]} : P_STAND} expr={yell ? 'shock' : 'sad'} talk={yell ? 0.9 : 0} f={f} blink={blinkAt(f, 2)} />
				<g transform={`translate(1350,990)`}>
					<Dog f={f} tilt={dog ? Math.sin(f / 10) : 0} ears={dog ? 1 : 0} />
				</g>
				{dog ? <SoundText f={f} at={B.s(2) + 20} x={1360} y={800} text="?" size={80} c="#ffd23f" life={80} /> : null}
			</g>
			{yell ? (
				<g>
					<SoundText f={f} at={B.s(1)} x={1080} y={360} text="chirp!" size={44} c="#ffffff" life={40} />
					<SoundText f={f} at={B.s(1) + 30} x={1020} y={330} text="chirp!" size={36} c="#ffffff" life={40} />
				</g>
			) : null}
			<BigText x={760} y={170} text="HELP!" size={130} color="#ffffff" k={span(f, B.s(0) + 10, B.s(1) - 4)} />
			<Caption f={f} at={B.s(1) + 60} out={B.s(2) - 4} text="(JUST A TINY CHIRP)" y={180} size={64} />
			<Badge f={f} day="FRIDAY" sp="100" time="10:16:40" y={980} />
			<FG />
		</g>
	);
};

// ---------------------------------------------------------------- fri9b: the loneliest speed
export const Fri9b: ShotFC = ({f}) => {
	const B = beats('fri9b');
	const z = lerp(1.0, 0.82, ramp(f, 0, B.dur));
	return (
		<g>
			<g transform={cam(960, 620, z)}>
				<Frozen>
					<Street f={0} />
					{Array.from({length: 10}).map((_, i) => (
						<Hero key={i} x={-300 + i * 280} y={905} s={1.1} look={[MOM, DAD, KID_A, LEO, MAYA, GRANDMA, KID_B, KID_C, DAD, MOM][i]} pose={i % 2 ? walk(0.3) : P_STAND} expr="neutral" flip={i % 3 === 0} turn={i % 2 ? 0.5 : -0.3} />
					))}
				</Frozen>
				<g transform="translate(960,1000)">
					<circle r={240} cy={-200} fill={glow('#ffffff', 0.25)} />
				</g>
				<Hero x={960} y={1000} s={1.3} pose={{...P_SIT, bob: 70, armL: [20, 60], armR: [-20, -60]}} expr="sad" f={f} blink={blinkAt(f, 1)} />
			</g>
			<Bars k={1} />
			<BigText x={960} y={220} text="THE LONELIEST SPEED" size={90} color="#ffffff" k={pop(f, B.w('loneliest') - 4, 12)} />
			<Grade tint="#5a8cff" tintA={0.1} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- fri10: midnight, the world comes back
export const Fri10: ShotFC = ({f}) => {
	const B = beats('fri10');
	const back = ramp(f, B.s(1) - 10, 30);
	const mv = f > B.s(1) - 10 ? f - B.s(1) + 10 : 0;
	return (
		<g>
			<g transform={cam(960, 620, 1.05)}>
				<Frozen k={1 - back}>
					<Street f={f} night lightsOn scroll={0} />
					<g transform={`translate(${-400 + mv * 14},1030)`}>
						<Car moving={mv > 0} f={f} c="#2f6fe0" />
					</g>
					<g transform={`translate(${2200 - mv * 10},1040)`}>
						<Car moving={mv > 0} f={f} c="#ffb627" flip />
					</g>
					{[0, 1, 2].map((i) => (
						<g key={i} transform={`translate(${300 + i * 500 + mv * 4},${200 + i * 40 - mv * 1})`}>
							<Bird f={mv > 0 ? f : 0} s={1} flap={mv > 0 ? undefined : 0.4} />
						</g>
					))}
					<Hero x={300 + mv * 1.5} y={905} s={1.15} look={MAYA} pose={mv > 0 ? walk(f / 30) : P_STAND} expr="laugh" turn={0.5} f={f} />
					<Hero x={1700 - mv * 1.5} y={905} s={1.15} look={LEO} pose={mv > 0 ? walk(f / 30) : P_STAND} expr="laugh" flip turn={-0.5} f={f} />
				</Frozen>
				<Hero x={960} y={910} s={1.35} pose={back > 0.5 ? P_ARMSUP : P_STAND} expr={back > 0.5 ? 'laugh' : 'tired'} f={f} blink={blinkAt(f, 1)} />
			</g>
			<g transform={`translate(1640,240) scale(${pop(f, B.s(0), 10)})`}>
				<rect x={-170} y={-60} width={340} height={120} rx={20} fill="#141428" opacity={0.88} />
				<text y={30} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={80} fill="#fff">
					00:00
				</text>
			</g>
			<SoundText f={f} at={B.s(2)} x={340} y={700} text="VROOM!" size={70} c="#ffd23f" life={70} />
			<SoundText f={f} at={B.s(3)} x={800} y={260} text="TWEET!" size={70} c="#5fb4ff" life={70} />
			<SoundText f={f} at={B.s(4)} x={1500} y={560} text="HA HA HA!" size={70} c="#ff9fb2" life={70} />
			<BigText x={760} y={170} text="MIDNIGHT." size={110} color="#ffffff" k={span(f, B.s(0) + 10, B.s(1) - 4)} />
			<SpeedGrade sp="1" a={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- fri10b: the best sound
export const Fri10b: ShotFC = ({f}) => {
	const B = beats('fri10b');
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.6, 1.75, ramp(f, 0, B.dur)))}>
				<Street f={f} night lightsOn scroll={f * 2} />
				<Hero x={960} y={910} s={1.35} pose={{...P_STAND, armL: [-20, -30], armR: [20, 30]}} expr={f > B.s(1) ? 'content' : 'relieved'} f={f} />
				{[0, 1, 2, 3].map((i) => (
					<g key={i} transform={`translate(${760 + i * 140},${460 - ((f * 1.4 + i * 30) % 120)})`} opacity={0.8}>
						<Note x={0} y={0} s={1.2} color={['#ffd23f', '#5fb4ff', '#ff9fb2', '#7bd36a'][i]} />
					</g>
				))}
			</g>
			<BigText x={960} y={200} text="THE BEST SOUND." size={100} color="#ffd23f" k={pop(f, B.s(1), 10)} />
			<Grade tint="#ffb36b" tintA={0.1} vig={0.55} />
		</g>
	);
};
