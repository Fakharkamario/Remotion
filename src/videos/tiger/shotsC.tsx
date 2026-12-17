// Shots: hunting school → deer colour vision → you vs Thunder → throwing → sweat → teamwork → food → the smell.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {Person, STAND, idle, blinkAt, walkPose, runPose} from '../lang/kit/Person';
import {BigText, Grade, FocusLines, Flash, Sparkle, Surprise, Sweat, INK, Card, Impact, SpeedLines} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, horiz, blurId, shade} from '../lang/kit/paint';
import {Tiger, TigerFace, NightEyes} from './kit/Tiger';
import {Jungle, TallGrass, Frame, Den, Trunk} from './kit/Jungle';
import {Deer, MangoTree, Mango, Rock, Hive, Meat, Burger, Wisps, Shadow} from './kit/Wild';
import {KID} from './kit/cast';
import {ShotFC, cam, Fact, NameTag, Hearts, shake, Bars} from './shared';

const Kid4 = 0.72;

// ---------------------------------------------------------------- hunt1: hunting school
export const Hunt1: ShotFC = ({f}) => {
	const B = beats('hunt1');
	const l1 = B.s(1);
	const steps = [B.s(2), B.s(3), B.s(4), B.s(5)];
	if (f < l1 - 4) {
		return (
			<g>
				<g transform={cam(960, 620, lerp(1.1, 1.0, f / l1))}>
					<Jungle f={f} tod="day" />
					<Tiger x={460} y={920} s={1.15} mode="sit" expr="calm" />
					<Tiger x={900} y={940} s={0.72} cub mode="sit" expr="wide" />
					<Tiger x={1200} y={945} s={0.6} cub mode="sit" expr="angry" />
					<Person x={1500} y={945} s={Kid4} look={KID} expr="grin" pose={idle(f, 1, {...STAND, armF: [150, 20]})} />
				</g>
				<Card x={960} y={190} w={880} h={200} k={pop(f, B.w('hunting'), 10)} rot={-2} color="#2f4a3a">
					<BigText x={0} y={30} text="HUNTING SCHOOL" size={100} color="#c8ff9a" />
				</Card>
				<Fact f={f} at={4} out={B.w('hunting') - 4} big="AGE 4" sub="time for school (jungle style)" x={960} y={190} w={620} />
				<Grade />
			</g>
		);
	}
	const g = f - l1;
	const creep = ramp(f, steps[2], steps[3] - steps[2]);
	const leap = ramp(f, steps[3], 18);
	const tx = lerp(300, 900, creep) + leap * 500;
	return (
		<g>
			<g transform={cam(960, 640, 1.05)}>
				<Jungle f={f} tod="day" meadow />
				<g transform={`translate(${lerp(1560, 1700, leap)},920)`}>
					<Deer f={f} s={0.85} eat={leap === 0} alert={leap > 0} run={leap > 0} phase={f / 10} />
				</g>
				{f > steps[1] ? <path d={`M1900,300 L1500,330`} stroke="#fff" strokeWidth={10} strokeDasharray="30 20" strokeDashoffset={f * 4} opacity={0.7} markerEnd="" /> : null}
				{f > steps[1] ? <BigText x={1700} y={270} text="WIND" size={44} color="#fff" /> : null}
				<Tiger x={tx} y={940 - Math.sin(leap * Math.PI) * 200} s={1.1} crouch={leap > 0 ? 0 : f > steps[0] ? 1 : 0.2} run={leap > 0 && leap < 1} phase={f / 20 + 0.2} walk={creep > 0 && creep < 1 ? 0.5 : 0} expr={leap > 0 ? 'angry' : 'calm'} mouth={leap > 0 ? 0.6 : 0} />
				<TallGrass f={f} y={1080} h={230} part={{x: tx, w: 200}} />
				{leap > 0.9 ? <Impact f={f} at={steps[3] + 16} x={1500} y={820} s={1.2} /> : null}
			</g>
			{['STAY LOW', 'STAY DOWNWIND', 'GET CLOSE...', 'EXPLODE!'].map((t, i) => (
				<g key={t} transform={`translate(${220},${170 + i * 100})`}>
					<BigText x={0} y={0} text={`${i + 1}. ${t}`} size={i === 3 ? 74 : 56} color={i === 3 ? '#ff6b3a' : '#fff'} anchor="start" k={pop(f, steps[i], 9)} />
				</g>
			))}
			<BigText x={1400} y={170} text="LESSON 1: AMBUSH" size={64} color="#c8ff9a" k={pop(g, 0, 10) * (1 - ramp(f, steps[0] - 4, 8))} />
			<Flash f={f} at={steps[3] + 16} len={6} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- hunt2: what a deer sees
export const Hunt2: ShotFC = ({f}) => {
	const B = beats('hunt2');
	const split = B.s(1);
	const green = B.s(4);
	const scene = (deer: boolean) => (
		<g>
			<Jungle f={f} tod="day" />
			<Tiger x={960} y={930} s={1.2} crouch={0.6} expr="calm" phase={f / 40} />
			<TallGrass f={f} y={1080} h={200} c="#7aa84a" />
			{deer ? <rect x={-200} y={-200} width={2400} height={1600} fill="#6a8a3a" opacity={0.25} style={{mixBlendMode: 'multiply'}} /> : null}
		</g>
	);
	const sk = ramp(f, split, 20);
	return (
		<g>
			<defs>
				<filter id="deerEyes" colorInterpolationFilters="sRGB">
					<feColorMatrix type="matrix" values="0.36 0.64 0 0 0  0.36 0.64 0 0 0  0 0.25 0.75 0 0  0 0 0 1 0" />
				</filter>
				<clipPath id="leftHalf">
					<rect x={0} y={0} width={lerp(1920, 960, sk)} height={1080} />
				</clipPath>
				<clipPath id="rightHalf">
					<rect x={lerp(1920, 960, sk)} y={0} width={960} height={1080} />
				</clipPath>
			</defs>
			<g clipPath="url(#leftHalf)">
				<g transform={cam(lerp(960, 1200, sk), 640, lerp(1.0, 1.1, sk))}>{scene(false)}</g>
			</g>
			{sk > 0 ? (
				<g clipPath="url(#rightHalf)">
					<g filter="url(#deerEyes)">
						<g transform={`translate(960,0)`}>
							<g transform={cam(lerp(960, 1200, sk), 640, 1.1)}>{scene(true)}</g>
						</g>
					</g>
				</g>
			) : null}
			{sk > 0 ? <rect x={lerp(1920, 960, sk) - 6} y={0} width={12} height={1080} fill="#fff" /> : null}
			<BigText x={960} y={170} text="ORANGE IN A GREEN JUNGLE?" size={80} color="#ffb627" k={span(f, 4, split - 4)} />
			{sk > 0.5 ? (
				<>
					<BigText x={480} y={150} text="YOUR EYES" size={70} color="#ffb627" k={pop(f, split + 10)} />
					<BigText x={1440} y={150} text="DEER EYES" size={70} color="#c8ff9a" k={pop(f, split + 20)} />
				</>
			) : null}
			<BigText x={1440} y={980} text="IT LOOKS GREEN!" size={84} color="#c8ff9a" k={pop(f, green, 10)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- hunt3: you vs Thunder
export const Hunt3: ShotFC = ({f}) => {
	const B = beats('hunt3');
	const race = B.s(3);
	if (f < race - 4) {
		const rows = [
			['CLAWS', B.s(1)],
			['FANGS', B.s(2)],
		] as [string, number][];
		return (
			<g>
				<g transform={cam(960, 620, 1.0)}>
					<Jungle f={f} tod="day" />
					<Tiger x={520} y={930} s={1.05} expr="calm" phase={0} />
					<Person x={1400} y={935} s={0.8} look={KID} expr={f > B.s(2) ? 'worried' : 'smile'} pose={idle(f, 1, {...STAND, armF: [80, 10]})} blink={blinkAt(f, 1)} />
				</g>
				<NameTag f={f} at={0} x={520} y={300} name="THUNDER" />
				<NameTag f={f} at={6} x={1400} y={400} name="YOU" color="#ff7aa8" />
				<BigText x={1400} y={190} text="PINK." size={110} color="#ffb3c8" k={pop(f, B.w('pink'), 10)} />
				{rows.map(([t, at], i) => (
					<g key={t} transform={`translate(960,${560 + i * 110})`}>
						<Card x={0} y={0} w={420} h={90} k={pop(f, at, 9)}>
							<text x={0} y={16} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={50} fill={INK}>
								{t}
							</text>
						</Card>
						<BigText x={-300} y={20} text="YES" size={56} color="#5fe04a" k={pop(f, at + 6)} />
						<BigText x={300} y={20} text="NO" size={56} color="#ff6b6b" k={pop(f, at + 10)} />
					</g>
				))}
				<Grade />
			</g>
		);
	}
	const g = f - race;
	const tx = lerp(200, 2600, ramp(g, 0, 50));
	const kx = lerp(-100, 1100, ramp(g, 10, B.dur - race));
	return (
		<g>
			<g transform={cam(960, 620, 1.0)}>
				<Jungle f={f} tod="day" scroll={g * 6} meadow />
				<Tiger x={tx} y={930} s={1.05} run phase={f / 8} expr="happy" />
				<Person x={kx} y={935} s={0.8} look={KID} expr={f > B.s(5) ? 'scream' : 'determined'} pose={runPose(f / 30, 2.4, 0.9)} />
				{g < 50 ? <SpeedLines f={f} amount={0.6} y0={600} y1={1000} /> : null}
			</g>
			<g transform="translate(960,190)">
				<Card x={0} y={0} w={1200} h={220} k={pop(g, 0, 9)}>
					<rect x={-520} y={-70} width={760 * ramp(g, 4, 20)} height={50} rx={25} fill={horiz('#ffb627', '#ff6b3a')} />
					<BigText x={360} y={-30} text="60 KM/H" size={56} color="#ff8a1f" anchor="start" k={pop(g, 10)} />
					<rect x={-520} y={20} width={190 * ramp(f, B.s(4), 20)} height={50} rx={25} fill={horiz('#ffb3c8', '#ff7aa8')} />
					<BigText x={-300} y={62} text="15 KM/H" size={56} color="#ff7aa8" anchor="start" k={pop(f, B.s(4) + 6)} />
				</Card>
			</g>
			<BigText x={1450} y={560} text="(IF SCARED)" size={70} color="#fff" k={pop(f, B.s(5), 10)} rot={-6} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- hunt4: even tigers fail
export const Hunt4: ShotFC = ({f}) => {
	const B = beats('hunt4');
	const tally = B.s(3);
	const bad = B.s(4);
	if (f < tally - 4) {
		const loop = (f % 70) / 70;
		return (
			<g>
				<g transform={cam(960, 620, 1.0)}>
					<Jungle f={f} tod="day" meadow scroll={f * 4} />
					<g transform={`translate(${lerp(900, 2300, loop)},930)`}>
						<Deer f={f} s={0.85} run phase={f / 8} alert />
					</g>
					<Tiger x={lerp(200, 1500, loop)} y={930} s={1.05} run phase={f / 8} expr={loop > 0.6 ? 'sad' : 'angry'} />
				</g>
				<BigText x={960} y={190} text="EVEN TIGERS FAIL" size={110} color="#fff" k={pop(f, 4)} />
				<BigText x={960} y={320} text="A LOT." size={90} color="#ff6b6b" k={pop(f, B.s(1))} />
				<Grade />
			</g>
		);
	}
	if (f < bad - 4) {
		const g = f - tally;
		return (
			<g>
				<rect width={1920} height={1080} fill={vert('#2f4a3a', '#1a2a22')} />
				<BigText x={960} y={210} text="HUNTS" size={100} color="#c8ff9a" k={pop(g, 0)} />
				{Array.from({length: 10}).map((_, i) => {
					const x = 300 + (i % 5) * 330;
					const y = 470 + Math.floor(i / 5) * 290;
					const win = i === 6;
					return (
						<g key={i} transform={`translate(${x},${y}) scale(${pop(g, 6 + i * 5, 8)})`}>
							<circle r={110} fill={ball(win ? '#5fe04a' : '#3a4a42')} stroke={INK} strokeWidth={6} />
							<g transform="translate(0,60) scale(0.38)">
								<Deer f={f} s={1} />
							</g>
							{win ? <BigText x={0} y={-70} text="GOT IT!" size={44} color="#fff" /> : <path d="M-70,-70 L70,70 M70,-70 L-70,70" stroke="#e63946" strokeWidth={16} strokeLinecap="round" opacity={0.85} />}
						</g>
					);
				})}
				<BigText x={960} y={1010} text="ABOUT 1 IN 10" size={84} color="#ffd23f" k={pop(g, 60, 10)} />
			</g>
		);
	}
	return (
		<g>
			<g transform={cam(1100, 700, lerp(1.3, 1.45, (f - bad) / (B.dur - bad)))}>
				<Jungle f={f} tod="day" />
				<Person x={1100} y={935} s={0.8} look={KID} expr={f > B.s(6) ? 'grin' : 'smug'} pose={{...STAND, armB: [100, -60], armF: [100, -60]}} blink={blinkAt(f, 3)} />
			</g>
			<g transform={`translate(1500,${360}) rotate(-12) scale(${pop(f, B.s(6), 8)})`}>
				<rect x={-260} y={-80} width={520} height={160} rx={18} fill="none" stroke="#e63946" strokeWidth={12} />
				<BigText x={0} y={34} text="BAD TIGER" size={96} color="#e63946" stroke="#fff" />
			</g>
			<BigText x={600} y={260} text="NOT A BAD HUNTER..." size={70} color="#fff" k={span(f, bad, B.s(6))} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- throw1: the superpower
export const Throw1: ShotFC = ({f}) => {
	const B = beats('throw1');
	const pick = B.s(1);
	const thr = B.s(2) + 10;
	const hit = B.s(5) - 4;
	const fly = ramp(f, thr, hit - thr);
	const wind = f < thr ? ramp(f, pick + 20, thr - pick - 20) : 0;
	const armF: [number, number] = f < thr ? [lerp(20, -60, wind), lerp(20, 90, wind)] : [lerp(-60, 130, ramp(f, thr, 6)), 10];
	const rx = lerp(1060, 1560, fly);
	const ry = lerp(700, 410, fly) - Math.sin(fly * Math.PI) * 60;
	const fall = ramp(f, hit, 24);
	return (
		<g>
			<g transform={cam(lerp(960, 1200, fly), lerp(640, 560, fly), keys(f, [[0, 1.0], [pick, 1.2], [thr, 1.1]]))}>
				<Jungle f={f} tod="day" />
				<g transform="translate(1600,930)">
					<MangoTree f={f} s={0.95} mangos={6} gone={f > hit ? 4 : -1} />
				</g>
				{f > hit ? (
					<g transform={`translate(${1600 + 120},${lerp(500, 920, fall * fall)}) rotate(${fall * 300})`}>
						<Mango s={1.2} />
					</g>
				) : null}
				<Person x={960} y={935} s={0.85} look={KID} expr={f > hit ? 'grin' : f > pick ? 'determined' : 'smile'} pose={{...STAND, lean: f < thr ? -wind * 6 : 8, armF, armB: [30, 20]}} holdF={f > pick + 10 && f < thr ? <Rock s={0.8} /> : undefined} blink={blinkAt(f, 1)} />
				{f >= thr && f < hit ? (
					<g transform={`translate(${rx},${ry})`}>
						<path d="M-120,10 L-20,0" stroke="#fff" strokeWidth={8} opacity={0.6} strokeLinecap="round" />
						<Rock s={0.9} />
					</g>
				) : null}
				{f > hit && f < hit + 14 ? <Impact f={f} at={hit} x={1720} y={460} s={0.9} /> : null}
			</g>
			<BigText x={960} y={170} text="YOUR SUPERPOWER?" size={96} color="#ffd23f" k={span(f, 6, pick)} />
			<BigText x={500} y={260} text="HARD." size={110} color="#fff" k={pop(f, B.s(3))} rot={-6} />
			<BigText x={1000} y={400} text="STRAIGHT." size={110} color="#fff" k={pop(f, B.s(4))} rot={4} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- throw2: no animal throws like you
export const Throw2: ShotFC = ({f}) => {
	const B = beats('throw2');
	const fact = B.s(2);
	if (f < fact - 4) {
		return (
			<g>
				<g transform={cam(960, 560, lerp(1.0, 1.1, f / fact))}>
					<Jungle f={f} tod="day" />
					<g transform="translate(960,560) scale(2.3)">
						<TigerFace expr="wide" lookX={Math.sin(f / 20)} />
					</g>
				</g>
				<BigText x={960} y={190} text="..." size={140} color="#fff" k={pop(f, 4)} />
				<BigText x={960} y={950} text="NO TIGER CAN DO THAT" size={90} color="#ffd23f" k={pop(f, B.s(1))} />
				<Grade />
			</g>
		);
	}
	const g = f - fact;
	return (
		<g>
			<rect width={1920} height={1080} fill={vert('#2b3a67', '#141c38')} />
			<circle cx={960} cy={560} r={520} fill={glow('#ffd23f', 0.35)} />
			<Person x={960} y={940} s={1.3} look={KID} expr="grin" pose={{...STAND, armF: [95, -110], armB: [-95, 110]}} blink={blinkAt(f, 1)} />
			<BigText x={960} y={190} text="ONLY HUMANS" size={130} color="#ffd23f" k={pop(g, 0)} />
			<BigText x={960} y={310} text="THROW LIKE THIS" size={80} color="#fff" k={pop(g, 8)} />
			<Sparkle x={1300} y={500} s={pop(g, 12)} />
			<Sparkle x={620} y={620} s={pop(g, 18)} />
			<Grade vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- sweat1
export const Sweat1: ShotFC = ({f}) => {
	const B = beats('sweat1');
	const stop = B.s(2);
	const keep = B.s(3);
	const tx = f < stop ? lerp(-200, 1100, ramp(f, 10, stop - 10)) : 1100;
	return (
		<g>
			<g transform={cam(960, 620, 1.0)}>
				<Jungle f={f} tod="day" scroll={f * 5} meadow />
				<Tiger x={tx} y={930} s={1.05} run={f < stop} phase={f / 8} expr={f > stop ? 'sad' : 'angry'} mouth={f > stop ? 0.4 + Math.sin(f / 2) * 0.15 : 0} tongue={f > stop ? 0.6 : 0} />
				{f > stop
					? [0, 1, 2].map((i) => <path key={i} d={`M${980 + i * 60},${560 - ((f * 2 + i * 30) % 90)} q10,-20 0,-40 q-10,-20 0,-40`} stroke="#ff9f5a" strokeWidth={6} fill="none" opacity={0.6} />)
					: null}
				{f > keep ? <Person x={lerp(300, 1500, ramp(f, keep, B.dur - keep))} y={935} s={0.8} look={KID} expr="determined" pose={runPose(f / 30, 1.6, 0.6, 8)} /> : null}
				{f > keep ? <Sweat x={lerp(300, 1500, ramp(f, keep, B.dur - keep)) + 40} y={640} s={1} /> : null}
			</g>
			<BigText x={960} y={180} text="SECRET WEAPON #2: SWEAT" size={88} color="#9ad0ff" k={span(f, 4, B.s(1))} />
			<BigText x={960} y={180} text="TIGERS = SPRINTERS" size={96} color="#ffb627" k={span(f, B.s(1), stop - 4)} />
			<BigText x={1350} y={340} text="*PANT PANT*" size={70} color="#fff" k={span(f, stop + 10, keep)} />
			<BigText x={960} y={180} text="YOU = HOURS" size={110} color="#5fe04a" k={pop(f, keep, 10)} />
			<Grade tint="#ffb36b" tintA={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- sweat2: ancient humans (cave painting)
const Stick: React.FC<{x: number; y: number; t: number; s?: number; spear?: boolean}> = ({x, y, t, s = 1, spear}) => {
	const a = Math.sin(t * 6.28) * 24;
	return (
		<g transform={`translate(${x},${y}) scale(${s})`} stroke="#9a3a1e" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.9}>
			<circle cx={0} cy={-150} r={18} fill="#9a3a1e" />
			<path d="M0,-130 L0,-60" />
			<path d={`M0,-60 L${a},0 M0,-60 L${-a},0`} />
			<path d={`M0,-115 L${30 - a * 0.5},-80 M0,-115 L${-20 + a * 0.5},-80`} />
			{spear ? <path d="M-40,-140 L60,-100" strokeWidth={6} /> : null}
		</g>
	);
};
export const Sweat2: ShotFC = ({f}) => {
	const B = beats('sweat2');
	const tired = B.s(2);
	const ax = lerp(800, 1500, ramp(f, 0, tired)) + (f > tired ? 0 : 0);
	return (
		<g>
			<rect width={1920} height={1080} fill={vert('#e8c896', '#c99a62')} />
			{Array.from({length: 30}).map((_, i) => (
				<ellipse key={i} cx={rnd(i) * 1920} cy={rnd(i + 3) * 1080} rx={60 + rnd(i + 1) * 120} ry={20 + rnd(i + 2) * 40} fill="#b8864a" opacity={0.25} />
			))}
			<g transform={`translate(0,${0})`}>
				{[0, 1, 2].map((i) => (
					<Stick key={i} x={lerp(200, 900, ramp(f, 0, B.dur)) - i * 150} y={820} t={f / 30 + i * 0.3} s={1.2} spear={i === 0} />
				))}
				<g transform={`translate(${ax},${820}) rotate(${f > tired ? 8 : 0})`} fill="#9a3a1e" opacity={0.9}>
					<path d="M-120,-150 Q-40,-190 80,-160 L120,-210 L140,-190 L110,-140 Q100,-100 60,-100 L-100,-100Z" />
					{[-90, -50, 40, 80].map((x, i) => (
						<path key={x} d={`M${x},-100 L${x + (f > tired ? 0 : Math.sin(f / 4 + i) * 20)},0`} stroke="#9a3a1e" strokeWidth={10} strokeLinecap="round" />
					))}
					<path d="M120,-210 L110,-260 M130,-205 L150,-250" stroke="#9a3a1e" strokeWidth={8} />
				</g>
				{f > tired ? <BigText x={ax + 60} y={560} text="*PANT*" size={60} color="#9a3a1e" stroke="#f4e0b8" k={pop(f, tired + 10)} /> : null}
			</g>
			<BigText x={960} y={170} text="ANCIENT HUMANS" size={110} color="#7a2a10" stroke="#f4e0b8" k={pop(f, 4)} />
			<BigText x={960} y={300} text="OUT-WALKED THEIR PREY" size={70} color="#7a2a10" stroke="#f4e0b8" k={pop(f, B.s(2))} />
			<Grade tint="#ffb36b" tintA={0.1} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- team: chase into the ambush
export const Team: ShotFC = ({f}) => {
	const B = beats('team');
	const chases = [B.s(1), B.s(2), B.s(3)];
	const amb = B.s(4);
	const tw = B.s(5);
	let phase = 0;
	chases.forEach((c, i) => {
		if (f >= c) phase = i;
	});
	const local = f < amb ? clamp((f - chases[phase]) / Math.max(20, (chases[Math.min(2, phase + 1)] - chases[phase]) || 40)) : 1;
	const dir = phase % 2 === 0 ? 1 : -1;
	const dx = dir > 0 ? lerp(-200, 2100, local) : lerp(2100, -200, local);
	if (f < amb - 4) {
		return (
			<g>
				<g transform={cam(960, 620, 1.0)}>
					<Jungle f={f} tod="day" meadow />
					<g transform={`translate(${dx + dir * 300},930) scale(${dir},1)`}>
						<Deer f={f} s={0.85} run phase={f / 8} alert />
					</g>
					<Person x={dx} y={935} s={0.8} flip={dir < 0} look={KID} expr="grin" pose={runPose(f / 30, 1.8, 0.8, 10)} />
				</g>
				{chases.map((c, i) => (
					<BigText key={i} x={[500, 960, 1420][i]} y={180 + i * 30} text={i === 0 ? 'CHASE...' : 'AND CHASE...'} size={70} color="#fff" k={pop(f, c, 8)} rot={(i - 1) * 4} />
				))}
				<Grade />
			</g>
		);
	}
	const g = f - amb;
	const pounce = ramp(g, 6, 14);
	return (
		<g>
			<g transform={cam(1100, 640, lerp(1.0, 1.15, ramp(g, 0, 20)))}>
				<Jungle f={f} tod="day" meadow />
				<g transform={`translate(${lerp(600, 1300, ramp(g, 0, 20))},930)`}>
					<Deer f={f} s={0.85} run={pounce < 1} phase={f / 8} alert />
				</g>
				<Tiger x={lerp(1700, 1360, pounce)} y={930 - Math.sin(pounce * Math.PI) * 180} s={1.15} flip run={pounce > 0 && pounce < 1} crouch={pounce === 0 ? 1 : 0} phase={0.3} expr="angry" mouth={0.5} />
				<TallGrass f={f} y={1080} h={260} x0={1300} x1={2400} />
				{f > tw ? <Person x={700} y={935} s={0.8} look={KID} expr="grin" pose={{...STAND, armF: [170, 0]}} /> : null}
			</g>
			{pounce >= 1 && g < 40 ? <Impact f={g} at={20} x={1200} y={760} s={1.3} /> : null}
			<BigText x={960} y={190} text="TEAMWORK!" size={150} color="#ffd23f" k={pop(f, tw, 10)} />
			<Flash f={g} at={20} len={5} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- eat1: 35 kg
export const Eat1: ShotFC = ({f}) => {
	const B = beats('eat1');
	const burg = B.s(1);
	if (f < burg - 4) {
		return (
			<g>
				<g transform={cam(960, 640, lerp(1.0, 1.12, f / burg))}>
					<Jungle f={f} tod="dusk" />
					<Tiger x={760} y={930} s={1.15} mode="lie" expr="happy" tongue={Math.max(0, Math.sin(f / 6)) * 0.6} />
					{Array.from({length: 9}).map((_, i) => (
						<g key={i} transform={`translate(${1200 + (i % 3) * 110 + Math.floor(i / 3) * 40},${920 - Math.floor(i / 3) * 70}) scale(${pop(f, 10 + i * 4) * 1.3})`}>
							<Meat />
						</g>
					))}
				</g>
				<Fact f={f} at={B.w('thirtyfive')} big="35 KG" sub="of meat. In ONE meal." x={960} y={190} w={640} />
				<Grade tint="#ff9f5a" tintA={0.1} />
			</g>
		);
	}
	const g = f - burg;
	const n = Math.floor(clamp(g / 80) * 150);
	return (
		<g>
			<rect width={1920} height={1080} fill={vert('#ffe8c8', '#ffc98a')} />
			{Array.from({length: n}).map((_, i) => (
				<g key={i} transform={`translate(${120 + (i % 25) * 70},${300 + Math.floor(i / 25) * 80})`}>
					<Burger s={0.7} />
				</g>
			))}
			<Person x={1640} y={1060} s={1.1} look={KID} expr={g > 60 ? 'dizzy' : 'shock'} pose={idle(f, 1)} />
			<BigText x={760} y={170} text={`${n} BURGERS`} size={110} color="#ff6b3a" k={pop(g, 0)} />
			<BigText x={1500} y={260} text="IN ONE SITTING" size={64} color="#fff" k={pop(f, B.s(2))} rot={4} />
			<Grade vig={0.4} />
		</g>
	);
};

// ---------------------------------------------------------------- eat2: mangoes, honey, raw meat
export const Eat2: ShotFC = ({f}) => {
	const B = beats('eat2');
	const honey = B.s(1);
	const raw = B.s(2);
	const acid = B.s(3);
	if (f < raw - 4) {
		return (
			<g>
				<g transform={cam(f < honey ? 1000 : 1200, 520, 1.15)}>
					<Jungle f={f} tod="day" />
					<g transform="translate(1000,930)">
						<MangoTree f={f} s={1.1} />
					</g>
					<Person x={1000} y={490} s={0.75} look={KID} expr="happy" pose={{...STAND, legB: [80, 90], legF: [90, 90], bob: 40, armF: [120, 60]}} holdF={<Mango s={0.8} />} />
					<g transform="translate(1500,360)">
						<Hive f={f} s={0.9} bees={f > honey + 20 ? 10 : 2} />
					</g>
				</g>
				<BigText x={700} y={180} text="MANGOES" size={100} color="#ffb627" k={span(f, 4, honey)} />
				<BigText x={960} y={180} text="HONEY (IF THE BEES AREN'T HOME)" size={70} color="#ffd23f" k={pop(f, honey, 10)} />
				<Grade />
			</g>
		);
	}
	if (f < acid - 4) {
		return (
			<g>
				<g transform={cam(960, 700, 1.4)}>
					<Jungle f={f} tod="day" />
					<Person x={960} y={935} s={0.85} look={KID} expr={f > raw + 30 ? 'worried' : 'think'} pose={{...STAND, armF: [130, 40]}} holdF={<Meat s={0.8} />} />
				</g>
				<BigText x={960} y={200} text="RAW?!" size={140} color="#ff6b6b" k={pop(f, raw)} />
				<Grade />
			</g>
		);
	}
	const g = f - acid;
	return (
		<g>
			<rect width={1920} height={1080} fill={vert('#203a2a', '#0f1f16')} />
			<g transform="translate(700,600)">
				<path d="M-150,-200 Q-260,-60 -170,100 Q-60,240 120,150 Q240,60 160,-60 Q80,-160 -20,-150 Q-60,-260 -150,-200Z" fill={ball('#ff9fb2')} stroke={INK} strokeWidth={8} />
				<path d="M-140,40 Q-30,120 120,60 Q160,120 60,170 Q-80,200 -140,40Z" fill="#7aff5a" opacity={0.8} />
				{Array.from({length: 8}).map((_, i) => (
					<circle key={i} cx={-100 + rnd(i) * 220} cy={120 - ((g * 2 + i * 30) % 160)} r={8 + rnd(i + 1) * 10} fill="#b8ff9a" opacity={0.8} />
				))}
			</g>
			<Card x={1350} y={420} w={680} h={300} k={pop(g, 6)} rot={3}>
				<BigText x={0} y={-50} text="STOMACH ACID" size={70} color="#7aff5a" />
				<BigText x={0} y={60} text="SUPER STRONG" size={70} color="#fff" />
			</Card>
			<BigText x={1350} y={760} text="CLOSE TO A VULTURE'S" size={66} color="#ffd23f" k={pop(f, B.s(4), 10)} />
			<Grade vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- rival1: a new smell
export const Rival1: ShotFC = ({f}) => {
	const B = beats('rival1');
	return (
		<g>
			<g transform={cam(1000, 700, lerp(1.2, 1.6, f / B.dur))}>
				<Den f={f} night light={0.6} />
				<Tiger x={700} y={930} s={1.05} mode="lie" expr="sleep" />
				<Person x={1080} y={935} s={0.85} look={KID} expr={f > B.s(1) ? 'shock' : 'think'} pose={{...STAND, legB: [80, 90], legF: [90, 90], bob: 52, armF: [100, 80]}} blink={blinkAt(f, 1)} />
				<Wisps f={f} x={1500} y={600} k={ramp(f, B.s(1), 20)} dir={-1} c="#e8d8a8" />
			</g>
			<BigText x={960} y={190} text="*SNIFF SNIFF*" size={90} color="#e8d8a8" k={pop(f, B.s(1) + 6)} />
			<Grade tint="#3a5aa8" tintA={0.14} vig={0.7} />
		</g>
	);
};

// ---------------------------------------------------------------- rival2: basmati rice
export const Rival2: ShotFC = ({f}) => {
	const B = beats('rival2');
	const chem = B.s(1);
	const rest = B.s(3);
	const str = B.s(4);
	if (f < chem - 4) {
		return (
			<g>
				<g transform={cam(960, 560, 1.2)}>
					<Jungle f={f} tod="night" />
					<Trunk x={960} y={940} w={150} f={f} />
					<Wisps f={f} x={900} y={640} k={ramp(f, 10, 20)} c="#e8d8a8" />
				</g>
				<BigText x={960} y={200} text="TERRITORY MARK" size={100} color="#e8d8a8" k={pop(f, 4)} />
				<Grade tint="#3a5aa8" tintA={0.12} vig={0.6} />
			</g>
		);
	}
	if (f < str - 4) {
		const g = f - chem;
		return (
			<g>
				<rect width={1920} height={1080} fill={vert('#ffe8c8', '#f2c89a')} />
				<g transform={`translate(960,${700}) scale(${pop(g, 4)})`}>
					<Wisps f={f} x={-200} y={-420} c="#ffffff" k={0.9} />
					<path d="M-300,-60 Q0,40 300,-60 Q260,200 0,220 Q-260,200 -300,-60Z" fill={lit('#e63946')} stroke={INK} strokeWidth={8} />
					<path d="M-300,-60 Q0,-170 300,-60 Q0,40 -300,-60Z" fill={ball('#fffdf6')} stroke={INK} strokeWidth={6} />
					{Array.from({length: 40}).map((_, i) => (
						<ellipse key={i} cx={-240 + rnd(i) * 480} cy={-90 + rnd(i + 2) * 60} rx={12} ry={4} fill="#f2ead8" stroke="#c9b88a" strokeWidth={1.5} transform={`rotate(${rnd(i + 5) * 180} ${-240 + rnd(i) * 480} ${-90 + rnd(i + 2) * 60})`} />
					))}
				</g>
				<BigText x={960} y={170} text="SAME CHEMICAL AS" size={80} color="#7a3a1e" stroke="#fff" k={pop(g, 0)} />
				<BigText x={960} y={290} text="BASMATI RICE!" size={130} color="#e63946" k={pop(g, 10)} />
				<g transform={`translate(1520,${880}) rotate(-6) scale(${pop(f, rest, 10)})`}>
					<rect x={-300} y={-70} width={600} height={140} rx={20} fill={lit('#2b3a67')} stroke="#ffd23f" strokeWidth={8} />
					<BigText x={0} y={26} text="RICE RESTAURANT" size={58} color="#ffd23f" />
				</g>
				<Grade vig={0.4} />
			</g>
		);
	}
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.0, 1.3, (f - str) / (B.dur - str)))}>
				<Jungle f={f} tod="night" />
				<NightEyes x={1300} y={700} s={1.2} k={ramp(f, B.s(5), 10)} />
				<Frame f={f} tod="night" />
			</g>
			<Bars k={ramp(f, str, 20)} />
			<BigText x={960} y={240} text="A STRANGER IS HERE." size={100} color="#ff6b6b" k={pop(f, B.s(5), 10)} />
			<Grade tint="#3a5aa8" tintA={0.16} vig={0.75} />
		</g>
	);
};
