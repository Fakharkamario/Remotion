// Props for the tiger episode: basket, deer, mango tree, croc, piglets, camera trap, jeep, etc.
import React from 'react';
import {rnd} from '../core';
import {ball, glow, horiz, light, line, lit, shade, vert, SOFT} from '../../lang/kit/paint';
import {STRIPE} from './Tiger';

const INK = '#24162e';
const OL = 4;
export const Shadow: React.FC<{x?: number; y?: number; rx: number; ry?: number}> = ({x = 0, y = 0, rx, ry}) => <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx * 0.2} fill={SOFT()} />;

/** Woven basket, origin = bottom centre. Children drawn inside (baby). */
export const Basket: React.FC<{s?: number; rot?: number; children?: React.ReactNode; blanket?: string}> = ({s = 1, rot = 0, children, blanket = '#ff9fb2'}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<path d="M-150,-70 Q0,-110 150,-70 L120,0 Q0,16 -120,0Z" fill={lit('#c98d4a')} stroke={line('#c98d4a')} strokeWidth={OL} />
		<path d="M-130,-80 Q0,-30 130,-80 Q120,-120 0,-126 Q-120,-120 -130,-80Z" fill={lit(blanket)} stroke={line(blanket)} strokeWidth={OL} />
		{children}
		<path d="M-150,-70 Q0,-30 150,-70 L120,0 Q0,16 -120,0Z" fill={lit('#d9a05a')} stroke={line('#c98d4a')} strokeWidth={OL} />
		{Array.from({length: 9}).map((_, i) => (
			<path key={i} d={`M${-130 + i * 32},${-60 + Math.abs(i - 4) * 2} L${-112 + i * 28},0`} stroke={shade('#d9a05a', 0.2)} strokeWidth={4} />
		))}
		{[0, 1, 2].map((i) => (
			<path key={`h${i}`} d={`M-140,${-50 + i * 20} Q0,${-14 + i * 18} 140,${-50 + i * 20}`} stroke={light('#d9a05a', 0.12)} strokeWidth={5} fill="none" opacity={0.7} />
		))}
		<path d="M-150,-70 Q0,-30 150,-70" stroke={line('#c98d4a')} strokeWidth={10} fill="none" strokeLinecap="round" />
	</g>
);

/** Chital deer, side view facing +x. Origin = hooves. */
export const Deer: React.FC<{f?: number; s?: number; phase?: number; walk?: number; run?: boolean; alert?: boolean; c?: string; head?: number; eat?: boolean}> = ({f = 0, s = 1, phase = 0, walk = 0, run, alert, c = '#c98a4a', head = 0, eat}) => {
	const p = phase * Math.PI * 2;
	const amp = run ? 1 : walk;
	const A = run ? 46 : 22;
	const leg = (x: number, off: number, far: boolean) => {
		const a = A * amp * Math.sin(p + off);
		const k = Math.max(0, Math.cos(p + off)) * amp * (run ? 50 : 20);
		const lc = far ? shade(c, 0.12) : c;
		return <path key={`${x}${off}`} d={`M${x},-150 L${x + a * 0.6},${-80} L${x + a},${-k * 0.4}`} stroke={lc} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
	};
	const by = run ? -10 * Math.abs(Math.sin(p)) : 0;
	const hdy = eat ? 110 : alert ? -30 : 0;
	return (
		<g transform={`scale(${s})`}>
			<Shadow rx={120} y={2} />
			{leg(-70, Math.PI, true)}
			{leg(60, 0, true)}
			<g transform={`translate(0,${by})`}>
				<path d="M-120,-190 Q-120,-240 -60,-238 L60,-236 Q110,-236 110,-190 Q108,-140 60,-136 L-80,-136 Q-122,-140 -120,-190Z" fill={lit(c)} stroke={line(c)} strokeWidth={OL} />
				<path d="M-100,-150 Q0,-130 96,-152" stroke="#fff3e0" strokeWidth={14} fill="none" opacity={0.8} />
				{Array.from({length: 12}).map((_, i) => (
					<circle key={i} cx={-90 + (i % 6) * 34 + (i > 5 ? 16 : 0)} cy={-214 + (i > 5 ? 26 : 0)} r={6} fill="#fff6e6" opacity={0.85} />
				))}
				<path d="M-118,-212 q-22,-4 -24,14" stroke={c} strokeWidth={14} strokeLinecap="round" fill="none" />
				<path d="M-120,-206 q-14,0 -18,12" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" />
				{/* neck + head */}
				<g transform={`translate(80,-220) rotate(${head + (eat ? 70 : alert ? -12 : 0)})`}>
					<path d="M0,0 L40,-90 L70,-84 L40,10Z" fill={lit(c)} stroke={line(c)} strokeWidth={OL} strokeLinejoin="round" />
					<g transform="translate(56,-100)">
						<path d="M-6,-10 L-22,-70 M-16,-48 L-36,-60 M6,-12 L10,-74 M8,-50 L26,-62" stroke="#7a5a3a" strokeWidth={7} strokeLinecap="round" fill="none" />
						<ellipse cx={-20} cy={-6} rx={20} ry={9} fill={lit(c)} stroke={line(c)} strokeWidth={3} transform="rotate(-30 -20 -6)" />
						<path d="M-14,-14 Q20,-20 52,6 Q50,20 34,22 Q4,24 -14,8Z" fill={lit(c)} stroke={line(c)} strokeWidth={OL} strokeLinejoin="round" />
						<circle cx={50} cy={8} r={6} fill={INK} />
						<ellipse cx={10} cy={-4} rx={alert ? 9 : 7} ry={alert ? 9 : 7} fill={INK} />
						<circle cx={12} cy={-7} r={2.5} fill="#fff" />
					</g>
				</g>
			</g>
			{leg(-60, 0, false)}
			{leg(70, Math.PI, false)}
			{/* hide hdy warn */}
			{hdy ? null : null}
		</g>
	);
};

