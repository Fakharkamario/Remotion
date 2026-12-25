// Shaded props. Each prop is drawn around its local origin (usually bottom-centre) and lit from the top-left.
import React from 'react';
import {ball, glow, horiz, line, lit, light, shade, SOFT, vert} from './paint';
import {INK, SCRIPT_FONTS} from './Fx';

const OL = 4;

export const Shadow: React.FC<{x?: number; y?: number; rx: number; ry?: number; o?: number}> = ({x = 0, y = 0, rx, ry, o = 1}) => <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx * 0.2} fill={SOFT()} opacity={o} />;

/** Smartphone held upright; screen colour optional; origin = centre. */
export const Phone: React.FC<{s?: number; rot?: number; screen?: string; children?: React.ReactNode}> = ({s = 1, rot = 0, screen = '#7fd1ff', children}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<rect x={-26} y={-48} width={52} height={96} rx={10} fill={lit('#2b2d40')} stroke={INK} strokeWidth={OL} />
		<rect x={-21} y={-41} width={42} height={80} rx={6} fill={vert(light(screen, 0.15), shade(screen, 0.1))} />
		<path d="M-21,-41 L10,-41 L-21,10 Z" fill="#fff" opacity={0.18} />
		{children}
	</g>
);

/** Planet earth with drifting continents; rot = longitude scroll. */
export const Globe: React.FC<{r?: number; rot?: number; glowA?: number}> = ({r = 200, rot = 0, glowA = 0.5}) => {
	const id = `globeclip${r}`;
	const lands = [
		'M-60,-120 q60,-40 120,-10 q30,40 -10,70 q-30,10 -40,50 q-40,20 -60,-20 q-30,-50 -10,-90z',
		'M40,10 q50,-20 80,20 q10,60 -30,100 q-40,10 -50,-40 q-20,-40 0,-80z',
		'M-150,-30 q40,-20 70,10 q0,40 -30,60 q-40,0 -40,-70z',
		'M-90,60 q30,-10 50,20 q10,40 -20,60 q-30,-10 -30,-80z',
	];
	const off = ((rot % 600) + 600) % 600;
	return (
		<g>
			{glowA > 0 ? <circle r={r * 1.45} fill={glow('#7fd8ff', glowA)} /> : null}
			<clipPath id={id}>
				<circle r={r} />
			</clipPath>
			<circle r={r} fill={ball('#2f8fe0')} />
			<g clipPath={`url(#${id})`}>
				{[-600, 0, 600].map((o) => (
					<g key={o} transform={`translate(${o - off + 300},0) scale(${r / 200})`}>
						{lands.map((d, i) => (
							<path key={i} d={d} transform={`translate(${(i - 1.5) * 150},${(i % 2) * 40 - 20})`} fill={lit('#5cc96b')} stroke={line('#5cc96b')} strokeWidth={3} />
						))}
					</g>
				))}
				<circle cx={r * 0.35} cy={r * 0.3} r={r * 1.05} fill="none" stroke="#06122e" strokeWidth={r * 0.55} opacity={0.32} />
			</g>
			<circle r={r} fill="none" stroke="#123a6b" strokeWidth={5} />
			<ellipse cx={-r * 0.38} cy={-r * 0.45} rx={r * 0.28} ry={r * 0.14} fill="#fff" opacity={0.35} transform={`rotate(-35 ${-r * 0.38} ${-r * 0.45})`} />
		</g>
	);
};

/** A hardback book, standing on the ground (origin bottom-left). */
export const Book: React.FC<{w?: number; h?: number; c: string; title?: string}> = ({w = 46, h = 200, c, title}) => (
	<g>
		<rect x={0} y={-h} width={w} height={h} rx={5} fill={horiz(light(c, 0.1), shade(c, 0.18))} stroke={line(c)} strokeWidth={OL} />
		<rect x={4} y={-h + 18} width={w - 8} height={8} fill={light(c, 0.3)} opacity={0.7} />
		<rect x={4} y={-28} width={w - 8} height={8} fill={light(c, 0.3)} opacity={0.7} />
		{title ? (
			<text transform={`translate(${w / 2 + 8},${-h / 2}) rotate(-90)`} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={w * 0.5} fill={light(c, 0.4)}>
				{title}
			</text>
		) : null}
	</g>
);

