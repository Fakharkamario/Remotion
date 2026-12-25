// Scenes with depth: perspective floors, gradient lighting, blurred far layers and haze.
// World space is 1920x1080 but every scene paints well past the frame (x -1400..3400) so cameras can roam.
import React from 'react';
import {rnd} from '../core';
import {ball, blurId, glow, horiz, light, line, lit, mix, shade, SOFT, vert} from './paint';
import {Bokeh, INK, Motes, SCRIPT_FONTS, Shafts} from './Fx';
import {Book, Desk, Frame, Plant, SignBoard, Table} from './Props';

const X0 = -1400;
const WW = 4800;

export const Fill: React.FC<{c: string; y0?: number; y1?: number}> = ({c, y0 = -800, y1 = 2000}) => <rect x={X0} y={y0} width={WW} height={y1 - y0} fill={c} />;

/** Wooden floor with perspective planks converging to vanishing point (vx, vy). */
export const Floor: React.FC<{y: number; c?: string; vx?: number; vy?: number; planks?: boolean}> = ({y, c = '#c98d5a', vx = 960, vy = -400, planks = true}) => (
	<g>
		<rect x={X0} y={y} width={WW} height={2000} fill={vert(light(c, 0.06), shade(c, 0.18))} />
		{planks
			? Array.from({length: 33}).map((_, i) => {
					const xb = -2600 + i * 240;
					const yb = y + 1400;
					const k = (y - vy) / (yb - vy);
					const xt = vx + (xb - vx) * k;
					return <path key={`p${i}`} d={`M${xt},${y} L${xb},${yb}`} stroke={shade(c, 0.12)} strokeWidth={3} opacity={0.55} />;
				})
			: null}
		<rect x={X0} y={y} width={WW} height={16} fill={shade(c, 0.25)} opacity={0.35} />
	</g>
);

/** Wall with soft light falloff and a skirting board. */
export const Wall: React.FC<{y: number; c: string; lightX?: number}> = ({y, c, lightX = 700}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={y + 800} fill={vert(light(c, 0.05), shade(c, 0.1))} />
		<ellipse cx={lightX} cy={y * 0.45} rx={1300} ry={700} fill={glow(light(c, 0.2), 0.55)} />
		<rect x={X0} y={y - 30} width={WW} height={30} fill={lit(shade(c, 0.12))} />
		<rect x={X0} y={y - 30} width={WW} height={5} fill="#fff" opacity={0.25} />
	</g>
);

export const Window: React.FC<{x: number; y: number; w: number; h: number; night?: boolean; f?: number; frame?: string; children?: React.ReactNode}> = ({x, y, w, h, night, f = 0, frame = '#f4f1ea', children}) => {
	const id = `win${Math.round(x)}_${Math.round(y)}`;
	return (
		<g>
			<rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx={10} fill="#1a0f30" opacity={0.15} transform="translate(8,12)" />
			<clipPath id={id}>
				<rect x={x} y={y} width={w} height={h} />
			</clipPath>
			<g clipPath={`url(#${id})`}>
				<rect x={x} y={y} width={w} height={h} fill={night ? vert('#0d1240', '#2b2470') : vert('#7cc6ff', '#d7f0ff')} />
				{night ? (
					<>
						{Array.from({length: 26}).map((_, i) => (
							<circle key={i} cx={x + rnd(i) * w} cy={y + rnd(i + 7) * h * 0.8} r={1.5 + rnd(i + 3) * 2.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 9 + i)} />
						))}
						<circle cx={x + w * 0.72} cy={y + h * 0.28} r={Math.min(w, h) * 0.13} fill={ball('#fff6d0')} />
						<circle cx={x + w * 0.72} cy={y + h * 0.28} r={Math.min(w, h) * 0.32} fill={glow('#fff6d0', 0.35)} />
					</>
				) : (
					<>
						<g filter={blurId(3)}>
							<ellipse cx={x + w * 0.3 + (f * 0.2) % 60} cy={y + h * 0.3} rx={w * 0.22} ry={h * 0.08} fill="#fff" opacity={0.9} />
							<ellipse cx={x + w * 0.8} cy={y + h * 0.18} rx={w * 0.16} ry={h * 0.06} fill="#fff" opacity={0.8} />
							<path d={`M${x},${y + h} L${x},${y + h * 0.7} Q${x + w * 0.25},${y + h * 0.55} ${x + w * 0.5},${y + h * 0.72} Q${x + w * 0.75},${y + h * 0.6} ${x + w},${y + h * 0.7} L${x + w},${y + h}Z`} fill="#7fc98a" />
						</g>
					</>
				)}
				{children}
				<path d={`M${x},${y + h * 0.7} L${x + w * 0.5},${y} L${x + w * 0.75},${y} L${x + w * 0.25},${y + h}Z`} fill="#fff" opacity={0.12} />
			</g>
			<rect x={x} y={y} width={w} height={h} fill="none" stroke={line(frame)} strokeWidth={20} />
			<rect x={x} y={y} width={w} height={h} fill="none" stroke={frame} strokeWidth={12} />
			<path d={`M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h / 2} L${x + w},${y + h / 2}`} stroke={frame} strokeWidth={10} />
			<rect x={x - 26} y={y + h + 2} width={w + 52} height={22} rx={6} fill={lit(frame)} stroke={line(frame)} strokeWidth={4} />
		</g>
	);
};