export const Mango: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<path d="M0,-30 Q30,-30 30,4 Q26,34 -4,32 Q-30,26 -26,-4 Q-22,-30 0,-30Z" fill={ball('#ffb627')} stroke={line('#e8902a')} strokeWidth={3.5} />
		<path d="M-14,-22 Q-24,-6 -16,10" stroke="#ff6b3a" strokeWidth={6} opacity={0.5} fill="none" strokeLinecap="round" />
		<path d="M2,-30 q4,-12 18,-16" stroke="#4a7a2a" strokeWidth={4} fill="none" />
		<path d="M10,-38 q16,-10 28,0 q-14,10 -28,0" fill={lit('#5aa83a')} />
	</g>
);

/** Mango tree, origin = trunk base. */
export const MangoTree: React.FC<{f?: number; s?: number; mangos?: number; gone?: number}> = ({f = 0, s = 1, mangos = 6, gone = -1}) => (
	<g transform={`scale(${s})`}>
		<path d="M-40,0 Q-30,-200 -10,-380 L20,-380 Q40,-200 50,0Z" fill={horiz('#8a6a4a', '#5a3e2c')} stroke={line('#6b4a3a')} strokeWidth={OL} />
		<path d="M0,-300 Q-120,-360 -200,-420 M10,-320 Q120,-380 210,-440" stroke="#6b4a3a" strokeWidth={22} fill="none" strokeLinecap="round" />
		{[[-200, -520, 170], [0, -600, 210], [200, -530, 170], [-90, -450, 150], [110, -450, 150]].map(([x, y, r], i) => (
			<circle key={i} cx={x + Math.sin(f / 40 + i) * 3} cy={y} r={r} fill={ball(i % 2 ? '#3f8f3a' : '#2f7a2f')} stroke={line('#2f7a2f')} strokeWidth={OL} />
		))}
		{Array.from({length: mangos}).map((_, i) =>
			i === gone ? null : (
				<g key={i} transform={`translate(${-200 + i * 80},${-430 + (i % 2) * 70})`}>
					<Mango s={0.8} />
				</g>
			),
		)}
	</g>
);

export const Rock: React.FC<{s?: number; c?: string}> = ({s = 1, c = '#8a8a96'}) => (
	<g transform={`scale(${s})`}>
		<path d="M-22,8 Q-26,-12 -8,-20 Q14,-24 22,-6 Q26,10 8,14 Q-16,16 -22,8Z" fill={ball(c)} stroke={line(c)} strokeWidth={3.5} />
	</g>
);

