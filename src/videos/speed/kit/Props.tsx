// Props for "choose your speed": the dial, clocks, milk, vehicles, food, nature, party.
import React from 'react';
import {ball, glow, horiz, light, line, lit, mix, shade, SOFT, vert} from '../../lang/kit/paint';
import {INK} from './Hero';

export const SPEEDS = ['0.01', '0.5', '1', '2', '10', '100'] as const;
export type Speed = (typeof SPEEDS)[number];
export const SPEED_C: Record<string, string> = {'0.01': '#5a8cff', '0.5': '#3ec1d5', '1': '#7bd36a', '2': '#ffb627', '10': '#b06bff', '100': '#ff4d5a'};
/** dial angle (deg) for a speed index 0..5 (0.01x far left, 100x far right) */
export const dialAngle = (i: number) => -120 + i * 48;
export const speedIdx = (s: string) => SPEEDS.indexOf(s as Speed);

/** The magic speed dial. `a` = pointer angle (deg, from dialAngle), `glowK` 0..1. */
export const Dial: React.FC<{a: number; s?: number; glowK?: number; f?: number; labels?: boolean; active?: string}> = ({a, s = 1, glowK = 0.5, f = 0, labels = true, active}) => {
	const R = 120;
	const ac = active ? SPEED_C[active] : '#ffd23f';
	return (
		<g transform={`scale(${s})`}>
			{glowK > 0 ? <circle r={R * 2.2} fill={glow(ac, 0.5 * glowK * (0.85 + 0.15 * Math.sin(f / 6)))} /> : null}
			<ellipse cy={R + 26} rx={R * 1.1} ry={18} fill={SOFT()} />
			{/* base */}
			<path d={`M${-R - 24},${R * 0.55} L${-R - 10},${R + 14} L${R + 10},${R + 14} L${R + 24},${R * 0.55}Z`} fill={lit('#3a3550')} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			<circle r={R + 18} fill={lit('#c9a46a')} stroke={INK} strokeWidth={6} />
			<circle r={R + 4} fill={ball('#2b2740')} stroke={shade('#c9a46a', 0.3)} strokeWidth={4} />
			{/* coloured arc segments */}
			{SPEEDS.map((sp, i) => {
				const a0 = dialAngle(i) - 22;
				const a1 = dialAngle(i) + 22;
				const p = (ang: number, r: number) => [Math.sin((ang * Math.PI) / 180) * r, -Math.cos((ang * Math.PI) / 180) * r];
				const [x0, y0] = p(a0, R - 6);
				const [x1, y1] = p(a1, R - 6);
				const [x2, y2] = p(a1, R - 30);
				const [x3, y3] = p(a0, R - 30);
				const on = active === sp;
				return (
					<g key={sp}>
						<path d={`M${x0},${y0} A${R - 6},${R - 6} 0 0,1 ${x1},${y1} L${x2},${y2} A${R - 30},${R - 30} 0 0,0 ${x3},${y3}Z`} fill={SPEED_C[sp]} opacity={on ? 1 : 0.55} stroke={INK} strokeWidth={2} />
						{labels ? (
							(() => {
								const [tx, ty] = p(dialAngle(i), R - 52);
								return (
									<text x={tx} y={ty + 8} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={sp.length > 3 ? 19 : 24} fill={on ? '#fff' : '#d8d4e8'}>
										{sp}x
									</text>
								);
							})()
						) : null}
					</g>
				);
			})}
			{/* pointer knob */}
			<g transform={`rotate(${a})`}>
				<path d={`M-9,0 L0,${-R + 8} L9,0Z`} fill="#fff6d0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
			</g>
			<circle r={30} fill={ball('#e63946')} stroke={INK} strokeWidth={5} />
			<circle cx={-9} cy={-10} r={8} fill="#fff" opacity={0.45} />
		</g>
	);
};

/** Twin-bell alarm clock. hh/mm = hands (hours 0..12, minutes 0..60). ring = shake amount. */
export const AlarmClock: React.FC<{hh?: number; mm?: number; s?: number; ring?: number; f?: number; c?: string}> = ({hh = 7, mm = 0, s = 1, ring = 0, f = 0, c = '#e63946'}) => {
	const sh = ring ? Math.sin(f * 2.6) * 6 * ring : 0;
	return (
		<g transform={`scale(${s}) rotate(${sh})`}>
			<ellipse cy={66} rx={60} ry={10} fill={SOFT()} />
			<path d="M-36,40 L-48,66 M36,40 L48,66" stroke={INK} strokeWidth={8} strokeLinecap="round" />
			<circle cx={-40} cy={-46} r={20} fill={ball('#ffd23f')} stroke={INK} strokeWidth={4} transform={`rotate(${sh * 2},-40,-46)`} />
			<circle cx={40} cy={-46} r={20} fill={ball('#ffd23f')} stroke={INK} strokeWidth={4} transform={`rotate(${-sh * 2},40,-46)`} />
			<circle r={58} fill={ball(c)} stroke={INK} strokeWidth={5} />
			<circle r={44} fill={ball('#fffdf5')} stroke={INK} strokeWidth={3} />
			{Array.from({length: 12}).map((_, i) => (
				<line key={i} x1={0} y1={-38} x2={0} y2={-33} stroke={INK} strokeWidth={3} transform={`rotate(${i * 30})`} />
			))}
			<line x1={0} y1={0} x2={0} y2={-22} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(hh % 12) * 30 + mm * 0.5})`} />
			<line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${mm * 6})`} />
			<circle r={5} fill={INK} />
			{ring > 0.3
				? [-1, 1].map((d) => (
						<g key={d} opacity={0.8}>
							<path d={`M${d * 80},-60 q${d * 14},14 0,28`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
							<path d={`M${d * 96},-70 q${d * 20},22 0,44`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
						</g>
					))
				: null}
		</g>
	);
};

