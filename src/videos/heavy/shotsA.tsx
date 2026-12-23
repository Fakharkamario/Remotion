// Shots: hook (bus on the edge) → rewind → title → the stork → the hospital.
import React from 'react';
import {beats, clamp, easeIn, easeOut, keys, lerp, pop, ramp, rnd, smooth} from './core';
import {BigText, Flash, FocusLines, Grade, Impact, SpeedLines, Sweat} from '../lang/kit/Fx';
import {ball, glow, lit, vert} from '../lang/kit/paint';
import {DAD, INK, KIDBOY, KID_A, KID_B, KID_C, MOM, P_CHEER, P_EXPLAIN, P_FACEPALM, P_LOOKUP, P_POINT, P_REACH, P_SHRUG, P_SIT, P_STAND, P_THINK, P_ARMSUP, HPose, mixP, run, walk} from '../speed/kit/Hero';
import {MilkGlass, WallClock} from '../speed/kit/Props';
import {DOC, DRIVER, GARY, LEO, MAYA, Pal, VBaby, Vest, You, YouProps} from './kit/You';
import {Bang, Bubbles, Cracks, Crater, Debris, Dust, Fill, GOLD, HostYou, IronWeight, Lab, Pill, RED, Rain, Rope, Say, ScaleRead, ShotFC, Splash, Talk, cam, quake} from './kit/fx';
import {Bundle, Chair, Crib, HighChair, Horse, Magnet, Piano, PolarBear, Sandwich, Saw, SchoolBus, Stork, Heel, Burger} from './kit/Props';
import {Bridge, DECK, EDGE, Hospital, SkyBack, Suburb, Rail} from './kit/Sets';

export const BUS_KIDS = [KID_A, LEO, KID_C, MAYA, KID_B];
export const SIT: HPose = {...P_SIT, armL: [14, 60], armR: [22, 74]};

/** Bus teetering on the edge. a = tilt (+ = front dips). you: props when you sit on the bumper. */
export const EdgeBus: React.FC<{f: number; a: number; you?: Partial<YouProps> | null; scared?: boolean; kids?: typeof BUS_KIDS; door?: number; driver?: boolean; dx?: number; bite?: number; children?: React.ReactNode; spin?: number}> = ({f, a, you, scared = true, kids = BUS_KIDS, door = 0, driver = true, dx = 0, bite = 0, children, spin}) => (
	<g transform={`translate(${EDGE + dx},${DECK}) rotate(${a})`}>
		<SchoolBus f={f} s={1.3} kids={kids} scared={scared} door={door} driver={driver ? DRIVER : undefined} lamp spin={spin} />
		{children}
		{you ? (
			<You
				x={-452}
				y={16}
				s={1.16}
				flip
				f={f}
				pose={{...SIT, armR: [40, 96 + Math.sin(f / 7) * 5]}}
				expr="neutral"
				noShadow
				holdR={
					<g transform="translate(2,18) rotate(-120)">
						<Sandwich s={0.62} bite={bite} />
					</g>
				}
				{...you}
			/>
		) : null}
	</g>
);
const teeter = (f: number, base = 0, amp = 1.1) => base + Math.sin(f / 13) * amp + Math.sin(f / 5.3) * amp * 0.25;

// ================================================================ HOOK
export const Hook: ShotFC = ({f}) => {
	const B = beats('hook');
	const rise = ramp(f, 10, 34) - ramp(f, 52, 16);
	const tip = rise * 9;
	const pull = easeOut((f - B.s(1) + 6) / 40);
	return (
		<g>
			<g transform={cam(lerp(690, 940, pull), lerp(400, 560, pull), lerp(1.95, 1.08, pull), lerp(-3, 0, pull))}>
				<Bridge f={f}>
					<EdgeBus f={f} a={teeter(f, 1) + tip} you={{expr: rise > 0.3 ? 'nervous' : 'worried', lookX: 0.8, y: 16 - rise * 34, pose: {...SIT, legL: [88 - rise * 34, 88 - rise * 40], legR: [92 - rise * 34, 92 - rise * 40], armR: [40, 96], bob: 52 - rise * 20}}} />
					<Rail />
				</Bridge>
				<Rain f={f} />
			</g>
			<Rain f={f + 40} n={40} />
			<Say f={f} at={B.w('stand')} out={B.s(1) - 4} text="DON'T STAND UP." x={1380} y={940} size={110} color={GOLD} />
			<Say f={f} at={B.w('falls')} text="THIS BUS FALLS." y={150} size={130} color={RED} stamp />
			<Grade tint="#6f86b0" tintA={0.12} vig={0.55} />
		</g>
	);
};

