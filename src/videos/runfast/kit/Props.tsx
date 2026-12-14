// Vehicles, animals and props. All drawn facing +x, standing on y = 0 unless noted.
import React from 'react';
import {INK, OL} from '../core';

const sw = OL;

export const Wheel: React.FC<{x: number; r: number; rot: number}> = ({x, r, rot}) => (
	<g transform={`translate(${x},${-r}) rotate(${rot})`}>
		<circle r={r} fill="#22202c" stroke={INK} strokeWidth={sw} />
		<circle r={r * 0.55} fill="#c9ced8" stroke={INK} strokeWidth={4} />
		{[0, 72, 144, 216, 288].map((a) => (
			<path key={a} d={`M0,0 L${Math.cos((a * Math.PI) / 180) * r * 0.5},${Math.sin((a * Math.PI) / 180) * r * 0.5}`} stroke={INK} strokeWidth={4} />
		))}
		<circle r={r * 0.14} fill={INK} />
	</g>
);

/** Low red sports car, ~520 long. `driver` is drawn in the window, local origin at the seat. */
export const SportsCar: React.FC<{x: number; y: number; s?: number; color?: string; rot: number; driver?: React.ReactNode; bounce?: number}> = ({x, y, s = 1, color = '#ff2d3d', rot, driver, bounce = 0}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<ellipse cx={0} cy={4} rx={270} ry={16} fill="rgba(20,10,40,0.25)" />
		<g transform={`translate(0,${bounce})`}>
			<path d="M-250,-40 Q-262,-92 -200,-100 L-110,-108 Q-60,-170 30,-168 Q110,-166 150,-116 L230,-104 Q272,-96 268,-52 L262,-36 Q258,-26 240,-26 L-236,-26 Q-252,-26 -250,-40 Z" fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
			{/* window */}
			<path d="M-88,-110 Q-46,-158 26,-156 Q90,-154 126,-114 Z" fill="#9fe3ff" stroke={INK} strokeWidth={5} />
			<g transform="translate(10,-100)">
				<g clipPath="url(#carwin)">{driver}</g>
			</g>
			<defs>
				<clipPath id="carwin">
					<path d="M-98,-10 Q-56,-58 16,-56 Q80,-54 116,-14 L116,40 L-98,40 Z" />
				</clipPath>
			</defs>
			<path d="M-88,-110 Q-46,-158 26,-156 Q90,-154 126,-114 Z" fill="none" stroke={INK} strokeWidth={5} />
			<path d="M-70,-140 Q-30,-152 0,-150" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
			<path d="M-200,-70 L210,-74" stroke="rgba(255,255,255,0.55)" strokeWidth={8} strokeLinecap="round" />
			<rect x={236} y={-80} width={26} height={14} rx={6} fill="#fff6a8" stroke={INK} strokeWidth={4} />
			<rect x={-256} y={-82} width={18} height={14} rx={5} fill="#ff8a8a" stroke={INK} strokeWidth={4} />
			<path d="M-240,-104 L-200,-104 L-196,-120 L-252,-120 Z" fill="#222" stroke={INK} strokeWidth={4} />
		</g>
		<Wheel x={-150} r={42} rot={rot} />
		<Wheel x={160} r={42} rot={rot} />
	</g>
);

/** Plain family car, ~440 long */
export const Car: React.FC<{x: number; y: number; s?: number; color?: string; rot: number}> = ({x, y, s = 1, color = '#4cc9f0', rot}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<ellipse cx={0} cy={4} rx={230} ry={14} fill="rgba(20,10,40,0.22)" />
		<path d="M-215,-34 L-215,-96 Q-210,-110 -190,-112 L-130,-116 L-90,-176 Q-80,-186 -60,-186 L80,-186 Q100,-186 112,-172 L150,-118 L200,-110 Q222,-104 222,-80 L222,-34 Q222,-24 210,-24 L-205,-24 Q-215,-24 -215,-34 Z" fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
		<path d="M-118,-120 L-84,-170 L-10,-170 L-10,-120 Z M6,-120 L6,-170 L80,-170 Q92,-170 100,-160 L130,-120 Z" fill="#a9e7ff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<rect x={206} y={-96} width={16} height={18} rx={4} fill="#fff6a8" stroke={INK} strokeWidth={4} />
		<Wheel x={-130} r={38} rot={rot} />
		<Wheel x={135} r={38} rot={rot} />
	</g>
);

