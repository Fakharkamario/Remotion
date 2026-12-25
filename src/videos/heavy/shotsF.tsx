// Shots: light at last, and the point of it all.
import React from 'react';
import {beats, clamp, easeIn, easeOut, keys, lerp, pop, ramp, rnd} from './core';
import {Flash, FocusLines, Grade, SpeedLines} from '../lang/kit/Fx';
import {Space} from '../lang/kit/Scenes';
import {ball, glow, lit, vert} from '../lang/kit/paint';
import {Bench, Bird} from '../speed/kit/Props';
import {DAD, GRANDMA, HLook, INK, KIDBOY, KID_A, KID_B, KID_C, MOM, NARRATOR, P_ARMSUP, P_CHEER, P_EXPLAIN, P_HANDSHIPS, P_LOOKUP, P_POINT, P_REACH, P_SHRUG, P_SIT, P_STAND, run, walk} from '../speed/kit/Hero';
import {CHEF, COACH, DRIVER, GARY, LADY, LEO, MAYA, PLAYER, PLAYER2, Pal, Vest, You} from './kit/You';
import {Bang, Cracks, Crater, Debris, Dust, Fact, Fill, GOLD, HostYou, IronWeight, Lab, Pill, RED, Rope, Say, ScaleRead, ShotFC, Talk, cam, quake} from './kit/fx';
import {BigTree, DoorKnob, Ladder, Magnet, SchoolBus, TowTruck, TreeHouse} from './kit/Props';
import {Bank, Living, Playground, Rooftops, SkyBack, Suburb, Yard} from './kit/Sets';

const FRIENDS: HLook[] = [MAYA, LEO, DRIVER, KID_A, KID_B, PLAYER, GARY];