export const Hook2: ShotFC = ({f}) => {
	const B = beats('hook2');
	const cx = keys(f, [[0, 1130], [B.s(1), 1200], [B.s(2), 1330], [B.s(3) - 4, 760], [B.dur, 700]]);
	const cy = keys(f, [[0, 480], [B.s(1), 520], [B.s(2), 760], [B.s(3) - 4, 520], [B.dur, 500]]);
	const z = keys(f, [[0, 1.75], [B.s(1), 1.5], [B.s(2), 1.0], [B.s(3) - 4, 1.9], [B.dur, 2.1]]);
	const pebble = f - B.s(1) - 10;
	return (
		<g>
			<g transform={cam(cx, cy, z, Math.sin(f / 26) * 1.2)}>
				<Bridge f={f}>
					<EdgeBus f={f} a={teeter(f, 2, 1.6)} you={{expr: f > B.s(3) ? (f > B.s(3) + 20 ? 'content' : 'neutral') : 'neutral', lookX: 0.4}} bite={f > B.s(3) + 20 ? 1 : 0} />
					<Rail />
				</Bridge>
				{pebble > 0 ? [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={EDGE - 10 + i * 18 + pebble * (0.6 + i * 0.3)} cy={DECK + 60 + Math.max(0, pebble - i * 7) ** 2 * 0.5} r={9 + rnd(i) * 9} fill="#6c7484" stroke={INK} strokeWidth={4} />) : null}
				<Rain f={f} />
			</g>
			<Say f={f} at={B.w('eleven')} out={B.s(1) - 4} text="11 KIDS" x={1400} y={960} size={140} color={GOLD} />
			<Say f={f} at={B.w('hanging')} out={B.s(2) - 4} text="60 FEET DOWN" x={1200} y={930} size={110} color="#bfe6ff" />
			<Say f={f} at={B.s(3)} text="YOU." x={270} y={330} size={190} color={GOLD} stamp />
			<Grade tint="#6f86b0" tintA={0.12} vig={0.55} />
		</g>
	);
};
export const Hook2b: ShotFC = ({f}) => {
	const B = beats('hook2b');
	const bite = f > B.s(1) + 14;
	return (
		<g>
			<g transform={cam(650, 440, lerp(2.7, 3.1, f / B.dur), 2)}>
				<Bridge f={f}>
					<EdgeBus f={f} a={teeter(f, 0, 0.6)} bite={bite ? 1 : 0} you={{expr: f < B.s(1) ? 'neutral' : bite ? 'content' : 'smile', talk: bite ? Math.abs(Math.sin(f / 3)) * 0.35 : 0, lookX: f < B.s(1) ? 1 : -0.4, pose: {...SIT, armR: [f > B.s(1) && !bite ? 62 : 46, f > B.s(1) && !bite ? 116 : 100], tilt: bite ? Math.sin(f / 4) * 3 : 0}}} />
				</Bridge>
				<Rain f={f} />
			</g>
			<Bang f={f} at={B.s(1) + 14} x={1330} y={300} text="CHOMP" size={150} />
			<Grade tint="#6f86b0" tintA={0.1} vig={0.5} />
		</g>
	);
};

/** The weigh-in: you on a scale, then the vest is revealed. */
export const Hook3: ShotFC = ({f}) => {
	const B = beats('hook3');
	const v = keys(f, [[0, 0], [B.w('pounds'), 1150], [B.s(1), 1150], [B.s(1) + 14, 150], [B.s(2), 150], [B.s(2) + 16, 1000]]);
	const rev = ramp(f, B.s(3) - 6, 12);
	const [sx, sy] = quake(f, [4, B.s(3)], 26);
	const split = ramp(f, B.s(1) - 4, 14) * (1 - ramp(f, B.s(3) - 8, 8));
	return (
		<g transform={`translate(${sx},${sy})`}>
			<Lab f={f} c="#33407a" />
			<FocusLines f={f} amount={rev * 0.5} color={GOLD} cy={520} inner={520} />
			<g transform={cam(960, lerp(540, 470, rev), lerp(1, 1.5, rev))}>
				<g transform={`translate(${960 - split * 330},960)`}>
					<rect x={-300} y={-10} width={600} height={64} rx={20} fill={lit('#c9ccd4')} stroke={INK} strokeWidth={8} />
				</g>
				<You x={960 - split * 330} y={950} s={1.98} f={f} vest={split < 0.05} pose={rev > 0.5 ? {armL: [-34, -96], armR: [34, 96], legL: [-6, 0], legR: [6, 0], handL: 'point', handR: 'point'} : P_STAND} expr={rev > 0.5 ? 'squint' : split > 0.5 ? 'smile' : 'neutral'} glowK={rev} sq={0.1 * Math.exp(-f / 4)} />
				{split > 0.02 ? (
					<g transform={`translate(${960 + split * 330},${950 - Math.sin(split * Math.PI) * 120}) scale(${1.98 + 0.7 * split})`}>
						<g transform="translate(0,20)">
							<Vest glowK={split} />
						</g>
					</g>
				) : null}
				<Dust f={f} at={3} x={960} y={960} s={1.6} />
			</g>
			<g transform={`translate(960,${lerp(170, 130, rev)}) scale(${1.35 * (1 - rev * 0.25)})`} opacity={1 - rev}>
				<ScaleRead v={v} w={420} />
			</g>
			<Say f={f} at={B.s(1)} out={B.s(3) - 8} text="YOU" x={300} y={620} size={100} color="#bfe6ff" />
			<Say f={f} at={B.s(2)} out={B.s(3) - 8} text="THIS THING" x={1290} y={900} size={100} color={GOLD} />
			<Say f={f} at={B.s(3)} text="1,000 POUNDS OF IRON" y={110} size={120} color={GOLD} stamp />
			<Grade tint={GOLD} tintA={0.05} vig={0.5} />
		</g>
	);
};

