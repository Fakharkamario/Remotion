// Jungle world: layered parallax forest, den, river, village, grass, rain, night.
import React from 'react';
import {rnd, clamp} from '../core';
import {ball, glow, horiz, light, line, lit, mix, shade, vert, blurId} from '../../lang/kit/paint';

const X0 = -1600;
const WW = 5200;
export type TOD = 'day' | 'dusk' | 'night' | 'dawn' | 'storm';
const SKY: Record<TOD, [string, string]> = {
	day: ['#7cc9f2', '#e9f7e0'],
	dawn: ['#f7b08a', '#fde6c4'],
	dusk: ['#f2785a', '#ffd08a'],
	night: ['#0d1834', '#24406a'],
	storm: ['#4a5a6e', '#8a9aa8'],
};
const TREE: Record<TOD, string> = {day: '#2f7a4a', dawn: '#4f7a5a', dusk: '#5a4a5a', night: '#13263a', storm: '#2f4a4a'};
const GROUND: Record<TOD, [string, string]> = {day: ['#7cab4a', '#4a7a32'], dawn: ['#9aa85a', '#5a6a3a'], dusk: ['#8a7a4a', '#4a3a3a'], night: ['#1f3a3a', '#0f1f26'], storm: ['#4a6a4a', '#2a3a32']};

/** wavy canopy silhouette */
const canopy = (seed: number, base: number, amp: number, scroll: number, par: number) => {
	const pts: string[] = [];
	for (let k = 0; k <= 70; k++) {
		const x = X0 + k * 76;
		const xx = x + scroll * par;
		const y = base - amp * (0.55 + 0.45 * Math.sin(xx / 120 + seed) * Math.cos(xx / 330 + seed * 2)) - 30 * Math.abs(Math.sin(xx / 48 + seed));
		pts.push(`${x},${y.toFixed(1)}`);
	}
	return `M${X0},2000 L${pts.join(' L')} L${X0 + WW},2000Z`;
};

/** A tall jungle trunk with buttress roots and a vine. */
export const Trunk: React.FC<{x: number; y: number; h?: number; w?: number; c?: string; vine?: boolean; f?: number}> = ({x, y, h = 1400, w = 90, c = '#6b4a3a', vine = true, f = 0}) => (
	<g transform={`translate(${x},${y})`}>
		<path d={`M${-w * 0.5},${-h} L${-w * 0.45},-40 Q${-w * 1.1},0 ${-w * 1.4},4 L${w * 1.4},4 Q${w * 1.1},0 ${w * 0.45},-40 L${w * 0.5},${-h}Z`} fill={horiz(light(c, 0.08), shade(c, 0.2))} stroke={line(c)} strokeWidth={4} />
		<path d={`M${-w * 0.2},${-h} Q${-w * 0.1},${-h * 0.5} ${-w * 0.25},-60`} stroke={light(c, 0.15)} strokeWidth={6} opacity={0.5} fill="none" />
		<path d={`M${w * 0.15},${-h * 0.8} Q${w * 0.3},${-h * 0.4} ${w * 0.1},-80`} stroke={shade(c, 0.25)} strokeWidth={5} opacity={0.6} fill="none" />
		{vine ? <path d={`M${-w * 0.5},${-h * 0.9} Q${-w * 2.2 + Math.sin(f / 40) * 10},${-h * 0.55} ${-w * 0.55},${-h * 0.3}`} stroke="#3f7a2a" strokeWidth={9} fill="none" /> : null}
		{vine
			? [0.82, 0.7, 0.6, 0.5, 0.4].map((t, i) => (
					<ellipse key={i} cx={-w * (1.1 + 0.4 * Math.sin(i * 2))} cy={-h * t} rx={18} ry={9} fill={lit('#5aa83a')} transform={`rotate(${30 + i * 20} ${-w * (1.1 + 0.4 * Math.sin(i * 2))} ${-h * t})`} />
				))
			: null}
		<ellipse cx={0} cy={6} rx={w * 1.6} ry={16} fill="#102010" opacity={0.25} />
	</g>
);

