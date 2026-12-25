// Sets for "choose your speed". World space is 1920x1080; sets paint wide so cameras can roam.
import React from 'react';
import {rnd} from '../core';
import {ball, blurId, glow, horiz, light, line, lit, mix, shade, SOFT, vert} from '../../lang/kit/paint';
import {Wall, Floor, Window} from '../../lang/kit/Scenes';
import {Motes, Shafts} from '../../lang/kit/Fx';
import {INK} from './Hero';
import {AlarmClock, Dial, Sun, Moon, dialAngle} from './Props';

const X0 = -1400;
const WW = 4800;

// ---------------------------------------------------------------- bedroom (bed left, nightstand with dial right)
export const Bed: React.FC<{night?: boolean}> = ({night}) => (
	<g>
		<ellipse cx={0} cy={905} rx={470} ry={40} fill={SOFT()} />
		<rect x={-430} y={760} width={860} height={140} rx={20} fill={lit(night ? '#4a4a80' : '#5a7ac0')} stroke={INK} strokeWidth={5} />
		<rect x={-440} y={540} width={64} height={360} rx={22} fill={horiz(night ? '#6a6ab0' : '#7a9ae0', night ? '#3a3a70' : '#4a6ab0')} stroke={INK} strokeWidth={5} />
		<rect x={-380} y={700} width={790} height={80} rx={30} fill={vert('#ffffff', '#d5dcec')} stroke={line('#d5dcec')} strokeWidth={4} />
		<ellipse cx={-260} cy={690} rx={120} ry={46} fill={ball('#ffffff')} stroke={line('#d5dcec')} strokeWidth={4} />
	</g>
);
export const Duvet: React.FC<{night?: boolean; lift?: number}> = ({night, lift = 0}) => (
	<path d={`M-180,${740 - lift * 30} Q0,${700 - lift * 20} 420,720 L430,800 Q0,830 -200,800Z`} transform="translate(1000,0)" fill={lit(night ? '#5b6cff' : '#ffb627')} stroke={INK} strokeWidth={5} />
);

export const Bedroom: React.FC<{f?: number; night?: boolean; dialA?: number; dialActive?: string; dialGlow?: number; clock?: [number, number]; ring?: number; dial?: boolean; dawn?: boolean}> = ({f = 0, night, dialA = dialAngle(2), dialActive, dialGlow = 0.4, clock = [7, 0], ring = 0, dial = true, dawn}) => {
	const wall = night ? '#3a3f7a' : dawn ? '#ffc9a8' : '#ffe0c2';
	return (
		<g>
			<Wall y={760} c={wall} lightX={night ? 1500 : 500} />
			<Window x={300} y={190} w={400} h={340} night={night} f={f} />
			{!night ? <Shafts f={f} x={310} y={210} w={380} len={900} angle={20} a={0.25} /> : null}
			{/* poster: a stopwatch */}
			<g transform="translate(1600,330) rotate(4)">
				<rect x={-100} y={-130} width={200} height={260} rx={8} fill={lit('#2b2d40')} stroke={INK} strokeWidth={4} />
				<circle cy={-10} r={62} fill={ball('#ffd23f')} stroke={INK} strokeWidth={4} />
				<path d="M0,-10 L0,-50 M0,-10 L28,6" stroke={INK} strokeWidth={6} strokeLinecap="round" />
				<text y={104} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={30} fill="#ff6b6b">
					GO FAST
				</text>
			</g>
			<Floor y={760} c={night ? '#5a4a7a' : '#c98d5a'} vy={-300} />
			<ellipse cx={1000} cy={920} rx={520} ry={80} fill={vert(night ? '#5d5aa0' : '#7ab0e0', night ? '#3e3a78' : '#4a80c0')} opacity={0.85} />
			<g transform="translate(560,0)">
				<Bed night={night} />
			</g>
			{/* nightstand */}
			<g transform="translate(1290,900)">
				<ellipse cx={0} cy={4} rx={150} ry={22} fill={SOFT()} />
				<rect x={-120} y={-190} width={240} height={190} rx={14} fill={lit(night ? '#6b5aa0' : '#e0a060')} stroke={INK} strokeWidth={5} />
				<rect x={-96} y={-140} width={192} height={56} rx={8} fill={shade(night ? '#6b5aa0' : '#e0a060', 0.08)} stroke={INK} strokeWidth={3.5} />
				<circle cx={0} cy={-112} r={7} fill={INK} />
				<g transform="translate(-60,-254) scale(0.9)">
					<AlarmClock hh={clock[0]} mm={clock[1]} ring={ring} f={f} />
				</g>
				{dial ? (
					<g transform="translate(58,-236) scale(0.42)">
						<Dial a={dialA} glowK={dialGlow} f={f} active={dialActive} labels={false} />
					</g>
				) : null}
			</g>
			<Motes f={f} n={night ? 8 : 16} x0={300} x1={1300} y0={200} y1={850} color={night ? '#c9d4ff' : '#fff6d8'} />
		</g>
	);
};

