// Props for "born wearing a 1,000-pound weight". Origins sit on the ground / at the grip unless noted.
import React from 'react';
import {clamp, lerp, rnd} from '../core';
import {ball, glow, horiz, light, line, lit, mix, shade, SOFT, vert} from '../../lang/kit/paint';
import {Hero, HLook, INK} from '../../speed/kit/Hero';

const S = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// ---------------------------------------------------------------- stork
/** Flying stork facing right. strain 0..1 makes it sag, sweat and flap hard. Bundle hangs from the beak at about (150, 60). */
export const Stork: React.FC<{f: number; strain?: number; s?: number; expr?: 'ok' | 'pain' | 'dizzy'}> = ({f, strain = 1, s = 1, expr = 'pain'}) => {
	const sp = 0.35 + strain * 0.55;
	const w = Math.sin(f * sp);
	const wing = (back: boolean) => (
		<g transform={`translate(-20,-16) rotate(${w * 46 + (back ? -8 : 0)})`} opacity={back ? 0.95 : 1}>
			<path d="M-34,10 C-60,-70 -90,-150 -150,-190 C-118,-196 -92,-186 -78,-172 C-80,-196 -66,-206 -50,-206 C-44,-150 0,-60 34,6Z" fill={back ? lit('#d5dcec') : lit('#ffffff')} {...S} />
			<path d="M-150,-190 C-118,-196 -92,-186 -78,-172 C-80,-196 -66,-206 -50,-206 L-58,-168 L-84,-150 L-116,-158Z" fill={lit('#2b2d40')} {...S} strokeWidth={4} />
		</g>
	);
	return (
		<g transform={`scale(${s})`}>
			{wing(true)}
			{/* legs trail */}
			<path d={`M-70,24 L-150,${54 + w * 6} L-176,${50 + w * 8}`} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
			<path d={`M-70,24 L-150,${54 + w * 6} L-176,${50 + w * 8}`} fill="none" stroke="#ff7a3d" strokeWidth={8} strokeLinecap="round" />
			<path d="M-104,-6 C-110,-50 -30,-66 40,-44 C70,-34 76,0 54,20 C20,48 -80,44 -104,-6Z" fill={ball('#ffffff')} {...S} />
			<path d="M-96,-10 L-150,-26 L-138,4 L-150,24 L-92,16Z" fill={lit('#2b2d40')} {...S} />
			{/* neck + head: sags with strain */}
			<g transform={`rotate(${strain * 16},44,-20)`}>
				<path d="M30,-34 C70,-60 74,-84 100,-86 C126,-88 136,-60 118,-46 C100,-34 84,-10 56,6Z" fill={ball('#ffffff')} {...S} />
				<path d="M122,-74 L206,-34 L204,-26 L116,-48Z" fill={lit('#ff8a3d')} {...S} />
				{expr === 'pain' ? (
					<path d="M94,-76 L108,-68 L94,-62" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
				) : expr === 'dizzy' ? (
					<path d="M102,-68 a3,3 0 1,1 4,2 a7,7 0 1,1 -9,-7 a10,10 0 1,1 13,9" fill="none" stroke={INK} strokeWidth={3.4} />
				) : (
					<circle cx={104} cy={-68} r={6} fill={INK} />
				)}
				{/* flying cap */}
				<path d="M72,-84 C76,-112 116,-114 122,-88Z" fill={lit('#2f6fe0')} {...S} />
				<path d="M110,-92 L142,-90 L122,-82Z" fill={shade('#2f6fe0', 0.1)} {...S} strokeWidth={4} />
			</g>
			{wing(false)}
		</g>
	);
};
/** Delivery bundle hanging from its knot at (0,0). */
export const Bundle: React.FC<{s?: number; sag?: number; f?: number}> = ({s = 1, sag = 1, f = 0}) => (
	<g transform={`scale(${s}) rotate(${Math.sin(f / 7) * 5})`}>
		<path d="M-8,-4 C-70,40 -110,120 -84,190 C-60,240 60,240 84,190 C110,120 70,40 8,-4Z" fill={lit('#bfe3ff')} {...S} transform={`scale(1,${0.9 + sag * 0.15})`} />
		<path d="M-20,30 C-40,80 -50,130 -44,190 M22,30 C40,80 46,130 40,190" stroke={shade('#bfe3ff', 0.16)} strokeWidth={5} fill="none" strokeLinecap="round" />
		<path d="M-6,-2 L-34,-26 L-10,-18 L0,-34 L12,-18 L36,-24 L8,0Z" fill={lit('#d8efff')} {...S} />
		<g transform="translate(0,140)">
			<rect x={-62} y={-26} width={124} height={52} rx={8} fill="#fff" {...S} strokeWidth={4} transform="rotate(-4)" />
			<text textAnchor="middle" y={14} fontFamily="Luckiest Guy" fontSize={40} fill="#e63946" transform="rotate(-4)">
				1,007 LB
			</text>
		</g>
	</g>
);