/** A fern / big leaf cluster (foreground dressing). */
export const Fern: React.FC<{x: number; y: number; s?: number; c?: string; f?: number; flip?: boolean}> = ({x, y, s = 1, c = '#3f8f3a', f = 0, flip}) => (
	<g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`}>
		{[-70, -40, -12, 16, 44, 72].map((a, i) => {
			const sw = Math.sin(f / 30 + i) * 3;
			const L = 220 - Math.abs(a) * 0.9;
			return (
				<g key={i} transform={`rotate(${a + sw})`}>
					<path d={`M0,0 Q${-26},${-L * 0.5} 0,${-L} Q${26},${-L * 0.5} 0,0Z`} fill={lit(i % 2 ? c : shade(c, 0.06))} stroke={line(c)} strokeWidth={3} />
					<path d={`M0,-6 L0,${-L + 10}`} stroke={light(c, 0.15)} strokeWidth={3} />
				</g>
			);
		})}
	</g>
);

/** Rows of tall grass blades. */
export const TallGrass: React.FC<{f?: number; x0?: number; x1?: number; y: number; h?: number; c?: string; n?: number; seed?: number; part?: {x: number; w: number}; blur?: 1.5 | 3 | 5 | 8}> = ({f = 0, x0 = -400, x1 = 2320, y, h = 260, c = '#b8a24a', n = 90, seed = 1, part, blur}) => (
	<g filter={blur ? blurId(blur) : undefined}>
		{Array.from({length: n}).map((_, i) => {
			const x = x0 + (i / n) * (x1 - x0) + rnd(i + seed) * 20;
			let hh = h * (0.7 + rnd(i * 3 + seed) * 0.5);
			let lean = Math.sin(f / 25 + i * 0.7 + seed) * 10 + (rnd(i + 9) - 0.5) * 16;
			if (part) {
				const d = (x - part.x) / part.w;
				if (Math.abs(d) < 1.4) lean += Math.sign(d || 1) * 28 * (1.4 - Math.abs(d));
				if (Math.abs(d) < 1) hh *= 0.92;
			}
			const tipX = x + lean * hh / 140;
			const cc = i % 3 === 0 ? shade(c, 0.1) : i % 3 === 1 ? c : light(c, 0.08);
			return <path key={i} d={`M${x - 9},${y} Q${x + lean * 0.3},${y - hh * 0.6} ${tipX},${y - hh} Q${x + lean * 0.3 + 4},${y - hh * 0.55} ${x + 9},${y}Z`} fill={cc} stroke={shade(c, 0.3)} strokeWidth={1.5} />;
		})}
	</g>
);

/** The full jungle backdrop. Ground line at y = gy. */
export const Jungle: React.FC<{f?: number; scroll?: number; tod?: TOD; gy?: number; trunks?: boolean; shafts?: boolean; mist?: number; meadow?: boolean}> = ({f = 0, scroll = 0, tod = 'day', gy = 900, trunks = true, shafts = true, mist = 0.5, meadow}) => {
	const [s1, s2] = SKY[tod];
	const tc = TREE[tod];
	const [g1, g2] = GROUND[tod];
	const night = tod === 'night';
	return (
		<g>
			<rect x={X0} y={-1000} width={WW} height={3000} fill={vert(s1, s2)} />
			{night ? (
				<g>
					{Array.from({length: 60}).map((_, i) => (
						<circle key={i} cx={rnd(i) * 2400 - 240} cy={rnd(i + 7) * 500 - 100} r={1 + rnd(i + 3) * 2.2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 30 + i))} />
					))}
					<circle cx={1450} cy={170} r={70} fill={ball('#f4f1dc')} />
					<circle cx={1450} cy={170} r={260} fill={glow('#bcd4ff', 0.35)} />
				</g>
			) : tod !== 'storm' ? (
				<g>
					<circle cx={tod === 'day' ? 1500 : 1200} cy={tod === 'day' ? 120 : 420} r={tod === 'day' ? 90 : 130} fill={ball(tod === 'day' ? '#fffbe0' : '#ffe6a8')} />
					<circle cx={tod === 'day' ? 1500 : 1200} cy={tod === 'day' ? 120 : 420} r={500} fill={glow(tod === 'day' ? '#fff4c0' : '#ffb36b', 0.5)} />
				</g>
			) : null}
			{/* far hills / canopy */}
			<path d={canopy(1, 560, 200, scroll, 0.08)} fill={mix(tc, s2, 0.62)} filter={blurId(8)} />
			<path d={canopy(2, 640, 220, scroll, 0.18)} fill={mix(tc, s2, 0.42)} filter={blurId(5)} />
			{/* distant trunks */}
			{trunks ? (
				<g filter={blurId(5)} opacity={0.9}>
					{Array.from({length: 9}).map((_, i) => {
						const x = ((i * 420 + 80 - scroll * 0.3) % 3800 + 3800) % 3800 - 900;
						return <rect key={i} x={x} y={-200} width={40 + rnd(i) * 30} height={gy + 200} fill={mix(shade(tc, 0.1), s2, 0.45)} />;
					})}
				</g>
			) : null}
			<path d={canopy(3, 380, 260, scroll, 0.32)} fill={mix(tc, s2, 0.25)} filter={blurId(3)} transform="scale(1,-1) translate(0,-560)" opacity={0.9} />
			<path d={canopy(4, 760, 200, scroll, 0.4)} fill={vert(mix(tc, s2, 0.2), shade(tc, 0.08))} filter={blurId(3)} />
			{/* mist band */}
			<rect x={X0} y={gy - 320} width={WW} height={260} fill={vert(mix(s2, '#ffffff', 0.3), s2)} opacity={mist * (night ? 0.25 : 0.55)} filter={blurId(12)} />
			{/* ground */}
			<path d={`M${X0},${gy} Q${400 - scroll * 0.6},${gy - 30} 960,${gy - 6} Q${1600 - scroll * 0.6},${gy + 20} ${X0 + WW},${gy - 20} L${X0 + WW},2200 L${X0},2200Z`} fill={vert(g1, g2)} />
			{meadow ? null : (
				<g opacity={0.55}>
					{Array.from({length: 30}).map((_, i) => {
						const x = ((i * 173 - scroll) % 3000 + 3000) % 3000 - 500;
						return <ellipse key={i} cx={x} cy={gy + 30 + rnd(i) * 150} rx={40 + rnd(i + 1) * 60} ry={8 + rnd(i + 2) * 8} fill={shade(g2, 0.06)} />;
					})}
				</g>
			)}
			{/* near trunks */}
			{trunks
				? [0, 1, 2].map((i) => {
						const x = ((i * 1100 + 200 - scroll * 0.75) % 3300 + 3300) % 3300 - 600;
						return <Trunk key={i} x={x} y={gy + 10} w={70 + i * 14} c={night ? '#24303a' : tod === 'dusk' ? '#5a3a3a' : '#6b4a3a'} f={f + i * 40} />;
					})
				: null}
			{shafts && !night && tod !== 'storm' ? (
				<g style={{mixBlendMode: 'screen'}} opacity={0.28 * (0.85 + 0.15 * Math.sin(f / 40))}>
					{[0, 1, 2, 3].map((i) => {
						const x = 300 + i * 420 - scroll * 0.2;
						return <polygon key={i} points={`${x},-100 ${x + 90},-100 ${x + 520},${gy + 40} ${x + 330},${gy + 40}`} fill={vert('#fff4c4', '#000000')} />;
					})}
				</g>
			) : null}
		</g>
	);
};

/** Foreground leaves framing the shot (blurred, dark). */
export const Frame: React.FC<{f?: number; tod?: TOD; k?: number; sides?: 'both' | 'left' | 'right' | 'bottom'}> = ({f = 0, tod = 'day', k = 1, sides = 'both'}) => {
	const c = tod === 'night' ? '#0f2a26' : tod === 'dusk' ? '#2f3a2a' : '#1f5a2f';
	return (
		<g filter={blurId(8)} opacity={0.95}>
			{sides !== 'right' && sides !== 'bottom' ? <Fern x={-60} y={1140} s={2.4 * k} c={c} f={f} /> : null}
			{sides !== 'left' && sides !== 'bottom' ? <Fern x={1980} y={1160} s={2.2 * k} c={c} f={f + 20} flip /> : null}
			{sides === 'bottom' ? (
				<>
					<Fern x={300} y={1220} s={1.9 * k} c={c} f={f} />
					<Fern x={1500} y={1240} s={2.0 * k} c={c} f={f + 10} flip />
				</>
			) : null}
		</g>
	);
};

/** Giant fig tree with a den opening between its roots. Origin = ground at den mouth. */
export const FigTree: React.FC<{f?: number; s?: number; night?: boolean}> = ({f = 0, s = 1, night}) => {
	const c = night ? '#3a3440' : '#7a5a44';
	return (
		<g transform={`scale(${s})`}>
			<path d="M-260,-1600 L-220,-300 Q-420,-80 -560,10 L560,10 Q420,-80 220,-300 L260,-1600Z" fill={horiz(light(c, 0.08), shade(c, 0.2))} stroke={line(c)} strokeWidth={5} />
			{[-300, -170, 160, 290].map((x, i) => (
				<path key={i} d={`M${x * 0.6},-400 Q${x * 1.1},-200 ${x * 1.6},10`} stroke={shade(c, 0.12)} strokeWidth={46} fill="none" strokeLinecap="round" />
			))}
			{[-300, -170, 160, 290].map((x, i) => (
				<path key={`h${i}`} d={`M${x * 0.6 - 8},-400 Q${x * 1.1 - 8},-200 ${x * 1.6 - 8},10`} stroke={light(c, 0.12)} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
			))}
			{/* den mouth */}
			<path d="M-150,6 Q-160,-190 0,-210 Q160,-190 150,6Z" fill={vert('#120a0a', '#2a1a14')} stroke={line(c)} strokeWidth={5} />
			<path d="M-120,6 Q-110,-120 0,-150 Q110,-120 120,6Z" fill="#0a0506" opacity={0.6} />
			{/* hanging aerial roots */}
			{Array.from({length: 12}).map((_, i) => {
				const x = -240 + i * 44;
				const L = 300 + rnd(i) * 500;
				return <path key={`r${i}`} d={`M${x},-1200 Q${x + Math.sin(f / 50 + i) * 12},${-1200 + L * 0.5} ${x + 6},${-1200 + L}`} stroke={shade(c, 0.05)} strokeWidth={6} fill="none" opacity={0.8} />;
			})}
			{/* moss */}
			<path d="M-230,-500 Q-120,-540 -40,-470 Q60,-560 230,-500" stroke="#5a9a3a" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.8} />
		</g>
	);
};

/** Inside the den: earthy cave under roots, warm light from the entrance (left). */
export const Den: React.FC<{f?: number; light?: number; night?: boolean}> = ({f = 0, light: L = 1, night}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={2800} fill={vert('#3a2620', '#1c120f')} />
		<ellipse cx={-80} cy={420} rx={520} ry={620} fill={glow(night ? '#7aa0ff' : '#ffcf7a', 0.55 * L)} />
		{/* root ceiling */}
		{Array.from({length: 14}).map((_, i) => {
			const x = -300 + i * 190;
			return <path key={i} d={`M${x},-60 Q${x + 60},${160 + rnd(i) * 140} ${x + 150 + rnd(i + 2) * 80},${-40}`} stroke={i % 2 ? '#5a3a2a' : '#4a2e22'} strokeWidth={34 + rnd(i) * 20} fill="none" strokeLinecap="round" />;
		})}
		{Array.from({length: 10}).map((_, i) => (
			<path key={`h${i}`} d={`M${100 + i * 190},40 Q${110 + i * 190 + Math.sin(f / 40 + i) * 8},${200 + rnd(i) * 120} ${104 + i * 190},${300 + rnd(i) * 200}`} stroke="#6a4a36" strokeWidth={5} fill="none" opacity={0.8} />
		))}
		{/* floor */}
		<path d="M-1600,820 Q960,760 3600,830 L3600,2000 L-1600,2000Z" fill={vert('#5a3e2c', '#2e1e16')} />
		<ellipse cx={980} cy={900} rx={620} ry={90} fill={vert('#c9a46a', '#8a6a42')} opacity={0.55} />
		{Array.from({length: 26}).map((_, i) => (
			<path key={`s${i}`} d={`M${300 + rnd(i) * 1400},${860 + rnd(i + 1) * 120} l${30 + rnd(i + 2) * 30},${-6}`} stroke="#d8b878" strokeWidth={4} opacity={0.5} strokeLinecap="round" />
		))}
		{/* entrance light */}
		<g style={{mixBlendMode: 'screen'}} opacity={0.35 * L}>
			<polygon points="-200,100 200,40 1100,900 300,980" fill={vert(night ? '#9ab8ff' : '#fff0c0', '#000000')} />
		</g>
	</g>
);

/** River band. Water from y0 down; flowing ripples. */
export const River: React.FC<{f?: number; y0?: number; flood?: boolean; tod?: TOD; scroll?: number}> = ({f = 0, y0 = 640, flood, tod = 'day', scroll = 0}) => {
	const w1 = flood ? '#6a7a5a' : tod === 'night' ? '#1a3050' : tod === 'dusk' ? '#c77a6a' : '#3fa0b8';
	const w2 = flood ? '#3a4a32' : tod === 'night' ? '#0a1426' : tod === 'dusk' ? '#5a3a5a' : '#1f6a8a';
	const sp = flood ? 9 : 2.5;
	return (
		<g>
			<rect x={X0} y={y0} width={WW} height={2000} fill={vert(w1, w2)} />
			<rect x={X0} y={y0} width={WW} height={30} fill={light(w1, 0.15)} opacity={0.6} />
			{Array.from({length: 46}).map((_, i) => {
				const yy = y0 + 30 + rnd(i) * 520;
				const x = ((rnd(i + 3) * 3000 + f * sp * (0.5 + (yy - y0) / 400) - scroll) % 3000 + 3000) % 3000 - 500;
				const len = 50 + rnd(i + 5) * 120 * (1 + (yy - y0) / 500);
				return <path key={i} d={`M${x},${yy} q${len / 2},-8 ${len},0`} stroke="#ffffff" strokeWidth={2 + (yy - y0) / 140} fill="none" opacity={0.25 + 0.2 * Math.sin(f / 10 + i)} strokeLinecap="round" />;
			})}
			{flood
				? Array.from({length: 14}).map((_, i) => {
						const x = ((rnd(i + 30) * 3000 + f * 12) % 3000) - 500;
						const yy = y0 + 60 + rnd(i + 31) * 380;
						return <path key={`d${i}`} d={`M${x},${yy} l40,-6 l30,8`} stroke="#5a4a32" strokeWidth={8} strokeLinecap="round" />;
					})
				: null}
		</g>
	);
};

/** Rain streaks over the whole frame. */
export const Rain: React.FC<{f: number; a?: number; slant?: number}> = ({f, a = 1, slant = 18}) => (
	<g opacity={a} stroke="#dfeaff" strokeLinecap="round">
		{Array.from({length: 140}).map((_, i) => {
			const x = ((rnd(i) * 2400 + f * slant * 0.8) % 2400) - 240;
			const y = ((rnd(i + 5) * 1300 + f * (40 + rnd(i) * 18)) % 1300) - 100;
			return <path key={i} d={`M${x},${y} l${-slant * 0.6},46`} strokeWidth={1.5 + rnd(i + 2) * 2} opacity={0.35 + rnd(i + 3) * 0.4} />;
		})}
	</g>
);

/** Monsoon village by the forest. */
export const Village: React.FC<{f?: number; storm?: boolean; gy?: number}> = ({f = 0, storm = true, gy = 820}) => {
	const sky = storm ? ['#3a4658', '#7a8898'] : ['#ffcf8a', '#ffeccc'];
	const hut = (x: number, s: number, c: string, lit1: boolean) => (
		<g transform={`translate(${x},${gy}) scale(${s})`}>
			<rect x={-110} y={-150} width={220} height={150} fill={lit(c)} stroke={line(c)} strokeWidth={4} />
			<path d="M-150,-140 L0,-270 L150,-140Z" fill={lit('#b8863a')} stroke={line('#b8863a')} strokeWidth={4} strokeLinejoin="round" />
			{Array.from({length: 8}).map((_, i) => (
				<path key={i} d={`M${-130 + i * 36},-150 L${-10 + i * 4},-256`} stroke={shade('#b8863a', 0.2)} strokeWidth={3} opacity={0.6} />
			))}
			<rect x={-30} y={-96} width={60} height={96} fill="#3a2418" />
			<rect x={50} y={-110} width={40} height={36} fill={lit1 ? '#ffd27a' : '#2a2030'} stroke={line(c)} strokeWidth={3} />
			{lit1 ? <circle cx={70} cy={-92} r={70} fill={glow('#ffc66b', 0.5)} /> : null}
		</g>
	);
	return (
		<g>
			<rect x={X0} y={-800} width={WW} height={2400} fill={vert(sky[0], sky[1])} />
			{storm ? (
				<g filter={blurId(8)} opacity={0.9}>
					{Array.from({length: 8}).map((_, i) => (
						<ellipse key={i} cx={((i * 380 + f * 1.4) % 2800) - 400} cy={80 + (i % 3) * 70} rx={340} ry={90} fill={i % 2 ? '#2e3848' : '#4a5668'} />
					))}
				</g>
			) : null}
			<path d={canopy(5, 640, 240, 0, 0)} fill={storm ? '#2a3a3a' : '#4f7a4a'} filter={blurId(5)} />
			<path d={canopy(6, 760, 180, 0, 0)} fill={storm ? '#22302e' : '#3f6a3a'} filter={blurId(3)} />
			<rect x={X0} y={gy} width={WW} height={1200} fill={vert(storm ? '#4a5a3a' : '#9a8a5a', storm ? '#2a3226' : '#6a5a3a')} />
			{hut(380, 1, '#d8b890', true)}
			{hut(900, 0.8, '#c9a880', false)}
			{hut(1500, 1.1, '#e0c49a', true)}
			{/* palms */}
			{[160, 1200, 1800].map((x, i) => (
				<g key={x} transform={`translate(${x},${gy})`}>
					<path d={`M0,0 Q${20 + i * 10},-200 ${10 + Math.sin(f / 12 + i) * 18},-420`} stroke="#6b4a3a" strokeWidth={18} fill="none" />
					{[-60, -20, 20, 60, 100, -100].map((a, j) => (
						<path key={j} d={`M${10 + Math.sin(f / 12 + i) * 18},-420 q${Math.sin((a * Math.PI) / 180) * 120},${-40 + Math.abs(a) * 0.8} ${Math.sin((a * Math.PI) / 180) * 200 + Math.sin(f / 8 + j) * 12},${60}`} stroke="#3f7a3a" strokeWidth={16} fill="none" strokeLinecap="round" />
					))}
				</g>
			))}
		</g>
	);
};

/** Night tint: cool and dark with a moonlit edge. Draw over a scene (inside camera or not). */
export const NightTint: React.FC<{a?: number}> = ({a = 1}) => <rect x={-600} y={-600} width={3120} height={2280} fill="#0a1430" opacity={0.45 * a} style={{mixBlendMode: 'multiply'}} />;

/** Mangrove forest (Sundarbans): stilt roots over water. */
export const Mangrove: React.FC<{f?: number; gy?: number}> = ({f = 0, gy = 760}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={2400} fill={vert('#cfe3d8', '#eef4e4')} />
		<g filter={blurId(5)}>
			<path d={canopy(7, 520, 160, 0, 0)} fill="#7a9a8a" />
		</g>
		<River f={f} y0={gy} />
		{Array.from({length: 7}).map((_, i) => {
			const x = -200 + i * 360 + (i % 2) * 60;
			const s = 0.8 + rnd(i) * 0.5;
			return (
				<g key={i} transform={`translate(${x},${gy - 40}) scale(${s})`} filter={i % 2 ? blurId(1.5) : undefined}>
					<path d="M0,-600 L0,-160" stroke="#5a4a3a" strokeWidth={40} />
					{[-140, -80, -30, 30, 80, 140].map((dx, j) => (
						<path key={j} d={`M0,-200 Q${dx * 0.6},-140 ${dx},40`} stroke="#4a3a2e" strokeWidth={12} fill="none" />
					))}
					<ellipse cx={0} cy={-640} rx={240} ry={140} fill={lit('#3f7a4a')} stroke={line('#3f7a4a')} strokeWidth={4} />
					<ellipse cx={-80} cy={-700} rx={120} ry={80} fill={lit('#4f8a5a')} />
				</g>
			);
		})}
	</g>
);
