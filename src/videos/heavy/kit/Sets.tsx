// Sets for "born wearing a 1,000-pound weight". World space 1920x1080; sets paint wide so cameras can roam.
import React from 'react';
import {clamp, rnd} from '../core';
import {ball, blurId, glow, horiz, light, lit, mix, shade, vert} from '../../lang/kit/paint';
import {Wall, Floor, Window} from '../../lang/kit/Scenes';
import {Motes, Shafts} from '../../lang/kit/Fx';
import {INK} from '../../speed/kit/Hero';
import {Moon, Sun} from '../../speed/kit/Props';
import {Bubbles} from './fx';

const X0 = -1400;
const WW = 4800;
const S = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const Clouds: React.FC<{f: number; c?: string; y?: number; o?: number; sp?: number}> = ({f, c = '#ffffff', y = 150, o = 0.85, sp = 0.5}) => (
	<g filter={blurId(3)} opacity={o}>
		{Array.from({length: 9}).map((_, i) => {
			const x = ((rnd(i) * 3600 + i * 420 + f * sp * (0.6 + rnd(i + 4))) % 4200) - 1100;
			const yy = y + rnd(i + 8) * 230 - 60;
			return (
				<g key={i} fill={c}>
					<ellipse cx={x} cy={yy} rx={150} ry={40} />
					<circle cx={x - 40} cy={yy - 26} r={46} />
					<circle cx={x + 40} cy={yy - 34} r={58} />
				</g>
			);
		})}
	</g>
);
const House: React.FC<{x: number; y: number; c: string; roof: string; s?: number; night?: boolean; hole?: boolean}> = ({x, y, c, roof, s = 1, night, hole}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-210} y={-300} width={420} height={300} fill={lit(c)} {...S} strokeWidth={6} />
		<rect x={90} y={-560} width={60} height={150} fill={lit('#c0665a')} {...S} />
		<path d="M-260,-290 L0,-520 L260,-290Z" fill={lit(roof)} {...S} strokeWidth={6} />
		{hole ? <path d="M-90,-440 L-60,-470 L-30,-450 L10,-500 L40,-460 L74,-436 L40,-400 L52,-372 L4,-386 L-30,-360 L-46,-398 L-84,-404Z" fill="#241a2e" {...S} /> : null}
		{[-140, 80].map((wx) => (
			<g key={wx}>
				<rect x={wx - 40} y={-220} width={96} height={90} rx={6} fill={night ? '#ffe08a' : vert('#d8f0ff', '#8ab8e0')} {...S} />
				<path d={`M${wx + 8},-220 L${wx + 8},-130 M${wx - 40},-176 L${wx + 56},-176`} stroke={INK} strokeWidth={4} />
			</g>
		))}
		<rect x={-44} y={-120} width={76} height={120} rx={6} fill={lit(shade(c, 0.3))} {...S} />
	</g>
);

// ---------------------------------------------------------------- sky + suburb
export const SkyBack: React.FC<{f: number; top?: string; bot?: string; cloud?: string; sun?: [number, number]; sp?: number}> = ({f, top = '#5fb8ff', bot = '#dff4ff', cloud, sun, sp}) => (
	<g>
		<rect x={X0} y={-1400} width={WW} height={3400} fill={vert(top, bot)} />
		{sun ? (
			<g transform={`translate(${sun[0]},${sun[1]})`}>
				<Sun r={80} />
			</g>
		) : null}
		<Clouds f={f} c={cloud} sp={sp} />
	</g>
);
/** Sunny suburb street with houses, lawn and road. gy = lawn line. hole: the middle house has a baby-shaped problem. */
export const Suburb: React.FC<{f: number; scroll?: number; gy?: number; hole?: boolean; rain?: boolean; sky?: boolean; mid?: boolean}> = ({f, scroll = 0, gy = 900, hole, rain, sky = true, mid = true}) => {
	const cols = ['#ffd9a8', '#bfe3ff', '#ffc4d0', '#d8f0c8', '#e4d4ff'];
	const roofs = ['#e76f51', '#5a7ac0', '#b0506a', '#4a9a7a', '#7b5cba'];
	const d = (c: string) => (rain ? mix(c, '#7a889c', 0.42) : c);
	const span = 7 * 620;
	return (
		<g>
			{sky ? <SkyBack f={f} top={rain ? '#5f6f88' : undefined} bot={rain ? '#b4c0cc' : undefined} cloud={rain ? '#8a97a8' : '#ffffff'} sun={rain ? undefined : [1560, 170]} /> : null}
			<g filter={blurId(5)}>
				{Array.from({length: 14}).map((_, i) => (
					<ellipse key={i} cx={(((i * 380 - scroll * 0.25) % 5320) + 5320) % 5320 - 1500} cy={gy - 40} rx={260} ry={190 + rnd(i) * 80} fill={d(i % 2 ? '#8fce9a' : '#7ac08a')} />
				))}
			</g>
			{Array.from({length: 7}).map((_, i) => {
				const x = (((i * 620 - scroll * 0.7) % span) + span) % span - 900;
				if (!mid && i === 3) return null;
				return <House key={i} x={x} y={gy - 60} c={d(cols[i % 5])} roof={d(roofs[i % 5])} hole={hole && i === 3} night={rain} />;
			})}
			<rect x={X0} y={gy - 66} width={WW} height={1000} fill={vert(d('#8fd07a'), d('#5aa04a'))} />
			<rect x={X0} y={gy + 40} width={WW} height={70} fill={vert(d('#dcd6c8'), d('#c2baa8'))} />
			{Array.from({length: 40}).map((_, i) => {
				const x = (((i * 140 - scroll) % 5600) + 5600) % 5600 - 1400;
				return <path key={i} d={`M${x},${gy + 40} L${x - 26},${gy + 110}`} stroke={d('#a8a090')} strokeWidth={3} />;
			})}
			<rect x={X0} y={gy + 110} width={WW} height={16} fill={d('#8a8478')} />
			<rect x={X0} y={gy + 126} width={WW} height={700} fill={vert(d('#56566a'), d('#34343f'))} />
			{Array.from({length: 26}).map((_, i) => {
				const x = (((i * 240 - scroll * 1.15) % 6240) + 6240) % 6240 - 1500;
				return <rect key={i} x={x} y={gy + 210} width={130} height={14} rx={4} fill="#f4f1ea" opacity={0.75} />;
			})}
		</g>
	);
};

