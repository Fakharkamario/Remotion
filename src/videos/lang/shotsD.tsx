// Shots: museum tablet → baby cousin → the cat → outro.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, smooth, span} from './core';
import {Person, STAND, SIT, walkPose, idle, blinkAt, talking, Pose} from './kit/Person';
import {YOU, YOU_HOME, YOU_PJ, SCIENTIST_A, SCIENTIST_B, REPORTER, MOM} from './kit/cast';
import {Museum, Pedestal, Backdrop, Space, LivingRoom, Bedroom, Armchair} from './kit/Scenes';
import {Tablet, Jar, Sheep, TVCamera, Cat, Globe} from './kit/Props';
import {BigText, Label, TBubble, Bubble, Sparkle, Surprise, Sweat, Heart, Grade, FocusLines, Flash, INK, SCRIPT_FONTS, Card, Motes} from './kit/Fx';
import {ShotFC, cam, headAt, Understand, MiniBubble, HELLOS, Baby, HeroInBed, fmt} from './shared';
import {glow, lit, line, vert, ball, blurId} from './kit/paint';

// ---------------------------------------------------------------- mus1
export const Mus1: ShotFC = ({f}) => {
	const B = beats('mus1');
	const tab = B.s(1);
	if (f < tab - 4) {
		const walkT = clamp(f / 60);
		return (
			<g>
				<g transform={cam(960, 600, lerp(1.0, 1.1, f / tab))}>
					<Museum f={f} spot={ramp(f, 10, 20)} />
					<g transform="translate(960,900)">
						<Pedestal />
						<g transform="translate(0,-380) scale(0.35)">
							<Tablet />
						</g>
					</g>
					<Person x={lerp(-200, 560, easeOut(walkT))} y={960} s={1.2} look={YOU} expr="worried" pose={walkT < 1 ? walkPose(f / 30, 1) : idle(f, 1)} blink={blinkAt(f, 1)} />
				</g>
				<BigText x={960} y={190} text="THE STRANGEST TEST" size={100} color="#ffd23f" k={pop(f, 20, 10)} />
				<Grade vig={0.55} />
			</g>
		);
	}
	const g = f - tab;
	const labels: [string, string, number][] = [
		['CRETE', '#7fd1ff', B.w('crete') - tab],
		['LINEAR A', '#ffd23f', B.w('linear') - tab],
		['NEVER DECIPHERED', '#ff6b6b', B.w('nobody') - tab],
	];
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.0, 1.12, g / 230))}>
				<Museum f={f} />
				<g transform="translate(960,560)">
					<circle r={600} fill={glow('#fff3c0', 0.25)} />
					<Tablet w={760} h={520} />
				</g>
			</g>
			{labels.map(([t, c, at], i) => (
				<BigText key={t} x={[420, 1500, 960][i]} y={[200, 200, 1000][i]} text={t} size={i === 2 ? 84 : 76} color={c} k={pop(g, at, 10)} rot={(i - 1) * 3} />
			))}
			<Grade vig={0.55} />
		</g>
	);
};