// ---------------------------------------------------------------- bedroom
export const Bedroom: React.FC<{f?: number; night?: boolean}> = ({f = 0, night}) => {
	const wall = night ? '#3a3f7a' : '#ffd9b8';
	return (
		<g>
			<Wall y={760} c={wall} lightX={night ? 1500 : 640} />
			<Window x={420} y={200} w={420} h={360} night={night} f={f} />
			{!night ? <Shafts f={f} x={430} y={220} w={400} len={900} angle={22} a={0.28} /> : <ellipse cx={640} cy={900} rx={380} ry={60} fill={glow('#9fb4ff', 0.25)} />}
			{/* poster */}
			<g transform="translate(1080,300) rotate(-3)">
				<rect x={-110} y={-140} width={220} height={280} rx={8} fill={lit(night ? '#2b2d60' : '#2b2d40')} stroke={INK} strokeWidth={4} />
				<circle cx={0} cy={-20} r={70} fill={ball('#2f8fe0')} />
				<path d="M-40,-50 q30,-20 50,0 q10,30 -20,40 q-30,0 -30,-40z M10,0 q30,0 30,40 q-20,10 -30,-10z" fill="#5cc96b" />
				<text y={110} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={36} fill="#ffd23f">
					WORLD
				</text>
			</g>
			<Floor y={760} c={night ? '#5a4a7a' : '#c98d5a'} vy={-300} />
			<ellipse cx={980} cy={900} rx={520} ry={90} fill={vert(night ? '#5d5aa0' : '#ff9e7a', night ? '#3e3a78' : '#e8705a')} opacity={0.9} />
			{/* bed */}
			<g transform="translate(1520,0)">
				<ellipse cx={0} cy={905} rx={470} ry={40} fill={SOFT()} />
				<rect x={-430} y={760} width={860} height={140} rx={20} fill={lit(night ? '#6b5aa0' : '#a5683a')} stroke={INK} strokeWidth={4.5} />
				<rect x={380} y={520} width={60} height={380} rx={20} fill={horiz(night ? '#7a6ab0' : '#b8784a', night ? '#4a3a80' : '#7d4a26')} stroke={INK} strokeWidth={4.5} />
				<rect x={-440} y={640} width={60} height={260} rx={20} fill={horiz(night ? '#7a6ab0' : '#b8784a', night ? '#4a3a80' : '#7d4a26')} stroke={INK} strokeWidth={4.5} />
				<rect x={-390} y={700} width={780} height={80} rx={30} fill={vert('#ffffff', '#d5dcec')} stroke={line('#d5dcec')} strokeWidth={4} />
				<ellipse cx={250} cy={690} rx={120} ry={46} fill={ball('#ffffff')} stroke={line('#d5dcec')} strokeWidth={4} />
			</g>
			{/* nightstand + lamp */}
			<g transform="translate(860,900)">
				<ellipse cx={0} cy={4} rx={120} ry={20} fill={SOFT()} />
				<rect x={-90} y={-170} width={180} height={170} rx={14} fill={lit(night ? '#6b5aa0' : '#e0a060')} stroke={INK} strokeWidth={4} />
				<rect x={-70} y={-120} width={140} height={50} rx={8} fill={shade(night ? '#6b5aa0' : '#e0a060', 0.08)} stroke={INK} strokeWidth={3} />
				<circle cx={0} cy={-95} r={6} fill={INK} />
				<path d="M-10,-170 L-10,-250 M10,-170 L10,-250" stroke={INK} strokeWidth={5} />
				<path d="M-60,-240 L60,-240 L40,-320 L-40,-320 Z" fill={night ? vert('#fff3c0', '#ffc25a') : lit('#7fd1ff')} stroke={INK} strokeWidth={4} />
				{night ? <circle cx={0} cy={-260} r={240} fill={glow('#ffcf7a', 0.3)} /> : null}
				<FlatBook2 />
			</g>
			<Motes f={f} n={night ? 8 : 18} x0={400} x1={1300} y0={200} y1={850} color={night ? '#c9d4ff' : '#fff6d8'} />
		</g>
	);
};
const FlatBook2: React.FC = () => (
	<g transform="translate(40,-170)">
		<rect x={-30} y={-16} width={60} height={16} rx={3} fill={lit('#e63946')} stroke={INK} strokeWidth={3} />
	</g>
);

/** Duvet drawn OVER the sleeper. lift = how much the hero sits up. */
export const Blanket: React.FC<{night?: boolean; lift?: number; c?: string}> = ({night, lift = 0, c}) => {
	const col = c ?? (night ? '#5b6cff' : '#ff6b6b');
	return (
		<g transform="translate(1520,0)">
			<path d={`M-380,${720 + lift} Q-200,${650 + lift} 120,${690 + lift * 0.5} Q240,700 380,730 L400,860 Q0,900 -400,860 Z`} fill={vert(light(col, 0.08), shade(col, 0.15))} stroke={line(col)} strokeWidth={4.5} />
			<path d={`M-300,${740 + lift} Q-100,${700 + lift} 120,${720 + lift * 0.5}`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.25} />
			{[-240, -40, 160].map((x) => (
				<circle key={x} cx={x} cy={800} r={18} fill={light(col, 0.25)} opacity={0.6} />
			))}
		</g>
	);
};

