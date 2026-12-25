// Shots: age thirteen (left behind, the crater, the treehouse) and age sixteen (what weight is good for).
import React from 'react';
import {beats, clamp, easeIn, easeOut, keys, lerp, mouthIn, pop, ramp, rnd, smooth} from './core';
import {Flash, FocusLines, Grade, SpeedLines, Sweat} from '../lang/kit/Fx';
import {ball, glow, lit, vert} from '../lang/kit/paint';
import {Car, Dog, Moon} from '../speed/kit/Props';
import {DAD, GRANDMA, HLook, INK, KIDBOY, KID_A, KID_B, KID_C, MOM, P_ARMSUP, P_CHEER, P_HANDSHIPS, P_LOOKUP, P_POINT, P_REACH, P_SHRUG, P_SIT, P_STAND, P_THINK, mixP, run, walk} from '../speed/kit/Hero';
import {CHEF, COACH, LADY, LEO, MAYA, PLAYER, PLAYER2, PLAYER3, Pal, Vest, You} from './kit/You';
import {AgeCard, Bang, Bubbles, Cracks, Crater, Debris, Dust, Fact, Fill, GOLD, Lab, Pill, RED, Rain, Rope, Say, ScaleRead, ShotFC, Talk, Trudge, cam, quake, stomps} from './kit/fx';
import {BigTree, Boat, Burger, Fish, Ladder, TowTruck, TreeHouse} from './kit/Props';
import {DanceHall, Living, Stadium, Suburb, Under, Yard} from './kit/Sets';

export const Teen1: ShotFC = ({f}) => <AgeCard f={f} age={13} c="#5a5f8a" dur={beats('teen1').dur} expr="tired" />;

/** The confetti of childhood drops; everything goes quiet. */
export const Teen2: ShotFC = ({f}) => {
	const B = beats('teen2');
	const k = ramp(f, 6, 40);
	return (
		<g>
			<Suburb f={f} gy={820} />
			<g transform={cam(960, 640, lerp(1.15, 1.45, f / B.dur))}>
				{[KID_A, KID_B, LEO].map((l, i) => (
					<Pal key={i} look={l} age={13} x={1180 + i * 190 + f * (7 + i)} y={900} s={1.5} f={f} pose={run(f / 13 + i * 0.3)} still expr="laugh" />
				))}
				<Trudge f={f} x0={760} v={1} T={44} until={60} y={930} s={1.75} age={13} expr={k > 0.5 ? 'sad' : 'smile'} lookX={1} />
			</g>
			<g opacity={k}>
				<Fill c="#26305a" a={0.42} />
				<Rain f={f} k={0.5 * k} n={50} />
			</g>
			<Grade tint="#5a6a9a" tintA={0.1} vig={0.55} />
		</g>
	);
};

export const Teen3: ShotFC = ({f}) => {
	const B = beats('teen3');
	const go = B.s(2) - 4;
	const T = 34;
	const test = B.w('nine') - 4;
	const hits = f > go ? stomps(T, f, go) : [];
	const [sx, sy] = quake(f, [B.s(1) + 6, ...hits], f < go ? 26 : 7, 10);
	const sq = ramp(f, B.s(1), 7);
	const zoom = ramp(f, B.w('walk') - 10, 26);
	return (
		<g transform={`translate(${sx},${sy})`}>
			{f < go ? (
				<g>
					<Lab f={f} c="#3a5a8a" />
					<g transform="translate(960,930) scale(1.9)">
						<g transform={`translate(0,${sq * 22}) scale(${1 + sq * 0.05},${1 - sq * 0.24})`}>
							<Car f={f} c="#e63946" />
						</g>
					</g>
					{sq > 0 ? <You age={13} x={960} y={lerp(100, 800, easeIn(sq))} s={1.35} f={f} pose={P_SIT} expr={sq > 0.9 ? 'nervous' : 'neutral'} noShadow /> : null}
					<Debris f={f} at={B.s(1) + 6} x={640} y={930} n={8} c="#5a5f70" />
					<Debris f={f} at={B.s(1) + 6} x={1290} y={930} n={8} c="#5a5f70" seed={3} />
					<Dust f={f} at={B.s(1) + 6} x={960} y={940} s={2.6} />
					<Fact f={f} at={test} x={960} y={190} big="900 LB. TOTAL." sub="what a normal family car can carry" color={sq > 0.5 ? RED : GOLD} w={900} />
				</g>
			) : (
				<g transform={cam(lerp(960, 500, zoom), lerp(560, 690, zoom), lerp(1, 1.8, zoom))}>
					<Suburb f={f} scroll={(f - go) * 7} gy={800} />
					<g transform={`translate(${lerp(960, 1430, ramp(f, go, 90)) + zoom * 60},${930 + Math.sin(f / 2) * 2}) scale(1.35)`}>
						<Pal look={DAD} headOnly x={40} y={-128} s={0.62} f={f} expr="smile" />
						<Pal look={MOM} headOnly x={-60} y={-128} s={0.62} f={f} expr={zoom > 0.4 ? 'sad' : 'smile'} lookX={-1} />
						<Car f={f} moving c="#e63946" />
					</g>
					{[0, 1, 2].map((i) => <circle key={i} cx={1090 - ((f * 6 + i * 40) % 130)} cy={900 - ((f * 2 + i * 20) % 50)} r={14 + i * 5} fill="#e8ecf4" opacity={0.5} />)}
					<Trudge f={f} from={go} x0={470} v={0.01} T={T} y={940} s={1.65} age={13} expr={zoom > 0.4 ? 'tired' : 'smile'} lookX={1} turn={0.5} />
				</g>
			)}
			<Say f={f} at={B.s(3)} text="YOU WALK BEHIND." y={980} size={120} color={GOLD} />
			<Flash f={f} at={go} len={5} />
			<Grade tint="#7a8ab8" tintA={0.08} vig={0.46} />
		</g>
	);
};

