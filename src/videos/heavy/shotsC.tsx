// Shots: age nine (bones, muscles, food) and age eleven (the pool).
import React from 'react';
import {beats, clamp, easeIn, easeOut, keys, lerp, pop, ramp, rnd} from './core';
import {Flash, FocusLines, Grade, SpeedLines, Sweat} from '../lang/kit/Fx';
import {ball, glow, lit, vert} from '../lang/kit/paint';
import {Space} from '../lang/kit/Scenes';
import {Car} from '../speed/kit/Props';
import {DAD, INK, KID_A, KID_B, KID_C, MOM, P_ARMSUP, P_CHEER, P_EXPLAIN, P_FACEPALM, P_HANDSHIPS, P_LOOKUP, P_POINT, P_REACH, P_SHRUG, P_SIT, P_STAND, P_THINK, mixP, walk} from '../speed/kit/Hero';
import {CHEF, COACH, DOC, LEO, MAYA, PLAYER, Pal, You} from './kit/You';
import {AgeCard, Bang, Bubbles, Cracks, Debris, Dust, Fact, Fill, GOLD, HostYou, Lab, Pill, RED, Say, ScaleRead, ShotFC, Splash, Trudge, cam, quake, stomps, trudgePose} from './kit/fx';
import {Barbell, Bone, Burger, Fish, Flipflop, Goggles, Horse, Racket, Remote, Teeth} from './kit/Props';
import {Hospital, Living, PoolYard, Under} from './kit/Sets';

export const Nine1: ShotFC = ({f}) => <AgeCard f={f} age={9} c="#8a6aff" dur={beats('nine1').dur} expr="grin" />;