/** Yellow city bus, ~900 long. `faces` render in windows (origin = window bottom centre). */
export const Bus: React.FC<{x: number; y: number; s?: number; rot: number; driver?: React.ReactNode; passengers?: React.ReactNode[]}> = ({x, y, s = 1, rot, driver, passengers = []}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<ellipse cx={0} cy={4} rx={460} ry={18} fill="rgba(20,10,40,0.25)" />
		<rect x={-450} y={-330} width={900} height={300} rx={34} fill="#ffc83d" stroke={INK} strokeWidth={sw} />
		<rect x={-450} y={-140} width={900} height={30} fill="#ff8f1f" stroke={INK} strokeWidth={5} />
		{[-400, -270, -140, -10, 120].map((wx, i) => (
			<g key={wx}>
				<rect x={wx} y={-300} width={110} height={120} rx={14} fill="#a9e7ff" stroke={INK} strokeWidth={5} />
				<g transform={`translate(${wx + 55},-180)`}>
					<clipPath id={`bw${i}`}>
						<rect x={-55} y={-120} width={110} height={120} rx={14} />
					</clipPath>
					<g clipPath={`url(#bw${i})`}>{passengers[i]}</g>
				</g>
				<rect x={wx} y={-300} width={110} height={120} rx={14} fill="none" stroke={INK} strokeWidth={5} />
			</g>
		))}
		{/* driver window */}
		<path d="M262,-300 L410,-300 Q440,-300 440,-270 L440,-180 L262,-180 Z" fill="#a9e7ff" stroke={INK} strokeWidth={5} />
		<g transform="translate(350,-180)">
			<clipPath id="bdw">
				<path d="M-88,-120 L60,-120 Q90,-120 90,-90 L90,0 L-88,0 Z" />
			</clipPath>
			<g clipPath="url(#bdw)">{driver}</g>
		</g>
		<path d="M262,-300 L410,-300 Q440,-300 440,-270 L440,-180 L262,-180 Z" fill="none" stroke={INK} strokeWidth={5} />
		<rect x={440} y={-250} width={34} height={12} rx={4} fill="#555" stroke={INK} strokeWidth={4} />
		<rect x={466} y={-284} width={20} height={44} rx={6} fill="#9fe3ff" stroke={INK} strokeWidth={4} />
		<rect x={-440} y={-96} width={40} height={24} rx={6} fill="#ff6b6b" stroke={INK} strokeWidth={4} />
		<rect x={424} y={-96} width={24} height={24} rx={6} fill="#fff6a8" stroke={INK} strokeWidth={4} />
		<text x={-60} y={-145} fontFamily="Luckiest Guy" fontSize={34} fill={INK}>CITY 12</text>
		<Wheel x={-280} r={50} rot={rot} />
		<Wheel x={290} r={50} rot={rot} />
	</g>
);

/** Box truck ~700 long */
export const Truck: React.FC<{x: number; y: number; s?: number; rot: number; color?: string; label?: string}> = ({x, y, s = 1, rot, color = '#4361ee', label = 'MOVERS'}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<ellipse cx={0} cy={4} rx={360} ry={16} fill="rgba(20,10,40,0.25)" />
		<rect x={-350} y={-380} width={500} height={340} rx={16} fill="#f4f1ea" stroke={INK} strokeWidth={sw} />
		<text x={-100} y={-200} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={64} fill={color} stroke={INK} strokeWidth={3}>{label}</text>
		<path d="M160,-40 L160,-250 L270,-250 Q300,-250 316,-210 L350,-130 L350,-40 Z" fill={color} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
		<path d="M180,-230 L262,-230 Q284,-230 294,-200 L314,-150 L180,-150 Z" fill="#a9e7ff" stroke={INK} strokeWidth={5} />
		<rect x={-350} y={-56} width={700} height={22} fill="#555" stroke={INK} strokeWidth={4} />
		<Wheel x={-240} r={48} rot={rot} />
		<Wheel x={-130} r={48} rot={rot} />
		<Wheel x={250} r={48} rot={rot} />
	</g>
);

export const Bicycle: React.FC<{rot: number}> = ({rot}) => (
	<g>
		<Wheel x={-80} r={52} rot={rot} />
		<Wheel x={90} r={52} rot={rot} />
		<path d="M-80,-52 L-10,-52 L50,-120 L-30,-120 Z M-10,-52 L-40,-140 M90,-52 L60,-150 L80,-158" stroke="#ff3b6b" strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />
		<rect x={-60} y={-150} width={44} height={12} rx={6} fill="#222" stroke={INK} strokeWidth={3} />
	</g>
);