/** Three floors of things you can't reach: camera rides upward each time. */
export const Teen4: ShotFC = ({f}) => {
	const B = beats('teen4');
	const c2 = B.s(1) - 5, c3 = B.s(2) - 5;
	const part = f < c2 ? 0 : f < c3 ? 1 : 2;
	const up = part === 0 ? ramp(f, 14, 40) : part === 1 ? ramp(f, c2 + 12, 34) : ramp(f, B.w('friends') - 14, 40) - ramp(f, B.s(3) - 4, 24);
	const steps = (col: string) => Array.from({length: 9}).map((_, i) => <path key={i} d={`M${760 + i * 100},${930 - i * 86} L${2400},${930 - i * 86} L${2400},${1016 - i * 86} L${760 + i * 100},${1016 - i * 86}Z`} fill={lit(col)} stroke={INK} strokeWidth={6} />);
	return (
		<g>
			<g transform={cam(part === 2 ? lerp(900, 1060, up) : lerp(820, 1330, up), lerp(680, part === 2 ? 330 : 150, up), lerp(1.2, 1.3, up))}>
				{part === 0 ? (
					<g>
						<rect x={-1400} y={-1400} width={4800} height={3600} fill={vert('#bfe6d8', '#8ac8b8')} />
						<rect x={-1400} y={940} width={4800} height={900} fill={lit('#7a8a9a')} stroke={INK} strokeWidth={6} />
						{steps('#d8c0a0')}
						<g transform="translate(1690,240)">
							<rect x={-330} y={-420} width={720} height={420} rx={12} fill={vert('#fff6d8', '#ffe0a8')} stroke={INK} strokeWidth={8} />
							<text x={30} y={-340} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill="#2f6fe0">SCIENCE CLUB</text>
							<Pal look={KID_B} age={13} x={-160} y={0} s={1.15} f={f} expr="grin" pose={P_CHEER} />
							<Pal look={MAYA} age={13} x={210} y={0} s={1.15} f={f} expr="grin" flip />
							<g transform="translate(20,0)">
								<path d="M-24,-100 L-24,-60 L-60,0 L60,0 L24,-60 L24,-100Z" fill="#7bffb0" stroke={INK} strokeWidth={6} />
								{[0, 1, 2, 3].map((i) => <circle key={i} cx={Math.sin(f / 5 + i * 2) * 24} cy={-110 - ((f * 3 + i * 30) % 120)} r={10 + i * 3} fill="#7bffb0" stroke={INK} strokeWidth={3} />)}
							</g>
						</g>
					</g>
				) : part === 1 ? (
					<g>
						<rect x={-1400} y={-1400} width={4800} height={3600} fill={vert('#4a2a80', '#8a4a9a')} />
						<rect x={-1400} y={940} width={4800} height={900} fill={lit('#3a2a60')} stroke={INK} strokeWidth={6} />
						{steps('#b06bd8')}
						<g transform="translate(1690,240)">
							<rect x={-330} y={-420} width={720} height={420} rx={12} fill="#2a1c5a" stroke={INK} strokeWidth={8} />
							{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-200 + i * 150},-416 L${-280 + i * 150 + Math.sin(f / 8 + i) * 60},0 L${-120 + i * 150 + Math.sin(f / 8 + i) * 60},0Z`} fill={['#ff5fa8', '#5fd0ff', '#ffd23f', '#7bffb0'][i]} opacity={0.35} />)}
							<text x={30} y={-340} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill={GOLD}>SCHOOL DANCE</text>
							{[KID_A, LEO, KID_C].map((l, i) => <Pal key={i} look={l} age={13} x={-190 + i * 210} y={-Math.abs(Math.sin(f / 5 + i)) * 34} s={1.1} f={f} expr="laugh" pose={{...P_CHEER, lean: Math.sin(f / 5 + i) * 12}} />)}
						</g>
					</g>
				) : (
					<Yard f={f}>
						<g transform="translate(1100,960)">
							<BigTree f={f} s={1.25} />
							<g transform="translate(10,-560)">
								<TreeHouse f={f} heads={[MAYA, LEO, KID_B]} s={1.1} />
							</g>
							<g transform="translate(-150,0)">
								<Ladder h={560} />
							</g>
						</g>
					</Yard>
				)}
				<You age={13} x={part === 2 ? 620 : 560} y={part === 2 ? 985 : 940} s={1.7} f={f} pose={part === 2 ? {...P_LOOKUP, tilt: -14, armR: [110, 60]} : {...P_STAND, tilt: -14}} expr="sad" lookX={0.7} lookY={-1} turn={0.4} />
			</g>
			<Say f={f} at={B.w('upstairs', 0)} out={c2 - 3} text="UPSTAIRS." y={960} x={560} size={120} color="#fff" />
			<Say f={f} at={B.w('upstairs', 1)} out={c3 - 3} text="UPSTAIRS." y={960} x={560} size={120} color="#fff" />
			<Say f={f} at={B.w('very')} text="VERY UPSTAIRS." y={130} x={560} size={120} color={GOLD} />
			<Flash f={f} at={c2} len={4} /><Flash f={f} at={c3} len={4} />
			<Grade tint="#7a8ab8" tintA={0.07} vig={0.48} />
		</g>
	);
};
export const Teen4b: ShotFC = ({f}) => {
	const B = beats('teen4b');
	const inn = B.w('one') - 22, beepS = B.s(3) - 2, leave = B.w('leave') - 4;
	const inside = ramp(f, inn, 20) * (1 - ramp(f, leave, 16));
	const beep = f > beepS && f < leave + 14;
	const on = beep && Math.floor(f / 6) % 2 === 0;
	const v = inside > 0.9 ? 1150 : lerp(0, 1150, inside);
	return (
		<g>
			<rect x={-60} y={-60} width={2040} height={1200} fill={vert('#ffe0b8', '#f0b888')} />
			<rect x={-60} y={900} width={2040} height={300} fill={lit('#8a7a9a')} stroke={INK} strokeWidth={7} />
			<g transform={cam(960, 540, lerp(1, 1.06, f / B.dur))}>
				<rect x={600} y={140} width={720} height={780} rx={14} fill={lit('#b8bcc8')} stroke={INK} strokeWidth={10} />
				<g transform={`translate(0,${inside * 26 + (on ? 3 : 0)})`}>
					<rect x={660} y={210} width={600} height={700} fill={vert(on ? '#ff9a8a' : '#fff0d0', on ? '#c85a5a' : '#d8b890')} stroke={INK} strokeWidth={7} />
					<path d="M680,640 L1240,640" stroke="#c9ccd4" strokeWidth={18} strokeLinecap="round" />
					<Pal look={GRANDMA} x={1160} y={905} s={1.35} f={f} expr={beep ? 'squint' : 'smile'} lookX={-1} flip pose={beep ? P_HANDSHIPS : P_STAND} />
				</g>
				<You age={13} x={lerp(300, 900, inside)} y={lerp(940, 930, inside)} s={1.65} f={f} pose={f > inn && inside < 0.98 ? walk(f / 22) : on ? P_ARMSUP : P_STAND} still={f > inn && inside < 0.98} expr={beep ? (f > leave ? 'sad' : 'nervous') : 'grin'} lookX={0.5} />
				<g transform="translate(960,110) scale(1.1)">
					<ScaleRead v={v} w={400} c={v > 1000 ? '#ff5a5a' : '#7bffb0'} />
				</g>
				<g transform="translate(1540,420)">
					<rect x={-150} y={-120} width={300} height={220} rx={16} fill="#fff" stroke={INK} strokeWidth={8} />
					<text y={-50} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={46} fill={INK}>MAX LOAD</text>
					<text y={50} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={92} fill="#e63946">1,000</text>
				</g>
			</g>
			{on ? <Fill c="#ff3030" a={0.16} /> : null}
			<Say f={f} at={B.s(2)} out={B.s(3) - 3} text="SO CLOSE." x={330} y={300} size={130} color={GOLD} stamp />
			{[0, 1, 2, 3].map((i) => <Bang key={i} f={f} at={beepS + i * 14} x={[300, 1650, 330, 1600][i]} y={[260, 720, 470, 250][i]} text="BEEP!" size={130} color={RED} life={13} />)}
			<Grade tint="#ffb36b" tintA={0.05} vig={0.45} />
		</g>
	);
};
export const Teen5: ShotFC = ({f}) => {
	const B = beats('teen5');
	const z = ramp(f, B.s(1), 90);
	return (
		<g>
			<g transform={cam(lerp(960, 1130, z), lerp(560, 640, z), lerp(1.1, 1.6, z))}>
				<rect x={-1400} y={-900} width={4800} height={2900} fill={vert('#4a4a7a', '#2a2a50')} />
				<rect x={360} y={120} width={620} height={560} rx={16} fill={vert('#ff9a7a', '#ffe0a8')} stroke={INK} strokeWidth={14} />
				<clipPath id="t5w"><rect x={367} y={127} width={606} height={546} rx={12} /></clipPath>
				<g clipPath="url(#t5w)">
					<circle cx={840} cy={270} r={60} fill={ball('#ffd23f')} />
					<rect x={340} y={590} width={700} height={120} fill="#7ab86a" />
					{[MAYA, LEO, KID_A, KID_B].map((l, i) => {
						const p = ((f * 2.6 + i * 150) % 860) + 260;
						const ask = i === 1 && p > 560 && p < 720;
						return <Pal key={i} look={l} age={13} x={p} y={660} s={1.05} f={f} still pose={walk(f / 18 + i * 0.2, 0.9)} expr={ask ? 'sad' : 'grin'} lookX={ask ? 0 : 0.5} />;
					})}
				</g>
				<path d="M670,120 L670,680 M360,400 L980,400" stroke={INK} strokeWidth={12} />
				<rect x={320} y={680} width={700} height={30} rx={8} fill={lit('#c98d5a')} stroke={INK} strokeWidth={6} />
				<rect x={-1400} y={940} width={4800} height={1000} fill={lit('#3a3560')} stroke={INK} strokeWidth={6} />
				<You age={13} x={1160} y={960} s={1.75} f={f} flip pose={{armL: [10, 50], armR: [20, 60], legL: [80, 110], legR: [84, 120], bob: 60, tilt: 10}} expr="sad" lookX={0.8} lookY={-0.2} />
				{/* silent phone */}
				<g transform="translate(1500,940) rotate(8)">
					<rect x={-60} y={-190} width={120} height={190} rx={16} fill={lit('#2b2d40')} stroke={INK} strokeWidth={7} />
					<rect x={-46} y={-172} width={92} height={150} rx={6} fill="#5fd0ff" opacity={0.5 + 0.1 * Math.sin(f / 9)} />
					<text y={-104} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={INK}>0 new</text>
					<text y={-72} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={19} fill={INK}>messages</text>
				</g>
			</g>
			{[0, 1, 2].map((i) => <Pill key={i} f={f} at={12 + i * 16} out={B.s(1) - 4 + i * 5} x={1450} y={210 + i * 110} text={['movies? you coming?', 'beach saturday!', 'party at my place'][i]} c={['#7bd36a', '#5fd0ff', '#ff9fc0'][i]} size={44} />)}
			<Grade tint="#5a6ab8" tintA={0.12} vig={0.6} />
		</g>
	);
};
export const Teen6: ShotFC = ({f}) => {
	const B = beats('teen6');
	const a = B.s(1) - 3, b = B.s(2) - 3, c = B.s(3) - 5;
	const part = f < a ? 0 : f < b ? 1 : f < c ? 2 : 3;
	const st = f - c;
	const tug = part === 3 ? ramp(f, B.w('truck') + 4, 24) : 0;
	const [sx, sy] = quake(f, part === 3 ? [c + 40, c + 50, c + 60, c + 70, c + 80] : [], 12, 9);
	const wob = Math.sin(f * 1.9);
	const th = (-(tug + Math.max(0, wob) * 0.12 * tug) * 7 * Math.PI) / 180;
	const hx = 1390 + Math.min(st, 40) * 1.4 + 1.35 * (220 - 446 * Math.cos(th) + 246 * Math.sin(th));
	const hy = 950 + 1.35 * (-446 * Math.sin(th) - 246 * Math.cos(th));
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(part === 3 ? 960 : 700, part === 3 ? 640 : 680, part === 3 ? 1.02 : [1.5, 1.9, 1.9][part], part === 1 ? wob * 0.7 : 0)}>
				<Yard f={f} night moon={[1500, 200, 60]}>
					{part < 3 ? (
						<g>
							{part === 2 ? (
								<g transform="translate(1000,960)">
									<rect x={0} y={-560} width={90} height={580} fill={lit('#8a5a7a')} stroke={INK} strokeWidth={7} />
								</g>
							) : null}
							<You
								age={13}
								x={700 + (part === 1 ? wob * 7 : part === 2 ? 60 : 0)}
								y={960}
								s={1.75}
								f={f}
								glowK={part > 0 ? 0.3 : 0}
								pose={part === 0 ? P_HANDSHIPS : part === 1 ? {armL: [-34, 128 + wob * 5], armR: [34, -128 - wob * 5], legL: [-16, 10], legR: [16, -10], bob: 14 + wob * 4, tilt: -10} : {armL: [84, 20], armR: [90, 8], legL: [-30, 10], legR: [-10, 26], lean: 17 + wob * 2}}
								expr={part === 0 ? 'determined' : 'squint'}
								still={part > 0}
							/>
							{part > 0 ? [0, 1, 2, 3].map((i) => <Sweat key={i} x={640 + i * 50} y={440 + ((f * 6 + i * 31) % 120)} s={1.1} />) : null}
						</g>
					) : (
						<g>
							<g transform={`translate(${1390 + Math.min(st, 40) * 1.4},950)`}>
								<TowTruck f={f} s={1.35} strain={tug + Math.max(0, wob) * 0.12 * tug} spin={tug > 0 ? f * 46 : f * 5} />
							</g>
							<Rope d={`M${hx},${hy} Q${(hx + 600) / 2},${lerp(840, (hy + 730) / 2, tug)} 600,730`} w={13} />
							<You age={13} x={540} y={960} s={1.7} f={f} pose={{armL: [-8, 0], armR: [8, 0], legL: [-14, 0], legR: [14, 0], lean: tug * 7}} expr={tug > 0.3 ? 'grin' : 'neutral'} lookX={1} />
							{tug > 0.2 ? [0, 1, 2].map((i) => <Dust key={i} f={f % 26} at={i * 6} x={1180} y={960} s={1.6} n={8} c="#c9ccd4" />) : null}
							<Cracks x={540} y={966} k={tug * 0.6} s={1.1} />
						</g>
					)}
				</Yard>
			</g>
			<Say f={f} at={B.s(1)} out={b - 5} text="PULL." size={170} stamp x={1580} y={300} />
			<Say f={f} at={B.s(2)} out={c - 1} text="PUSH." size={170} stamp x={420} y={300} color="#5fd0ff" />
			<Bang f={f} at={c + 44} x={1300} y={260} text="VRRRRRRR!" size={150} life={60} />
			<Grade tint="#4a5ab8" tintA={0.1} vig={0.55} />
		</g>
	);
};
export const Teen7: ShotFC = ({f}) => {
	const snap = 34;
	const d = f - snap;
	const [sx, sy] = quake(f, [snap, snap + 8], 36);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(1010, 660, 1.25)}>
				<Yard f={f} night moon={[1500, 220, 60]}>
					<g transform={`translate(${1390},950)`}>
						<TowTruck f={f} s={1.35} strain={d < 0 ? 1.2 + Math.sin(f) * 0.2 : 0} spin={d < 0 ? f * 50 : 0} />
						{/* wheels fall off, one eye-lamp blinks */}
						{d > 0 ? <Debris f={f} at={snap} x={-140} y={-60} n={16} c={['#ffb627', '#c9ccd4', '#33364a']} spread={1.6} /> : null}
						<Dust f={f} at={snap} x={0} y={0} s={2.6} c="#c9ccd4" />
					</g>
					<g transform={`translate(1390,${660}) scale(${pop(f, 8, 9)})`}>
						<path d="M-96,0 L-96,-126 L176,-126 L176,0 L60,0 L30,44 L16,0Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
						<text x={40} y={-36} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill="#e63946">STOP.</text>
					</g>
					{d > 0 ? [0, 1, 2, 3].map((i) => <circle key={i} cx={1560 + Math.sin(d / 9 + i) * 24} cy={760 - ((d * 4 + i * 40) % 220)} r={24 + ((d * 0.6 + i * 9) % 34)} fill="#8a90a8" opacity={0.5} />) : null}
					<You age={13} x={540} y={960} s={1.7} f={f} pose={d > 6 ? {...P_STAND, tilt: 10, bob: 6} : P_STAND} expr={d > 6 ? 'sad' : 'neutral'} lookX={1} />
					<Cracks x={540} y={966} k={0.6} s={1.1} />
				</Yard>
			</g>
			<Bang f={f} at={snap} x={1330} y={260} text="CLONK." size={170} />
			<Grade tint="#4a5ab8" tintA={0.1} vig={0.55} />
		</g>
	);
};

const NightCrater: React.FC<{f: number; children?: React.ReactNode; moon?: [number, number, number]}> = ({f, children, moon = [1420, 230, 90]}) => (
	<Yard f={f} night moon={moon}>
		<g transform="translate(1900,940)"><BigTree f={f} night s={1.15} /><g transform="translate(10,-520)"><TreeHouse f={f} night heads={[LEO, KID_B]} /></g></g>
		<Crater x={900} y={930} r={420} k={1} c="#5a5470" />
		{children}
	</Yard>
);
const LIE = {armL: [-70, -100] as [number, number], armR: [66, 96] as [number, number], legL: [-8, 0] as [number, number], legR: [8, 0] as [number, number]};
export const Teen8: ShotFC = ({f}) => {
	const B = beats('teen8');
	const moonIn = B.s(1) - 6;
	const jump = B.e(2) - 2;
	const lab = f > moonIn;
	const u = clamp((f - jump) / 74);
	const wake = 1e9;
	const v = lerp(1000, 165, ramp(f, B.w('hundred') - 14, 26));
	return (
		<g>
			{!lab ? (
				<g transform={cam(960, lerp(640, 460, f / moonIn), lerp(1.35, 1.1, f / moonIn))}>
					<NightCrater f={f}>
						<g transform="translate(1180,930)">
							<You age={13} x={0} y={0} s={1.7} f={f} rot={-90} pose={LIE} expr="sad" lookX={0.5} lookY={-0.6} noShadow />
						</g>
						<path d="M500,950 Q900,1090 1310,950" stroke="#6a6488" strokeWidth={26} fill="none" strokeLinecap="round" />
					</NightCrater>
				</g>
			) : (
				<g transform={cam(960, 540, lerp(1.0, 1.1, ramp(f, moonIn, 200)))}>
					<rect x={-1400} y={-900} width={4800} height={2900} fill={vert('#070a24', '#1c2458')} />
					{Array.from({length: 120}).map((_, i) => <circle key={i} cx={rnd(i) * 2400 - 240} cy={rnd(i + 50) * 900 - 60} r={1.6 + rnd(i + 9) * 3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 18 + i)} />)}
					<circle cx={330} cy={270} r={250} fill={glow('#5fb8ff', 0.35)} />
					<circle cx={330} cy={270} r={112} fill={ball('#3a8ae0')} stroke={INK} strokeWidth={6} />
					<path d="M250,230 q50,-50 90,-10 q10,60 -40,60 q-60,10 -50,-50Z M360,310 q50,-20 60,20 q-30,40 -60,-20Z" fill="#6acb7a" />
					<path d="M-300,860 Q960,700 2220,860 L2220,1500 L-300,1500Z" fill={vert('#e4e2ee', '#8a88a8')} stroke={INK} strokeWidth={8} />
					{[[300, 960, 90], [620, 870, 44], [1500, 950, 110], [1240, 850, 40], [960, 1030, 70]].map(([x, y, r], i) => <Crater key={i} x={x} y={y} r={r} c="#b8b6cc" />)}
					<ellipse cx={960} cy={830} rx={120 - u * 60} ry={18} fill="#2a2850" opacity={0.4 * (1 - Math.sin(u * Math.PI) * 0.7)} />
					<You age={13} x={960 + Math.sin(u * Math.PI) * 120} y={830 - Math.sin(u * Math.PI) * 420} s={1.7} f={f} rot={u * 360 * (f > jump ? 1 : 0)} pose={f < jump - 10 ? P_STAND : f < jump ? {...P_STAND, legL: [40, 80], legR: [30, 80], bob: 40, armL: [-60, 0], armR: [60, 0]} : P_ARMSUP} expr={f < B.s(2) ? 'smile' : 'laugh'} lookY={-0.4} noShadow glowK={u} />
					<Dust f={f} at={jump} x={960} y={835} s={1.6} c="#e4e2ee" />
					<g transform={`translate(1500,240) scale(${pop(f, moonIn + 8, 10) * 1.2 * (1 - ramp(f, jump - 10, 8))})`}>
						<ScaleRead v={v} w={400} c={v < 300 ? '#7bffb0' : '#ff5a5a'} />
					</g>
					{f > jump ? [0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0,-16 L5,-5 L16,0 L5,5 L0,16 L-5,5 L-16,0 L-5,-5Z" fill={GOLD} transform={`translate(${760 + i * 80},${640 - Math.abs(Math.sin((f + i * 9) / 14)) * 260}) scale(${1 + Math.sin(f / 5 + i)})`} />) : null}
				</g>
			)}
			<Pill f={f} at={moonIn + 12} out={jump - 8} x={960} y={1000} text="Moon gravity: one sixth of Earth's" c="#cfd8ff" size={46} />
			<Flash f={f} at={moonIn} len={12} />
			<Flash f={f} at={wake} len={4} />
			<Grade tint="#4a5ab8" tintA={0.1} vig={0.55} />
		</g>
	);
};
const Overhead: React.FC<{f: number; z: number; slide?: number; talk: number}> = ({f, z, slide = 1, talk}) => (
	<g>
		<rect x={-60} y={-60} width={2040} height={1200} fill={vert('#2f5580', '#1c3560')} />
		<g transform={cam(960, 540, z)}>
			<circle cx={960} cy={560} r={520} fill={ball('#6a6488')} stroke={INK} strokeWidth={8} />
			<circle cx={960} cy={570} r={450} fill={vert('#4a4468', '#38335a')} />
			{Array.from({length: 11}).map((_, i) => {
				const a = (i / 11) * 6.28;
				return <path key={i} d={`M${960 + Math.cos(a) * 510},${560 + Math.sin(a) * 510} l${Math.cos(a) * 120},${Math.sin(a) * 110}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />;
			})}
			<You age={13} x={800} y={900} s={1.75} f={f} rot={-5} pose={LIE} expr={slide > 0.6 ? 'smile' : 'neutral'} lookX={0.9} noShadow />
			<Pal look={MAYA} age={13} x={lerp(1900, 1130, slide)} y={890} s={1.65} f={f} rot={lerp(40, 5, slide)} pose={LIE} expr="smile" talk={talk} lookY={-0.6} noShadow />
			<Dust f={f} at={0} x={0} y={0} />
		</g>
		<Grade tint="#4a5ab8" tintA={0.08} vig={0.58} />
	</g>
);
export const Teen9: ShotFC = ({f}) => {
	const B = beats('teen9');
	const climb = B.s(3) - 4;
	const down = B.w('lies') - 6;
	const lie = ramp(f, down, 16);
	const walkIn = clamp((f - B.w('and') + 26) / 40);
	if (f > down) return <Overhead f={f} z={1.1} slide={easeOut((f - down) / 16)} talk={0} />;
	return (
		<g>
			{f < climb ? (
				<g transform={cam(1010, lerp(720, 800, f / climb), 1.9)}>
					<NightCrater f={f}>
						<g transform="translate(1180,930)">
							<You age={13} x={0} y={0} s={1.7} f={f} rot={-90} pose={LIE} expr={f > B.s(1) ? 'shock' : 'sad'} lookX={f > B.w('footsteps') ? -0.9 : 0.5} noShadow />
						</g>
					</NightCrater>
				</g>
			) : (
				<g transform={cam(lerp(1450, 1030, ramp(f, climb + 34, 50)), lerp(600, 700, ramp(f, climb + 34, 50)), 1.25)}>
					<NightCrater f={f}>
						<g transform="translate(1690,940)"><Ladder h={520} /></g>
						{f < B.w('and') - 26 ? (
							<Pal look={MAYA} age={13} x={1690} y={lerp(470, 940, clamp((f - climb) / 46))} s={1.5} f={f} pose={{armL: [-140 + Math.sin(f / 3) * 20, -20], armR: [140 + Math.sin(f / 3) * 20, 20], legL: [Math.sin(f / 3) * 14 - 8, 20], legR: [8 + Math.sin(f / 3) * 14, -10]}} expr="smile" noShadow />
						) : lie < 0.5 ? (
							<Pal look={MAYA} age={13} x={lerp(1690, 1290, walkIn)} y={lerp(940, 925, walkIn)} s={1.6} f={f} flip still={walkIn < 1} pose={walkIn < 1 ? walk(f / 18, 0.9) : P_STAND} expr="smile" lookX={0.7} />
						) : (
							<Pal look={MAYA} age={13} x={740 + 0} y={990} s={1.6} f={f} rot={90} pose={LIE} expr="content" noShadow />
						)}
						<You age={13} x={lie < 0.5 ? 1180 : 1130} y={930} s={1.7} f={f} rot={-90} pose={LIE} expr={lie > 0.5 ? 'smile' : 'neutral'} lookX={-0.4} noShadow />
						<Dust f={f} at={down + 8} x={800} y={985} s={1.2} c="#8a84a8" />
					</NightCrater>
				</g>
			)}
			<Say f={f} at={B.w('light')} out={climb - 4} text="tip tap tip tap" x={1450} y={200} size={80} color="#cfd8ff" />
			<Grade tint="#4a5ab8" tintA={0.1} vig={0.55} />
		</g>
	);
};
/** Overhead: two kids in a crater, looking at stars. */
export const Teen9b: ShotFC = ({f}) => {
	const B = beats('teen9b');
	return (
		<g>
			<Overhead f={f} z={lerp(1.1, 1.2, f / B.dur)} talk={mouthIn('teen9b', f)} />
			<Talk f={f} at={0} out={B.dur} x={1340} y={130} text="It's a good crater." tail={-4} size={60} />
		</g>
	);
};
export const Teen10: ShotFC = ({f}) => {
	const B = beats('teen10');
	const rev = B.w('treehouse') - 10;
	const p = ramp(f, rev, 26);
	return (
		<g>
			<g transform={cam(lerp(560, 1020, p), lerp(660, 600, p), lerp(1.7, 1.0, p))}>
				<Yard f={f} dawn>
					<g transform="translate(330,900)"><BigTree f={f} s={0.95} /></g>
					<path d="M330,350 q60,30 110,-10" stroke="#a5683a" strokeWidth={16} fill="none" />
					<g transform="translate(1250,960)">
						<TreeHouse f={f} heads={[]} s={1.75} />
					</g>
					{[LEO, MAYA, KID_B, KID_A].map((l, i) => (
						<g key={i}>
							<Pal look={l} age={13} x={[880, 1700, 1850, 1000][i]} y={[1000, 990, 960, 985][i]} s={1.45} f={f} flip={i % 3 !== 0} pose={f > B.s(1) ? {...P_CHEER, armR: [150 + Math.sin(f / 3 + i) * 12, 20]} : i % 2 ? P_HANDSHIPS : P_STAND} expr={f > B.s(3) ? 'laugh' : 'grin'} />
							{[0, 1].map((j) => <Sweat key={j} x={[880, 1700, 1850, 1000][i] - 40 + j * 80} y={610 + ((f * 4 + j * 40 + i * 20) % 90)} s={0.9} />)}
						</g>
					))}
					<You age={13} x={560} y={980} s={1.65} f={f} pose={f > B.s(3) ? {...P_STAND, armL: [40, 120], armR: [-40, -120]} : p > 0.2 ? P_ARMSUP : P_THINK} expr={p > 0.2 ? (f > B.s(3) ? 'relieved' : 'shock') : 'tired'} lookX={1} turn={0.4} />
				</Yard>
			</g>
			<Say f={f} at={B.s(2)} out={B.s(3) - 3} text="ALL OF IT." size={130} y={120} />
			<Say f={f} at={B.s(3)} text="FOR YOU." size={150} y={120} color={GOLD} stamp />
			<Grade tint="#ffb07a" tintA={0.09} vig={0.42} />
		</g>
	);
};
export const Teen10b: ShotFC = ({f}) => {
	const B = beats('teen10b');
	return (
		<g>
			<rect x={-60} y={-60} width={2040} height={1200} fill={vert('#d99a5a', '#a8683a')} />
			{Array.from({length: 9}).map((_, i) => <path key={i} d={`M-60,${60 + i * 110} L2000,${60 + i * 110}`} stroke="#8a5230" strokeWidth={6} opacity={0.6} />)}
			<rect x={-60} y={880} width={2040} height={300} fill={lit('#b87a48')} stroke={INK} strokeWidth={8} />
			<g transform={cam(960, 600, lerp(1.05, 1.22, f / B.dur))}>
				<rect x={1330} y={180} width={330} height={260} rx={12} fill={vert('#ffb07a', '#fff0c0')} stroke={INK} strokeWidth={10} />
				<g transform="translate(560,270) rotate(-4)">
					<rect x={-210} y={-80} width={420} height={150} rx={12} fill="#fff6d8" stroke={INK} strokeWidth={8} />
					<text y={-14} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={54} fill="#e63946">TREE HOUSE</text>
					<path d={`M-186,-34 L${lerp(-186, -14, ramp(f, B.w('just') - 4, 8))},-34`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
					<text y={46} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={36} fill={INK}>everybody welcome</text>
				</g>
				{[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={160 + i * 270} cy={90 + Math.sin(i * 1.3) * 20} r={15} fill={Math.floor(f / 9 + i) % 2 ? GOLD : '#ff9fc0'} stroke={INK} strokeWidth={4} />)}
				<g transform="translate(960,900)">
					<ellipse rx={300} ry={40} fill={lit('#ff9a8a')} stroke={INK} strokeWidth={6} />
					<g transform="translate(-60,-14)"><Burger s={0.9} /></g><g transform="translate(70,-10)"><Burger s={0.9} /></g>
				</g>
				<Pal look={LEO} age={13} x={450} y={960} s={1.6} f={f} pose={{...P_SIT, armR: [130 + Math.sin(f / 3) * 20, 10]}} expr="laugh" noShadow lookX={1} />
				<You age={13} x={740} y={940} s={1.7} f={f} pose={{...P_SIT, armL: [-20, 30]}} expr={f > B.s(1) ? 'content' : 'grin'} noShadow />
				<Pal look={MAYA} age={13} x={1230} y={940} s={1.6} f={f} flip pose={P_SIT} expr="grin" noShadow lookX={0.8} />
				<Pal look={KID_B} age={13} x={1520} y={960} s={1.6} f={f} flip pose={{...P_SIT, armR: [40 + Math.sin(f / 4) * 20, 90]}} expr="laugh" noShadow />
			</g>
			<Grade tint="#ffb07a" tintA={0.12} vig={0.5} />
		</g>
	);
};

// ================================================================ AGE SIXTEEN
export const Pow1: ShotFC = ({f}) => <AgeCard f={f} age={16} c="#ffb627" dur={beats('pow1').dur} expr="determined" />;
export const Pow2: ShotFC = ({f}) => {
	const B = beats('pow2');
	const p = ramp(f, B.s(1), 18);
	const [sx, sy] = quake(f, [B.s(1) + 6], 34, 16);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<Lab f={f} c="#3a3a6a" />
			<g opacity={p}>
				<Fill c="#b8661a" a={0.75} />
				<FocusLines f={f} amount={0.6} color={GOLD} inner={480} />
			</g>
			<g transform={cam(960, 560, lerp(1.25, 1.0, p))}>
				{['stairs', 'swings', 'cars', 'chairs', 'boats'].map((t, i) => {
					const a = (i / 5) * 6.28 + f / 60;
					const out = p * 900;
					return <Pill key={t} f={f} at={4 + i * 4} x={960 + Math.cos(a) * (560 + out)} y={500 + Math.sin(a) * (300 + out)} text={`no ${t}`} c="#b8bccc" size={50} />;
				})}
				<You age={16} x={960} y={990} s={lerp(1.7, 2.1, p)} f={f} pose={mixP({...P_STAND, tilt: 10, bob: 6}, {...P_HANDSHIPS, legL: [-14, 0], legR: [14, 0]}, p)} expr={p > 0.5 ? 'determined' : 'sad'} glowK={p} />
				<Cracks x={960} y={1000} k={easeOut((f - B.s(1) - 6) / 8)} s={2} />
				<Dust f={f} at={B.s(1) + 6} x={960} y={1000} s={2.6} />
			</g>
			<Say f={f} at={B.w('good')} text="WHAT IS IT GOOD FOR?" y={110} size={120} color="#fff" />
			<Grade tint={GOLD} tintA={0.07 * p} vig={0.5} />
		</g>
	);
};
const Mascot: React.FC<{x: number; y: number; f: number; rot?: number}> = ({x, y, f, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`}>
		<Pal look={{...KIDBOY, top: '#8a5a3b', topStyle: 'sweater', pants: '#8a5a3b', skin: '#8a5a3b', bodyScale: 1.5}} x={0} y={0} s={1.6} f={f} pose={run(f / 11)} still />
		<g transform={`translate(0,-400) rotate(${Math.sin(f / 4) * 8})`}>
			<path d="M-70,-80 Q-150,-150 -130,-40 M70,-80 Q150,-150 130,-40" stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" />
			<path d="M-70,-80 Q-150,-150 -130,-40 M70,-80 Q150,-150 130,-40" stroke="#fff6d8" strokeWidth={20} fill="none" strokeLinecap="round" />
			<ellipse rx={112} ry={106} fill={ball('#a5683a')} stroke={INK} strokeWidth={7} />
			<ellipse cy={46} rx={74} ry={48} fill={ball('#e8b48c')} stroke={INK} strokeWidth={6} />
			<circle cx={-24} cy={42} r={8} fill={INK} /><circle cx={24} cy={42} r={8} fill={INK} />
			{[-40, 40].map((q) => <g key={q}><circle cx={q} cy={-26} r={26} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={q + 6} cy={-22} r={10} fill={INK} /></g>)}
		</g>
	</g>
);
export const Pow3: ShotFC = ({f}) => {
	const B = beats('pow3');
	const h1 = B.w('eleven') + 14, h2 = B.s(2) + 14, h3 = B.s(3) + 14, end = B.w('zero');
	const [sx, sy] = quake(f, [h1, h1 + 5, h1 + 10, h2, h3], 26, 10);
	const looks: HLook[] = [PLAYER, PLAYER2, PLAYER3, PLAYER2, PLAYER, PLAYER3, PLAYER, PLAYER2, PLAYER3, PLAYER, PLAYER2];
	const z = ramp(f, end - 14, 16);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(lerp(1050, 900, z), lerp(620, 640, z), lerp(1.02, 1.25, z))}>
				<Stadium f={f} />
				{looks.map((l, i) => {
					const row = i % 3;
					const tx = 1010 + Math.floor(i / 3) * 78 + row * 22;
					const at = h1 + Math.floor(i / 3) * 5;
					const u = clamp((f - at + 34) / 34);
					const hit = f > at;
					const y = 960 - row * 46;
					return <Pal key={i} look={l} x={lerp(tx + 1250, tx, u) + (hit ? Math.sin(f * 1.3 + i) * 4 : 0)} y={y} s={1.42} f={f} flip pose={hit ? {...P_REACH, lean: 26, legL: [-40 + Math.sin(f / 2 + i) * 22, 10], legR: [-20 - Math.sin(f / 2 + i) * 22, 30]} : run(f / 11 + i * 0.17)} still expr={hit ? 'squint' : 'determined'} />;
				}).reverse()}
				<Pal look={COACH} x={lerp(2500, 1400, clamp((f - h2 + 30) / 30))} y={990} s={1.5} f={f} flip pose={f > h2 ? {...P_REACH, lean: 28, legL: [-40 + Math.sin(f / 2) * 26, 10], legR: [-20 - Math.sin(f / 2) * 26, 30]} : run(f / 11)} still expr="squint" />
				{f > h3 - 30 ? <Mascot x={lerp(2700, 1590, clamp((f - h3 + 30) / 30))} y={1000} f={f} rot={f > h3 ? -18 : 0} /> : null}
				<You age={16} x={820} y={985} s={1.85} f={f} pose={f > end ? {...P_STAND, armL: [20, 120], armR: [30, 118]} : P_STAND} expr={f > end ? 'content' : f > h1 ? 'neutral' : 'smile'} lookX={f > h1 ? 0.8 : 0} blink={f > h2 && f < h2 + 5} />
				{[h1, h2, h3].map((h) => <Dust key={h} f={f} at={h} x={1000} y={985} s={1.8} c="#bfe0b0" />)}
				<g opacity={ramp(f, end, 8)}>
					<path d="M700,1040 L940,1040 M700,1020 L700,1060 M940,1020 L940,1060" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
				</g>
			</g>
			<Say f={f} at={B.s(1)} out={B.s(2) - 3} text="11 PLAYERS" x={600} size={120} />
			<Say f={f} at={B.s(2)} out={B.s(3) - 3} text="+ THE COACH" x={600} size={120} color="#5fd0ff" />
			<Say f={f} at={B.s(3)} out={B.s(4) - 3} text="+ THE MASCOT" x={600} size={120} color="#ffb06b" />
			<Say f={f} at={end} text="0 INCHES" size={150} color={GOLD} stamp y={100} />
			<Bang f={f} at={h1} x={1130} y={400} text="THUD" size={150} />
			<Bang f={f} at={h2} x={1330} y={380} text="THUD" size={130} />
			<Bang f={f} at={h3} x={1450} y={330} text="boop" size={120} color="#fff" />
			<Grade tint="#fff0a0" tintA={0.04} vig={0.44} />
		</g>
	);
};
/** Everyone hangs off you like flags in the storm. */
export const Pow4: ShotFC = ({f}) => {
	const B = beats('pow4');
	const grab = B.w('hold') - 6;
	const chain: HLook[] = [MAYA, LEO, MOM, DAD, CHEF];
	const [sx, sy] = quake(f, [6, 60, 130], 14, 18);
	const flash = [20, 24, 92, 150].some((h) => f >= h && f < h + 3);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(lerp(960, 1040, f / B.dur), 600, 1.05, Math.sin(f / 9) * 1.2)}>
				<Suburb f={f} gy={840} rain />
				<Fill c="#141c3a" a={0.55} />
				{/* flying stuff */}
				{Array.from({length: 7}).map((_, i) => {
					const x = ((f * (26 + i * 5) + i * 420) % 3000) - 500;
					const y = 160 + rnd(i) * 480 + Math.sin(f / 6 + i) * 60;
					return (
						<g key={i} transform={`translate(${x},${y}) rotate(${f * (8 + i)})`}>
							{i === 0 ? <g transform="scale(0.5)"><Car c="#ffd23f" /></g> : i === 1 ? <g transform="scale(0.9)"><Dog f={f} /></g> : i % 2 ? <rect x={-40} y={-26} width={80} height={52} rx={6} fill={lit('#c98d5a')} stroke={INK} strokeWidth={6} /> : <path d="M-50,10 Q0,-70 50,10 M0,-30 L0,50" stroke={INK} strokeWidth={9} fill={lit('#e63946')} />}
						</g>
					);
				})}
				{f > grab
					? chain.map((l, i) => {
							const at = grab + i * 9;
							const u = easeOut((f - at) / 14);
							const w = Math.sin(f / 4 - i * 0.9) * (12 + i * 9);
							return (
								<Pal key={i} look={l} age={i === 1 ? 13 : 17} x={lerp(-700, 960 + i * 225, u)} y={lerp(300, 740 + w - i * 14, u)} s={1.12} f={f} rot={84 + Math.sin(f / 4 - i * 0.9) * 8 - 180} pose={{armL: [-172, 0], armR: [172, 0], legL: [-8 + Math.sin(f / 3 + i) * 12, 0], legR: [8 + Math.sin(f / 3 + i) * 12, 0]}} expr={i === 1 ? 'laugh' : 'shock'} noShadow />
							);
						})
					: null}
				<You age={16} x={560} y={960} s={2} f={f} pose={{armL: [-10, -6], armR: [44, 14], legL: [-12, 0], legR: [12, 0]}} expr={f > B.s(1) ? 'content' : 'determined'} wind={0.8} lookX={0.4} />
				<Cracks x={560} y={966} k={0.5} s={1} />
			</g>
			<SpeedLines f={f} amount={0.5} />
			<Rain f={f * 2} k={1} n={120} slant={-1.4} />
			{flash ? <Fill c="#ffffff" a={0.5} /> : null}
			<Say f={f} at={B.s(1)} text="THAT SOMETHING IS YOU." y={120} size={120} color={GOLD} />
			<Grade tint="#5a6ab0" tintA={0.12} vig={0.55} />
		</g>
	);
};
export const Pow5: ShotFC = ({f}) => {
	const B = beats('pow5');
	const drop = B.s(1) - 6;
	const y = lerp(-420, 900, easeIn(clamp((f - drop) / 34)));
	const land = drop + 34;
	const [sx, sy] = quake(f, [land], 30);
	const z = ramp(f, B.s(3) - 6, 24);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, lerp(lerp(120, 660, ramp(f, drop, 30)), 640, z), lerp(1, 1.35, z))}>
				<Under f={f} kind="pool" />
				<Fill c="#0a4a6a" a={0.25} />
				<rect x={-1400} y={-1500} width={4800} height={1540} fill={vert('#5fb8ff', '#e0f4ff')} />
				<path d={`M-300,40 ${Array.from({length: 16}).map((_, i) => `q80,${(i % 2 ? -26 : 26) * Math.cos(f / 20)} 160,0`).join(' ')} L2300,120 L-300,120Z`} fill="#bfeaff" />
				<g transform={`translate(960,${40 + Math.sin(f / 20) * 8})`}><Boat f={f} s={1.25} /></g>
				{f > drop - 30 ? <Rope d={`M1010,60 Q${1010 + Math.sin(f / 14) * 40},${(y - 330) / 2 + 30} 960,${y - 330}`} /> : null}
				<You age={16} x={960} y={y} s={1.8} f={f} pose={f < land ? P_SIT : {...P_STAND, armL: [20, 118], armR: [30, 118]}} expr={f > B.s(3) ? 'tired' : f > B.s(2) ? 'content' : 'neutral'} lookX={z > 0 ? Math.sin(f / 14) : 0} noShadow={f < land} glowK={0} />
				<Bubbles f={f} x={1000} y={y - 420} n={9} h={400} w={40} />
				<Dust f={f} at={land} x={960} y={915} s={2.4} c="#dff6ff" />
				{[0, 1, 2, 3, 4, 5].map((i) => {
					const close = z;
					const bx = ((i * 380 + f * (3 + (i % 3))) % 2400) - 240;
					return <g key={i} transform={`translate(${lerp(bx, 960 + Math.cos(i * 1.05 + f / 40) * 430, close)},${lerp(260 + rnd(i) * 420, 560 + Math.sin(i * 1.05 + f / 40) * 210, close)})`}><Fish f={f + i * 7} s={1 + rnd(i) * 0.6} flip={close > 0.5 && Math.cos(i * 1.05 + f / 40) > 0} c={['#ff8a3d', '#ffd23f', '#ff6b9a', '#7bffb0', '#b06bff', '#ff5a5a'][i]} /></g>;
				})}
			</g>
			<Say f={f} at={4} out={drop - 2} text="SUMMER JOB: ANCHOR" y={960} size={120} color={GOLD} />
			<Pill f={f} at={B.s(2)} out={B.s(3) - 4} x={480} y={330} text="$14 / hour" c="#7bd36a" size={64} />
			<Pill f={f} at={B.s(3) + 8} x={480} y={250} text="view: fish" c="#ff9fc0" size={64} />
			<Grade tint="#5fd0ff" tintA={0.06} vig={0.44} />
		</g>
	);
};
export const Pow5b: ShotFC = ({f}) => {
	const B = beats('pow5b');
	const jump = B.w('jump');
	const land = B.w('whole');
	const d = f - land;
	const u = clamp((f - jump) / (land - jump));
	const [sx, sy] = quake(f, [land], 70, 26);
	const looks: HLook[] = [KID_A, LEO, KID_B, MAYA, KID_C, KIDBOY, LADY, PLAYER, COACH];
	const zoom = f < B.s(2) - 6 ? 0 : 1 - ramp(f, land - 4, 10);
	const beat = Math.abs(Math.sin(f / 6.5));
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, lerp(560, 640, zoom), lerp(1.0, 1.5, zoom * ramp(f, B.s(2) - 6, 20)), d > 0 ? Math.sin(d / 2) * 2 * Math.exp(-d / 12) : 0)}>
				<DanceHall f={f} />
				{looks.map((l, i) => {
					const x = [170, 380, 560, 700, 1230, 1390, 1560, 1730, 1880][i];
					const fly = d > 0 ? Math.sin(clamp((d - i * 0.7) / 40) * Math.PI) * (300 + rnd(i) * 160) : 0;
					const maya = i === 3;
					return <Pal key={i} look={l} age={i > 5 ? 17 : 16} x={x} y={920 + (i % 2) * 40 - fly - (d < 0 ? beat * 22 : 0)} s={1.25} f={f} rot={fly > 5 ? Math.sin(d / 9 + i) * 24 : 0} pose={d > 0 && d < 42 ? P_ARMSUP : maya && f > B.s(1) && f < B.s(2) ? {...P_HANDSHIPS} : {...P_CHEER, lean: Math.sin(f / 6.5 + i) * 12, armL: [-120 + Math.sin(f / 6.5 + i) * 30, -30]}} expr={d > 0 && d < 24 ? 'shock' : 'laugh'} noShadow={fly > 5} />;
				})}
				<Cracks x={960} y={975} k={easeOut(d / 7)} s={1.8} />
				<You age={16} x={960} y={970 - Math.sin(u * Math.PI) * 130 * (f > jump ? 1 : 0)} s={1.7} f={f} pose={f > jump && d < 0 ? P_CHEER : d > 0 && d < 40 ? P_SHRUG : {...P_CHEER, armL: [-60 + Math.sin(f / 6.5) * 30, -90], armR: [60 + Math.sin(f / 6.5) * 30, 90], lean: Math.sin(f / 6.5) * 6}} expr={d > 0 && d < 40 ? 'nervous' : 'laugh'} sq={d > 0 ? 0.14 * Math.exp(-d / 4) : 0} noShadow={f > jump && d < 0} />
				<Dust f={f} at={land} x={960} y={975} s={3} n={22} c="#e0c8ff" />
			</g>
			<Say f={f} at={B.w('ground')} out={B.s(1) - 4} text="GROUND FLOOR!" size={130} color={GOLD} y={330} />
			<Pill f={f} at={B.s(1)} out={B.s(2) - 4} x={700} y={330} text="Maya's idea" c="#7bffb0" size={56} />
			<Bang f={f} at={land} x={960} y={330} text="BOOM!" size={260} life={40} />
			<Say f={f} at={B.w('best')} text="BEST DANCE EVER" size={130} color={GOLD} y={330} />
			<Flash f={f} at={land} len={6} />
			<Grade tint="#b06bff" tintA={0.06} vig={0.48} />
		</g>
	);
};
/** Same wall, same speed. */
export const Pow6: ShotFC = ({f}) => {
	const B = beats('pow6');
	const jump = B.w('both') - 10;
	const bal = B.s(2) - 6;
	const fall = Math.max(0, f - jump);
	const sc = fall * 34;
	const inAir = f > jump;
	const drop = clamp(fall / 16);
	return (
		<g>
			<rect x={-60} y={-60} width={2040} height={1200} fill={vert('#5fb8ff', '#e0f4ff')} />
			{Array.from({length: 8}).map((_, i) => {
				const y = ((rnd(i) * 1500 - sc * 0.5) % 1500 + 1500) % 1500 - 200;
				return <ellipse key={i} cx={760 + rnd(i + 4) * 1100} cy={y} rx={150} ry={40} fill="#fff" opacity={0.8} />;
			})}
			{/* the wall streams upward */}
			<g transform={`translate(0,${inAir ? 0 : 0})`}>
				<rect x={-60} y={inAir ? lerp(800, -80, drop) : 800} width={560} height={2000} fill={lit('#c0665a')} stroke={INK} strokeWidth={8} />
				{Array.from({length: 14}).map((_, r) => {
					const y0 = (((r * 100 - sc) % 1400) + 1400) % 1400 - 100;
					if (!inAir && r * 100 < 800) return null;
					return <g key={r}>{[0, 1, 2, 3].map((c) => <rect key={c} x={-50 + c * 140 + (r % 2) * 60} y={inAir ? y0 : r * 100} width={120} height={76} rx={6} fill="#a8504a" stroke={INK} strokeWidth={4} opacity={0.8} />)}</g>;
				})}
			</g>
			<g transform={cam(960, 540, 1)}>
				<g transform={`translate(${lerp(140, 800, easeOut(drop))},${lerp(805, 700, drop) + Math.sin(f / 9) * 10})`}>
					<You age={16} x={0} y={0} s={1.5} f={f} pose={inAir ? {...P_ARMSUP, legL: [-20 + Math.sin(f / 3) * 14, 20], legR: [20 + Math.sin(f / 3) * 14, 20]} : P_STAND} expr={inAir ? (f > bal ? 'think' : 'grin') : 'smile'} noShadow={inAir} wind={inAir ? 0.9 : 0} lookX={0.8} />
				</g>
				<g transform={`translate(${lerp(370, 1380, easeOut(drop))},${lerp(805, 700, drop) + Math.sin(f / 9) * 10})`}>
					<Pal look={LEO} age={16} x={0} y={0} s={1.5} f={f} pose={inAir ? {...P_ARMSUP, legL: [-20 + Math.sin(f / 3 + 1) * 14, 20], legR: [20 + Math.sin(f / 3 + 1) * 14, 20]} : P_CHEER} expr="laugh" noShadow={inAir} wind={inAir ? 0.9 : 0} />
				</g>
				{inAir ? <path d={`M640,${712 + Math.sin(f / 9) * 10} L1560,${712 + Math.sin(f / 9) * 10}`} stroke="#fff" strokeWidth={10} strokeDasharray="30 22" opacity={0.9 * drop} /> : null}
				{/* pull vs stubborn */}
				{f > bal ? (
					<g>
						{[[800, 1], [1380, 0.36]].map(([x, k], i) => {
							const p1 = pop(f, B.w('harder') - 6, 10);
							const p2 = pop(f, B.w('move') - 6, 10);
							return (
								<g key={i}>
									<g transform={`translate(${x},760) scale(${k * p1 * 1.3})`}>
										<path d="M-36,0 L36,0 L36,110 L78,110 L0,210 L-78,110 L-36,110Z" fill={lit('#ff5a5a')} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
									</g>
									<g transform={`translate(${x},150) scale(${k * p2 * 1.3})`}>
										<path d="M-36,0 L36,0 L36,-60 L78,-60 L0,-150 L-78,-60 L-36,-60Z" transform="translate(0,70)" fill={lit('#5fd0ff')} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
									</g>
								</g>
							);
						})}
						<Pill f={f} at={B.w('harder')} x={1090} y={860} text="gravity's pull" c="#ff8a8a" size={50} />
						<Pill f={f} at={B.w('move')} x={1090} y={150} text="stubbornness" c="#8adcff" size={50} />
					</g>
				) : null}
			</g>
			{inAir ? <g opacity={0.6}>{Array.from({length: 16}).map((_, i) => { const y = 1200 - ((f * 60 + rnd(i) * 1600) % 1600); return <path key={i} d={`M${560 + rnd(i + 3) * 1300},${y} l0,150`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />; })}</g> : null}
			<Say f={f} at={B.w('exactly')} out={bal - 3} text="SAME SPEED" x={1100} y={170} size={140} color={GOLD} />
			<Say f={f} at={B.s(3)} text="IT CANCELS OUT" x={1090} y={1000} size={130} color={GOLD} stamp />
			<Grade tint="#fff0a0" tintA={0.04} vig={0.42} />
		</g>
	);
};
export const Pow7: ShotFC = ({f}) => {
	const B = beats('pow7');
	const land = B.w('landing') + 6;
	const d = f - land;
	const [sx, sy] = quake(f, [land], 110, 34);
	const y = lerp(-1500, 940, easeIn(clamp(f / land)));
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(940, Math.min(620, y - 220), lerp(1.25, 1.0, ramp(f, land - 4, 14)))}>
				<rect x={-1400} y={-2600} width={4800} height={3200} fill="#5fb8ff" />
				{Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={rnd(i) * 2200 - 100} cy={-1700 + i * 130} rx={170} ry={44} fill="#fff" opacity={0.8} />)}
				<Suburb f={f} gy={800} />
				<Crater x={620} y={950} r={360} k={d > 0 ? easeOut(d / 6) : 0} c="#7a7a8c" />
				<Cracks x={620} y={950} k={easeOut(d / 9)} s={3} n={15} hole={false} />
				{d > 0 ? <g transform={`translate(1750,${850 - Math.sin(clamp(d / 34) * Math.PI) * 260}) rotate(${d < 34 ? d * 5 : 176})`}><Car c="#2f6fe0" /></g> : <g transform="translate(1750,860)"><Car c="#2f6fe0" /></g>}
				<You age={16} x={620} y={y + (d > 0 ? 16 : 0)} s={1.6} f={f} pose={d < 0 ? P_ARMSUP : {...P_STAND, armL: [-40, 0], armR: [40, 0]}} expr={d < 0 ? 'neutral' : 'nervous'} noShadow sq={d > 0 ? 0.16 * Math.exp(-d / 5) : -0.05} />
				<Pal look={LEO} age={16} x={1240} y={y - (d > 4 ? Math.sin(clamp((d - 4) / 40) * Math.PI) * 340 : 0)} s={1.5} f={f} pose={d < 0 || (d > 4 && d < 44) ? P_ARMSUP : P_CHEER} expr="laugh" noShadow={d < 0 || (d > 4 && d < 44)} rot={d > 4 && d < 44 ? (d - 4) * 9 : 0} />
				<Debris f={f} at={land} x={620} y={920} n={40} c={['#7a7a8c', '#5a5a6c', '#b8bcc8']} spread={2.6} pow={1.6} size={34} />
				<Dust f={f} at={land} x={620} y={950} s={4.4} n={26} />
				<Dust f={f} at={land} x={1240} y={945} s={0.5} n={6} />
			</g>
			<Bang f={f} at={land} x={760} y={230} text="KA-BOOOOM" size={200} life={50} />
			<Bang f={f} at={land + 3} x={1440} y={470} text="tip" size={90} color="#fff" life={40} />
			<Flash f={f} at={land} len={8} />
			<Grade tint="#fff0a0" tintA={0.04} vig={0.45} />
		</g>
	);
};
export const _unusedD = [Moon, Vest, Living, P_POINT, keys, smooth];