export const Hook4: ShotFC = ({f}) => {
	const B = beats('hook4');
	const bed = B.w('beds'), bike = B.w('bikes'), pool = B.w('swimming');
	const [sx, sy] = quake(f, [bed + 6, bike + 6, pool + 4], 40, 16);
	const tug = f > B.s(1) && f < B.s(2);
	const sec = f < bed - 12 ? 0 : f < bike - 8 ? 1 : f < pool - 8 ? 2 : 3;
	return (
		<g transform={`translate(${sx},${sy})`}>
			{sec === 0 ? (
				<g>
					<Lab f={f} c="#5a3a78" />
					<You x={960} y={1130} s={2.8} f={f} glowK={tug ? 0.4 : 0} pose={tug ? {armL: [-20 + Math.sin(f * 1.4) * 5, 150], armR: [20 - Math.sin(f * 1.4) * 5, -150], legL: [-8, 0], legR: [8, 0], tilt: Math.sin(f) * 5} : P_STAND} expr={tug ? 'determined' : f < B.s(2) ? 'smile' : 'tired'} />
					{tug ? (
						<g>
							<Sweat x={760} y={300} s={2} />
							<Sweat x={1180} y={260} s={1.6} />
						</g>
					) : null}
					<Say f={f} at={B.s(1) + 12} out={B.s(2) - 4} text="NOPE." x={1480} y={300} size={150} color={RED} rot={8} />
					<Say f={f} at={B.w('seventeen')} text="17 YEARS" y={150} size={130} color={GOLD} />
				</g>
			) : sec === 1 ? (
				<g>
					<rect width={2400} height={1300} x={-200} y={-100} fill={vert('#ffd9b0', '#e8a07a')} />
					<rect x={-200} y={880} width={2400} height={400} fill="#b0703f" />
					<g transform={`translate(960,880) scale(1.6,${f > bed + 6 ? 0.55 : 1.6})`}>
						<path d="M-330,-60 L330,-60 L330,-140 L-330,-140Z" fill={lit('#5a7ac0')} stroke={INK} strokeWidth={5} />
						<path d="M-320,-140 Q0,-170 320,-140 L320,-190 Q0,-214 -320,-190Z" fill={lit('#ffffff')} stroke={INK} strokeWidth={5} />
						<path d="M-330,0 L-330,-300 M330,0 L330,-210" stroke={INK} strokeWidth={26} strokeLinecap="round" transform={f > bed + 6 ? 'rotate(9)' : undefined} />
					</g>
					<You age={13} x={960} y={f < bed + 6 ? lerp(300, 740, easeIn((f - bed + 12) / 18)) : 880} rot={f < bed + 6 ? 0 : 0} s={1.7} f={f} pose={P_ARMSUP} expr={f < bed + 6 ? 'grin' : 'shock'} noShadow />
					<Debris f={f} at={bed + 6} x={960} y={800} n={22} pow={1.3} spread={2} c={['#5a7ac0', '#ffffff', '#c98d5a']} />
					<Dust f={f} at={bed + 6} x={960} y={890} s={2.6} n={18} />
				</g>
			) : sec === 2 ? (
				<g>
					<Suburb f={f} scroll={f * 14} gy={760} />
					<g transform={`translate(${lerp(300, 960, clamp((f - bike + 8) / 14))},960) scale(2)`}>
						{f < bike + 6 ? (
							<g>
								{[-90, 90].map((x) => <circle key={x} cx={x} cy={-54} r={52} fill="none" stroke={INK} strokeWidth={12} />)}
								<path d="M-90,-54 L-20,-54 L40,-130 L-46,-130Z M90,-54 L50,-150 L80,-156" fill="none" stroke="#e63946" strokeWidth={13} strokeLinejoin="round" />
							</g>
						) : (
							<g>
								{[-110, 110].map((x) => <ellipse key={x} cx={x} cy={-8} rx={70} ry={11} fill="none" stroke={INK} strokeWidth={12} />)}
								<path d="M-90,-14 L-10,-6 L50,-24 L-46,-20Z" fill="none" stroke="#e63946" strokeWidth={13} />
							</g>
						)}
						<You age={11} x={0} y={f < bike + 6 ? -34 : 0} s={1.1} f={f} pose={{...P_SIT, armL: [60, 20], armR: [66, 20]}} expr={f < bike + 6 ? 'grin' : 'shock'} noShadow />
					</g>
					<Debris f={f} at={bike + 6} x={960} y={900} n={14} pow={1.2} c={['#e63946', '#33364a', '#c9ccd4']} />
					<Dust f={f} at={bike + 6} x={960} y={960} s={2} />
				</g>
			) : (
				<g>
					<SkyBack f={f} />
					<rect x={-100} y={800} width={2200} height={500} fill={vert('#3fc0f0', '#1f8fd8')} />
					<Splash f={f} at={pool + 4} x={960} y={840} s={2.1} n={44} />
					{f < pool + 5 ? <You age={11} x={960} y={lerp(300, 900, (f - pool + 8) / 12)} s={1.8} f={f} pose={{armL: [-30, 120], armR: [30, -120], legL: [100, 120], legR: [80, 120]}} expr="laugh" noShadow /> : null}
				</g>
			)}
			<Bang f={f} at={bed + 6} x={400} y={270} text="CRUNCH" size={170} />
			<Bang f={f} at={bike + 6} x={1450} y={260} text="CRONCH" size={170} color="#ff8a3d" rot={7} />
			<Flash f={f} at={bed - 12} len={5} />
			<Flash f={f} at={bike - 8} len={5} />
			<Flash f={f} at={pool - 8} len={5} />
			<Grade tint={GOLD} tintA={0.04} vig={0.45} />
		</g>
	);
};

