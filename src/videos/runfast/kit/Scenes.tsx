// Backgrounds. Everything is 1920x1080 and takes a horizontal `scroll` in px (world units).
import React from 'react';
import {INK, OL, rnd} from '../core';
import {LampPost, Tree, TrafficLight} from './Props';

const mod = (a: number, n: number) => ((a % n) + n) % n;

export const Sky: React.FC<{mode?: 'day' | 'dusk' | 'night' | 'morning'; id?: string}> = ({mode = 'day', id = 'sky'}) => {
	const c = {
		day: ['#3aa6ff', '#bfe8ff'],
		morning: ['#6cc3ff', '#ffe7c2'],
		dusk: ['#5b4bc4', '#ffb27a'],
		night: ['#0f1240', '#33307a'],
	}[mode];
	return (
		<>
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={c[0]} />
					<stop offset="1" stopColor={c[1]} />
				</linearGradient>
			</defs>
			<rect x={-1400} y={-800} width={4800} height={2800} fill={`url(#${id})`} />
		</>
	);
};

export const Sun: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 80}) => (
	<g>
		<circle cx={x} cy={y} r={r * 1.9} fill="#fff6c8" opacity={0.35} />
		<circle cx={x} cy={y} r={r} fill="#fff1a1" stroke="#ffd23f" strokeWidth={8} />
	</g>
);

export const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M-120,30 Q-150,30 -146,0 Q-140,-30 -100,-26 Q-90,-70 -40,-66 Q-10,-100 40,-76 Q90,-90 100,-40 Q150,-40 146,0 Q142,30 110,30 Z" fill="#fff" stroke="#9cc9ef" strokeWidth={5} />
	</g>
);

export const Clouds: React.FC<{scroll: number; y?: number}> = ({scroll, y = 140}) => {
	const tile = 900;
	const off = mod(-scroll * 0.05, tile);
	return (
		<g>
			{[-1, 0, 1, 2, 3].map((i) => {
				const k = Math.floor((scroll * 0.05) / tile) + i;
				return <Cloud key={i} x={i * tile + off - 200 + rnd(k) * 300} y={y + rnd(k + 9) * 120} s={0.8 + rnd(k + 3) * 0.6} />;
			})}
		</g>
	);
};

const BCOL = ['#ff8fa3', '#ffd166', '#7bdff2', '#b8f2a0', '#c3a6ff', '#ffb38a', '#8fb8ff', '#f7aef8'];

/** Far city silhouettes */
export const Skyline: React.FC<{scroll: number; base: number; color?: string; factor?: number}> = ({scroll, base, color = '#9cc4ee', factor = 0.15}) => {
	const w = 140;
	const s = scroll * factor;
	const first = Math.floor(s / w) - 1;
	return (
		<g>
			{Array.from({length: 17}).map((_, i) => {
				const k = first + i;
				const h = 120 + rnd(k * 3.1) * 220;
				const x = k * w - s;
				return <rect key={k} x={x} y={base - h} width={w - 6} height={h + 10} fill={color} />;
			})}
		</g>
	);
};

/** Row of colourful buildings (mid layer). base = sidewalk top. */
export const Buildings: React.FC<{scroll: number; base: number; factor?: number; night?: boolean}> = ({scroll, base, factor = 0.5, night}) => {
	const w = 300;
	const s = scroll * factor;
	const first = Math.floor(s / w) - 1;
	return (
		<g>
			{Array.from({length: 9}).map((_, i) => {
				const k = first + i;
				const h = 260 + rnd(k * 1.7) * 260;
				const x = k * w - s;
				const col = BCOL[Math.floor(rnd(k * 5.3) * BCOL.length)];
				const rows = Math.floor((h - 90) / 80);
				return (
					<g key={k}>
						<rect x={x} y={base - h} width={w - 12} height={h} fill={col} stroke={INK} strokeWidth={OL - 1} />
						<rect x={x - 8} y={base - h - 16} width={w + 4} height={22} rx={6} fill={night ? '#3c3a6a' : '#fff'} stroke={INK} strokeWidth={5} />
						{Array.from({length: rows}).map((__, r) =>
							[0, 1, 2].map((c) => (
								<rect key={`${r}-${c}`} x={x + 28 + c * 84} y={base - h + 34 + r * 80} width={56} height={50} rx={6}
									fill={night ? (rnd(k + r * 7 + c) > 0.5 ? '#ffe28a' : '#2b2a55') : '#d8f3ff'} stroke={INK} strokeWidth={4} />
							)),
						)}
						<rect x={x + w / 2 - 40} y={base - 90} width={70} height={90} rx={6} fill="#8a5a3b" stroke={INK} strokeWidth={5} />
					</g>
				);
			})}
		</g>
	);
};