/** Book lying flat (origin bottom-centre). */
export const FlatBook: React.FC<{w?: number; h?: number; c: string}> = ({w = 200, h = 34, c}) => (
	<g>
		<rect x={-w / 2 + 6} y={-h + 4} width={w - 12} height={h - 10} fill="#fbf4e2" stroke={line('#e6d6b0')} strokeWidth={3} />
		<path d={`M${-w / 2 + 10},${-h + 12} L${w / 2 - 10},${-h + 12} M${-w / 2 + 10},${-h + 18} L${w / 2 - 10},${-h + 18}`} stroke="#e3d4b3" strokeWidth={2} />
		<rect x={-w / 2} y={-h} width={w} height={8} rx={3} fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
		<rect x={-w / 2} y={-8} width={w} height={8} rx={3} fill={lit(shade(c, 0.05))} stroke={line(c)} strokeWidth={OL} />
		<rect x={-w / 2} y={-h} width={12} height={h} rx={4} fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
	</g>
);

export const Bacon: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<path d="M-110,0 C-70,-40 -40,30 0,0 C40,-30 70,40 110,0 L110,34 C70,74 40,4 0,34 C-40,64 -70,-6 -110,34 Z" fill={lit('#e8604c')} stroke={line('#e8604c')} strokeWidth={OL} />
		<path d="M-108,12 C-70,-26 -40,44 0,12 C40,-18 70,52 108,12" stroke="#ffd9c7" strokeWidth={8} fill="none" opacity={0.9} />
		<path d="M-108,26 C-70,-12 -40,58 0,26 C40,-4 70,66 108,26" stroke="#ffe7da" strokeWidth={4} fill="none" opacity={0.6} />
	</g>
);

export const Candle: React.FC<{f: number; h?: number; c?: string}> = ({f, h = 90, c = '#fff2d8'}) => {
	const fl = Math.sin(f * 0.6) * 2 + Math.sin(f * 1.7) * 1.2;
	return (
		<g>
			<circle cy={-h - 26} r={70} fill={glow('#ffbe55', 0.55)} />
			<rect x={-18} y={-h} width={36} height={h} rx={6} fill={horiz(light(c, 0.05), shade(c, 0.15))} stroke={line('#e0b980')} strokeWidth={OL} />
			<path d={`M-18,${-h + 4} q8,14 14,2 q6,18 14,4`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.7} />
			<path d={`M0,${-h} L0,${-h - 10}`} stroke={INK} strokeWidth={3} />
			<path d={`M0,${-h - 46 + fl} Q${12 + fl},${-h - 18} 0,${-h - 8} Q${-12 + fl},${-h - 18} 0,${-h - 46 + fl}Z`} fill={vert('#fff6b0', '#ff8a1f')} stroke="#e8661f" strokeWidth={2} />
		</g>
	);
};

export const Mug: React.FC<{f?: number; c?: string; steam?: boolean}> = ({f = 0, c = '#e76f51', steam = true}) => (
	<g>
		{steam
			? [0, 1].map((i) => (
					<path key={i} d={`M${-10 + i * 20},-80 q-12,-20 0,-40 q12,-20 0,-40`} transform={`translate(0,${-((f * 0.8 + i * 20) % 40)})`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.45} />
				))
			: null}
		<path d="M30,-60 q34,0 30,24 q-4,22 -30,16" stroke={line(c)} strokeWidth={14} fill="none" />
		<path d="M30,-60 q34,0 30,24 q-4,22 -30,16" stroke={c} strokeWidth={7} fill="none" />
		<path d="M-34,-76 L34,-76 L30,-6 Q0,6 -30,-6 Z" fill={horiz(light(c, 0.1), shade(c, 0.2))} stroke={line(c)} strokeWidth={OL} />
		<ellipse cx={0} cy={-76} rx={34} ry={9} fill="#6b3b1f" stroke={line(c)} strokeWidth={OL} />
	</g>
);