// ---------------------------------------------------------------- interiors
export const Hospital: React.FC<{f: number; red?: number}> = ({f, red = 0}) => (
	<g>
		<Wall y={780} c="#cfeeea" lightX={960} />
		<rect x={X0} y={560} width={WW} height={30} fill="#5fc0b4" opacity={0.7} />
		<Window x={120} y={170} w={380} h={300} f={f} />
		<g transform="translate(960,0)">
			<path d="M0,-200 L0,70" stroke={INK} strokeWidth={8} />
			<path d="M-150,130 L150,130 L90,66 L-90,66Z" fill={lit('#e8ecf6')} {...S} />
			<path d="M-150,130 L-420,980 L420,980 L150,130Z" fill="#fffbe0" opacity={0.28} />
		</g>
		<g transform="translate(1640,300)">
			<rect x={-150} y={-110} width={300} height={210} rx={16} fill={lit('#2b2d40')} {...S} strokeWidth={6} />
			<rect x={-130} y={-90} width={260} height={140} rx={8} fill="#0e2a2a" />
			<path d={`M-130,-10 ${Array.from({length: 27}).map((_, i) => `L${-130 + i * 10},${-10 - (((i * 10 + f * 5) % 130) < 30 ? Math.sin((((i * 10 + f * 5) % 130) / 30) * Math.PI * 2) * 46 : 0)}`).join(' ')}`} stroke="#5dffb0" strokeWidth={5} fill="none" />
		</g>
		<Floor y={780} c="#a8c8d0" vy={-300} planks={false} />
		{red > 0 ? <rect x={X0} y={-800} width={WW} height={2700} fill="#ff2a3a" opacity={red * 0.25} /> : null}
	</g>
);
/** Family living room. holeK opens a jagged hole in the floor at holeX. */
export const Living: React.FC<{f: number; night?: boolean; holeX?: number; holeK?: number; tilt?: number}> = ({f, night, holeX = 960, holeK = 0, tilt = 0}) => (
	<g>
		<Wall y={760} c={night ? '#4a4f86' : '#ffdfc0'} lightX={1200} />
		<Window x={1340} y={180} w={400} h={330} night={night} f={f} />
		{!night ? <Shafts f={f} x={1350} y={200} w={380} len={900} angle={-20} a={0.22} /> : null}
		{[[260, 300, '#bfe3ff'], [470, 250, '#ffd0dc'], [640, 330, '#d8f0c8']].map(([x, y, c], i) => (
			<g key={i} transform={`translate(${x},${y}) rotate(${tilt * (i % 2 ? 16 : -12) + 1})`}>
				<rect x={-70} y={-60} width={140} height={120} rx={6} fill={lit('#c98d5a')} {...S} />
				<rect x={-54} y={-44} width={108} height={88} fill={c as string} />
				<circle r={20} cy={-4} fill={ball('#f6dcc6')} />
				<path d="M-32,44 Q0,6 32,44Z" fill="#7b5cff" />
			</g>
		))}
		{/* sofa */}
		<g transform="translate(330,880)">
			<rect x={-300} y={-250} width={600} height={190} rx={50} fill={lit('#5fa8a0')} {...S} strokeWidth={6} />
			<rect x={-330} y={-170} width={90} height={170} rx={34} fill={lit('#4f988f')} {...S} strokeWidth={6} />
			<rect x={240} y={-170} width={90} height={170} rx={34} fill={lit('#4f988f')} {...S} strokeWidth={6} />
			<rect x={-250} y={-120} width={500} height={100} rx={26} fill={lit('#74bcb4')} {...S} strokeWidth={6} />
		</g>
		<Floor y={760} c="#d0945c" vy={-300} />
		<ellipse cx={1060} cy={930} rx={620} ry={96} fill={vert('#ff9a8a', '#e0685a')} {...S} strokeWidth={4} />
		<ellipse cx={1060} cy={930} rx={520} ry={76} fill="none" stroke="#ffd9c0" strokeWidth={8} opacity={0.8} />
		{holeK > 0.01 ? (
			<g transform={`translate(${holeX},940) scale(${holeK})`}>
				<path d="M-200,-10 L-150,-44 L-90,-34 L-30,-60 L40,-40 L110,-52 L180,-20 L206,10 L150,30 L100,54 L30,40 L-40,60 L-110,36 L-170,34Z" fill="#1c1424" {...S} strokeWidth={8} />
			</g>
		) : null}
		<Motes f={f} n={14} x0={700} x1={1800} y0={250} y1={850} />
	</g>
);
export const Basement: React.FC<{f: number; beam?: number}> = ({f, beam = 1}) => (
	<g>
		<rect x={X0} y={-900} width={WW} height={2900} fill={vert('#3a3550', '#221c34')} />
		{Array.from({length: 9}).map((_, r) =>
			Array.from({length: 16}).map((_, c) => (
				<rect key={`${r}${c}`} x={-300 + c * 170 + (r % 2) * 85} y={60 + r * 84} width={162} height={76} rx={5} fill={rnd(r * 17 + c) > 0.5 ? '#464060' : '#3f3958'} />
			)),
		)}
		<rect x={X0} y={-900} width={WW} height={950} fill="#16101f" />
		<rect x={X0} y={30} width={WW} height={34} fill={lit('#6a4a3a')} {...S} />
		<path d="M780,64 L830,30 L880,64 L940,24 L1000,60 L1060,26 L1140,64 L1100,20 L820,18Z" fill="#fff3c0" />
		<path d="M820,50 L1100,50 L1360,980 L560,980Z" fill="#fff3c0" opacity={0.3 * beam} />
		{/* shelves, washer, boxes */}
		<g transform="translate(300,900)">
			<rect x={-130} y={-270} width={260} height={270} rx={20} fill={lit('#e8eef4')} {...S} strokeWidth={6} />
			<circle cy={-120} r={82} fill={ball('#9fb4c8')} {...S} strokeWidth={6} />
			<circle cy={-120} r={58} fill={vert('#cfeaff', '#5a8ab8')} {...S} />
			<circle cx={70} cy={-234} r={14} fill="#ff6b6b" {...S} strokeWidth={3} />
		</g>
		<g transform="translate(1620,900)">
			{[[0, 0, 220, 160], [-60, -160, 180, 130], [70, -160, 130, 110]].map(([x, y, w, h], i) => (
				<g key={i} transform={`translate(${x},${y})`}>
					<rect x={-w / 2} y={-h} width={w} height={h} fill={lit('#c9965a')} {...S} strokeWidth={6} />
					<path d={`M0,${-h} L0,0`} stroke="#f0d8a8" strokeWidth={20} />
				</g>
			))}
		</g>
		<rect x={X0} y={895} width={WW} height={1000} fill={vert('#5a5470', '#2f2944')} />
		<rect x={X0} y={890} width={WW} height={8} fill={INK} />
		<Motes f={f} n={40} x0={700} x1={1250} y0={60} y1={900} color="#fff3c0" />
	</g>
);