/** Wall clock (big, for classrooms). spin = continuous hand speed. */
export const WallClock: React.FC<{hh?: number; mm?: number; s?: number; blur?: number}> = ({hh = 10, mm = 15, s = 1, blur = 0}) => (
	<g transform={`scale(${s})`}>
		<circle r={74} fill={ball('#f4f1ea')} stroke={INK} strokeWidth={7} />
		<circle r={74} fill="none" stroke="#c9c2b0" strokeWidth={3} />
		{Array.from({length: 12}).map((_, i) => (
			<line key={i} x1={0} y1={-62} x2={0} y2={i % 3 === 0 ? -50 : -55} stroke={INK} strokeWidth={i % 3 === 0 ? 5 : 3} transform={`rotate(${i * 30})`} />
		))}
		{blur > 0 ? <circle r={50} fill={INK} opacity={0.12 * blur} /> : null}
		<line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${(hh % 12) * 30 + mm * 0.5})`} />
		<line x1={0} y1={0} x2={0} y2={-54} stroke={INK} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${mm * 6})`} />
		<circle r={7} fill="#e63946" stroke={INK} strokeWidth={2} />
	</g>
);

export const StickyNote: React.FC<{text: string[]; s?: number; rot?: number; c?: string}> = ({text, s = 1, rot = -4, c = '#ffe66b'}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<rect x={-110} y={-100} width={220} height={210} fill="#1a0f30" opacity={0.18} transform="translate(8,10)" />
		<path d="M-110,-100 L110,-100 L110,80 L80,110 L-110,110Z" fill={vert(light(c, 0.06), c)} stroke={line(c)} strokeWidth={3} />
		<path d="M80,110 L80,80 L110,80Z" fill={shade(c, 0.18)} />
		<rect x={-110} y={-100} width={220} height={26} fill={shade(c, 0.06)} />
		{text.map((t, i) => (
			<text key={i} x={0} y={-24 + i * 46} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={i === 0 ? 34 : 30} fill="#2b2d60">
				{t}
			</text>
		))}
	</g>
);

/** Glass of milk. tilt deg; fill 0..1. */
export const MilkGlass: React.FC<{s?: number; rot?: number; fill?: number}> = ({s = 1, rot = 0, fill = 0.75}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<path d={`M-34,${50 - 100 * fill} L34,${50 - 100 * fill} L30,50 L-30,50Z`} fill={vert('#ffffff', '#e8eef8')} />
		<path d="M-38,-52 L38,-52 L32,52 Q0,58 -32,52Z" fill="#cfe8ff" opacity={0.28} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		<path d="M-26,-40 L-22,40" stroke="#fff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
	</g>
);
/** Frozen milk splash crown + droplets (k = how far the spill has developed 0..1). */
export const MilkSplash: React.FC<{k: number; seed?: number}> = ({k, seed = 1}) => (
	<g>
		<path d={`M-60,0 Q-50,${-40 * k} -30,${-20 * k} Q-20,${-70 * k} 0,${-30 * k} Q20,${-80 * k} 34,${-22 * k} Q52,${-50 * k} 64,0 Q0,${14 * k} -60,0Z`} fill={vert('#ffffff', '#e8eef8')} stroke="#b8c8dc" strokeWidth={3} opacity={k > 0.02 ? 1 : 0} />
		{Array.from({length: 9}).map((_, i) => {
			const a = -Math.PI + (i / 8) * Math.PI;
			const r = 50 + ((i * 37 + seed * 13) % 40);
			return <circle key={i} cx={Math.cos(a) * r * k * 1.4} cy={Math.sin(a) * r * k * 1.6 - 10} r={4 + (i % 3) * 3} fill="#fff" stroke="#b8c8dc" strokeWidth={2} opacity={k > 0.05 ? 1 : 0} />;
		})}
	</g>
);
/** Airborne milk stream + droplets coming out of a tipped glass (frozen). */
export const MilkStream: React.FC<{k?: number}> = ({k = 1}) => (
	<g opacity={k}>
		<path d="M30,-40 C60,-40 90,-10 96,30 C100,60 92,80 86,110 C80,80 74,50 60,20 C50,0 40,-20 30,-30Z" fill={vert('#ffffff', '#eef4fc')} stroke="#b8c8dc" strokeWidth={3} />
		{[
			[110, 20, 9],
			[124, 60, 7],
			[100, 140, 8],
			[70, 120, 6],
			[130, 110, 5],
			[90, 175, 6],
		].map(([x, y, r], i) => (
			<g key={i}>
				<circle cx={x} cy={y} r={r} fill="#fff" stroke="#b8c8dc" strokeWidth={2} />
				<circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#e8f4ff" />
			</g>
		))}
	</g>
);