// ---------------------------------------------------------------- bus interior
export const BusInterior: React.FC<{f: number; scroll: number; night?: boolean}> = ({f, scroll}) => (
	<g>
		<Fill c="#c9d6ea" />
		{/* outside world through windows (moving, blurred) */}
		<g>
			<rect x={X0} y={160} width={WW} height={420} fill={vert('#8fd0ff', '#e7f6ff')} />
			<g filter={blurId(5)}>
				{Array.from({length: 26}).map((_, i) => {
					const span = 26 * 260;
					const x = ((i * 260 - scroll * 0.9) % span + span) % span - 1600;
					const h = 160 + rnd(i) * 220;
					const c = ['#f4a259', '#5b8e7d', '#bc4b51', '#8cb369', '#f4e285', '#7d8bd6'][i % 6];
					return (
						<g key={i}>
							<rect x={x} y={580 - h} width={220} height={h} fill={lit(c)} />
							{Array.from({length: 3}).map((_, j) => (
								<rect key={j} x={x + 30 + j * 60} y={600 - h} width={36} height={44} fill="#fff7d6" opacity={0.7} />
							))}
						</g>
					);
				})}
				{Array.from({length: 18}).map((_, i) => {
					const span = 18 * 380;
					const x = ((i * 380 - scroll * 1.6) % span + span) % span - 1600;
					return <circle key={`t${i}`} cx={x} cy={520} r={90} fill="#4caf50" />;
				})}
			</g>
		</g>
		{/* bus body around windows */}
		<path d={`M${X0},0 L${X0 + WW},0 L${X0 + WW},180 L${X0},180 Z M${X0},560 L${X0 + WW},560 L${X0 + WW},1100 L${X0},1100Z`} fill={vert('#e9eef7', '#b8c4da')} />
		{Array.from({length: 14}).map((_, i) => (
			<g key={i}>
				<rect x={-1400 + i * 400} y={150} width={40} height={430} fill={horiz('#dfe6f2', '#9aa3b8')} stroke={line('#9aa3b8')} strokeWidth={3} />
			</g>
		))}
		<rect x={X0} y={140} width={WW} height={24} fill={lit('#ffd23f')} stroke={INK} strokeWidth={3} />
		<path d={`M${X0},90 L${X0 + WW},90`} stroke="#9aa3b8" strokeWidth={12} />
		{Array.from({length: 24}).map((_, i) => (
			<path key={i} d={`M${-1400 + i * 200},90 l0,50 m-14,0 a14,14 0 1 0 28,0`} stroke="#7c8597" strokeWidth={5} fill="none" />
		))}
		<rect x={X0} y={560} width={WW} height={20} fill={shade('#b8c4da', 0.1)} />
		<rect x={X0} y={950} width={WW} height={200} fill={vert('#5b6378', '#3d4356')} />
		<rect x={X0} y={950} width={WW} height={8} fill="#fff" opacity={0.15} />
		<Motes f={f} n={14} y0={200} y1={900} />
	</g>
);

// ---------------------------------------------------------------- city street
const SIGN_TEXT = [
	{t: '편의점', c: '#2f6fe0'},
	{t: 'مخبز', c: '#2a9d8f', rtl: true},
	{t: 'ラーメン', c: '#e63946'},
	{t: 'Café', c: '#8c5a3c'},
	{t: 'चाय', c: '#ff9f1c'},
	{t: 'Librería', c: '#6a4c93'},
	{t: '书店', c: '#d62828'},
	{t: 'ร้านกาแฟ', c: '#00a6a6'},
];
export const CityStreet: React.FC<{f?: number; scroll?: number; dusk?: boolean; signs?: boolean}> = ({f = 0, scroll = 0, dusk, signs = true}) => {
	const skyA = dusk ? '#ff9e7a' : '#8fd0ff';
	const skyB = dusk ? '#ffd9a8' : '#e7f6ff';
	return (
		<g>
			<rect x={X0} y={-800} width={WW} height={1700} fill={vert(skyA, skyB)} />
			{/* far skyline (blurred, hazy) */}
			<g filter={blurId(5)} opacity={0.75}>
				{Array.from({length: 30}).map((_, i) => {
					const span = 30 * 170;
					const x = ((i * 170 - scroll * 0.2) % span + span) % span - 1600;
					const h = 260 + rnd(i * 3) * 360;
					return <rect key={i} x={x} y={600 - h} width={150} height={h + 20} fill={mix(dusk ? '#c77a8a' : '#9db8d6', skyB, 0.35)} />;
				})}
			</g>
			{/* mid buildings with shop signs */}
			{Array.from({length: 14}).map((_, i) => {
				const span = 14 * 520;
				const x = ((i * 520 - scroll * 0.6) % span + span) % span - 1800;
				const c = ['#f4a259', '#e9c46a', '#8ab17d', '#e76f51', '#b5838d', '#6d9dc5', '#f2cc8f'][i % 7];
				const h = 560 + rnd(i) * 180;
				const s = SIGN_TEXT[i % SIGN_TEXT.length];
				return (
					<g key={i}>
						<rect x={x} y={860 - h} width={480} height={h} fill={horiz(light(c, 0.08), shade(c, 0.16))} stroke={line(c)} strokeWidth={4} />
						<rect x={x} y={860 - h} width={480} height={26} fill={shade(c, 0.2)} />
						{Array.from({length: 6}).map((_, j) => (
							<g key={j}>
								<rect x={x + 40 + (j % 3) * 145} y={860 - h + 70 + Math.floor(j / 3) * 150} width={100} height={110} rx={6} fill={vert(dusk ? '#ffe3a1' : '#bfe3ff', dusk ? '#ffb36b' : '#7fb3e0')} stroke={line(c)} strokeWidth={3} />
								<path d={`M${x + 40 + (j % 3) * 145},${860 - h + 70 + Math.floor(j / 3) * 150 + 80} l60,-80 l20,0 l-60,80z`} fill="#fff" opacity={0.25} />
							</g>
						))}
						<rect x={x + 30} y={640} width={420} height={220} rx={10} fill={vert('#3a3f58', '#20222e')} />
						<rect x={x + 50} y={660} width={260} height={180} rx={6} fill={vert(dusk ? '#ffe3a1' : '#cfe8ff', dusk ? '#ff9e5a' : '#8fb8e0')} opacity={0.9} />
						<path d={`M${x + 20},640 L${x + 460},640 L${x + 440},590 L${x + 40},590 Z`} fill={horiz(light(s.c, 0.1), shade(s.c, 0.15))} stroke={line(s.c)} strokeWidth={3} />
						{Array.from({length: 8}).map((_, j) => (
							<path key={j} d={`M${x + 40 + j * 52},590 l-4,50`} stroke="#fff" strokeWidth={14} opacity={0.35} />
						))}
						{signs ? (
							<g transform={`translate(${x + 240},540)`}>
								<SignBoard w={340} h={84} c={s.c} text={s.t} size={52} rtl={s.rtl} neon={dusk} />
							</g>
						) : null}
					</g>
				);
			})}
			{/* sidewalk + road */}
			<rect x={X0} y={860} width={WW} height={140} fill={vert('#d9d2c6', '#b8ae9f')} />
			{Array.from({length: 30}).map((_, i) => {
				const span = 30 * 180;
				const x = ((i * 180 - scroll) % span + span) % span - 1600;
				return <path key={i} d={`M${x},860 L${x - 40},1000`} stroke="#a39885" strokeWidth={3} />;
			})}
			<rect x={X0} y={996} width={WW} height={18} fill={lit('#9a9185')} />
			<rect x={X0} y={1014} width={WW} height={600} fill={vert('#4a4f62', '#2b2e3c')} />
			{Array.from({length: 16}).map((_, i) => {
				const span = 16 * 360;
				const x = ((i * 360 - scroll * 1.2) % span + span) % span - 1600;
				return <rect key={i} x={x} y={1080} width={160} height={14} fill="#f4f1ea" opacity={0.8} />;
			})}
			{dusk ? <Bokeh f={f} n={14} y0={300} y1={700} /> : null}
		</g>
	);
};