// ---------------------------------------------------------------- playground
export const Playground: React.FC<{f: number; children?: React.ReactNode; swing?: boolean}> = ({f, children, swing = true}) => (
	<g>
		<SkyBack f={f} sun={[300, 170]} />
		<g filter={blurId(5)}>
			{Array.from({length: 13}).map((_, i) => (
				<ellipse key={i} cx={-900 + i * 330} cy={690} rx={230} ry={170 + rnd(i) * 70} fill={i % 2 ? '#8fce9a' : '#74bd86'} />
			))}
		</g>
		{/* school building */}
		<g transform="translate(1500,720)">
			<rect x={-420} y={-330} width={840} height={330} fill={lit('#ff9f80')} {...S} strokeWidth={6} />
			<rect x={-440} y={-360} width={880} height={40} rx={6} fill={lit('#c0564a')} {...S} strokeWidth={6} />
			{[-330, -190, 190, 330].map((x) => (
				<rect key={x} x={x - 46} y={-260} width={92} height={110} rx={8} fill={vert('#d8f0ff', '#8ab8e0')} {...S} />
			))}
			<rect x={-60} y={-190} width={120} height={190} rx={8} fill={lit('#8a4038')} {...S} />
			<rect x={-110} y={-300} width={220} height={60} rx={8} fill="#fff6d8" {...S} />
			<text y={-256} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={42} fill={INK}>
				SCHOOL
			</text>
		</g>
		<rect x={X0} y={712} width={WW} height={1000} fill={vert('#93d67e', '#5aa84c')} />
		<path d={`M${X0},812 Q960,770 3400,812 L3400,1700 L${X0},1700Z`} fill={vert('#f0dca8', '#d8bc80')} opacity={0.95} />
		{swing ? (
			<g transform="translate(200,800)">
				<path d="M-190,0 L-120,-330 L120,-330 L190,0 M-120,-330 L-60,0 M120,-330 L60,0" stroke={INK} strokeWidth={24} fill="none" strokeLinejoin="round" />
				<path d="M-190,0 L-120,-330 L120,-330 L190,0 M-120,-330 L-60,0 M120,-330 L60,0" stroke="#5f8cff" strokeWidth={13} fill="none" strokeLinejoin="round" />
				<g transform={`translate(0,-330) rotate(${Math.sin(f / 16) * 16})`}>
					<path d="M-30,0 L-30,220 M30,0 L30,220" stroke={INK} strokeWidth={4} />
					<rect x={-44} y={218} width={88} height={16} rx={6} fill="#ff6b6b" {...S} strokeWidth={4} />
				</g>
			</g>
		) : null}
		{children}
	</g>
);

