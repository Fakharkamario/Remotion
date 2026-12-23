// Shots: the bridge and the river.
import React from 'react';
import {beats, clamp, easeIn, easeOut, keys, lerp, mouthIn, pop, ramp, rnd} from './core';
import {Flash, FocusLines, Grade, SpeedLines, Sweat} from '../lang/kit/Fx';
import {ball, glow, lit, vert} from '../lang/kit/paint';
import {DAD, HLook, HPose, INK, KIDBOY, KID_A, KID_B, KID_C, MOM, P_ARMSUP, P_CHEER, P_LOOKUP, P_REACH, P_SHRUG, P_SIT, P_STAND, P_THINK, run, walk} from '../speed/kit/Hero';
import {CHEF, COACH, DRIVER, GARY, LADY, LEO, MAYA, PLAYER, PLAYER2, PLAYER3, Pal, Vest, You} from './kit/You';
import {Bang, Bubbles, Cracks, Debris, Dust, Fill, GOLD, Lab, Pill, RED, Rain, Rope, Say, ScaleRead, ShotFC, Splash, Talk, cam, quake, stomps, trudgePose} from './kit/fx';
import {Magnet, Sandwich, SchoolBus, Seesaw} from './kit/Props';
import {Bank, Bridge, DECK, EDGE, Playground, Rail, Under} from './kit/Sets';
import {BUS_KIDS, EdgeBus, SIT} from './shotsA';

const Wet: React.FC<{f: number}> = ({f}) => (
	<g>
		<Rain f={f} n={60} />
		<Grade tint="#6f86b0" tintA={0.12} vig={0.55} />
	</g>
);
const teeter = (f: number, base = 0, amp = 1.1) => base + Math.sin(f / 13) * amp + Math.sin(f / 5.3) * amp * 0.25;

export const Bus1: ShotFC = ({f}) => {
	const B = beats('bus1');
	const T = 32;
	const x = lerp(-700, 60, f / B.dur);
	const wave = ramp(f, B.w('like') - 20, 10);
	const [sx, sy] = quake(f, stomps(T, f), 5, 7);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(x + lerp(420, 250, wave), lerp(420, 470, wave), lerp(1.05, 1.5, wave))}>
				<Bridge f={f} broken={false}>
					<g transform={`translate(${x + 780 + f * 0.5},${DECK + Math.sin(f / 2.5) * 2})`}>
						<SchoolBus f={f} s={1.3} kids={BUS_KIDS} spin={f * 11} lamp />
						{[0, 1, 2, 3].map((i) => <circle key={i} cx={-450 - ((f * 5 + i * 34) % 140)} cy={-20 - ((f * 2 + i * 13) % 50)} r={12 + i * 5} fill="#d8dde8" opacity={0.4} />)}
					</g>
					<You x={x} y={DECK + 2} s={1.35} f={f} still pose={{...trudgePose(f, T, 1), ...(wave > 0.5 ? {armR: [140 + Math.sin(f / 3) * 20, 20] as [number, number]} : {})}} expr={wave > 0.5 ? 'smile' : 'content'} lookX={1} turn={0.5} />
					{stomps(T, f).slice(-3).map((h) => <Splash key={h} f={f} at={h} x={lerp(-700, 60, h / B.dur) + 40} y={DECK} s={0.32} n={8} />)}
					<Rail to={3000} />
				</Bridge>
				<Rain f={f} />
			</g>
			<Say f={f} at={4} out={B.s(1) - 3} text="AGE 17" y={140} size={150} color={GOLD} stamp />
			<Say f={f} at={B.s(1)} out={B.s(2) - 3} text="FRIDAY AFTERNOON" y={140} size={110} />
			<Wet f={f + 30} />
		</g>
	);
};