/** Rewind: you, shrinking back through every age, all the way to the stork. */
export const Hook5: ShotFC = ({f}) => {
	const B = beats('hook5');
	const r0 = B.w('back') - 12;
	const stork = B.s(2) - 6;
	const r = clamp((f - r0) / (stork - r0 - 6));
	const ages = [17, 16, 13, 11, 9, 6, 1];
	const idx = Math.min(6, Math.floor(r * 7));
	const bump = r > 0 ? 1 + 0.12 * Math.exp(-((r * 7) % 1) * 5) : 1;
	const oh = ramp(f, B.w('career') - 2, 6);
	return (
		<g>
			{f < r0 ? (
				<g>
					<g transform={cam(700, 510, lerp(1.7, 2.2, f / r0))}>
						<Bridge f={f}>
							<EdgeBus f={f} a={teeter(f, 0, 0.7)} you={{expr: f < B.s(1) ? 'determined' : 'think', lookX: f < B.s(1) ? 0.8 : -0.5, lookY: f < B.s(1) ? 0 : -0.8}} />
							<Rail />
						</Bridge>
						<Rain f={f} />
					</g>
					<Say f={f} at={B.w('eleven')} out={B.s(1) - 4} text="11 LIVES" x={1350} y={230} size={130} color={GOLD} />
				</g>
			) : f >= stork ? (
				<g transform={cam(960, 520, lerp(1.0, 1.22, (f - stork) / (B.dur - stork)), Math.sin(f / 20))}>
					<Suburb f={f} scroll={f * 9} gy={1000} />
					<SpeedLines f={f} amount={0.35} />
					<g transform={`translate(${lerp(-500, 930, easeOut((f - stork) / 26))},${540 + Math.sin(f * 0.35) * 22 + oh * 30}) rotate(${oh * 6})`}>
						<Stork f={f} strain={oh * 0.6} s={1.9} expr={oh > 0.5 ? 'pain' : 'ok'} />
					</g>
				</g>
			) : (
				<g>
					<rect x={-50} width={2020} height={1080} fill={vert('#2b2468', '#120e30')} />
					<g transform={`translate(960,560) rotate(${-f * 9})`} opacity={0.5}>
						{Array.from({length: 16}).map((_, i) => (
							<path key={i} d="M0,0 Q300,-260 900,-300 L900,-160 Q320,-160 0,0Z" fill={i % 2 ? '#5b4cff' : '#ff5fa8'} opacity={0.4} transform={`rotate(${i * 22.5})`} />
						))}
					</g>
					<g transform="translate(960,470) scale(3.9)" opacity={0.92}>
						<WallClock hh={12 - r * 40} mm={-f * 60} />
					</g>
					<SpeedLines f={f} amount={0.6} />
					<You age={ages[idx]} x={960} y={1000} s={2.1 * bump} f={f} expr={idx === 6 ? 'grin' : 'dazed'} pose={{...P_ARMSUP, tilt: Math.sin(f) * 8}} />
					<g transform="translate(960,150)">
						<BigText x={0} y={0} text={`AGE ${idx === 6 ? 0 : ages[idx]}`} size={150} color={GOLD} k={bump} />
					</g>
				</g>
			)}
			<Say f={f} at={B.w('worst')} text="WORST. DAY. EVER." y={960} size={150} color={RED} stamp />
			<Flash f={f} at={stork} len={10} />
			<Flash f={f} at={r0} len={8} />
			<Grade tint="#8a6aff" tintA={0.06} vig={0.5} />
		</g>
	);
};

export const Title: ShotFC = ({f}) => {
	const B = beats('title');
	const hit = B.w('thousandpound');
	const fall = f < hit ? lerp(-1300, 0, easeIn(clamp((f - hit + 12) / 12))) : 0;
	const [sx, sy] = quake(f, [hit], 54, 20);
	const hop = f > hit ? Math.sin(clamp((f - hit) / 20) * Math.PI) * 260 : 0;
	const sq = f > hit ? 0.13 * Math.exp(-(f - hit) / 5) * Math.cos((f - hit) * 0.9) : 0;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<rect x={-100} y={-100} width={2200} height={1300} fill={vert('#ff7a4a', '#a82a5a')} />
			<g transform={`translate(960,600) rotate(${f * 0.5})`} opacity={0.2}>
				{Array.from({length: 22}).map((_, i) => (
					<path key={i} d="M0,0 L-80,-1500 L80,-1500Z" fill="#ffe08a" transform={`rotate(${i * 16.36})`} />
				))}
			</g>
			<rect x={-100} y={900} width={2200} height={400} fill={vert('#6a2050', '#2a1030')} />
			<Cracks x={960} y={930} k={easeOut((f - hit) / 7)} s={3.4} n={15} />
			<g transform={`translate(960,${940 + fall}) scale(${1 + sq},${1 - sq})`}>
				<IronWeight s={2.15} text="1000" sub="POUNDS" />
			</g>
			<g transform={`translate(400,${930 - hop}) scale(1.5)`}>
				<VBaby f={f} expr={hop > 20 ? 'shock' : f > hit ? 'laugh' : 'smile'} lookX={1} lookY={f < hit ? -1 : 0} noShadow={hop > 30} />
			</g>
			<You x={1540} y={930 - hop * 0.7} s={1.75} f={f} expr={hop > 20 ? 'shock' : f > hit ? 'grin' : 'neutral'} lookX={-1} pose={hop > 20 ? P_ARMSUP : P_STAND} noShadow={hop > 30} />
			<Dust f={f} at={hit} x={960} y={930} s={3.4} n={24} c="#ffd0b0" len={44} />
			<Debris f={f} at={hit} x={960} y={900} n={20} pow={1.6} spread={2.2} c={['#6a2050', '#ffb08a']} size={30} />
			<BigText x={960} y={150} text="WHAT IF YOU WERE BORN WEARING" size={92} color="#fff" k={pop(f, 3, 10)} rot={-1.5} />
			<BigText x={960} y={300} text="1,000 POUNDS?" size={190} color={GOLD} k={f >= hit ? lerp(1.7, 1, easeOut((f - hit) / 6)) : 0} rot={-2} />
			<Flash f={f} at={hit} len={6} />
			<Grade tint="#ff8a4a" tintA={0.05} vig={0.45} />
		</g>
	);
};