/** Little dog (Biscuit). t = seconds for the run cycle, run=false sits. */
export const Dog: React.FC<{x: number; y: number; s?: number; t: number; run?: boolean; flip?: boolean; tongue?: boolean; happy?: boolean; coat?: string; ear?: string; spots?: boolean; collar?: boolean; rot?: number}> = ({x, y, s = 1, t, run = true, flip = false, tongue = true, happy = false, coat = '#f2b56b', ear = '#a8672e', spots = false, collar = true, rot = 0}) => {
	const p = t * 3.2 * Math.PI * 2;
	const legA = run ? Math.sin(p) * 34 : 0;
	const bob = run ? -Math.abs(Math.cos(p)) * 8 : 0;
	const tail = Math.sin(t * 14) * 22;
	const leg = (lx: number, a: number) => (
		<path d={`M${lx},-30 L${lx + Math.sin((a * Math.PI) / 180) * 30},${-30 + Math.cos((a * Math.PI) / 180) * 30}`} stroke={INK} strokeWidth={17} strokeLinecap="round" />
	);
	const legC = (lx: number, a: number) => (
		<path d={`M${lx},-30 L${lx + Math.sin((a * Math.PI) / 180) * 30},${-30 + Math.cos((a * Math.PI) / 180) * 30}`} stroke={coat} strokeWidth={9} strokeLinecap="round" />
	);
	return (
		<g transform={`translate(${x},${y}) rotate(${rot}) scale(${(flip ? -1 : 1) * s},${s})`}>
			<ellipse cx={0} cy={3} rx={60} ry={9} fill="rgba(20,10,40,0.22)" />
			<g transform={`translate(0,${bob})`}>
				{leg(-34, -legA)}
				{legC(-34, -legA)}
				{leg(30, legA)}
				{legC(30, legA)}
				<path d={`M-50,-50 Q-80,${-70 - tail} -76,${-92 - tail * 0.5}`} stroke={INK} strokeWidth={16} strokeLinecap="round" fill="none" />
				<path d={`M-50,-50 Q-80,${-70 - tail} -76,${-92 - tail * 0.5}`} stroke={coat} strokeWidth={8} strokeLinecap="round" fill="none" />
				<ellipse cx={0} cy={-52} rx={58} ry={30} fill={coat} stroke={INK} strokeWidth={sw} />
				{leg(-14, legA)}
				{legC(-14, legA)}
				{leg(44, -legA)}
				{legC(44, -legA)}
				<ellipse cx={8} cy={-48} rx={22} ry={14} fill="#fff1dc" />
				{spots ? [[-30, -60], [-10, -70], [12, -62], [-22, -42], [30, -56], [0, -40]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={5} fill={INK} />) : null}
				{collar ? <rect x={30} y={-84} width={14} height={10} rx={3} fill="#e63946" stroke={INK} strokeWidth={3} /> : null}
				<g transform="translate(58,-92)">
					<ellipse cx={-26} cy={-6} rx={14} ry={24} fill={ear} stroke={INK} strokeWidth={5} transform="rotate(28 -26 -6)" />
					<circle r={34} fill={coat} stroke={INK} strokeWidth={sw} />
					<ellipse cx={26} cy={10} rx={20} ry={15} fill="#fff1dc" stroke={INK} strokeWidth={4} />
					<circle cx={40} cy={4} r={7} fill={INK} />
					{happy ? <path d="M2,-10 Q10,-20 18,-10" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /> : <><circle cx={10} cy={-8} r={6} fill={INK} /><circle cx={12} cy={-10} r={2} fill="#fff" /></>}
					{tongue ? <path d="M22,22 Q26,40 36,34 Q38,26 32,20 Z" fill="#ff6b8b" stroke={INK} strokeWidth={3.5} /> : null}
				</g>
			</g>
		</g>
	);
};

export const Burger: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M-60,-6 Q-60,10 -44,10 L44,10 Q60,10 60,-6 Z" fill="#e8a24a" stroke={INK} strokeWidth={5} />
		<rect x={-64} y={-22} width={128} height={18} rx={8} fill="#6b3a1f" stroke={INK} strokeWidth={5} />
		<path d="M-66,-24 L-50,-34 L-30,-24 L-10,-34 L10,-24 L30,-34 L50,-24 L66,-30 L66,-22 L-66,-22 Z" fill="#7bd651" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		<path d="M-56,-30 L56,-30 L48,-40 L-48,-40 Z" fill="#ffd23f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		<path d="M-58,-40 Q-58,-96 0,-96 Q58,-96 58,-40 Z" fill="#f0a848" stroke={INK} strokeWidth={5} />
		{[-28, -6, 18, 34, -40, 6].map((sx, i) => (
			<ellipse key={i} cx={sx} cy={-60 - (i % 3) * 10} rx={4} ry={2.5} fill="#fff6dd" />
		))}
	</g>
);