export const Bus2: ShotFC = ({f}) => {
	const B = beats('bus2');
	const slide = B.w('slides') - 4;
	const spin = B.s(2) - 6;
	const crash = Math.min(B.dur - 34, spin + 58);
	const broke = f > crash;
	const u = clamp((f - slide) / (crash - slide));
	const x = lerp(160, EDGE, u * u * 0.4 + u * 0.6);
	const turns = clamp((f - spin) / (crash - spin));
	const sc = f > spin ? Math.cos(turns * Math.PI * 4) : 1;
	const [sx, sy] = quake(f, [crash], 90, 34);
	const d = f - crash;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(lerp(x + 100, 900, broke ? 1 : 0), 480, broke ? 1.05 : lerp(1.5, 1.2, u), f > slide && !broke ? Math.sin(f / 5) * 3 : 0)}>
				<Bridge f={f} broken={broke} skid={u}>
					<g transform={`translate(${x},${DECK}) rotate(${broke ? 14 * Math.exp(-d / 10) * Math.cos(d / 5) + 3 : f > slide ? Math.sin(f / 3) * 3 : 0}) scale(${Math.abs(sc) < 0.16 ? 0.16 * (sc < 0 ? -1 : 1) : sc},1)`}>
						<SchoolBus f={f} s={1.3} kids={BUS_KIDS} scared={f > slide} spin={f * 26} lamp driver={DRIVER} />
					</g>
					{f > slide && !broke ? [0, 1, 2, 3].map((i) => <Splash key={i} f={f} at={slide + i * 18} x={x - 200 + i * 60} y={DECK} s={0.8} n={14} c="#d8ecff" />) : null}
					<Debris f={f} at={crash} x={EDGE + 40} y={DECK} n={34} c={['#6c7484', '#a8504a', '#8c95a6']} pow={1.4} size={38} spread={2} />
					<Dust f={f} at={crash} x={EDGE} y={DECK + 40} s={3.6} n={24} c="#c8d0dc" />
				</Bridge>
				<Rain f={f} />
			</g>
			{f > spin && !broke ? <SpeedLines f={f} amount={0.7} /> : null}
			<Bang f={f} at={slide + 4} x={500} y={210} text="SKREEEEE" size={160} life={40} color="#fff" />
			<Bang f={f} at={crash} x={1180} y={260} text="CRRRRUNCH!" size={210} life={34} color={RED} />
			<Flash f={f} at={crash} len={7} />
			<Wet f={f + 30} />
		</g>
	);
};
export const Bus3: ShotFC = ({f}) => {
	const B = beats('bus3');
	const z = ramp(f, B.s(1) - 6, 40);
	return (
		<g>
			<g transform={cam(lerp(1060, 1060, z), lerp(480, 640, z), lerp(1.8, 0.82, z))}>
				<Bridge f={f}>
					<EdgeBus f={f} a={teeter(f, 3, 2)} />
					<Rail />
				</Bridge>
				{[0, 1, 2, 3].map((i) => {
					const t = (f + i * 23) % 60;
					return <path key={i} d="M-12,-8 L10,-12 L14,8 L-8,12Z" fill="#6c7484" stroke={INK} strokeWidth={4} transform={`translate(${EDGE + 10 + i * 12},${DECK + 80 + t * t * 0.4}) rotate(${t * 9})`} />;
				})}
				<g opacity={ramp(f, B.s(2), 10)}>
					<path d={`M${EDGE + 210},${DECK + 110} L${EDGE + 210},1080 m-26,-34 l26,38 l26,-38`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					<path d={`M${EDGE + 210},${DECK + 110} L${EDGE + 210},1080 m-26,-34 l26,38 l26,-38`} stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				</g>
				<Rain f={f} />
			</g>
			<Say f={f} at={B.s(1)} text="HALF ON" x={480} y={150} size={130} />
			<Say f={f} at={B.s(2)} text="HALF ON NOTHING" x={1350} y={150} size={130} color={RED} />
			<Wet f={f + 30} />
		</g>
	);
};

/** Cutaway of the bus: seats, kids, driver, tilting as one. */
const Inside: React.FC<{f: number; a: number; pack?: number; scared?: boolean; hold?: boolean; talk?: number; look?: number; children?: React.ReactNode}> = ({f, a, pack, hold, talk = 0, look = 0, children}) => (
	<g transform={`rotate(${a},960,760)`}>
		<rect x={-700} y={120} width={3000} height={830} rx={40} fill={vert('#ffd98a', '#e8a83a')} stroke={INK} strokeWidth={12} />
		<rect x={-700} y={120} width={3000} height={70} fill={lit('#f4f1ea')} stroke={INK} strokeWidth={8} />
		{Array.from({length: 7}).map((_, i) => (
			<g key={i}>
				<rect x={-190 + i * 290} y={230} width={240} height={230} rx={22} fill={vert('#7a90ac', '#4a6078')} stroke={INK} strokeWidth={9} />
				{[0, 1, 2, 3].map((j) => <path key={j} d={`M${-160 + i * 290 + j * 60},${250 + ((f * 5 + j * 47 + i * 31) % 150)} l-8,36`} stroke="#d8ecff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />)}
			</g>
		))}
		{[0, 1, 2, 3, 4].map((i) => {
			const l = [KID_A, LEO, KID_C, MAYA, KID_B][i];
			const x = 120 + i * 290;
			return (
				<g key={i}>
					<path d={`M${x - 100},560 q0,-60 40,-60 q40,0 40,60 L${x - 10},800 L${x + 90},800 L${x + 90},860 L${x - 100},860Z`} fill={lit('#3a6ab0')} stroke={INK} strokeWidth={8} />
					<Pal look={l} age={13} x={x + 20} y={890} s={1.45} f={f} still pose={hold ? {...P_SIT, armL: [30, 80], armR: [40, 80]} : {...P_SIT, armL: [-120, -20], armR: [120, 20]}} expr={hold ? 'nervous' : 'shock'} lookX={look} noShadow blink={false} />
				</g>
			);
		})}
		<rect x={-700} y={890} width={3000} height={60} fill={lit('#5a5a6e')} stroke={INK} strokeWidth={8} />
		{/* driver up front */}
		<path d="M1600,560 q0,-60 40,-60 q40,0 40,60 L1690,800 L1780,800 L1780,860 L1600,860Z" fill={lit('#33364a')} stroke={INK} strokeWidth={8} />
		<Pal look={DRIVER} x={1730} y={905} s={1.55} f={f} flip={talk > 0 || look < 0} pose={{...P_SIT, armL: [70, 10], armR: [74, 10]}} expr="nervous" talk={talk} noShadow />
		{pack !== undefined ? (
			<g transform={`translate(${lerp(-60, 1540, pack)},884) rotate(${Math.sin(f / 6) * 4})`}>
				<path d="M-60,0 L-66,-90 Q-60,-140 0,-140 Q60,-140 66,-90 L60,0Z" fill={lit('#e63946')} stroke={INK} strokeWidth={8} />
				<rect x={-40} y={-64} width={80} height={50} rx={10} fill={lit('#ff7a84')} stroke={INK} strokeWidth={6} />
				<path d="M-22,-140 q22,-34 44,0" stroke={INK} strokeWidth={10} fill="none" />
				<circle cx={0} cy={-100} r={14} fill={GOLD} stroke={INK} strokeWidth={5} />
			</g>
		) : null}
		{children}
	</g>
);
const Outside: React.FC<{f: number}> = ({f}) => (
	<g>
		<rect x={-200} y={-200} width={2400} height={1500} fill={vert('#4a5670', '#5a7488')} />
		{Array.from({length: 30}).map((_, i) => <path key={i} d={`M${rnd(i) * 2000},${((rnd(i + 9) * 1200 + f * 40) % 1300) - 60} l-14,60`} stroke="#d8ecff" strokeWidth={4} opacity={0.5} />)}
	</g>
);
export const Bus4: ShotFC = ({f}) => {
	const B = beats('bus4');
	const l = B.l('drv1');
	const v = f < l.b + 6;
	const br = Math.sin(f / 9);
	const a = lerp(3, 11, ramp(f, l.b, B.dur - l.b)) + (v ? 0 : br * 1.6);
	return (
		<g>
			<Outside f={f} />
			<g transform={v ? cam(1650, 560, 2.1) : cam(960, 580, 0.92)}>
				<Inside f={f} a={a} hold talk={mouthIn('bus4', f) * (v ? 1 : 0)} look={v ? 0.8 : 1}>
					{!v ? [0, 1, 2, 3, 4].map((i) => <g key={i} opacity={0.5 + 0.5 * br}><circle cx={250 + i * 290 + br * 10} cy={560} r={20} fill="#fff" opacity={0.6} /><circle cx={280 + i * 290 + br * 16} cy={540} r={13} fill="#fff" opacity={0.6} /></g>) : null}
				</Inside>
			</g>
			<Talk f={f} at={l.a} out={l.b + 5} x={560} y={260} text="Nobody. Move." tail={5} size={92} />
			{!v ? (
				<g transform="translate(1660,140)">
					<path d="M-130,40 A130,130 0 0 1 130,40" stroke={INK} strokeWidth={40} fill="none" />
					<path d="M-130,40 A130,130 0 0 1 130,40" stroke="#fff" strokeWidth={24} fill="none" />
					<path d="M60,-74 A130,130 0 0 1 130,40" stroke={RED} strokeWidth={24} fill="none" />
					<path d="M0,40 L0,-86" stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${a * 6},0,40)`} />
					<circle cy={40} r={18} fill={INK} />
				</g>
			) : null}
			<Grade tint="#6f86b0" tintA={0.1} vig={0.6} />
		</g>
	);
};
export const Bus4b: ShotFC = ({f}) => {
	const B = beats('bus4b');
	const s0 = B.w('backpack') - 8;
	const out = B.s(3) - 6;
	const p = keys(f, [[s0, 0], [B.s(1), 0.32], [B.s(2), 0.5], [out - 4, 1]]);
	const inside = f < out;
	const lean = ramp(f, out + 8, 60);
	return (
		<g>
			{inside ? (
				<g>
					<Outside f={f} />
					<g transform={cam(lerp(620, 1240, p), 640, 1.35)}>
						<Inside f={f} a={lerp(7, 12, p)} hold pack={p} look={p < 0.5 ? -0.6 : 0.9} />
					</g>
				</g>
			) : (
				<g transform={cam(lerp(1060, 1200, lean), 560, lerp(1.1, 1.3, lean), lerp(0, -4, lean))}>
					<Bridge f={f}>
						<EdgeBus f={f} a={lerp(4, 23, lean) + Math.sin(f / 3) * lean} />
						<Rail />
						<Debris f={f} at={out + 26} x={EDGE - 10} y={DECK + 40} n={10} c="#6c7484" />
					</Bridge>
					<Rain f={f} />
				</g>
			)}
			<Bang f={f} at={s0} x={420} y={170} text="fwump" size={110} color="#fff" />
			<Say f={f} at={B.s(1)} out={B.s(2) - 2} text="ssssslide..." y={140} size={100} />
			<Bang f={f} at={out - 4} x={1440} y={220} text="bonk." size={120} color="#fff" />
			<Bang f={f} at={out + 14} x={560} y={230} text="CREEEEEAK" size={170} color={RED} life={70} />
			{!inside ? <Wet f={f} /> : <Grade tint="#6f86b0" tintA={0.1} vig={0.6} />}
		</g>
	);
};

/** The penny drops: bus morphs into the seesaw from age six. */
export const Bus5: ShotFC = ({f}) => {
	const B = beats('bus5');
	const flash = B.s(1) + 6;
	const saw = B.s(1) + 14, diag = B.s(2) - 4;
	const far = ramp(f, B.w('far') - 6, 26);
	const m = f < flash ? 0 : f < diag ? 1 : 2;
	const x = lerp(-90, -560, far);
	const tilt = lerp(13, -5, far);
	return (
		<g>
			{m === 0 ? (
				<g>
					<g transform={cam(-60, 330, lerp(2.0, 2.7, f / flash))}>
						<Bridge f={f}>
							<You x={-60} y={DECK + 2} s={1.35} f={f} pose={P_STAND} expr={f > B.w('realize') ? 'shock' : 'worried'} lookX={1} lookY={-0.1} />
						</Bridge>
						<Rain f={f} />
					</g>
					<FocusLines f={f} amount={0.5 * ramp(f, B.w('realize'), 10)} />
				</g>
			) : m === 1 ? (
				<g>
					<g transform={cam(960, 700, 1.25)}>
						<Playground f={f}>
							<g transform="translate(960,980)">
								<Seesaw a={-13 + 30 * easeOut((f - saw - 14) / 4)} L={400} left={f < saw + 15 ? <Pal look={LEO} age={6} x={0} y={40} s={1.6} f={f} pose={P_SIT} expr="grin" noShadow /> : null} />
							</g>
							{f >= saw + 15 ? <Pal look={LEO} age={6} x={600 - (f - saw - 15) * 2} y={860 - (f - saw - 15) * 60} s={1.6} f={f} rot={(f - saw) * 20} pose={P_ARMSUP} expr="shock" noShadow /> : null}
							<You age={6} x={1325} y={lerp(300, 1016, easeIn(clamp((f - saw + 4) / 18)))} s={1.65} f={f} pose={P_SIT} expr="grin" noShadow />
						</Playground>
					</g>
					<Fill c="#e8c890" a={0.28} />
					<rect x={0} y={0} width={1920} height={70} fill="#14101f" /><rect x={0} y={1010} width={1920} height={70} fill="#14101f" />
				</g>
			) : (
				<g>
					<Lab f={f} c="#2b4a78" />
					<g transform="translate(1010,820)">
						<path d="M-80,130 L0,0 L80,130Z" fill={lit('#ff8a3d')} stroke={INK} strokeWidth={8} />
						<g transform={`rotate(${tilt})`}>
							<rect x={-700} y={-18} width={1400} height={34} rx={14} fill={lit(GOLD)} stroke={INK} strokeWidth={8} />
							<g transform="translate(70,-18)"><SchoolBus f={f} s={1.15} kids={BUS_KIDS} scared={far < 0.6} driver={DRIVER} /></g>
							<You x={x} y={34} s={1.35} f={f} flip pose={P_SIT} expr={far > 0.8 ? 'determined' : 'think'} noShadow />
							<path d={`M0,58 L${x},58 M0,36 L0,80 M${x},36 L${x},80`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
							<path d={`M0,58 L${x},58 M0,36 L0,80 M${x},36 L${x},80`} stroke={far > 0.1 ? '#7bffb0' : GOLD} strokeWidth={11} strokeLinecap="round" />
						</g>
					</g>
				</g>
			)}
			<Say f={f} at={B.w('seesaw')} out={B.s(2) - 4} text="IT'S A SEESAW" y={170} size={150} color={GOLD} stamp />
			<Say f={f} at={B.s(2)} out={B.s(3) - 3} text="NOT HOW HEAVY" y={140} size={120} />
			<Say f={f} at={B.s(3)} text="HOW FAR FROM THE MIDDLE" y={140} size={120} color="#7bffb0" />
			<Flash f={f} at={flash} len={7} /><Flash f={f} at={diag} len={5} />
			<Grade tint="#6f86b0" tintA={0.06} vig={0.5} />
		</g>
	);
};
export const Bus6: ShotFC = ({f}) => {
	const B = beats('bus6');
	const T = 20;
	const v = 6.2;
	const x0 = -760;
	const hits = stomps(T, f);
	const [sx, sy] = quake(f, hits, 24, 9);
	const x = x0 + f * v;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(x + 190, 430, lerp(1.7, 1.3, f / B.dur), Math.sin(f / 6) * 1.6)}>
				<Bridge f={f}>
					<EdgeBus f={f} a={lerp(14, 21, f / B.dur)} />
					{hits.map((h) => <Cracks key={h} x={x0 + h * v + 50} y={DECK + 8} k={0.7 * easeOut((f - h) / 5)} s={1.1} n={8} seed={h} />)}
					{hits.slice(-3).map((h) => <Debris key={h} f={f} at={h} x={x0 + h * v + 40} y={DECK} n={9} c="#6c7484" pow={0.8} />)}
					{hits.slice(-3).map((h) => <Dust key={`d${h}`} f={f} at={h} x={x0 + h * v + 40} y={DECK} s={1.3} c="#c8d8e8" />)}
					{hits.slice(-3).map((h) => <Debris key={`b${h}`} f={f} at={h + 3} x={x0 + h * v} y={DECK + 90} n={6} c="#6c7484" pow={0.3} />)}
					<You x={x} y={DECK + 2} s={1.4} f={f} still pose={{...run(f / T, 0.95), lean: 14}} expr="determined" lookX={1} turn={0.5} wind={0.7} sq={0.07 * Math.exp(-(f - (hits[hits.length - 1] ?? 0)) / 2.5)} />
				</Bridge>
				<Rain f={f} />
			</g>
			<SpeedLines f={f} amount={0.6} />
			{hits.map((h, i) => <Bang key={h} f={f} at={h} x={i % 2 ? 1480 : 420} y={i % 3 ? 210 : 330} text={['THOOM', 'DOOM', 'BOOM'][i % 3]} size={130} life={11} />)}
			<Say f={f} at={B.s(2)} text="THE BRIDGE IS NOT A FAN" y={980} size={100} color={RED} />
			<Wet f={f + 30} />
		</g>
	);
};
export const Bus7: ShotFC = ({f}) => {
	const B = beats('bus7');
	const one = B.s(2) - 6;
	const back = EDGE - 640;
	const turn = ramp(f, one, 14);
	return (
		<g>
			<g transform={cam(lerp(620, 540, turn), 370, lerp(1.7, 2.5, ramp(f, 0, B.dur)))}>
				<Bridge f={f}>
					<EdgeBus f={f} a={lerp(21, 25, f / B.dur) + Math.sin(f / 4) * 0.7} />
					<You x={back + 20} y={DECK + 2} s={1.4} f={f} pose={f < B.s(1) - 3 ? {...P_REACH, armL: [40 + Math.sin(f / 3) * 10, 20]} : f < one ? {...P_STAND, armL: [-40, -40], armR: [40, 40]} : {...P_STAND, armL: [-40, 100], armR: [40, -100]}} expr={turn > 0.5 ? 'determined' : f < B.s(1) - 3 ? 'nervous' : 'think'} lookX={turn > 0.5 ? 0 : 1} turn={lerp(0.6, 0, turn)} glowK={turn} />
					<Rail />
				</Bridge>
				<Rain f={f} />
			</g>
			{f < one ? (
				<g>
					<Pill f={f} at={B.w('grab')} out={B.s(1) + 10} x={300} y={180} text="grab it?  nope" c="#ff9a9a" size={50} />
					<Pill f={f} at={B.w('pull')} out={one} x={300} y={290} text="pull it?  nope" c="#ff9a9a" size={50} />
				</g>
			) : null}
			<FocusLines f={f} amount={0.45 * turn} color={GOLD} />
			<Wet f={f + 30} />
		</g>
	);
};
export const Bus8: ShotFC = ({f}) => {
	const B = beats('bus8');
	const slam = B.e(0) + 4;
	const d = f - slam;
	const [sx, sy] = quake(f, [slam], 120, 34);
	const a = d < 0 ? 25 : 25 * Math.exp(-d / 5) * Math.cos(d / 5.5) - (d < 8 ? 2 : 0);
	const u = clamp((f - slam + 12) / 12);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(lerp(620, 960, ramp(f, slam - 2, 12)), lerp(330, 480, ramp(f, slam - 2, 12)), lerp(2.2, 1.12, ramp(f, slam - 2, 12)))}>
				<Bridge f={f}>
					<EdgeBus f={f} a={a} you={d >= 0 ? {expr: d < 24 ? 'squint' : 'neutral', lookX: 0.6, holdR: null, sq: 0.14 * Math.exp(-d / 4)} : null} />
					{d < 0 ? <You x={430 + u * 10} y={DECK - Math.sin(u * Math.PI) * 60 - u * 200} s={1.4} f={f} pose={u > 0 ? P_SIT : {...P_STAND, legL: [20, 30], legR: [24, 40]}} expr="determined" noShadow={u > 0} /> : null}
					<Debris f={f} at={slam} x={500} y={DECK} n={24} c={['#6c7484', '#ffb627']} pow={1.2} spread={2} />
					<Dust f={f} at={slam} x={500} y={DECK} s={3.6} n={24} c="#c8d8e8" />
					<Rail />
				</Bridge>
				<Rain f={f} />
			</g>
			<Bang f={f} at={slam} x={1000} y={210} text="WHUMP." size={270} life={44} />
			<FocusLines f={f} amount={d >= 0 && d < 16 ? 0.8 : 0} />
			<Flash f={f} at={slam} len={8} />
			<Wet f={f + 30} />
		</g>
	);
};
export const Bus9: ShotFC = ({f}) => {
	const B = beats('bus9');
	const stop = B.s(1), br = B.s(2) - 6;
	const meas = ramp(f, B.w('far') - 10, 24) * (1 - ramp(f, br - 4, 10));
	const exhale = f - br;
	return (
		<g>
			{f < br ? (
				<g transform={cam(lerp(640, 900, ramp(f, 30, 60)), 460, lerp(1.7, 1.12, ramp(f, 30, 60)))}>
					<Bridge f={f}>
						<EdgeBus f={f} a={teeter(f, 0, f > stop ? 0.3 : 1.4)} you={{holdR: null, expr: f > stop ? 'content' : 'determined', lookX: 0.7}}>
							{meas > 0 ? (
								<g>
									<path d={`M0,56 L${-452 * meas},56 M0,30 L0,82 M${-452 * meas},30 L${-452 * meas},82`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
									<path d={`M0,56 L${-452 * meas},56 M0,30 L0,82 M${-452 * meas},30 L${-452 * meas},82`} stroke="#7bffb0" strokeWidth={12} strokeLinecap="round" />
								</g>
							) : null}
						</EdgeBus>
					</Bridge>
					<Rain f={f} />
				</g>
			) : (
				<g>
					<Outside f={f} />
					<g transform={cam(960, 580, 0.95)}>
						<Inside f={f} a={0} hold look={0} />
						{[0, 1, 2, 3, 4, 5].map((i) => {
							const p = clamp((exhale - 6 - i * 3) / 40);
							return <g key={i} opacity={(1 - p) * (p > 0 ? 1 : 0)}>{[0, 1, 2].map((j) => <circle key={j} cx={220 + i * 285 + p * 90 + j * 26} cy={570 - p * 50 - j * 8} r={18 + p * 20 - j * 3} fill="#fff" opacity={0.8} />)}</g>;
						})}
					</g>
					<Bang f={f} at={br + 6} x={960} y={150} text="PHEEEEEW" size={170} color="#fff" life={60} />
				</g>
			)}
			<Say f={f} at={4} out={B.w('far') - 12} text="1,000 LB" x={420} y={180} size={150} color={GOLD} />
			<Say f={f} at={B.w('far') - 4} out={stop - 3} text="AS FAR BACK AS POSSIBLE" y={150} size={110} color="#7bffb0" />
			<Say f={f} at={stop} out={br - 3} text="IT STOPS." y={160} size={170} color="#fff" stamp />
			<Wet f={f + 30} />
		</g>
	);
};
export const Bus10: ShotFC = ({f}) => {
	const B = beats('bus10');
	const maya = B.s(1) - 4;
	const l = B.l('maya2');
	const hop = (i: number) => {
		const at = 6 + i * 11;
		const t = f - at;
		return t < 0 ? null : t;
	};
	const looks: HLook[] = [KID_A, KID_B, KIDBOY, LEO, KID_C, KID_A, KID_B, KIDBOY, KID_C, LEO];
	const close = ramp(f, maya, 18);
	const give = ramp(f, B.w('hands'), 14);
	return (
		<g>
			<g transform={cam(lerp(520, 470, close), lerp(470, 380, close), lerp(1.35, 2.15, close))}>
				<Bridge f={f}>
					<EdgeBus f={f} a={teeter(f, 0, 0.4)} door={1} kids={f < maya ? BUS_KIDS : []} scared={false} you={{holdR: give > 0.95 ? undefined : null, ...(give > 0.95 ? {} : {}), expr: f > l.a ? 'smile' : 'neutral', lookX: 0.9, ...(give > 0.95 ? {holdR: <g transform="translate(2,18) rotate(-120)"><Sandwich s={0.62} /></g>} : {})}} />
					{looks.map((k, i) => {
						const t = hop(i);
						if (t === null || t > 80) return null;
						const u = clamp(t / 12);
						return <Pal key={i} look={k} age={13} x={t < 12 ? lerp(620, 470, u) : 470 - (t - 12) * 11} y={t < 12 ? lerp(DECK - 110, DECK, easeIn(u)) - Math.sin(u * Math.PI) * 60 : DECK + 2} s={1.25} f={f} flip pose={t < 12 ? P_ARMSUP : run(t / 12)} still expr={i % 2 ? 'relieved' : 'laugh'} />;
					})}
					{f > maya ? <Pal look={MAYA} x={lerp(520, 285, easeOut((f - maya) / 20))} y={DECK + 2} s={1.3} f={f} pose={{...P_STAND, armR: [lerp(10, 84, give) * (f > l.a ? 0.5 : 1), 10]}} expr={f > l.a ? 'grin' : 'smile'} talk={f > l.a ? mouthIn('bus10', f) : 0} lookX={0.9} turn={0.5} holdR={give > 0 && give < 0.95 ? <g transform="translate(0,14) rotate(-90)"><Sandwich s={0.62} /></g> : undefined} /> : null}
				</Bridge>
				<Rain f={f} />
			</g>
			<Say f={f} at={8} out={maya - 4} text={`${Math.min(11, Math.max(1, Math.floor((f - 6) / 9)))} OUT`} x={1500} y={170} size={150} color="#7bffb0" />
			<Talk f={f} at={l.a} out={l.b + 14} x={620} y={150} text="Don't get up." tail={2} size={80} />
			<Wet f={f + 30} />
		</g>
	);
};
export const Bus11: ShotFC = ({f}) => (
	<g>
		<g transform={cam(600, 380, lerp(3.0, 3.3, f / 60))}>
			<Bridge f={f}>
				<EdgeBus f={f} a={0} kids={[]} scared={false} bite={f > 22 ? 1 : 0} you={{expr: f > 22 ? 'content' : 'squint', lookX: 0, talk: f > 22 ? Math.abs(Math.sin(f / 3)) * 0.4 : 0}} />
			</Bridge>
			<Rain f={f} />
		</g>
		<Bang f={f} at={22} x={1400} y={260} text="chomp" size={120} color="#fff" />
		<Wet f={f + 30} />
	</g>
);
export const Bus12: ShotFC = ({f}) => {
	const B = beats('bus12');
	const safe = B.s(1) - 4, hear = B.s(2) + 6;
	const crackAt = B.e(3) + 4;
	const [sx, sy] = quake(f, [crackAt], 20, 14);
	const k = clamp((f - crackAt) / 26);
	const below = f > crackAt - 6;
	return (
		<g transform={`translate(${sx},${sy})`}>
			{below ? (
				<g transform={cam(600, 650, 2.8)}>
					<Bridge f={f} crack={Math.max(0.02, k)}>
						<EdgeBus f={f} a={0} kids={[]} driver={false} scared={false} you={{expr: 'shock', lookY: 1, bite: undefined} as never} />
					</Bridge>
					<Debris f={f} at={crackAt} x={580} y={DECK + 80} n={12} c="#6c7484" pow={0.4} size={14} />
				</g>
			) : (
				<g transform={cam(f < safe ? 470 : lerp(-160, 520, ramp(f, hear, 20)), f < safe ? 440 : 400, f < safe ? 1.5 : lerp(1.3, 2.4, ramp(f, hear, 20)))}>
					<Bridge f={f}>
						<EdgeBus f={f} a={0} door={1} kids={[]} driver={f < 8} scared={false} you={{expr: f > hear ? 'nervous' : 'smile', lookX: f > hear ? -0.8 : 0.8, tilt: 0} as never} />
						{f >= 8 ? <Pal look={DRIVER} x={f < 22 ? lerp(610, 420, clamp((f - 8) / 14)) : Math.max(-120, 420 - (f - 22) * 10)} y={f < 22 ? lerp(DECK - 110, DECK, easeIn((f - 8) / 14)) : DECK + 2} s={1.35} f={f} flip={420 - (f - 22) * 10 > -120} pose={420 - (f - 22) * 10 > -120 ? run(f / 13) : P_CHEER} still={420 - (f - 22) * 10 > -120} expr="relieved" /> : null}
						{[KID_A, LEO, KID_B, MAYA, KID_C, KIDBOY].map((l, i) => <Pal key={i} look={l} age={13} x={-760 + i * 110} y={DECK + 2 + (i % 2) * 14} s={1.25} f={f} pose={f > safe && f < hear ? P_CHEER : P_STAND} expr={f > hear ? 'worried' : 'laugh'} lookX={1} />)}
					</Bridge>
					<Rain f={f} />
				</g>
			)}
			<Say f={f} at={B.s(1)} out={B.s(2) - 3} text="EVERYONE IS SAFE" y={150} size={130} color="#7bffb0" />
			<Bang f={f} at={crackAt} x={1450} y={230} text="crick." size={150} color={RED} life={40} />
			<Wet f={f + 30} />
		</g>
	);
};
export const Bus13: ShotFC = ({f}) => {
	const B = beats('bus13');
	const snap = B.e(2) + 12;
	const d = f - snap;
	const [sx, sy] = quake(f, [B.s(1), snap], 60, 30);
	const g = Math.max(0, d) / 46;
	const fallY = g * g * 900;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(lerp(820, 900, ramp(f, snap, 20)), lerp(520, 760, ramp(f, snap, 40)), lerp(1.5, 0.95, ramp(f, B.s(2) - 10, 40)))}>
				<Bridge f={f} crack={lerp(0.4, 1, ramp(f, 0, B.dur * 0.6))} gone={g}>
					<g transform={`translate(${d > 0 ? d * 1.5 : 0},${fallY}) rotate(${Math.min(34, g * 26)},${EDGE - 200},${DECK})`}>
						<EdgeBus f={f} a={teeter(f, 0, 0.5)} kids={[]} driver={false} door={1} scared={false} you={d < 4 ? {expr: f > B.s(1) ? 'worried' : 'nervous', lookX: -0.6, lookY: 0.6} : null} />
					</g>
					{d >= 4 ? <You x={560 - d * 1.2} y={DECK - 60 + fallY * 0.86} s={1.5} f={f} rot={-d * 1.2} pose={{...P_ARMSUP, legL: [-20 + Math.sin(f / 3) * 16, 20], legR: [20 + Math.sin(f / 3) * 16, 20]}} expr="shock" noShadow wind={0.9} /> : null}
					{d >= 4 ? <g transform={`translate(${700 + d * 3},${DECK - 160 + fallY * 0.8 - d * 3}) rotate(${d * 14})`}><Sandwich s={0.9} /></g> : null}
					<Debris f={f} at={snap} x={600} y={DECK + 40} n={40} c={['#6c7484', '#a8504a']} pow={1.2} size={44} spread={2} />
					<Dust f={f} at={snap} x={600} y={DECK + 40} s={3.6} n={24} c="#c8d0dc" />
				</Bridge>
				<Rain f={f} />
			</g>
			<Say f={f} at={B.w('bus')} out={B.s(1) - 3} text="BUS: OK" x={420} y={160} size={120} color="#7bffb0" />
			<Say f={f} at={B.s(1)} out={B.s(2) - 3} text="YOU: OK" x={420} y={160} size={120} color="#7bffb0" />
			<Say f={f} at={B.w('both')} out={snap} text="BOTH: NOT OK" y={160} size={150} color={RED} stamp />
			<Bang f={f} at={snap} x={960} y={230} text="KRAAAAACK!" size={230} life={40} color={RED} />
			<Flash f={f} at={snap} len={7} />
			<Wet f={f + 30} />
		</g>
	);
};

// ================================================================ THE RIVER
export const Riv1: ShotFC = ({f}) => {
	const wob = Math.sin(f / 9) * 10;
	return (
		<g>
			<rect x={-60} y={-60} width={2040} height={1200} fill={vert('#4a5670', '#8a9ab0')} />
			{Array.from({length: 26}).map((_, i) => {
				const y = 1240 - ((f * 44 + rnd(i) * 1500) % 1500);
				return <path key={i} d={`M${rnd(i + 5) * 1920},${y} l0,${120 + rnd(i) * 120}`} stroke="#d8e4f4" strokeWidth={6} strokeLinecap="round" opacity={0.55} />;
			})}
			{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${[260, 520, 1360, 1640, 1500][i]},${[300, 800, 240, 620, 900][i] + Math.sin(f / 8 + i) * 16}) rotate(${f * (2 + i)})`}><path d="M-60,-40 L50,-54 L66,40 L-40,58Z" fill={lit('#6c7484')} stroke={INK} strokeWidth={8} /></g>)}
			<g transform={`translate(1350,${420 + Math.cos(f / 10) * 14}) rotate(${f * 3})`}><Sandwich s={1.2} /></g>
			<You x={960} y={880 + wob} s={2.2} f={f} rot={Math.sin(f / 14) * 9} pose={{...P_ARMSUP, legL: [-24 + Math.sin(f / 3) * 14, 20], legR: [24 + Math.sin(f / 3) * 14, 20]}} expr="shock" noShadow wind={1} />
			<Say f={f} at={8} text="SAME SPEED AS ANYONE" y={1000} size={110} />
			<Grade tint="#6f86b0" tintA={0.12} vig={0.6} />
		</g>
	);
};
export const Riv1b: ShotFC = ({f}) => {
	const B = beats('riv1b');
	const hit = B.e(0) + 3;
	const d = f - hit;
	const [sx, sy] = quake(f, [hit], 120, 36);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, lerp(700, 560, ramp(f, hit, 12)), lerp(1.4, 1, ramp(f, hit, 12)))}>
				<Bridge f={f} broken gone={2} />
				{d < 0 ? <You x={940} y={lerp(-60, 980, clamp(f / hit) ** 1.6)} s={1.5} f={f} rot={-12} pose={P_ARMSUP} expr="shock" noShadow wind={1} /> : null}
				<Splash f={f} at={hit} x={940} y={960} s={4.4} n={80} c="#9fd0ea" />
				<Splash f={f} at={hit + 4} x={560} y={980} s={2.6} n={30} c="#9fd0ea" />
				<Splash f={f} at={hit + 4} x={1340} y={980} s={2.6} n={30} c="#9fd0ea" />
				{d > 0 ? [0, 1, 2].map((i) => <ellipse key={i} cx={940} cy={970} rx={Math.max(0, d - i * 7) * 30} ry={Math.max(0, d - i * 7) * 7} fill="none" stroke="#e8f8ff" strokeWidth={14} opacity={clamp(1 - (d - i * 7) / 44)} />) : null}
				<Rain f={f} />
			</g>
			<Bang f={f} at={hit} x={960} y={300} text="KA-SPLOOOOSH" size={230} life={44} />
			<Flash f={f} at={hit} len={9} />
			<Wet f={f + 30} />
		</g>
	);
};
const RIVER = 900;
const Mud: React.FC<{f: number; y?: number}> = ({f, y = RIVER}) => (
	<g>
		<path d={`M-1400,${y + 20} ${Array.from({length: 24}).map((_, i) => `q100,${(i % 2 ? -26 : 22) + Math.sin(f / 20 + i) * 4} 200,0`).join(' ')} L3400,2000 L-1400,2000Z`} fill={vert('#5a4a34', '#2e2418')} stroke={INK} strokeWidth={8} />
		{Array.from({length: 22}).map((_, i) => <ellipse key={i} cx={-300 + i * 130} cy={y + 60 + rnd(i) * 120} rx={26 + rnd(i) * 26} ry={10} fill="#7a6648" opacity={0.6} />)}
	</g>
);
export const Riv2: ShotFC = ({f}) => {
	const B = beats('riv2');
	const land = 42;
	const go = B.w('walk') - 10;
	const [sx, sy] = quake(f, [land], 34);
	const T = 42;
	const sc = Math.max(0, f - go) * 5;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, lerp(400, 620, clamp(f / land)), lerp(1, 1.25, ramp(f, land, 80)))}>
				<Under f={f} kind="river" scroll={sc} dark={0.2} />
				<Mud f={f} y={930} />
				<Bubbles f={f} x={980} y={lerp(-400, 520, clamp(f / land))} n={22} h={600} r={16} w={120} />
				<You x={960} y={lerp(-300, 948, easeIn(clamp(f / land)))} s={1.75} f={f} still={f > go} pose={f < land ? P_ARMSUP : f > go ? walk((f - go) / T, 0.9) : P_STAND} expr={f < land ? 'shock' : f > go ? 'content' : f > B.s(1) ? 'smile' : 'neutral'} noShadow turn={f > go ? 0.4 : 0} />
				<Dust f={f} at={land} x={960} y={945} s={3} c="#8a7a58" />
				{f > B.s(1) ? [0, 1, 2].map((i) => <g key={i} transform={`translate(${((i * 700 - sc * 1.6 + f * 2) % 2600 + 2600) % 2600 - 300},${360 + i * 120})`}><FishLite f={f} i={i} /></g>) : null}
			</g>
			<Say f={f} at={B.s(1)} out={go - 3} text="BEEN HERE BEFORE" y={150} size={110} />
			<Say f={f} at={go + 8} text="YOU WALK." y={150} size={150} color={GOLD} stamp />
			<Grade tint="#3a7a8a" tintA={0.1} vig={0.58} />
		</g>
	);
};
const FishLite: React.FC<{f: number; i: number}> = ({f, i}) => (
	<g transform={`scale(${1.1 + i * 0.2})`}>
		<path d={`M-50,0 Q0,-44 56,0 Q0,40 -50,0 L-88,${-24 + Math.sin(f / 4) * 6} L-80,0 L-88,24Z`} fill={lit(['#6a8a9a', '#8a9a6a', '#7a7a9a'][i])} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<circle cx={30} cy={-6} r={9} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={33} cy={-6} r={4} fill={INK} />
	</g>
);
export const Riv3: ShotFC = ({f}) => {
	const B = beats('riv3');
	const ank = B.w('ankles'), knee = B.w('knees'), stuck = B.s(5) - 4;
	const depth = keys(f, [[B.s(1), 0], [B.s(1) + 10, 24], [ank, 40], [ank + 10, 74], [knee, 90], [knee + 10, 150], [B.dur, 176]]);
	const T = lerp(42, 80, ramp(f, B.s(2), 60));
	const moving = f < stuck;
	const [sx, sy] = quake(f, [ank, knee], 20);
	const strain = f > stuck ? Math.sin(f * 1.6) * 4 : 0;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, 640, lerp(1.2, 1.6, f / B.dur))}>
				<Under f={f} kind="river" scroll={Math.min(f, stuck) * lerp(4, 1.4, clamp(f / stuck))} dark={lerp(0.2, 0.4, f / B.dur)} />
				<You x={960} y={945 + depth} s={1.75} f={f} still pose={moving ? {...walk(f / T, 0.8), lean: 10} : {armL: [-60 + strain * 3, -40], armR: [60 + strain * 3, 40], legL: [-4, 0], legR: [4, 0], lean: strain}} expr={f < B.s(1) ? 'content' : f < knee ? 'worried' : f > stuck ? 'squint' : 'nervous'} noShadow />
				<Bubbles f={f} x={990} y={560 + depth} n={8} h={420} w={40} />
				<Mud f={f} />
				{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={860 + i * 50} cy={RIVER + 14 - Math.abs(Math.sin(f / 9 + i)) * 16} r={12 + (i % 3) * 5} fill="#7a6648" stroke={INK} strokeWidth={5} opacity={depth > 20 ? 1 : 0} />)}
				<Dust f={f} at={ank} x={960} y={RIVER} s={1.6} c="#7a6648" />
				<Dust f={f} at={knee} x={960} y={RIVER} s={2} c="#7a6648" />
			</g>
			<Say f={f} at={B.s(1)} out={ank - 3} text="MUD." y={150} size={170} color="#d8b070" stamp />
			<Say f={f} at={ank} out={knee - 2} text="ANKLES." y={150} size={150} />
			<Say f={f} at={knee} out={stuck - 2} text="KNEES." y={150} size={180} color="#ffb06b" />
			<Say f={f} at={stuck + 4} text="STUCK." y={150} size={200} color={RED} stamp />
			<Grade tint="#3a6a6a" tintA={0.12} vig={0.62} />
		</g>
	);
};
const Stuck: React.FC<{f: number; dark: number; z: number; cy?: number; expr: Parameters<typeof You>[0]['expr']; pose: HPose; lift?: number; children?: React.ReactNode; bub?: number; glowK?: number; open?: number; vest?: boolean}> = ({f, dark, z, cy = 640, expr, pose, lift = 0, children, bub = 8, glowK, open, vest}) => (
	<g transform={cam(960, cy, z)}>
		<Under f={f} kind="river" dark={dark} />
		<g opacity={0.5}><path d="M760,-300 L1160,-300 L1420,1000 L520,1000Z" fill={glow('#bfeaff', 0.5)} /></g>
		<You x={960} y={1120 - lift} s={1.75} f={f} pose={pose} expr={expr} noShadow glowK={glowK} open={open} vest={vest} lookY={-0.9} />
		{children}
		<Bubbles f={f} x={990} y={720 - lift} n={bub} h={700} w={50} />
		<Mud f={f} />
	</g>
);
export const Riv4: ShotFC = ({f}) => {
	const B = beats('riv4');
	const s1 = B.s(1);
	const t = Math.max(0, 60 - f / 9);
	const pull = Math.sin(f * 1.5) * (f < s1 + 50 ? 1 : 0.2);
	return (
		<g>
			<Stuck f={f} dark={lerp(0.35, 0.55, f / B.dur)} z={lerp(1.15, 1.5, f / B.dur)} expr={f < s1 ? 'worried' : f < s1 + 60 ? 'squint' : 'sad'} pose={f < s1 + 50 ? {armL: [20, 60 + pull * 6], armR: [24, 64 - pull * 6], legL: [-4, 0], legR: [4, 0], lean: pull * 7} : {...P_STAND, tilt: 8}} />
			<AirClock f={f} t={t} />
			<Say f={f} at={B.w('strong')} text="STRONG ISN'T ENOUGH" y={960} size={120} color="#bfe6ff" />
			<Grade tint="#2a5a6a" tintA={0.14} vig={0.66} />
		</g>
	);
};
const AirClock: React.FC<{f: number; t: number}> = ({f, t}) => (
	<g transform={`translate(1600,230) scale(${1 + (t < 45 ? 0.05 * Math.sin(f / 3) : 0)})`}>
		<circle r={140} fill="#0e2030" fillOpacity={0.75} stroke={INK} strokeWidth={10} />
		<circle r={118} fill="none" stroke="#2a4a5a" strokeWidth={18} />
		<circle r={118} fill="none" stroke={t < 45 ? RED : '#7be0ff'} strokeWidth={18} pathLength={60} strokeDasharray={`${t} 60`} transform="rotate(-90)" strokeLinecap="round" />
		<text y={34} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={104} fill={t < 45 ? '#ff8a8a' : '#fff'}>{Math.ceil(t)}</text>
		<text y={74} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={32} fill="#bfe6ff">sec of air</text>
	</g>
);
export const Riv4b: ShotFC = ({f}) => {
	const B = beats('riv4b');
	const t = keys(f, [[0, 42], [B.s(1), 34], [B.s(1) + 16, 30], [B.dur, 21]]);
	const reach = ramp(f, B.s(2), 30);
	const beatK = Math.max(0, Math.sin(f / 4.5)) ** 6;
	return (
		<g>
			<Stuck f={f} dark={0.6} z={lerp(1.5, 1.05, reach)} cy={lerp(700, 560, reach)} expr={reach > 0.5 ? 'worried' : 'sad'} bub={3} pose={reach > 0.1 ? {armL: [-14, 0], armR: [lerp(10, 172, reach), 4], legL: [-4, 0], legR: [4, 0], handR: 'open', tilt: -10} : {...P_STAND, tilt: 8}}>
				<circle cx={1130} cy={-80} r={420} fill={glow('#e8fbff', 0.8 * reach)} />
			</Stuck>
			<AirClock f={f} t={t} />
			<Grade tint="#2a5a6a" tintA={0.14} vig={0.7 + beatK * 0.2} />
		</g>
	);
};
export const Riv5: ShotFC = ({f}) => {
	const B = beats('riv5');
	const d = easeOut(f / 26);
	return (
		<g>
			<Stuck f={f} dark={0.45} z={lerp(1.1, 1.35, f / B.dur)} cy={600} expr={f > 14 ? 'shock' : 'sad'} bub={5} pose={{armL: [-14, 0], armR: [lerp(120, 160, d), 10], legL: [-4, 0], legR: [4, 0], handR: 'open'}}>
				<Rope d={`M1180,-500 Q${1180 + Math.sin(f / 7) * 40},${lerp(-400, 200, d)} 1110,${lerp(-300, 640, d)}`} w={16} />
				<g transform={`translate(1110,${lerp(-300, 650, d)}) rotate(${Math.sin(f / 7) * 14})`}>
					<circle r={34} fill="none" stroke={INK} strokeWidth={26} /><circle r={34} fill="none" stroke="#e0b070" strokeWidth={15} />
				</g>
			</Stuck>
			<Bang f={f} at={6} x={1500} y={240} text="PLOOSH" size={150} />
			<FocusLines f={f} amount={0.3 * d} color="#e8fbff" />
			<Grade tint="#2a5a6a" tintA={0.1} vig={0.62} />
		</g>
	);
};