// ---------------------------------------------------------------- things that weigh 1,000 lb
export const Piano: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<ellipse cy={4} rx={190} ry={20} fill={SOFT()} />
		{[-140, 10, 140].map((x) => (
			<path key={x} d={`M${x - 10},-96 L${x + 10},-96 L${x + 6},0 L${x - 6},0Z`} fill={lit('#2b2d40')} {...S} strokeWidth={4} />
		))}
		<path d="M-170,-150 L-150,-300 C-60,-330 120,-300 180,-190 L170,-150Z" fill={lit('#3a3d54')} {...S} transform="translate(0,-10)" />
		<rect x={-182} y={-164} width={364} height={70} rx={10} fill={lit('#23253a')} {...S} />
		<rect x={-176} y={-116} width={180} height={18} fill="#fff" {...S} strokeWidth={3} />
		{Array.from({length: 10}).map((_, i) => (
			<rect key={i} x={-168 + i * 17} y={-116} width={8} height={11} fill={INK} />
		))}
		<path d="M-160,-150 L-150,-146 L110,-150" stroke={light('#3a3d54', 0.3)} strokeWidth={5} fill="none" />
	</g>
);
export const Horse: React.FC<{f?: number; s?: number; c?: string}> = ({f = 0, s = 1, c = '#a5683a'}) => {
	const t = Math.sin(f / 9) * 6;
	const leg = (x: number) => (
		<g key={x}>
			<path d={`M${x},-120 L${x + 2},-10`} stroke={INK} strokeWidth={35} strokeLinecap="round" />
			<path d={`M${x},-120 L${x + 2},-10`} stroke={c} strokeWidth={25} strokeLinecap="round" />
			<path d={`M${x - 16},-14 L${x + 20},-14 L${x + 22},4 L${x - 16},4Z`} fill={INK} />
		</g>
	);
	return (
		<g transform={`scale(${s})`}>
			<ellipse cy={6} rx={200} ry={20} fill={SOFT()} />
			<path d={`M-150,-210 C-200,-200 ${-206 + t},-120 ${-190 + t},-60 C-170,-90 -160,-140 -136,-170Z`} fill={lit('#3b241a')} {...S} />
			{leg(-110)}
			{leg(84)}
			<path d="M-156,-190 C-156,-250 -60,-236 30,-240 C70,-250 96,-290 118,-330 L186,-300 C176,-240 150,-190 130,-150 C90,-110 -130,-110 -156,-190Z" fill={ball(c)} {...S} />
			{leg(-80)}
			{leg(114)}
			<g transform={`rotate(${t * 0.4},150,-310)`}>
				<path d="M112,-330 C116,-376 150,-392 178,-384 L262,-330 C276,-316 262,-290 240,-294 L178,-296 C150,-280 120,-290 112,-330Z" fill={ball(c)} {...S} />
				<path d="M148,-384 L150,-420 L172,-386Z" fill={lit(c)} {...S} strokeWidth={4} />
				<circle cx={186} cy={-346} r={7} fill={INK} />
				<circle cx={184} cy={-349} r={2.4} fill="#fff" />
				<circle cx={250} cy={-316} r={4} fill={INK} />
				<path d="M150,-392 C118,-390 92,-340 78,-262 C104,-276 116,-300 124,-330 C140,-346 150,-360 160,-388Z" fill={lit('#3b241a')} {...S} strokeWidth={4} />
			</g>
		</g>
	);
};
/** Polar bear sitting upright with hugging arms. */
export const PolarBear: React.FC<{s?: number; hug?: number; f?: number; children?: React.ReactNode}> = ({s = 1, hug = 1, f = 0, children}) => {
	const c = '#f4f7fb';
	const arm = (side: 1 | -1) => (
		<g>
			<path d={`M${side * 130},-300 C${side * 210},-240 ${side * lerp(240, 130, hug)},-160 ${side * lerp(230, 30, hug)},-150`} stroke={INK} strokeWidth={92} fill="none" strokeLinecap="round" />
			<path d={`M${side * 130},-300 C${side * 210},-240 ${side * lerp(240, 130, hug)},-160 ${side * lerp(230, 30, hug)},-150`} stroke={side < 0 ? c : '#e6ecf6'} strokeWidth={80} fill="none" strokeLinecap="round" />
		</g>
	);
	return (
		<g transform={`scale(${s})`}>
			<ellipse cy={6} rx={240} ry={26} fill={SOFT()} />
			<path d="M-190,-40 C-230,-240 -150,-400 0,-400 C150,-400 230,-240 190,-40 C150,10 -150,10 -190,-40Z" fill={ball(c)} {...S} strokeWidth={6} />
			{[-1, 1].map((d) => (
				<ellipse key={d} cx={d * 130} cy={-24} rx={70} ry={44} fill={ball(c)} {...S} strokeWidth={6} />
			))}
			{children}
			{arm(-1)}
			{arm(1)}
			<g transform={`translate(0,-440) rotate(${Math.sin(f / 20) * 4})`}>
				{[-1, 1].map((d) => (
					<circle key={d} cx={d * 82} cy={-74} r={32} fill={ball(c)} {...S} strokeWidth={6} />
				))}
				<ellipse rx={118} ry={104} fill={ball(c)} {...S} strokeWidth={6} />
				<ellipse cy={36} rx={54} ry={42} fill={ball('#ffffff')} {...S} strokeWidth={4} />
				<ellipse cy={16} rx={22} ry={15} fill={INK} />
				<path d="M-22,48 Q0,68 22,48" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
				<path d="M-56,-16 q12,-14 24,0 M32,-16 q12,-14 24,0" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
			</g>
		</g>
	);
};