// ---------------------------------------------------------------- kitchen
export const Kitchen: React.FC<{f?: number; table?: boolean}> = ({f = 0, table = true}) => (
	<g>
		<Wall y={780} c="#d8f0e6" lightX={1300} />
		{/* tiles */}
		<g opacity={0.35}>
			{Array.from({length: 18}).map((_, i) =>
				Array.from({length: 4}).map((_, j) => <rect key={`${i}${j}`} x={-200 + i * 70} y={440 + j * 50} width={66} height={46} rx={4} fill="#fff" />),
			)}
		</g>
		<Window x={1200} y={170} w={420} h={300} f={f} />
		<Shafts f={f} x={1210} y={190} w={400} len={900} angle={-22} a={0.22} />
		<Floor y={780} c="#e0c49a" vy={-300} planks={false} />
		<g opacity={0.25}>
			{Array.from({length: 26}).map((_, i) => (
				<path key={i} d={`M${-1400 + i * 200},1080 L${960 + (-1400 + i * 200 - 960) * 0.4},780`} stroke="#a58a60" strokeWidth={3} />
			))}
		</g>
		{/* cabinets */}
		<rect x={-300} y={150} width={1300} height={220} rx={10} fill={lit('#f4efe4')} stroke={INK} strokeWidth={5} />
		{[0, 1, 2, 3, 4].map((i) => (
			<g key={i}>
				<rect x={-280 + i * 256} y={170} width={236} height={180} rx={8} fill={lit('#ffffff')} stroke={line('#e8e2d4')} strokeWidth={4} />
				<rect x={-180 + i * 256} y={290} width={40} height={10} rx={5} fill="#c9ccd4" />
			</g>
		))}
		{/* counter */}
		<rect x={-300} y={640} width={1100} height={60} rx={8} fill={lit('#3a3550')} stroke={INK} strokeWidth={5} />
		<rect x={-290} y={700} width={1080} height={200} fill={lit('#7ab0e0')} stroke={INK} strokeWidth={5} />
		{/* fridge */}
		<g transform="translate(1800,0)">
			<rect x={-150} y={200} width={300} height={700} rx={24} fill={lit('#e8eef4')} stroke={INK} strokeWidth={6} />
			<path d="M-150,470 L150,470" stroke={INK} strokeWidth={5} />
			<rect x={-130} y={300} width={14} height={120} rx={7} fill="#9aa0ac" />
			<rect x={-130} y={520} width={14} height={160} rx={7} fill="#9aa0ac" />
			<circle cx={40} cy={330} r={22} fill={ball('#ff6b6b')} />
			<rect x={60} y={560} width={50} height={60} fill="#fff" stroke={INK} strokeWidth={2} transform="rotate(6,85,590)" />
		</g>
		{table ? (
			<g transform="translate(1000,0)">
				<ellipse cx={0} cy={1000} rx={420} ry={40} fill={SOFT()} />
				<rect x={-380} y={780} width={760} height={34} rx={10} fill={lit('#c98d5a')} stroke={INK} strokeWidth={5} />
				<rect x={-340} y={814} width={26} height={190} fill={lit('#a5683a')} stroke={INK} strokeWidth={4} />
				<rect x={314} y={814} width={26} height={190} fill={lit('#a5683a')} stroke={INK} strokeWidth={4} />
			</g>
		) : null}
	</g>
);