/** A cute ant (side view), origin = belly bottom. */
export const Ant: React.FC<{f?: number; s?: number; walk?: boolean}> = ({f = 0, s = 1, walk = true}) => {
	const w = walk ? Math.sin(f * 0.8) * 12 : 0;
	return (
		<g transform={`scale(${s})`}>
			{[-28, 0, 28].map((x, i) => (
				<path key={x} d={`M${x},-20 L${x + (i % 2 ? w : -w) - 10},4`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
			))}
			<ellipse cx={-48} cy={-30} rx={30} ry={22} fill={ball('#3a2a3a')} stroke={INK} strokeWidth={OL} />
			<ellipse cx={0} cy={-28} rx={16} ry={14} fill={ball('#3a2a3a')} stroke={INK} strokeWidth={OL} />
			<circle cx={34} cy={-36} r={20} fill={ball('#3a2a3a')} stroke={INK} strokeWidth={OL} />
			<path d="M40,-54 q8,-26 26,-30 M30,-54 q0,-26 12,-34" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
			<circle cx={42} cy={-40} r={7} fill="#fff" />
			<circle cx={44} cy={-40} r={4} fill={INK} />
			<circle cx={45} cy={-42} r={1.6} fill="#fff" />
			<path d="M40,-26 q6,4 12,0" stroke="#fff" strokeWidth={2.5} fill="none" opacity={0.8} />
		</g>
	);
};

/** Compass rose; n = rotation of the needle; origin centre. */
export const Compass: React.FC<{r?: number; needle?: number; labels?: boolean}> = ({r = 160, needle = 0, labels = true}) => (
	<g>
		<circle r={r + 18} fill={lit('#d9a441')} stroke={line('#d9a441')} strokeWidth={6} />
		<circle r={r} fill={ball('#fdf6e3')} stroke={line('#d9a441')} strokeWidth={4} />
		{Array.from({length: 32}).map((_, i) => {
			const a = (i * Math.PI) / 16;
			const r0 = i % 4 === 0 ? r * 0.82 : r * 0.9;
			return <path key={i} d={`M${Math.sin(a) * r0},${-Math.cos(a) * r0} L${Math.sin(a) * r * 0.97},${-Math.cos(a) * r * 0.97}`} stroke="#8a6a3a" strokeWidth={i % 4 === 0 ? 4 : 2} />;
		})}
		{labels
			? ['N', 'E', 'S', 'W'].map((t, i) => (
					<text key={t} x={Math.sin((i * Math.PI) / 2) * r * 0.66} y={-Math.cos((i * Math.PI) / 2) * r * 0.66 + r * 0.09} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={r * 0.26} fill={i === 0 ? '#d62828' : '#3b2a20'}>
						{t}
					</text>
				))
			: null}
		<g transform={`rotate(${needle})`}>
			<path d={`M0,${-r * 0.72} L${r * 0.1},0 L0,${r * 0.12} L${-r * 0.1},0 Z`} fill={horiz('#ff6b5b', '#b81d24')} stroke={INK} strokeWidth={3} />
			<path d={`M0,${r * 0.72} L${r * 0.1},0 L0,${-r * 0.12} L${-r * 0.1},0 Z`} fill={horiz('#e8eef8', '#8b97ad')} stroke={INK} strokeWidth={3} />
		</g>
		<circle r={r * 0.07} fill={ball('#d9a441')} stroke={INK} strokeWidth={3} />
		<ellipse cx={-r * 0.35} cy={-r * 0.5} rx={r * 0.4} ry={r * 0.16} fill="#fff" opacity={0.35} transform={`rotate(-30 ${-r * 0.35} ${-r * 0.5})`} />
	</g>
);

/** Plate with food (naan or dessert). origin = plate centre. */
export const Plate: React.FC<{food?: 'naan' | 'dessert' | 'curry' | 'none'; s?: number}> = ({food = 'naan', s = 1}) => (
	<g transform={`scale(${s})`}>
		<ellipse cx={0} cy={6} rx={96} ry={26} fill="#1a0f30" opacity={0.18} />
		<ellipse cx={0} cy={0} rx={92} ry={26} fill={vert('#ffffff', '#cdd3e3')} stroke={line('#cdd3e3')} strokeWidth={OL} />
		<ellipse cx={0} cy={-2} rx={66} ry={16} fill="#eef1f8" />
		{food === 'naan' ? (
			<g>
				<path d="M-70,-6 Q-60,-44 0,-46 Q64,-44 72,-8 Q40,10 0,8 Q-44,10 -70,-6Z" fill={lit('#f2c27a')} stroke={line('#d99a4a')} strokeWidth={OL} />
				{[[-30, -22], [10, -32], [34, -14], [-6, -10], [-44, -12]].map(([x, y], i) => (
					<ellipse key={i} cx={x} cy={y} rx={9} ry={5} fill="#a8622a" opacity={0.75} />
				))}
				<path d="M-46,-34 Q0,-46 40,-36" stroke="#fff3cf" strokeWidth={5} fill="none" opacity={0.7} />
			</g>
		) : food === 'dessert' ? (
			<g>
				{[[-30, -14], [24, -16], [-2, -30]].map(([x, y], i) => (
					<g key={i}>
						<circle cx={x} cy={y} r={24} fill={ball('#b3541e')} stroke={line('#b3541e')} strokeWidth={OL} />
						<ellipse cx={x - 8} cy={y - 10} rx={8} ry={4} fill="#fff" opacity={0.6} />
					</g>
				))}
				<path d="M-60,-2 Q0,12 60,-2" stroke="#e6a03a" strokeWidth={6} fill="none" opacity={0.8} />
			</g>
		) : food === 'curry' ? (
			<g>
				<ellipse cx={0} cy={-6} rx={58} ry={14} fill={lit('#e07a1f')} stroke={line('#e07a1f')} strokeWidth={3} />
				<circle cx={-16} cy={-8} r={5} fill="#5cb85c" />
				<circle cx={14} cy={-6} r={5} fill="#5cb85c" />
			</g>
		) : null}
	</g>
);

/** A clay tablet with incised "Linear-A-like" glyphs (invented, not real signs). glow = reading glow. */
export const Tablet: React.FC<{w?: number; h?: number; glowA?: number; reveal?: number}> = ({w = 420, h = 300, glowA = 0, reveal = 0}) => {
	const glyphs = ['M0,-14 L0,14 M-10,-4 L10,-4', 'M-10,14 L0,-14 L10,14 M-6,4 L6,4', 'M-10,-14 L10,-14 L0,14 Z', 'M-10,-10 Q0,-20 10,-10 L10,14 M-10,-10 L-10,14', 'M0,-14 A10,10 0 1 1 0,6 M0,6 L0,16', 'M-12,0 L12,0 M0,-14 L0,14 M-8,-10 L8,10', 'M-10,14 L-10,-14 L10,-4 L-10,6', 'M-10,-14 L10,14 M10,-14 L-10,14 M-12,0 L12,0'];
	const rows = 5, cols = 9;
	return (
		<g>
			{glowA > 0 ? <ellipse rx={w * 0.9} ry={h * 0.9} fill={glow('#ffd36b', glowA)} /> : null}
			<path d={`M${-w / 2 + 20},${-h / 2} Q0,${-h / 2 - 14} ${w / 2 - 14},${-h / 2 + 6} Q${w / 2 + 8},0 ${w / 2 - 6},${h / 2 - 20} Q${w / 4},${h / 2 + 10} ${-w / 2 + 10},${h / 2 - 6} Q${-w / 2 - 10},0 ${-w / 2 + 20},${-h / 2}Z`} fill={lit('#b87a4b')} stroke={line('#b87a4b')} strokeWidth={6} />
			<path d={`M${w / 2 - 70},${-h / 2 + 2} L${w / 2 - 40},${-h / 2 + 50} L${w / 2 - 6},${-h / 2 + 64}`} stroke={shade('#b87a4b', 0.25)} strokeWidth={4} fill="none" />
			{Array.from({length: rows}).map((_, r) => (
				<g key={r}>
					<path d={`M${-w / 2 + 34},${-h / 2 + 52 + r * 50} L${w / 2 - 34},${-h / 2 + 52 + r * 50}`} stroke={shade('#b87a4b', 0.2)} strokeWidth={2} opacity={0.6} />
					{Array.from({length: cols}).map((_, c) => {
						const i = r * cols + c;
						const on = reveal > 0 && i / (rows * cols) < reveal;
						return (
							<path key={c} d={glyphs[(i * 7 + r) % glyphs.length]} transform={`translate(${-w / 2 + 52 + c * ((w - 104) / (cols - 1))},${-h / 2 + 30 + r * 50}) scale(0.9)`} stroke={on ? '#ffe680' : shade('#b87a4b', 0.32)} strokeWidth={on ? 5 : 4} fill="none" strokeLinecap="round" strokeLinejoin="round" filter={on ? 'url(#bloom)' : undefined} />
						);
					})}
				</g>
			))}
			<ellipse cx={-w * 0.25} cy={-h * 0.3} rx={w * 0.22} ry={h * 0.08} fill="#fff" opacity={0.14} />
		</g>
	);
};

/** Handheld mic, origin = grip. */
export const Mic: React.FC<{c?: string; flag?: string}> = ({c = '#2b2d40', flag}) => (
	<g transform="rotate(-20)">
		<rect x={-8} y={-10} width={16} height={70} rx={6} fill={horiz('#55596e', '#1d1f2c')} stroke={INK} strokeWidth={3} />
		{flag ? <rect x={-20} y={-28} width={40} height={26} rx={4} fill={lit(flag)} stroke={INK} strokeWidth={3} /> : null}
		<circle cy={-42} r={22} fill={ball('#9aa3b8')} stroke={INK} strokeWidth={3.5} />
		<path d="M-14,-52 L14,-52 M-18,-42 L18,-42 M-14,-32 L14,-32" stroke={c} strokeWidth={2} opacity={0.5} />
	</g>
);

/** TV camera on tripod, origin = floor. Facing -x (towards subject on the left) unless flipped. */
export const TVCamera: React.FC<{f?: number; rec?: boolean}> = ({f = 0, rec = true}) => (
	<g>
		<Shadow rx={90} y={2} />
		<path d="M0,-170 L-60,0 M0,-170 L60,0 M0,-170 L0,0" stroke={INK} strokeWidth={9} strokeLinecap="round" />
		<path d="M0,-170 L-60,0 M0,-170 L60,0 M0,-170 L0,0" stroke="#5a5f75" strokeWidth={4} strokeLinecap="round" />
		<rect x={-70} y={-260} width={150} height={90} rx={14} fill={lit('#3a3f58')} stroke={INK} strokeWidth={OL} />
		<rect x={-130} y={-246} width={64} height={62} rx={10} fill={horiz('#20222e', '#4a4f66')} stroke={INK} strokeWidth={OL} />
		<ellipse cx={-130} cy={-215} rx={12} ry={30} fill={ball('#7fd1ff')} stroke={INK} strokeWidth={3} />
		<rect x={-40} y={-290} width={60} height={30} rx={6} fill={lit('#55596e')} stroke={INK} strokeWidth={3} />
		{rec ? <circle cx={60} cy={-246} r={8} fill="#ff3b3b" opacity={Math.floor(f / 12) % 2 ? 1 : 0.3} /> : null}
	</g>
);

/** Cat sitting (origin = floor), facing +x. mouth = 0..1 open, look = eye shift. */
export const Cat: React.FC<{f?: number; s?: number; mouth?: number; lookX?: number; expr?: 'calm' | 'smug' | 'wide' | 'sleep'; c?: string; tail?: number}> = ({f = 0, s = 1, mouth = 0, lookX = 0, expr = 'calm', c = '#f2a65a', tail}) => {
	const tl = tail ?? Math.sin(f / 14) * 14;
	const st = shade(c, 0.12);
	return (
		<g transform={`scale(${s})`}>
			<Shadow rx={110} y={2} />
			<path d={`M-70,-20 C-150,-20 ${-170 + tl},-90 ${-120 + tl},-150`} stroke={line(c)} strokeWidth={30} fill="none" strokeLinecap="round" />
			<path d={`M-70,-20 C-150,-20 ${-170 + tl},-90 ${-120 + tl},-150`} stroke={c} strokeWidth={21} fill="none" strokeLinecap="round" />
			<path d={`M-110,-38 C-140,-60 ${-160 + tl},-100 ${-122 + tl},-146`} stroke={st} strokeWidth={6} fill="none" strokeDasharray="14 18" />
			<path d="M-90,0 C-110,-80 -60,-170 0,-170 C60,-170 90,-90 80,0 Z" fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
			<path d="M-40,-120 Q-60,-70 -50,-20 M-10,-130 Q-20,-80 -14,-30" stroke={st} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
			<ellipse cx={30} cy={-70} rx={36} ry={56} fill="#fff3e6" opacity={0.85} />
			<ellipse cx={-10} cy={-6} rx={30} ry={12} fill={ball(light(c, 0.05))} stroke={line(c)} strokeWidth={OL} />
			<ellipse cx={50} cy={-6} rx={30} ry={12} fill={ball(light(c, 0.05))} stroke={line(c)} strokeWidth={OL} />
			<g transform={`translate(20,-200)`}>
				<path d="M-62,-30 L-70,-96 L-18,-62 Z" fill={lit(c)} stroke={line(c)} strokeWidth={OL} strokeLinejoin="round" />
				<path d="M-58,-44 L-62,-82 L-32,-60 Z" fill="#ffb3b3" />
				<path d="M62,-30 L70,-96 L18,-62 Z" fill={lit(c)} stroke={line(c)} strokeWidth={OL} strokeLinejoin="round" />
				<path d="M58,-44 L62,-82 L32,-60 Z" fill="#ffb3b3" />
				<ellipse rx={84} ry={70} fill={ball(c)} stroke={line(c)} strokeWidth={OL} />
				<path d="M-20,-66 L-12,-40 M0,-70 L0,-42 M20,-66 L12,-40" stroke={st} strokeWidth={7} strokeLinecap="round" />
				<ellipse cx={0} cy={26} rx={44} ry={30} fill="#fff3e6" />
				{expr === 'sleep' ? (
					<>
						<path d="M-44,-2 q14,10 28,0 M16,-2 q14,10 28,0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
					</>
				) : (
					[-30, 30].map((x) => (
						<g key={x}>
							<ellipse cx={x} cy={-4} rx={expr === 'wide' ? 21 : 18} ry={expr === 'smug' ? 9 : expr === 'wide' ? 24 : 20} fill="#d7f27a" stroke={INK} strokeWidth={4} />
							<ellipse cx={x + lookX} cy={-4} rx={expr === 'wide' ? 9 : 5} ry={expr === 'smug' ? 8 : 17} fill={INK} />
							<circle cx={x + lookX + 5} cy={-12} r={4} fill="#fff" />
							{expr === 'smug' ? <path d={`M${x - 22},-10 L${x + 22},-10`} stroke={line(c)} strokeWidth={6} /> : null}
						</g>
					))
				)}
				<path d="M-8,18 L8,18 L0,28 Z" fill="#ff8fa3" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
				{mouth > 0.05 ? (
					<path d={`M-14,30 Q0,${36 + mouth * 26} 14,30 Q0,${34} -14,30Z`} fill="#7a1f2b" stroke={INK} strokeWidth={3.5} />
				) : (
					<path d="M0,28 q-8,10 -16,2 M0,28 q8,10 16,2" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
				)}
				<path d="M-40,20 L-96,10 M-40,28 L-96,34 M40,20 L96,10 M40,28 L96,34" stroke="#fff" strokeWidth={3} opacity={0.9} />
				<path d="M-58,-40 A70,60 0 0 1 -10,-64" stroke="#fff" strokeWidth={5} fill="none" opacity={0.35} strokeLinecap="round" />
			</g>
		</g>
	);
};

/** Sheep, origin = floor, facing +x. */
export const Sheep: React.FC<{f?: number; s?: number}> = ({f = 0, s = 1}) => {
	const b = Math.sin(f / 10) * 2;
	return (
		<g transform={`scale(${s})`}>
			<Shadow rx={90} y={2} />
			{[-50, -20, 30, 56].map((x, i) => (
				<rect key={x} x={x - 7} y={-56} width={14} height={56} rx={6} fill={horiz('#4a3f4f', '#211a28')} stroke={INK} strokeWidth={3} transform={`rotate(${i % 2 ? b : -b} ${x} -56)`} />
			))}
			{[[-60, -90, 36], [-20, -110, 42], [24, -104, 40], [54, -86, 32], [-30, -70, 40], [20, -70, 40]].map(([x, y, r], i) => (
				<circle key={i} cx={x} cy={y} r={r} fill={ball('#f6f2ea')} stroke={line('#d9d2c6')} strokeWidth={OL} />
			))}
			<g transform={`translate(92,${-108 + b})`}>
				<ellipse rx={30} ry={38} fill={ball('#3a2f40')} stroke={INK} strokeWidth={OL} />
				<ellipse cx={-28} cy={-10} rx={16} ry={8} fill={lit('#3a2f40')} stroke={INK} strokeWidth={3} transform="rotate(-20 -28 -10)" />
				<circle cx={8} cy={-8} r={7} fill="#fff" />
				<circle cx={10} cy={-8} r={4} fill={INK} />
				<circle cx={-4} cy={-34} r={18} fill={ball('#f6f2ea')} stroke={line('#d9d2c6')} strokeWidth={3} />
			</g>
		</g>
	);
};

/** Clay jar (amphora), origin = floor. */
export const Jar: React.FC<{s?: number; c?: string}> = ({s = 1, c = '#c9733f'}) => (
	<g transform={`scale(${s})`}>
		<Shadow rx={50} y={2} />
		<path d="M-22,-150 L22,-150 L20,-128 Q64,-110 56,-56 Q48,-6 0,0 Q-48,-6 -56,-56 Q-64,-110 -20,-128 Z" fill={horiz(light(c, 0.1), shade(c, 0.25))} stroke={line(c)} strokeWidth={OL} />
		<path d="M-50,-80 Q0,-66 50,-80" stroke={shade(c, 0.25)} strokeWidth={6} fill="none" />
		<path d="M-20,-128 Q-48,-130 -40,-100 M20,-128 Q48,-130 40,-100" stroke={line(c)} strokeWidth={6} fill="none" />
		<ellipse cx={-26} cy={-90} rx={8} ry={26} fill="#fff" opacity={0.25} />
	</g>
);

/** Toothbrush (for the bus joke). */
export const Toothbrush: React.FC = () => (
	<g transform="rotate(-30)">
		<rect x={-6} y={-90} width={12} height={110} rx={6} fill={lit('#45c4b0')} stroke={INK} strokeWidth={3} />
		<rect x={-10} y={-120} width={20} height={36} rx={4} fill="#fff" stroke={INK} strokeWidth={3} />
	</g>
);

/** Simple wooden table seen from the front; origin = floor centre. */
export const Table: React.FC<{w?: number; h?: number; c?: string; cloth?: string}> = ({w = 420, h = 150, c = '#a5683a', cloth}) => (
	<g>
		<Shadow rx={w * 0.55} y={2} o={0.8} />
		<rect x={-w / 2 + 24} y={-h} width={20} height={h} fill={horiz(light(c, 0.05), shade(c, 0.25))} stroke={line(c)} strokeWidth={OL} />
		<rect x={w / 2 - 44} y={-h} width={20} height={h} fill={horiz(light(c, 0.05), shade(c, 0.25))} stroke={line(c)} strokeWidth={OL} />
		<rect x={-w / 2} y={-h - 26} width={w} height={30} rx={8} fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
		{cloth ? <path d={`M${-w / 2 - 6},${-h - 28} L${w / 2 + 6},${-h - 28} L${w / 2 + 10},${-h + 40} Q0,${-h + 54} ${-w / 2 - 10},${-h + 40} Z`} fill={vert(light(cloth, 0.08), shade(cloth, 0.15))} stroke={line(cloth)} strokeWidth={OL} /> : null}
		<rect x={-w / 2 + 10} y={-h - 24} width={w - 20} height={6} rx={3} fill="#fff" opacity={0.25} />
	</g>
);

/** School desk + chair, origin = floor centre (desk). */
export const Desk: React.FC<{c?: string}> = ({c = '#d9a066'}) => (
	<g>
		<Shadow rx={150} y={2} o={0.7} />
		<path d="M-110,0 L-100,-120 M110,0 L100,-120" stroke={INK} strokeWidth={12} strokeLinecap="round" />
		<path d="M-110,0 L-100,-120 M110,0 L100,-120" stroke="#7c8597" strokeWidth={6} strokeLinecap="round" />
		<rect x={-130} y={-142} width={260} height={26} rx={7} fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
		<rect x={-120} y={-118} width={240} height={36} rx={4} fill={lit('#8b93a6')} stroke={INK} strokeWidth={3} />
	</g>
);

/** Bus seat (side view), origin = floor; seat surface at y=-120 at x ~ -10..60. */
export const BusSeat: React.FC<{c?: string}> = ({c = '#2f6fe0'}) => (
	<g>
		<path d="M0,0 L0,-100" stroke="#7c8597" strokeWidth={14} />
		<rect x={-30} y={-132} width={110} height={30} rx={12} fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
		<rect x={-54} y={-300} width={36} height={190} rx={16} fill={horiz(light(c, 0.1), shade(c, 0.2))} stroke={line(c)} strokeWidth={OL} />
		<path d="M-44,-280 L-28,-280 M-44,-250 L-28,-250 M-44,-220 L-28,-220" stroke={light(c, 0.2)} strokeWidth={4} opacity={0.6} />
		<rect x={-58} y={-320} width={44} height={30} rx={10} fill={lit('#dfe6f2')} stroke={line('#9aa3b8')} strokeWidth={3} />
	</g>
);

/** A whistle "sound wave" glyph line used for Silbo Gomero. */
export const WhistleWave: React.FC<{f: number; x: number; y: number; len?: number; k?: number; flip?: boolean; c?: string}> = ({f, x, y, len = 500, k = 1, flip, c = '#ffe680'}) => {
	if (k <= 0.01) return null;
	const pts: string[] = [];
	for (let i = 0; i <= 60; i++) {
		const t = i / 60;
		const xx = t * len * k;
		const yy = Math.sin(t * 18 - f * 0.5) * 30 * Math.sin(t * Math.PI) + Math.sin(t * 5 + f * 0.1) * 26;
		pts.push(`${xx},${yy}`);
	}
	return (
		<g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`}>
			<polyline points={pts.join(' ')} fill="none" stroke={c} strokeWidth={14} strokeLinecap="round" opacity={0.35} filter="url(#blur5)" />
			<polyline points={pts.join(' ')} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
		</g>
	);
};

/** Bar chart column (origin bottom-centre). */
export const Bar: React.FC<{h: number; w?: number; c: string; label?: string; value?: string}> = ({h, w = 150, c, label, value}) => (
	<g>
		<rect x={-w / 2} y={-h} width={w} height={h} rx={16} fill={horiz(light(c, 0.1), shade(c, 0.2))} stroke={line(c)} strokeWidth={5} />
		<rect x={-w / 2 + 10} y={-h + 8} width={18} height={Math.max(0, h - 20)} rx={9} fill="#fff" opacity={0.3} />
		{value ? (
			<text x={0} y={-h - 22} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke">
				{value}
			</text>
		) : null}
		{label ? (
			<text x={0} y={60} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">
				{label}
			</text>
		) : null}
	</g>
);

/** Newspaper / sign panel with text in any script. origin = centre. */
export const SignBoard: React.FC<{w: number; h: number; c: string; text: string; size?: number; tc?: string; neon?: boolean; rtl?: boolean}> = ({w, h, c, text, size = 54, tc = '#fff', neon, rtl}) => (
	<g>
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
		<rect x={-w / 2 + 8} y={-h / 2 + 6} width={w - 16} height={h * 0.25} rx={8} fill="#fff" opacity={0.18} />
		<text x={0} y={size * 0.35} textAnchor="middle" fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={size} fill={tc} direction={rtl ? 'rtl' : undefined} filter={neon ? 'url(#bloom)' : undefined}>
			{text}
		</text>
	</g>
);

/** Little suitcase. */
export const Suitcase: React.FC<{c?: string}> = ({c = '#e76f51'}) => (
	<g>
		<Shadow rx={70} y={2} />
		<path d="M-24,-130 L-24,-150 L24,-150 L24,-130" stroke={INK} strokeWidth={8} fill="none" />
		<rect x={-60} y={-130} width={120} height={124} rx={16} fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
		<path d="M-30,-128 L-30,-8 M30,-128 L30,-8" stroke={shade(c, 0.2)} strokeWidth={6} />
		<circle cx={-40} cy={0} r={8} fill={INK} />
		<circle cx={40} cy={0} r={8} fill={INK} />
	</g>
);

/** Airliner side view, origin centre, facing +x. */
export const Plane: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M-40,10 L-120,90 L-60,90 L40,14 Z" fill={lit('#c9d3e6')} stroke={INK} strokeWidth={OL} />
		<path d="M-250,-10 L-300,-90 L-250,-90 L-190,-14 Z" fill={lit('#e63946')} stroke={INK} strokeWidth={OL} />
		<path d="M-280,-14 Q-280,-40 -220,-40 L220,-40 Q300,-36 310,0 Q300,30 220,34 L-220,34 Q-280,30 -280,-14Z" fill={vert('#ffffff', '#b9c4d8')} stroke={INK} strokeWidth={OL} />
		<path d="M-270,6 L290,6" stroke="#e63946" strokeWidth={8} />
		{Array.from({length: 12}).map((_, i) => (
			<rect key={i} x={-170 + i * 32} y={-24} width={16} height={18} rx={6} fill={vert('#7fd1ff', '#2f6fe0')} />
		))}
		<path d="M250,-30 Q290,-26 300,-6 L262,-6 Z" fill={vert('#7fd1ff', '#2f6fe0')} stroke={INK} strokeWidth={3} />
		<path d="M-20,-20 L-100,-80 L-60,-80 L30,-22 Z" fill={lit('#aab6cc')} stroke={INK} strokeWidth={3} opacity={0.9} />
	</g>
);

/** Waveform recorder (old tape recorder with reels). */
export const Recorder: React.FC<{f?: number; on?: boolean}> = ({f = 0, on = true}) => (
	<g>
		<Shadow rx={110} y={2} />
		<rect x={-100} y={-110} width={200} height={110} rx={14} fill={lit('#3a3f58')} stroke={INK} strokeWidth={OL} />
		{[-46, 46].map((x) => (
			<g key={x} transform={`translate(${x},-62) rotate(${on ? f * 6 : 0})`}>
				<circle r={30} fill={ball('#d9dde8')} stroke={INK} strokeWidth={3} />
				<path d="M0,-24 L0,24 M-24,0 L24,0" stroke="#55596e" strokeWidth={5} />
				<circle r={8} fill={INK} />
			</g>
		))}
		<circle cx={80} cy={-96} r={7} fill="#ff3b3b" opacity={on && Math.floor(f / 12) % 2 ? 1 : 0.35} />
	</g>
);

/** Framed photo on a wall. */
export const Frame: React.FC<{w: number; h: number; c?: string; inner?: string; children?: React.ReactNode}> = ({w, h, c = '#a5683a', inner = '#bfe3ff', children}) => (
	<g>
		<rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={6} fill="#1a0f30" opacity={0.2} />
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
		<rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} fill={vert(inner, shade(inner, 0.1))} />
		{children}
	</g>
);

/** Potted plant. */
export const Plant: React.FC<{f?: number; s?: number}> = ({f = 0, s = 1}) => (
	<g transform={`scale(${s})`}>
		<Shadow rx={60} y={2} />
		{[-50, -20, 10, 40, 60].map((a, i) => (
			<path key={i} d={`M0,-70 Q${a * 0.8},${-150 - i * 8} ${a * 1.6 + Math.sin(f / 30 + i) * 4},${-200 - (i % 2) * 40}`} stroke={line('#4caf50')} strokeWidth={22} fill="none" strokeLinecap="round" />
		))}
		{[-50, -20, 10, 40, 60].map((a, i) => (
			<path key={i} d={`M0,-70 Q${a * 0.8},${-150 - i * 8} ${a * 1.6 + Math.sin(f / 30 + i) * 4},${-200 - (i % 2) * 40}`} stroke={i % 2 ? '#5cc96b' : '#3fa34d'} strokeWidth={14} fill="none" strokeLinecap="round" />
		))}
		<path d="M-50,-80 L50,-80 L38,0 L-38,0 Z" fill={horiz('#ef8354', '#b84a22')} stroke={line('#ef8354')} strokeWidth={OL} />
	</g>
);