// ---------------------------------------------------------------- Gary's magnet (red horseshoe on a trolley crane)
export const Magnet: React.FC<{f?: number; s?: number; on?: number; rot?: number}> = ({f = 0, s = 1, on = 0, rot = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		{on > 0
			? [0, 1, 2].map((i) => {
					const t = ((f / 24 + i / 3) % 1);
					return <path key={i} d={`M${-90 + t * 20},${40 + t * 130} Q0,${70 + t * 130} ${90 - t * 20},${40 + t * 130}`} fill="none" stroke="#ffe680" strokeWidth={9} strokeLinecap="round" opacity={on * (1 - t)} />;
				})
			: null}
		<path d="M-110,30 L-110,-70 C-110,-200 110,-200 110,-70 L110,30 L44,30 L44,-66 C44,-116 -44,-116 -44,-66 L-44,30Z" fill={lit('#e63946')} {...S} strokeWidth={7} />
		<path d="M-110,30 L-110,-14 L-44,-14 L-44,30Z M110,30 L110,-14 L44,-14 L44,30Z" fill={lit('#e8ecf6')} {...S} strokeWidth={6} />
		<path d="M-92,-80 C-88,-140 -50,-162 -10,-164" stroke="#ff9aa4" strokeWidth={11} fill="none" strokeLinecap="round" opacity={0.8} />
		<circle cy={-176} r={18} fill={ball('#8a8e98')} {...S} />
	</g>
);
export const Saw: React.FC<{s?: number; worn?: number}> = ({s = 1, worn = 0}) => (
	<g transform={`scale(${s})`}>
		<path d={`M0,-26 L190,-10 L190,12 ${Array.from({length: 12}).map((_, i) => `L${182 - i * 16},${i % 2 ? 14 : 14 + 12 * (1 - worn)}`).join(' ')} L0,26Z`} fill={lit('#d5dcec')} {...S} strokeWidth={4} />
		<path d="M10,-34 C-60,-44 -84,-10 -72,24 C-60,52 -10,44 10,34Z M-14,-10 C-40,-14 -52,0 -44,14 C-36,24 -20,18 -10,12Z" fillRule="evenodd" fill={lit('#c98d5a')} {...S} strokeWidth={4} />
	</g>
);

// ---------------------------------------------------------------- furniture that suffers
export const Crib: React.FC<{k?: number}> = ({k = 0}) => (
	<g transform={`scale(1,${1 - k * 0.72})`}>
		<ellipse cy={6} rx={190} ry={18} fill={SOFT()} />
		<path d="M-170,-250 L-170,0 M170,-250 L170,0" stroke={INK} strokeWidth={28} strokeLinecap="round" />
		<path d="M-170,-250 L-170,0 M170,-250 L170,0" stroke="#fff3e0" strokeWidth={18} strokeLinecap="round" />
		<rect x={-170} y={-120} width={340} height={56} rx={10} fill={lit('#bfe3ff')} {...S} />
		{Array.from({length: 9}).map((_, i) => (
			<rect key={i} x={-146 + i * 34} y={-214} width={12} height={180} fill="#fff3e0" {...S} strokeWidth={3} transform={k ? `rotate(${(rnd(i) - 0.5) * 90 * k},${-140 + i * 34},-60)` : undefined} />
		))}
		<rect x={-176} y={-230} width={352} height={22} rx={10} fill={lit('#ffe0b0')} {...S} transform={`rotate(${k * 9})`} />
		<rect x={-176} y={-46} width={352} height={20} rx={8} fill={lit('#ffe0b0')} {...S} />
	</g>
);
export const HighChair: React.FC<{k?: number}> = ({k = 0}) => (
	<g>
		<ellipse cy={6} rx={110} ry={14} fill={SOFT()} />
		<g transform={`scale(1,${1 - k * 0.8})`}>
			<path d={`M-50,-180 L${-90 - k * 90},0 M50,-180 L${90 + k * 90},0`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
			<path d={`M-50,-180 L${-90 - k * 90},0 M50,-180 L${90 + k * 90},0`} stroke="#ffb627" strokeWidth={14} strokeLinecap="round" />
			<rect x={-70} y={-206} width={140} height={34} rx={12} fill={lit('#ff8a6b')} {...S} />
			<rect x={-66} y={-350} width={132} height={150} rx={26} fill={lit('#ff8a6b')} {...S} />
		</g>
	</g>
);
export const Chair: React.FC<{c?: string; k?: number; s?: number}> = ({c = '#5fb4ff', k = 0, s = 1}) => (
	<g transform={`scale(${s * (1 + k * 0.3)},${s * (1 - k * 0.86)})`}>
		<ellipse cy={4} rx={70} ry={10} fill={SOFT()} />
		<path d="M-46,-86 L-52,0 M46,-86 L52,0" stroke={INK} strokeWidth={14} strokeLinecap="round" />
		<path d="M-46,-86 L-52,0 M46,-86 L52,0" stroke="#b8bfcc" strokeWidth={7} strokeLinecap="round" />
		<rect x={-52} y={-196} width={104} height={74} rx={14} fill={lit(c)} {...S} />
		<rect x={-58} y={-102} width={116} height={20} rx={9} fill={lit(shade(c, 0.06))} {...S} />
	</g>
);
/** Seesaw. a = tilt in degrees (+ = right side down). Plank half length 330, pivot 96 high. */
export const Seesaw: React.FC<{a?: number; left?: React.ReactNode; right?: React.ReactNode; snap?: number; L?: number}> = ({a = 0, left, right, L = 330}) => (
	<g>
		<ellipse cy={6} rx={L} ry={20} fill={SOFT()} />
		<path d="M-60,0 L0,-104 L60,0Z" fill={lit('#ff8a3d')} {...S} strokeWidth={6} />
		<g transform={`translate(0,-104) rotate(${a})`}>
			<rect x={-L} y={-14} width={2 * L} height={28} rx={12} fill={lit('#ffd23f')} {...S} strokeWidth={6} />
			{[-1, 1].map((d) => (
				<path key={d} d={`M${d * (L - 100)},-14 L${d * (L - 100)},-66 M${d * (L - 122)},-66 L${d * (L - 78)},-66`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
			))}
			<g transform={`translate(${-L + 40},-14)`}>{left}</g>
			<g transform={`translate(${L - 40},-14)`}>{right}</g>
		</g>
		<circle cy={-104} r={15} fill={ball('#c9ccd4')} {...S} />
	</g>
);
export const BouncyCastle: React.FC<{k?: number; f?: number}> = ({k = 0, f = 0}) => {
	const b = Math.sin(f / 5) * 6 * (1 - k);
	return (
		<g transform={`scale(${1 + k * 0.35},${1 - k * 0.9})`}>
			<ellipse cy={6} rx={430} ry={30} fill={SOFT()} />
			{[-330, 330].map((x) => (
				<g key={x} transform={`translate(${x},0)`}>
					<rect x={-66} y={-470 + b} width={132} height={470 - b} rx={56} fill={lit('#ff6b9a')} {...S} strokeWidth={6} />
					<path d={`M-80,${-440 + b} L0,${-600 + b} L80,${-440 + b}Z`} fill={lit('#7b5cff')} {...S} strokeWidth={6} />
				</g>
			))}
			<rect x={-300} y={-330} width={600} height={240} rx={40} fill={lit('#5fd0ff')} {...S} strokeWidth={6} />
			{[-200, -70, 70, 200].map((x) => (
				<circle key={x} cx={x} cy={-330} r={52} fill={ball('#ffd23f')} {...S} strokeWidth={6} />
			))}
			<rect x={-400} y={-120 + b * 0.5} width={800} height={122 - b * 0.5} rx={54} fill={lit('#ff8a3d')} {...S} strokeWidth={6} />
			{[-250, -80, 90, 260].map((x) => (
				<path key={x} d={`M${x},${-112} L${x},-10`} stroke={shade('#ff8a3d', 0.16)} strokeWidth={7} strokeLinecap="round" />
			))}
		</g>
	);
};

// ---------------------------------------------------------------- food + small props
export const Burger: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M-60,-6 L60,-6 Q58,22 40,24 L-40,24 Q-58,22 -60,-6Z" fill={lit('#e8a04a')} {...S} strokeWidth={4} />
		<rect x={-66} y={-24} width={132} height={22} rx={11} fill={lit('#7a3f24')} {...S} strokeWidth={4} />
		<path d="M-66,-26 L66,-26 L48,-10 L36,-24 L10,-6 L-8,-24 L-40,-10Z" fill="#ffd23f" {...S} strokeWidth={3} />
		<path d="M-68,-28 q12,-14 24,0 q12,-14 24,0 q12,-14 24,0 q12,-14 24,0 q12,-14 24,0 q8,-10 16,0Z" fill={lit('#7bd36a')} {...S} strokeWidth={3} />
		<path d="M-62,-36 C-62,-90 62,-90 62,-36Z" fill={ball('#e8a04a')} {...S} strokeWidth={4} />
		{[-28, -6, 18, 34].map((x, i) => (
			<ellipse key={x} cx={x} cy={-62 + (i % 2) * 10} rx={5} ry={3} fill="#fff3c0" />
		))}
	</g>
);
export const Sandwich: React.FC<{s?: number; bite?: number}> = ({s = 1, bite = 0}) => (
	<g transform={`scale(${s})`}>
		<path d="M-44,14 L0,-44 L44,14Z" fill={lit('#e8b87a')} {...S} strokeWidth={4} transform="translate(0,10)" />
		<path d="M-46,10 L46,10 L40,18 L-40,18Z" fill="#7bd36a" {...S} strokeWidth={3} />
		<path d="M-44,8 L0,-50 L44,8Z" fill={lit('#fff0d0')} {...S} strokeWidth={4} />
		{bite > 0 ? <circle cx={8} cy={-48} r={19 * bite} fill="#c9a070" {...S} strokeWidth={4} /> : null}
	</g>
);
export const Barbell: React.FC<{bend?: number; s?: number}> = ({bend = 0, s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d={`M-330,${bend * 34} Q0,${-bend * 34} 330,${bend * 34}`} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
		<path d={`M-330,${bend * 34} Q0,${-bend * 34} 330,${bend * 34}`} fill="none" stroke="#c9ccd4" strokeWidth={12} strokeLinecap="round" />
		{[-1, 1].map((d) =>
			[0, 1, 2, 3].map((i) => <rect key={`${d}${i}`} x={d * (180 + i * 36) - 15} y={-96 + bend * (14 + i * 5)} width={30} height={192} rx={10} fill={lit(['#e63946', '#2f6fe0', '#ffb627', '#2b2d40'][i])} {...S} />),
		)}
	</g>
);
export const DoorKnob: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-14} y={-40} width={28} height={80} rx={10} fill={lit('#c9a24a')} {...S} strokeWidth={4} />
		<circle cx={4} r={22} fill={ball('#ffd23f')} {...S} strokeWidth={4} />
	</g>
);
export const Teeth: React.FC<{s?: number; open?: number}> = ({s = 1, open = 0.5}) => (
	<g transform={`scale(${s})`}>
		{[-1, 1].map((d) => (
			<g key={d} transform={`translate(0,${d * (6 + open * 14)}) scale(1,${d})`}>
				<path d="M-52,6 C-52,44 52,44 52,6Z" fill={lit('#ff8a9a')} {...S} strokeWidth={4} />
				{[-36, -18, 0, 18, 36].map((x) => (
					<rect key={x} x={x - 9} y={-10} width={18} height={24} rx={6} fill="#fffdf0" {...S} strokeWidth={3} />
				))}
			</g>
		))}
	</g>
);
export const Goggles: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M-60,-4 C-90,-30 90,-30 60,-4" fill="none" stroke={INK} strokeWidth={9} />
		{[-28, 28].map((x) => (
			<ellipse key={x} cx={x} cy={4} rx={27} ry={20} fill={vert('#bff0ff', '#2f9fe0')} stroke="#ff6b3d" strokeWidth={8} />
		))}
	</g>
);
export const Flipflop: React.FC<{s?: number; c?: string}> = ({s = 1, c = '#ff6b9a'}) => (
	<g transform={`scale(${s})`}>
		<path d="M-56,0 C-56,-20 -20,-18 10,-16 C44,-14 60,-10 60,4 C56,16 -56,18 -56,0Z" fill={lit(c)} {...S} strokeWidth={4} />
		<path d="M34,-6 C16,-40 -14,-30 -18,-6" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
	</g>
);
/** Bone, horizontal, length L, thickness t. */
export const Bone: React.FC<{L?: number; t?: number; c?: string}> = ({L = 300, t = 34, c = '#fff6e2'}) => (
	<g>
		<path d={`M${-L / 2},${-t * 0.3} C${-L / 2 - t * 0.2},${-t * 1.5} ${-L / 2 - t * 1.6},${-t * 1.1} ${-L / 2 - t * 0.9},0 C${-L / 2 - t * 1.6},${t * 1.1} ${-L / 2 - t * 0.2},${t * 1.5} ${-L / 2},${t * 0.3} L${-L / 2 + t},${t / 2} L${L / 2 - t},${t / 2} L${L / 2},${t * 0.3} C${L / 2 + t * 0.2},${t * 1.5} ${L / 2 + t * 1.6},${t * 1.1} ${L / 2 + t * 0.9},0 C${L / 2 + t * 1.6},${-t * 1.1} ${L / 2 + t * 0.2},${-t * 1.5} ${L / 2},${-t * 0.3} L${L / 2 - t},${-t / 2} L${-L / 2 + t},${-t / 2}Z`} fill={vert(c, shade(c, 0.12))} {...S} />
		<path d={`M${-L / 2 + t},${-t * 0.24} L${L / 2 - t * 1.4},${-t * 0.24}`} stroke="#fff" strokeWidth={Math.max(4, t * 0.13)} strokeLinecap="round" opacity={0.8} />
	</g>
);
export const Racket: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<g transform={`rotate(${rot}) scale(${s})`}>
		<path d="M0,10 L0,-60" stroke={INK} strokeWidth={18} strokeLinecap="round" />
		<path d="M0,10 L0,-60" stroke="#2f6fe0" strokeWidth={10} strokeLinecap="round" />
		<ellipse cy={-120} rx={46} ry={62} fill="#fff" fillOpacity={0.4} stroke={INK} strokeWidth={16} />
		<ellipse cy={-120} rx={46} ry={62} fill="none" stroke="#ff6b3d" strokeWidth={8} />
		<path d="M-20,-172 L-20,-68 M0,-180 L0,-60 M20,-172 L20,-68 M-42,-140 L42,-140 M-44,-116 L44,-116 M-40,-92 L40,-92" stroke="#fff" strokeWidth={3} />
	</g>
);
export const Heel: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M-120,-150 C-90,-150 -76,-120 -30,-70 C20,-20 60,-20 110,-14 Q124,0 104,2 L30,2 C-20,-4 -60,-60 -88,-70 L-100,0 L-112,0 L-126,-90 Q-134,-140 -120,-150Z" fill={lit('#e63966')} {...S} strokeWidth={6} />
		<path d="M-108,-136 C-84,-124 -60,-90 -20,-56" stroke="#ff9ab4" strokeWidth={8} fill="none" strokeLinecap="round" />
	</g>
);
export const Tire: React.FC<{r?: number; rot?: number}> = ({r = 100, rot = 0}) => (
	<g transform={`rotate(${rot})`}>
		{Array.from({length: 18}).map((_, i) => (
			<rect key={i} x={-9} y={-r - 6} width={18} height={16} rx={3} fill={INK} transform={`rotate(${i * 20})`} />
		))}
		<circle r={r} fill={ball('#33364a')} {...S} />
		<circle r={r * 0.56} fill={ball('#c9ccd4')} {...S} />
		{[0, 72, 144, 216, 288].map((a) => (
			<ellipse key={a} cy={-r * 0.34} rx={r * 0.09} ry={r * 0.14} fill="#5a5e6c" transform={`rotate(${a})`} />
		))}
	</g>
);
export const Remote: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-18} y={-46} width={36} height={92} rx={9} fill={lit('#2b2d40')} {...S} strokeWidth={4} />
		<circle cy={-30} r={6} fill="#ff5a5a" />
		{[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={-11 + c * 13} y={-14 + r * 16} width={9} height={9} rx={2} fill="#c9ccd4" />))}
	</g>
);