/** Street lamp + tree props for foreground parallax (blurred when near). */
export const StreetTree: React.FC<{x: number; y: number; s?: number; blur?: boolean}> = ({x, y, s = 1, blur}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} filter={blur ? blurId(8) : undefined}>
		<rect x={-16} y={-300} width={32} height={300} fill={horiz('#8a5a3b', '#4a2e1e')} stroke={INK} strokeWidth={4} />
		{[[-80, -340, 110], [60, -360, 120], [0, -440, 130], [-20, -330, 100]].map(([cx, cy, r], i) => (
			<circle key={i} cx={cx} cy={cy} r={r} fill={ball(i % 2 ? '#5cb85c' : '#4caf50')} stroke={line('#4caf50')} strokeWidth={4} />
		))}
	</g>
);

// ---------------------------------------------------------------- classroom
export const Classroom: React.FC<{f?: number; board?: React.ReactNode; desks?: boolean}> = ({f = 0, board, desks = true}) => (
	<g>
		<Wall y={780} c="#cfe8d6" lightX={1500} />
		<Window x={1480} y={170} w={360} h={400} f={f} />
		<Window x={1920} y={170} w={360} h={400} f={f} />
		<Shafts f={f} x={1490} y={200} w={340} len={900} angle={-26} a={0.25} />
		<g transform="translate(700,360)">
			<rect x={-470} y={-230} width={940} height={440} rx={10} fill={lit('#8a5a3b')} stroke={INK} strokeWidth={5} />
			<rect x={-450} y={-210} width={900} height={400} fill={vert('#2f5d50', '#234a40')} />
			<ellipse cx={-120} cy={-60} rx={380} ry={160} fill="#fff" opacity={0.05} />
			{board ?? (
				<>
					<text x={-400} y={-120} fontFamily="Fredoka" fontWeight={500} fontSize={56} fill="#f4f1ea" opacity={0.9}>
						Le week-end dernier...
					</text>
					<text x={-400} y={-30} fontFamily="Fredoka" fontWeight={500} fontSize={44} fill="#f4f1ea" opacity={0.75}>
						j'ai mangé · tu as vu · il a fait
					</text>
					<text x={-400} y={50} fontFamily="Fredoka" fontWeight={500} fontSize={44} fill="#ffd9a8" opacity={0.75}>
						passé composé ✓
					</text>
				</>
			)}
			<rect x={-460} y={190} width={920} height={20} rx={4} fill={lit('#a5683a')} stroke={INK} strokeWidth={3} />
		</g>
		<g transform="translate(160,240)">
			<rect x={-90} y={-60} width={180} height={120} rx={6} fill={lit('#ffffff')} stroke={INK} strokeWidth={3} />
			<rect x={-90} y={-60} width={60} height={120} fill="#2b4fa8" />
			<rect x={30} y={-60} width={60} height={120} fill="#e63946" />
		</g>
		<Floor y={780} c="#b08968" vy={-200} />
		{desks ? (
			<g filter={blurId(1.5)}>
				{[300, 760, 1220].map((x) => (
					<g key={x} transform={`translate(${x},860) scale(0.8)`}>
						<Desk />
					</g>
				))}
			</g>
		) : null}
		<Motes f={f} n={18} x0={1200} x1={1900} y0={200} y1={900} />
	</g>
);