// ---------------------------------------------------------------- pool
/** Back yard with a pool in the floor (y 800..960). level 1 = full, 0 = empty. */
export const PoolYard: React.FC<{f: number; level?: number; crack?: number}> = ({f, level = 1, crack = 0}) => (
	<g>
		<SkyBack f={f} top="#3fb0ff" bot="#e4f8ff" sun={[330, 170]} />
		<g filter={blurId(3)}>
			{Array.from({length: 14}).map((_, i) => (
				<ellipse key={i} cx={-1000 + i * 300} cy={620} rx={200} ry={150 + rnd(i) * 80} fill={i % 2 ? '#7ccf92' : '#66ba80'} />
			))}
		</g>
		{Array.from({length: 40}).map((_, i) => (
			<path key={i} d={`M${-1300 + i * 110},700 L${-1300 + i * 110},530 L${-1255 + i * 110},500 L${-1210 + i * 110},530 L${-1210 + i * 110},700Z`} fill={lit('#fff6e8')} {...S} strokeWidth={4} />
		))}
		<rect x={X0} y={690} width={WW} height={1200} fill={vert('#8fdc7a', '#6cbc5a')} />
		<path d="M220,770 L1700,770 L1960,1000 L-40,1000Z" fill={lit('#f4e6cc')} {...S} strokeWidth={6} />
		<clipPath id="poolclip">
			<path d="M330,800 L1590,800 L1780,960 L140,960Z" />
		</clipPath>
		<path d="M330,800 L1590,800 L1780,960 L140,960Z" fill={vert('#9fdcf0', '#d0f2fa')} />
		<g clipPath="url(#poolclip)">
			{Array.from({length: 16}).map((_, i) => (
				<path key={i} d={`M${330 + i * 84},800 L${140 + i * 110},960`} stroke="#7cc4dc" strokeWidth={4} />
			))}
			<rect x={0} y={800 + (1 - level) * 170} width={1920} height={300} fill={vert('#3fc0f0', '#1f8fd8')} opacity={0.9} />
			{level > 0.05
				? Array.from({length: 12}).map((_, i) => (
						<path key={i} d={`M${100 + ((i * 190 + f * 1.4) % 1800)},${818 + (1 - level) * 170 + (i % 5) * 28} q30,-12 60,0 q30,12 60,0`} stroke="#d8f8ff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} />
					))
				: null}
			{crack > 0 ? <path d="M960,800 L930,840 L1000,880 L940,920 L980,960 M930,840 L760,870 M1000,880 L1240,900 M940,920 L700,950" stroke={INK} strokeWidth={9} fill="none" opacity={crack} /> : null}
		</g>
		<path d="M330,800 L1590,800 L1780,960 L140,960Z" fill="none" {...S} strokeWidth={7} />
	</g>
);
/** Under water. kind 'pool' = tiles, 'river' = mud and weeds. depth floor at y=930. */
export const Under: React.FC<{f: number; kind: 'pool' | 'river'; scroll?: number; dark?: number}> = ({f, kind, scroll = 0, dark = 0}) => {
	const top = kind === 'pool' ? '#7fe4ff' : mix('#5fae9a', '#1a3040', dark);
	const bot = kind === 'pool' ? '#1f86d0' : mix('#14404a', '#06141c', dark);
	const m = (v: number, n: number) => ((v % n) + n) % n;
	return (
		<g>
			<rect x={X0} y={-900} width={WW} height={2900} fill={vert(top, bot)} />
			<g opacity={(kind === 'pool' ? 0.4 : 0.26) * (1 - dark * 0.6)} style={{mixBlendMode: 'screen'}}>
				{Array.from({length: 9}).map((_, i) => {
					const x = -200 + i * 270 + Math.sin(f / 40 + i) * 50 - m(scroll * 0.2, 270);
					return <path key={i} d={`M${x},-200 L${x + 90},-200 L${x - 160},1000 L${x - 380},1000Z`} fill={vert('#ffffff', '#3aa0c0')} opacity={0.4 + 0.3 * Math.sin(f / 26 + i * 2)} />;
				})}
			</g>
			{kind === 'pool' ? (
				<g>
					<g opacity={0.35} stroke="#dff8ff" strokeWidth={4}>
						{Array.from({length: 40}).map((_, i) => (
							<path key={i} d={`M${-600 + i * 110 - m(scroll, 110)},100 L${-600 + i * 110 - m(scroll, 110)},930`} />
						))}
						{Array.from({length: 9}).map((_, i) => (
							<path key={`h${i}`} d={`M${X0},${110 + i * 100} L3400,${110 + i * 100}`} />
						))}
					</g>
					<rect x={X0} y={930} width={WW} height={900} fill={vert('#bfeef8', '#4fb0dc')} />
					{Array.from({length: 40}).map((_, i) => (
						<path key={i} d={`M${-1400 + i * 130 - m(scroll, 130)},930 L${-1400 + (i - 20) * 60 + i * 130 - m(scroll, 130)},1500`} stroke="#8fd4ea" strokeWidth={4} />
					))}
					{Array.from({length: 16}).map((_, i) => (
						<path key={`c${i}`} d={`M${m(i * 220 - scroll + Math.sin(f / 20 + i) * 20, 3400) - 700},${960 + (i % 3) * 40} q40,-16 80,0 q40,16 80,0`} stroke="#ffffff" strokeWidth={7} fill="none" opacity={0.5} strokeLinecap="round" />
					))}
				</g>
			) : (
				<g>
					<g filter={blurId(5)} opacity={0.6}>
						{Array.from({length: 10}).map((_, i) => (
							<ellipse key={i} cx={m(i * 480 - scroll * 0.5, 4800) - 1300} cy={960} rx={260} ry={150 + rnd(i) * 120} fill={mix('#1f5258', '#0a1c24', dark)} />
						))}
					</g>
					{Array.from({length: 16}).map((_, i) => {
						const x = m(i * 290 - scroll, 4640) - 1300;
						const h = 160 + rnd(i) * 220;
						const w = Math.sin(f / 18 + i) * 40;
						return <path key={i} d={`M${x},950 C${x + w},${950 - h * 0.4} ${x - w},${950 - h * 0.7} ${x + w * 1.4},${950 - h}`} stroke={mix(i % 2 ? '#3f8a5a' : '#2f7050', '#0a2018', dark * 0.7)} strokeWidth={20} fill="none" strokeLinecap="round" />;
					})}
					<path d={`M${X0},930 Q-800,900 -200,935 T960,930 T2100,925 T3400,930 L3400,1900 L${X0},1900Z`} fill={vert(mix('#7a6248', '#1c1a20', dark), mix('#3f3028', '#0a090c', dark))} {...S} strokeWidth={6} />
				</g>
			)}
			<Bubbles f={f} x={300} y={900} n={8} w={500} h={900} r={8} seed={5} />
			<Bubbles f={f} x={1500} y={900} n={8} w={600} h={900} r={8} seed={9} />
		</g>
	);
};