// ================================================================ DAY ONE
export const Born1: ShotFC = ({f}) => {
	const B = beats('born1');
	const heavy = ramp(f, B.s(2) - 10, 30);
	const y = keys(f, [[0, 420], [B.s(1), 390], [B.s(2), 400], [B.w('thousand'), 520], [B.dur, 560]]) + Math.sin(f * lerp(0.35, 0.9, heavy)) * lerp(10, 26, heavy);
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.05, 1.18, f / B.dur), Math.sin(f / 30))}>
				<Suburb f={f} scroll={f * 5} gy={960} />
				{/* a normal colleague flies past, easily */}
				<g transform={`translate(${lerp(2300, -500, clamp((f - B.s(1) + 6) / 90))},${190 + Math.sin(f / 5) * 12}) scale(-1,1)`}>
					<Stork f={f} strain={0} s={0.7} expr="ok" />
					<g transform="translate(142,-20) scale(-0.28,0.28)">
						<path d="M-8,-4 C-70,40 -110,120 -84,190 C-60,240 60,240 84,190 C110,120 70,40 8,-4Z" fill={lit('#ffd0dc')} stroke={INK} strokeWidth={14} />
					</g>
				</g>
				<g transform={`translate(860,${y})`}>
					<g transform={`translate(${lerp(250, 226, heavy)},${lerp(-30, 22, heavy)})`}>
						<Bundle s={1.12 + heavy * 0.1} sag={0.6 + heavy} f={f} />
					</g>
					<Stork f={f} strain={0.3 + heavy * 0.7} s={1.3} expr={heavy > 0.4 ? 'pain' : 'ok'} />
					{heavy > 0.3
						? [0, 1, 2, 3].map((i) => {
								const t = ((f + i * 7) % 26) / 26;
								return <Sweat key={i} x={120 - t * 150 - i * 20} y={-110 + t * 120 - i * 8} s={1.1 * (1 - t)} />;
							})
						: null}
				</g>
			</g>
			<Say f={f} at={3} out={B.s(1) - 4} text="DAY ONE" y={930} size={170} color="#fff" />
			<Pill f={f} at={B.w('seven')} out={B.s(2) - 4} x={430} y={900} text="normal baby: 7 lb" c="#ffc4d0" size={48} />
			<Say f={f} at={B.w('thousand')} text="1,007 POUNDS" y={140} size={140} color={GOLD} stamp />
			<Grade tint="#ffd08a" tintA={0.05} vig={0.4} />
		</g>
	);
};
export const Born2: ShotFC = ({f}) => {
	const B = beats('born2');
	const hit = 54;
	const t = clamp(f / hit);
	const [sx, sy] = quake(f, [hit], 60, 24);
	const by = lerp(80, 780, easeIn(t));
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, lerp(420, 560, t), f < hit ? 1 : lerp(1.2, 1.1, ramp(f, hit, 30)))}>
				<Suburb f={f} gy={900} hole={f >= hit} />
				{f < hit ? (
					<g>
						<g transform={`translate(${lerp(300, 960, t)},${by - 160}) rotate(${lerp(0, 60, t)})`}>
							<Stork f={f * 2} strain={1} s={1.05} expr="pain" />
						</g>
						<g transform={`translate(${lerp(500, 1000, t)},${by - 60})`}>
							<Bundle s={1.1} sag={1.4} f={f * 3} />
						</g>
					</g>
				) : null}
				<Debris f={f} at={hit} x={960} y={480} n={34} pow={1.7} spread={2.4} c={['#4a9a7a', '#d8f0c8', '#c98d5a', '#c0665a']} size={30} />
				<Dust f={f} at={hit} x={960} y={500} s={3} n={26} len={46} />
				{/* one feather and the cap come down last */}
				{f > hit + 4 ? (
					<g>
						<path d="M0,0 q30,-20 60,0 q-30,16 -60,0Z" fill="#fff" stroke={INK} strokeWidth={4} transform={`translate(${1100 + Math.sin((f - hit) / 7) * 60},${lerp(120, 640, clamp((f - hit) / 48))}) rotate(${Math.sin((f - hit) / 7) * 30})`} />
						<g transform={`translate(${830 + Math.sin((f - hit) / 6) * 30},${lerp(60, 700, clamp((f - hit) / 44) ** 1.4)}) rotate(${(f - hit) * 6})`}>
							<path d="M-34,10 C-30,-26 26,-28 32,6Z" fill={lit('#2f6fe0')} stroke={INK} strokeWidth={5} />
						</g>
					</g>
				) : null}
			</g>
			<Say f={f} at={B.w('almost')} out={hit - 4} text="ALMOST..." y={950} size={120} />
			<Bang f={f} at={hit} x={960} y={250} text="KRA-KOOOM!" size={210} life={36} />
			<Flash f={f} at={hit} len={8} />
			<Grade tint="#ffd08a" tintA={0.05} vig={0.42} />
		</g>
	);
};