// ---------------------------------------------------------------- bathroom
export const Bathroom: React.FC<{f?: number; steam?: number}> = ({f = 0, steam = 0}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={1700} fill={vert('#cfeaf4', '#a8d4e4')} />
		<g opacity={0.5}>
			{Array.from({length: 40}).map((_, i) =>
				Array.from({length: 12}).map((_, j) => <rect key={`${i}${j}`} x={-600 + i * 80} y={-100 + j * 80} width={76} height={76} rx={6} fill="#e8f6fc" />),
			)}
		</g>
		{/* mirror */}
		<rect x={700} y={170} width={520} height={380} rx={30} fill={vert('#e8f6ff', '#bcdcec')} stroke={INK} strokeWidth={8} />
		<path d="M760,520 L1000,200 L1060,200 L820,520Z" fill="#fff" opacity={0.4} />
		{/* sink */}
		<rect x={640} y={640} width={640} height={60} rx={20} fill={lit('#ffffff')} stroke={INK} strokeWidth={5} />
		<path d="M700,700 L1220,700 L1160,900 L760,900Z" fill={lit('#e8eef4')} stroke={INK} strokeWidth={5} />
		<path d="M960,640 L960,590 Q960,570 990,570 L1010,570" stroke="#9aa0ac" strokeWidth={14} fill="none" strokeLinecap="round" />
		{/* shower curtain */}
		<g transform="translate(-200,0)">
			<rect x={-200} y={90} width={700} height={14} rx={7} fill="#9aa0ac" />
			{Array.from({length: 7}).map((_, i) => (
				<path key={i} d={`M${-190 + i * 100},104 Q${-140 + i * 100 + Math.sin(f / 20 + i) * 8},500 ${-190 + i * 100},960 L${-90 + i * 100},960 Q${-140 + i * 100 + Math.sin(f / 20 + i) * 8},500 ${-90 + i * 100},104Z`} fill={i % 2 ? '#ffd23f' : '#ff9f40'} stroke={INK} strokeWidth={3} opacity={0.95} />
			))}
		</g>
		<rect x={X0} y={900} width={WW} height={400} fill={vert('#8ab8d4', '#6a98b4')} />
		{steam > 0 ? <rect x={X0} y={-800} width={WW} height={1800} fill="#ffffff" opacity={0.35 * steam} /> : null}
	</g>
);

// ---------------------------------------------------------------- gym
export const Gym: React.FC<{f?: number}> = ({f = 0}) => (
	<g>
		<Wall y={720} c="#ffe0b0" lightX={960} />
		<rect x={X0} y={420} width={WW} height={40} fill="#2f6fe0" />
		<rect x={X0} y={470} width={WW} height={14} fill="#ff6b6b" />
		{[200, 960, 1720].map((x) => (
			<g key={x} transform={`translate(${x},180)`}>
				<rect x={-120} y={-70} width={240} height={140} rx={10} fill={vert('#cfe8ff', '#9cc8ec')} stroke={INK} strokeWidth={5} />
				<path d="M0,-70 L0,70 M-120,0 L120,0" stroke={INK} strokeWidth={4} />
			</g>
		))}
		<g transform="translate(1600,330)">
			<rect x={-90} y={-60} width={180} height={110} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
			<rect x={-40} y={-10} width={80} height={56} fill="none" stroke="#e63946" strokeWidth={4} />
			<ellipse cy={66} rx={46} ry={10} fill="none" stroke="#ff8a1f" strokeWidth={6} />
		</g>
		<Floor y={720} c="#e8b87a" vy={-500} />
		<path d={`M${X0},880 L${X0 + WW},880`} stroke="#fff" strokeWidth={6} opacity={0.8} />
		<ellipse cx={960} cy={930} rx={240} ry={50} fill="none" stroke="#fff" strokeWidth={6} opacity={0.8} />
	</g>
);