// ---------------------------------------------------------------- cafeteria
export const Cafeteria: React.FC<{f?: number}> = ({f = 0}) => (
	<g>
		<Wall y={760} c="#ffe8b6" lightX={900} />
		{[200, 760, 1320, 1880].map((x) => (
			<Window key={x} x={x} y={170} w={340} h={360} f={f} />
		))}
		<Shafts f={f} x={780} y={190} w={320} len={900} angle={20} a={0.2} />
		<g transform="translate(-200,520)">
			<rect x={0} y={0} width={200} height={70} rx={10} fill={lit('#e63946')} stroke={INK} strokeWidth={3} />
			<text x={100} y={48} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill="#fff">
				LUNCH
			</text>
		</g>
		<Floor y={760} c="#b8c4da" vy={-500} planks={false} />
		{Array.from({length: 14}).map((_, i) => (
			<path key={i} d={`M${-1400 + i * 340},760 L${-2400 + i * 560},1400`} stroke="#9aa3b8" strokeWidth={3} opacity={0.6} />
		))}
		<g filter={blurId(3)} opacity={0.9}>
			<g transform="translate(380,830) scale(0.8)">
				<Table w={600} c="#d9a066" />
			</g>
			<g transform="translate(1600,830) scale(0.8)">
				<Table w={600} c="#d9a066" />
			</g>
		</g>
		<Motes f={f} n={12} />
	</g>
);

// ---------------------------------------------------------------- indian restaurant
export const Restaurant: React.FC<{f?: number}> = ({f = 0}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={1600} fill={vert('#7a1f2b', '#4a0f1f')} />
		<g opacity={0.25}>
			{Array.from({length: 22}).map((_, i) =>
				Array.from({length: 8}).map((_, j) => (
					<path key={`${i}_${j}`} transform={`translate(${-1400 + i * 220 + (j % 2) * 110},${-100 + j * 110})`} d="M0,-30 Q22,0 0,30 Q-22,0 0,-30Z" fill="#ffcf7a" />
				)),
			)}
		</g>
		{[-300, 520, 1340, 2160].map((x) => (
			<g key={x}>
				<path d={`M${x},780 L${x},300 Q${x + 160},80 ${x + 320},300 L${x + 320},780 Z`} fill={vert('#ffb36b', '#c9572a')} stroke={line('#c9572a')} strokeWidth={5} />
				<path d={`M${x + 30},780 L${x + 30},310 Q${x + 160},130 ${x + 290},310 L${x + 290},780 Z`} fill={vert('#3a0f1a', '#2a0a14')} />
				<circle cx={x + 160} cy={420} r={150} fill={glow('#ffb36b', 0.35)} />
			</g>
		))}
		{[0, 380, 820, 1240, 1660, 2100].map((x, i) => {
			const sw = Math.sin(f / 30 + i) * 3;
			return (
				<g key={x} transform={`translate(${x},0) rotate(${sw} 0 -100)`}>
					<path d="M0,-100 L0,160" stroke="#2a0a14" strokeWidth={3} />
					<circle cx={0} cy={210} r={130} fill={glow('#ffcf7a', 0.55)} />
					<path d="M-40,170 Q-50,210 -20,250 L20,250 Q50,210 40,170 Q0,150 -40,170Z" fill={vert('#ffe3a1', '#ff9f1c')} stroke={line('#ff9f1c')} strokeWidth={4} />
					<path d="M-30,190 L30,190 M-34,215 L34,215" stroke="#c9572a" strokeWidth={4} opacity={0.7} />
				</g>
			);
		})}
		<Bokeh f={f} n={16} colors={['#ffcf7a', '#ff9f1c', '#ffd9a8']} y0={100} y1={600} />
		<Floor y={780} c="#6b3b2a" vy={-300} />
		<Motes f={f} n={14} color="#ffe3a1" />
	</g>
);