const CraterRoom: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
	<g>
		<rect x={-1400} y={-900} width={4800} height={2900} fill={vert('#ffdfc0', '#f2b890')} />
		<path d="M640,-900 L1280,-900 L1210,-20 L1120,40 L1040,-10 L960,50 L860,0 L780,40 L700,-20Z" fill="#8fd4ff" stroke={INK} strokeWidth={8} />
		<path d="M700,-60 L1220,-60 L1480,1100 L440,1100Z" fill="#fffbe0" opacity={0.36} />
		<rect x={-1400} y={760} width={4800} height={1200} fill={vert('#d0945c', '#a06a3c')} />
		<Cracks x={960} y={900} k={1} s={2.3} n={14} seed={6} flat={0.2} />
		<Crater x={960} y={900} r={330} c="#8a5a3a" />
		{children}
		{Array.from({length: 18}).map((_, i) => {
			const T = 110;
			const t = ((f + i * 13) % T) / T;
			return <circle key={i} cx={720 + rnd(i) * 480} cy={-40 + t * 900} r={4 + rnd(i + 3) * 6} fill="#fff6d8" opacity={0.7 * (1 - t)} />;
		})}
	</g>
);
export const Born3: ShotFC = ({f}) => {
	const B = beats('born3');
	const down = ramp(f, B.s(1) - 8, 26);
	return (
		<g>
			<g transform={cam(960, lerp(420, 800, down), lerp(1.15, 2.1, down))}>
				<CraterRoom f={f}>
					<g transform="translate(960,930) scale(1.05)">
						<VBaby f={f} expr={f > B.s(3) ? 'grin' : 'smile'} lookY={-0.6} lookX={Math.sin(f / 14)} amp={1.4} />
					</g>
					<Dust f={f} at={0} x={960} y={900} s={2.4} n={18} len={50} />
				</CraterRoom>
				<Pal look={MOM} x={530} y={940} f={f} s={1.6} pose={{...P_STAND, lean: 14, tilt: 12, armR: [60, 60]}} expr={f < B.s(1) ? 'shock' : 'smile'} lookX={1} lookY={0.8} turn={0.6} />
				<Pal look={DAD} x={1400} y={940} f={f} s={1.7} flip pose={{...P_STAND, lean: 14, tilt: 12, armL: [10, 90]}} expr="shock" lookX={1} lookY={0.8} turn={0.6} />
			</g>
			<Say f={f} at={B.s(2)} out={B.s(3) - 4} text="7 LB OF BABY" size={110} color="#ffd0dc" />
			<Say f={f} at={B.s(3)} text="1,000 LB OF IRON" size={120} color={GOLD} stamp />
			<Grade tint="#ffb36b" tintA={0.06} vig={0.5} />
		</g>
	);
};
export const Born3b: ShotFC = ({f}) => {
	const B = beats('born3b');
	const m = B.l('mom1'), d = B.l('dad1');
	const dad = f > d.a - 4;
	return (
		<g>
			<g transform={cam(dad ? 1270 : 640, 570, 1.42)}>
				<CraterRoom f={f}>
					<g transform="translate(960,930) scale(1.05)">
						<VBaby f={f} expr={dad ? 'smile' : 'grin'} lookX={dad ? 1 : -1} lookY={-0.6} amp={1.6} />
					</g>
				</CraterRoom>
				<Pal look={MOM} x={590} y={960} f={f} s={1.7} pose={{...P_STAND, lean: 12, armL: [-20, 130], armR: [30, 120]}} expr="content" talk={f > m.a && f < m.b ? Math.abs(Math.sin(f / 2.4)) * 0.8 : 0} turn={0.6} />
				<Pal look={DAD} x={1370} y={960} f={f} s={1.8} flip pose={{...P_POINT, armR: [70, 20], lean: 8}} expr="worried" talk={f > d.a && f < d.b ? Math.abs(Math.sin(f / 2.4)) * 0.8 : 0} lookX={1} lookY={0.7} turn={0.5} />
			</g>
			<Talk f={f} at={m.a} out={m.b + 3} x={1180} y={130} text="Aww! Look at that tiny nose!" tail={-3} />
			<Talk f={f} at={d.a} out={d.b + 14} x={640} y={150} text="Honey. Look at that tiny... vest." tail={3} />
			<Grade tint="#ffb36b" tintA={0.06} vig={0.5} />
		</g>
	);
};

const Cot: React.FC = () => (
	<g transform="translate(960,900)">
		<ellipse cy={8} rx={330} ry={26} fill="#1a0f30" opacity={0.25} />
		<path d="M-250,-150 L-210,0 M250,-150 L210,0 M-250,-150 L210,0 M250,-150 L-210,0" stroke={INK} strokeWidth={26} strokeLinecap="round" />
		<path d="M-250,-150 L-210,0 M250,-150 L210,0 M-250,-150 L210,0 M250,-150 L-210,0" stroke="#c9ccd4" strokeWidth={15} strokeLinecap="round" />
		<path d="M-300,-190 Q0,-130 300,-190 L300,-150 Q0,-90 -300,-150Z" fill={lit('#ffffff')} stroke={INK} strokeWidth={6} />
	</g>
);
export const Born4: ShotFC = ({f}) => {
	const B = beats('born4');
	const mag = B.s(3);
	const on = f > B.w('magnet') + 14;
	const pull = f > B.s(1) && f < B.s(2);
	const saw = f > B.s(2) && f < mag;
	const j = pull ? Math.sin(f * 1.5) * 10 : 0;
	const stick = ramp(f, B.w('magnet') + 18, 10);
	const [sx, sy] = quake(f, [B.w('magnet') + 28], 40);
	const gx = keys(f, [[mag, 2300], [mag + 30, 1480], [B.w('magnet') + 18, 1440], [B.w('magnet') + 28, 1250]]);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, 590, f < B.s(1) ? 1.1 : 1.3, pull ? Math.sin(f / 3) : 0)}>
				<Hospital f={f} red={on ? 0.5 + 0.5 * Math.sin(f / 3) : 0} />
				<Cot />
				<g transform={`translate(${960 + j * 0.3},742)`}>
					<VBaby f={f} s={1.0} expr={saw ? 'laugh' : pull ? 'grin' : on ? 'shock' : 'smile'} lookX={f > mag ? 1 : Math.sin(f / 9)} amp={2} />
				</g>
				{f < mag + 14 ? (
					<g>
						<Pal look={DOC} x={620 - j} y={950} f={f} s={1.6} pose={pull ? {...P_REACH, armL: [76, 8], armR: [84, 4], lean: -14} : saw ? {...P_REACH, armR: [78 + Math.sin(f * 0.9) * 14, 6]} : P_THINK} expr={pull ? 'determined' : saw ? 'nervous' : 'think'} turn={0.6} holdR={saw ? <g transform="translate(0,12) rotate(-90)"><Saw s={1.1} worn={ramp(f, B.s(2), 30)} /></g> : undefined} />
						<Pal look={{...DOC, hair: 'short', skin: '#8a5a3b', glasses: false}} x={1310 + j} y={950} f={f} s={1.65} flip pose={pull ? {...P_REACH, armL: [76, 8], armR: [84, 4], lean: -14} : P_SHRUG} expr={pull ? 'determined' : 'worried'} turn={0.6} />
						{saw ? [0, 1, 2, 3, 4].map((i) => <path key={i} d="M0,0 l0,-16" stroke={i % 2 ? '#fff' : GOLD} strokeWidth={7} strokeLinecap="round" transform={`translate(${890 + rnd(f + i) * 50},${660 - rnd(f * 2 + i) * 60}) rotate(${rnd(i + f) * 360})`} />) : null}
						{pull ? <Sweat x={700} y={440} s={1.5} /> : null}
					</g>
				) : null}
				{f > mag ? (
					<g>
						<Pal look={GARY} x={gx + 120} y={950} f={f} s={1.6} flip pose={{...P_REACH, armL: [80, 0], armR: [92, -4], lean: stick > 0.2 ? 24 : 0}} expr={stick > 0.2 ? 'shock' : 'grin'} turn={0.5} />
						<g transform={`translate(${gx - 60},${760}) rotate(90)`}>
							<Magnet f={f} s={0.95} on={on && stick < 1 ? 1 : 0} />
						</g>
					</g>
				) : null}
			</g>
			<Say f={f} at={B.s(1)} out={B.s(2) - 3} text="THEY PULL." size={110} />
			<Say f={f} at={B.s(2)} out={mag - 3} text="THEY SAW." size={110} />
			<Pill f={f} at={B.w('gary')} x={1500} y={190} text="GARY" c="#ffb627" size={70} />
			<Bang f={f} at={B.w('magnet') + 28} x={620} y={230} text="CLANG!" size={190} life={34} />
			<Grade tint="#a0e0e0" tintA={0.05} vig={0.45} />
		</g>
	);
};
export const Born4b: ShotFC = ({f}) => {
	return (
		<g>
			<g transform={cam(960, 610, 1.7 + f * 0.003, Math.sin(f / 4) * 0.8)}>
				<Hospital f={f} red={0.4 + 0.4 * Math.sin(f / 3)} />
				<Cot />
				<g transform="translate(890,742)">
					<VBaby f={f} s={1.0} expr="laugh" lookX={1} amp={3} />
				</g>
				<g transform={`translate(1060,690) rotate(${90 + Math.sin(f / 3) * 3})`}>
					<Magnet f={f} s={0.95} />
				</g>
				<Pal look={GARY} x={1240} y={880 + Math.sin(f / 4) * 10} rot={-20 + Math.sin(f / 4) * 5} f={f} s={1.5} flip pose={{...run(f / 9, 0.9), armL: [96, 0], armR: [100, 0]}} expr="nervous" noShadow />
				{/* everything metal in the room arrives */}
				{[0, 1, 2, 3, 4, 5].map((i) => {
					const t = clamp((f - i * 7) / 16);
					const a = i * 1.05 + 0.4;
					return (
						<g key={i} transform={`translate(${lerp(960 + Math.cos(a) * 1100, 1010 + Math.cos(a) * 90, easeIn(t))},${lerp(600 + Math.sin(a) * 700, 660 + Math.sin(a) * 80, easeIn(t))}) rotate(${t * 400 + i * 40})`}>
							{i % 3 === 0 ? <Saw s={0.6} /> : i % 3 === 1 ? <rect x={-50} y={-9} width={100} height={18} rx={9} fill={lit('#d5dcec')} stroke={INK} strokeWidth={5} /> : <g transform="scale(0.6)"><Chair c="#c9ccd4" /></g>}
						</g>
					);
				})}
			</g>
			<Grade tint="#a0e0e0" tintA={0.05} vig={0.45} />
		</g>
	);
};

