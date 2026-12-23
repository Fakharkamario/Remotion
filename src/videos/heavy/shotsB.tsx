// Shots: age one (plow, crib, first step, basement) and age six (games, seesaw, Leo, pressure).
import React from 'react';
import {beats, clamp, easeIn, easeOut, keys, lerp, pop, ramp, rnd} from './core';
import {Flash, FocusLines, Grade, Impact, SpeedLines} from '../lang/kit/Fx';
import {ball, glow, lit, vert} from '../lang/kit/paint';
import {Car, Ball} from '../speed/kit/Props';
import {DAD, INK, KIDBOY, KID_A, KID_B, KID_C, MOM, TEACHER, P_ARMSUP, P_CHEER, P_EXPLAIN, P_HANDSHIPS, P_POINT, P_REACH, P_SHRUG, P_SIT, P_STAND, P_THINK, run, walk} from '../speed/kit/Hero';
import {LADY, LEO, MAYA, Pal, VBaby, You} from './kit/You';
import {AgeCard, Bang, Cracks, Debris, Dust, Fact, Fill, GOLD, HostYou, Lab, Pill, RED, Say, ScaleRead, ShotFC, Talk, Trudge, cam, quake, stomps} from './kit/fx';
import {BouncyCastle, Chair, Crib, Heel, HighChair, Seesaw, Tire} from './kit/Props';
import {Basement, Living, Playground, SkyBack, Suburb} from './kit/Sets';

export const One1: ShotFC = ({f}) => <AgeCard f={f} age={1} c="#ff8a6b" dur={beats('one1').dur} expr="grin" />;

/** Baby race: the others crawl, you plow a trench through the floor. */
export const One2: ShotFC = ({f}) => {
	const B = beats('one2');
	const x = lerp(60, 1500, clamp(f / B.dur));
	const [sx, sy] = quake(f, Array.from({length: 14}, (_, i) => i * 8), 7, 7);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(lerp(700, 1150, f / B.dur), 660, lerp(1.25, 1.4, f / B.dur))}>
				<Living f={f} />
				<g transform={`translate(${lerp(500, 1280, f / B.dur)},820) scale(0.62)`}>
					<Pal look={{...KID_A, hair: 'pigtails'}} age={1} x={0} y={0} s={2} f={f} pose={{...walk(f / 12, 0.4), lean: 60, armL: [-20 + Math.sin(f / 3) * 30, 0], armR: [-60 - Math.sin(f / 3) * 30, 0], bob: 40}} expr="grin" />
				</g>
				{/* trench */}
				<path d={`M-300,960 L${x - 20},960 L${x + 40},930 L${x + 10},1010 L-300,1012Z`} fill="#3a2418" stroke={INK} strokeWidth={6} />
				{Array.from({length: 20}).map((_, i) => {
					const px = -240 + i * 90;
					if (px > x - 60) return null;
					return <path key={i} d={`M${px},${958} l${30 + rnd(i) * 30},${-40 - rnd(i + 3) * 46} l34,${34}Z M${px + 20},1012 l30,${26 + rnd(i) * 20} l40,-24Z`} fill={lit('#d0945c')} stroke={INK} strokeWidth={5} transform={`rotate(${(rnd(i) - 0.5) * 20},${px},960)`} />;
				})}
				<g transform={`translate(${x},990) scale(1.15)`}>
					<VBaby f={f * 1.3} mode="crawl" expr="determined" lookX={1} />
				</g>
				{/* bow wave of floorboards */}
				{[0, 1, 2, 3, 4, 5].map((i) => {
					const d = (f + i * 4) % 24;
					return <path key={i} d="M-34,-8 L34,-12 L36,8 L-32,12Z" fill={lit(i % 2 ? '#e0a868' : '#ff9a8a')} stroke={INK} strokeWidth={5} transform={`translate(${x + 190 + d * (4 + i)},${960 - d * (9 + i * 1.4) + d * d * 0.42}) rotate(${d * 17 + i * 40})`} />;
				})}
			</g>
			<Say f={f} at={4} out={B.s(1) - 3} text="OTHER BABIES CRAWL" size={96} />
			<Say f={f} at={B.w('plow')} text="YOU PLOW." size={170} color={GOLD} stamp />
			<Grade tint="#ffb36b" tintA={0.05} vig={0.42} />
		</g>
	);
};