// ---------------------------------------------------------------- vehicles
export const TowTruck: React.FC<{f?: number; s?: number; spin?: number; strain?: number}> = ({f = 0, s = 1, spin = 0, strain = 0}) => (
	<g transform={`scale(${s}) rotate(${-strain * 7},220,0)`}>
		<ellipse cy={8} rx={300} ry={22} fill={SOFT()} />
		<path d="M-280,-60 L40,-60 L40,-30 L-280,-30Z" fill={lit('#c9ccd4')} {...S} strokeWidth={6} />
		<path d="M30,-34 L30,-220 L160,-220 L220,-130 L300,-116 L306,-34Z" fill={lit('#ffb627')} {...S} strokeWidth={6} />
		<path d="M60,-196 L148,-196 L196,-130 L60,-130Z" fill={vert('#cfe8ff', '#7ab0e0')} {...S} />
		<rect x={70} y={-244} width={64} height={24} rx={10} fill={Math.floor(f / 6) % 2 ? '#ff8a3d' : '#ffe680'} {...S} strokeWidth={4} />
		<path d="M-20,-62 L-240,-240 L-218,-258 L20,-90Z" fill={lit('#e63946')} {...S} strokeWidth={6} />
		<circle cx={-226} cy={-246} r={18} fill={ball('#8a8e98')} {...S} />
		{[-190, 210].map((x) => (
			<g key={x} transform={`translate(${x},-14)`}>
				<Tire r={46} rot={spin} />
			</g>
		))}
	</g>
);
/** School bus, front to the right, wheelbase on y=0, half-length 330. Kids look out of the windows. */
export const SchoolBus: React.FC<{f?: number; s?: number; spin?: number; kids?: HLook[]; scared?: boolean; door?: number; driver?: HLook; fall?: number; bob?: number; lamp?: boolean}> = ({f = 0, s = 1, spin = 0, kids = [], scared, door = 0, driver, bob = 0, lamp}) => {
	const c = '#ffb627';
	return (
		<g transform={`scale(${s})`}>
			<g transform={`translate(0,${bob})`}>
				<rect x={-330} y={-262} width={600} height={240} rx={28} fill={lit(c)} {...S} strokeWidth={7} />
				<path d="M262,-150 L330,-138 Q350,-132 350,-104 L350,-24 L262,-24Z" fill={lit(c)} {...S} strokeWidth={7} />
				<path d="M-318,-248 L240,-248" stroke={light(c, 0.22)} strokeWidth={9} strokeLinecap="round" />
				<rect x={-330} y={-92} width={680} height={14} fill={INK} opacity={0.85} />
				<rect x={-330} y={-62} width={680} height={9} fill={INK} opacity={0.6} />
				{[0, 1, 2, 3, 4].map((i) => {
					const wx = -262 + i * 100;
					const k = kids[i];
					return (
						<g key={i}>
							<clipPath id={`busw${i}`}>
								<rect x={wx - 42} y={-226} width={84} height={92} rx={12} />
							</clipPath>
							<rect x={wx - 42} y={-226} width={84} height={92} rx={12} fill={vert('#6f9cc4', '#34507a')} />
							{k ? (
								<g clipPath={`url(#busw${i})`}>
									<Hero x={wx + Math.sin(f / 5 + i * 2) * (scared ? 4 : 2)} y={-164 + Math.abs(Math.sin(f / (scared ? 4 : 9) + i)) * -5} s={0.68} headOnly look={k} expr={scared ? (i % 2 ? 'shock' : 'worried') : i % 2 ? 'grin' : 'smile'} lookX={scared ? 1 : -0.4} />
								</g>
							) : null}
							<path d={`M${wx - 34},-140 L${wx + 6},-220`} stroke="#fff" strokeWidth={9} opacity={0.22} />
							<rect x={wx - 42} y={-226} width={84} height={92} rx={12} fill="none" {...S} />
						</g>
					);
				})}
				<clipPath id="busdrv">
					<path d="M196,-226 L262,-226 L262,-134 L196,-134Z" />
				</clipPath>
				<path d="M196,-226 L262,-226 L262,-134 L196,-134Z" fill={vert('#6f9cc4', '#34507a')} />
				{driver ? (
					<g clipPath="url(#busdrv)">
						<Hero x={228} y={-164} s={0.66} headOnly look={driver} expr={scared ? 'nervous' : 'smile'} turn={0.6} />
					</g>
				) : null}
				<path d="M196,-226 L262,-226 L262,-134 L196,-134Z" fill="none" {...S} />
				<text x={-60} y={-32} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill={shade(c, 0.5)} transform="translate(0,-70) scale(1,1)" opacity={0}>
					SCHOOL BUS
				</text>
				<rect x={-150} y={-258} width={230} height={28} rx={6} fill="#fff6d8" {...S} strokeWidth={3} />
				<text x={-35} y={-236} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={24} fill={INK}>
					SCHOOL BUS
				</text>
				{lamp ? <path d="M346,-100 L640,-190 L640,20 L346,-70Z" fill={horiz('#fff6b0', '#fff6b0')} opacity={0.22} /> : null}
				<circle cx={344} cy={-84} r={15} fill={ball('#fff6b0')} {...S} strokeWidth={4} />
				<rect x={330} y={-44} width={34} height={20} rx={8} fill={lit('#33364a')} {...S} strokeWidth={4} />
				{/* back bumper + back door */}
				<rect x={-372} y={-50} width={50} height={26} rx={8} fill={lit('#33364a')} {...S} strokeWidth={5} />
				<circle cx={-324} cy={-110} r={9} fill={lamp || scared ? '#ff5a5a' : '#c0303a'} {...S} strokeWidth={3} />
				{door > 0.02 ? (
					<g transform={`translate(-330,-240) scale(${-Math.sin(door * 1.2) * 0.9},1)`}>
						<path d="M0,0 L96,14 L96,196 L0,186Z" fill={lit(shade(c, 0.06))} {...S} strokeWidth={6} />
						<path d="M16,24 L80,32 L80,96 L16,90Z" fill={vert('#bfe6ff', '#6aaee0')} {...S} strokeWidth={4} />
					</g>
				) : null}
			</g>
			{[-200, 216].map((x) => (
				<g key={x} transform={`translate(${x},-14)`}>
					<Tire r={47} rot={spin} />
				</g>
			))}
		</g>
	);
};
export const Boat: React.FC<{f?: number; s?: number}> = ({f = 0, s = 1}) => (
	<g transform={`scale(${s}) rotate(${Math.sin(f / 22) * 3})`}>
		<path d="M-20,-96 L-20,-430" stroke={INK} strokeWidth={16} strokeLinecap="round" />
		<path d={`M-8,-420 Q${150 + Math.sin(f / 16) * 14},-300 190,-130 L-8,-130Z`} fill={lit('#ffffff')} {...S} strokeWidth={6} />
		<path d="M-34,-400 Q-120,-280 -150,-130 L-34,-130Z" fill={lit('#ff6b6b')} {...S} strokeWidth={6} />
		<path d="M-250,-100 L260,-100 Q240,10 160,26 L-180,26 Q-240,0 -250,-100Z" fill={lit('#2f6fe0')} {...S} strokeWidth={7} />
		<path d="M-246,-76 L254,-76" stroke="#fff" strokeWidth={12} />
	</g>
);