// ---------------------------------------------------------------- la gomera
export const Mountains: React.FC<{f?: number; scroll?: number; sunset?: boolean}> = ({f = 0, scroll = 0, sunset}) => {
	const sky = sunset ? ['#ff9e7a', '#ffe3b0'] : ['#5fb4ff', '#d8f1ff'];
	const ridge = (i: number, base: number, amp: number, col: string, par: number, blur?: 1.5 | 3 | 5 | 8) => {
		const pts: string[] = [];
		for (let k = 0; k <= 60; k++) {
			const x = -1500 + k * 85;
			const xx = x + scroll * par;
			const y = base - amp * (0.5 + 0.5 * Math.sin(xx / 260 + i * 2) * Math.cos(xx / 610 + i)) - 40 * Math.sin(xx / 90 + i);
			pts.push(`${x},${y}`);
		}
		return <path key={i} d={`M-1500,1600 L${pts.join(' L')} L3600,1600Z`} fill={vert(light(col, 0.05), shade(col, 0.12))} filter={blur ? blurId(blur) : undefined} />;
	};
	return (
		<g>
			<rect x={X0} y={-800} width={WW} height={2000} fill={vert(sky[0], sky[1])} />
			<circle cx={1500} cy={180} r={80} fill={ball(sunset ? '#fff0b0' : '#fffbe0')} />
			<circle cx={1500} cy={180} r={300} fill={glow('#fff4c0', 0.5)} />
			<g filter={blurId(5)} opacity={0.9}>
				{[0, 1, 2, 3].map((i) => (
					<ellipse key={i} cx={((i * 700 + f * 0.6) % 3600) - 900} cy={140 + i * 60} rx={220} ry={50} fill="#fff" />
				))}
			</g>
			<rect x={X0} y={520} width={WW} height={300} fill={vert('#4aa3df', '#2a7fc0')} />
			{ridge(0, 600, 220, mix('#7aa8c8', sky[1], 0.45), 0.1, 8)}
			{ridge(1, 700, 260, mix('#5f8f6a', sky[1], 0.3), 0.25, 3)}
			{ridge(2, 820, 220, '#4f8a4a', 0.5)}
			{/* terraces */}
			<g opacity={0.5}>
				{Array.from({length: 9}).map((_, i) => (
					<path key={i} d={`M-200,${760 + i * 26} Q900,${700 + i * 30} 2200,${780 + i * 26}`} stroke="#3c6e3a" strokeWidth={4} fill="none" />
				))}
			</g>
			{ridge(3, 980, 120, '#6aa84f', 0.9)}
			<path d="M-1500,1000 Q400,930 960,960 Q1500,990 3400,920 L3400,1700 L-1500,1700Z" fill={vert('#c9a46a', '#9a7a4a')} />
			<path d="M-1500,1000 Q400,930 960,960 Q1500,990 3400,920" stroke={line('#c9a46a')} strokeWidth={4} fill="none" />
		</g>
	);
};

// ---------------------------------------------------------------- grandma's living room
export const LivingRoom: React.FC<{f?: number; warm?: boolean}> = ({f = 0}) => (
	<g>
		<Wall y={780} c="#f2c4a0" lightX={1300} />
		<g opacity={0.18}>
			{Array.from({length: 30}).map((_, i) => (
				<path key={i} d={`M${-1400 + i * 160},-800 L${-1400 + i * 160},760`} stroke="#c9572a" strokeWidth={22} />
			))}
		</g>
		<Window x={1380} y={180} w={380} h={380} f={f} />
		<Shafts f={f} x={1390} y={200} w={360} len={900} angle={-22} a={0.22} />
		{[[300, 260, 160, 200, '#ffd9a8'], [520, 230, 140, 140, '#bfe3ff'], [470, 410, 200, 140, '#c7f0c0'], [760, 300, 150, 190, '#ffc8d6']].map(([x, y, w, h, c], i) => (
			<g key={i} transform={`translate(${x},${y}) rotate(${(i % 2 ? 2 : -2)})`}>
				<Frame w={w as number} h={h as number} c="#a5683a" inner={c as string}>
					<circle cx={0} cy={-6} r={(h as number) * 0.16} fill={ball('#e0a578')} />
					<path d={`M${-(w as number) * 0.28},${(h as number) / 2 - 14} Q0,${-(h as number) * 0.05} ${(w as number) * 0.28},${(h as number) / 2 - 14}Z`} fill={lit(['#6a4c93', '#e63946', '#2a9d8f', '#ff9f1c'][i])} />
				</Frame>
			</g>
		))}
		{/* bookshelf */}
		<g transform="translate(1040,780)">
			<rect x={-160} y={-520} width={320} height={520} rx={10} fill={lit('#8a5a3b')} stroke={INK} strokeWidth={4} />
			{[0, 1, 2].map((r) => (
				<g key={r} transform={`translate(-140,${-360 + r * 160})`}>
					<rect x={-6} y={0} width={292} height={14} fill={shade('#8a5a3b', 0.15)} />
					{Array.from({length: 7}).map((_, i) => (
						<g key={i} transform={`translate(${i * 40},0)`}>
							<Book w={34} h={120 + ((i * 7 + r) % 3) * 12} c={['#e63946', '#2a9d8f', '#e9c46a', '#6a4c93', '#f4a261', '#457b9d', '#8ab17d'][(i + r) % 7]} />
						</g>
					))}
				</g>
			))}
		</g>
		<Floor y={780} c="#a5683a" vy={-300} />
		<ellipse cx={760} cy={930} rx={620} ry={100} fill={vert('#c9572a', '#8a2f1a')} opacity={0.95} />
		<ellipse cx={760} cy={930} rx={540} ry={76} fill="none" stroke="#ffcf7a" strokeWidth={8} strokeDasharray="20 14" opacity={0.6} />
		<g transform="translate(1700,900)">
			<Plant f={f} s={1.1} />
		</g>
		<Motes f={f} n={20} color="#ffe3a1" />
	</g>
);