export const One3: ShotFC = ({f}) => {
	const B = beats('one3');
	const c1 = B.w('four') + 8, c2 = B.w('two') + 6, bed = B.s(2) - 6, ps = B.s(3);
	const [sx, sy] = quake(f, [c1, c2, ps + 4], 34);
	const sec = f < B.s(1) - 4 ? 0 : f < bed ? 1 : 2;
	const drive = clamp((f - ps + 4) / 12);
	return (
		<g transform={`translate(${sx},${sy})`}>
			{sec < 2 ? (
				<g transform={cam(960, 640, 1.35)}>
					<Living f={f} />
					{sec === 0 ? (
						<g transform="translate(960,930)">
							<g transform={`translate(0,${f < c1 ? -78 : -14})`}>
								<VBaby f={f} s={0.86} expr={f < c1 ? 'smile' : 'laugh'} noShadow lookY={f > c1 ? 0.5 : 0} />
							</g>
							<Crib k={f < c1 ? 0 : easeOut((f - c1) / 5)} />
						</g>
					) : (
						<g transform="translate(960,930)">
							<HighChair k={f < c2 ? 0 : easeOut((f - c2) / 5)} />
							<g transform={`translate(0,${f < c2 ? -206 : -30})`}>
								<VBaby f={f} s={0.86} expr={f < c2 ? 'grin' : 'laugh'} noShadow amp={3} />
							</g>
						</g>
					)}
					<Debris f={f} at={c1} x={960} y={840} n={18} c={['#fff3e0', '#ffe0b0', '#bfe3ff']} spread={1.8} />
					<Debris f={f} at={c2} x={960} y={820} n={16} c={['#ff8a6b', '#ffb627']} spread={1.8} />
					<Dust f={f} at={c1} x={960} y={930} s={1.7} />
					<Dust f={f} at={c2} x={960} y={930} s={1.7} />
				</g>
			) : (
				<g transform={cam(960, 600, lerp(1, 1.3, ramp(f, ps + 20, 60)))}>
					<Suburb f={f} gy={560} />
					<path d="M560,720 L1360,720 L1520,1010 L400,1010Z" fill={vert('#6a6a7e', '#4a4a5a')} stroke="#ffffff" strokeWidth={16} />
					<text x={960} y={840} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={120} fill="#fff" opacity={0.25} transform="translate(0,40)">
						P
					</text>
					<g transform={`translate(${lerp(-900, 470, 1)},0)`} opacity={0}>
						<Car />
					</g>
					<g transform={`translate(${lerp(2900, 1840, easeOut(drive))},930) scale(1.15)`}>
						<Car f={f} flip c="#ff6b6b" />
					</g>
					{/* pillow, blanket, baby */}
					<g transform="translate(960,960)">
						<ellipse cx={0} cy={-6} rx={250} ry={40} fill={lit('#ffffff')} stroke={INK} strokeWidth={6} />
						<VBaby f={f * 0.4} s={1.25} expr={f > ps + 34 ? 'sleep' : 'content'} noShadow />
						<path d="M-190,-60 Q0,-108 190,-60 L230,10 Q0,40 -230,10Z" fill={lit('#ff9fc0')} stroke={INK} strokeWidth={6} />
						{[-110, -20, 80].map((x, i) => <circle key={x} cx={x} cy={-34 + (i % 2) * 18} r={13} fill="#fff" />)}
					</g>
					<g transform="translate(520,820)">
						<path d="M0,120 L0,-190" stroke={INK} strokeWidth={22} />
						<path d="M0,120 L0,-190" stroke="#c9ccd4" strokeWidth={12} />
						<rect x={-86} y={-330} width={172} height={172} rx={24} fill={lit('#2f6fe0')} stroke={INK} strokeWidth={8} />
						<text y={-206} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={130} fill="#fff">
							P
						</text>
					</g>
					{f > ps + 36 ? ['z', 'Z', 'Z'].map((z, i) => <Say key={i} f={(f + i * 12) % 40} at={2} out={30} text={z} x={1130 + i * 60} y={620 - i * 70} size={60 + i * 24} />) : null}
				</g>
			)}
			<Pill f={f} at={B.s(0) + 4} out={B.s(1) - 6} x={960} y={150} text={`crib: ${Math.min(4, Math.floor((f / c1) * 4)).toFixed(0)} seconds`} size={64} c="#bfe3ff" />
			<Pill f={f} at={B.s(1)} out={bed - 6} x={960} y={150} text={`high chair: ${f < c2 ? 1 : 2} seconds`} size={64} c="#ffb627" />
			<Bang f={f} at={c1} x={1480} y={360} text="CRACK" />
			<Bang f={f} at={c2} x={1480} y={360} text="CRUNCH" life={14} />
			<Say f={f} at={ps} text="A PARKING SPACE" size={130} color={GOLD} stamp y={140} />
			<Flash f={f} at={B.s(1) - 4} len={4} />
			<Flash f={f} at={bed} len={4} />
			<Grade tint="#ffb36b" tintA={0.04} vig={0.42} />
		</g>
	);
};