/** A balance: vest on one side, 1,000-lb things slam onto the other. */
export const Born5: ShotFC = ({f}) => {
	const B = beats('born5');
	const at = [B.s(1), B.s(2), B.s(3)];
	const land = at.map((a) => a + 10);
	const cur = f < at[1] - 4 ? 0 : f < at[2] - 4 ? 1 : 2;
	const [sx, sy] = quake(f, land, 34, 14);
	const drop = (i: number) => lerp(-900, 0, easeIn(clamp((f - at[i]) / 10)));
	const bal = f < land[0] ? -13 : keys(f, [[land[0], -13], [land[0] + 8, 5], [land[0] + 18, 0]]) + Math.sin(f / 9) * 1.2;
	const hug = ramp(f, B.w('hug') - 8, 14);
	const bear = f > at[2] - 4;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<Lab f={f} c={['#2b5a78', '#5a4a2b', '#2b4a88'][cur]} />
			{!bear ? (
				<g transform="translate(960,930)">
					<path d="M-150,0 L-26,-520 L26,-520 L150,0Z" fill={lit('#c98d5a')} stroke={INK} strokeWidth={8} />
					<g transform={`translate(0,-520) rotate(${bal})`}>
						<rect x={-660} y={-18} width={1320} height={36} rx={14} fill={lit(GOLD)} stroke={INK} strokeWidth={7} />
						{[-560, 560].map((x) => (
							<g key={x} transform={`translate(${x},0) rotate(${-bal})`}>
								<path d="M0,0 L-210,330 M0,0 L210,330" stroke={INK} strokeWidth={8} />
								<path d="M-240,330 L240,330 L200,376 L-200,376Z" fill={lit('#e8b84a')} stroke={INK} strokeWidth={7} />
								{x < 0 ? (
									<g transform="translate(0,330)">
										<g transform="translate(0,-2) scale(1.12)">
											<VBaby f={f} expr={f > land[0] ? 'grin' : 'smile'} lookX={1} noShadow />
										</g>
									</g>
								) : (
									<g transform={`translate(0,${330 + drop(cur)})`}>
										{f > at[0] - 2 ? cur === 0 ? <Piano s={1.05} /> : <Horse f={f * 2} s={0.95} /> : null}
									</g>
								)}
							</g>
						))}
						<circle r={30} fill={ball('#fff')} stroke={INK} strokeWidth={6} />
					</g>
				</g>
			) : (
				<g transform={cam(960, 560, lerp(1.0, 1.12, ramp(f, at[2], 80)))}>
					<g transform={`translate(960,${1000 + drop(2)})`}>
						<PolarBear s={1.3} hug={hug} f={f}>
							<g transform="translate(0,-14) scale(0.62)">
								<You x={0} y={40} s={1.42} f={f} expr={hug > 0.6 ? 'dazed' : 'shock'} noShadow />
							</g>
						</PolarBear>
					</g>
					<Dust f={f} at={land[2]} x={960} y={1000} s={3} n={20} />
				</g>
			)}
			{land.slice(0, 2).map((l) => <Impact key={l} f={f} at={l} x={1520} y={720} s={1.8} />)}
			<Say f={f} at={3} out={at[0] - 3} text="HOW HEAVY IS THAT?" size={110} />
			<Say f={f} at={land[0]} out={at[1] - 5} text="= 1 GRAND PIANO" size={120} color={GOLD} stamp />
			<Say f={f} at={land[1]} out={at[2] - 5} text="= 1 HORSE" size={130} color={GOLD} stamp />
			<Say f={f} at={land[2]} out={B.s(4) - 3} text="= 1 POLAR BEAR HUG" size={115} color={GOLD} stamp y={120} />
			<Say f={f} at={B.s(4)} text="FOREVER." size={170} color={RED} stamp y={140} />
			<Grade tint={GOLD} tintA={0.04} vig={0.5} />
		</g>
	);
};