/** Armchair (front-3/4), origin floor centre; seat height ~ -200. */
export const Armchair: React.FC<{c?: string}> = ({c = '#6a8caf'}) => (
	<g>
		<ellipse cx={0} cy={4} rx={200} ry={26} fill={SOFT()} />
		<rect x={-150} y={-440} width={300} height={300} rx={60} fill={lit(c)} stroke={line(c)} strokeWidth={5} />
		<rect x={-160} y={-220} width={320} height={120} rx={30} fill={lit(light(c, 0.04))} stroke={line(c)} strokeWidth={5} />
		<rect x={-200} y={-300} width={70} height={230} rx={34} fill={horiz(light(c, 0.1), shade(c, 0.15))} stroke={line(c)} strokeWidth={5} />
		<rect x={130} y={-300} width={70} height={230} rx={34} fill={horiz(light(c, 0.05), shade(c, 0.2))} stroke={line(c)} strokeWidth={5} />
		<rect x={-150} y={-100} width={300} height={70} rx={14} fill={shade(c, 0.1)} stroke={line(c)} strokeWidth={5} />
		<path d="M-130,-30 L-130,0 M130,-30 L130,0" stroke={INK} strokeWidth={14} strokeLinecap="round" />
	</g>
);

// ---------------------------------------------------------------- museum
export const Museum: React.FC<{f?: number; spot?: number}> = ({f = 0, spot = 1}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={2000} fill={vert('#1d1a33', '#2b2547')} />
		<g filter={blurId(5)} opacity={0.75}>
			{[-500, 0, 500, 1420, 1920, 2420].map((x) => (
				<g key={x}>
					<rect x={x - 50} y={60} width={100} height={760} fill={horiz('#5a5378', '#2b2547')} />
					<rect x={x - 70} y={40} width={140} height={40} fill="#5a5378" />
					<rect x={x - 70} y={800} width={140} height={40} fill="#5a5378" />
				</g>
			))}
			{[200, 1700].map((x) => (
				<g key={x}>
					<rect x={x - 120} y={260} width={240} height={180} rx={6} fill="#8a6a3a" />
					<rect x={x - 104} y={276} width={208} height={148} fill="#3a4a6a" />
					<circle cx={x} cy={350} r={200} fill={glow('#ffd36b', 0.15)} />
				</g>
			))}
		</g>
		<Floor y={820} c="#3a3356" vy={-200} planks />
		<ellipse cx={960} cy={900} rx={520} ry={90} fill={glow('#ffe7a8', 0.5 * spot)} />
		<polygon points="860,-100 1060,-100 1360,900 560,900" fill={vert('#fff3c0', '#fff3c0')} opacity={0.16 * spot} style={{mixBlendMode: 'screen'}} />
		<polygon points="900,-100 1020,-100 1220,900 700,900" fill="#fff6d8" opacity={0.1 * spot} style={{mixBlendMode: 'screen'}} />
		<Motes f={f} n={30} x0={600} x1={1320} y0={0} y1={880} color="#fff3c0" />
	</g>
);

/** Display pedestal (origin floor). top at y=-300 */
export const Pedestal: React.FC = () => (
	<g>
		<ellipse cx={0} cy={4} rx={200} ry={26} fill={SOFT()} />
		<rect x={-150} y={-300} width={300} height={300} fill={horiz('#f4f1ea', '#a9a3bd')} stroke={line('#a9a3bd')} strokeWidth={5} />
		<rect x={-170} y={-320} width={340} height={30} rx={6} fill={lit('#f4f1ea')} stroke={line('#a9a3bd')} strokeWidth={5} />
		<rect x={-170} y={-24} width={340} height={24} rx={4} fill={lit('#d9d4e6')} stroke={line('#a9a3bd')} strokeWidth={4} />
	</g>
);

// ---------------------------------------------------------------- space / abstract
export const Space: React.FC<{f?: number; c1?: string; c2?: string}> = ({f = 0, c1 = '#140c3a', c2 = '#3a1f6b'}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={2600} fill={vert(c1, c2)} />
		<ellipse cx={400} cy={300} rx={900} ry={500} fill={glow('#6b4cff', 0.35)} />
		<ellipse cx={1600} cy={800} rx={800} ry={500} fill={glow('#ff4fa0', 0.22)} />
		{Array.from({length: 120}).map((_, i) => (
			<circle key={i} cx={-1000 + rnd(i) * 3900} cy={-600 + rnd(i + 99) * 2200} r={0.8 + rnd(i + 5) * 2.6} fill="#fff" opacity={0.35 + 0.5 * Math.abs(Math.sin(f / 15 + i))} />
		))}
	</g>
);

/** Soft gradient backdrop with floating blurred shapes (fact cards etc.). */
export const Backdrop: React.FC<{f?: number; c1: string; c2: string; accent?: string}> = ({f = 0, c1, c2, accent = '#ffffff'}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={2600} fill={vert(c1, c2)} />
		<g filter={blurId(12)} opacity={0.35}>
			{Array.from({length: 9}).map((_, i) => (
				<circle key={i} cx={-200 + rnd(i) * 2300 + Math.sin(f / 50 + i) * 30} cy={rnd(i + 4) * 1080 + Math.cos(f / 60 + i) * 30} r={80 + rnd(i + 2) * 160} fill={accent} />
			))}
		</g>
		{Array.from({length: 40}).map((_, i) => (
			<circle key={`d${i}`} cx={rnd(i + 50) * 1920} cy={(rnd(i + 70) * 1080 - f * (0.4 + rnd(i) * 0.6) + 2000) % 1080} r={2 + rnd(i) * 3} fill="#fff" opacity={0.3} />
		))}
	</g>
);