const PhoneCam: React.FC<{f: number; children: React.ReactNode}> = ({f, children}) => (
	<g>
		{children}
		<g fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.9}>
			<path d="M90,200 L90,90 L200,90 M1720,90 L1830,90 L1830,200 M1830,880 L1830,990 L1720,990 M200,990 L90,990 L90,880" />
		</g>
		<circle cx={160} cy={160} r={18} fill={Math.floor(f / 14) % 2 ? '#ff3b3b' : '#7a1a1a'} />
		<text x={196} y={176} fontFamily="Fredoka" fontWeight={700} fontSize={46} fill="#fff">
			REC 0:{String(Math.floor(f / 30)).padStart(2, '0')}
		</text>
	</g>
);
export const One4: ShotFC = ({f}) => {
	const B = beats('one4');
	const m = B.l('mom2');
	const step = m.b + 24;
	const [sx, sy] = quake(f, [step], 70, 34);
	const lift = ramp(f, step - 26, 18) - ramp(f, step - 4, 4);
	const d = f - step;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<PhoneCam f={f}>
				<g transform={cam(960, 640, lerp(1.2, 1.55, ramp(f, 0, step)), d > 0 ? Math.sin(d * 0.8) * 6 * Math.exp(-d / 9) : Math.sin(f / 20))}>
					<Living f={f} tilt={d > 0 ? Math.sin(d * 0.7) * Math.exp(-d / 24) + 0.6 : 0} />
					<Pal look={MOM} x={1500} y={950} s={1.6} f={f} flip={true} pose={d > 0 ? {...P_ARMSUP, lean: -12} : {...P_REACH, bob: 22, legL: [40, 80], legR: [30, 70]}} expr={d > 0 ? 'shock' : 'grin'} talk={f > m.a && f < m.b ? Math.abs(Math.sin(f / 2.4)) * 0.8 : 0} turn={0.5} sq={d > 0 ? -0.05 : 0} />
					<Cracks x={1000} y={960} k={easeOut(d / 8)} s={2} n={12} />
					<g transform={`translate(${900 + (d > 0 ? 40 : 0)},${960 - lift * 20}) rotate(${lift * -10})`}>
						<You age={1} x={0} y={0} s={1.9} f={f} pose={{armL: [-90 - lift * 20, 0], armR: [90 + lift * 20, 0], legL: [-4, 0], legR: [lift * 46 + 4, lift * 40]}} expr={d > 0 ? 'grin' : lift > 0.2 ? 'determined' : 'smile'} lookX={0.8} sq={d > 0 ? 0.12 * Math.exp(-d / 4) : 0} />
					</g>
					<Dust f={f} at={step} x={1010} y={960} s={2.6} n={20} />
					{d > 0
						? [0, 1, 2, 3].map((i) => {
								const y = -Math.sin(clamp(d / 24) * Math.PI) * (180 + i * 50);
								return (
									<g key={i} transform={`translate(${[330, 640, 1340, 1700][i]},${900 + y}) rotate(${d < 24 ? d * (i - 1.5) * 4 : 0})`}>
										{i % 2 ? <Ball r={34} c="#5fd0ff" /> : <Chair s={0.8} c={i ? '#ffb627' : '#ff6b9a'} />}
									</g>
								);
							})
						: null}
				</g>
			</PhoneCam>
			<Talk f={f} at={m.a} out={m.b + 6} x={1120} y={200} text="Come on, sweetie! Come to mommy!" tail={3} size={54} />
			<Bang f={f} at={step} x={560} y={300} text="BOOOOM" size={240} life={40} />
			<Flash f={f} at={step} len={5} />
			<Grade tint="#ffb36b" tintA={0.05} vig={0.45} />
		</g>
	);
};
export const One5: ShotFC = ({f}) => {
	const amp = Math.exp(-Math.abs(f - 22) / 16);
	const pts = Array.from({length: 150}).map((_, i) => {
		const t = i / 150;
		const k = Math.exp(-Math.pow((t - 0.62 + (f - 20) * 0.004) * 7, 2)) * 250 * ramp(f, 4, 12);
		return `${430 + i * 7.4},${470 + Math.sin(i * 1.7 + f) * k * (0.6 + rnd(i) * 0.6)}`;
	});
	const [sx, sy] = quake(f, [8, 16, 24], 22);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<rect x={-100} y={-100} width={2200} height={1300} fill={vert('#2a3a5a', '#121a30')} />
			<rect x={360} y={150} width={1200} height={620} rx={24} fill={lit('#e8ecf6')} stroke={INK} strokeWidth={12} />
			<rect x={410} y={200} width={1100} height={520} fill="#fffdf0" stroke={INK} strokeWidth={5} />
			{Array.from({length: 12}).map((_, i) => <path key={i} d={`M410,${240 + i * 42} L1510,${240 + i * 42}`} stroke="#ffc9b0" strokeWidth={3} />)}
			<polyline points={pts.join(' ')} fill="none" stroke="#e63946" strokeWidth={8} strokeLinejoin="round" />
			<rect x={-100} y={880} width={2200} height={300} fill={lit('#6a5a7a')} stroke={INK} strokeWidth={8} />
			<Pal look={{...TEACHER, top: '#ffffff', topStyle: 'jacket'}} x={330} y={1000} s={1.8} f={f} pose={{...P_ARMSUP, tilt: Math.sin(f) * 5}} expr="shock" lookX={1} />
			<Pal look={{...LADY, topStyle: 'jacket', top: '#ffffff', pants: '#3a3a5a', glasses: true}} x={1640} y={1000} s={1.75} f={f} flip pose={{...P_POINT, armR: [104, 10]}} expr="shock" lookX={1} />
			<Say f={f} at={6} text="EARTHQUAKE CENTER" y={90} size={90} color={GOLD} />
			<g opacity={amp}>
				<Fill c="#ff4a4a" a={0.16} />
			</g>
			<Grade tint="#5a8aff" tintA={0.06} vig={0.5} />
		</g>
	);
};