/** Big leafy branch, held at origin, extending up-right. */
export const Branch: React.FC<{s?: number; rot?: number; f?: number}> = ({s = 1, rot = 0, f = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<path d="M0,0 L0,-300 M0,-160 L-70,-240 M0,-220 L60,-290" stroke="#6b4a3a" strokeWidth={14} strokeLinecap="round" fill="none" />
		{[[0, -310], [-70, -250], [60, -300], [-30, -200], [40, -200]].map(([x, y], i) => (
			<ellipse key={i} cx={x} cy={y} rx={60} ry={40} fill={ball(i % 2 ? '#4f9a3a' : '#3f8a32')} stroke={line('#3f8a32')} strokeWidth={3} transform={`rotate(${Math.sin(f / 6 + i) * 8} ${x} ${y})`} />
		))}
	</g>
);

export const Butterfly: React.FC<{f: number; s?: number; c?: string}> = ({f, s = 1, c = '#5fb4ff'}) => {
	const w = Math.abs(Math.sin(f / 3));
	return (
		<g transform={`scale(${s})`}>
			<ellipse cx={-14 * w} cy={-8} rx={18 * w + 3} ry={16} fill={lit(c)} stroke={INK} strokeWidth={2.5} />
			<ellipse cx={14 * w} cy={-8} rx={18 * w + 3} ry={16} fill={lit(c)} stroke={INK} strokeWidth={2.5} />
			<ellipse cx={0} cy={0} rx={3} ry={14} fill={INK} />
		</g>
	);
};

/** Sleepy crocodile in water (only head/back above the surface). Origin = water line. */
export const Croc: React.FC<{f?: number; s?: number; eye?: number}> = ({f = 0, s = 1, eye = 0.2}) => (
	<g transform={`scale(${s})`}>
		<path d="M-300,0 Q-200,-40 -40,-34 L160,-30 Q240,-26 260,-8 Q240,4 160,4 L-300,6Z" fill={lit('#5a7a3a')} stroke={line('#5a7a3a')} strokeWidth={OL} />
		{Array.from({length: 9}).map((_, i) => (
			<path key={i} d={`M${-280 + i * 34},-14 l10,-18 l10,18`} fill={shade('#5a7a3a', 0.1)} stroke={line('#5a7a3a')} strokeWidth={2} />
		))}
		<g transform="translate(150,-36)">
			<ellipse rx={26} ry={16} fill={ball('#6a8a42')} stroke={line('#5a7a3a')} strokeWidth={3} />
			<ellipse rx={12} ry={10 * eye + 1} fill="#e8d84a" stroke={INK} strokeWidth={2} />
			<path d="M-14,-2 Q0,4 14,-2" stroke={INK} strokeWidth={3.5} fill="none" opacity={eye < 0.3 ? 1 : 0} />
		</g>
		<text x={170} y={-70} fontFamily="Luckiest Guy" fontSize={36} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={0.9 * (0.5 + 0.5 * Math.sin(f / 10))}>
			z
		</text>
		<path d={`M-320,6 q40,-10 80,0 q40,10 80,0`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.5} />
	</g>
);

/** Piglet wearing a little tiger-striped vest, facing +x. Origin = feet. */
export const Piglet: React.FC<{f?: number; s?: number; bounce?: number}> = ({f = 0, s = 1, bounce = 0}) => {
	const b = Math.abs(Math.sin(f / 5 + bounce)) * 6;
	return (
		<g transform={`scale(${s})`}>
			<Shadow rx={70} y={2} />
			{[-40, -18, 22, 44].map((x, i) => (
				<rect key={x} x={x - 7} y={-40} width={14} height={40} rx={6} fill={lit('#f4a3a8')} stroke={line('#f4a3a8')} strokeWidth={3} transform={`rotate(${(i % 2 ? 1 : -1) * Math.sin(f / 5) * 10} ${x} -40)`} />
			))}
			<g transform={`translate(0,${-b})`}>
				<path d="M-62,-36 q-20,-10 -12,-26 q10,8 4,16" stroke="#f4a3a8" strokeWidth={5} fill="none" strokeLinecap="round" />
				<ellipse cx={0} cy={-70} rx={66} ry={44} fill={ball('#ffb7bc')} stroke={line('#f4a3a8')} strokeWidth={OL} />
				{/* vest */}
				<path d="M-36,-108 Q0,-116 32,-108 L40,-36 Q0,-28 -44,-36Z" fill={lit('#f0892a')} stroke={line('#f0892a')} strokeWidth={3} />
				{[-26, -8, 10, 26].map((x) => (
					<path key={x} d={`M${x},-110 q-6,20 2,36`} stroke={STRIPE} strokeWidth={6} fill="none" strokeLinecap="round" />
				))}
				<g transform="translate(62,-84)">
					<circle r={34} fill={ball('#ffb7bc')} stroke={line('#f4a3a8')} strokeWidth={OL} />
					<path d="M-20,-26 L-10,-50 L4,-30Z" fill={lit('#f4a3a8')} stroke={line('#f4a3a8')} strokeWidth={3} />
					<ellipse cx={28} cy={6} rx={12} ry={14} fill={lit('#ff9aa5')} stroke={line('#f4a3a8')} strokeWidth={3} />
					<circle cx={26} cy={2} r={2.5} fill={INK} />
					<circle cx={32} cy={10} r={2.5} fill={INK} />
					<circle cx={6} cy={-8} r={5} fill={INK} />
					<circle cx={8} cy={-10} r={1.8} fill="#fff" />
					<path d="M0,16 q8,6 16,0" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
				</g>
			</g>
		</g>
	);
};

/** Camera trap strapped to a tree, LED blinks when `flash` > 0. Origin = centre. */
export const CameraTrap: React.FC<{s?: number; flash?: number; led?: boolean}> = ({s = 1, flash = 0, led}) => (
	<g transform={`scale(${s})`}>
		<rect x={-70} y={-24} width={140} height={20} fill="#3a2a1e" />
		<rect x={-56} y={-80} width={112} height={150} rx={18} fill={lit('#6a7a4a')} stroke={line('#6a7a4a')} strokeWidth={OL} />
		<path d="M-56,-60 q30,20 50,0 q30,-16 56,4" stroke="#4a5a32" strokeWidth={10} fill="none" opacity={0.7} />
		<rect x={-34} y={-50} width={68} height={40} rx={10} fill="#1f2328" stroke={INK} strokeWidth={3} />
		<circle cx={0} cy={22} r={26} fill={ball('#2a2f3a')} stroke={INK} strokeWidth={4} />
		<circle cx={0} cy={22} r={13} fill={ball('#4a6aa8')} />
		<circle cx={-6} cy={16} r={5} fill="#fff" opacity={0.8} />
		<circle cx={34} cy={-62} r={6} fill={led ? '#ff3b3b' : '#5a1a1a'} />
		{led ? <circle cx={34} cy={-62} r={20} fill={glow('#ff3b3b', 0.7)} /> : null}
		{flash > 0 ? <circle cx={0} cy={-30} r={300 * flash} fill={glow('#ffffff', flash)} /> : null}
	</g>
);

/** Safari jeep, facing +x. Origin = ground under centre. */
export const Jeep: React.FC<{f?: number; s?: number; moving?: boolean}> = ({f = 0, s = 1, moving}) => {
	const b = moving ? Math.sin(f / 2) * 2 : 0;
	const wheel = (x: number) => (
		<g transform={`translate(${x},-50) rotate(${moving ? f * 12 : 0})`}>
			<circle r={50} fill={ball('#2a2a30')} stroke={INK} strokeWidth={OL} />
			<circle r={24} fill={ball('#9aa0a8')} stroke={INK} strokeWidth={3} />
			<path d="M-24,0 L24,0 M0,-24 L0,24" stroke="#5a5f68" strokeWidth={4} />
		</g>
	);
	return (
		<g transform={`scale(${s})`}>
			<Shadow rx={280} y={2} />
			<g transform={`translate(0,${b})`}>
				<path d="M-260,-60 L-260,-170 L80,-170 L150,-110 L270,-100 L270,-60Z" fill={lit('#7a8a4a')} stroke={line('#7a8a4a')} strokeWidth={OL} strokeLinejoin="round" />
				<path d="M-240,-170 L-240,-300 M60,-170 L40,-300 M-250,-300 L60,-300" stroke="#3a3a30" strokeWidth={10} strokeLinecap="round" />
				<path d="M80,-170 L60,-260" stroke="#3a3a30" strokeWidth={8} />
				<path d="M86,-166 L66,-250 L96,-250 L140,-116Z" fill="#bfe3ff" opacity={0.7} stroke={INK} strokeWidth={3} />
				<rect x={-200} y={-140} width={160} height={60} rx={8} fill={shade('#7a8a4a', 0.08)} stroke={line('#7a8a4a')} strokeWidth={3} />
				<text x={-120} y={-98} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#f4f1dc">
					TIGER RESEARCH
				</text>
				<circle cx={258} cy={-84} r={12} fill={ball('#fff6c0')} />
			</g>
			{wheel(-160)}
			{wheel(170)}
		</g>
	);
};

/** Laptop/monitor with a photo inside; children drawn into a 640x400 screen. Origin = base centre. */
export const Laptop: React.FC<{s?: number; children?: React.ReactNode; id: string}> = ({s = 1, children, id}) => (
	<g transform={`scale(${s})`}>
		<path d="M-380,0 L380,0 L340,-30 L-340,-30Z" fill={lit('#c9ccd6')} stroke={line('#9aa0b0')} strokeWidth={OL} />
		<rect x={-340} y={-470} width={680} height={440} rx={20} fill={lit('#3a3f4a')} stroke={INK} strokeWidth={OL} />
		<clipPath id={id}>
			<rect x={-320} y={-450} width={640} height={400} rx={8} />
		</clipPath>
		<g clipPath={`url(#${id})`}>
			<rect x={-320} y={-450} width={640} height={400} fill="#1a2a1a" />
			<g transform="translate(-320,-450)">{children}</g>
		</g>
		<path d="M-300,-440 L-120,-440 L-300,-150Z" fill="#fff" opacity={0.06} />
	</g>
);

/** Face mask worn on the back of the head (Sundarbans). Origin = face centre. */
export const Mask: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<ellipse rx={56} ry={66} fill={ball('#f2d8b8')} stroke={line('#c9a47a')} strokeWidth={OL} />
		<ellipse cx={-20} cy={-10} rx={10} ry={13} fill="#fff" stroke={INK} strokeWidth={3} />
		<ellipse cx={20} cy={-10} rx={10} ry={13} fill="#fff" stroke={INK} strokeWidth={3} />
		<circle cx={-20} cy={-8} r={6} fill={INK} />
		<circle cx={20} cy={-8} r={6} fill={INK} />
		<path d="M-34,-30 l20,-6 M34,-30 l-20,-6" stroke={INK} strokeWidth={4} strokeLinecap="round" />
		<path d="M-16,30 q16,8 32,0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
		<path d="M-56,0 L-80,0 M56,0 L80,0" stroke="#6b4a3a" strokeWidth={5} />
	</g>
);