// ---------------------------------------------------------------- mus2
export const Mus2: ShotFC = ({f}) => {
	const B = beats('mus2');
	const sci = B.s(1);
	const cams = B.s(2);
	const lean = B.s(3);
	const read = ramp(f, lean + 20, 60);
	const [hx, hy] = headAt(820, 1000, 1.5);
	return (
		<g>
			<g transform={cam(lerp(960, 900, ramp(f, lean, 30)), 620, keys(f, [[0, 1.0], [lean, 1.05], [lean + 40, 1.35]]))}>
				<Museum f={f} />
				<g filter={blurId(3)}>
					<Person x={260} y={980} s={1.25} look={SCIENTIST_A} expr={f > sci ? 'shock' : 'neutral'} pose={idle(f, 3, {...STAND, armF: [140, 110]})} blink={blinkAt(f, 3)} />
					<Person x={1680} y={980} s={1.25} flip look={SCIENTIST_B} expr={f > sci ? 'shock' : 'neutral'} pose={idle(f, 4, {...STAND, armF: [140, 110]})} blink={blinkAt(f, 4)} />
				</g>
				<g transform="translate(1440,1000)">
					<TVCamera f={f} rec={f > cams} />
				</g>
				<g transform="translate(480,1000) scale(-1,1)">
					<TVCamera f={f + 6} rec={f > cams} />
				</g>
				<g transform="translate(1080,900)">
					<Pedestal />
					<g transform="translate(0,-400) scale(0.42)">
						<Tablet glowA={0.6 * read} reveal={read} />
					</g>
				</g>
				<Person x={820} y={1000} s={1.5} look={YOU} expr={f > lean ? 'determined' : 'worried'} pose={idle(f, 1, {...STAND, lean: f > lean ? 10 : 0})} blink={blinkAt(f, 1)} eyeY={4} />
				{f > lean + 20 ? <Understand f={f} at={lean + 20} x={hx + 20} y={hy} r={180} len={60} /> : null}
			</g>
			<BigText x={960} y={170} text="SILENCE..." size={100} color="#fff" k={span(f, 4, cams - 4)} />
			{f > cams ? (
				<g transform="translate(1660,120)">
					<circle r={20} fill="#ff3b3b" opacity={Math.floor(f / 12) % 2 ? 1 : 0.3} />
					<text x={34} y={16} fontFamily="Luckiest Guy" fontSize={50} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">
						REC
					</text>
				</g>
			) : null}
			<Grade vig={0.55} />
		</g>
	);
};