/** Fly into the arm: a bone under construction by tiny builders. */
export const Nine2: ShotFC = ({f}) => {
	const B = beats('nine2');
	const inn = ramp(f, B.s(1) - 8, 16);
	const load = ramp(f, B.s(2), 60);
	const rest = ramp(f, B.s(3), 50);
	const t = lerp(lerp(46, 150, load), 34, rest);
	const [sx, sy] = quake(f, f > B.s(2) && f < B.s(3) ? stomps(24, f, B.s(2)) : [], 16, 8);
	return (
		<g transform={`translate(${sx},${sy})`}>
			{inn < 0.5 ? (
				<g transform={cam(960, 560 - inn * 40, lerp(1, 5, inn * 2))}>
					<Lab f={f} c="#4a2c78" />
					<You age={9} x={960} y={1010} s={2.4} f={f} expr="think" lookX={0.6} lookY={0.6} pose={{armL: [-10, -6], armR: [70, 90], legL: [-2, 0], legR: [2, 0]}} />
					<circle cx={960} cy={560} r={300} fill={glow('#ff9fd0', 0.3 + 0.2 * Math.sin(f / 5))} />
				</g>
			) : (
				<g>
					<rect x={-100} y={-100} width={2200} height={1300} fill={vert('#c8385a', '#6a1838')} />
					{Array.from({length: 12}).map((_, i) => (
						<path key={i} d={`M-100,${40 + i * 95 + Math.sin(f / 16 + i) * 12} Q960,${i * 95 - 30} 2100,${60 + i * 95}`} stroke={i % 2 ? '#e8587a' : '#a82848'} strokeWidth={36} fill="none" opacity={0.6} />
					))}
					<circle cx={960} cy={540} r={820} fill={glow('#ffd0b0', 0.4)} />
					{load > 0.02 && rest < 0.5 ? [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${420 + i * 270},${110 + Math.abs(Math.sin(f / 6)) * 36} l0,110 m-34,-40 l34,44 l34,-44`} stroke={GOLD} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={1 - rest * 2} />) : null}
					<g transform={`translate(960,${560 + (load > 0 && rest < 0.3 ? Math.abs(Math.sin(f / 6)) * 12 : 0)})`}>
						<Bone L={1000} t={t} />
						{/* builders (or, later, a nap) */}
						{Array.from({length: 7}).map((_, i) => {
							const bx = -390 + i * 130;
							const asleep = rest > 0.4;
							const h = Math.sin(f / 3.2 + i * 1.4);
							return (
								<g key={i} transform={`translate(${bx},${-t / 2 - 2}) scale(${pop(f, B.s(1) + 8 + i * 4, 9)})`}>
									<g transform={asleep ? 'rotate(82) translate(-18,-8)' : `translate(0,${-Math.max(0, h) * 8})`}>
										<ellipse cy={-34} rx={27} ry={33} fill={ball(i % 2 ? '#ffd23f' : '#5fd0ff')} stroke={INK} strokeWidth={6} />
										<path d="M-29,-48 C-29,-86 29,-86 29,-48Z" fill={lit('#ff8a3d')} stroke={INK} strokeWidth={6} />
										{asleep ? <path d="M-14,-30 q6,6 12,0 M4,-30 q6,6 12,0" stroke={INK} strokeWidth={4} fill="none" /> : <g><circle cx={-8} cy={-34} r={5} fill={INK} /><circle cx={10} cy={-34} r={5} fill={INK} /></g>}
										{!asleep ? (
											<g transform={`translate(27,-34) rotate(${h * 50})`}>
												<path d="M0,0 L36,-20" stroke={INK} strokeWidth={9} strokeLinecap="round" />
												<rect x={24} y={-38} width={30} height={22} rx={5} fill="#c9ccd4" stroke={INK} strokeWidth={5} transform="rotate(-30,38,-28)" />
											</g>
										) : null}
									</g>
								</g>
							);
						})}
					</g>
				</g>
			)}
			<Say f={f} at={B.s(1)} out={B.s(2) - 4} text="BONES ARE ALIVE" size={130} color="#fff" />
			<Say f={f} at={B.s(2)} out={B.s(3) - 4} text="LOAD = THICKER" y={960} size={130} color={GOLD} />
			<Say f={f} at={B.s(3)} text="NO LOAD = THINNER" y={960} size={130} color="#9fdcff" />
			<Grade tint="#ff9ab4" tintA={0.05} vig={0.5} />
		</g>
	);
};
export const Nine3: ShotFC = ({f}) => {
	const B = beats('nine3');
	const cut = B.s(1) - 5;
	const swing = Math.sin(f / 6);
	const xr = ramp(f, B.w('thicker') - 8, 14);
	const loss = ramp(f, B.w('lose'), 80);
	return (
		<g>
			{f < cut ? (
				<g>
					<rect x={-50} y={-50} width={2020} height={1200} fill={vert('#5fb8ff', '#d8f4ff')} />
					<rect x={-50} y={760} width={2020} height={500} fill={vert('#4aa06a', '#2f7a50')} />
					<path d="M-50,860 L2000,860 M300,760 L100,1100 M1620,760 L1820,1100" stroke="#fff" strokeWidth={12} />
					<g transform={cam(960, lerp(560, 480, xr), lerp(1.05, 1.3, xr))}>
						<Pal look={{...LEO, hairC: '#3b2a20', top: '#ffffff', shorts: true, pants: '#2f6fe0'}} x={lerp(900, 640, xr)} y={980} s={2.35} f={f} expr="determined" pose={{armL: [-30, -30], armR: [80 + swing * 50, 20 + swing * 20], legL: [-12, 0], legR: [14, 8], lean: swing * 6}} holdR={<g transform="translate(0,8)"><Racket s={0.72} rot={180} /></g>} />
						{Array.from({length: 3}).map((_, i) => {
							const t = ((f + i * 38) % 38) / 38;
							return <circle key={i} cx={i === 0 ? 1200 + t * 900 : -400} cy={420 - Math.sin(t * 3) * 120} r={24} fill={ball('#d8ff5a')} stroke={INK} strokeWidth={5} />;
						})}
					</g>
					<g transform={`translate(1500,560) scale(${xr})`}>
						<rect x={-250} y={-330} width={500} height={660} rx={26} fill="#0e2030" stroke={INK} strokeWidth={10} />
						<g transform="translate(-105,0) rotate(90)">
							<Bone L={360} t={40} c="#a8dcff" />
						</g>
						<g transform="translate(95,0) rotate(90)">
							<Bone L={360} t={lerp(40, 66, ramp(f, B.w('thicker') + 6, 20))} c="#e8f8ff" />
						</g>
						<text x={-105} y={300} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#9fdcff">other arm</text>
						<text x={95} y={300} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={GOLD}>racket arm</text>
					</g>
				</g>
			) : (
				<g>
					<Space f={f} />
					<circle cx={1700} cy={1200} r={620} fill={ball('#3a8ae0')} stroke={INK} strokeWidth={8} />
					<path d="M1290,860 q120,-90 260,-40 q60,70 -60,120 q-120,30 -200,-80Z" fill="#5cc07a" />
					<g transform={`translate(${620 + Math.sin(f / 30) * 40},${610 + Math.cos(f / 24) * 34}) rotate(${Math.sin(f / 40) * 16 - 8})`}>
						<path d="M-60,40 C-200,120 -240,-120 -420,-40" stroke="#fff" strokeWidth={14} fill="none" />
						<rect x={-150} y={-160} width={300} height={320} rx={60} fill={lit('#d5dcec')} stroke={INK} strokeWidth={8} />
						<Pal look={{...MOM, top: '#ffffff', topStyle: 'jacket', pants: '#e8ecf6', shoes: '#c9ccd4'}} x={0} y={330} s={2.1} f={f} expr="smile" pose={{armL: [-60 + Math.sin(f / 20) * 14, -30], armR: [70 + Math.sin(f / 17) * 14, 40], legL: [-16, 20], legR: [24, 30]}} noShadow />
						<circle cy={-264} r={150} fill="#bfe6ff" fillOpacity={0.24} stroke="#ffffff" strokeWidth={14} />
						<path d="M-90,-340 q40,-50 90,-50" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.8} />
					</g>
					<g transform="translate(1400,430)">
						<g transform="rotate(-12)">
							<Bone L={560} t={lerp(96, 48, loss)} />
							{Array.from({length: 14}).map((_, i) => {
								const t = ((f * 0.7 + i * 9) % 60) / 60;
								return <circle key={i} cx={-240 + i * 36 + t * 50} cy={-40 - t * 190} r={12 * (1 - t)} fill="#fff6e2" stroke={INK} strokeWidth={3} opacity={loss > 0.02 ? 1 - t : 0} />;
							})}
						</g>
					</g>
					<Fact f={f} at={B.w('one') - 2} x={1330} y={820} big="-1% / MONTH" sub="bone lost in space" color="#5fd0ff" w={700} />
				</g>
			)}
			<Say f={f} at={B.w('thicker')} out={cut - 5} text="THICKER!" x={620} y={150} size={120} color={GOLD} />
			<Flash f={f} at={cut} len={6} />
			<Grade tint="#8ab8ff" tintA={0.04} vig={0.45} />
		</g>
	);
};
export const Nine4: ShotFC = ({f}) => {
	const B = beats('nine4');
	const rev = B.w('look') - 6;
	const [sx, sy] = quake(f, [rev + 10], 44, 18);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<rect x={-60} y={-60} width={2040} height={1200} fill={vert('#0c1a28', '#050b14')} />
			<rect x={180} y={90} width={1560} height={860} rx={30} fill={vert('#123048', '#0a1c2e')} stroke="#5a7a90" strokeWidth={14} />
			<g filter="url(#bloom)">
				<g transform={`translate(600,520) rotate(84) scale(${pop(f, 6, 12)})`}>
					<Bone L={420} t={42} c="#9fd8f8" />
				</g>
				<g transform={`translate(1230,520) rotate(86) scale(${lerp(2.6, 1, easeOut((f - rev) / 10)) * (f > rev ? 1 : 0)})`}>
					<Bone L={430} t={190} c="#f0fbff" />
				</g>
			</g>
			<Pill f={f} at={10} x={600} y={890} text="normal kid" c="#9fd8f8" size={50} />
			<Pill f={f} at={rev + 14} x={1230} y={890} text="you" c={GOLD} size={64} />
			<Dust f={f} at={rev + 10} x={1230} y={850} s={2} c="#5a7a90" />
			<FocusLines f={f} cx={1230} cy={520} inner={420} amount={f > rev + 8 ? 0.35 : 0} color="#bfe6ff" />
			<g opacity={0.12 + 0.06 * Math.sin(f * 1.7)}>
				<rect x={180} y={90 + ((f * 9) % 860)} width={1560} height={50} fill="#9fe0ff" />
			</g>
			<Grade tint="#5fb8ff" tintA={0.06} vig={0.5} />
		</g>
	);
};
export const Nine4b: ShotFC = ({f}) => {
	const B = beats('nine4b');
	const ask = f > B.s(2);
	const thump = B.w('elephant');
	const [sx, sy] = quake(f, [thump], 26);
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(f < B.s(1) ? 760 : ask ? 820 : 1180, 600, 1.45)}>
				<Hospital f={f} />
				<g transform="translate(470,430)">
					<rect x={-150} y={-210} width={300} height={400} rx={14} fill="#dff4ff" stroke={INK} strokeWidth={9} />
					<rect x={-130} y={-190} width={260} height={360} fill="#0e2030" />
					<g transform="translate(0,-10) rotate(86)">
						<Bone L={190} t={84} c="#e8f8ff" />
					</g>
				</g>
				<Pal look={DOC} x={760} y={960} s={1.75} f={f} pose={f < B.s(1) ? {...P_POINT, armR: [10, 6], armL: [-100, -30]} : ask ? {...P_EXPLAIN, armR: [60, 70], lean: 6} : P_FACEPALM} expr={ask ? 'nervous' : 'shock'} talk={ask ? Math.abs(Math.sin(f / 3)) * 0.6 : 0} turn={f < B.s(1) ? -0.6 : 0.6} lookX={f < B.s(1) ? -1 : 1} />
				<g transform="translate(1230,960)">
					<rect x={-150} y={-120} width={300} height={34} rx={12} fill={lit('#5fc0b4')} stroke={INK} strokeWidth={6} transform={`rotate(${3})`} />
					<path d="M-110,-90 L-130,0 M110,-84 L140,0" stroke={INK} strokeWidth={20} strokeLinecap="round" />
				</g>
				<You age={9} x={1230} y={950} s={1.75} f={f} pose={{...P_SIT, legL: [80 + Math.sin(f / 6) * 6, 80], legR: [90 - Math.sin(f / 6) * 6, 90]}} expr={ask ? 'smile' : 'neutral'} lookX={-1} turn={-0.3} noShadow />
			</g>
			{f > thump - 2 ? (
				<g transform={`translate(1440,250) scale(${pop(f, thump - 2, 12)})`}>
					<circle cx={-140} cy={210} r={20} fill="#fffdf8" stroke={INK} strokeWidth={6} />
					<circle cx={-90} cy={170} r={32} fill="#fffdf8" stroke={INK} strokeWidth={6} />
					<ellipse rx={290} ry={170} fill="#fffdf8" stroke={INK} strokeWidth={8} />
					{/* elephant */}
					<g transform={`translate(20,20) scale(1.05) rotate(${Math.sin(f / 8) * 3})`}>
						{[-80, -30, 30, 76].map((x) => <rect key={x} x={x - 19} y={20} width={38} height={76} rx={10} fill={lit('#8a94a8')} stroke={INK} strokeWidth={6} />)}
						<ellipse cx={0} cy={-6} rx={122} ry={76} fill={ball('#a0aabd')} stroke={INK} strokeWidth={7} />
						<path d="M-120,-20 q-26,10 -22,40" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
						<path d={`M150,-30 q56,${20} 44,${84 + Math.sin(f / 6) * 8}`} stroke={INK} strokeWidth={42} fill="none" strokeLinecap="round" />
						<path d={`M150,-30 q56,${20} 44,${84 + Math.sin(f / 6) * 8}`} stroke="#a0aabd" strokeWidth={29} fill="none" strokeLinecap="round" />
						<circle cx={120} cy={-50} r={58} fill={ball('#a0aabd')} stroke={INK} strokeWidth={7} />
						<ellipse cx={76} cy={-46} rx={38} ry={52} fill={ball('#c0a8b8')} stroke={INK} strokeWidth={7} transform={`rotate(${Math.sin(f / 5) * 8},100,-50)`} />
						<circle cx={142} cy={-60} r={7} fill={INK} />
					</g>
				</g>
			) : null}
			<Grade tint="#a0e0e0" tintA={0.05} vig={0.45} />
		</g>
	);
};
/** World's strongest person vs... the couch. */
export const Nine5: ShotFC = ({f}) => {
	const B = beats('nine5');
	const lift = ramp(f, B.w('lift'), 26);
	const dropAt = B.e(1) + 2;
	const drop = clamp((f - dropAt) / 6);
	const k = lift * (1 - drop);
	const [sx, sy] = quake(f, [dropAt + 5], 50, 18);
	const shakeK = k > 0.6 ? Math.sin(f * 2.4) * 5 : 0;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g>
				<rect x={-100} y={-100} width={2200} height={1300} fill={vert('#2a1a4a', '#0e0820')} />
				{[-1, 0, 1].map((i) => <path key={i} d={`M${960 + i * 500 - 30},-60 L${960 + i * 500 + 30},-60 L${960 + i * 260 + 420},1000 L${960 + i * 260 - 420},1000Z`} fill="#fff6c0" opacity={0.13 + 0.03 * Math.sin(f / 7 + i)} />)}
				{Array.from({length: 26}).map((_, i) => <circle key={i} cx={-20 + i * 80} cy={720 - Math.abs(Math.sin(f / 6 + i)) * 16} r={42} fill={['#3a2a6a', '#4a3a7a', '#32225e'][i % 3]} />)}
				<rect x={-100} y={800} width={2200} height={500} fill={lit('#5a4a8a')} stroke={INK} strokeWidth={8} />
			</g>
			<g transform={cam(960, 560, lerp(1, 1.18, k))}>
				<Pal look={{...COACH, hair: 'short', hairC: '#5a2a18', beard: true, topStyle: 'tee', top: '#e63946', bodyScale: 1.7, headScale: 0.95}} x={960 + shakeK} y={930} s={2.15} f={f} still pose={{armL: [-26, 6], armR: [26, -6], legL: [-20, lerp(20, 0, k)], legR: [20, lerp(-20, 0, k)], bob: lerp(34, 0, k), tilt: shakeK}} expr={drop > 0 ? 'relieved' : k > 0.3 ? 'determined' : 'serious'} />
				<g transform={`translate(${960 + shakeK},${lerp(870, 640, k)}) scale(1.45)`}>
					<Barbell bend={k} />
				</g>
				{k > 0.5 ? [0, 1, 2, 3].map((i) => <Sweat key={i} x={800 + i * 100} y={210 + ((f * 5 + i * 30) % 90)} s={1.3} />) : null}
			</g>
			<Debris f={f} at={dropAt + 5} x={560} y={870} n={12} c="#5a4a8a" />
			<Debris f={f} at={dropAt + 5} x={1360} y={870} n={12} c="#5a4a8a" seed={2} />
			<Dust f={f} at={dropAt + 5} x={960} y={900} s={3.4} n={22} />
			<Say f={f} at={B.w('eleven')} out={B.s(1) - 4} text="ABOUT 1,100 POUNDS" size={120} color={GOLD} />
			<Say f={f} at={B.s(1)} text="FOR 2 SECONDS" size={130} color={RED} stamp />
			<Grade tint="#b08aff" tintA={0.06} vig={0.5} />
		</g>
	);
};
export const Nine5b: ShotFC = ({f}) => {
	const B = beats('nine5b');
	const T = 24;
	const hits = stomps(T, Math.min(f, 58));
	const [sx, sy] = quake(f, hits, 12, 8);
	const grab = f > 58;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(1000, 640, 1.35)}>
				<Living f={f} />
				<g transform="translate(1560,900)">
					<rect x={-150} y={-90} width={300} height={90} rx={8} fill={lit('#a5683a')} stroke={INK} strokeWidth={6} />
					<rect x={-170} y={-330} width={340} height={230} rx={16} fill={lit('#2b2d40')} stroke={INK} strokeWidth={7} />
					<rect x={-150} y={-312} width={300} height={194} rx={8} fill={['#5fd0ff', '#ff9fc0', '#7bffb0'][Math.floor(f / 9) % 3]} />
				</g>
				<rect x={1050} y={880} width={180} height={24} rx={8} fill={lit('#c98d5a')} stroke={INK} strokeWidth={6} />
				<path d="M1070,904 L1070,970 M1210,904 L1210,970" stroke={INK} strokeWidth={14} />
				{!grab ? <g transform="translate(1140,872) rotate(80)"><Remote s={0.9} /></g> : null}
				<You age={9} x={lerp(420, 1000, clamp(f / 58))} y={965} s={1.8} f={f} still={!grab} pose={grab ? {...P_LOOKUP, armR: [150, 20]} : trudgePose(f, T, 1)} expr={grab ? 'content' : 'tired'} holdR={grab ? <g transform="translate(0,14)"><Remote s={0.8} /></g> : undefined} turn={0.4} />
				{hits.slice(-3).map((h) => <Dust key={h} f={f} at={h} x={440 + h * 10} y={970} s={0.8} n={8} />)}
			</g>
			<Pill f={f} at={6} x={1460} y={140} text="1,075 lb per squat" c={GOLD} size={48} />
			<Say f={f} at={B.w('remote')} text="CLICK." size={150} color="#fff" x={560} y={190} />
			<Grade tint="#ffb36b" tintA={0.05} vig={0.45} />
		</g>
	);
};
export const Nine6: ShotFC = ({f}) => {
	const B = beats('nine6');
	const horse = B.s(1) - 4, me = B.s(2) - 3, burg = B.s(3) - 4;
	const n = f < burg ? 0 : Math.min(30, Math.floor((f - burg) / 2.2));
	const words = [B.s(4), B.s(5), B.s(6)];
	const [sx, sy] = quake(f, words, 34, 10);
	const eat = f > words[0] - 4;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<Lab f={f} c={f < burg ? '#6a4a1c' : '#7a3a2c'} />
			{f < burg ? (
				<g>
					<g transform={`translate(${f < me ? lerp(-400, 960, easeOut((f - horse) / 16)) : lerp(960, 520, easeOut((f - me) / 12))},985) scale(1.6)`}>
						<Horse f={f * 2} />
					</g>
					<g transform={`translate(${f < me ? 960 : 520},150) scale(${pop(f, B.w('fifteen'), 10) * 1.2})`}>
						<ScaleRead v={lerp(0, 15000, ramp(f, B.w('fifteen'), 24))} unit="CAL" w={520} c={GOLD} />
					</g>
					{f < horse + 4 ? <You age={9} x={960} y={985} s={2.5} f={f} pose={{armL: [30, 70], armR: [-30, -70], legL: [-4, 0], legR: [4, 0]}} expr="worried" lookY={0.8} /> : null}
					{f > me ? (
						<g>
							<You age={9} x={1420} y={985} s={2.4} f={f} pose={P_SHRUG} expr="grin" lookX={-1} />
							<g transform={`translate(1420,150) scale(${pop(f, me + 6, 10) * 1.2})`}>
								<ScaleRead v={15000} unit="CAL" w={520} c={GOLD} />
							</g>
						</g>
					) : null}
				</g>
			) : (
				<g>
					{Array.from({length: n}).map((_, i) => {
						const col = i % 10;
						const row = Math.floor(i / 10);
						const at = burg + i * 2.2;
						const left = eat && i >= 30 - Math.floor((f - words[0] + 4) / 2.4);
						if (left) return null;
						const y = 940 - row * 116;
						return <g key={i} transform={`translate(${200 + col * 168},${lerp(-200, y, easeIn(clamp((f - at) / 7)))}) rotate(${(rnd(i) - 0.5) * 10})`}><Burger s={1.15} /></g>;
					})}
					{eat ? <You age={9} x={960} y={1330} s={3.6} f={f} expr="grin" talk={0.3 + 0.7 * Math.abs(Math.sin(f / 1.8))} pose={{armL: [-60 + Math.sin(f / 2) * 40, -130], armR: [60 + Math.cos(f / 2) * 40, 130], legL: [0, 0], legR: [0, 0]}} /> : null}
					{eat ? [0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M-8,-6 L10,-4 L4,10Z" fill={i % 2 ? '#e8a04a' : '#7bd36a'} stroke={INK} strokeWidth={3} transform={`translate(${960 + (rnd(f + i) - 0.5) * 500},${520 - rnd(f * 2 + i) * 260}) scale(2) rotate(${rnd(i + f) * 360})`} />) : null}
				</g>
			)}
			<Say f={f} at={burg + 6} out={words[0] - 4} text={`${n} CHEESEBURGERS`} size={130} color={GOLD} />
			<Say f={f} at={words[0]} out={words[1] - 1} text="EVERY." size={190} stamp y={170} />
			<Say f={f} at={words[1]} out={words[2] - 1} text="SINGLE." size={190} stamp y={170} />
			<Say f={f} at={words[2]} text="DAY." size={230} stamp color={RED} y={170} />
			<Flash f={f} at={burg} len={5} />
			<Grade tint={GOLD} tintA={0.05} vig={0.48} />
		</g>
	);
};
export const Nine7: ShotFC = ({f}) => {
	const B = beats('nine7');
	const z = ramp(f, B.w('photo') - 10, 20);
	const no = B.s(1);
	return (
		<g>
			<g transform={cam(lerp(960, 1370, z), lerp(560, 400, z), lerp(1.05, 1.9, z))}>
				<rect x={-1400} y={-900} width={4800} height={1700} fill={vert('#ffb27a', '#e8734a')} />
				{Array.from({length: 20}).map((_, i) => <rect key={i} x={-600 + i * 160} y={-900} width={80} height={1700} fill="#fff" opacity={0.1} />)}
				<rect x={-1400} y={800} width={4800} height={1200} fill={vert('#8a4a3a', '#5a2a24')} />
				<rect x={280} y={110} width={760} height={120} rx={18} fill={lit('#e63946')} stroke={INK} strokeWidth={8} />
				<text x={660} y={194} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={72} fill="#fff6d8">ALL YOU CAN EAT</text>
				{/* empty buffet */}
				<rect x={120} y={700} width={960} height={260} rx={14} fill={lit('#f4e6cc')} stroke={INK} strokeWidth={8} />
				{[220, 420, 620, 820, 980].map((x, i) => (
					<g key={x} transform={`translate(${x},700)`}>
						<ellipse rx={84} ry={20} fill={lit('#c9ccd4')} stroke={INK} strokeWidth={6} />
						<circle cx={10} cy={-4} r={5} fill="#c98d5a" />
						<path d={`M-40,-20 q-10,-30 0,-60 M20,-20 q10,-30 0,-60`} stroke="#fff" strokeWidth={5} fill="none" opacity={i % 2 ? 0 : 0.4} />
					</g>
				))}
				<Pal look={CHEF} x={620} y={860} s={1.5} f={f} pose={P_HANDSHIPS} expr="serious" lookX={1} />
				<rect x={120} y={730} width={960} height={230} rx={10} fill={lit('#e8d4b0')} stroke={INK} strokeWidth={8} />
				{/* the photo */}
				<g transform={`translate(1370,400) rotate(${-3 + Math.sin(f / 14) * 1.2})`}>
					<rect x={-180} y={-230} width={360} height={460} rx={8} fill="#fffdf0" stroke={INK} strokeWidth={8} />
					<rect x={-150} y={-200} width={300} height={290} fill="#9fdcff" stroke={INK} strokeWidth={5} />
					<clipPath id="buffoto"><rect x={-150} y={-200} width={300} height={290} /></clipPath>
					<g clipPath="url(#buffoto)">
						<You age={9} x={0} y={250} s={1.75} f={f} expr="grin" noShadow />
					</g>
					<text y={156} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={50} fill={INK}>WANTED</text>
					<text y={204} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={32} fill="#e63946">do not serve</text>
					<circle cy={-218} r={13} fill="#e63946" stroke={INK} strokeWidth={4} />
					{f > no ? (
						<g transform={`scale(${lerp(2.2, 1, easeOut((f - no) / 6))}) rotate(-14)`}>
							<rect x={-160} y={-74} width={320} height={110} rx={14} fill="none" stroke="#e63946" strokeWidth={14} />
							<text y={12} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={92} fill="#e63946">BANNED</text>
						</g>
					) : null}
				</g>
			</g>
			<Grade tint="#ff9a5a" tintA={0.05} vig={0.48} />
		</g>
	);
};

// ================================================================ AGE ELEVEN: the pool
export const Pool1: ShotFC = ({f}) => <AgeCard f={f} age={11} c="#2f9fe8" dur={beats('pool1').dur} expr="grin" />;

const Swimmer: React.FC<{look: Parameters<typeof Pal>[0]['look']; x: number; y: number; f: number; s?: number; c?: string; expr?: Parameters<typeof Pal>[0]['expr']}> = ({look, x, y, f, s = 1.5, c = '#ff6b9a', expr = 'grin'}) => (
	<g transform={`translate(${x},${y + Math.sin(f / 9 + x) * 8})`}>
		<Pal look={look} headOnly x={0} y={-70} s={s * 0.95} f={f} expr={expr} />
		<ellipse rx={92} ry={30} fill={lit(c)} stroke={INK} strokeWidth={6} />
		<ellipse cy={-5} rx={48} ry={13} fill="#1f8fd8" stroke={INK} strokeWidth={5} />
		<path d="M-80,-8 q14,-14 26,-14 M60,-20 q18,6 20,16" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
	</g>
);
export const Pool2: ShotFC = ({f}) => {
	const B = beats('pool2');
	const hot = ramp(f, B.w('really') - 8, 14);
	return (
		<g>
			<g transform={cam(lerp(960, 1540, hot), lerp(600, 690, hot), lerp(1, 1.85, hot))}>
				<PoolYard f={f} />
				<Swimmer look={KID_A} x={620} y={890} f={f} c="#ffd23f" />
				<Swimmer look={LEO} x={900} y={920} f={f + 20} c="#ff6b9a" expr="laugh" />
				<Swimmer look={KID_B} x={1200} y={880} f={f + 50} c="#7bffb0" />
				<Splash f={f % 70} at={8} x={440} y={880} s={0.5} n={10} />
				<Pal look={MAYA} age={11} x={300} y={800} s={1.5} f={f} pose={{...P_CHEER, armR: [150 + Math.sin(f / 4) * 16, 20]}} expr="grin" />
				<g transform="translate(1790,860)">
					<rect x={-120} y={-230} width={240} height={150} rx={12} fill="#fff" stroke={INK} strokeWidth={7} />
					<text y={-170} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={52} fill="#e63946">NO POOL</text>
					<text y={-112} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill={INK}>(yes, YOU)</text>
					<path d="M0,-80 L0,20" stroke={INK} strokeWidth={16} />
				</g>
				<You age={11} x={1540} y={880} s={1.55} f={f} pose={hot > 0.5 ? {...P_STAND, tilt: 10, armL: [-6, 0], armR: [6, 0], bob: 6} : P_HANDSHIPS} expr={hot > 0.5 ? 'dazed' : 'sad'} lookX={-1} />
				{hot > 0.2 ? [0, 1, 2, 3, 4].map((i) => <Sweat key={i} x={1460 + i * 40} y={600 + ((f * 4 + i * 37) % 190)} s={1.1} />) : null}
			</g>
			{hot > 0 ? <g><Fill c="#ff8a2a" a={0.16 * hot} />{[0, 1, 2].map((i) => <path key={i} d={`M${200 + i * 700},1080 q${40 + Math.sin(f / 6 + i) * 30},-150 0,-300 q-60,-150 0,-300`} stroke="#fff" strokeWidth={22} fill="none" opacity={0.13 * hot} />)}</g> : null}
			<Say f={f} at={B.w('pool')} out={B.s(1) - 4} text="POOL PARTY!" size={140} color="#fff" />
			<Say f={f} at={B.w('hot')} text="SO. HOT." x={480} y={220} size={150} color="#ffb03a" />
			<Grade tint="#fff0a0" tintA={0.05} vig={0.38} />
		</g>
	);
};
export const Pool3: ShotFC = ({f}) => {
	const B = beats('pool3');
	const sink = ramp(f, B.s(2) - 4, 26);
	const land = B.s(2) + 20;
	const [sx, sy] = quake(f, [land], 34);
	const y = lerp(430, 940, easeIn(sink)) + (sink < 0.05 ? Math.sin(f / 3) * 12 : 0);
	const float = f < B.s(1) ? 'FLOAT' : 'SWIM';
	return (
		<g transform={`translate(${sx},${sy})`}>
			<Under f={f} kind="pool" />
			<path d={`M-60,${120} ${Array.from({length: 14}).map((_, i) => `q80,${i % 2 ? -30 : 30} 160,0`).join(' ')} L2100,-100 L-60,-100Z`} fill="#dff6ff" opacity={0.8} />
			{[300, 1650].map((x, i) => (
				<g key={x} transform={`translate(${x},-60)`}>
					<Pal look={i ? KID_B : KID_A} age={11} x={0} y={400} s={1.7} f={f} pose={{armL: [0, 0], armR: [0, 0], legL: [Math.sin(f / 5) * 30, 20], legR: [-Math.sin(f / 5) * 30, 20]}} noShadow />
					<ellipse cy={150} rx={130} ry={40} fill={lit(i ? '#7bffb0' : '#ffd23f')} stroke={INK} strokeWidth={7} />
				</g>
			))}
			<Bubbles f={f} x={960} y={y - 360} n={18} h={500} r={16} w={120} />
			<You age={11} x={960} y={y} s={2.1} f={f} pose={sink > 0.02 ? {...P_ARMSUP, legL: [-10, 0], legR: [10, 0]} : {armL: [-90 + Math.sin(f / 1.6) * 40, -20], armR: [90 - Math.sin(f / 1.6) * 40, 20], legL: [Math.sin(f / 1.5) * 34, 20], legR: [-Math.sin(f / 1.5) * 34, 20]}} expr={f > land + 8 ? 'neutral' : sink > 0.02 ? 'shock' : 'determined'} noShadow={sink < 0.95} sq={f > land ? 0.12 * Math.exp(-(f - land) / 4) : 0} />
			<Cracks x={960} y={950} k={easeOut((f - land) / 6)} s={1.6} c="#1f6fa8" />
			<Dust f={f} at={land} x={960} y={945} s={2} c="#dff6ff" />
			{f < B.s(2) - 4 ? <Say f={f} at={f < B.s(1) ? 2 : B.s(1)} text={`CAN'T ${float}`} y={960} size={120} /> : null}
			<Say f={f} at={B.w('anchor')} text="ANCHOR." x={1480} y={560} size={150} color={GOLD} stamp />
			<Grade tint="#5fd0ff" tintA={0.06} vig={0.42} />
		</g>
	);
};
export const Pool4: ShotFC = ({f}) => {
	const B = beats('pool4');
	const go = B.s(2) - 6;
	const T = 40;
	const sc = Math.max(0, f - go) * 6;
	const up = ramp(f, B.s(1), 30);
	return (
		<g>
			<g transform={cam(960, 600, lerp(1.3, 1.08, ramp(f, go, 40)))}>
				<Under f={f} kind="pool" scroll={sc} />
				{/* everybody else pops back up like corks */}
				{[[380, KID_A], [1560, KID_B]].map(([x, l], i) => {
					const c = Math.sin((f - B.s(1)) / 16 + i * 2);
					return (
						<g key={i} transform={`translate(${(x as number) - sc},0)`}>
							<Pal look={l as typeof KID_A} age={11} x={0} y={lerp(930, 420, up) + c * 60 * up} s={1.6} f={f} flip={i === 1} pose={{armL: [-150, 0], armR: [150, 0], legL: [Math.sin(f / 4) * 26, 10], legR: [-Math.sin(f / 4) * 26, 10]}} expr={up > 0.3 ? 'shock' : 'determined'} noShadow />
							<path d={`M-70,${1000} l0,-60 m-22,24 l22,-28 l22,28 M70,1000 l0,-60 m-22,24 l22,-28 l22,28`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={up * (1 - ramp(f, go, 20))} transform={`translate(0,${-((f * 5) % 300)})`} />
						</g>
					);
				})}
				<You age={11} x={960} y={950} s={2} f={f} still={f > go} pose={f > go ? {...walk(f / T, 0.9), armL: [-20 + Math.sin(f / 8) * 12, -20]} : P_SHRUG} expr={f < B.s(1) ? 'think' : f > go ? 'content' : 'grin'} lookY={f < go ? -0.8 : 0} turn={f > go ? 0.4 : 0} />
				<Bubbles f={f} x={1000} y={560} n={10} h={460} r={12} w={40} seed={3} />
				{f > go ? stomps(T, f, go).slice(-3).map((h) => <Dust key={h} f={f} at={h} x={990 - (f - h) * 6} y={952} s={0.8} n={8} c="#dff6ff" />) : null}
			</g>
			<Say f={f} at={B.s(2)} text="JUST A NICE WALK" y={140} size={120} color="#fff" />
			<Grade tint="#5fd0ff" tintA={0.06} vig={0.42} />
		</g>
	);
};
export const Pool5: ShotFC = ({f}) => {
	const B = beats('pool5');
	const T = 40;
	const its = [B.s(1), B.s(2), B.s(3)];
	const stage = f < its[0] ? 0 : f < its[1] ? 1 : f < its[2] ? 2 : 3;
	return (
		<g>
			<g transform={cam(960, 610, 1.2)}>
				<Under f={f} kind="pool" scroll={f * 5} />
				<You age={11} x={820} y={950} s={2.2} f={f} still pose={{...walk(f / T, 0.7), armR: stage ? [96, 30] : [20, 10]}} expr={stage === 3 ? 'shock' : stage ? 'grin' : 'content'} lookX={stage ? 0.9 : 0} turn={0.4} />
				{stage > 0 ? <g transform="translate(820,452) scale(1.52)"><Goggles s={1.05} /></g> : null}
				<g transform={`translate(1180,560) scale(${pop(f, its[Math.max(0, stage - 1)], 9)}) rotate(${Math.sin(f / 7) * 10})`}>
					{stage === 2 ? <Flipflop s={2.3} /> : null}
					{stage === 3 ? <Teeth s={2.1} open={0.5 + 0.5 * Math.sin(f / 1.8)} /> : null}
				</g>
				{[0, 1, 2].map((i) => (
					<g key={i} transform={`translate(${((i * 700 - f * (4 + i * 2)) % 2400 + 2400) % 2400 - 200},${330 + i * 90 + Math.sin(f / 12 + i) * 24})`}>
						<Fish f={f} s={0.9} flip c={['#ff8a3d', '#ffd23f', '#ff6b9a'][i]} />
					</g>
				))}
				<Bubbles f={f} x={870} y={520} n={9} h={420} r={12} w={40} seed={8} />
			</g>
			<Pill f={f} at={its[0]} out={its[1] - 3} x={1420} y={230} text="goggles!" c="#5fd0ff" size={64} />
			<Pill f={f} at={its[1]} out={its[2] - 3} x={1420} y={230} text="one sandal!" c="#ff9fc0" size={64} />
			<Pill f={f} at={its[2]} x={1420} y={230} text="grandpa?!" c={GOLD} size={72} />
			<Grade tint="#5fd0ff" tintA={0.06} vig={0.42} />
		</g>
	);
};
/** The diving board. Slow, reverent, then the cannonball. */
export const Pool6: ShotFC = ({f}) => {
	const B = beats('pool6');
	const climb = B.w('see');
	const jump = B.e(1) + 16;
	const hit = jump + 30;
	const [sx, sy] = quake(f, [hit], 80, 30);
	const seen = ramp(f, climb - 6, 12);
	const u = clamp((f - jump) / (hit - jump));
	const bend = f < jump ? lerp(0, 120, ramp(f, climb + 6, 20)) + Math.sin(f / 3) * 10 : f < jump + 12 ? -120 * Math.sin((f - jump) / 2) * Math.exp(-(f - jump) / 5) : 0;
	const after = f > hit;
	const px = lerp(1280, 960, u);
	const py = lerp(560 + bend * 0.9, 850, u * u) - Math.sin(u * Math.PI) * 330;
	return (
		<g transform={`translate(${sx},${sy})`}>
			{f < climb - 6 ? (
				<g transform={cam(1000, 640, 1.5)}>
					<PoolYard f={f} />
					<You age={11} headOnly x={960} y={830} s={1.9} f={f} expr="content" />
					<ellipse cx={960} cy={905} rx={210} ry={44} fill="#2f9fe0" />
					<ellipse cx={960} cy={880} rx={250 + (f % 40) * 3} ry={40} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - (f % 40) / 40} />
				</g>
			) : (
				<g transform={cam(lerp(1280, 1000, ramp(f, jump, 20)), lerp(500, 590, ramp(f, jump, 16)), after ? 1 : lerp(1.7, 0.95, ramp(f, jump - 6, 22)))}>
					<PoolYard f={f} level={after ? Math.max(0, 1 - (f - hit) / 12) : 1} crack={after ? 1 : 0} />
					<g>
						<path d="M1760,860 L1760,560 M1860,860 L1860,560" stroke={INK} strokeWidth={30} />
						<path d="M1760,860 L1760,560 M1860,860 L1860,560" stroke="#c9ccd4" strokeWidth={18} />
						<path d={`M1890,556 L1700,556 Q1480,${556} 1240,${556 + bend} L1240,${584 + bend} Q1480,584 1700,584 L1890,584Z`} fill={lit('#ffffff')} stroke={INK} strokeWidth={7} />
					</g>
					{[[520, KID_A], [760, LEO], [1100, KID_B]].map(([x, l], i) => !after ? <Swimmer key={i} look={l as typeof KID_A} x={x as number} y={890} f={f + i * 20} c={['#ffd23f', '#ff6b9a', '#7bffb0'][i]} expr={seen > 0.5 ? 'shock' : 'grin'} /> : (
						<Pal key={i} look={l as typeof KID_A} age={11} x={(x as number) + (i - 1) * (f - hit) * 9} y={860 - (f - hit) * 34 + (f - hit) ** 2 * 0.35} rot={(f - hit) * (9 - i * 9)} s={1.4} f={f} pose={P_ARMSUP} expr="shock" noShadow />
					))}
					<Pal look={MAYA} age={11} x={250} y={790} s={1.45} f={f} pose={seen > 0.5 ? {...P_ARMSUP, armR: [120 + Math.sin(f / 2) * 24, 20]} : P_STAND} expr={seen > 0.5 ? 'shock' : 'smile'} lookX={1} />
					{!after ? <You age={11} x={f < jump ? 1280 : px} y={f < jump ? 562 + bend * 0.92 : py} s={1.6} f={f} rot={u * -340} pose={f < jump ? P_HANDSHIPS : {armL: [-20, 130], armR: [20, -130], legL: [100, 125], legR: [80, 125]}} expr={f < jump ? 'grin' : 'laugh'} noShadow /> : null}
					<Splash f={f} at={hit} x={960} y={870} s={3.4} n={60} c="#5fd0ff" />
					<Splash f={f} at={hit + 3} x={600} y={880} s={2} n={24} c="#5fd0ff" />
					<Splash f={f} at={hit + 3} x={1360} y={880} s={2} n={24} c="#5fd0ff" />
				</g>
			)}
			{f > climb - 6 && f < jump ? <FocusLines f={f} amount={0.35} cy={430} /> : null}
			<Say f={f} at={6} out={climb - 8} text="YOU SHOULD STOP." size={110} />
			<Say f={f} at={climb} out={jump - 2} text="THE DIVING BOARD" y={930} size={130} color={GOLD} />
			<Say f={f} at={jump + 4} out={hit - 3} text="CANNONBAAAALL" y={130} size={130} color="#fff" />
			<Bang f={f} at={hit + 2} x={960} y={260} text="KASPLOOSH" size={230} life={46} />
			<Flash f={f} at={hit} len={7} />
			<Flash f={f} at={climb - 6} len={5} />
			<Grade tint="#fff0a0" tintA={0.05} vig={0.4} />
		</g>
	);
};
export const Pool7: ShotFC = ({f}) => {
	const B = beats('pool7');
	return (
		<g>
			<g transform={cam(960, 700, lerp(1.35, 1.1, f / B.dur))}>
				<PoolYard f={f} level={0} crack={1} />
				<Cracks x={960} y={900} k={1} s={2.4} flat={0.24} />
				<You age={11} x={960} y={930} s={1.6} f={f} pose={f > B.s(1) ? P_SHRUG : P_STAND} expr={f > B.s(1) ? 'nervous' : 'smile'} lookX={Math.sin(f / 12)} />
				<g transform="translate(830,935) scale(0.7)"><Teeth open={0.5 + 0.5 * Math.sin(f / 2)} /></g>
				{[[330, 800, MAYA], [560, 780, KID_A], [1370, 780, LEO], [1600, 800, KID_B]].map(([x, y, l], i) => (
					<g key={i}>
						<Pal look={l as typeof MAYA} age={11} x={x as number} y={y as number} s={1.4} f={f} flip={i > 1} pose={{...P_STAND, armL: [-30, -30], armR: [30, 30]}} expr={i === 2 ? 'laugh' : 'shock'} lookX={1} lookY={0.4} />
						{[0, 1, 2].map((j) => <Sweat key={j} x={(x as number) - 40 + j * 40} y={(y as number) - 260 + ((f * 6 + j * 50 + i * 20) % 230)} s={0.8} />)}
					</g>
				))}
				{/* pool rings raining back down */}
				{[0, 1, 2].map((i) => {
					const at = 10 + i * 12;
					const y = lerp(-200, 760 + i * 30, easeIn(clamp((f - at) / 16)));
					return <g key={i} transform={`translate(${460 + i * 480},${y})`}><ellipse rx={86} ry={28} fill={lit(['#ffd23f', '#ff6b9a', '#7bffb0'][i])} stroke={INK} strokeWidth={6} /><ellipse cy={-4} rx={44} ry={12} fill="#c0e8f4" stroke={INK} strokeWidth={5} /></g>;
				})}
			</g>
			<Say f={f} at={4} out={B.s(1) - 4} text="PARTY'S OVER" size={130} />
			<Say f={f} at={B.s(1)} text="POOL'S OVER" size={150} color={GOLD} stamp />
			<Grade tint="#fff0a0" tintA={0.04} vig={0.42} />
		</g>
	);
};
export const _unusedC = [Car, DAD, KID_C, PLAYER, HostYou, Trudge, P_REACH, P_THINK, mixP, SpeedLines];