/** Side-view street: sky, skyline, buildings, sidewalk with posts/trees, road. ground = road line where people run. */
export const Street: React.FC<{scroll: number; mode?: 'day' | 'dusk' | 'morning'; posts?: boolean; light?: 'red' | 'yellow' | 'green'}> = ({scroll, mode = 'day', posts = true, light}) => {
	const walk = 600;
	const roadTop = 700;
	const postW = 520;
	const pOff = Math.floor(scroll / postW) - 1;
	const dash = 260;
	return (
		<g>
			<Sky mode={mode} id={`sky-${mode}`} />
			{mode !== 'dusk' ? <Sun x={1560 - scroll * 0.01} y={170} /> : <Sun x={1500} y={520} r={110} />}
			<Clouds scroll={scroll} />
			<Skyline scroll={scroll} base={walk} color={mode === 'dusk' ? '#a07ad8' : '#a8d2f5'} />
			<Buildings scroll={scroll} base={walk} />
			<rect x={-1400} y={walk} width={4800} height={roadTop - walk} fill="#d9d4cc" stroke={INK} strokeWidth={OL - 1} />
			{Array.from({length: 22}).map((_, i) => {
				const x = i * 120 - (mod(scroll, 120)) - 200;
				return <path key={i} d={`M${x},${walk} L${x - 30},${roadTop}`} stroke="#b8b2a8" strokeWidth={4} />;
			})}
			{posts
				? Array.from({length: 6}).map((_, i) => {
						const k = pOff + i;
						const x = k * postW - scroll;
						return k % 3 === 0 ? <Tree key={k} x={x} y={walk + 30} s={1.1} /> : k % 3 === 1 ? <LampPost key={k} x={x} y={walk + 34} s={0.95} /> : null;
					})
				: null}
			{light ? <TrafficLight x={1500 - scroll} y={walk + 40} on={light} /> : null}
			<rect x={-1400} y={roadTop} width={4800} height={500} fill="#5d5f73" />
			<rect x={-1400} y={roadTop} width={4800} height={18} fill="#c9c3b8" stroke={INK} strokeWidth={5} />
			{Array.from({length: 12}).map((_, i) => {
				const x = i * dash - mod(scroll, dash) - dash;
				return <rect key={i} x={x} y={880} width={150} height={16} rx={6} fill="#fff6c8" />;
			})}
			<rect x={-1400} y={1040} width={4800} height={60} fill="#c9c3b8" stroke={INK} strokeWidth={5} />
		</g>
	);
};