export const Free1: ShotFC = ({f}) => {
	const B = beats('free1');
	const light = B.w('light') - 6;
	const k = ramp(f, light, 20);
	const v = keys(f, [[0, 1150], [B.s(1) + 4, 1150], [B.w('fifty') + 4, 150]]);
	return (
		<g>
			<g transform={cam(1220, 640, lerp(1.15, 1.35, f / B.dur))}>
				<Bank f={f} sun={lerp(0.5, 1, f / B.dur)}>
					{FRIENDS.map((l, i) => <Pal key={i} look={l} age={i === 1 || i === 3 || i === 4 ? 13 : 17} x={1480 + i * 120} y={920 + (i % 2) * 24} s={1.35} f={f} flip pose={k > 0.5 ? P_CHEER : P_STAND} expr={k > 0.5 ? 'laugh' : 'grin'} lookX={0.8} />)}
					<You x={1180} y={940 - k * (12 + Math.abs(Math.sin(f / 10)) * 16)} s={1.7} f={f} vest={false} pose={k > 0.4 ? {...P_STAND, armL: [-70, -10], armR: [70, 10], legL: [-6, 10], legR: [8, 14]} : f < B.s(1) ? P_STAND : {...P_STAND, armL: [40, 110], armR: [-10, 6]}} expr={k > 0.4 ? 'grin' : 'shock'} lookY={k > 0.4 ? 0 : 0.8} />
					{Array.from({length: 14}).map((_, i) => <circle key={i} cx={1000 + rnd(i) * 420} cy={940 - ((f * (1.5 + rnd(i)) + i * 50) % 600)} r={4 + rnd(i) * 6} fill={GOLD} opacity={0.7 * k} />)}
				</Bank>
			</g>
			<g transform={`translate(420,190) scale(${1.3 * pop(f, B.s(1) - 4, 10)})`}><ScaleRead v={v} w={380} c={v < 300 ? '#7bffb0' : '#ff5a5a'} /></g>
			<Say f={f} at={light + 4} text="LIGHT." x={440} y={440} size={190} color="#fff" />
			<Grade tint="#ffe08a" tintA={0.09} vig={0.4} />
		</g>
	);
};
export const Free2: ShotFC = ({f}) => {
	const B = beats('free2');
	const go = B.e(0) + 4;
	const d = f - go;
	const [sx, sy] = quake(f, [go], 30);
	const up = d > 0 ? easeOut(d / 50) : 0;
	return (
		<g transform={`translate(${sx},${sy})`}>
			{d < 14 ? (
				<g transform={cam(1200, 660, 1.4)}>
					<Bank f={f} sun={1}>
						{FRIENDS.map((l, i) => <Pal key={i} look={l} age={i === 1 || i === 3 || i === 4 ? 13 : 17} x={1480 + i * 120} y={920 + (i % 2) * 24} s={1.35} f={f} flip pose={d > 0 ? P_ARMSUP : P_STAND} expr={d > 0 ? 'shock' : 'grin'} lookY={d > 0 ? -1 : 0} />)}
						<You x={1120 + Math.max(0, d) * 24} y={940 - Math.max(0, d) * 90} s={1.7} f={f} vest={false} pose={d > 0 ? {...P_ARMSUP, legR: [40, 60]} : {...P_STAND, legR: [lerp(2, 46, clamp((f - go + 24) / 18)), lerp(0, 50, clamp((f - go + 24) / 18))], armL: [-20, -10], armR: [24, 14]}} expr={d > 0 ? 'shock' : 'content'} noShadow={d > 0} />
						<Dust f={f} at={go} x={1140} y={940} s={2} c="#d8e8c0" />
					</Bank>
				</g>
			) : (
				<g>
					<SkyBack f={f} top="#3a9af0" bot="#d8f2ff" sun={[1560, 220]} />
					<path d="M-100,1000 q300,-90 600,-20 q400,-80 700,0 q400,-60 900,10 L2100,1200 L-100,1200Z" fill="#74bd86" opacity={1 - up * 0.4} transform={`translate(0,${up * 160})`} />
					{Array.from({length: 24}).map((_, i) => <rect key={i} x={i * 86 - 20} y={1010 - rnd(i) * 60 + up * 200} width={50} height={90} fill={['#ffd9a8', '#ffc4d0', '#bfe3ff'][i % 3]} stroke={INK} strokeWidth={3} />)}
					{Array.from({length: 7}).map((_, i) => { const y = ((rnd(i) * 1400 + d * 40 * (1.4 - up)) % 1500) - 200; return <ellipse key={i} cx={rnd(i + 4) * 1900} cy={y} rx={190} ry={50} fill="#fff" opacity={0.85} />; })}
					<g transform={`translate(${620 + Math.sin(f / 10) * 20},420) scale(1.5)`}><Bird f={f} /></g>
					<You x={960} y={860 - up * 60} s={2} f={f} vest={false} rot={Math.sin(f / 9) * 14} pose={{armL: [-90 + Math.sin(f / 2.2) * 60, -20], armR: [90 - Math.sin(f / 2.2) * 60, 20], legL: [Math.sin(f / 3) * 40, 20], legR: [-Math.sin(f / 3) * 40, 20]}} expr="shock" noShadow wind={1} />
				</g>
			)}
			<Bang f={f} at={go} x={1100} y={230} text="BOING!" size={220} life={24} />
			<Say f={f} at={go + 26} text="WHAAAAAAA" y={960} size={150} color="#fff" />
			<Grade tint="#ffe08a" tintA={0.06} vig={0.4} />
		</g>
	);
};
export const Free3: ShotFC = ({f}) => {
	const B = beats('free3');
	const house = B.s(2) - 4;
	const j = B.w('throw') - 2;
	const u = ((f - j) % 70) / 60;
	const go = f > j ? clamp(u) : 0;
	const grow = ramp(f, 10, B.s(1) - 10);
	return (
		<g>
			{f < house ? (
				<g>
					<Lab f={f} c="#3a4a8a" />
					<You x={620} y={1000} s={2.3} f={f} vest={grow < 0.95 || f < B.s(1)} still pose={walk(f / lerp(34, 22, grow), 0.9)} age={(f < 26 ? 1 : f < 48 ? 6 : f < 70 ? 9 : f < 92 ? 13 : 17)} expr={f > B.s(1) ? 'shock' : 'smile'} />
					<g transform="translate(1390,560)">
						<rect x={-370} y={-300} width={740} height={600} rx={30} fill="#0e1a3a" fillOpacity={0.7} stroke={INK} strokeWidth={10} />
						<text y={-226} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill="#fff">LEG POWER</text>
						{[['normal', 0.16, '#5fd0ff'], ['you', 0.16 + 0.8 * grow, GOLD]].map(([t, h, c], i) => (
							<g key={i} transform={`translate(${i * 300 - 150},230)`}>
								<rect x={-80} y={-410 * (h as number)} width={160} height={410 * (h as number)} rx={14} fill={lit(c as string)} stroke={INK} strokeWidth={8} />
								<text y={50} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={42} fill="#fff">{t}</text>
							</g>
						))}
					</g>
					{f > B.s(1) ? (
						<g transform={`translate(290,230) scale(${pop(f, B.s(1), 10) * 0.95})`}>
							<path d="M-250,-90 L250,-90 L250,70 L110,70 L170,140 L40,70 L-250,70Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
							<text y={-14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={50} fill={INK}>legs: "still</text>
							<text y={42} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={50} fill={INK}>carrying, boss!"</text>
						</g>
					) : null}
				</g>
			) : (
				<g>
					<Lab f={f} c="#2f6a8a" />
					<g transform="translate(960,985) scale(1.05)">
						<rect x={-230} y={-480} width={460} height={480} fill={lit('#ffe0c0')} stroke={INK} strokeWidth={9} />
						<path d="M-280,-470 L0,-680 L280,-470Z" fill={lit('#e76f51')} stroke={INK} strokeWidth={9} />
						{[-130, 70].map((x) => [-400, -200].map((y) => <rect key={`${x}${y}`} x={x} y={y} width={70} height={90} fill="#8ac8f0" stroke={INK} strokeWidth={7} />))}
						<rect x={-40} y={-130} width={80} height={130} fill="#a8504a" stroke={INK} strokeWidth={7} />
					</g>
					<path d="M330,960 Q960,-560 1590,960" stroke="#fff" strokeWidth={10} strokeDasharray="26 22" fill="none" opacity={0.8 * ramp(f, j - 8, 10)} />
					<You x={lerp(330, 1590, go)} y={985 - 4 * go * (1 - go) * 850} s={1.3} f={f} vest={false} rot={go * 360} pose={go > 0 && go < 1 ? P_ARMSUP : P_STAND} expr={go > 0 && go < 1 ? 'laugh' : 'grin'} noShadow={go > 0 && go < 1} />
					<Dust f={f} at={j} x={330} y={985} s={1.4} /><Dust f={f} at={j + 60} x={1590} y={985} s={1.4} />
					<Pill f={f} at={house + 8} x={1600} y={170} text="on paper" c="#cfd8ff" size={56} />
				</g>
			)}
			<Flash f={f} at={house} len={5} />
			<Grade tint="#8ab8ff" tintA={0.04} vig={0.46} />
		</g>
	);
};
export const Free4: ShotFC = ({f}) => {
	const B = beats('free4');
	const land = 20;
	const shut = B.s(1);
	const holds = B.e(2) - 8;
	const u = clamp(f / land);
	const z = ramp(f, shut, 40) * (1 - ramp(f, holds + 10, 30));
	return (
		<g>
			<g transform={cam(960, lerp(600, 560, z), lerp(1.05, 1.9, z))}>
				<Rooftops f={f} />
				<You x={lerp(300, 880, u)} y={lerp(-300, 802, easeIn(u))} s={1.6} f={f} vest={false} pose={f < land ? P_ARMSUP : f < holds ? {armL: [-30, -60], armR: [30, 60], legL: [-14, 20], legR: [14, -20], bob: 14} : f < holds + 30 ? {...P_STAND, armL: [-30, -10], armR: [30, 10]} : P_CHEER} expr={f < shut ? 'shock' : f < B.s(2) ? 'squint' : f < holds ? 'sleep' : f < holds + 30 ? 'neutral' : 'laugh'} lookY={f > holds && f < holds + 30 ? 0.9 : 0} noShadow={f < land} />
				<Dust f={f} at={land} x={880} y={804} s={0.6} n={7} />
				{/* a feather lands, and a bird */}
				<g transform={`translate(${1150 + Math.sin(f / 12) * 60},${Math.min(796, 200 + f * 3.4)}) rotate(${Math.sin(f / 12) * 30})`}><path d="M-34,0 Q0,-22 40,-2 Q0,18 -34,0Z M-34,0 L-52,6" fill="#fff" stroke={INK} strokeWidth={4} /></g>
				<g transform="translate(1294,606)"><Bird f={f} s={1.1} /></g>
			</g>
			<Bang f={f} at={land} x={1200} y={300} text="tip." size={120} color="#fff" />
			<Say f={f} at={B.w('crash')} out={B.s(2) - 2} text="WAIT FOR IT..." y={980} size={110} />
			<Say f={f} at={holds} text="IT HOLDS YOU." y={980} size={140} color="#7bffb0" />
			<Grade tint="#ffe0a0" tintA={0.08} vig={0.42} />
		</g>
	);
};
export const Free5: ShotFC = ({f}) => {
	const B = beats('free5');
	const s2 = B.s(2) - 4, s3 = B.s(3) - 4;
	const pulls = [B.w('pull'), B.w('door'), B.w('handle')].map((h, i) => h + i * 6);
	const ach = B.w('sneeze') + 6;
	const slap = B.w('five') + 6;
	const part = f < s2 ? 0 : f < s3 ? 1 : 2;
	const [sx, sy] = quake(f, [...pulls, ach, slap], 34, 12);
	const n = pulls.filter((p) => f >= p).length;
	const b = clamp((f - ach) / 14);
	return (
		<g transform={`translate(${sx},${sy})`}>
			{part === 0 ? (
				<g transform={cam(960, 620, 1.12)}>
					<Living f={f} />
					{[360, 900, 1440].map((x, i) => (
						<g key={x} transform={`translate(${x},900)`}>
							<rect x={-140} y={-620} width={280} height={620} rx={8} fill={lit(['#5fc0b4', '#ffb06b', '#b08ae0'][i])} stroke={INK} strokeWidth={9} />
							<rect x={-100} y={-570} width={200} height={210} rx={6} fill="none" stroke={INK} strokeWidth={6} opacity={0.4} />
							{f < pulls[i] ? <g transform="translate(96,-290)"><DoorKnob /></g> : <circle cx={96} cy={-290} r={20} fill={INK} />}
							<Debris f={f} at={pulls[i]} x={96} y={-290} n={9} c={['#ffd23f', '#a5683a']} size={14} pow={0.8} />
						</g>
					))}
					<You x={[560, 560, 1100, 1640][n] ?? 1640} y={960} s={1.7} f={f} vest={false} pose={n ? P_SHRUG : P_REACH} expr={n ? (n > 2 ? 'dazed' : 'nervous') : 'smile'} />
					{Array.from({length: n}).map((_, i) => <g key={i} transform={`translate(${([560, 1100, 1640][n - 1]) + (i - 1) * 70},${1010})`}><DoorKnob s={1.2} /></g>)}
				</g>
			) : part === 1 ? (
				<g transform={cam(960, 620, 1.1)}>
					<Suburb f={f} gy={840} />
					<g transform="translate(1560,930)">
						{b >= 1 ? <g transform="rotate(12)"><You x={0} y={-40} s={1.4} f={f} vest={false} rot={150} pose={{...P_ARMSUP, legL: [-20 + Math.sin(f / 3) * 20, 20], legR: [20 - Math.sin(f / 3) * 20, 20]}} expr="dazed" noShadow /></g> : null}
						{[[-130, -70, 110], [0, -130, 140], [130, -70, 110], [-60, -30, 110], [70, -30, 110]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y + (b >= 1 ? Math.sin(f + i) * 3 : 0)} r={r} fill={ball(i % 2 ? '#5cae6b' : '#4a9a5a')} stroke={INK} strokeWidth={7} />)}
					</g>
					{b < 1 ? <You x={lerp(560, 1560, b)} y={940 - Math.sin(b * Math.PI) * 200} s={1.7} f={f} vest={false} rot={b * 200} pose={f < ach ? {armL: [40, 130], armR: [-40, -130], legL: [-4, 0], legR: [4, 0], lean: -14 * ramp(f, s2, ach - s2)} : P_ARMSUP} expr={f < ach ? 'squint' : 'shock'} noShadow={b > 0} /> : null}
					<Debris f={f} at={ach + 14} x={1560} y={760} n={26} c={['#5cae6b', '#4a9a5a', '#8fce9a']} spread={1.8} />
					<Dust f={f} at={ach} x={640} y={760} s={2} />
				</g>
			) : (
				<g transform={cam(1000, 620, lerp(1.1, 1.3, ramp(f, s3, slap - s3)))}>
					<Playground f={f}>
						<You x={800} y={980} s={1.7} f={f} vest={false} pose={{...P_STAND, armR: [lerp(120, 92, clamp((f - slap + 6) / 6)), 20], handR: 'open'}} expr={f < slap ? 'grin' : 'shock'} lookX={1} />
						{f < slap ? <Pal look={LEO} x={1130} y={980} s={1.6} f={f} flip pose={{...P_STAND, armR: [118, 14], handR: 'open'}} expr="laugh" /> : null}
						{f >= slap ? <g><path d={`M1130,760 L${1130 + (f - slap) * 90},${760 - (f - slap) * 60}`} stroke="#fff" strokeWidth={70} opacity={0.4 * clamp(1 - (f - slap) / 26)} strokeLinecap="round" /><Pal look={LEO} x={1130 + (f - slap) * 80} y={980 - (f - slap) * 56} s={1.6} f={f} rot={(f - slap) * 30} pose={P_ARMSUP} expr="shock" noShadow /></g> : null}
					</Playground>
				</g>
			)}
			{pulls.map((p, i) => <Bang key={i} f={f} at={p} x={[620, 1160, 1500][i]} y={200} text={['pop!', 'POP!', 'CRACK!'][i]} size={130} life={16} />)}
			<Bang f={f} at={ach} x={720} y={230} text="ACHOOO!" size={210} life={26} />
			<Bang f={f} at={slap} x={820} y={220} text="SMACK!" size={220} life={30} />
			<Say f={f} at={6} out={pulls[0] - 3} text="WEEK ONE" size={130} y={140} color={GOLD} />
			<Flash f={f} at={slap} len={5} />
			<Grade tint="#ffe08a" tintA={0.05} vig={0.42} />
		</g>
	);
};
export const Free6: ShotFC = ({f}) => {
	const d = clamp(f / 40);
	return (
		<g>
			<SkyBack f={f} top="#2f86e0" bot="#cfeeff" />
			<g transform={`translate(${lerp(700, 1300, d)},${lerp(760, 300, d)}) scale(${lerp(0.9, 0.12, d)}) rotate(${f * 14})`}><Pal look={LEO} x={0} y={200} s={1.6} f={f} pose={P_CHEER} expr="laugh" noShadow /></g>
			{f > 38 ? <g transform={`translate(1300,300) scale(${pop(f, 38, 5) * (1 - ramp(f, 48, 10))}) rotate(${f * 6})`}><path d="M0,-90 L16,-16 L90,0 L16,16 L0,90 L-16,16 L-90,0 L-16,-16Z" fill="#fff" /></g> : null}
			<You x={480} y={1180} s={2.3} f={f} vest={false} pose={{...P_LOOKUP, armR: [148 + Math.sin(f / 4) * 14, 20]}} expr="nervous" lookX={0.8} lookY={-1} turn={0.4} />
			<Say f={f} at={8} text="SEE YOU THURSDAY" x={1200} y={900} size={130} color={GOLD} />
			<Grade tint="#8ab8ff" tintA={0.05} vig={0.45} />
		</g>
	);
};
export const Free6b: ShotFC = ({f}) => {
	const B = beats('free6b');
	const near = ramp(f, B.s(0) + 20, 30);
	const sq = B.s(2) - 2;
	const k = ramp(f, sq, 16);
	const heart = (x: number, y: number, s: number, o: number) => <path key={`${x}${y}`} d="M0,24 C-50,-14 -30,-52 0,-26 C30,-52 50,-14 0,24Z" fill="#ff6b8a" stroke={INK} strokeWidth={5} transform={`translate(${x},${y}) scale(${s})`} opacity={o} />;
	return (
		<g>
			<g transform={cam(960, lerp(640, 560, k), lerp(1.25, 1.75, ramp(f, 20, B.dur - 40)))}>
				<Living f={f} />
				<circle cx={960} cy={620} r={600} fill={glow('#ffd08a', 0.35 * k)} />
				<You x={lerp(820, 880, near) + k * 26} y={960} s={1.7} f={f} vest={false} turn={0.5} lookX={k > 0.4 ? 0 : 0.8} pose={k > 0.3 ? {...P_STAND, armL: [30, 60], armR: [74, 40], tilt: 10 * k} : {...P_STAND, armL: [-40, -60], armR: [70 + (f > B.s(1) ? Math.sin(f * 1.4) * 4 : 0), 30], handR: 'open'}} expr={k > 0.4 ? 'relieved' : f > B.s(1) ? 'nervous' : 'smile'} />
				<Pal look={MOM} x={lerp(1340, 1100, near) - k * 58} y={965} s={1.72} f={f} flip turn={0.5} pose={k > 0.1 ? {...P_STAND, armL: [lerp(40, 74, k), 30], armR: [lerp(60, 84, k), 46], tilt: 10 * k, lean: 4 * k} : {...P_REACH, lean: 0}} expr={k > 0.4 ? 'content' : 'smile'} lookX={0.7} sq={k > 0 ? 0.03 * Math.exp(-(f - sq) / 6) : 0} />
				{k > 0.3 ? [0, 1, 2, 3, 4].map((i) => { const t = ((f + i * 17) % 80) / 80; return heart(800 + i * 90 + Math.sin(f / 9 + i) * 16, 520 - t * 330, 0.5 + t * 0.6, 1 - t); }) : null}
			</g>
			<Pill f={f} at={B.s(1) + 10} out={sq - 4} x={420} y={210} text="squeeze level: 0.5%" c="#cfe6ff" size={50} />
			<Pill f={f} at={B.w('hard', 1) - 4} x={1480} y={210} text="mom's level: 200%" c="#ff9fc0" size={56} />
			<Grade tint="#ffb36b" tintA={0.1} vig={0.52} />
		</g>
	);
};
export const Free7: ShotFC = ({f}) => {
	const B = beats('free7');
	const s1 = B.s(1) - 4, s2 = B.s(2) - 4;
	const drop = B.w('cup') + 6;
	const crash = drop + 17;
	const part = f < s1 ? 0 : f < s2 ? 1 : 2;
	const flinch = part === 2 ? [B.w('keep') + 4, B.w('weight')].reduce((a, h) => (f > h ? Math.max(a, Math.exp(-(f - h) / 14)) : a), 0) : 0;
	const [sx, sy] = quake(f, [crash], 20);
	const bed = (
		<g>
			<Fill c="#1c2250" />
			<rect x={-1400} y={880} width={4800} height={900} fill={lit('#38305e')} stroke={INK} strokeWidth={7} />
			<rect x={1230} y={170} width={380} height={380} rx={12} fill={vert('#0e1440', '#3f4690')} stroke={INK} strokeWidth={12} />
			<circle cx={1450} cy={310} r={56} fill={ball('#f4f1e6')} /><path d="M1420,170 L1420,550 M1230,360 L1610,360" stroke={INK} strokeWidth={9} />
			<path d="M1250,560 L1590,560 L1100,1080 L560,1080Z" fill="#8a9aff" opacity={0.14} />
			<rect x={330} y={540} width={40} height={390} rx={10} fill={lit('#8a5a3b')} stroke={INK} strokeWidth={8} />
			<rect x={350} y={760} width={960} height={120} rx={20} fill={lit('#e8ecff')} stroke={INK} strokeWidth={8} />
			<rect x={1290} y={680} width={36} height={250} rx={10} fill={lit('#8a5a3b')} stroke={INK} strokeWidth={8} />
			<ellipse cx={490} cy={745} rx={120} ry={42} fill={lit('#ffffff')} stroke={INK} strokeWidth={7} />
			<g transform={`translate(0,${-flinch * 12})`}>
				<You x={1090} y={760} s={1.55} f={f} vest={false} rot={-90} pose={{armL: [-10, 0], armR: [8, 0], legL: [0, 0], legR: [0, 0]}} expr={flinch > 0.25 ? 'squint' : 'neutral'} lookX={0.4} noShadow />
				<path d={`M700,${640 - flinch * 8} Q960,${600 - flinch * 10} 1290,660 L1310,870 L680,870 Q660,740 700,640Z`} fill={lit('#5a6ac8')} stroke={INK} strokeWidth={8} />
			</g>
		</g>
	);
	return (
		<g transform={`translate(${sx},${sy})`}>
			{part !== 1 ? (
				<g transform={cam(lerp(900, 760, part === 2 ? 1 : f / s1), 600, part === 2 ? lerp(1.3, 1.6, ramp(f, s2, 120)) : lerp(1.05, 1.25, f / s1))}>
					{bed}
					{/* ghost of the vest pressing down */}
					{part === 2 ? <g opacity={0.25 + 0.3 * flinch} transform={`translate(1190,${600 - (1 - flinch) * 60}) rotate(-90) scale(1.55)`}><Vest glowK={0.5} /></g> : null}
				</g>
			) : (
				<g>
					<rect x={-60} y={-60} width={2040} height={1200} fill={vert('#ffe4c0', '#ffc890')} />
					<g transform="translate(330,300)"><rect x={-190} y={-150} width={380} height={300} rx={14} fill="#0e1440" stroke={INK} strokeWidth={10} /><clipPath id="spw"><rect x={-184} y={-144} width={368} height={288} /></clipPath><g clipPath="url(#spw)" transform="scale(1)"><g transform="translate(-190,-150) scale(0.2,0.28)"><Space f={f} /></g><circle cx={60} cy={150} r={130} fill={ball('#3a8ae0')} /></g></g>
					<rect x={-60} y={900} width={2040} height={300} fill={lit('#b87a58')} stroke={INK} strokeWidth={7} />
					<Pal look={{...MOM, top: '#ff8a3d', topStyle: 'jacket', top2: '#ffffff', pants: '#ff8a3d', hairC: '#2a1b14', hair: 'bun'}} x={840} y={985} s={2.1} f={f} pose={f < drop ? {...P_STAND, armR: [88, 10]} : f < crash ? {...P_STAND, armR: [84, 4], handR: 'open'} : P_SHRUG} expr={f < drop ? 'smile' : f < crash + 2 ? 'content' : 'shock'} lookX={0.8} lookY={f > crash ? 1 : 0} />
					{f < crash ? (
						<g transform={`translate(1130,${(f < drop ? 520 : lerp(520, 930, easeIn((f - drop) / 17)))}) rotate(${f > drop ? (f - drop) * 3 : 0})`}>
							<path d="M-44,-60 L44,-60 L36,60 L-36,60Z" fill={lit('#5fd0ff')} stroke={INK} strokeWidth={8} /><path d="M44,-36 q44,10 -4,60" stroke={INK} strokeWidth={14} fill="none" />
						</g>
					) : null}
					<Debris f={f} at={crash} x={1130} y={930} n={18} c={['#5fd0ff', '#bfe6ff']} />
					{f < drop ? <path d="M1040,420 q90,-70 180,0" stroke="#5a7ab8" strokeWidth={9} fill="none" strokeDasharray="18 16" /> : null}
					<Bang f={f} at={crash} x={1440} y={640} text="CRASH" size={150} />
					<Say f={f} at={B.w('float')} text="NOPE. GRAVITY." x={1300} y={170} size={120} color={GOLD} />
				</g>
			)}
			<Say f={f} at={s2 + 6} out={B.s(3) - 3} text="THE OPPOSITE PROBLEM" y={130} size={100} />
			<Grade tint={part === 1 ? '#ffb36b' : '#4a5ab8'} tintA={0.08} vig={0.55} />
		</g>
	);
};
export const Free8: ShotFC = ({f}) => {
	const B = beats('free8');
	const lift = ramp(f, B.s(1) - 4, 50);
	const climb = B.s(3) - 6;
	const c = clamp((f - climb) / (B.dur - climb - 30));
	const top = c >= 1;
	const camY = keys(f, [[0, 620], [B.s(1), 600], [B.s(2), 420], [climb, 660], [climb + 20, 600], [B.dur - 20, 330]]);
	const z = keys(f, [[0, 1.05], [B.s(2), 0.95], [climb, 1.6], [B.dur - 30, 1.45], [B.dur, 1.2]]);
	const hy = lerp(960, 400, lift);
	return (
		<g>
			<g transform={cam(lerp(960, 900, ramp(f, climb, 20)), camY, z)}>
				<Yard f={f}>
					<g transform="translate(1060,960)">
						<BigTree f={f} s={1.25} />
					</g>
					<g transform={`translate(1070,${hy}) rotate(${lift > 0 && lift < 1 ? Math.sin(f / 4) * 2 : 0})`}><TreeHouse f={f} heads={lift >= 1 ? [LEO, MAYA, KID_B] : []} s={1.1} /></g>
					{lift > 0 && lift < 1 ? (
						<g>
							<Rope d={`M1070,${hy - 390} L1070,-260 L300,-260 L300,700`} />
							{[MAYA, LEO, PLAYER].map((l, i) => <Pal key={i} look={l} x={300 - i * 150} y={960} s={1.45} f={f} flip={false} pose={{...P_ARMSUP, armL: [150, 0], armR: [160, 0], bob: 20 + Math.sin(f / 4 + i) * 14}} expr="determined" />)}
							<You x={1070} y={985} s={1.5} f={f} vest={false} pose={P_ARMSUP} expr="grin" />
						</g>
					) : null}
					{lift >= 1 ? <g transform="translate(820,960)"><Ladder h={575} /></g> : null}
					{lift <= 0 ? (
						<g>
							<You x={420} y={985} s={1.6} f={f} vest={false} pose={{...P_POINT, armR: [130, 10]}} expr="smile" lookX={0.8} lookY={-0.7} />
							{[MAYA, LEO, PLAYER].map((l, i) => <Pal key={i} look={l} x={[610, 760, 220][i]} y={985} s={1.5} f={f} flip={i < 2} pose={P_HANDSHIPS} expr="grin" />)}
						</g>
					) : null}
					{lift >= 1 ? (
						<You x={820} y={lerp(960, 420, c)} s={1.5} f={f} vest={false} pose={f < climb || top ? (top ? P_CHEER : {...P_REACH, armL: [140, 0], armR: [150, 0]}) : {armL: [-150 + Math.sin(f / 5) * 26, -10], armR: [150 + Math.sin(f / 5) * 26, 10], legL: [-14 + Math.sin(f / 5) * 20, 40], legR: [14 + Math.sin(f / 5) * 20, -30]}} expr={top ? 'laugh' : f < climb ? 'nervous' : 'determined'} lookY={-0.6} noShadow={f > climb} />
					) : null}
				</Yard>
			</g>
			<Say f={f} at={B.s(2)} out={climb - 4} text="UP IN THE TREE" y={960} size={120} />
			<Say f={f} at={B.w('climb')} text="YOU CLIMB." x={1450} y={940} size={160} color={GOLD} stamp />
			<Grade tint="#ffe08a" tintA={0.07} vig={0.42} />
		</g>
	);
};