// ---------------------------------------------------------------- yard at night (tree lives here)
export const Yard: React.FC<{f: number; night?: boolean; moon?: [number, number, number]; dawn?: boolean; children?: React.ReactNode}> = ({f, night, moon, dawn, children}) => (
	<g>
		<rect x={X0} y={-1600} width={WW} height={3600} fill={night ? vert('#0e1440', '#3f4690') : dawn ? vert('#ff9a7a', '#ffe4b0') : vert('#5fb8ff', '#dff4ff')} />
		{night
			? Array.from({length: 110}).map((_, i) => (
					<circle key={i} cx={rnd(i) * 3400 - 700} cy={rnd(i + 200) * 1900 - 1200} r={1.6 + rnd(i + 9) * 2.6} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 30 + i))} />
				))
			: <Clouds f={f} c={dawn ? '#ffe8d8' : '#ffffff'} />}
		{moon ? (
			<g transform={`translate(${moon[0]},${moon[1]})`}>
				<circle r={moon[2] * 4} fill={glow('#dfe8ff', 0.35)} />
				<Moon r={moon[2]} />
			</g>
		) : null}
		<g filter={blurId(5)}>
			{Array.from({length: 13}).map((_, i) => (
				<ellipse key={i} cx={-1000 + i * 340} cy={760} rx={240} ry={170 + rnd(i) * 70} fill={night ? (i % 2 ? '#26406a' : '#203660') : dawn ? '#c9a884' : i % 2 ? '#8fce9a' : '#74bd86'} />
			))}
		</g>
		<rect x={X0} y={790} width={WW} height={1200} fill={night ? vert('#35608a', '#1c3560') : dawn ? vert('#c4cf80', '#7a9a50') : vert('#93d67e', '#5aa84c')} />
		{Array.from({length: 60}).map((_, i) => (
			<path key={i} d={`M${-1300 + i * 78},${830 + rnd(i) * 220} q4,-22 ${8 + Math.sin(f / 20 + i) * 4},-32`} stroke={night ? '#4a7aa8' : '#4a9a3c'} strokeWidth={5} fill="none" strokeLinecap="round" />
		))}
		{children}
	</g>
);