// ---------------------------------------------------------------- mus3: it's a shopping list
const JarRow: React.FC<{f: number; at: number}> = ({f, at}) => (
	<g>
		{Array.from({length: 12}).map((_, i) => (
			<g key={i} transform={`translate(${300 + (i % 6) * 260 + (i >= 6 ? 130 : 0)},${i >= 6 ? 900 : 640}) scale(${pop(f, at + i * 3, 8) * 1.1})`}>
				<Jar c={i % 2 ? '#c9733f' : '#b8622f'} />
			</g>
		))}
	</g>
);
export const Mus3: ShotFC = ({f}) => {
	const B = beats('mus3');
	const list = B.s(1);
	const jars = B.s(2);
	const sheep = B.s(3);
	const gerald = B.s(4);
	const years = B.s(5);
	if (f < jars - 4) {
		const x = 960, y = 1550, s = 3.4;
		return (
			<g>
				<g transform={cam(960, 540, 1.0)}>
					<Museum f={f} />
					<Person x={x} y={y} s={s} look={YOU} expr={f > list ? 'smug' : 'think'} pose={idle(f, 1)} blink={blinkAt(f, 1)} talk={talking(f, 4, 20) || talking(f, list, list + 30)} />
				</g>
				<BigText x={960} y={220} text="IT'S..." size={110} color="#fff" k={span(f, 2, list - 2)} />
				<BigText x={960} y={220} text="A SHOPPING LIST" size={120} color="#ffd23f" k={pop(f, list, 8)} rot={-3} />
				<Grade vig={0.5} />
			</g>
		);
	}
	if (f < years - 4) {
		const g = f - jars;
		return (
			<g>
				<Backdrop f={f} c1="#f6e2b3" c2="#d9b97a" accent="#fffdf3" />
				{/* the scroll list */}
				<g transform="translate(960,150)">
					<rect x={-420} y={-70} width={840} height={110} rx={20} fill={lit('#fffdf3')} stroke="#8a5a2a" strokeWidth={5} />
					<text y={8} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill="#8a5a2a">
						{f < sheep ? '12 JARS OF OLIVE OIL' : f < gerald ? '6 SHEEP' : 'PAY BACK GERALD (?)'}
					</text>
				</g>
				{f < sheep ? <JarRow f={f} at={jars + 10} /> : null}
				{f >= sheep && f < gerald
					? Array.from({length: 6}).map((_, i) => (
							<g key={i} transform={`translate(${360 + (i % 3) * 600},${i < 3 ? 600 : 960}) scale(${pop(f, sheep + i * 3, 8) * 1.2})`}>
								<Sheep f={f + i * 7} />
							</g>
						))
					: null}
				{f >= gerald ? (
					<g>
						<g transform={`translate(960,780) scale(${pop(f, gerald + 30, 10)})`}>
							<circle r={330} fill={glow('#fff3c0', 0.6)} />
							<Person x={0} y={260} s={1.5} look={{skin: '#e0a578', hair: 'curly', hairColor: '#3b2a20', top: '#c9733f', topStyle: 'dress', pants: '#c9733f', legs: 'skirt', shoes: '#8a5a3b', acc: ['beard']}} expr="smug" pose={idle(f, 2)} blink={blinkAt(f, 2)} />
							<BigText x={0} y={-330} text="GERALD?" size={90} color="#ffd23f" />
						</g>
						<g transform={`translate(1500,560) rotate(10) scale(${pop(f, gerald + 50, 10)})`}>
							<Card x={0} y={0} w={300} h={180} color="#fffdf3">
								<text y={20} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={80} fill="#e63946">
									IOU
								</text>
							</Card>
						</g>
					</g>
				) : null}
				<Grade />
			</g>
		);
	}
	const g = f - years;
	return (
		<g>
			<g transform={cam(960, 620, lerp(1.0, 1.06, g / 120))}>
				<Museum f={f} />
				<Person x={460} y={1000} s={1.35} look={SCIENTIST_A} expr="neutral" pose={idle(f, 3)} blink={false} eyeX={6} />
				<Person x={1460} y={1000} s={1.35} flip look={SCIENTIST_B} expr="neutral" pose={idle(f, 4)} blink={false} eyeX={6} />
				<Person x={960} y={1000} s={1.35} look={YOU} expr="grin" pose={idle(f, 1)} blink={blinkAt(f, 1)} />
				<Sweat x={520} y={600} s={1.3} />
				<Sweat x={1400} y={600} s={1.3} />
			</g>
			<BigText x={960} y={170} text="4,000 YEARS OF MYSTERY..." size={80} color="#fff" k={pop(g, 4, 10)} />
			<BigText x={960} y={290} text="...GROCERIES" size={110} color="#ffd23f" k={pop(f, B.w('groceries') - 4, 10)} rot={-3} />
			<Grade vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- baby1: the baby can hear every sound
export const Baby1: ShotFC = ({f}) => {
	const B = beats('baby1');
	const fact = B.s(1);
	const lose = B.s(2);
	if (f < fact - 4) {
		const walkT = clamp(f / 60);
		return (
			<g>
				<g transform={cam(960, 640, lerp(1.1, 1.2, f / fact))}>
					<LivingRoom f={f} />
					<Person x={lerp(1900, 1300, easeOut(walkT))} y={1000} s={1.3} flip look={MOM} expr="happy" pose={walkT < 1 ? walkPose(f / 30, 1) : idle(f, 4, {...STAND, armF: [70, 70], armB: [60, 70]})} blink={blinkAt(f, 4)} />
					<Baby x={lerp(1900, 1300, easeOut(walkT)) - 70} y={830} s={0.55} f={f} flip />
					<Person x={760} y={1000} s={1.3} look={YOU_HOME} expr="smile" pose={idle(f, 1, {...STAND, armF: [100, 20]})} blink={blinkAt(f, 1)} />
				</g>
				<Label x={1230} y={560} text="BABY COUSIN" color="#ffb3d1" k={pop(f, 40, 10)} size={50} />
				<Grade tint="#ffcf8a" tintA={0.06} />
			</g>
		);
	}
	const g = f - fact;
	const narrow = ramp(f, lose + 40, 80);
	const N = 18;
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.0, 1.06, g / 360))}>
				<Space f={f} c1="#2b1f5a" c2="#5a2f7a" />
				<g transform="translate(960,1500)">
					<Globe r={620} rot={f * 1.5} glowA={0.3} />
				</g>
				{Array.from({length: N}).map((_, i) => {
					const keep = i === 4 || i === 11;
					const a = -Math.PI + (i / (N - 1)) * Math.PI;
					const op = keep ? 1 : 1 - narrow;
					const t = ((f * 0.02 + i * 0.13) % 1);
					const sx = 960 + Math.cos(a) * 820, sy = 900 + Math.sin(a) * 640;
					const bx = 960, by = 560;
					return (
						<g key={i} opacity={op * pop(g, i * 3, 10)}>
							<path d={`M${sx},${sy} Q${(sx + bx) / 2},${(sy + by) / 2 - 120} ${bx},${by}`} stroke={keep ? '#ffd23f' : '#9fd3ff'} strokeWidth={keep ? 8 : 4} fill="none" strokeDasharray="14 14" strokeDashoffset={-f * 3} />
							<text x={lerp(sx, bx, t)} y={lerp(sy, by, t) - 120 * Math.sin(t * Math.PI)} textAnchor="middle" fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={34} fill="#fff" stroke={INK} strokeWidth={4} paintOrder="stroke">
								{['あ', 'ñ', 'ü', 'ʔ', 'ba', 'ξ', 'ع', 'ŋ', 'ж', 'ç', 'क', 'ma', 'ø', '한', 'θ', 'ɬ', 'ǃ', '中'][i]}
							</text>
						</g>
					);
				})}
				<Baby x={960} y={760} s={1.0} f={f} expr={narrow > 0.5 ? 'smile' : 'shock'} />
			</g>
			<BigText x={960} y={160} text={f < lose ? 'BABIES HEAR EVERY SOUND' : 'BY THEIR 1ST BIRTHDAY...'} size={80} color="#ffd23f" k={pop(g, 10, 10)} />
			{f > lose + 60 ? <BigText x={960} y={1010} text="...JUST THE LANGUAGES AT HOME" size={66} color="#fff" k={pop(f, lose + 80, 10)} /> : null}
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- baby2: what he's been trying to say
export const Baby2: ShotFC = ({f}) => {
	const B = beats('baby2');
	const und = B.s(1);
	const cat = B.s(2);
	const watch = B.s(3);
	const [bx, by] = [1180, 1000];
	return (
		<g>
			<g transform={cam(1000, 700, keys(f, [[0, 1.2], [und, 1.35], [cat, 1.6]]))}>
				<LivingRoom f={f} />
				<Person x={800} y={1010} s={1.2} look={YOU_HOME} expr={f > cat ? 'shock' : f > und ? 'think' : 'grin'} pose={idle(f, 1, {...SIT, bob: 70, legB: [80, 150], legF: [90, 150]})} blink={blinkAt(f, 1)} noShadow />
				<Baby x={bx} y={by} s={0.75} f={f} flip expr={f > cat ? 'determined' : 'happy'} talk={talking(f, 10, und) || talking(f, cat - 30, B.dur)} />
				{f > und ? <Understand f={f} at={und + 10} x={810} y={1010 - 260} r={150} len={40} /> : null}
			</g>
			<MiniBubble x={1300} y={330} text="Ba-ba! Goo gaga!" k={span(f, 10, und + 40)} size={44} c="#ffe0ec" />
			<TBubble f={f} x={1240} y={280} w={560} at={cat - 20} tr={cat} orig="Ga! Ba ba GOO!" en={f > watch ? 'The cat. Watch the cat.' : 'The cat.'} tail={[60, 220]} size={50} />
			<BigText x={760} y={190} text="SAME LEVEL" size={80} color="#ffd23f" k={span(f, 30, und - 4)} rot={-3} />
			<Grade tint="#ffcf8a" tintA={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- baby3: wait... the cat?
export const Baby3: ShotFC = ({f}) => {
	const B = beats('baby3');
	const q = B.s(1);
	const toCat = f > q - 6;
	return (
		<g>
			<g transform={cam(toCat ? 1500 : 900, toCat ? 700 : 620, toCat ? lerp(2.0, 2.3, (f - q) / 50) : 1.6)}>
				<LivingRoom f={f} />
				<Person x={800} y={1010} s={1.2} look={YOU_HOME} expr="shock" pose={idle(f, 1, {...SIT, bob: 70, legB: [80, 150], legF: [90, 150]})} blink={false} eyeX={6} />
				<g transform="translate(1500,900)">
					<rect x={-200} y={-30} width={400} height={30} rx={8} fill={lit('#8a5a3b')} stroke={INK} strokeWidth={4} />
					<g transform="translate(0,-30)">
						<Cat f={f} s={0.9} expr="smug" lookX={-6} />
					</g>
				</g>
			</g>
			<Grade tint="#7f6bff" tintA={0.06} vig={0.55} />
		</g>
	);
};

// ---------------------------------------------------------------- night1
export const Night1: ShotFC = ({f}) => {
	const B = beats('night1');
	const voice = B.s(1);
	const calm = B.s(2);
	const deep = B.s(3);
	const serious = B.s(4);
	if (f < calm - 4) {
		const memo = ['🌍', '♪', '🐑'];
		void memo;
		return (
			<g>
				<g transform={cam(1640, 640, lerp(1.6, 1.75, f / calm))}>
					<Bedroom f={f} night />
					<HeroInBed f={f} night expr={f > voice + 20 ? 'shock' : 'think'} eyeX={f > voice + 20 ? -4 : 0} />
				</g>
				{f < voice
					? ['MADAME ROUX', 'SILBO GOMERO', 'GERALD'].map((t, i) => <MiniBubble key={t} x={500 + i * 300} y={240 + (i % 2) * 120} text={t} k={pop(f, 20 + i * 20, 10)} size={34} c="#d8f1ff" />)
					: null}
				<Surprise x={1180} y={380} s={pop(f, voice + 20, 8)} />
				<Grade tint="#7f9fff" tintA={0.1} vig={0.6} />
			</g>
		);
	}
	const g = f - calm;
	return (
		<g>
			<g transform={cam(800, 700, lerp(1.6, 1.8, g / 90))}>
				<Bedroom f={f} night />
				<rect x={-1400} y={-800} width={4800} height={2400} fill="#0d0826" opacity={0.45} />
				<g transform="translate(760,760)">
					<g filter={blurId(1.5)}>
						<Cat f={f} s={0.9} c="#3a2f50" expr="wide" lookX={4} />
					</g>
					<circle cx={20 - 30} cy={-200 * 0.9 - 4} r={60} fill={glow('#d7f27a', 0.4)} />
				</g>
			</g>
			<BigText x={1450} y={300} text="CALM." size={90} color="#fff" k={pop(f, calm, 10)} />
			<BigText x={1450} y={430} text="DEEP." size={90} color="#9fd3ff" k={pop(f, deep, 10)} />
			<BigText x={1450} y={560} text="VERY SERIOUS." size={80} color="#ffd23f" k={pop(f, serious, 10)} />
			<Grade tint="#7f9fff" tintA={0.1} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- cat1: the cat speaks
export const Cat1: ShotFC = ({f}) => {
	const B = beats('cat1');
	const l = B.l('cat');
	const mouth = f > l.a && f < l.b ? Math.abs(Math.sin(f / 2.6)) : 0;
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.0, 1.12, f / B.dur))}>
				<Bedroom f={f} night />
				<rect x={-1400} y={-800} width={4800} height={2400} fill="#0d0826" opacity={0.35} />
				<circle cx={960} cy={600} r={600} fill={glow('#ffcf7a', 0.3)} />
				<g transform="translate(900,1240)">
					<Cat f={f} s={2.6} mouth={mouth} expr="smug" lookX={2} />
				</g>
			</g>
			<TBubble f={f} x={1380} y={300} w={760} at={l.a} tr={l.a + 16} orig="Mrrraow. Mrrp. Meow-meow mrrrow." en={l.text} tail={[-260, 200]} size={42} />
			<Grade tint="#ffb35a" tintA={0.06} vig={0.55} />
		</g>
	);
};

// ---------------------------------------------------------------- cat2: a lot of complaints
const COMPLAINTS = ['1. Dinner is 4 minutes late', '2. Wrong brand of fish', '3. The dog. Just... the dog.', '4. Doors. Closed doors.', '5. The red dot. WHERE IS IT?', '6. Bath time (never again)', '7. Your keyboard is MY bed'];
export const Cat2: ShotFC = ({f}) => {
	const B = beats('cat2');
	const every = B.s(1);
	const compl = B.s(2);
	if (f < every - 4) {
		const x = 960, y = 1550, s = 3.4;
		return (
			<g>
				<g transform={cam(960, 540, lerp(1.0, 1.06, f / every))}>
					<Bedroom f={f} night />
					<rect x={-1400} y={-800} width={4800} height={2400} fill="#0d0826" opacity={0.3} />
					<Person x={x} y={y} s={s} look={YOU_PJ} expr="shock" pose={idle(f, 1)} blink={false} />
				</g>
				<BigText x={960} y={200} text="YOUR CAT." size={120} color="#ffd23f" k={pop(f, 4, 8)} />
				<Grade tint="#7f9fff" tintA={0.1} vig={0.55} />
			</g>
		);
	}
	if (f < compl - 4) {
		const g = f - every;
		const AN = ['Woof!', 'Tweet!', 'Moo.', 'Ribbit', 'Squeak!', 'Baa!'];
		return (
			<g>
				<Backdrop f={f} c1="#5fe04a" c2="#1d6b3a" accent="#fff3b0" />
				{AN.map((t, i) => (
					<MiniBubble key={t} x={300 + (i % 3) * 660} y={330 + Math.floor(i / 3) * 360 + Math.sin(f / 10 + i) * 10} text={t} k={pop(g, 10 + i * 8, 8)} size={60} c={['#fff3c0', '#d8f1ff', '#ffe0ec'][i % 3]} />
				))}
				<BigText x={960} y={560} text="EVERY LANGUAGE" size={120} color="#ffd23f" k={pop(g, 4, 10)} rot={-2} />
				<BigText x={960} y={1000} text="(EVEN ANIMALS)" size={60} color="#fff" k={pop(g, 40, 10)} />
				<Grade />
			</g>
		);
	}
	const g = f - compl;
	const unroll = easeOut(clamp(g / 50));
	return (
		<g>
			<g transform={cam(960, 540, 1.0)}>
				<Bedroom f={f} night />
				<rect x={-1400} y={-800} width={4800} height={2400} fill="#0d0826" opacity={0.35} />
				<g transform="translate(560,1100)">
					<Cat f={f} s={2.0} mouth={g % 30 < 20 ? Math.abs(Math.sin(f / 2.6)) : 0} expr="smug" />
				</g>
				<g transform="translate(1340,120)">
					<rect x={-360} y={0} width={720} height={900 * unroll} fill={vert('#fffdf3', '#efe6cf')} stroke="#8a5a2a" strokeWidth={5} />
					<rect x={-380} y={-30} width={760} height={50} rx={25} fill={lit('#d9b97a')} stroke="#8a5a2a" strokeWidth={5} />
					{COMPLAINTS.map((t, i) => (
						<text key={i} x={-320} y={90 + i * 110} fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={INK} opacity={clamp((900 * unroll - (60 + i * 110)) / 40)}>
							{t}
						</text>
					))}
				</g>
			</g>
			<BigText x={1340} y={1040} text="COMPLAINTS" size={70} color="#ff6b6b" k={pop(g, 20, 10)} />
			<Grade tint="#7f9fff" tintA={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- outro
export const Outro: ShotFC = ({f}) => {
	const B = beats('outro');
	const q = B.s(1);
	const tell = B.s(2);
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.25, 0.95, smooth(f / 200)), Math.sin(f / 80) * 2)}>
				<Space f={f} />
				<g transform="translate(960,1060)">
					<Globe r={460} rot={f * 2} glowA={0.6} />
				</g>
				<Person x={960} y={612} s={0.9} look={YOU} expr="grin" pose={idle(f, 1, {...STAND, armF: [90, 10]})} blink={blinkAt(f, 2)} rim="#9fd3ff" />
				{HELLOS.map((h, i) => {
					const a = -Math.PI / 2 + (i - HELLOS.length / 2) * 0.17;
					const r = 540 + (i % 3) * 110;
					return <MiniBubble key={h} x={960 + Math.cos(a) * r} y={1060 + Math.sin(a) * r + Math.sin((f + i * 20) / 18) * 8} text={h} k={pop(f, q + i * 3, 9)} size={34} c={['#fffdf8', '#fff3c0', '#d8f1ff', '#ffe0ec'][i % 4]} />;
				})}
			</g>
			<BigText x={960} y={170} text="WHICH LANGUAGE FIRST?" size={100} color="#ffd23f" k={pop(f, B.w('first') - 6, 10)} />
			<g transform={`translate(960,960) scale(${pop(f, tell, 10)})`}>
				<rect x={-560} y={-70} width={1120} height={130} rx={65} fill={lit('#e63946')} stroke={INK} strokeWidth={6} />
				<text y={20} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={62} fill="#fff">
					TELL US IN THE COMMENTS ↓
				</text>
			</g>
			<Grade tint="#7f6bff" tintA={0.05} />
		</g>
	);
};

export {Heart, Bubble, Flash, FocusLines, Motes, fmt, Armchair, REPORTER, ball, line, vert, rnd, Label, Sparkle, Card};