/** Upright vacuum cleaner, origin = floor. */
export const Vacuum: React.FC<{f?: number; s?: number; on?: boolean}> = ({f = 0, s = 1, on}) => {
	const j = on ? Math.sin(f * 2) * 2 : 0;
	return (
		<g transform={`translate(${j},0) scale(${s})`}>
			<Shadow rx={120} y={2} />
			<rect x={-100} y={-50} width={200} height={50} rx={16} fill={lit('#7b5cff')} stroke={line('#7b5cff')} strokeWidth={OL} />
			<rect x={-50} y={-260} width={100} height={220} rx={30} fill={lit('#9b7dff')} stroke={line('#7b5cff')} strokeWidth={OL} />
			<rect x={-30} y={-230} width={60} height={110} rx={20} fill="#c9e8ff" opacity={0.8} stroke={INK} strokeWidth={3} />
			<path d="M0,-260 L-10,-430 L40,-440" stroke="#3a3f58" strokeWidth={14} fill="none" strokeLinecap="round" />
			{on ? <circle cx={0} cy={-20} r={160} fill={glow('#ffffff', 0.2)} /> : null}
			<circle cx={-20} cy={-176} r={6} fill="#fff" opacity={0.8} />
		</g>
	);
};

/** Beehive hanging from a branch, origin = attach point. */
export const Hive: React.FC<{f?: number; s?: number; bees?: number}> = ({f = 0, s = 1, bees = 6}) => (
	<g transform={`scale(${s})`}>
		<path d="M-200,0 L200,0" stroke="#6b4a3a" strokeWidth={20} strokeLinecap="round" />
		<path d="M-60,0 Q-80,120 0,170 Q80,120 60,0Z" fill={lit('#e8b84a')} stroke={line('#c98d2a')} strokeWidth={OL} />
		{[30, 60, 90, 120].map((y) => (
			<path key={y} d={`M${-70 + y * 0.1},${y} Q0,${y + 14} ${70 - y * 0.1},${y}`} stroke={shade('#e8b84a', 0.2)} strokeWidth={4} fill="none" />
		))}
		<ellipse cx={0} cy={110} rx={12} ry={8} fill="#3a2418" />
		{Array.from({length: bees}).map((_, i) => {
			const a = f / 10 + i * 1.3;
			const x = Math.cos(a) * (90 + i * 10);
			const y = 80 + Math.sin(a * 1.7) * 60;
			return (
				<g key={i} transform={`translate(${x},${y})`}>
					<ellipse rx={9} ry={6} fill="#ffd23f" stroke={INK} strokeWidth={2} />
					<path d="M-2,-6 L-2,6 M3,-6 L3,6" stroke={INK} strokeWidth={2} />
					<ellipse cx={0} cy={-8} rx={6} ry={4} fill="#fff" opacity={0.8} />
				</g>
			);
		})}
	</g>
);