export const Plate: React.FC<{s?: number; food?: 'pancake' | 'burger' | 'salad' | 'sandwich' | 'none'}> = ({s = 1, food = 'pancake'}) => (
	<g transform={`scale(${s})`}>
		<ellipse cy={6} rx={78} ry={18} fill={shade('#f4f1ea', 0.15)} stroke={INK} strokeWidth={3.5} />
		<ellipse rx={78} ry={18} fill={vert('#ffffff', '#e8e4dc')} stroke={INK} strokeWidth={3.5} />
		{food === 'pancake' ? (
			<g>
				{[0, 1, 2].map((i) => (
					<ellipse key={i} cy={-6 - i * 12} rx={54} ry={13} fill={lit('#e0a04a')} stroke={INK} strokeWidth={3} />
				))}
				<rect x={-12} y={-52} width={24} height={12} rx={3} fill="#fff1a8" stroke={INK} strokeWidth={2.5} />
			</g>
		) : food === 'burger' ? (
			<g transform="translate(0,-4)">
				<path d="M-46,-6 L46,-6 Q46,6 0,6 Q-46,6 -46,-6Z" fill={lit('#d9913a')} stroke={INK} strokeWidth={3} />
				<rect x={-48} y={-16} width={96} height={12} rx={5} fill={lit('#7a3a1f')} stroke={INK} strokeWidth={3} />
				<path d="M-50,-18 L50,-18 L44,-12 L-44,-12Z" fill="#7bd36a" />
				<path d="M-46,-18 Q-46,-58 0,-58 Q46,-58 46,-18Z" fill={lit('#e8a24a')} stroke={INK} strokeWidth={3} />
			</g>
		) : food === 'sandwich' ? (
			<path d="M-50,-4 L50,-4 L0,-56Z" fill={lit('#f2d08a')} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
		) : food === 'salad' ? (
			<g>
				{[-30, -10, 10, 30].map((x, i) => (
					<circle key={i} cx={x} cy={-10 - (i % 2) * 8} r={16} fill={ball(i % 2 ? '#7bd36a' : '#e63946')} stroke={INK} strokeWidth={2.5} />
				))}
			</g>
		) : null}
	</g>
);

export const Toothbrush: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<rect x={-6} y={-60} width={12} height={90} rx={6} fill={lit('#3ec1d5')} stroke={INK} strokeWidth={3} />
		<rect x={-9} y={-84} width={18} height={26} rx={4} fill="#fff" stroke={INK} strokeWidth={3} />
		<path d="M-9,-84 h18" stroke="#5fb4ff" strokeWidth={6} />
	</g>
);

export const Ball: React.FC<{r?: number; c?: string; rot?: number; kind?: 'soccer' | 'dodge' | 'basket'}> = ({r = 30, c = '#e63946', rot = 0, kind = 'dodge'}) => (
	<g transform={`rotate(${rot})`}>
		<circle r={r} fill={ball(kind === 'soccer' ? '#ffffff' : c)} stroke={INK} strokeWidth={r * 0.12} />
		{kind === 'soccer' ? (
			<g fill={INK}>
				<path d={`M0,${-r * 0.3} L${r * 0.29},${-r * 0.09} L${r * 0.18},${r * 0.25} L${-r * 0.18},${r * 0.25} L${-r * 0.29},${-r * 0.09}Z`} />
				<path d={`M0,${-r} L${r * 0.2},${-r * 0.75} L${-r * 0.2},${-r * 0.75}Z`} />
				<path d={`M${r * 0.95},${-r * 0.2} L${r * 0.7},${r * 0.1} L${r * 0.78},${-r * 0.45}Z`} />
				<path d={`M${-r * 0.95},${-r * 0.2} L${-r * 0.7},${r * 0.1} L${-r * 0.78},${-r * 0.45}Z`} />
			</g>
		) : kind === 'basket' ? (
			<path d={`M${-r},0 L${r},0 M0,${-r} L0,${r}`} stroke={INK} strokeWidth={r * 0.08} />
		) : (
			<path d={`M${-r * 0.7},${-r * 0.7} Q0,0 ${-r * 0.7},${r * 0.7}`} stroke={shade(c, 0.3)} strokeWidth={r * 0.08} fill="none" />
		)}
		<ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.25} ry={r * 0.15} fill="#fff" opacity={0.4} />
	</g>
);

export const JuiceBox: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<rect x={-24} y={-40} width={48} height={74} rx={5} fill={lit('#ff8a3d')} stroke={INK} strokeWidth={3.5} />
		<circle cy={0} r={14} fill={ball('#ffd23f')} stroke={INK} strokeWidth={2.5} />
		<path d="M10,-40 L16,-66 L24,-66" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
		<path d="M10,-40 L16,-66 L24,-66" stroke={INK} strokeWidth={1.5} fill="none" strokeLinecap="round" />
	</g>
);