// ================================================================ THE POINT
const Ghost: React.FC<{k: number; label?: string}> = ({k, label = '???'}) => <g opacity={k}><Vest label={label} glowK={0.8} /></g>;
export const End1: ShotFC = ({f}) => {
	const B = beats('end1');
	const wear = B.w('everyone') - 4;
	const cast: HLook[] = [MOM, KID_A, DRIVER, GRANDMA, PLAYER, LADY, COACH, KIDBOY, CHEF, KID_C, DAD, PLAYER2];
	const cant = ramp(f, B.s(2) - 4, 16);
	return (
		<g>
			<g transform={cam(lerp(900, 1050, f / B.dur), lerp(520, 660, ramp(f, 20, 50)), lerp(1.0, 1.22, f / B.dur))}>
				<Suburb f={f} gy={700} />
				{cast.map((l, i) => {
					const row = i % 3;
					const dir = i % 2 ? -1 : 1;
					const x = ((((i * 210 + dir * f * 1.8) % 2500) + 2500) % 2500) - 280;
					const g = pop(f, wear + i * 3, 10);
					return <Pal key={i} look={l} age={l === KID_A || l === KIDBOY || l === KID_C ? 11 : 17} x={x} y={820 + row * 90} s={1.2 + row * 0.12} f={f} flip={dir < 0} still pose={walk(f / 26 + i * 0.3, 0.75)} expr={i % 3 === 0 ? 'smile' : i % 3 === 1 ? 'neutral' : 'tired'} gear={<g transform={dir < 0 ? 'scale(-1,1)' : undefined}><Ghost k={g * lerp(0.85, 0.16, cant)} /></g>} />;
				})}
			</g>
			{/* the treehouse window ledge you're looking from */}
			<g opacity={1 - ramp(f, B.s(1), 20)}>
				<path d="M-20,-20 L1940,-20 L1940,1100 L-20,1100Z M170,130 L170,930 L1750,930 L1750,130Z" fillRule="evenodd" fill={lit('#b87a48')} stroke={INK} strokeWidth={10} />
				<You x={420} y={1240} s={1.9} f={f} vest={false} flip pose={P_STAND} expr="shock" lookX={-0.8} turn={-0.4} />
			</g>
			<Grade tint="#ffd08a" tintA={0.09} vig={0.48} />
		</g>
	);
};
export const End2: ShotFC = ({f}) => {
	const B = beats('end2');
	const s1 = B.s(1) - 4, s2 = B.s(2) - 4;
	const part = f < s1 ? 0 : f < s2 ? 1 : 2;
	const nope = ramp(f, B.w('okay') - 24, 18);
	const num = B.w('number');
	return (
		<g>
			{part === 0 ? (
				<g transform={cam(960, 620, lerp(1.2, 1.4, f / s1))}>
					<Living f={f} night />
					<Pal look={MAYA} x={840} y={960} s={1.65} f={f} pose={{...P_STAND, armR: [58, 40], tilt: 8}} expr="smile" lookX={0.8} lookY={0.6} gear={<Ghost k={0.35 + 0.35 * Math.abs(Math.sin(f / 20))} />} />
					<Pal look={{...KIDBOY, skin: MAYA.skin, hairC: '#1b1110', top: '#ffd23f'}} age={6} x={1130} y={965} s={1.6} f={f} pose={{...P_STAND, armL: [-70, -20], armR: [30, 90]}} expr="grin" flip lookX={0.8} lookY={-0.7} holdR={<g transform="translate(0,14)"><circle r={26} fill={ball('#ff9fc0')} stroke={INK} strokeWidth={5} /></g>} />
				</g>
			) : part === 1 ? (
				<g transform={cam(960, 600, lerp(1.1, 1.75, nope))}>
					<rect x={-1400} y={-900} width={4800} height={2900} fill={vert(nope > 0.5 ? '#2a2a5a' : '#c84a6a', nope > 0.5 ? '#1a1a3a' : '#7a2a4a')} />
					<path d="M660,-900 L1260,-900 L1500,1010 L420,1010Z" fill="#fff6c0" opacity={0.18} />
					<rect x={-1400} y={960} width={4800} height={900} fill={lit('#6a3a4a')} stroke={INK} strokeWidth={8} />
					<Pal look={LEO} x={960} y={970} s={1.9} f={f} pose={nope > 0.5 ? {...P_STAND, tilt: 12, bob: 8} : {...P_CHEER, lean: Math.sin(f / 5) * 14, armL: [-120 + Math.sin(f / 3) * 40, -30]}} expr={nope > 0.5 ? 'sad' : 'laugh'} gear={<Ghost k={0.2 + 0.6 * nope} />} />
					{nope < 0.5 ? [['HA', 420, 330], ['HA HA', 1450, 260], ['HAHA', 1560, 620], ['HA', 350, 700]].map(([t, x, y], i) => <Bang key={i} f={f % 40} at={i * 9} x={x as number} y={y as number} text={t as string} size={90} color={GOLD} life={16} />) : null}
				</g>
			) : (
				<g>
					<Lab f={f} c="#4a3a6a" />
					{([[MAYA, 420], [LEO, 1500]] as const).map(([l, x], i) => <Pal key={i} look={l} x={x} y={990} s={1.65} f={f} pose={P_STAND} expr="smile" lookX={i ? -1 : 1} gear={<Ghost k={0.7} />} />)}
					<You x={960} y={1000} s={2.0} f={f} pose={P_STAND} expr="smile" glowK={ramp(f, num - 4, 10)} label={f > num - 4 ? '1000' : '1000'} />
					<FocusLines f={f} amount={0.45 * ramp(f, num - 4, 10)} color={GOLD} cy={640} />
					<Say f={f} at={num - 4} text="YOURS HAD A NUMBER ON IT" y={120} size={110} color={GOLD} />
				</g>
			)}
			<Pill f={f} at={B.w('eight') - 4} out={s1 - 3} x={1400} y={200} text="since she was 8" c="#ffd8a0" size={56} />
			<Flash f={f} at={s1} len={4} /><Flash f={f} at={s2} len={4} />
			<Grade tint="#ffb36b" tintA={0.07} vig={0.52} />
		</g>
	);
};
export const End3: ShotFC = ({f}) => {
	const B = beats('end3');
	const math = B.s(3) - 4, find = B.s(4) - 4, hand = B.w('hand') - 6;
	const part = f < math ? 0 : f < find ? 1 : 2;
	const crowd: HLook[] = [MAYA, LEO, MOM, DAD, GARY, DRIVER, KID_A, KID_B, PLAYER, COACH, CHEF, LADY];
	const pull = ramp(f, hand + 24, 40);
	return (
		<g>
			{part === 0 ? (
				<g transform={cam(960, 640, lerp(1.1, 1.35, f / math))}>
					<Yard f={f} dawn>
						<g transform={`translate(1120,${900 + 0}) rotate(-4)`}><IronWeight s={1.05} text="???" /></g>
						<path d="M760,680 L1010,640" stroke={INK} strokeWidth={0} />
						<You x={700 + Math.sin(f * 1.4) * 3} y={960} s={1.65} f={f} vest={false} pose={f < B.s(1) - 2 ? {...P_REACH, lean: 18, legL: [-34, 10], legR: [-8, 26]} : {...P_STAND, tilt: 6}} expr={f < B.s(1) - 2 ? 'squint' : f > B.s(2) ? 'smile' : 'tired'} lookX={f > B.s(1) ? 0 : 1} />
					</Yard>
				</g>
			) : part === 1 ? (
				<g>
					<Lab f={f} c="#2f6a4a" />
					<g transform={`translate(520,560) scale(${pop(f, math, 9)})`}><IronWeight s={1.0} text="???" /></g>
					<path d={`M860,640 L1040,460`} stroke="#fff" strokeWidth={34} strokeLinecap="round" />
					{Array.from({length: 20}).map((_, i) => <g key={i} transform={`translate(${1170 + (i % 5) * 130},${330 + Math.floor(i / 5) * 170}) scale(${pop(f, math + 4 + i, 7)})`}><Pal look={crowd[i % 12]} headOnly x={0} y={0} s={0.72} f={f} expr="grin" /></g>)}
				</g>
			) : (
				<g transform={cam(lerp(800, 1180, ramp(f, hand + 20, 40)), 640, lerp(1.35, 0.88, ramp(f, find, 90)))}>
					<Yard f={f} dawn>
						<circle cx={1500} cy={420} r={700} fill={glow('#ffe08a', 0.4)} />
						<g transform={`translate(${380 + pull * 260},900) rotate(${-6 + Math.sin(f / 5) * pull * 3})`}><IronWeight s={1.05} text="???" /></g>
						<Rope d={`M${430 + pull * 260},640 L${lerp(900, 900 + 260, pull)},716 L2700,716`} />
						<You x={860 + pull * 200} y={960} s={1.65} f={f} vest={false} pose={f < hand + 14 ? {...P_REACH, armR: [96, 0]} : {...P_REACH, lean: 12 + Math.sin(f / 4) * 4, legL: [-30, 8]}} expr={pull > 0.2 ? 'grin' : 'smile'} lookX={1} turn={0.4} />
						{crowd.map((l, i) => {
							const u = clamp((f - find - i * 4) / 18);
							return <Pal key={i} look={l} age={l === KID_A || l === KID_B ? 11 : 17} x={lerp(3200, 1100 + i * 130 + pull * 200, easeOut(u))} y={950 + (i % 2) * 26} s={1.42} f={f} flip={u < 1} still pose={u < 1 ? run(f / 12) : {...P_REACH, armL: [80, 6], armR: [86, 6], lean: 12 + Math.sin(f / 4) * 4, legL: [-30, 8]}} expr={i % 2 ? 'grin' : 'determined'} />;
						})}
						<Dust f={f % 24} at={2} x={400 + pull * 260} y={905} s={1.4 * (pull > 0 && pull < 1 ? 1 : 0)} />
					</Yard>
				</g>
			)}
			<Say f={f} at={B.s(1)} out={B.s(2) - 2} text="MAYBE IT IS." y={150} size={150} />
			<Say f={f} at={B.s(2)} out={math - 2} text="NOT WEAKNESS" y={150} size={130} color="#fff" />
			<Say f={f} at={math + 3} out={find - 2} text="JUST MATH" y={140} size={170} color={GOLD} stamp />
			<Say f={f} at={find + 4} out={hand - 2} text="FIND YOUR TWENTY PEOPLE" y={130} size={120} />
			<Say f={f} at={B.w('rope') - 4} text="HAND THEM THE ROPE" y={130} size={140} color={GOLD} />
			<Grade tint="#ffb07a" tintA={0.08} vig={0.45} />
		</g>
	);
};
export const End4: ShotFC = ({f}) => {
	const B = beats('end4');
	const slam = B.w('town') + 4;
	const d = f - slam;
	const [sx, sy] = quake(f, [slam], 70, 26);
	const back = B.s(2) - 6;
	const put = B.w('put') - 6;
	const flash = f > back;
	const crew: HLook[] = [GARY, PLAYER, DRIVER, COACH];
	return (
		<g transform={`translate(${sx},${sy})`}>
			{f < put ? (
				<g transform={cam(1000, 640, lerp(1.0, 1.12, f / put))}>
					<Bank f={f} sun={1}>
						{(() => {
							const u = easeOut((f - 24) / (put - 34));
							const vx = lerp(420, 700, u), vy = lerp(1010, 800, u);
							const q = 1500 + u * 90;
							return (
								<g>
									<Rope d={`M${vx + 10},${vy - 60} L${q - 304},${925 - 332}`} />
									<g transform={`translate(${vx},${vy}) rotate(${-14 + Math.sin(f / 3) * 3}) translate(0,350) scale(2.2)`}><Vest /></g>
									<path d="M-1400,900 L540,900 Q600,980 560,1300 L-1400,1300Z" fill="#3f9ccc" opacity={0.75} />
									{[0, 1, 2, 3].map((i) => <circle key={i} cx={vx - 80 + i * 50} cy={vy + 40 + ((f * 6 + i * 30) % 110)} r={10} fill="#bfeaff" stroke={INK} strokeWidth={3} opacity={u > 0.1 ? 1 : 0} />)}
									<g transform={`translate(${q},925)`}><TowTruck f={f} s={1.35} spin={f * 40} strain={0.2 + Math.max(0, Math.sin(f * 1.7)) * 0.2} /></g>
									<Dust f={f % 24} at={2} x={q - 250} y={930} s={1.4} n={8} />
									<Pal look={GARY} x={1010} y={1010} s={1.5} f={f} pose={{...P_CHEER, armR: [150 + Math.sin(f / 3) * 14, 20]}} expr="laugh" />
									<You x={1220} y={1020} s={1.5} f={f} vest={false} pose={P_HANDSHIPS} expr="smile" lookX={-1} />
								</g>
							);
						})()}
					</Bank>
				</g>
			) : null}
			{f >= put ? <g transform={cam(960, 610, flash ? 1.25 : lerp(1.0, 1.2, f / back))}>
				<Suburb f={f} gy={740} />
				<path d="M-1400,780 L3400,780 L3400,1400 L-1400,1400Z" fill={vert('#8fd67a', '#5aa84c')} />
				<path d="M700,800 Q960,770 1220,800 L1500,1200 L420,1200Z" fill={lit('#e8d4b0')} stroke={INK} strokeWidth={6} />
				{!flash ? (
					<g>
						<g transform="translate(330,930)"><Bench s={1.2} /></g>
						<Cracks x={960} y={930} k={easeOut(d / 7)} s={1.7} />
						<g transform={`translate(960,${d < 0 ? lerp(-900, 930, easeIn(clamp((f - slam + 16) / 16))) : 930 + 10})`}>
							<g transform="rotate(-7) translate(0,430) scale(3.4)"><Vest /></g>
						</g>
						<Dust f={f} at={slam} x={960} y={930} s={4} n={22} c="#d8e8c0" />
						<Debris f={f} at={slam} x={960} y={900} n={24} c={['#5aa84c', '#8a6a4a']} spread={2} />
						{d > 20 ? (
							<g>
								<Pal look={GRANDMA} x={440} y={960} s={1.4} f={f} pose={P_HANDSHIPS} expr="think" lookX={1} />
								<g transform="translate(1290,760) scale(1.3)"><Bird f={f} /></g>
								<Pal look={KIDBOY} age={6} x={1420} y={960} s={1.5} f={f} flip pose={P_POINT} expr="shock" lookX={1} />
								<g transform="translate(960,1010)"><rect x={-190} y={-40} width={380} height={80} rx={10} fill={lit(GOLD)} stroke={INK} strokeWidth={6} /><text y={16} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={42} fill={INK}>PLEASE DON'T LIFT</text></g>
							</g>
						) : null}
					</g>
				) : (
					<g>
						{(() => {
							const dp = B.w('dropped') - 2;
							const u = clamp((f - dp) / 5);
							const x = lerp(700, 960, clamp((f - back) / (dp - back)));
							return (
								<g>
									{crew.map((l, i) => <Pal key={i} look={l} x={x - 330 + i * 220} y={960 - (i % 2) * 60} s={1.5} f={f} pose={u < 1 ? {armL: [-160, 6], armR: [160, -6], legL: [-16 + Math.sin(f / 3 + i) * 10, 26], legR: [16 + Math.sin(f / 3 + i) * 10, -26], bob: 30} : P_SHRUG} expr={u < 1 ? 'squint' : 'nervous'} />)}
									<g transform={`translate(${x},${lerp(560, 930, easeIn(u)) + (u < 1 ? Math.sin(f * 1.4) * 6 : 0)})`}><g transform={`rotate(${u < 1 ? 84 : -7}) translate(0,${lerp(380, 430, u)}) scale(${lerp(2.3, 3.0, u)})`}><Vest /></g></g>
									<Dust f={f} at={dp + 5} x={960} y={930} s={3.4} n={18} c="#d8e8c0" />
									<Bang f={f} at={dp + 5} x={1380} y={340} text="CLUNK." size={170} life={40} />
								</g>
							);
						})()}
					</g>
				)}
			</g> : null}
			<Flash f={f} at={put} len={4} />
			<Say f={f} at={6} out={put - 6} text="OH, AND THE VEST?" y={140} size={130} color={GOLD} />
			<Bang f={f} at={slam} x={1450} y={230} text="WHUMP" size={190} />
			<Flash f={f} at={back} len={5} />
			<Grade tint="#ffe08a" tintA={0.06} vig={0.42} />
		</g>
	);
};
export const Outro: ShotFC = ({f}) => {
	const B = beats('outro');
	const ask = B.s(1) - 3;
	const leo = B.w('leo') - 6;
	const thu = B.w('thursday');
	const land = B.e(2) + 10;
	const [sx, sy] = quake(f, [land], 40, 18);
	const hold = ramp(f, 8, 14) * (1 - ramp(f, ask, 10));
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, 590, lerp(1.08, 1, ramp(f, leo, 30)))}>
				<Yard f={f}>
					<g transform="translate(1620,940)"><BigTree f={f} s={1.0} /><g transform="translate(8,-450)"><TreeHouse f={f} heads={[MAYA, KID_B, KID_A]} s={0.9} /></g></g>
					{hold > 0.01 ? <g transform={`translate(1180,${lerp(1200, 930, hold)}) scale(${0.8 * hold})`}><IronWeight s={1} text="1000" sub="LB" /></g> : null}
					{f < leo ? (
						<HostYou f={f} id="outro" x={760} y={1010} s={2} vest={false} pose={f < ask ? {...P_EXPLAIN, armR: [66, 20]} : {...P_EXPLAIN, armL: [-50, -80], armR: [50, 80]}} />
					) : (
						<HostYou f={f} id="outro" x={620} y={1010} s={2} vest={false} pose={f < land ? {...P_LOOKUP, armR: [140 + Math.sin(f / 4) * 12, 20]} : P_CHEER} expr={f > land ? 'laugh' : 'grin'} lookX={0.8} lookY={-0.8} />
					)}
					{f > leo ? (
						f < land ? (
							<g transform={`translate(${f < land - 24 ? 1180 + Math.sin(f / 14) * 50 : 1120},${f < land - 24 ? 210 : lerp(210, 640, easeIn((f - land + 24) / 24))}) scale(${f < land - 24 ? 0.4 : lerp(0.4, 1, (f - land + 24) / 24)}) rotate(${f * 7})`}><Pal look={LEO} x={0} y={240} s={1.7} f={f} pose={P_CHEER} expr="laugh" noShadow /></g>
						) : <g><Crater x={1120} y={985} r={150} /><Pal look={LEO} x={1120} y={990 - Math.abs(Math.sin((f - land) / 7)) * 60} s={1.75} f={f} pose={P_CHEER} expr="laugh" /></g>
					) : null}
					<Dust f={f} at={land} x={1120} y={990} s={2.6} n={18} />
					<Debris f={f} at={land} x={1120} y={970} n={16} c={['#5aa84c', '#8a6a4a']} />
				</Yard>
			</g>
			<Say f={f} at={10} out={ask - 4} text="1,000 POUNDS. 17 YEARS." y={120} size={110} color={GOLD} />
			<g opacity={f > ask && f < leo ? 1 : 0}>
				<g transform={`translate(1330,470) scale(${pop(f, ask, 10)}) rotate(-3)`}>
					<rect x={-330} y={-170} width={660} height={300} rx={34} fill="#fff" stroke={INK} strokeWidth={9} />
					<path d="M-240,126 L-280,210 L-150,128Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
					<text y={-54} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={80} fill="#e63946">WORTH IT?</text>
					<text y={50} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={50} fill={INK}>{`tell me in the comments${Math.floor(f / 10) % 2 ? '_' : ''}`}</text>
				</g>
			</g>
			<Say f={f} at={thu} text="IT'S THURSDAY!" y={120} size={150} color={GOLD} stamp />
			<rect x={-100} y={-100} width={2120} height={1280} fill="#000" opacity={ramp(f, B.dur - 16, 14)} />
			<Grade tint="#ffe08a" tintA={0.05} vig={0.4} />
		</g>
	);
};
export const _unusedF = [SpeedLines, Fact, Magnet, SchoolBus, RED, NARRATOR, P_SIT, Talk];