/** Cross-section load test: 40 lb per square foot vs. you. */
export const One6: ShotFC = ({f}) => {
	const B = beats('one6');
	const strain = ramp(f, B.s(1), 50);
	const end = B.dur;
	const tremble = strain * Math.sin(f * 2.2) * 5;
	const crackAt = [B.s(2) + 20, B.s(2) + 40, B.s(2) + 58];
	const [sx, sy] = quake(f, crackAt, 14, 8);
	const sag = strain * 60 + (f > crackAt[0] ? 14 : 0) + (f > crackAt[2] ? 24 : 0);
	const zoom = ramp(f, B.s(2) + 12, 50);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, lerp(560, 640, zoom), lerp(1, 1.75, zoom))}>
				<rect x={-1400} y={-900} width={4800} height={2000} fill={vert('#ffdfc0', '#ffd0a8')} />
				<path d={`M-1400,740 L400,740 Q960,${740 + sag * 2} 1520,740 L3400,740 L3400,2000 L-1400,2000Z`} fill={vert('#2e2744', '#1c162c')} />
				{/* boards, seen edge-on, sagging in the middle */}
				<path d={`M-1400,690 L400,690 Q960,${690 + sag * 2} 1520,690 L3400,690 L3400,760 L1520,760 Q960,${760 + sag * 2} 400,760 L-1400,760Z`} fill={lit('#d0945c')} stroke={INK} strokeWidth={8} />
				{Array.from({length: 9}).map((_, i) => {
					const x = 160 + i * 200;
					const bow = Math.max(0, 1 - Math.pow((x - 960) / 560, 2)) * sag;
					return <rect key={i} x={x - 20} y={764 + bow} width={40} height={150} fill={lit('#a5683a')} stroke={INK} strokeWidth={6} />;
				})}
				{f > crackAt[0] ? <path d={`M930,${690 + sag} l30,28 l-34,22 l40,26 M1040,${692 + sag} l-20,30 l30,40`} stroke={INK} strokeWidth={10} fill="none" strokeLinejoin="round" /> : null}
				{f > crackAt[1] ? <path d={`M880,${700 + sag * 0.95} l-40,30 l20,36 M980,${740 + sag} l-60,20 l90,20`} stroke={INK} strokeWidth={10} fill="none" strokeLinejoin="round" /> : null}
				{crackAt.map((c, i) => <Debris key={c} f={f} at={c} x={960 + (i - 1) * 90} y={790 + sag} n={7} pow={0.5} size={14} seed={i} />)}
				{/* one square foot */}
				{f < B.s(1) ? (
					<g transform={`translate(960,686) scale(${pop(f, 30, 10)})`}>
						<path d="M-120,0 L120,0 L170,-46 L-70,-46Z" fill={GOLD} opacity={0.75} stroke={INK} strokeWidth={6} />
						<g transform="translate(20,-28)">
							<Pal look={KIDBOY} age={6} x={0} y={0} s={1.25} f={f} expr="smile" />
						</g>
					</g>
				) : (
					<You age={1} x={960 + tremble} y={692 + sag - lerp(700, 0, easeIn(clamp((f - B.s(1) + 6) / 10)))} s={2.3} f={f} expr={f > crackAt[0] ? 'nervous' : 'smile'} lookY={f > crackAt[0] ? 1 : 0} pose={f > crackAt[0] ? {...P_ARMSUP, armL: [-80, -10], armR: [80, 10]} : P_STAND} />
				)}
			</g>
			{f < B.s(1) ? <Fact f={f} at={B.w('forty') - 4} x={960} y={190} big="40 LB / SQ FT" sub="a normal living room floor" w={860} color="#5fd0ff" /> : null}
			<g transform={`translate(1560,240) scale(${pop(f, B.s(1), 10) * 1.2 * (1 - zoom)})`}>
				<ScaleRead v={lerp(40, 1000, ramp(f, B.s(1), 20))} />
			</g>
			<Say f={f} at={B.s(2)} text="ON VERY SMALL FEET" size={90} color={GOLD} out={end - 30} />
			{crackAt.map((c, i) => <Bang key={c} f={f} at={c} x={[430, 1480, 520][i]} y={[430, 380, 700][i]} text={['crik', 'CRAK', 'CRRRK'][i]} size={[80, 110, 140][i]} life={18} color={RED} />)}
			<Grade tint="#ffb36b" tintA={0.05} vig={0.45} />
		</g>
	);
};
export const One7: ShotFC = ({f}) => {
	const B = beats('one7');
	const land = 24;
	const [sx, sy] = quake(f, [land], 60, 22);
	const y = lerp(-500, 905, easeIn(clamp(f / land)));
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, lerp(420, 640, clamp(f / land)), lerp(1.05, 1.5, ramp(f, land + 6, 40)))}>
				<Basement f={f} />
				<Cracks x={960} y={920} k={easeOut((f - land) / 7)} s={2.2} />
				{f > 10 ? (
					<g>
						<Pal look={MOM} headOnly x={880} y={30} s={0.95} f={f} expr="shock" lookY={1} rot={0} />
						<Pal look={DAD} headOnly x={1050} y={20} s={0.95} f={f} expr="shock" lookY={1} />
					</g>
				) : null}
				<You age={1} x={960} y={y} s={2} f={f} pose={f < land ? P_ARMSUP : {...P_CHEER, armR: [150 + Math.sin(f / 3) * 14, 20], armL: [-10, -6]}} expr={f < land ? 'shock' : 'grin'} noShadow={f < land} sq={f > land ? 0.14 * Math.exp(-(f - land) / 4) : -0.1} />
				<Debris f={f} at={0} x={960} y={60} n={16} pow={0.7} c={['#d0945c', '#a5683a']} />
				<Debris f={f} at={land} x={960} y={900} n={18} c={['#5a5470', '#d0945c']} spread={1.6} />
				<Dust f={f} at={land} x={960} y={915} s={2.5} n={20} />
			</g>
			<Bang f={f} at={land} x={1450} y={340} text="THOOM" size={200} life={24} />
			<Say f={f} at={B.w('basement')} text="HELLO, BASEMENT." y={960} size={110} color={GOLD} />
			<Grade tint="#8a7ac0" tintA={0.07} vig={0.55} />
		</g>
	);
};

// ================================================================ AGE SIX
export const Six1: ShotFC = ({f}) => <AgeCard f={f} age={6} c="#3fb8c8" dur={beats('six1').dur} expr="grin" />;

export const Six2: ShotFC = ({f}) => {
	const B = beats('six2');
	const play = B.s(2) - 4;
	const sit = B.s(3) + 6;
	const hits = [sit, sit + 12, sit + 24, sit + 36].map((h, i) => h + i);
	const [sx, sy] = quake(f, hits, 24, 10);
	const cols = ['#5fb4ff', '#ff6b9a', '#ffb627', '#7bd36a'];
	const kids = [KID_A, LEO, KID_B, MAYA];
	return (
		<g transform={`translate(${sx},${sy})`}>
			{f < play ? (
				<g transform={cam(lerp(700, 1000, f / play), 600, 1.15)}>
					<Playground f={f}>
						<Pal look={KID_A} age={6} x={560} y={950} s={1.6} f={f} expr="shock" lookX={1} turn={0.5} />
						<Pal look={KID_B} age={6} x={1420} y={940} s={1.6} f={f} flip expr="shock" lookX={1} turn={0.5} />
						<Pal look={KID_C} age={6} x={1600} y={960} s={1.6} f={f} flip expr="smile" lookX={1} />
						<Trudge f={f} x0={560} v={4.4} T={24} y={990} s={1.75} age={6} expr="grin" turn={0.4} marks />
					</Playground>
				</g>
			) : (
				<g transform={cam(960, 650, 1.2)}>
					<Playground f={f}>
						{[0, 1, 2, 3].map((i) => {
							const h = hits[i];
							return (
								<g key={i}>
									<g transform={`translate(${460 + i * 330},960)`}>
										<Chair c={cols[i]} s={1.25} k={f > h ? easeOut((f - h) / 4) : 0} />
									</g>
									<Debris f={f} at={h} x={460 + i * 330} y={900} n={8} c={[cols[i], '#b8bfcc']} pow={0.9} seed={i} />
									<Dust f={f} at={h} x={460 + i * 330} y={960} s={1} />
								</g>
							);
						})}
						{f < sit - 8
							? kids.map((k, i) => {
									const a = f / 14 + (i * Math.PI * 2) / 5;
									return <Pal key={i} look={k} age={6} x={950 + Math.cos(a) * 640} y={960 + Math.sin(a) * 60} s={1.5} f={f} flip={Math.sin(a) > 0} pose={run(f / 14, 0.7)} still expr="grin" />;
								})
							: kids.map((k, i) => <Pal key={i} look={k} age={6} x={[240, 330, 1600, 1690][i]} y={900 + (i % 2) * 60} s={1.45} f={f} flip={i > 1} expr="shock" lookX={1} pose={P_HANDSHIPS} />)}
						{(() => {
							if (f < sit - 8) {
								const a = f / 14 + (4 * Math.PI * 2) / 5;
								return <You age={6} x={950 + Math.cos(a) * 640} y={960 + Math.sin(a) * 60} s={1.5} f={f} flip={Math.sin(a) > 0} pose={walk(f / 14, 0.9)} still expr="grin" />;
							}
							const seg = clamp((f - sit + 8) / 13, 0, 3.99);
							const i = Math.min(3, Math.floor(seg));
							const u = clamp((seg - i) * 1.35);
							const x0 = i === 0 ? 300 : 460 + (i - 1) * 330;
							const x = lerp(x0, 460 + i * 330, u);
							const y = 960 - Math.sin(u * Math.PI) * 230;
							return <You age={6} x={x} y={y} s={1.5} f={f} expr={u < 1 ? 'laugh' : 'grin'} pose={u < 1 ? {...P_SIT, armL: [-120, 0], armR: [120, 0]} : f > hits[3] + 8 ? P_CHEER : P_SIT} noShadow />;
						})()}
					</Playground>
				</g>
			)}
			<Say f={f} at={B.w('musical')} out={sit - 4} text="MUSICAL CHAIRS" size={110} color="#fff" />
			<Say f={f} at={B.s(3)} out={B.s(4) - 4} text="YOU WIN!" size={150} color={GOLD} stamp />
			<Say f={f} at={B.s(4)} text="0 CHAIRS LEFT" size={130} color={RED} />
			<Grade tint="#ffe08a" tintA={0.05} vig={0.4} />
		</g>
	);
};