/** Gym climbing rope from top of frame to y. */
export const Rope: React.FC<{x: number; y0: number; y1: number; sway?: number}> = ({x, y0, y1, sway = 0}) => (
	<g>
		<path d={`M${x},${y0} Q${x + sway},${(y0 + y1) / 2} ${x + sway * 1.5},${y1}`} stroke="#c9a46a" strokeWidth={22} fill="none" />
		<path d={`M${x},${y0} Q${x + sway},${(y0 + y1) / 2} ${x + sway * 1.5},${y1}`} stroke="#8a6a3a" strokeWidth={22} fill="none" strokeDasharray="6 10" />
	</g>
);

/** Meat chunk (cartoon). */
export const Meat: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M-40,-10 Q-44,-40 -6,-42 Q40,-40 40,-6 Q36,22 0,22 Q-36,20 -40,-10Z" fill={ball('#d9545a')} stroke={line('#b03a40')} strokeWidth={3.5} />
		<path d="M-20,-20 q20,-10 40,6" stroke="#ffb3b8" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
		<path d="M30,0 L70,10" stroke="#f4f1ea" strokeWidth={14} strokeLinecap="round" />
		<circle cx={74} cy={4} r={9} fill="#f4f1ea" />
		<circle cx={74} cy={18} r={9} fill="#f4f1ea" />
	</g>
);