export const Bedroom: React.FC<{night?: boolean; windowSky?: React.ReactNode}> = ({night, windowSky}) => (
	<g>
		<rect x={-1400} y={-800} width={4800} height={2800} fill={night ? '#3b3a78' : '#ffe3b3'} />
		{/* wallpaper stripes */}
		{Array.from({length: 26}).map((_, i) => (
			<rect key={i} x={-400 + i * 110} y={-400} width={40} height={1240} fill={night ? '#35336c' : '#ffd79c'} />
		))}
		<rect x={-1400} y={840} width={4800} height={700} fill={night ? '#4a3a5e' : '#c98a5a'} stroke={INK} strokeWidth={OL} />
		{Array.from({length: 14}).map((_, i) => (
			<path key={i} d={`M${-400 + i * 220},840 L${-400 + i * 220 - 80},1480`} stroke={night ? '#3c2e4c' : '#b0744a'} strokeWidth={5} />
		))}
		{/* window */}
		<g transform="translate(330,170)">
			<rect x={-10} y={-10} width={520} height={420} rx={14} fill="#fff" stroke={INK} strokeWidth={OL} />
			<clipPath id="bedwin">
				<rect x={14} y={14} width={472} height={372} />
			</clipPath>
			<g clipPath="url(#bedwin)">
				<rect x={0} y={0} width={500} height={400} fill={night ? '#121650' : '#8fd3ff'} />
				{night ? (
					<>
						{Array.from({length: 18}).map((_, i) => (
							<circle key={i} cx={rnd(i) * 480 + 10} cy={rnd(i + 40) * 300 + 10} r={2 + rnd(i + 8) * 3} fill="#fff" />
						))}
						<circle cx={380} cy={90} r={46} fill="#fff6c8" />
						<circle cx={360} cy={80} r={46} fill="#121650" />
					</>
				) : (
					<>
						<Sun x={380} y={110} r={50} />
						<Cloud x={150} y={110} s={0.7} />
					</>
				)}
				<g transform="translate(0,0)">{windowSky}</g>
				<rect x={0} y={300} width={500} height={100} fill={night ? '#26244f' : '#7ecb72'} />
			</g>
			<rect x={244} y={14} width={12} height={372} fill="#fff" stroke={INK} strokeWidth={4} />
			<rect x={14} y={194} width={472} height={12} fill="#fff" stroke={INK} strokeWidth={4} />
			<path d="M-30,-20 Q60,200 20,420 L-40,420 Z" fill={night ? '#5b3fa8' : '#ff7b6b'} stroke={INK} strokeWidth={6} />
			<path d="M530,-20 Q440,200 480,420 L540,420 Z" fill={night ? '#5b3fa8' : '#ff7b6b'} stroke={INK} strokeWidth={6} />
		</g>
		{/* poster */}
		<g transform="translate(1000,160) rotate(-3)">
			<rect width={200} height={270} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
			<path d="M30,220 L100,60 L170,220 Z" fill="#ff4d3a" stroke={INK} strokeWidth={5} />
			<text x={100} y={255} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={30} fill={INK}>GO!</text>
		</g>
		{/* bed */}
		<g transform="translate(1180,840)">
			<rect x={0} y={-330} width={40} height={340} rx={10} fill="#8a5a3b" stroke={INK} strokeWidth={OL} />
			<rect x={30} y={-160} width={700} height={130} rx={20} fill="#fff" stroke={INK} strokeWidth={OL} />
			<rect x={20} y={-40} width={720} height={40} rx={10} fill="#8a5a3b" stroke={INK} strokeWidth={OL} />
			<rect x={50} y={-230} width={170} height={90} rx={36} fill="#f4f1ea" stroke={INK} strokeWidth={OL} />
		</g>
		{/* nightstand */}
		<g transform="translate(980,840)">
			<rect x={-110} y={-200} width={220} height={200} rx={12} fill="#a46a43" stroke={INK} strokeWidth={OL} />
			<rect x={-90} y={-160} width={180} height={60} rx={8} fill="#8a5a3b" stroke={INK} strokeWidth={5} />
			<circle cx={0} cy={-130} r={7} fill={INK} />
		</g>
	</g>
);

/** The blanket that covers a lying person: draw after the person. */
export const Blanket: React.FC<{night?: boolean; lift?: number}> = ({night, lift = 0}) => (
	<g transform={`translate(1180,840)`}>
		<path d={`M230,${-190 - lift} Q480,${-230 - lift} 740,-180 L740,-40 L210,-40 Z`} fill={night ? '#6a5acd' : '#4cc9f0'} stroke={INK} strokeWidth={OL} strokeLinejoin="round" />
		<path d={`M300,${-150 - lift * 0.6} L700,-150 M300,-100 L700,-100`} stroke="rgba(255,255,255,0.5)" strokeWidth={10} strokeDasharray="30 30" />
	</g>
);