export const Six2b: ShotFC = ({f}) => {
	const B = beats('six2b');
	const hop = B.s(1) - 8;
	const land = B.w('second');
	const flat = B.s(2) - 4;
	const y = f < hop ? 0 : f < land ? -Math.sin(clamp((f - hop) / (land - hop)) * Math.PI) * 420 : 0;
	const comp = f > land ? clamp((f - land) / 5) : 0;
	const k = f < land ? 0 : f < flat ? 0.12 + 0.1 * Math.sin(f / 2) * Math.exp(-(f - land) / 20) : lerp(0.2, 0.93, easeOut((f - flat) / 12));
	const [sx, sy] = quake(f, [land, flat + 8], 40);
	const kids = [KID_A, KID_B, KIDBOY, KID_C, MAYA, LEO];
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, 560, lerp(0.92, 1.08, f / B.dur))}>
				<Playground f={f} swing={false}>
					<g transform="translate(960,960)">
						<BouncyCastle f={f} k={k} />
					</g>
					{kids.map((kd, i) => {
						const x = 660 + i * 118;
						const up = f < land ? Math.abs(Math.sin(f / 7 + i)) * 80 : f < land + 70 ? Math.sin(clamp((f - land) / 70) * Math.PI) * (900 + i * 90) : 0;
						return <Pal key={i} look={kd} age={6} x={x + (f > land ? (i - 2.5) * clamp((f - land) / 60) * 120 : 0)} y={(f < flat ? 850 : lerp(850, 960, clamp((f - flat) / 10))) - up} s={1.15} f={f} rot={f > land && f < land + 70 ? (f - land) * (i % 2 ? 9 : -9) : 0} pose={f > land + 70 ? P_SIT : P_ARMSUP} expr={f < land ? 'laugh' : f < land + 70 ? 'shock' : 'dazed'} noShadow />;
					})}
					<You age={6} x={lerp(80, 960, clamp((f - hop) / (land - hop)))} y={(f < flat ? 860 + comp * 50 : 950) + y} s={1.45} f={f} pose={f < land ? P_ARMSUP : P_SHRUG} expr={f < land ? 'grin' : f < flat ? 'laugh' : 'nervous'} noShadow />
					<Dust f={f} at={flat + 4} x={960} y={960} s={3} n={20} />
				</Playground>
			</g>
			<Bang f={f} at={land} x={960} y={230} text="BOI-OI-OING!" size={190} life={34} />
			<Bang f={f} at={flat + 4} x={1500} y={420} text="PFFFFFT" size={130} color="#fff" life={34} />
			<Say f={f} at={B.w('rug') - 2} text="NEW RUG" size={150} color={GOLD} stamp />
			<Grade tint="#ffe08a" tintA={0.05} vig={0.4} />
		</g>
	);
};