export const Born6: ShotFC = ({f}) => {
	const B = beats('born6');
	const press = B.w('flatten');
	const poof = B.s(1);
	const power = B.s(2);
	const k = f < press ? 0 : f < poof ? easeIn(clamp((f - press) / 7)) : 1 - pop(f, poof, 12);
	const [sx, sy] = quake(f, [press + 7, power], 34);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<Lab f={f} c={f > power ? '#7a5a1c' : '#403a78'} />
			<FocusLines f={f} amount={f > power ? 0.6 : 0} color={GOLD} cy={620} inner={430} />
			<circle cx={960} cy={680} r={520} fill={glow(GOLD, f > power ? 0.6 : 0.05)} />
			<g transform={`translate(960,960) scale(${2.1 + k * 1.2},${2.1 * (1 - k * 0.94)})`}>
				<VBaby f={f} expr={k > 0.5 ? 'dazed' : f > power ? 'grin' : 'smile'} amp={f > power ? 3 : 1} />
			</g>
			<g transform={`translate(960,${f < press ? lerp(-500, -260, f / press) : f < poof ? lerp(-260, 920, k) : lerp(920, -700, ramp(f, poof, 14))}) scale(1.5)`}>
				<IronWeight text="1000" sub="LB" />
			</g>
			{f > power ? (
				<g transform={`translate(960,640) scale(${pop(f, power, 12)}) rotate(${Math.sin(f / 20) * 3})`} opacity={0.95}>
					<path d="M0,-330 L290,-210 C290,60 190,220 0,320 C-190,220 -290,60 -290,-210Z" fill="none" stroke={GOLD} strokeWidth={18} strokeLinejoin="round" filter="url(#bloom)" />
				</g>
			) : null}
			<Dust f={f} at={press + 7} x={960} y={960} s={2.6} n={18} />
			<Say f={f} at={B.w('real')} out={poof - 4} text="REAL LIFE:" size={100} />
			<Bang f={f} at={press + 7} x={1450} y={420} text="SPLAT" size={180} color={RED} />
			<Say f={f} at={B.w('one')} out={power - 3} text="ONE SUPERPOWER" size={120} color={GOLD} />
			<Say f={f} at={power} text="YOU DON'T GET SQUISHED" size={120} color={GOLD} stamp />
			<Grade tint={GOLD} tintA={0.05} vig={0.5} />
		</g>
	);
};
export const Born6b: ShotFC = ({f}) => {
	const B = beats('born6b');
	const fl = B.w('floor'), fu = B.w('furniture'), fr = B.w('friends'), no = B.s(1);
	const item = (x: number, at: number, node: React.ReactNode, i: number) => {
		const k = pop(f, at, 9);
		const crush = easeIn(clamp((f - no - i * 5) / 6));
		return k <= 0.01 ? null : (
			<g transform={`translate(${x},880) scale(${k * (1 + crush * 0.35)},${k * (1 - crush * 0.82)})`}>{node}</g>
		);
	};
	const [sx, sy] = quake(f, [no + 6, no + 11, no + 16], 34);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<Lab f={f} c="#7a2c3a" />
			{item(430, fl, <g>{[0, 1, 2, 3].map((i) => <rect key={i} x={-230 + i * 6} y={-70 - i * 62} width={460} height={52} rx={6} fill={lit(i % 2 ? '#d0945c' : '#e0a868')} stroke={INK} strokeWidth={6} />)}</g>, 0)}
			{item(960, fu, <Chair s={1.9} c="#5fb4ff" />, 1)}
			{item(1490, fr, <Pal look={LEO} age={6} x={0} y={0} s={2} f={f} expr={f > no - 6 ? 'shock' : 'grin'} pose={f > no - 6 ? P_ARMSUP : {...P_CHEER, armR: [150 + Math.sin(f / 3) * 14, 20]}} />, 2)}
			{[430, 960, 1490].map((x, i) => (
				<g key={x} transform={`translate(${x},${lerp(-420, 850, easeIn(clamp((f - no - i * 5 + 4) / 9)))})`}>
					<IronWeight s={1.1} text="1000" />
				</g>
			))}
			{[430, 960, 1490].map((x, i) => <Dust key={x} f={f} at={no + 6 + i * 5} x={x} y={890} s={1.8} n={14} />)}
			<Pill f={f} at={fl} x={430} y={230} text="your floor" c="#ffd9a8" size={54} />
			<Pill f={f} at={fu} x={960} y={230} text="your furniture" c="#bfe3ff" size={54} />
			<Pill f={f} at={fr} x={1490} y={230} text="your friends" c="#ffe66b" size={54} />
			<Say f={f} at={B.w('deal')} text="NO DEAL." y={480} size={220} color={RED} stamp rot={-6} />
			<Grade tint={RED} tintA={0.05} vig={0.5} />
		</g>
	);
};
export const _unused = [Bubbles, Rope, MilkGlass, Heel, Burger, P_FACEPALM, P_LOOKUP, P_EXPLAIN, HostYou, Crib, HighChair, walk, mixP, KIDBOY, smooth];