export const HouseFront: React.FC<{door?: number; scroll?: number; mode?: 'day' | 'dusk' | 'morning'; windowFace?: React.ReactNode}> = ({door = 0, scroll = 0, mode = 'morning', windowFace}) => (
	<g>
		<Sky mode={mode} id={`skyh-${mode}`} />
		<Sun x={1650} y={170} />
		<Clouds scroll={scroll + 400} />
		<Skyline scroll={scroll} base={640} />
		<g transform={`translate(${-scroll},0)`}>
			<path d="M260,300 L700,90 L1140,300 Z" fill="#e85d4a" stroke={INK} strokeWidth={OL} strokeLinejoin="round" />
			<rect x={300} y={300} width={800} height={400} fill="#ffe8a8" stroke={INK} strokeWidth={OL} />
			<rect x={360} y={360} width={200} height={150} rx={10} fill="#a9e7ff" stroke={INK} strokeWidth={6} />
			<g transform="translate(460,510)">
				<clipPath id="hwin">
					<rect x={-100} y={-150} width={200} height={150} />
				</clipPath>
				<g clipPath="url(#hwin)">{windowFace}</g>
			</g>
			<rect x={360} y={360} width={200} height={150} rx={10} fill="none" stroke={INK} strokeWidth={6} />
			<rect x={840} y={360} width={200} height={150} rx={10} fill="#a9e7ff" stroke={INK} strokeWidth={6} />
			<rect x={640} y={480} width={130} height={220} fill="#5a3420" stroke={INK} strokeWidth={6} />
			<rect x={640} y={480} width={130 * (1 - door)} height={220} fill="#2f8f6b" stroke={INK} strokeWidth={6} />
			<circle cx={640 + 110 * (1 - door)} cy={600} r={7} fill="#ffd23f" stroke={INK} strokeWidth={3} />
			<Tree x={160} y={700} s={1.2} />
			<Tree x={1250} y={700} s={1.1} c="#58c26a" />
		</g>
		<rect x={-1400} y={640} width={4800} height={60} fill="#7ecb72" stroke={INK} strokeWidth={5} />
		<rect x={-1400} y={700} width={4800} height={60} fill="#d9d4cc" stroke={INK} strokeWidth={5} />
		<rect x={-1400} y={760} width={4800} height={400} fill="#5d5f73" />
		<rect x={-1400} y={760} width={4800} height={16} fill="#c9c3b8" stroke={INK} strokeWidth={4} />
		{Array.from({length: 10}).map((_, i) => (
			<rect key={i} x={i * 260 - mod(scroll, 260) - 260} y={930} width={150} height={16} rx={6} fill="#fff6c8" />
		))}
	</g>
);

export const SchoolFront: React.FC<{scroll: number; hedgeHole?: number; flowers?: number}> = ({scroll, hedgeHole = 0, flowers = 0}) => (
	<g>
		<Sky mode="day" id="skys" />
		<Sun x={1700} y={150} />
		<Clouds scroll={scroll} />
		<Skyline scroll={scroll} base={560} />
		<g transform={`translate(${-scroll * 0.6},0)`}>
			<rect x={500} y={180} width={1300} height={420} fill="#ffb38a" stroke={INK} strokeWidth={OL} />
			<rect x={980} y={100} width={340} height={110} rx={10} fill="#ff8f6b" stroke={INK} strokeWidth={OL} />
			<text x={1150} y={180} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={70} fill="#fff" stroke={INK} strokeWidth={3}>SCHOOL</text>
			{Array.from({length: 3}).map((_, r) =>
				Array.from({length: 8}).map((__, c) => (c === 4 && r === 2 ? null : <rect key={`${r}${c}`} x={560 + c * 150} y={240 + r * 115} width={90} height={80} rx={8} fill="#d8f3ff" stroke={INK} strokeWidth={5} />)),
			)}
			<rect x={1110} y={460} width={120} height={140} fill="#5a3420" stroke={INK} strokeWidth={6} />
			<rect x={1140} y={60} width={8} height={50} fill={INK} />
			<path d="M1148,60 L1210,72 L1148,86 Z" fill="#ff4d3a" stroke={INK} strokeWidth={4} />
		</g>
		<rect x={-1400} y={600} width={4800} height={500} fill="#7ecb72" stroke={INK} strokeWidth={5} />
		<g transform={`translate(${-scroll},0)`}>
			{/* fence + gate */}
			{Array.from({length: 26}).map((_, i) => (i >= 9 && i <= 11 ? null : <rect key={i} x={-200 + i * 70} y={560} width={14} height={160} fill="#3a3f58" stroke={INK} strokeWidth={3} />))}
			<rect x={-200} y={580} width={600} height={12} fill="#3a3f58" />
			<rect x={600} y={580} width={1600} height={12} fill="#3a3f58" />
			<rect x={420} y={520} width={26} height={220} fill="#2b2d3a" stroke={INK} strokeWidth={5} />
			<rect x={560} y={520} width={26} height={220} fill="#2b2d3a" stroke={INK} strokeWidth={5} />
			<text x={503} y={510} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill={INK}>GATE</text>
			{/* hedge */}
			<g>
				<path d="M900,780 Q890,640 960,640 Q1000,600 1060,630 Q1120,600 1170,640 Q1240,620 1250,700 L1250,780 Z" fill="#3fa34d" stroke={INK} strokeWidth={OL} />
				{hedgeHole > 0 ? <ellipse cx={1075} cy={720} rx={90 * hedgeHole} ry={60 * hedgeHole} fill="#2a6e33" stroke={INK} strokeWidth={5} /> : null}
			</g>
			{/* flower bed */}
			<g transform="translate(1600,800)">
				<ellipse rx={260} ry={60} fill="#8a5a3b" stroke={INK} strokeWidth={OL} />
				{Array.from({length: 12}).map((_, i) => {
					const fx = -220 + i * 40;
					const knocked = flowers > 0 && Math.abs(fx) < 140 * flowers;
					return (
						<g key={i} transform={`translate(${fx},-20) rotate(${knocked ? (fx < 0 ? -70 : 70) : 0})`}>
							<path d="M0,0 L0,-50" stroke="#2f8f3e" strokeWidth={6} />
							<circle cx={0} cy={-56} r={14} fill={['#ff4f9a', '#ffd23f', '#c77dff'][i % 3]} stroke={INK} strokeWidth={4} />
							<circle cx={0} cy={-56} r={5} fill="#fff6a8" />
						</g>
					);
				})}
			</g>
		</g>
	</g>
);