export const Six3: ShotFC = ({f}) => {
	const B = beats('six3');
	const grow = B.w('plant') - 16;
	const x = (i: number) => 330 + i * 150;
	const peek = ramp(f, B.s(1) - 10, 14);
	return (
		<g>
			<g transform={cam(lerp(620, 1020, ramp(f, 10, 90)), 660, lerp(1.3, 1.12, ramp(f, 10, 90)))}>
				<Playground f={f} swing={false}>
					{Array.from({length: 8}).map((_, i) => {
						const g = pop(f, grow + i * 4, 12);
						return (
							<g key={i} transform={`translate(${x(i)},${930 + (i % 2) * 56})`}>
								<ellipse rx={50} ry={17} fill="#5a3a24" stroke={INK} strokeWidth={6} />
								<ellipse cy={5} rx={38} ry={10} fill="#3a2418" />
								{g > 0.01 ? (
									<g transform={`scale(${g})`}>
										<path d="M0,4 L0,-70" stroke={INK} strokeWidth={18} />
										<path d="M0,4 L0,-70" stroke="#8a5a3b" strokeWidth={10} />
										<circle cy={-108} r={50} fill={ball('#5cae6b')} stroke={INK} strokeWidth={6} />
										<circle cx={16} cy={-96} r={8} fill="#ff5a5a" />
										<circle cx={-18} cy={-120} r={8} fill="#ff5a5a" />
									</g>
								) : null}
							</g>
						);
					})}
					{/* a very thin tree, a very visible you */}
					<You age={6} x={1600 + peek * 26} y={985} s={1.7} f={f} flip pose={{...P_STAND, armL: [-4, 0], armR: [4, 0]}} expr={peek > 0.5 ? 'nervous' : 'squint'} lookX={0.6} />
					<g transform="translate(1600,990)">
						<path d="M0,0 L0,-560" stroke={INK} strokeWidth={56} />
						<path d="M0,0 L0,-560" stroke="#8a5a3b" strokeWidth={42} />
						<circle cy={-640} r={170} fill={ball('#4a9a5a')} stroke={INK} strokeWidth={7} />
					</g>
					<Pal look={LEO} age={6} x={keys(f, [[0, 160], [30, 200], [B.s(1), 700], [B.dur, 1240]])} y={1000} s={1.65} f={f} pose={f > 30 ? walk(f / 20, 0.9) : P_THINK} still={f > 30} expr={f > B.s(1) ? 'grin' : 'think'} lookY={0.7} lookX={0.6} turn={0.5} />
				</Playground>
			</g>
			<Say f={f} at={6} out={grow - 6} text="HIDE AND SEEK" size={110} />
			<Say f={f} at={grow} text="FREE ORCHARD!" size={130} color={GOLD} />
			<Grade tint="#ffe08a" tintA={0.05} vig={0.4} />
		</g>
	);
};

export const Six4: ShotFC = ({f}) => {
	const B = beats('six4');
	const l = B.l('leo1');
	const jump = l.b + 14;
	const land = l.b + 30;
	const d = f - land;
	const tilt = d < 0 ? -13 : lerp(-13, 17, easeOut(d / 3));
	const [sx, sy] = quake(f, [land], 60, 22);
	const close = ramp(f, B.s(1), 20) * (1 - ramp(f, jump - 8, 10));
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(lerp(960, 730, close), lerp(620, 700, close), lerp(1.12, 1.75, close))}>
				<Playground f={f}>
					<g transform="translate(980,980)">
						<Seesaw a={tilt} L={400} left={d < 0 ? <Pal look={LEO} age={6} x={0} y={40} s={1.6} f={f} pose={{...P_SIT, armL: [40, 60], armR: f > l.a ? [140 + Math.sin(f / 3) * 14, 20] : [40, 60]}} expr={f > l.a ? 'laugh' : f > B.s(2) ? 'smile' : 'grin'} talk={f > l.a && f < l.b ? Math.abs(Math.sin(f / 2.2)) * 0.9 : 0} noShadow lookX={0.8} /> : null} />
					</g>
					{/* you: walk up, hop, land */}
					{d < 0 ? (
						<You age={6} x={f < jump ? 1640 : lerp(1640, 1352, clamp((f - jump) / 16))} y={(f < jump ? 990 : lerp(990, 800, clamp((f - jump) / 16))) - (f > jump ? Math.sin(clamp((f - jump) / 16) * Math.PI) * 330 : 0)} s={1.65} f={f} flip={f < jump} pose={f < jump ? P_STAND : {...P_SIT, armL: [-130, 0], armR: [130, 0]}} expr={f > jump ? 'laugh' : 'smile'} lookX={0.6} noShadow={f > jump} />
					) : (
						<You age={6} x={1345} y={1016} s={1.65} f={f} pose={P_SIT} expr={d < 14 ? 'grin' : 'shock'} lookX={-0.6} lookY={-1} noShadow />
					)}
					{d >= 0 && d < 30 ? (
						<g>
							<path d={`M620,860 L${620 - d * 2},${860 - d * 80}`} stroke="#fff" strokeWidth={60} opacity={0.4 * (1 - d / 30)} strokeLinecap="round" />
							<Pal look={LEO} age={6} x={620 - d * 2} y={900 - d * 80} s={1.6} f={f} rot={d * 23} pose={P_ARMSUP} expr="shock" noShadow />
						</g>
					) : null}
					<Debris f={f} at={land} x={1345} y={980} n={12} c={['#d8bc80', '#ffd23f']} />
					<Dust f={f} at={land} x={1340} y={990} s={2} n={16} />
				</Playground>
			</g>
			<Say f={f} at={B.w('leo')} out={B.s(1) - 4} text="LEO" x={480} y={260} size={150} color="#ffb06b" />
			<Pill f={f} at={B.s(1)} out={l.a - 4} x={1350} y={250} text="brave" size={60} c="#7bd36a" />
			<Pill f={f} at={B.s(2)} out={l.a - 4} x={1450} y={390} text="kind" size={60} c="#ff9fc0" />
			<Pill f={f} at={B.s(3)} out={l.a - 4} x={1380} y={530} text="45 lb" size={76} c={GOLD} />
			<Talk f={f} at={l.a} out={l.b + 6} x={900} y={170} text="This is gonna be so fun!" tail={-3} size={58} />
			<Bang f={f} at={land} x={1320} y={300} text="TWAAANG!" size={200} life={40} />
			<FocusLines f={f} amount={d >= 0 && d < 20 ? 0.7 : 0} />
			<Grade tint="#ffe08a" tintA={0.05} vig={0.4} />
		</g>
	);
};
/** Leo leaves the atmosphere. */
export const Six5: ShotFC = ({f}) => {
	const B = beats('six5');
	const h = clamp(f / (B.dur - 20));
	const sky = easeOut(h);
	return (
		<g>
			<SkyBack f={f} top="#3a8ae0" bot="#bfe6ff" sp={0.1} />
			<g opacity={sky}>
				<rect x={-10} y={-10} width={1940} height={1100} fill={vert('#0b1038', '#2a4aa0')} />
				{Array.from({length: 70}).map((_, i) => <circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 9) * 800} r={2 + rnd(i + 4) * 3} fill="#fff" opacity={0.7} />)}
				<path d="M-200,1080 Q960,820 2120,1080 L2120,1200 L-200,1200Z" fill={vert('#8fd8ff', '#3a8ae0')} />
			</g>
			{Array.from({length: 9}).map((_, i) => {
				const y = ((rnd(i) * 1500 + f * 46 * (1 - h * 0.7)) % 1500) - 200;
				return <ellipse key={i} cx={rnd(i + 3) * 2000} cy={y} rx={170} ry={46} fill="#fff" opacity={0.75 * (1 - sky)} />;
			})}
			<g transform={`translate(${lerp(760, 1080, h)},${keys(f, [[0, 900], [40, 470], [B.dur, 400]])}) scale(${lerp(1.3, 0.62, h)})`}>
				<Pal look={LEO} age={6} x={0} y={140} s={1.7} f={f} rot={f * 5} pose={f > B.w('until') ? {...P_CHEER, armR: [150 + Math.sin(f / 3) * 20, 20]} : P_ARMSUP} expr={f > B.w('until') ? 'laugh' : 'shock'} noShadow />
			</g>
			{/* a confused bird and a plane */}
			<g transform={`translate(${lerp(-200, 520, h)},640) scale(1.3)`}>
				<path d="M-110,0 Q-90,-30 80,-26 Q130,-10 80,12 L-90,16Z" fill={lit('#ffffff')} stroke={INK} strokeWidth={6} />
				<path d="M-20,0 L-70,70 L-34,70 L40,2Z" fill={lit('#5fb4ff')} stroke={INK} strokeWidth={6} />
				<path d="M-110,0 L-140,-56 L-104,-54 L-70,-18Z" fill={lit('#e63946')} stroke={INK} strokeWidth={6} />
				{[-40, -14, 12, 38].map((x) => <circle key={x} cx={x} cy={-10} r={8} fill="#2b4a80" />)}
			</g>
			<Say f={f} at={6} out={B.w('until') - 3} text="BYE, LEO." size={130} />
			<Say f={f} at={B.w('thursday')} text="BACK THURSDAY" size={150} color={GOLD} stamp y={920} />
			<Grade tint="#8ab8ff" tintA={0.05} vig={0.45} />
		</g>
	);
};