// ---------------------------------------------------------------- city street (custom, with day/night/frozen)
export const Street: React.FC<{f?: number; scroll?: number; sky?: [string, string]; rain?: boolean; night?: boolean; gy?: number; lightsOn?: boolean}> = ({f = 0, scroll = 0, sky, rain, night, gy = 900, lightsOn}) => {
	const [sa, sb] = sky ?? (night ? ['#141a44', '#3a2f70'] : rain ? ['#8a98b0', '#c4ccd8'] : ['#7cc6ff', '#e0f4ff']);
	const bcol = ['#ff9f80', '#ffd08a', '#9fd0ff', '#c9a0ff', '#8fe0b0', '#ffb0c8'];
	return (
		<g>
			<rect x={X0} y={-800} width={WW} height={1800} fill={vert(sa, sb)} />
			<g filter={blurId(5)} opacity={0.7}>
				{Array.from({length: 30}).map((_, i) => {
					const span = 30 * 170;
					const x = (((i * 170 - scroll * 0.2) % span) + span) % span - 1600;
					const h = 220 + rnd(i * 3) * 320;
					return <rect key={i} x={x} y={gy - 300 - h} width={150} height={h + 20} fill={mix(night ? '#3a3a70' : '#9db8d6', sb, 0.35)} />;
				})}
			</g>
			{Array.from({length: 16}).map((_, i) => {
				const span = 16 * 360;
				const x = (((i * 360 - scroll * 0.6) % span) + span) % span - 1500;
				const h = 300 + rnd(i * 7) * 260;
				const c = bcol[i % bcol.length];
				const bc = night ? mix(c, '#2a2a50', 0.6) : rain ? mix(c, '#8a98b0', 0.35) : c;
				return (
					<g key={i} transform={`translate(${x},${gy - 120})`}>
						<rect x={0} y={-h} width={320} height={h} fill={lit(bc)} stroke={INK} strokeWidth={4} />
						<rect x={-10} y={-h - 18} width={340} height={22} rx={4} fill={lit(shade(bc, 0.2))} stroke={INK} strokeWidth={4} />
						{Array.from({length: Math.floor(h / 90)}).map((_, r) =>
							[0, 1, 2].map((cc) => (
								<rect key={`${r}${cc}`} x={30 + cc * 96} y={-h + 30 + r * 90} width={66} height={56} rx={6} fill={night ? (rnd(i * 13 + r * 3 + cc) > 0.4 || lightsOn ? '#ffe08a' : '#2a2a50') : vert('#d8f0ff', '#8ab8e0')} stroke={INK} strokeWidth={3} />
							)),
						)}
						<rect x={110} y={-100} width={100} height={100} rx={6} fill={lit(shade(bc, 0.35))} stroke={INK} strokeWidth={3} />
					</g>
				);
			})}
			{/* sidewalk + road */}
			<rect x={X0} y={gy - 120} width={WW} height={120} fill={vert('#d8d2c4', '#bfb8a8')} />
			{Array.from({length: 40}).map((_, i) => {
				const x = (((i * 140 - scroll) % 5600) + 5600) % 5600 - 1400;
				return <path key={i} d={`M${x},${gy - 120} L${x - 30},${gy}`} stroke="#a8a090" strokeWidth={3} />;
			})}
			<rect x={X0} y={gy} width={WW} height={20} fill={lit('#8a8478')} />
			<rect x={X0} y={gy + 20} width={WW} height={400} fill={vert(night ? '#2a2a3a' : '#4a4a58', night ? '#1a1a28' : '#33333f')} />
			{Array.from({length: 30}).map((_, i) => {
				const x = (((i * 220 - scroll * 1.2) % 6600) + 6600) % 6600 - 1400;
				return <rect key={i} x={x} y={gy + 120} width={120} height={14} rx={4} fill="#f4f1ea" opacity={0.8} />;
			})}
			{rain ? <rect x={X0} y={-800} width={WW} height={1800} fill="#6a7890" opacity={0.12} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- park with fountain
export const Park: React.FC<{f?: number; children?: React.ReactNode}> = ({f = 0, children}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={1700} fill={vert('#7cc6ff', '#e0f4ff')} />
		<g filter={blurId(5)}>
			{Array.from({length: 12}).map((_, i) => (
				<ellipse key={i} cx={-600 + i * 330} cy={640} rx={220} ry={160} fill={mix('#5cae6b', '#cfe8ff', 0.35)} />
			))}
		</g>
		<rect x={X0} y={660} width={WW} height={600} fill={vert('#8fd07a', '#5aa04a')} />
		<path d={`M${X0},820 Q960,760 3400,820 L3400,900 Q960,840 ${X0},900Z`} fill="#e8d8b0" opacity={0.9} />
		{[-200, 300, 1500, 2100].map((x, i) => (
			<g key={x} transform={`translate(${x},700)`}>
				<rect x={-16} y={-200} width={32} height={210} fill={lit('#8a5a3b')} stroke={INK} strokeWidth={4} />
				<circle cy={-260} r={130} fill={ball('#5cae6b')} stroke={INK} strokeWidth={5} />
				<circle cx={-70} cy={-210} r={80} fill={ball('#4a9a5a')} stroke={INK} strokeWidth={5} />
				<circle cx={80} cy={-200} r={74} fill={ball('#62b872')} stroke={INK} strokeWidth={5} />
			</g>
		))}
		{children}
	</g>
);

// ---------------------------------------------------------------- sky cycle (for time-lapse) + skyline
/** t = time of day in hours (0..24). Draws sky gradient, sun/moon arc, stars and clouds. */
export const SkyCycle: React.FC<{t: number; f?: number; cloudSpeed?: number; w?: number; h?: number; stars?: number}> = ({t, f = 0, cloudSpeed = 1, w = 1920, h = 1080, stars = 1}) => {
	const day = Math.max(0, Math.sin(((t - 6) / 12) * Math.PI)); // 0 at 6/18h, 1 at noon
	const dusk = Math.max(0, 1 - Math.abs(t - 18.5) / 1.6) + Math.max(0, 1 - Math.abs(t - 6) / 1.4);
	const top = mix(mix('#0b1033', '#3a8ae0', day), '#ff7a5a', Math.min(1, dusk) * 0.5);
	const bot = mix(mix('#2a2060', '#cfeaff', day), '#ffc27a', Math.min(1, dusk) * 0.8);
	const sa = ((t - 6) / 12) * Math.PI; // sun angle
	const ma = ((t - 18) / 12) * Math.PI;
	return (
		<g>
			<rect x={X0} y={-800} width={WW} height={2000} fill={vert(top, bot)} />
			{day < 0.4
				? Array.from({length: 90}).map((_, i) => {
						const a = (i * 2.3 + (t / 24) * Math.PI * 2 * stars) % (Math.PI * 2);
						const r = 300 + rnd(i) * 1100;
						return <circle key={i} cx={w / 2 + Math.cos(a) * r} cy={h + 200 - Math.abs(Math.sin(a)) * r} r={1.5 + rnd(i + 4) * 2} fill="#fff" opacity={(0.4 - day) * 2.2} />;
					})
				: null}
			{t > 5 && t < 19 ? (
				<g transform={`translate(${w / 2 - Math.cos(sa) * w * 0.55},${h * 0.85 - Math.sin(sa) * h * 0.75})`}>
					<Sun r={64} />
				</g>
			) : null}
			{t > 17 || t < 7 ? (
				<g transform={`translate(${w / 2 - Math.cos(ma < 0 ? ma + Math.PI * 2 : ma) * w * 0.55},${h * 0.85 - Math.sin(ma < 0 ? ma + Math.PI * 2 : ma) * h * 0.7})`}>
					<Moon r={46} />
				</g>
			) : null}
			<g filter={blurId(3)} opacity={0.4 + day * 0.5}>
				{Array.from({length: 7}).map((_, i) => {
					const span = 3600;
					const x = (((i * 520 + t * 260 * cloudSpeed) % span) + span) % span - 900;
					return <ellipse key={i} cx={x} cy={160 + (i % 3) * 110} rx={180 + (i % 2) * 90} ry={46 + (i % 3) * 14} fill={mix('#ffffff', '#ffb08a', Math.min(1, dusk) * 0.5)} />;
				})}
			</g>
		</g>
	);
};

export const Skyline: React.FC<{t: number; gy?: number; trails?: number; f?: number}> = ({t, gy = 900, trails = 0, f = 0}) => {
	const day = Math.max(0, Math.sin(((t - 6) / 12) * Math.PI));
	const night = 1 - day;
	return (
		<g>
			{Array.from({length: 14}).map((_, i) => {
				const x = -300 + i * 190;
				const hh = 260 + rnd(i * 5) * 380;
				const c = mix(mix('#3a3f6a', '#9db8d6', day), '#1a1a33', night * 0.4);
				return (
					<g key={i}>
						<rect x={x} y={gy - hh} width={170} height={hh} fill={c} stroke={INK} strokeWidth={3} />
						{Array.from({length: Math.floor(hh / 60)}).map((_, r) =>
							[0, 1, 2].map((cc) => {
								const on = rnd(i * 31 + r * 7 + cc + Math.floor(t * 3)) > 0.45;
								return <rect key={`${r}${cc}`} x={x + 16 + cc * 52} y={gy - hh + 20 + r * 60} width={34} height={36} rx={3} fill={night > 0.5 && on ? '#ffe08a' : mix('#8ab8e0', '#2a2a50', night)} />;
							}),
						)}
					</g>
				);
			})}
			<rect x={X0} y={gy} width={WW} height={400} fill={mix('#4a4a58', '#1a1a28', night)} />
			{trails > 0
				? [0, 1, 2, 3].map((k) => (
						<rect key={k} x={X0} y={gy + 30 + k * 26} width={WW} height={8} rx={4} fill={k % 2 ? '#ff5a5a' : '#fff6c0'} opacity={trails * (0.5 + 0.5 * Math.sin(f / 3 + k))} filter={blurId(3)} />
					))
				: null}
		</g>
	);
};

// ---------------------------------------------------------------- host studio backdrop
export const HostBG: React.FC<{f?: number; c1?: string; c2?: string; accent?: string; ticks?: boolean}> = ({f = 0, c1 = '#2b2d60', c2 = '#14152e', accent = '#ffd23f', ticks = true}) => (
	<g>
		<rect x={X0} y={-800} width={WW} height={2200} fill={vert(c1, c2)} />
		<circle cx={960} cy={500} r={700} fill={glow(light(c1, 0.25), 0.6)} />
		{ticks ? (
			<g transform={`translate(960,500) rotate(${f * 0.15})`} opacity={0.22}>
				<circle r={420} fill="none" stroke={accent} strokeWidth={4} />
				<circle r={470} fill="none" stroke={accent} strokeWidth={2} strokeDasharray="4 18" />
				{Array.from({length: 60}).map((_, i) => (
					<line key={i} x1={0} y1={-420} x2={0} y2={i % 5 === 0 ? -380 : -402} stroke={accent} strokeWidth={i % 5 === 0 ? 8 : 3} transform={`rotate(${i * 6})`} />
				))}
			</g>
		) : null}
		<Motes f={f} n={20} x0={0} x1={1920} y0={0} y1={1080} color={accent} />
		<ellipse cx={960} cy={1000} rx={700} ry={90} fill={glow('#000000', 0.35)} />
		<rect x={X0} y={980} width={WW} height={300} fill={vert(shade(c2, 0.1), '#07071a')} />
	</g>
);

// ---------------------------------------------------------------- party / dining room
export const Room: React.FC<{f?: number; c?: string; floor?: string; lamp?: boolean; window?: boolean; night?: boolean}> = ({f = 0, c = '#ffd8c0', floor = '#c98d5a', lamp = true, window: win = true, night}) => (
	<g>
		<Wall y={780} c={c} lightX={900} />
		<g opacity={0.16}>
			{Array.from({length: 30}).map((_, i) => (
				<path key={i} d={`M${-1400 + i * 160},-800 L${-1400 + i * 160},760`} stroke={shade(c, 0.4)} strokeWidth={20} />
			))}
		</g>
		{win ? <Window x={1300} y={200} w={380} h={330} night={night} f={f} /> : null}
		{lamp ? (
			<g transform="translate(960,0)">
				<path d="M0,-100 L0,120" stroke={INK} strokeWidth={4} />
				<path d="M-90,200 L90,200 L50,120 L-50,120Z" fill={vert('#fff3c0', '#ffc25a')} stroke={INK} strokeWidth={4} />
				<circle cy={260} r={320} fill={glow('#ffd88a', 0.3)} />
			</g>
		) : null}
		<Floor y={780} c={floor} vy={-300} />
	</g>
);
export const Table: React.FC<{w?: number; c?: string; cloth?: string}> = ({w = 760, c = '#a5683a', cloth}) => (
	<g>
		<ellipse cx={0} cy={250} rx={w * 0.55} ry={36} fill={SOFT()} />
		<rect x={-w / 2} y={0} width={w} height={34} rx={10} fill={lit(c)} stroke={INK} strokeWidth={5} />
		{cloth ? <path d={`M${-w / 2 - 10},0 L${w / 2 + 10},0 L${w / 2 + 20},80 L${-w / 2 - 20},80Z`} fill={lit(cloth)} stroke={INK} strokeWidth={4} /> : null}
		<rect x={-w / 2 + 30} y={34} width={26} height={210} fill={lit(shade(c, 0.15))} stroke={INK} strokeWidth={4} />
		<rect x={w / 2 - 56} y={34} width={26} height={210} fill={lit(shade(c, 0.15))} stroke={INK} strokeWidth={4} />
	</g>
);

/** Bunting flags across the top. */
export const Bunting: React.FC<{y?: number; f?: number}> = ({y = 120, f = 0}) => (
	<g>
		<path d={`M-200,${y} Q960,${y + 120} 2120,${y}`} stroke={INK} strokeWidth={3} fill="none" />
		{Array.from({length: 22}).map((_, i) => {
			const t = i / 21;
			const x = -200 + t * 2320;
			const yy = y + Math.sin(t * Math.PI) * 60 + 2;
			return <path key={i} d={`M${x - 26},${yy} L${x + 26},${yy} L${x},${yy + 56}Z`} fill={['#ff6b6b', '#ffd23f', '#5fb4ff', '#7bd36a', '#c08bff'][i % 5]} stroke={INK} strokeWidth={2.5} transform={`rotate(${Math.sin(f / 15 + i) * 4},${x},${yy})`} />;
		})}
	</g>
);