export const Cafeteria: React.FC = () => (
	<g>
		<rect x={-1400} y={-800} width={4800} height={2800} fill="#bfe6d6" />
		{Array.from({length: 30}).map((_, r) =>
			r < 12 ? <path key={r} d={`M-400,${-400 + r * 80} L2320,${-400 + r * 80}`} stroke="#a7d6c3" strokeWidth={4} /> : null,
		)}
		<rect x={-1400} y={560} width={4800} height={40} fill="#7fbfa9" stroke={INK} strokeWidth={5} />
		<g>
			<rect x={260} y={140} width={420} height={140} rx={16} fill="#fff" stroke={INK} strokeWidth={OL} />
			<text x={470} y={235} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill="#ff4d3a">LUNCH</text>
		</g>
		<rect x={-1400} y={880} width={4800} height={700} fill="#e9d6b0" stroke={INK} strokeWidth={OL} />
		{/* counter */}
		<rect x={-100} y={620} width={2100} height={300} rx={16} fill="#c9ced8" stroke={INK} strokeWidth={OL} />
		<rect x={-100} y={600} width={2100} height={40} rx={10} fill="#e9ecf2" stroke={INK} strokeWidth={OL} />
	</g>
);

export const Track: React.FC<{scroll: number; finishX?: number; tape?: number}> = ({scroll, finishX, tape = 0}) => {
	const lane = (i: number) => 700 + i * 110;
	return (
		<g>
			<Sky mode="day" id="skyt" />
			<Sun x={1600} y={140} />
			<Clouds scroll={scroll} />
			{/* bleachers */}
			<g transform={`translate(${-(scroll * 0.4) % 160},0)`}>
				<rect x={-400} y={330} width={2900} height={300} fill="#5b6bd8" stroke={INK} strokeWidth={OL} />
				{Array.from({length: 5}).map((_, r) => (
					<path key={r} d={`M-400,${370 + r * 56} L2500,${370 + r * 56}`} stroke="#3e4cb0" strokeWidth={8} />
				))}
				{Array.from({length: 90}).map((_, i) => {
					const r = i % 4;
					const x = -360 + Math.floor(i / 4) * 130 + (r % 2) * 60;
					return <circle key={i} cx={x} cy={352 + r * 56} r={20} fill={BCOL[i % BCOL.length]} stroke={INK} strokeWidth={4} />;
				})}
			</g>
			<rect x={-1400} y={630} width={4800} height={60} fill="#7ecb72" stroke={INK} strokeWidth={5} />
			<rect x={-1400} y={690} width={4800} height={500} fill="#e2574c" stroke={INK} strokeWidth={5} />
			{[0, 1, 2, 3].map((i) => (
				<rect key={i} x={-1400} y={lane(i) - 6} width={4800} height={8} fill="#fff" opacity={0.9} />
			))}
			{finishX !== undefined ? (
				<g transform={`translate(${finishX - scroll},0)`}>
					{Array.from({length: 24}).map((_, i) => (
						<rect key={i} x={(i % 2) * 22} y={690 + Math.floor(i / 2) * 32} width={22} height={32} fill={(i + Math.floor(i / 2)) % 2 ? '#fff' : INK} />
					))}
					<rect x={-30} y={460} width={14} height={500} fill="#ddd" stroke={INK} strokeWidth={4} />
					{tape < 1 ? (
						<path d={`M-16,780 L${60 + tape * 0},780`} stroke="#ff2d3d" strokeWidth={8} />
					) : null}
				</g>
			) : null}
		</g>
	);
};