// ---------------------------------------------------------------- PE field
export const Field: React.FC<{f?: number; scroll?: number}> = ({f = 0, scroll = 0}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={1700} fill={vert('#6cc3ff', '#e0f4ff')} />
		<g filter={blurId(3)} opacity={0.95}>
			<rect x={-200} y={380} width={1300} height={320} fill={horiz('#e9b872', '#c98d5a')} />
			<path d="M-240,380 L1140,380 L1100,320 L-200,320Z" fill="#b5524a" />
			{Array.from({length: 10}).map((_, i) => (
				<rect key={i} x={-150 + i * 125} y={440} width={70} height={90} fill="#bfe3ff" />
			))}
			{[1300, 1600, 1900, -500].map((x, i) => (
				<g key={x} transform={`translate(${x - scroll * 0.2},700) scale(${0.9 + (i % 2) * 0.2})`}>
					<StreetTree x={0} y={0} />
				</g>
			))}
		</g>
		<rect x={X0} y={700} width={WW} height={1200} fill={vert('#6fc25a', '#3f8f3a')} />
		<path d={`M${X0},800 L${X0 + WW},800`} stroke="#fff" strokeWidth={8} opacity={0.85} />
		<path d={`M${X0},960 L${X0 + WW},960`} stroke="#fff" strokeWidth={10} opacity={0.85} />
		<rect x={X0} y={810} width={WW} height={140} fill="#c9573a" opacity={0.85} />
		<path d={`M${X0},880 L${X0 + WW},880`} stroke="#fff" strokeWidth={5} opacity={0.8} strokeDasharray="1 0" />
		{Array.from({length: 40}).map((_, i) => (
			<path key={i} d={`M${-1400 + i * 120 - (scroll % 120)},${1000 + (i % 3) * 20} l6,-18 l6,18`} stroke="#2f7a2a" strokeWidth={3} fill="none" />
		))}
	</g>
);

// ---------------------------------------------------------------- TV
/** A TV news frame: content children drawn inside a 1920x1080 screen scaled to fit. */
export const NewsFrame: React.FC<{f: number; title: string; country?: string; c?: string; children?: React.ReactNode}> = ({f, title, country, c = '#e63946', children}) => (
	<g>
		{children}
		<rect x={60} y={860} width={1800} height={110} rx={12} fill={horiz(c, shade(c, 0.2))} stroke={INK} strokeWidth={4} />
		<rect x={60} y={860} width={260} height={110} rx={12} fill={lit('#ffffff')} stroke={INK} strokeWidth={4} />
		<text x={190} y={932} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={50} fill={c}>
			{country ?? 'LIVE'}
		</text>
		<text x={350} y={934} fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={54} fill="#fff">
			{title}
		</text>
		<g transform="translate(1760,110)">
			<rect x={-90} y={-36} width={180} height={72} rx={12} fill="#e63946" stroke={INK} strokeWidth={4} />
			<circle cx={-52} cy={0} r={12} fill="#fff" opacity={Math.floor(f / 15) % 2 ? 1 : 0.3} />
			<text x={14} y={16} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={42} fill="#fff">
				LIVE
			</text>
		</g>
	</g>
);

/** A shiny CRT/flat TV with content clipped inside. origin = screen centre. */
export const TVSet: React.FC<{w: number; h: number; children?: React.ReactNode; id: string}> = ({w, h, children, id}) => (
	<g>
		<rect x={-w / 2 - 26} y={-h / 2 - 26} width={w + 52} height={h + 52} rx={28} fill={lit('#2b2d40')} stroke={INK} strokeWidth={6} filter="url(#drop)" />
		<clipPath id={id}>
			<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} />
		</clipPath>
		<g clipPath={`url(#${id})`}>
			<g transform={`translate(${-w / 2},${-h / 2}) scale(${w / 1920},${h / 1080})`}>{children}</g>
			<path d={`M${-w / 2},${-h / 2} L${w * 0.1},${-h / 2} L${-w / 2},${h * 0.3}Z`} fill="#fff" opacity={0.1} />
		</g>
	</g>
);

/** Ocean seen from the air + island. */
export const OceanIsland: React.FC<{f?: number; scroll?: number}> = ({f = 0, scroll = 0}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={1400} fill={vert('#5fb4ff', '#d8f1ff')} />
		<rect x={X0} y={560} width={WW} height={1200} fill={vert('#3aa0e0', '#1a5fa0')} />
		{Array.from({length: 40}).map((_, i) => (
			<path key={i} d={`M${((i * 230 - scroll * 0.5 - f * 0.5) % 4800 + 4800) % 4800 - 1400},${620 + (i % 8) * 60} q20,-8 40,0`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5} />
		))}
		<g transform={`translate(${1100 - scroll * 0.3},600)`}>
			<path d="M-420,0 Q-300,-140 -140,-210 Q0,-280 120,-190 Q260,-120 420,0 Z" fill={vert('#6aa84f', '#3f7a3a')} stroke={line('#4f8a4a')} strokeWidth={5} />
			<path d="M-160,-200 Q-60,-150 -40,-60 M60,-210 Q40,-120 100,-40" stroke="#3c6e3a" strokeWidth={6} fill="none" opacity={0.6} />
			<ellipse cx={0} cy={0} rx={440} ry={22} fill="#e8d7a8" opacity={0.8} />
		</g>
		<g filter={blurId(8)} opacity={0.8}>
			{[0, 1, 2].map((i) => (
				<ellipse key={i} cx={((i * 900 - scroll * 1.4) % 3600 + 3600) % 3600 - 900} cy={200 + i * 120} rx={280} ry={70} fill="#fff" />
			))}
		</g>
	</g>
);

export {Desk, Table};