// ---------------------------------------------------------------- the bridge
/** The bridge: deck top at y=620, broken edge at x=EDGE. `gone` drops the last slab. river far below. */
export const EDGE = 1060;
export const DECK = 620;
export const Bridge: React.FC<{f: number; broken?: boolean; crack?: number; gone?: number; sun?: number; whole?: boolean; children?: React.ReactNode; skid?: number}> = ({f, broken = true, crack = 0, gone = 0, sun = 0, children, skid = 0}) => {
	const sky = (a: string, b: string) => mix(a, b, sun);
	const e = broken ? EDGE : 3600;
	const slab = broken && gone > 0;
	const e0 = slab ? EDGE - 520 : e;
	return (
		<g>
			<rect x={X0} y={-1200} width={WW} height={3200} fill={vert(sky('#4a5670', '#5fb8ff'), sky('#a8b4c4', '#e4f6ff'))} />
			<Clouds f={f} c={sky('#7c8799', '#ffffff')} y={60} sp={2.4} o={0.9} />
			{/* far hills + town */}
			<g filter={blurId(5)}>
				{Array.from({length: 12}).map((_, i) => (
					<path key={i} d={`M${-1300 + i * 400},840 L${-1040 + i * 400},${520 - rnd(i) * 140} L${-760 + i * 400},840Z`} fill={sky(i % 2 ? '#6a7a8c' : '#5c6c80', i % 2 ? '#8fce9a' : '#74bd86')} />
				))}
			</g>
			{/* river */}
			<rect x={X0} y={830} width={WW} height={1400} fill={vert(sky('#5a7488', '#5fc4e8'), sky('#2a4258', '#2a7ab8'))} />
			{Array.from({length: 46}).map((_, i) => {
				const y = 850 + ((i * 37) % 700);
				const sp = 1 + (y - 850) / 260;
				const x = ((rnd(i) * 4200 + f * 3.2 * sp) % 4200) - 1200;
				return <path key={i} d={`M${x},${y} q${34 * sp},-14 ${68 * sp},0 q${34 * sp},14 ${68 * sp},0`} stroke={sky('#a8c0d0', '#e8fbff')} strokeWidth={5 * sp} fill="none" strokeLinecap="round" opacity={0.5} />;
			})}
			{/* pillars */}
			{[-900, -100, 640].map((x) => (
				<g key={x}>
					<path d={`M${x - 60},${DECK + 60} L${x + 60},${DECK + 60} L${x + 84},1500 L${x - 84},1500Z`} fill={horiz(sky('#8a94a4', '#d0d4dc'), sky('#5c6676', '#9aa2b0'))} {...S} strokeWidth={7} />
					<ellipse cx={x} cy={1240} rx={140} ry={24} fill="#fff" opacity={0.45} />
				</g>
			))}
			{/* truss behind */}
			<g opacity={0.95}>
				{Array.from({length: 22}).map((_, i) => {
					const x = -1400 + i * 230;
					if (x + 230 > e0 - 30) return null;
					return (
						<g key={i} fill="none" stroke={INK} strokeWidth={26} strokeLinejoin="round">
							<path d={`M${x},${DECK} L${x + 115},${DECK - 330} L${x + 230},${DECK}`} />
							<path d={`M${x},${DECK} L${x + 115},${DECK - 330} L${x + 230},${DECK}`} stroke={sky('#a8504a', '#e8604a')} strokeWidth={15} />
						</g>
					);
				})}
				{(() => {
					const n = Math.floor((e0 - 30 + 1400) / 230);
					const xe = -1400 + n * 230 - 115;
					return (
						<g fill="none" strokeLinecap="round">
							<path d={`M${X0},${DECK - 330} L${xe},${DECK - 330}`} stroke={INK} strokeWidth={34} />
							<path d={`M${X0},${DECK - 330} L${xe},${DECK - 330}`} stroke={sky('#a8504a', '#e8604a')} strokeWidth={22} />
						</g>
					);
				})()}
			</g>
			{/* deck */}
			{(() => {
				const col = lit(sky('#6c7484', '#9aa0ae'));
				const jag = (x: number) => `L${x},${DECK} L${x - 26},${DECK + 18} L${x + 8},${DECK + 34} L${x - 34},${DECK + 52} L${x - 6},${DECK + 70} L${x - 40},${DECK + 84}`;
				return (
					<g>
						<path d={`M${X0},${DECK} ${broken ? jag(e0) : `L3400,${DECK} L3400,${DECK + 84}`} L${X0},${DECK + 84}Z`} fill={col} {...S} strokeWidth={8} />
						{slab ? (
							<g transform={`translate(0,${gone * gone * 900}) rotate(${gone * 34},${EDGE - 200},${DECK})`}>
								<path d={`M${e0},${DECK} ${jag(EDGE)} L${e0 - 40},${DECK + 84} L${e0 - 6},${DECK + 70} L${e0 - 34},${DECK + 52} L${e0 + 8},${DECK + 34} L${e0 - 26},${DECK + 18}Z`} fill={col} {...S} strokeWidth={8} />
							</g>
						) : null}
						<path d={`M${X0},${DECK + 10} L${(slab ? e0 : e) - 30},${DECK + 10}`} stroke={sky('#8c95a6', '#c4cad6')} strokeWidth={9} />
						{broken && !slab ? (
							<g stroke={INK} strokeWidth={9} strokeLinecap="round">
								<path d={`M${EDGE - 18},${DECK + 34} l70,14 M${EDGE - 20},${DECK + 56} l54,30 M${EDGE - 30},${DECK + 74} l60,46`} />
							</g>
						) : null}
					</g>
				);
			})()}
			{skid > 0 ? <path d={`M${EDGE - 1000},${DECK + 6} L${EDGE - 1000 + 960 * skid},${DECK + 6}`} stroke="#1c1a26" strokeWidth={14} opacity={0.7} /> : null}
			{children}
			{crack > 0.01 ? (
				<g stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp(crack * 3)}>
					<path pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} d={`M${EDGE - 500},${DECK} l30,24 l-40,18 l44,20 l-20,24`} />
					<path pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} d={`M${EDGE - 470},${DECK + 24} l90,10 l60,-14 l80,26`} strokeWidth={7} />
					<path pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} d={`M${EDGE - 510},${DECK + 42} l-80,16 l-60,-10`} strokeWidth={7} />
				</g>
			) : null}
		</g>
	);
};
/** Curved front guard rail to overlay in front of actors on the bridge. */
export const Rail: React.FC<{to?: number; sun?: number}> = ({to = EDGE - 60, sun = 0}) => (
	<g opacity={0.98}>
		<path d={`M${X0},${DECK + 30} L${to},${DECK + 30}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />
		<path d={`M${X0},${DECK + 30} L${to},${DECK + 30}`} stroke={mix('#a8b0be', '#dfe4ee', sun)} strokeWidth={8} strokeLinecap="round" />
	</g>
);

// ---------------------------------------------------------------- river bank (rope pull). Water on the left, slope on the right.
export const Bank: React.FC<{f: number; sun?: number; children?: React.ReactNode}> = ({f, sun = 0, children}) => {
	const c = (a: string, b: string) => mix(a, b, sun);
	return (
		<g>
			<rect x={X0} y={-1200} width={WW} height={3200} fill={vert(c('#4a5670', '#5fb8ff'), c('#b4bfcc', '#e8f8ff'))} />
			{sun > 0.2 ? (
				<g transform="translate(420,200)" opacity={sun}>
					<Sun r={90} />
				</g>
			) : null}
			<Clouds f={f} c={c('#7c8799', '#ffffff')} y={90} sp={1.6} />
			<g filter={blurId(5)}>
				{Array.from({length: 12}).map((_, i) => (
					<ellipse key={i} cx={-1000 + i * 360} cy={720} rx={260} ry={150 + rnd(i) * 110} fill={c(i % 2 ? '#5f7a72' : '#54706a', i % 2 ? '#8fce9a' : '#74bd86')} />
				))}
			</g>
			{/* broken bridge far away */}
			<g transform="translate(-60,560) scale(0.42)" opacity={0.9}>
				<rect x={-1400} y={0} width={1900} height={70} fill={c('#7a8496', '#b4bccb')} {...S} strokeWidth={9} />
				{Array.from({length: 8}).map((_, i) => (
					<path key={i} d={`M${-1360 + i * 230},0 l115,-300 l115,300`} fill="none" stroke={c('#a8504a', '#e8604a')} strokeWidth={22} />
				))}
				{[-800, 100].map((x) => (
					<rect key={x} x={x} y={70} width={110} height={500} fill={c('#6c7688', '#a0a8b8')} {...S} strokeWidth={9} />
				))}
			</g>
			<rect x={X0} y={790} width={WW} height={1200} fill={vert(c('#5a7488', '#5fc4e8'), c('#2a4258', '#2a7ab8'))} />
			{Array.from({length: 26}).map((_, i) => {
				const y = 806 + ((i * 41) % 300);
				const x = ((rnd(i) * 3000 + f * 3) % 3000) - 1200;
				return <path key={i} d={`M${x},${y} q40,-14 80,0 q40,14 80,0`} stroke={c('#a8c0d0', '#ffffff')} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5} />;
			})}
			<path d={`M560,1300 C600,1010 640,900 760,880 C1000,850 1500,860 3400,850 L3400,2000 L560,2000Z`} fill={vert(c('#6a8a5a', '#93d67e'), c('#3f5a3c', '#5aa84c'))} {...S} strokeWidth={7} />
			<path d="M566,1290 C604,1010 650,905 764,884" stroke={c('#7a6248', '#c9a070')} strokeWidth={34} fill="none" strokeLinecap="round" opacity={0.9} />
			{Array.from({length: 34}).map((_, i) => (
				<path key={i} d={`M${800 + i * 74},${900 + rnd(i) * 150} q4,-22 ${8 + Math.sin(f / 14 + i) * 7},-32`} stroke={c('#4a6a44', '#4a9a3c')} strokeWidth={6} fill="none" strokeLinecap="round" />
			))}
			{children}
		</g>
	);
};

// ---------------------------------------------------------------- football field, gym dance, town square
export const Stadium: React.FC<{f: number; scroll?: number}> = ({f, scroll = 0}) => (
	<g>
		<SkyBack f={f} top="#2f5fc0" bot="#bfe3ff" />
		<rect x={X0} y={330} width={WW} height={350} fill={vert('#4a5590', '#38417a')} />
		{Array.from({length: 5}).map((_, r) =>
			Array.from({length: 44}).map((_, i) => {
				const j = Math.max(0, Math.sin(f / 4 + i * 0.6 + r)) * 10;
				return <circle key={`${r}${i}`} cx={-500 + i * 70 + (r % 2) * 35 - (scroll * 0.2) % 70} cy={380 + r * 60 - j} r={20} fill={['#ff8a6b', '#ffd23f', '#5fd0ff', '#ffffff', '#ff6b9a', '#8fe0b0'][(i * 7 + r * 3) % 6]} />;
			}),
		)}
		{[300, 1620].map((x) => (
			<g key={x} transform={`translate(${x},330)`}>
				<path d="M0,0 L0,-260" stroke={INK} strokeWidth={22} />
				<rect x={-110} y={-350} width={220} height={100} rx={12} fill={lit('#e8ecf6')} {...S} strokeWidth={6} />
				{[-66, -22, 22, 66].map((q) => (
					<circle key={q} cx={q} cy={-300} r={17} fill="#fffbe0" />
				))}
				<circle cy={-300} r={210} fill={glow('#fffbe0', 0.5)} />
			</g>
		))}
		<rect x={X0} y={672} width={WW} height={1300} fill={vert('#62c06a', '#3a8a48')} />
		{Array.from({length: 24}).map((_, i) => {
			const x = ((((i * 260 - scroll) % 6240) + 6240) % 6240) - 1700;
			return <path key={i} d={`M${960 + (x - 960) * 0.6},680 L${x},1300`} stroke="#fff" strokeWidth={i % 2 ? 6 : 12} opacity={0.75} />;
		})}
	</g>
);
export const DanceHall: React.FC<{f: number; beat?: number}> = ({f}) => (
	<g>
		<rect x={X0} y={-900} width={WW} height={2900} fill={vert('#2a1c5a', '#4a2a80')} />
		{Array.from({length: 7}).map((_, i) => {
			const a = Math.sin(f / 18 + i * 1.7) * 26;
			const c = ['#ff5fa8', '#5fd0ff', '#ffd23f', '#7bffb0', '#b06bff', '#ff8a3d', '#5f8cff'][i];
			return (
				<g key={i} transform={`translate(${i * 320},-40) rotate(${a})`}>
					<path d="M-14,0 L14,0 L170,1200 L-170,1200Z" fill={c} opacity={0.2} />
					<circle r={26} fill={c} {...S} />
				</g>
			);
		})}
		<g transform="translate(960,170)">
			<path d="M0,-400 L0,-80" stroke={INK} strokeWidth={6} />
			<circle r={200} fill={glow('#ffffff', 0.35)} />
			<circle r={82} fill={ball('#c9d4f0')} {...S} />
			{Array.from({length: 5}).map((_, r) =>
				Array.from({length: 7}).map((_, i) => (
					<rect key={`${r}${i}`} x={-66 + i * 20 + (r % 2) * 6} y={-58 + r * 24} width={15} height={17} rx={3} fill={['#ffffff', '#ffb0d8', '#a0e0ff', '#fff0a0'][Math.floor(i + r + f / 6) % 4]} opacity={Math.hypot(-58 + i * 20, -50 + r * 24) < 70 ? 0.9 : 0} />
				)),
			)}
		</g>
		{Array.from({length: 26}).map((_, i) => {
			const a = i * 0.9 + f / 50;
			return <circle key={i} cx={960 + Math.cos(a) * (300 + rnd(i) * 900)} cy={420 + Math.sin(a * 1.3) * 360} r={12} fill="#fff" opacity={0.2 + 0.2 * Math.sin(f / 6 + i)} />;
		})}
		<g transform="translate(0,0)">
			<path d="M-300,90 Q960,260 2220,90" stroke={INK} strokeWidth={4} fill="none" />
			{Array.from({length: 24}).map((_, i) => {
				const t = i / 23;
				return <circle key={i} cx={-300 + t * 2520} cy={90 + Math.sin(t * Math.PI) * 84} r={13} fill={['#ffd23f', '#ff6b9a', '#5fd0ff'][(i + Math.floor(f / 8)) % 3]} {...S} strokeWidth={3} />;
			})}
		</g>
		<rect x={X0} y={800} width={WW} height={1200} fill={vert('#5a3a8a', '#2a1a50')} />
		{Array.from({length: 3}).map((_, r) =>
			Array.from({length: 14}).map((_, i) => (
				<path key={`${r}${i}`} d={`M${-500 + i * 220 + r * -40},${800 + r * 90} l220,0 l${-46},90 l-220,0Z`} fill={['#ff5fa8', '#5fd0ff', '#ffd23f', '#b06bff'][(i + r + Math.floor(f / 14)) % 4]} opacity={0.35} />
			)),
		)}
	</g>
);
/** Rooftops of the town, camera high. Roof you land on is flat at y=820. */
export const Rooftops: React.FC<{f: number}> = ({f}) => (
	<g>
		<SkyBack f={f} top="#4fb4ff" bot="#fff0d0" sun={[1500, 230]} />
		<g filter={blurId(3)}>
			{Array.from({length: 16}).map((_, i) => (
				<rect key={i} x={-900 + i * 260} y={560 - rnd(i) * 240} width={200} height={900} fill={mix('#9db8d6', '#ffe0c0', 0.3 + rnd(i + 2) * 0.3)} />
			))}
		</g>
		{[-500, 60, 1760, 2300].map((x, i) => (
			<House key={x} x={x} y={1200} c={['#ffd9a8', '#bfe3ff', '#ffc4d0', '#d8f0c8'][i]} roof={['#e76f51', '#5a7ac0', '#b0506a', '#4a9a7a'][i]} s={1.25} />
		))}
		<rect x={420} y={820} width={1080} height={900} fill={lit('#e8c49a')} {...S} strokeWidth={7} />
		<rect x={390} y={800} width={1140} height={44} rx={8} fill={lit('#b8705a')} {...S} strokeWidth={7} />
		<rect x={1240} y={640} width={110} height={164} fill={lit('#c0665a')} {...S} strokeWidth={6} />
		<rect x={1226} y={624} width={138} height={30} rx={5} fill={lit('#a8504a')} {...S} strokeWidth={6} />
	</g>
);