export const Burger: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M-40,-10 Q-40,-44 0,-44 Q40,-44 40,-10Z" fill={ball('#e8a84a')} stroke={line('#c98a3a')} strokeWidth={3} />
		<rect x={-44} y={-12} width={88} height={8} rx={4} fill="#5aa83a" />
		<rect x={-42} y={-4} width={84} height={14} rx={6} fill={lit('#7a3e2a')} />
		<path d="M-40,12 L40,12 Q40,26 0,26 Q-40,26 -40,12Z" fill={lit('#e8a84a')} stroke={line('#c98a3a')} strokeWidth={3} />
		{[-20, 0, 18].map((x) => (
			<ellipse key={x} cx={x} cy={-32} rx={3} ry={2} fill="#fff6d8" />
		))}
	</g>
);

/** Smell wisps (animated). */
export const Wisps: React.FC<{f: number; x: number; y: number; c?: string; k?: number; dir?: number}> = ({f, x, y, c = '#e8d8a8', k = 1, dir = 1}) =>
	k <= 0.01 ? null : (
		<g opacity={k} transform={`translate(${x},${y}) scale(${dir},1)`}>
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M0,${i * 40} q60,-30 120,0 t120,0 t120,0`} stroke={c} strokeWidth={10 - i * 2} fill="none" strokeLinecap="round" strokeDasharray="60 30" strokeDashoffset={-f * 3 - i * 20} opacity={0.75} />
			))}
		</g>
	);

/** Big round "zzz" text bubble for sleep. */
export const Zzz: React.FC<{f: number; x: number; y: number; s?: number}> = ({f, x, y, s = 1}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		{[0, 1, 2].map((i) => {
			const t = ((f / 40 + i / 3) % 1);
			return (
				<text key={i} x={t * 60} y={-t * 140} fontFamily="Luckiest Guy" fontSize={40 + i * 8} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={Math.sin(t * Math.PI)}>
					Z
				</text>
			);
		})}
	</g>
);

export {rnd, horiz, vert};