/** Housefly (big, for the close-up). wing = flap phase. */
export const Fly: React.FC<{s?: number; wing?: number; eyesGlow?: number}> = ({s = 1, wing = 0, eyesGlow = 0}) => {
	const w = Math.sin(wing) * 25;
	return (
		<g transform={`scale(${s})`}>
			{[-1, 1].map((d) => (
				<g key={d} transform={`rotate(${d * (20 + w)})`}>
					<ellipse cx={d * 70} cy={-50} rx={70} ry={26} fill="#dff2ff" opacity={0.55} stroke="#7aa0c0" strokeWidth={3} transform={`rotate(${d * 30},${d * 70},-50)`} />
				</g>
			))}
			{[-1, 1].map((d) =>
				[0, 1, 2].map((k) => <path key={`${d}${k}`} d={`M${d * 20},${10 + k * 14} q${d * 40},${10} ${d * 50},${40 + k * 10}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />),
			)}
			<ellipse cy={40} rx={34} ry={50} fill={ball('#3a4a40')} stroke={INK} strokeWidth={5} />
			<ellipse cy={-14} rx={38} ry={30} fill={ball('#2a3a34')} stroke={INK} strokeWidth={5} />
			{[-1, 1].map((d) => (
				<g key={d}>
					<circle cx={d * 30} cy={-42} r={28} fill={ball('#c0392b')} stroke={INK} strokeWidth={5} />
					{Array.from({length: 14}).map((_, i) => (
						<circle key={i} cx={d * 30 + Math.cos(i * 2.4) * (i * 1.6)} cy={-42 + Math.sin(i * 2.4) * (i * 1.6)} r={3} fill="none" stroke={shade('#c0392b', 0.4)} strokeWidth={1.4} />
					))}
					{eyesGlow > 0 ? <circle cx={d * 30} cy={-42} r={40} fill={glow('#ff6b6b', 0.5 * eyesGlow)} /> : null}
					<circle cx={d * 30 - 8} cy={-52} r={7} fill="#fff" opacity={0.6} />
				</g>
			))}
		</g>
	);
};

export const Bus: React.FC<{s?: number; f?: number; moving?: boolean; c?: string}> = ({s = 1, f = 0, moving, c = '#ffb627'}) => {
	const wr = moving ? f * 20 : 0;
	return (
		<g transform={`scale(${s})`}>
			<ellipse cy={8} rx={330} ry={22} fill={SOFT()} />
			<rect x={-320} y={-250} width={640} height={230} rx={30} fill={lit(c)} stroke={INK} strokeWidth={6} />
			<rect x={-320} y={-80} width={640} height={22} fill={shade(c, 0.2)} />
			{[0, 1, 2, 3, 4].map((i) => (
				<rect key={i} x={-290 + i * 112} y={-220} width={92} height={90} rx={12} fill={vert('#bfe6ff', '#6aaee0')} stroke={INK} strokeWidth={4} />
			))}
			<rect x={250} y={-220} width={56} height={170} rx={8} fill={vert('#bfe6ff', '#6aaee0')} stroke={INK} strokeWidth={4} />
			<circle cx={310} cy={-60} r={14} fill={ball('#fff6b0')} stroke={INK} strokeWidth={3} />
			<text x={-40} y={-104} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill={shade(c, 0.45)}>
				SCHOOL BUS
			</text>
			{[-200, 200].map((x) => (
				<g key={x} transform={`translate(${x},-16) rotate(${wr})`}>
					<circle r={44} fill={ball('#2b2d40')} stroke={INK} strokeWidth={5} />
					<circle r={18} fill="#c9ccd4" stroke={INK} strokeWidth={3} />
					<path d="M0,-18 L0,18 M-18,0 L18,0" stroke={INK} strokeWidth={3} />
				</g>
			))}
		</g>
	);
};

export const Car: React.FC<{s?: number; f?: number; moving?: boolean; c?: string; flip?: boolean; broken?: boolean}> = ({s = 1, f = 0, moving, c = '#2f6fe0', flip, broken}) => (
	<g transform={`scale(${flip ? -s : s},${s})`}>
		<ellipse cy={6} rx={200} ry={16} fill={SOFT()} />
		<path d="M-190,-20 L-190,-70 Q-186,-92 -150,-96 L-90,-100 L-50,-150 Q-40,-160 -20,-160 L80,-160 Q100,-160 116,-140 L150,-98 L176,-92 Q196,-86 196,-60 L196,-20Z" fill={lit(c)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M-74,-100 L-40,-144 L20,-144 L20,-100Z M34,-100 L34,-144 L86,-144 L118,-100Z" fill={vert('#cfe8ff', '#7ab0e0')} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		{broken ? <path d="M50,-130 l14,-6 l-4,14 l18,2 l-14,8 l10,12 l-16,-4" stroke="#fff" strokeWidth={3} fill="none" /> : null}
		{broken ? <circle cx={62} cy={-120} r={10} fill="#1a1a2a" opacity={0.6} /> : null}
		<circle cx={186} cy={-70} r={10} fill={ball('#fff6b0')} stroke={INK} strokeWidth={3} />
		{[-110, 120].map((x) => (
			<g key={x} transform={`translate(${x},-16) rotate(${moving ? f * 25 : 0})`}>
				<circle r={36} fill={ball('#2b2d40')} stroke={INK} strokeWidth={5} />
				<circle r={15} fill="#c9ccd4" stroke={INK} strokeWidth={3} />
				<path d="M0,-15 L0,15" stroke={INK} strokeWidth={3} />
			</g>
		))}
	</g>
);

export const Truck: React.FC<{s?: number; f?: number; moving?: boolean; c?: string; flip?: boolean}> = ({s = 1, f = 0, moving, c = '#e63946', flip}) => (
	<g transform={`scale(${flip ? -s : s},${s})`}>
		<ellipse cy={8} rx={330} ry={22} fill={SOFT()} />
		<rect x={-330} y={-300} width={420} height={260} rx={12} fill={lit('#e8e4dc')} stroke={INK} strokeWidth={6} />
		<text x={-120} y={-150} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={52} fill="#c9c2b0">
			FRESH FRUIT
		</text>
		<path d="M100,-40 L100,-230 L220,-230 Q250,-230 270,-190 L320,-110 L330,-40Z" fill={lit(c)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M130,-200 L220,-200 Q236,-200 250,-176 L280,-120 L130,-120Z" fill={vert('#cfe8ff', '#7ab0e0')} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		<circle cx={316} cy={-70} r={12} fill={ball('#fff6b0')} stroke={INK} strokeWidth={3} />
		{[-250, -110, 230].map((x) => (
			<g key={x} transform={`translate(${x},-20) rotate(${moving ? f * 22 : 0})`}>
				<circle r={44} fill={ball('#2b2d40')} stroke={INK} strokeWidth={5} />
				<circle r={18} fill="#c9ccd4" stroke={INK} strokeWidth={3} />
				<path d="M0,-18 L0,18 M-18,0 L18,0" stroke={INK} strokeWidth={3} />
			</g>
		))}
	</g>
);

export const Bird: React.FC<{f?: number; s?: number; c?: string; flap?: number; sing?: boolean}> = ({f = 0, s = 1, c = '#5fb4ff', flap, sing}) => {
	const w = flap ?? Math.sin(f / 3);
	return (
		<g transform={`scale(${s})`}>
			<path d={`M-6,-8 Q-34,${-30 - w * 26} -54,${-12 - w * 30} Q-30,-4 -6,4Z`} fill={lit(shade(c, 0.1))} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
			<ellipse rx={30} ry={20} fill={ball(c)} stroke={INK} strokeWidth={3.5} />
			<path d="M-28,0 L-46,-10 L-44,10Z" fill={shade(c, 0.2)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
			<circle cx={22} cy={-10} r={14} fill={ball(c)} stroke={INK} strokeWidth={3.5} />
			<circle cx={26} cy={-13} r={3.5} fill={INK} />
			<path d={sing ? 'M34,-12 L50,-16 L36,-6 L50,0 L34,-4Z' : 'M34,-10 L48,-7 L34,-3Z'} fill="#ffb627" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
			<path d={`M-6,-8 Q-28,${-24 - w * 22} -44,${-8 - w * 24}`} stroke="#fff" strokeWidth={2} fill="none" opacity={0.5} />
		</g>
	);
};

/** Whale (for "the bird sounds like a whale" gag). */
export const Whale: React.FC<{s?: number; f?: number}> = ({s = 1, f = 0}) => (
	<g transform={`scale(${s}) rotate(${Math.sin(f / 30) * 3})`}>
		<path d="M-200,0 C-200,-90 -60,-110 60,-80 C140,-60 190,-20 200,10 C150,60 40,80 -60,70 C-140,60 -200,40 -200,0Z" fill={lit('#3a6fc0')} stroke={INK} strokeWidth={6} />
		<path d="M-190,20 C-120,60 60,70 190,16 C150,60 40,80 -60,70 C-140,60 -190,40 -190,20Z" fill="#cfe2ff" opacity={0.85} />
		<path d="M190,0 L260,-60 L250,0 L270,50Z" fill={lit('#3a6fc0')} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<circle cx={-120} cy={-20} r={9} fill={INK} />
		<path d="M-150,30 Q-120,44 -90,30" stroke={INK} strokeWidth={4} fill="none" />
	</g>
);

export const Raindrop: React.FC<{r?: number; stretch?: number}> = ({r = 9, stretch = 1}) => (
	<g>
		<path d={`M0,${-r * 2 * stretch} C${r * 0.6},${-r} ${r},${-r * 0.2} ${r},${r * 0.2} A${r},${r} 0 1,1 ${-r},${r * 0.2} C${-r},${-r * 0.2} ${-r * 0.6},${-r} 0,${-r * 2 * stretch}Z`} fill="#bfe6ff" stroke="#4a8ac0" strokeWidth={2} opacity={0.9} />
		<circle cx={-r * 0.35} cy={-r * 0.1} r={r * 0.25} fill="#fff" />
	</g>
);

export const Speedometer: React.FC<{v: number; max?: number; label?: string; s?: number}> = ({v, max = 600, label = 'km/h', s = 1}) => {
	const a = -120 + Math.min(1, v / max) * 240;
	return (
		<g transform={`scale(${s})`}>
			<circle r={110} fill={ball('#2b2740')} stroke={INK} strokeWidth={6} />
			<path d="M-95,55 A110,110 0 1,1 95,55" fill="none" stroke="#3a3550" strokeWidth={18} />
			<path d="M-95,55 A110,110 0 0,1 -55,-82" fill="none" stroke="#7bd36a" strokeWidth={14} transform="scale(0.86)" />
			<path d="M-55,-82 A110,110 0 0,1 55,-82" fill="none" stroke="#ffb627" strokeWidth={14} transform="scale(0.86)" />
			<path d="M55,-82 A110,110 0 0,1 95,55" fill="none" stroke="#ff4d5a" strokeWidth={14} transform="scale(0.86)" />
			<g transform={`rotate(${a})`}>
				<path d="M-6,0 L0,-86 L6,0Z" fill="#fff" stroke={INK} strokeWidth={2} />
			</g>
			<circle r={14} fill={ball('#e63946')} stroke={INK} strokeWidth={3} />
			<text y={60} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill="#fff">
				{Math.round(v)}
			</text>
			<text y={88} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={20} fill="#c9c4dc">
				{label}
			</text>
		</g>
	);
};

export const Phone: React.FC<{s?: number; rot?: number; n?: number; lines?: string[]; buzz?: number; f?: number}> = ({s = 1, rot = 0, n = 0, lines = [], buzz = 0, f = 0}) => (
	<g transform={`rotate(${rot + (buzz ? Math.sin(f * 3) * 3 * buzz : 0)}) scale(${s})`}>
		<rect x={-110} y={-210} width={220} height={420} rx={30} fill={lit('#2b2d40')} stroke={INK} strokeWidth={6} />
		<rect x={-96} y={-180} width={192} height={360} rx={14} fill={vert('#2a3a7a', '#5a3a8a')} />
		<text y={-120} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={50} fill="#fff">
			12:00
		</text>
		{lines.map((t, i) => (
			<g key={i} transform={`translate(0,${-70 + i * 54})`}>
				<rect x={-86} y={-22} width={172} height={44} rx={12} fill="#fff" opacity={0.9} />
				<text x={-74} y={7} fontFamily="Fredoka" fontWeight={700} fontSize={17} fill="#2b2d40">
					{t}
				</text>
			</g>
		))}
		{n > 0 ? (
			<g transform="translate(96,-196)">
				<circle r={30} fill={ball('#e63946')} stroke={INK} strokeWidth={4} />
				<text y={11} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={30} fill="#fff">
					{n}
				</text>
			</g>
		) : null}
	</g>
);

/** Potted plant that grows (g 0..1) and sways. */
export const GrowPlant: React.FC<{g: number; f?: number; s?: number; bloom?: number}> = ({g, f = 0, s = 1, bloom = 0}) => {
	const h = 30 + g * 260;
	const sw = Math.sin(f / 4) * 14 * g;
	return (
		<g transform={`scale(${s})`}>
			<path d={`M0,-40 Q${sw},${-40 - h * 0.5} ${sw * 1.6},${-40 - h}`} stroke="#3f8a3a" strokeWidth={8} fill="none" strokeLinecap="round" />
			{Array.from({length: Math.floor(2 + g * 8)}).map((_, i) => {
				const t = (i + 1) / (2 + g * 8 + 1);
				const y = -40 - h * t;
				const x = sw * t * t * 1.6;
				const d = i % 2 ? 1 : -1;
				return <path key={i} d={`M${x},${y} q${d * 30},${-20} ${d * 56},${-4} q${-d * 26},${14} ${-d * 56},${4}Z`} fill={lit('#5cc96b')} stroke={INK} strokeWidth={2.5} transform={`rotate(${Math.sin(f / 5 + i) * 10 * g},${x},${y})`} />;
			})}
			{bloom > 0.01 ? (
				<g transform={`translate(${sw * 1.6},${-40 - h}) scale(${bloom})`}>
					{Array.from({length: 7}).map((_, i) => (
						<ellipse key={i} cx={0} cy={-22} rx={13} ry={22} fill={ball('#ff6b9a')} stroke={INK} strokeWidth={2.5} transform={`rotate(${i * (360 / 7)})`} />
					))}
					<circle r={13} fill={ball('#ffd23f')} stroke={INK} strokeWidth={2.5} />
				</g>
			) : null}
			<path d="M-50,-44 L50,-44 L38,40 L-38,40Z" fill={lit('#d9733a')} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<rect x={-58} y={-56} width={116} height={20} rx={6} fill={lit('#e8854a')} stroke={INK} strokeWidth={4} />
		</g>
	);
};

export const IceCream: React.FC<{melt?: number; s?: number; rot?: number}> = ({melt = 0, s = 1, rot = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<path d="M-30,-10 L0,80 L30,-10Z" fill={lit('#e0a050')} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		<path d="M-22,10 L18,0 M-14,34 L12,24 M-6,56 L6,52" stroke={shade('#e0a050', 0.3)} strokeWidth={3} />
		<g transform={`translate(0,${melt * 20}) scale(${1 + melt * 0.3},${1 - melt * 0.55})`}>
			<circle cy={-34} r={34} fill={ball('#ff9fc2')} stroke={INK} strokeWidth={4} />
			<circle cx={-12} cy={-46} r={8} fill="#fff" opacity={0.5} />
		</g>
		{melt > 0.1
			? [-26, -6, 18].map((x, i) => <path key={i} d={`M${x},-6 q-4,${20 + melt * 50 * (i + 1) * 0.5} 4,${20 + melt * 50 * (i + 1) * 0.5} q8,0 4,-${20 + melt * 50 * (i + 1) * 0.5}`} fill="#ff9fc2" stroke={INK} strokeWidth={2.5} />)
			: null}
	</g>
);

export const Shoe: React.FC<{s?: number; lace?: number}> = ({s = 1, lace = 0}) => (
	<g transform={`scale(${s})`}>
		<path d="M-70,10 L-70,-34 Q-40,-48 -14,-24 L48,-14 Q80,-8 80,12 L80,20 L-74,20Z" fill={lit('#2a2c34')} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
		<rect x={-78} y={14} width={162} height={14} rx={6} fill="#8a8e98" stroke={INK} strokeWidth={3} />
		{[0, 1, 2].map((i) => (
			<path key={i} d={`M${-36 + i * 18},-30 L${-24 + i * 18},-16`} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
		))}
		{lace > 0 ? <path d={`M-20,-34 q${-20 * lace},-30 ${-30 * lace},-6 M-10,-34 q${20 * lace},-30 ${30 * lace},-8`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
	</g>
);

export const Pebble: React.FC<{s?: number}> = ({s = 1}) => <ellipse rx={12 * s} ry={9 * s} fill={ball('#9a9aa8')} stroke={INK} strokeWidth={3} />;

export const Fountain: React.FC<{f?: number; frozen?: boolean; s?: number}> = ({f = 0, frozen, s = 1}) => (
	<g transform={`scale(${s})`}>
		<ellipse cy={10} rx={230} ry={30} fill={SOFT()} />
		<path d="M-220,-20 L-210,20 L210,20 L220,-20Z" fill={lit('#c9c2b0')} stroke={INK} strokeWidth={5} />
		<ellipse cy={-20} rx={220} ry={30} fill={vert('#7fd1ff', '#3a8ac0')} stroke={INK} strokeWidth={5} />
		<rect x={-20} y={-160} width={40} height={140} fill={lit('#c9c2b0')} stroke={INK} strokeWidth={5} />
		<ellipse cy={-160} rx={80} ry={16} fill={vert('#7fd1ff', '#3a8ac0')} stroke={INK} strokeWidth={5} />
		{/* water arcs */}
		{[-1, 1].map((d) => (
			<path key={d} d={`M0,-170 C${d * 30},-280 ${d * 120},-260 ${d * 160},-40`} stroke={frozen ? '#e8f6ff' : '#bfe6ff'} strokeWidth={frozen ? 18 : 14} fill="none" opacity={frozen ? 0.9 : 0.75} strokeLinecap="round" strokeDasharray={frozen ? undefined : '40 14'} strokeDashoffset={frozen ? 0 : -f * 6} />
		))}
		<path d="M0,-170 L0,-300" stroke={frozen ? '#e8f6ff' : '#bfe6ff'} strokeWidth={16} strokeLinecap="round" opacity={0.85} />
		{frozen
			? [-1, 1].map((d) => <path key={`h${d}`} d={`M${d * 6},-168 C${d * 30},-270 ${d * 112},-256 ${d * 150},-60`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.9} />)
			: null}
		{frozen
			? Array.from({length: 12}).map((_, i) => <circle key={i} cx={Math.sin(i * 1.9) * 170} cy={-60 - ((i * 37) % 200)} r={5 + (i % 3) * 2} fill="#e8f6ff" stroke="#4a8ac0" strokeWidth={1.5} />)
			: null}
	</g>
);

export const Dog: React.FC<{s?: number; f?: number; tilt?: number; ears?: number}> = ({s = 1, f = 0, tilt = 0, ears = 0}) => (
	<g transform={`scale(${s})`}>
		<ellipse cy={4} rx={110} ry={14} fill={SOFT()} />
		<path d={`M-90,-90 Q-130,${-120 + Math.sin(f / 4) * 20} -120,-150`} stroke={line('#e0a050')} strokeWidth={14} fill="none" strokeLinecap="round" />
		<ellipse cx={-20} cy={-80} rx={90} ry={50} fill={lit('#e0a050')} stroke={INK} strokeWidth={4.5} />
		{[-80, -40, 20, 50].map((x) => (
			<rect key={x} x={x - 10} y={-60} width={20} height={60} rx={8} fill={lit('#d9913a')} stroke={INK} strokeWidth={4} />
		))}
		<g transform={`translate(70,-130) rotate(${tilt})`}>
			<path d={`M-30,-30 Q-50,${-10 + ears * -30} -44,20 Q-30,10 -20,-10Z`} fill={shade('#e0a050', 0.25)} stroke={INK} strokeWidth={4} />
			<circle r={44} fill={ball('#e0a050')} stroke={INK} strokeWidth={4.5} />
			<path d={`M30,-30 Q50,${-10 + ears * -30} 44,20 Q30,10 20,-10Z`} fill={shade('#e0a050', 0.25)} stroke={INK} strokeWidth={4} />
			<ellipse cx={20} cy={14} rx={26} ry={18} fill={ball('#f6d2a8')} stroke={INK} strokeWidth={3.5} />
			<ellipse cx={30} cy={6} rx={9} ry={7} fill={INK} />
			<circle cx={-8} cy={-12} r={7} fill={INK} />
			<circle cx={22} cy={-16} r={7} fill={INK} />
			<circle cx={-10} cy={-14} r={2.5} fill="#fff" />
			<circle cx={20} cy={-18} r={2.5} fill="#fff" />
		</g>
	</g>
);

export const Vending: React.FC<{empty?: number; s?: number}> = ({empty = 0, s = 1}) => (
	<g transform={`scale(${s})`}>
		<ellipse cy={6} rx={170} ry={18} fill={SOFT()} />
		<rect x={-150} y={-560} width={300} height={560} rx={18} fill={lit('#e63946')} stroke={INK} strokeWidth={6} />
		<rect x={-124} y={-520} width={190} height={380} rx={8} fill={vert('#e8f4ff', '#bcd8f0')} stroke={INK} strokeWidth={4} />
		{Array.from({length: 4}).map((_, r) =>
			Array.from({length: 3}).map((_, c) => {
				const idx = r * 3 + c;
				const gone = idx / 12 < empty;
				return gone ? null : <rect key={idx} x={-112 + c * 60} y={-500 + r * 90} width={44} height={60} rx={6} fill={lit(['#ffd23f', '#5cc96b', '#ff8a3d', '#9b5de5'][(idx + r) % 4])} stroke={INK} strokeWidth={2.5} />;
			}),
		)}
		<rect x={84} y={-500} width={46} height={120} rx={6} fill="#2b2d40" />
		<rect x={-110} y={-110} width={170} height={60} rx={8} fill="#2b2d40" />
	</g>
);

export const Bench: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<ellipse cy={6} rx={220} ry={16} fill={SOFT()} />
		<rect x={-200} y={-170} width={400} height={30} rx={8} fill={lit('#a5683a')} stroke={INK} strokeWidth={4} />
		<rect x={-200} y={-120} width={400} height={30} rx={8} fill={lit('#a5683a')} stroke={INK} strokeWidth={4} />
		<rect x={-210} y={-80} width={420} height={26} rx={8} fill={lit('#b8784a')} stroke={INK} strokeWidth={4} />
		{[-170, 170].map((x) => (
			<rect key={x} x={x - 10} y={-60} width={20} height={60} fill={lit('#3a3550')} stroke={INK} strokeWidth={4} />
		))}
	</g>
);

export const Cake: React.FC<{s?: number; lit?: number; f?: number; smoke?: number}> = ({s = 1, lit: flame = 1, f = 0, smoke = 0}) => (
	<g transform={`scale(${s})`}>
		<ellipse cy={6} rx={150} ry={20} fill={vert('#ffffff', '#d8d4cc')} stroke={INK} strokeWidth={4} />
		<path d="M-120,0 L-120,-100 Q0,-124 120,-100 L120,0 Q0,20 -120,0Z" fill={lit('#ff9fc2')} stroke={INK} strokeWidth={5} />
		<path d="M-120,-100 Q-100,-70 -80,-96 Q-60,-66 -40,-96 Q-20,-66 0,-96 Q20,-66 40,-96 Q60,-66 80,-96 Q100,-70 120,-100 Q0,-124 -120,-100Z" fill="#fff6f0" stroke={INK} strokeWidth={4} />
		{[-60, -20, 20, 60].map((x, i) => (
			<g key={x} transform={`translate(${x},-118)`}>
				<rect x={-6} y={-44} width={12} height={44} rx={3} fill={['#5fb4ff', '#ffd23f', '#7bd36a', '#9b5de5'][i]} stroke={INK} strokeWidth={2.5} />
				{flame > 0.05 ? <path d={`M0,-48 q${-10 * flame},${-14 * flame} 0,${-30 * flame} q${10 * flame},${16 * flame} 0,${30 * flame}Z`} fill={vert('#fff6b0', '#ff8a1f')} transform={`rotate(${Math.sin(f / 3 + i) * 8},0,-48)`} /> : null}
				{smoke > 0.05 ? <path d={`M0,-50 q-10,-20 0,-40 q10,-20 0,-40`} stroke="#c9c4d0" strokeWidth={5} fill="none" opacity={smoke * 0.8} strokeLinecap="round" /> : null}
			</g>
		))}
	</g>
);

export const Balloon: React.FC<{c: string; s?: number; f?: number; seed?: number}> = ({c, s = 1, f = 0, seed = 0}) => (
	<g transform={`translate(0,${Math.sin(f / 20 + seed) * 8}) scale(${s})`}>
		<path d={`M0,60 q${Math.sin(f / 15 + seed) * 10},60 0,140`} stroke="#8a8a9a" strokeWidth={2.5} fill="none" />
		<ellipse rx={46} ry={56} fill={ball(c)} stroke={INK} strokeWidth={4} />
		<path d="M-8,54 L8,54 L0,64Z" fill={c} stroke={INK} strokeWidth={3} />
		<ellipse cx={-16} cy={-22} rx={10} ry={16} fill="#fff" opacity={0.4} />
	</g>
);

export const Calendar: React.FC<{label: string; sub?: string; c?: string; s?: number; rot?: number}> = ({label, sub, c = '#e63946', s = 1, rot = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<rect x={-110} y={-120} width={220} height={240} rx={18} fill={vert('#ffffff', '#efe9dd')} stroke={INK} strokeWidth={5} />
		<path d="M-110,-60 L-110,-102 Q-110,-120 -92,-120 L92,-120 Q110,-120 110,-102 L110,-60Z" fill={lit(c)} stroke={INK} strokeWidth={5} />
		{[-50, 50].map((x) => (
			<rect key={x} x={x - 7} y={-140} width={14} height={40} rx={7} fill="#c9ccd4" stroke={INK} strokeWidth={3} />
		))}
		<text y={-74} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill="#fff">
			{sub ?? ''}
		</text>
		<text y={56} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={label.length > 4 ? 64 : 100} fill={INK}>
			{label}
		</text>
	</g>
);

/** Sun + moon disc for the sky cycle */
export const Sun: React.FC<{r?: number}> = ({r = 70}) => (
	<g>
		<circle r={r * 3} fill={glow('#fff2a8', 0.5)} />
		<circle r={r} fill={ball('#ffd23f')} stroke={shade('#ffb627', 0.2)} strokeWidth={4} />
	</g>
);
export const Moon: React.FC<{r?: number}> = ({r = 50}) => (
	<g>
		<circle r={r * 3} fill={glow('#dfe8ff', 0.35)} />
		<circle r={r} fill={ball('#f4f1e6')} stroke="#c9c4b0" strokeWidth={3} />
		<circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.18} fill="#d8d2bc" />
		<circle cx={r * 0.25} cy={r * 0.3} r={r * 0.12} fill="#d8d2bc" />
	</g>
);

export const Camera: React.FC<{s?: number; flash?: number}> = ({s = 1, flash = 0}) => (
	<g transform={`scale(${s})`}>
		{flash > 0 ? <circle cx={40} cy={-50} r={160} fill={glow('#ffffff', flash)} /> : null}
		<rect x={-90} y={-60} width={180} height={110} rx={16} fill={lit('#2b2d40')} stroke={INK} strokeWidth={5} />
		<rect x={-40} y={-84} width={60} height={28} rx={6} fill={lit('#3a3d55')} stroke={INK} strokeWidth={4} />
		<circle cy={-4} r={38} fill={ball('#4a5070')} stroke={INK} strokeWidth={5} />
		<circle cy={-4} r={20} fill={ball('#1a1e30')} />
		<rect x={50} y={-50} width={26} height={16} rx={4} fill="#fff6d0" stroke={INK} strokeWidth={2.5} />
	</g>
);

export const Ghost = ({n, dx, children, o = 0.35}: {n: number; dx: number; children: React.ReactNode; o?: number}) => (
	<g>
		{Array.from({length: n}).map((_, i) => (
			<g key={i} transform={`translate(${-dx * (n - i)},0)`} opacity={o * ((i + 1) / n)}>
				{children}
			</g>
		))}
		{children}
	</g>
);

export {mix, horiz};