const PULL: HPose = {armL: [84, 6], armR: [88, 6], legL: [-34, 8], legR: [16, 26], lean: -16};
const pullPose = (f: number, i: number, k = 1): HPose => ({...PULL, lean: -14 - Math.sin(f / 4 + i * 0.4) * 5 * k, legL: [-34 - Math.sin(f / 4 + i * 0.4) * 6 * k, 8]});
export const CREW: HLook[] = [MAYA, LEO, DRIVER, KID_A, KID_B, KID_C, KIDBOY, PLAYER, PLAYER2, PLAYER3, MOM, DAD];
export const Riv6: ShotFC = ({f}) => {
	const B = beats('riv6');
	const slip = B.s(1);
	const no = B.s(3) - 4;
	const strain = f < slip;
	return (
		<g>
			{f < no ? (
				<g transform={cam(lerp(860, 960, f / no), 660, lerp(1.2, 1.45, f / no))}>
					<Bank f={f}>
						<Rope d={`M430,900 L${1040 + (strain ? Math.sin(f / 4) * 10 : 0)},700`} />
						<ellipse cx={430} cy={902} rx={60 + (f % 30) * 3} ry={14 + (f % 30)} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - (f % 30) / 30} />
						<Pal look={MAYA} x={1120} y={930} s={1.7} f={f} flip still pose={pullPose(f, 0, strain ? 1.4 : 0.4)} expr={strain ? 'determined' : 'worried'} />
						{[0, 1, 2].map((i) => <Sweat key={i} x={1060 + i * 60} y={360 + ((f * 5 + i * 30) % 110)} s={1.2} />)}
						{strain ? <Dust f={f % 22} at={2} x={1110} y={930} s={1} n={8} c="#8a7a58" /> : null}
					</Bank>
					<Rain f={f} />
				</g>
			) : (
				<g>
					<Lab f={f} c="#4a3a6a" />
					<g transform="translate(960,240)"><rect x={-620} y={-20} width={1240} height={40} rx={18} fill={lit('#c9ccd4')} stroke={INK} strokeWidth={9} transform="rotate(-16)" /><circle r={26} fill={GOLD} stroke={INK} strokeWidth={8} /></g>
					<path d="M364,411 L364,560 M1556,69 L1556,240" stroke={INK} strokeWidth={14} />
					<You x={364} y={960} s={1.5} f={f} pose={P_ARMSUP} expr="nervous" />
					<Pal look={MAYA} x={1556} y={600 + Math.sin(f / 5) * 10} s={1.4} f={f} pose={{...P_ARMSUP, legL: [-20 + Math.sin(f / 3) * 24, 20], legR: [20 - Math.sin(f / 3) * 24, 20]}} expr="shock" noShadow />
					<Pill f={f} at={no + 6} x={760} y={720} text="1,000 lb" c={GOLD} size={76} />
					<Pill f={f} at={no + 12} x={1230} y={720} text="1 person" c="#7bffb0" size={76} />
				</g>
			)}
			<Bang f={f} at={12} x={560} y={260} text="HNNNNNG!" size={130} life={slip - 14} color="#fff" />
			<Say f={f} at={slip} out={B.s(2) - 3} text="NOTHING." y={960} size={160} color={RED} stamp />
			<Say f={f} at={B.s(2)} out={no - 2} text="OF COURSE NOTHING." y={960} size={120} />
			{f < no ? <Wet f={f + 30} /> : <Grade tint="#6f86b0" tintA={0.06} vig={0.5} />}
		</g>
	);
};
/** The chain grows: every new pair of hands slams on to the rope. */
export const Riv7: ShotFC = ({f}) => {
	const B = beats('riv7');
	const g = B.l('gary1');
	const at = [-99, B.w('leo') + 2, B.s(1) + 6, B.s(2) + 4, B.s(2) + 10, B.s(2) + 16, B.s(2) + 22, B.s(3) + 6, B.s(3) + 13, B.s(3) + 20];
	const gary = B.w('gary') - 22;
	const n = at.filter((a) => f >= a).length;
	const [sx, sy] = quake(f, at, 12, 7);
	const cx = keys(f, [[0, 900], [B.s(2), 1080], [B.s(3), 1420], [gary - 6, 1620], [gary + 10, 2300], [B.dur, 2340]]);
	const z = keys(f, [[0, 1.35], [B.s(3), 0.95], [gary - 6, 0.9], [gary + 12, 1.12], [B.dur, 1.2]]);
	const gx = lerp(3300, 2420, easeOut((f - gary) / 30));
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(cx, 670, z)}>
				<Bank f={f}>
					<Rope d={`M430,900 L960,716 L${900 + n * 130},716`} />
					{at.map((a, i) => {
						if (f < a - 14) return null;
						const X = 1060 + i * 130;
						const u = clamp((f - a + 14) / 14);
						return <Pal key={i} look={CREW[i]} age={i > 0 && i !== 2 && i < 7 ? 13 : 17} x={lerp(X + 520, X, u)} y={930 + (i % 2) * 24} s={1.42} f={f} flip still pose={u < 1 ? run(f / 11) : pullPose(f, i)} expr={u < 1 ? 'determined' : (['determined', 'squint', 'serious'] as const)[i % 3]} />;
					}).reverse()}
					{f > gary ? (
						<g>
							<Pal look={GARY} x={gx} y={940} s={1.65} f={f} flip still={f < gary + 28} pose={f < gary + 28 ? run(f / 12) : {...P_REACH, lean: -4, armL: [70, 20], armR: [74, 20]}} expr={f > g.a ? 'grin' : 'determined'} talk={f > g.a - 1 ? mouthIn('riv7', f) : 0} />
							<g transform={`translate(${gx - 170},${640 + Math.sin(f / 5) * 8})`}><Magnet f={f} s={1.35} on={f > g.a ? 1 : 0} rot={-90} /></g>
							{[0, 1, 2].map((i) => <Dust key={i} f={f} at={gary + i * 9} x={gx + 160} y={940} s={1.2} n={8} c="#8a7a58" />)}
						</g>
					) : null}
				</Bank>
				<Rain f={f} k={1 - ramp(f, 100, 150)} />
			</g>
			{f < gary ? <Say f={f} at={at[1]} text={`${n} PEOPLE`} y={150} size={140} color={GOLD} /> : null}
			<Say f={f} at={B.w('gary')} out={g.a - 2} text="GARY!" y={170} size={220} color={GOLD} stamp />
			<Talk f={f} at={g.a} out={B.dur} x={780} y={120} text="I brought the magnet." tail={4} size={72} />
			<Wet f={f + 30} />
		</g>
	);
};
export const Riv8: ShotFC = ({f}) => {
	const B = beats('riv8');
	const many = B.s(2) - 4, dog = B.s(3) - 4;
	const split = ramp(f, many, 26);
	const cast: HLook[] = [...CREW, COACH, CHEF, LADY, KID_A, KIDBOY, KID_B, KID_C, GARY];
	return (
		<g>
			<Lab f={f} c={f < many ? '#6a2c3a' : '#2f6a4a'} />
			{f < dog ? (
				<g>
					{/* the big weight breaks into 20 small ones */}
					{split < 0.5 ? (
						<g transform={`translate(960,${300 + Math.sin(f / 5) * 5}) scale(${2.2 * (1 - split)})`}>
							<g transform="translate(0,170)"><Vest /></g>
						</g>
					) : null}
					{f < many ? <Pal look={MAYA} x={960 + Math.sin(f * 1.4) * 3} y={990} s={1.5} f={f} pose={{armL: [-165, 20], armR: [165, -20], legL: [-18, 30], legR: [18, -30], bob: 34}} expr="squint" /> : null}
					{split > 0
						? cast.map((l, i) => {
								const col = i % 10, row = Math.floor(i / 10);
								const x = 150 + col * 180, y = 640 + row * 330;
								const p = pop(f, many + i * 1.5, 9);
								return (
									<g key={i}>
										<g transform={`translate(${x},${y}) scale(${p})`}>
											<Pal look={l} x={0} y={0} s={0.72} f={f} pose={{...P_ARMSUP, armL: [-164, 8], armR: [164, -8]}} expr="grin" seed={i} />
										</g>
										<g transform={`translate(${lerp(960, x, split)},${lerp(400, y - 268, split)})`}>
											<path d="M-42,20 L-34,-26 L34,-26 L42,20Z" fill={lit('#565c6c')} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
											<text y={12} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill={GOLD}>50</text>
										</g>
									</g>
								);
							})
						: null}
				</g>
			) : (
				<g>
					<g transform={`translate(1240,900) scale(${pop(f, dog, 12) * 1.7})`}>
						<path d="M-130,0 L-140,-300 Q-120,-330 -100,-310 L100,-310 Q120,-330 140,-300 L130,0Z" fill={lit('#e63946')} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
						<ellipse cy={-170} rx={96} ry={64} fill="#fff6d8" stroke={INK} strokeWidth={6} />
						<text y={-160} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={54} fill={INK}>DOG</text>
						<text y={-122} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill="#e63946">FOOD</text>
						<text y={-40} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={54} fill="#fff">50 LB</text>
					</g>
					<Pal look={LEO} x={560} y={980} s={1.9} f={f} pose={P_CHEER} expr="laugh" lookX={1} />
				</g>
			)}
			<Say f={f} at={B.s(1)} out={many - 3} text="1,000 / 1 PERSON = NOPE" y={110} size={110} color={RED} />
			<Say f={f} at={many + 6} out={dog - 3} text="1,000 / 20 = 50 LB EACH" y={110} size={130} color={GOLD} />
			<Say f={f} at={dog + 4} text="EASY." y={150} x={560} size={170} color="#7bffb0" stamp />
			<Grade tint="#ffffff" tintA={0.02} vig={0.48} />
		</g>
	);
};
export const Riv9: ShotFC = ({f}) => {
	const B = beats('riv9');
	const inch = B.s(1) - 4, foot = B.s(2) - 2, then = B.s(3) - 6;
	const click = B.e(3) + 16;
	const lift = keys(f, [[inch, 0], [inch + 14, 26], [foot, 34], [foot + 20, 170], [then, 190], [B.dur, 230]]);
	const [sx, sy] = quake(f, [inch, foot, click], 22, 12);
	const cl = ramp(f, then, 30);
	return (
		<g transform={`translate(${sx},${sy})`}>
			{f < inch ? (
				<g>
					<g transform={cam(1500, 690, 0.92)}>
						<Bank f={f}>
							<Rope d="M430,900 L960,716 L2560,716" />
							{CREW.map((l, i) => <Pal key={i} look={l} age={i > 0 && i !== 2 && i < 7 ? 13 : 17} x={1060 + i * 130} y={930 + (i % 2) * 24} s={1.42} f={f} flip still pose={pullPose(f * 1.4, 0, 1.6)} expr="squint" />).reverse()}
						</Bank>
					</g>
					<Say f={f} at={3} text="PUUUULL!" y={170} size={210} color={GOLD} stamp />
				</g>
			) : (
				<Stuck f={f} dark={lerp(0.45, f > click ? 0.2 : 0.6, cl)} z={lerp(1.15, 2.6, cl)} cy={lerp(620, 600, cl)} lift={lift} expr={f > click ? 'shock' : f > foot ? 'smile' : 'shock'} bub={cl > 0.5 ? 2 : 10} glowK={f > click ? 1 : cl * 0.15} open={f > click ? 0.04 : 0} pose={{armL: [-150, 4], armR: [158, 6], legL: [-4, 0], legR: [4, 0], handR: 'fist', handL: 'fist'}}>
					<Rope d={`M1500,-900 L1040,${560 - lift} L1010,${620 - lift}`} w={16} />
					<Dust f={f} at={inch} x={960} y={RIVER} s={2} c="#7a6648" />
					<Dust f={f} at={foot} x={960} y={RIVER} s={3} n={18} c="#7a6648" />
				</Stuck>
			)}
			<Say f={f} at={inch} out={foot - 2} text="1 INCH" y={160} size={130} />
			<Say f={f} at={foot} out={then} text="1 FOOT!" y={160} size={180} color={GOLD} />
			<Bang f={f} at={click} x={1430} y={270} text="click." size={210} life={60} color={GOLD} />
			<FocusLines f={f} amount={f > click ? 0.5 : 0} color={GOLD} />
			<Flash f={f} at={click} len={6} />
			<Grade tint="#2a5a6a" tintA={0.1} vig={0.62} />
		</g>
	);
};
export const Riv10: ShotFC = ({f}) => {
	const B = beats('riv10');
	const open = ramp(f, 8, 40);
	const fall = Math.max(0, f - 56);
	const float = ramp(f, 60, B.dur - 80);
	const someone = B.s(2) - 4;
	return (
		<g>
			<g transform={cam(960, lerp(700, 420, float), lerp(1.5, 1.05, float))}>
				<Under f={f} kind="river" dark={lerp(0.4, 0, float)} />
				<circle cx={1000} cy={-60} r={900} fill={glow('#fff6d8', 0.3 + 0.5 * float)} />
				<Mud f={f} y={lerp(900, 1050, float)} />
				{Array.from({length: 24}).map((_, i) => <circle key={i} cx={960 + Math.sin(i * 7 + f / 20) * (120 + i * 14)} cy={1000 - ((f * (3 + rnd(i) * 3) + i * 60) % 1200)} r={5 + rnd(i) * 9} fill={GOLD} opacity={0.6 * open} />)}
				{fall > 0 ? (
					<g transform={`translate(${930 - fall * 0.7},${lerp(780, 1040, easeIn(clamp(fall / 60))) + 380}) rotate(${-fall * 0.35}) scale(1.75)`}><Vest open={0.5} glowK={0.4} /></g>
				) : null}
				<You x={960 + Math.sin(f / 22) * 18 * float} y={lerp(930, 640, float)} s={1.75} f={f} rot={Math.sin(f / 26) * 5} vest={fall <= 0} open={open} glowK={open} pose={{armL: [lerp(-150, -70, float), 0], armR: [160, 6], legL: [-12 + Math.sin(f / 14) * 8, 14], legR: [12 - Math.sin(f / 14) * 8, 14], handR: 'fist'}} expr={f < 40 ? 'shock' : float > 0.5 ? 'relieved' : 'smile'} lookY={-0.7} noShadow />
				<Rope d={`M1300,-900 L${1080 + Math.sin(f / 22) * 18 * float},${lerp(330, 40, float)}`} w={16} />
				{f > someone ? CREW.slice(0, 7).map((l, i) => <g key={i} opacity={ramp(f, someone + i * 4, 10)}><Pal look={l} headOnly x={400 + i * 190} y={-10 + Math.abs(i - 3) * 24} s={1.0} f={f} expr="grin" lookY={1} /></g>) : null}
			</g>
			<Say f={f} at={B.w('alone')} out={B.s(1) - 3} text="17 YEARS. ALONE." y={960} size={120} />
			<Say f={f} at={B.w('stronger')} out={someone} text="NOT SOMEONE STRONGER" y={960} size={110} />
			<Say f={f} at={B.w('else')} text="SOMEONE ELSE." y={960} size={150} color={GOLD} />
			<Grade tint="#ffe8a0" tintA={0.08} vig={0.5} />
		</g>
	);
};
export const _unusedE = [ScaleRead, SIT, P_LOOKUP, P_SHRUG, P_THINK, ball, Pill];