/** The lever explainer: the pay-off set-up for the bus. */
export const Six6: ShotFC = ({f}) => {
	const B = beats('six6');
	const far = ramp(f, B.s(2), 40);
	const x = lerp(120, 560, far);
	const tilt = lerp(-4, 13, far) + Math.sin(f / 12);
	const save = f > B.s(4);
	return (
		<g>
			<Lab f={f} c={save ? '#6a2c4a' : '#2b4a78'} />
			<g transform="translate(960,900) scale(1.12)">
				<Seesaw a={tilt} L={620} left={<g transform="translate(20,0)"><g transform="scale(0.9)"><path d="M-110,0 L110,0 L110,-190 L-110,-190Z" fill={lit('#ff8a3d')} stroke={INK} strokeWidth={8} /><text y={-66} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={78} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">BIG</text></g></g>} />
				<g transform={`translate(0,-104) rotate(${tilt})`}>
					<You age={6} x={x} y={36} s={1.7} f={f} pose={P_SIT} expr={far > 0.5 ? 'grin' : 'think'} noShadow />
					<path d={`M0,54 L${x},54 M0,34 L0,74 M${x},34 L${x},74`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
					<path d={`M0,54 L${x},54 M0,34 L0,74 M${x},34 L${x},74`} stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
				</g>
			</g>
			<Say f={f} at={B.w('lever')} out={B.s(1) - 4} text="A LEVER" size={150} color={GOLD} stamp />
			<g opacity={f > B.s(1) && !save ? 1 : 0}>
				<Say f={f} at={B.s(1)} text="WEIGHT" x={560} y={170} size={120} />
				<Say f={f} at={B.s(2)} text="X" x={850} y={170} size={110} color={GOLD} />
				<Say f={f} at={B.s(2) + 4} text="DISTANCE" x={1230} y={170} size={120} color="#5fd0ff" />
			</g>
			<Say f={f} at={B.s(3)} out={B.s(4) - 3} text="REMEMBER THIS" y={330} size={110} color={GOLD} />
			<Say f={f} at={B.s(4)} text="IT SAVES 11 LIVES" y={180} size={140} color={RED} stamp />
			<Grade tint={GOLD} tintA={0.04} vig={0.5} />
		</g>
	);
};
export const Six7: ShotFC = ({f}) => {
	const B = beats('six7');
	const spread = ramp(f, B.w('spread') - 8, 24);
	const tire = B.w('step');
	const T = 30;
	const step = stomps(T, f);
	const [sx, sy] = quake(f, f < tire ? step : [], 8, 8);
	return (
		<g transform={`translate(${sx},${sy})`}>
			{f < tire ? (
				<g>
					<g transform={cam(960, lerp(640, 690, ramp(f, B.s(1), 60)), lerp(1.12, 1.4, ramp(f, B.s(1), 60)))}>
						<Suburb f={f} scroll={f * 5} gy={820} />
						<You age={6} x={960} y={920} s={2.2} f={f} still pose={{...walk(f / T, 1), lean: 4}} expr={f < B.s(1) ? 'think' : 'smile'} />
						{step.slice(-2).map((h) => <Dust key={h} f={f} at={h} x={1010} y={924} s={0.8} n={8} />)}
						{spread > 0
							? [-1, 1].map((d) => (
									<g key={d} opacity={spread}>
										{[0, 1, 2, 3].map((i) => <path key={i} d={`M${960 + d * (24 + i * 18)},${936} l0,${46 + i * 3} m-12,-14 l12,16 l12,-16`} stroke={GOLD} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
									</g>
								))
							: null}
					</g>
					<Say f={f} at={B.w('weird') - 2} out={B.s(1) - 3} text="WEIRD, RIGHT?" y={110} size={110} color={GOLD} />
					<Say f={f} at={B.w('spread')} text="SPREAD OUT = SAFE" y={110} size={110} color="#7bffb0" />
				</g>
			) : (
				<g>
					<Lab f={f} c="#2f6a5a" />
					<rect x={-100} y={860} width={2200} height={400} fill={lit('#b8bcc8')} stroke={INK} strokeWidth={8} />
					<You age={6} x={520} y={862} s={2.5} f={f} pose={{...P_STAND, legR: [20 + Math.sin(f / 8) * 16, 20]}} expr="grin" lookX={1} sq={0.05 * Math.max(0, Math.sin(f / 8))} />
					<g transform={`translate(${lerp(2300, 1400, easeOut((f - tire) / 16))},660) scale(1.9)`}>
						<Tire r={104} rot={-lerp(400, 0, easeOut((f - tire) / 16))} />
					</g>
					<g transform={`translate(960,640) scale(${pop(f, tire + 12, 9)})`}>{[-32, 32].map((y) => <rect key={y} x={-80} y={y - 17} width={160} height={34} rx={10} fill={GOLD} stroke={INK} strokeWidth={9} />)}</g>
					{[430, 620, 1310, 1400, 1490].map((x) => <path key={x} d={`M${x},900 l0,${70 + Math.sin(f / 5) * 10} m-20,-22 l20,26 l20,-26`} stroke={GOLD} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
					<Say f={f} at={tire + 16} text="SAME PRESSURE AS A CAR TIRE" size={96} />
				</g>
			)}
			<Grade tint="#ffe08a" tintA={0.04} vig={0.45} />
		</g>
	);
};
export const Six8: ShotFC = ({f}) => {
	const B = beats('six8');
	const T = 22;
	const hits = stomps(T, f);
	const [sx, sy] = quake(f, hits, 12, 7);
	const close = ramp(f, B.s(1) - 6, 10);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(lerp(1100, 620, close), lerp(620, 700, close), lerp(1.1, 1.6, close))}>
				<Suburb f={f} gy={820} />
				{hits.slice(-9).map((h, i) => <Cracks key={h} x={1800 - h * 4.6 - 30 + (i % 2) * 20} y={936} k={0.5} s={0.8} n={7} seed={h} />)}
				<Pal look={LADY} x={1800 - f * 4.6} y={930} s={1.7} f={f} flip still pose={walk(f / T, 1)} expr="content" />
				{hits.slice(-2).map((h) => <Debris key={h} f={f} at={h} x={1800 - h * 4.6 - 40} y={930} n={6} pow={0.5} size={13} c={['#b8bcc8', '#8a8e98']} life={24} />)}
				<You age={6} x={430} y={935} s={1.7} f={f} pose={close > 0.5 ? {...P_ARMSUP, armL: [-60, -100], armR: [60, 100], lean: -10} : P_STAND} expr={close > 0.5 ? 'shock' : 'smile'} lookX={1} />
			</g>
			<g transform={`translate(1640,300) scale(${pop(f, B.w('high'), 10) * (1 - close)}) rotate(${Math.sin(f / 10) * 4})`}>
				<circle r={210} fill="#fffdf6" stroke={INK} strokeWidth={9} />
				<g transform="translate(6,80) scale(1.25)">
					<Heel />
				</g>
			</g>
			<Say f={f} at={B.w('harder')} out={B.s(1) - 5} text="PRESSES HARDER!" size={120} color={RED} />
			<Say f={f} at={B.s(1)} text="RUN." size={260} color={RED} stamp y={200} x={1300} />
			<Impact f={f} at={B.s(1)} x={1300} y={200} s={0.1} />
			<Grade tint="#ff9ab4" tintA={0.05} vig={0.45} />
		</g>
	);
};
export const Six9: ShotFC = ({f}) => {
	const B = beats('six9');
	const l = B.l('leo2');
	const land = l.a - 8;
	const d = f - land;
	const [sx, sy] = quake(f, [land], 40);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(960, 660, 1.4)}>
				<Playground f={f}>
					<You age={6} x={1260} y={985} s={1.7} f={f} flip pose={d < 0 ? {...P_THINK, tilt: -18} : P_ARMSUP} expr={d < 0 ? 'think' : 'grin'} lookX={d < 0 ? 0.4 : 1} lookY={d < 0 ? -1 : 0} />
					<g transform="translate(1540,985)">
						<rect x={-60} y={-250} width={120} height={150} rx={10} fill="#fff" stroke={INK} strokeWidth={6} />
						<rect x={-60} y={-250} width={120} height={42} rx={8} fill="#e63946" stroke={INK} strokeWidth={6} />
						<text y={-140} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill={INK}>
							THU
						</text>
						<path d="M0,-100 L0,0" stroke={INK} strokeWidth={14} />
					</g>
					{d >= 0 ? <Cracks x={780} y={990} k={easeOut(d / 6)} s={1.4} hole /> : <ellipse cx={780} cy={990} rx={120 * clamp(f / land)} ry={18} fill="#1a0f30" opacity={0.35 * clamp(f / land)} />}
					<Pal look={LEO} age={6} x={780} y={d < 0 ? lerp(-900, 985, easeIn(clamp(f / land))) : 985 - Math.abs(Math.sin(d / 7)) * 70} s={1.7} f={f} rot={d < 0 ? f * 24 : 0} pose={d < 0 ? P_ARMSUP : P_CHEER} expr="laugh" talk={f > l.a && f < l.b ? Math.abs(Math.sin(f / 2)) : 0} noShadow={d < 0} />
					<Debris f={f} at={land} x={780} y={980} n={12} c="#d8bc80" />
					<Dust f={f} at={land} x={780} y={990} s={2} n={16} />
				</Playground>
			</g>
			<Say f={f} at={3} out={land - 2} text="THURSDAY." size={140} color={GOLD} x={1400} />
			<Talk f={f} at={l.a} out={l.b + 14} x={900} y={190} text="AGAIN! AGAIN!" tail={-5} size={84} />
			<Grade tint="#ffe08a" tintA={0.05} vig={0.4} />
		</g>
	);
};
export const _unusedB = [SpeedLines, glow, HostYou, P_EXPLAIN];