// ---------------------------------------------------------------- treehouse
export const BigTree: React.FC<{f?: number; night?: boolean; s?: number}> = ({f = 0, night, s = 1}) => {
	const g = night ? '#2f6a5a' : '#5cae6b';
	const b = night ? '#5a4460' : '#8a5a3b';
	const sw = Math.sin(f / 40) * 5;
	return (
		<g transform={`scale(${s})`}>
			<ellipse cy={8} rx={250} ry={26} fill={SOFT()} />
			<path d="M-80,0 C-50,-60 -56,-300 -70,-440 L-230,-610 L-190,-640 L-40,-520 L-10,-700 L40,-700 L46,-520 L200,-650 L236,-620 L74,-440 C60,-300 60,-60 100,0 Q10,24 -80,0Z" fill={lit(b)} {...S} strokeWidth={7} />
			{[[-240, -660, 150], [-90, -780, 180], [120, -780, 175], [270, -650, 150], [10, -880, 150], [-300, -780, 110], [310, -790, 110]].map(([x, y, r], i) => (
				<circle key={i} cx={x + sw * (i % 2 ? 1 : 0.6)} cy={y} r={r} fill={ball(i % 2 ? g : light(g, 0.04))} {...S} strokeWidth={6} />
			))}
		</g>
	);
};
/** Treehouse cabin; origin = middle of its floor. lit windows at night. */
export const TreeHouse: React.FC<{f?: number; night?: boolean; heads?: HLook[]; s?: number; sign?: string}> = ({f = 0, night, heads = [], s = 1, sign = 'CLUB'}) => {
	const w = night ? '#a8744a' : '#d99a5a';
	return (
		<g transform={`scale(${s})`}>
			{night ? <circle cy={-130} r={330} fill={glow('#ffc25a', 0.45)} /> : null}
			<rect x={-230} y={-250} width={460} height={240} fill={lit(w)} {...S} strokeWidth={6} />
			{[-200, -150, -100].map((y) => (
				<path key={y} d={`M-226,${y} L226,${y}`} stroke={shade(w, 0.16)} strokeWidth={4} />
			))}
			<clipPath id={`thw${heads.length}${night ? 1 : 0}`}>
				<rect x={-170} y={-206} width={210} height={128} rx={8} />
			</clipPath>
			<rect x={-170} y={-206} width={210} height={128} rx={8} fill={night ? '#ffdf8a' : vert('#bfe6ff', '#8ac0e8')} />
			<g clipPath={`url(#thw${heads.length}${night ? 1 : 0})`}>
				{heads.slice(0, 3).map((h, i) => (
					<Hero key={i} x={-134 + i * 68} y={-118 + Math.abs(Math.sin(f / 7 + i * 1.3)) * -8} s={0.62} headOnly look={h} expr={i % 2 ? 'laugh' : 'grin'} />
				))}
			</g>
			<rect x={-170} y={-206} width={210} height={128} rx={8} fill="none" {...S} strokeWidth={6} />
			<rect x={90} y={-190} width={100} height={180} rx={8} fill={lit(shade(w, 0.18))} {...S} strokeWidth={5} />
			<circle cx={170} cy={-96} r={7} fill="#ffd23f" {...S} strokeWidth={3} />
			<path d="M-270,-244 L0,-370 L270,-244Z" fill={lit(night ? '#8a3f50' : '#e76f51')} {...S} strokeWidth={6} />
			<rect x={-262} y={-14} width={524} height={28} rx={8} fill={lit(shade(w, 0.1))} {...S} strokeWidth={6} />
			<g transform="translate(-66,-282) rotate(-3)">
				<rect x={-70} y={-24} width={140} height={46} rx={6} fill="#fff6d8" {...S} strokeWidth={4} />
				<text y={13} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={34} fill="#e63946">
					{sign}
				</text>
			</g>
		</g>
	);
};
export const Ladder: React.FC<{h: number; w?: number}> = ({h, w = 70}) => (
	<g>
		{Array.from({length: Math.floor(h / 48)}).map((_, i) => (
			<path key={i} d={`M${-w / 2},${-24 - i * 48} L${w / 2},${-24 - i * 48}`} stroke={INK} strokeWidth={15} strokeLinecap="round" />
		))}
		{Array.from({length: Math.floor(h / 48)}).map((_, i) => (
			<path key={`a${i}`} d={`M${-w / 2},${-24 - i * 48} L${w / 2},${-24 - i * 48}`} stroke="#d99a5a" strokeWidth={8} strokeLinecap="round" />
		))}
		{[-1, 1].map((d) => (
			<g key={d}>
				<path d={`M${(d * w) / 2},0 L${(d * w) / 2},${-h}`} stroke={INK} strokeWidth={17} strokeLinecap="round" />
				<path d={`M${(d * w) / 2},0 L${(d * w) / 2},${-h}`} stroke="#c98d5a" strokeWidth={9} strokeLinecap="round" />
			</g>
		))}
	</g>
);
export const Fish: React.FC<{f?: number; s?: number; c?: string; flip?: boolean}> = ({f = 0, s = 1, c = '#ff8a3d', flip}) => {
	const t = Math.sin(f / 4) * 14;
	return (
		<g transform={`scale(${flip ? -s : s},${s})`}>
			<path d={`M-40,0 L-84,${-28 + t} L-76,${t} L-84,${28 + t}Z`} fill={lit(shade(c, 0.1))} {...S} strokeWidth={4} />
			<ellipse rx={50} ry={29} fill={ball(c)} {...S} strokeWidth={4} />
			<path d="M-8,-27 Q6,-52 26,-22Z" fill={shade(c, 0.12)} {...S} strokeWidth={4} />
			<circle cx={26} cy={-6} r={9} fill="#fff" {...S} strokeWidth={3} />
			<circle cx={28} cy={-6} r={4} fill={INK} />
			<path d="M42,8 q-8,6 -14,2" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
			<path d="M0,-14 q8,14 0,28" stroke={shade(c, 0.2)} strokeWidth={4} fill="none" />
		</g>
	);
};
export const TrashDoor: React.FC = () => null;
export const wob = (f: number, a = 1, p = 9) => Math.sin(f / p) * a;
export {clamp, mix, line};