export const AlarmClock: React.FC<{x: number; y: number; s?: number; time: string; ring: number; red?: boolean}> = ({x, y, s = 1, time, ring, red}) => (
	<g transform={`translate(${x + ring * 6},${y}) rotate(${ring * 7}) scale(${s})`}>
		<path d="M-70,-10 L-90,20 M70,-10 L90,20" stroke={INK} strokeWidth={10} strokeLinecap="round" />
		<circle cx={-58} cy={-120} r={30} fill="#ffd23f" stroke={INK} strokeWidth={sw} />
		<circle cx={58} cy={-120} r={30} fill="#ffd23f" stroke={INK} strokeWidth={sw} />
		<rect x={-110} y={-120} width={220} height={130} rx={34} fill={red ? '#ff4d3a' : '#4cc9f0'} stroke={INK} strokeWidth={sw} />
		<rect x={-86} y={-98} width={172} height={84} rx={16} fill="#16121f" stroke={INK} strokeWidth={4} />
		<text x={0} y={-36} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={60} fill={red ? '#ff5a5a' : '#7dff7a'}>{time}</text>
		<rect x={-30} y={-138} width={60} height={20} rx={8} fill="#ff8a1f" stroke={INK} strokeWidth={5} />
	</g>
);

export const Stopwatch: React.FC<{x: number; y: number; s?: number; text: string; rot?: number}> = ({x, y, s = 1, text, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-22} y={-150} width={44} height={30} rx={8} fill="#c9ced8" stroke={INK} strokeWidth={sw} />
		<path d="M70,-118 L92,-138" stroke={INK} strokeWidth={14} strokeLinecap="round" />
		<circle cx={0} cy={0} r={124} fill="#ff4d3a" stroke={INK} strokeWidth={sw} />
		<circle cx={0} cy={0} r={100} fill="#fff" stroke={INK} strokeWidth={5} />
		{Array.from({length: 12}).map((_, i) => {
			const a = (i * Math.PI) / 6;
			return <path key={i} d={`M${Math.sin(a) * 84},${-Math.cos(a) * 84} L${Math.sin(a) * 94},${-Math.cos(a) * 94}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
		})}
		<text x={0} y={22} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={64} fill={INK}>{text}</text>
	</g>
);

/** Phone frame; children drawn in screen space 0..360 x 0..720 */
export const Phone: React.FC<{x: number; y: number; s?: number; rot?: number; children?: React.ReactNode}> = ({x, y, s = 1, rot = 0, children}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-200} y={-390} width={400} height={780} rx={54} fill="#1b1830" stroke={INK} strokeWidth={sw} />
		<clipPath id="phonescr">
			<rect x={-180} y={-360} width={360} height={720} rx={36} />
		</clipPath>
		<g clipPath="url(#phonescr)">
			<rect x={-180} y={-360} width={360} height={720} fill="#fff" />
			<g transform="translate(-180,-360)">{children}</g>
		</g>
		<rect x={-50} y={-374} width={100} height={18} rx={9} fill="#000" />
	</g>
);

export const Tree: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#4fbf5a'}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M-14,0 L-10,-120 L10,-120 L14,0 Z" fill="#8a5a3b" stroke={INK} strokeWidth={6} />
		<path d="M-80,-130 Q-110,-190 -60,-220 Q-50,-290 10,-280 Q70,-300 80,-230 Q120,-190 84,-140 Q60,-100 0,-110 Q-60,-96 -80,-130 Z" fill={c} stroke={INK} strokeWidth={6} />
		<path d="M-50,-200 Q-30,-240 10,-240" stroke="rgba(255,255,255,0.4)" strokeWidth={10} fill="none" strokeLinecap="round" />
	</g>
);

export const LampPost: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M0,0 L0,-360 Q0,-390 40,-390 L70,-390" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
		<path d="M0,0 L0,-360 Q0,-390 40,-390 L70,-390" stroke="#4a4f6a" strokeWidth={8} fill="none" strokeLinecap="round" />
		<path d="M50,-392 L94,-392 L86,-374 L58,-374 Z" fill="#fff6a8" stroke={INK} strokeWidth={5} />
	</g>
);

export const TrafficLight: React.FC<{x: number; y: number; s?: number; on: 'red' | 'yellow' | 'green'}> = ({x, y, s = 1, on}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-8} y={-300} width={16} height={300} fill="#4a4f6a" stroke={INK} strokeWidth={5} />
		<rect x={-36} y={-430} width={72} height={170} rx={16} fill="#2b2d3a" stroke={INK} strokeWidth={6} />
		{(['red', 'yellow', 'green'] as const).map((c, i) => (
			<circle key={c} cx={0} cy={-400 + i * 54} r={20} fill={on === c ? {red: '#ff3b3b', yellow: '#ffd23f', green: '#4dff7a'}[c] : '#555'} stroke={INK} strokeWidth={4} />
		))}
	</g>
);

export const SpeedSign: React.FC<{x: number; y: number; s?: number; n: string}> = ({x, y, s = 1, n}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-7} y={-260} width={14} height={260} fill="#9aa0b5" stroke={INK} strokeWidth={5} />
		<rect x={-70} y={-420} width={140} height={180} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
		<text x={0} y={-370} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={28} fill={INK}>SPEED LIMIT</text>
		<text x={0} y={-270} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={90} fill={INK}>{n}</text>
	</g>
);

export const Notebook: React.FC<{lines: number; scribble?: number}> = ({lines, scribble = 0}) => (
	<g>
		<rect x={-50} y={-70} width={100} height={130} rx={8} fill="#fffdf2" stroke={INK} strokeWidth={5} />
		{Array.from({length: lines}).map((_, i) => (
			<path key={i} d={`M-36,${-44 + i * 22} L36,${-44 + i * 22}`} stroke="#9bc4ff" strokeWidth={3} />
		))}
		<path d={`M-30,-40 ${Array.from({length: Math.floor(scribble * 10)}).map((_, i) => `L${-30 + i * 6},${-46 + (i % 2) * 10}`).join(' ')}`} stroke={INK} strokeWidth={3} fill="none" />
	</g>
);

export const Microphone: React.FC = () => (
	<g transform="rotate(-30)">
		<rect x={-7} y={0} width={14} height={70} rx={6} fill="#333" stroke={INK} strokeWidth={4} />
		<circle cx={0} cy={-10} r={20} fill="#9aa0b5" stroke={INK} strokeWidth={5} />
		<rect x={-16} y={14} width={32} height={22} rx={4} fill="#e63946" stroke={INK} strokeWidth={4} />
	</g>
);

export const TvCamera: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M0,0 L-40,-150 M0,0 L40,-150 M0,0 L0,-150" stroke={INK} strokeWidth={8} />
		<rect x={-80} y={-250} width={160} height={100} rx={14} fill="#3a3f58" stroke={INK} strokeWidth={sw} />
		<rect x={80} y={-230} width={60} height={60} rx={8} fill="#2b2d3a" stroke={INK} strokeWidth={sw} />
		<circle cx={-50} cy={-226} r={8} fill="#ff3b3b" />
	</g>
);

export const Envelope: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<rect x={-110} y={-70} width={220} height={140} rx={12} fill="#fffdf2" stroke={INK} strokeWidth={sw} />
		<path d="M-110,-70 L0,10 L110,-70" fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
	</g>
);

export const Rocket: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
		<path d="M0,-120 Q50,-60 40,40 L-40,40 Q-50,-60 0,-120 Z" fill="#f4f1ea" stroke={INK} strokeWidth={sw} />
		<circle cx={0} cy={-30} r={18} fill="#4cc9f0" stroke={INK} strokeWidth={5} />
		<path d="M-40,0 L-70,50 L-40,40 Z M40,0 L70,50 L40,40 Z" fill="#ff4d3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M-24,40 Q0,110 24,40 Z" fill="#ffb627" stroke={INK} strokeWidth={5} />
	</g>
);

export const Ball: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 40, rot = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${rot})`}>
		<circle r={r} fill="#fff" stroke={INK} strokeWidth={6} />
		<polygon points={`0,${-r * 0.35} ${r * 0.33},${-r * 0.1} ${r * 0.2},${r * 0.3} ${-r * 0.2},${r * 0.3} ${-r * 0.33},${-r * 0.1}`} fill={INK} />
	</g>
);

export const Train: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M-300,-20 L-300,-200 Q-300,-220 -280,-220 L200,-220 Q300,-220 320,-100 L330,-20 Z" fill="#e63946" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
		{[-260, -150, -40, 70].map((wx) => (
			<rect key={wx} x={wx} y={-190} width={80} height={70} rx={10} fill="#a9e7ff" stroke={INK} strokeWidth={5} />
		))}
		<rect x={-300} y={-90} width={630} height={20} fill="#fff" stroke={INK} strokeWidth={4} />
		<Wheel x={-200} r={30} rot={0} />
		<Wheel x={-100} r={30} rot={0} />
		<Wheel x={150} r={30} rot={0} />
		<Wheel x={250} r={30} rot={0} />
	</g>
);
