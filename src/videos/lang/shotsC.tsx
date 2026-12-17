// Shots: restaurant → fame → overload → La Gomera → Grandma Ana.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, smooth, span} from './core';
import {Person, STAND, SIT, walkPose, runPose, idle, blinkAt, talking, mixPose, Pose, Expr} from './kit/Person';
import {YOU, YOU_HOME, MOM, DAD, BROTHER, WAITER_F, WAITER_M, CHEF, REPORTER, SHEPHERD_A, SHEPHERD_B, ANA, GRANDKID_A, GRANDKID_B, TEACHER, crowdLook} from './kit/cast';
import {Restaurant, CityStreet, Backdrop, Space, Mountains, OceanIsland, LivingRoom, Armchair, Classroom, NewsFrame, TVSet, Fill, StreetTree} from './kit/Scenes';
import {Phone, Plate, Table, Mic, TVCamera, Sheep, Recorder, Plane, Globe, Suitcase} from './kit/Props';
import {BigText, Label, TBubble, Bubble, Sparkle, Surprise, Sweat, Heart, Grade, FocusLines, Flash, Note, INK, SCRIPT_FONTS, Card, Motes, Bokeh} from './kit/Fx';
import {WhistleWave} from './kit/Props';
import {ShotFC, cam, headAt, Understand, MiniBubble, fmt, shake, HELLOS, ChefHat} from './shared';
import {glow, lit, line, vert, ball, light, shade, blurId, horiz} from './kit/paint';

const SITP: Pose = {...SIT, armF: [70, 20], armB: [60, 20]};
const GESTURE = (f: number, seed = 0): Pose => ({...STAND, armF: [75 + Math.sin(f / 5 + seed) * 20, 20]});

// ---------------------------------------------------------------- rest1: the naan gossip
export const Rest1: ShotFC = ({f}) => {
	const B = beats('rest1');
	const waiters = B.s(1);
	const h2 = B.l('hi2');
	const h3 = B.l('hi3');
	const cx = keys(f, [[0, 760], [waiters - 10, 760], [waiters + 30, 1500], [h3.b, 1500]]);
	const z = keys(f, [[0, 1.05], [waiters - 10, 1.15], [waiters + 30, 1.35]]);
	const eat = Math.sin(f / 5);
	return (
		<g>
			<g transform={cam(cx, 650, z)}>
				<Restaurant f={f} />
				{/* kitchen door */}
				<g transform="translate(1700,780)">
					<rect x={-150} y={-440} width={300} height={440} rx={14} fill={lit('#c9572a')} stroke={INK} strokeWidth={5} />
					<circle cx={0} cy={-300} r={50} fill={vert('#ffe3a1', '#ff9f1c')} stroke={INK} strokeWidth={4} />
					<circle cx={0} cy={-300} r={140} fill={glow('#ffcf7a', 0.4)} />
				</g>
				<Person x={1480} y={960} s={1.2} look={WAITER_F} expr={f > h2.a ? 'smug' : 'smile'} pose={idle(f, 6, GESTURE(f))} talk={talking(f, h2.a, h2.b)} blink={blinkAt(f, 6)} eyeX={-3} />
				<Person x={1760} y={960} s={1.2} flip look={WAITER_M} expr={f > h3.a ? 'happy' : 'smile'} pose={idle(f, 7, f > h3.a ? GESTURE(f, 2) : STAND)} talk={talking(f, h3.a, h3.b)} blink={blinkAt(f, 7)} />
				{/* family table */}
				<Person x={380} y={970} s={1.15} look={DAD} expr="smile" pose={idle(f, 2, SITP)} blink={blinkAt(f, 2)} noShadow />
				<Person x={1120} y={970} s={1.15} flip look={MOM} expr="smile" pose={idle(f, 3, SITP)} blink={blinkAt(f, 3)} noShadow />
				<Person x={560} y={970} s={1.0} look={BROTHER} expr="happy" pose={idle(f, 4, SITP)} blink={blinkAt(f, 4)} noShadow />
				<Person x={900} y={970} s={1.15} flip look={YOU_HOME} expr="grin" pose={idle(f, 1, {...SITP, armF: [100 + eat * 20, 60]})} blink={blinkAt(f, 1)} noShadow talk={f % 20 < 10} />
				<g transform="translate(750,990)">
					<Table w={820} h={140} c="#a5683a" cloth="#fff3e0" />
				</g>
				{[0, 1, 2].map((i) => (
					<g key={i} transform={`translate(${840 - i * 8},${850 - i * 18})`}>
						<Plate food="naan" s={0.65} />
					</g>
				))}
				<g transform="translate(560,850)">
					<Plate food="curry" s={0.6} />
				</g>
				<Label x={900} y={560} text="NAAN #3" color="#ffd23f" k={pop(f, h2.a + 60, 10)} size={44} />
			</g>
			<TBubble f={f} x={1180} y={230} w={820} at={h2.a} tr={h2.a + 50} out={h3.a - 2} orig={h2.text} en={h2.en} tail={[-60, 210]} size={42} />
			<TBubble f={f} x={1280} y={250} w={760} at={h3.a} tr={h3.a + 40} orig={h3.text} en={h3.en} tail={[200, 200]} size={42} />
			<Grade tint="#ff9f40" tintA={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- rest2: thank you → free dessert
export const Rest2: ShotFC = ({f}) => {
	const B = beats('rest2');
	const freeze = B.s(1);
	const dess = B.s(2);
	const frozen = f > freeze && f < dess + 6;
	const walk = clamp((f - dess) / 30);
	const wx = lerp(1500, 1180, easeOut(walk));
	return (
		<g>
			<g transform={cam(1100, 640, lerp(1.25, 1.3, f / B.dur), 0, ...(shake(f, freeze, 8) as [number, number]))}>
				<Restaurant f={f} />
				<Person x={900} y={970} s={1.2} look={YOU_HOME} expr="grin" pose={idle(f, 1, {...SITP, armF: [80, 20]})} blink={blinkAt(f, 1)} noShadow talk={talking(f, 10, 50)} />
				<Person x={wx} y={960} s={1.2} flip look={WAITER_F} expr={frozen ? 'shock' : 'happy'} pose={frozen ? STAND : walk < 1 && walk > 0 ? walkPose(f / 30, 1.1) : idle(f, 6, {...STAND, armF: [90, 10]})} blink={!frozen && blinkAt(f, 6)} holdF={f > dess ? <g transform="translate(30,-10) scale(0.6)"><Plate food="dessert" /></g> : undefined} />
				<Person x={wx + 260} y={960} s={1.2} flip look={WAITER_M} expr={frozen ? 'shock' : 'happy'} pose={frozen ? STAND : walk < 1 && walk > 0 ? walkPose(f / 30 + 0.5, 1.1) : idle(f, 7)} blink={!frozen && blinkAt(f, 7)} />
				<g transform="translate(750,990)">
					<Table w={820} h={140} c="#a5683a" cloth="#fff3e0" />
				</g>
				{frozen ? (
					<g opacity={0.6}>
						<rect x={wx - 140} y={540} width={560} height={440} rx={30} fill="#bfe9ff" opacity={0.25} />
						{[0, 1, 2, 3].map((i) => (
							<path key={i} d={`M${wx - 100 + i * 140},560 l20,40 l-20,40`} stroke="#fff" strokeWidth={6} fill="none" />
						))}
					</g>
				) : null}
				{f > dess + 30 ? [0, 1, 2, 3, 4].map((i) => <Sparkle key={i} x={950 + Math.cos(f / 8 + i) * 160} y={760 + Math.sin(f / 8 + i) * 60} s={0.5} />) : null}
			</g>
			<TBubble f={f} x={760} y={260} w={520} at={8} tr={26} out={freeze} orig="धन्यवाद!" en="Thank you!" tail={[80, 180]} size={56} />
			<BigText x={1300} y={200} text="*FREEZE*" size={100} color="#9fdcff" k={span(f, freeze + 4, dess - 4)} />
			<BigText x={960} y={190} text="FREE DESSERT!" size={110} color="#ffd23f" k={pop(f, dess + 30, 10)} rot={-3} />
			<Grade tint="#ff9f40" tintA={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- fame1: the video goes viral
export const Fame1: ShotFC = ({f}) => {
	const B = beats('fame1');
	const morn = B.s(1);
	const views = 20_000_000 * Math.pow(easeOut(clamp((f - morn - 6) / 60)), 2);
	if (f < morn - 4) {
		return (
			<g>
				<g transform={cam(1000, 640, lerp(1.4, 1.55, f / morn))}>
					<Restaurant f={f} />
					<Person x={900} y={1000} s={1.4} look={BROTHER} expr="grin" pose={idle(f, 4, {...STAND, armF: [95, 30], armB: [80, 40]})} holdF={<Phone s={0.8} rot={-80} screen="#ff4f7a" />} blink={blinkAt(f, 4)} />
				</g>
				<g transform="translate(1500,300)">
					<circle r={26} fill="#ff3b3b" opacity={Math.floor(f / 12) % 2 ? 1 : 0.3} />
					<text x={44} y={18} fontFamily="Luckiest Guy" fontSize={56} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
						REC
					</text>
				</g>
				<Grade tint="#ff9f40" tintA={0.08} />
			</g>
		);
	}
	const g = f - morn;
	return (
		<g>
			<Backdrop f={f} c1="#ff4f7a" c2="#7a1fff" accent="#ffd6e8" />
			<g transform={`translate(960,520) scale(${lerp(0.9, 1.0, easeOut(g / 20))})`}>
				<g transform="scale(8.6)">
					<Phone screen="#ffffff" />
				</g>
				<rect x={-170} y={-320} width={340} height={210} rx={14} fill={vert('#ffb36b', '#7a1f2b')} />
				<path d="M-26,-250 L34,-215 L-26,-180Z" fill="#fff" opacity={0.9} />
				<text x={0} y={-50} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={INK}>
					Kid speaks Hindi
				</text>
				<text x={0} y={-12} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={INK}>
					to waiters!
				</text>
				<text x={0} y={90} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={58} fill="#e63946">
					{fmt(views)}
				</text>
				<text x={0} y={140} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#666">
					views
				</text>
				<g transform="translate(-90,230)">
					<Heart x={0} y={0} s={0.7} />
					<text x={40} y={14} fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#666">{fmt(views / 8)}</text>
				</g>
			</g>
			{Array.from({length: 14}).map((_, i) => (
				<Heart key={i} x={1250 + rnd(i) * 400} y={900 - ((g * (3 + rnd(i + 2) * 3) + rnd(i) * 400) % 900)} s={0.5 + rnd(i + 4) * 0.6} />
			))}
			<BigText x={960} y={1010} text="20 MILLION VIEWS" size={80} color="#ffd23f" k={pop(f, B.w('million') - 4, 10)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- fame2: interviews in every language
const TV_DATA = [
	{word: 'brazil', c: '#2fa84f', country: 'BRASIL', title: 'Olá, Brasil! Tudo bem?', x: 420, y: 330, bg: ['#ffd23f', '#2fa84f']},
	{word: 'japan', c: '#e63946', country: '日本', title: 'こんにちは、日本！', x: 1500, y: 330, bg: ['#ffffff', '#ffd6d6']},
	{word: 'egypt', c: '#c9572a', country: 'مصر', title: 'مرحبا يا مصر!', x: 960, y: 760, bg: ['#ffe3a1', '#c9973a']},
];
export const Fame2: ShotFC = ({f}) => {
	const B = beats('fame2');
	return (
		<g>
			<Backdrop f={f} c1="#1d2a5a" c2="#0d1240" accent="#5b8def" />
			<Bokeh f={f} n={16} colors={['#5b8def', '#ff4fa0', '#ffd23f']} y0={0} y1={1080} />
			{TV_DATA.map((d, i) => {
				const at = B.w(d.word) - 4;
				const k = pop(f, at, 12);
				if (k <= 0.01) return null;
				const local = f - at;
				return (
					<g key={d.word} transform={`translate(${d.x},${d.y}) scale(${k * 0.98}) rotate(${(i - 1) * 2})`}>
						<TVSet w={760} h={428} id={`tv${i}`}>
							<NewsFrame f={f} title={d.title} country={d.country} c={d.c}>
								<rect width={1920} height={1080} fill={vert(d.bg[0], d.bg[1])} />
								<circle cx={960} cy={500} r={500} fill={glow('#ffffff', 0.4)} />
								<Person x={760} y={1500} s={3.2} look={YOU} expr="grin" pose={idle(f, 1, {...STAND, armF: [80, 60]})} talk={talking(local, 6, 60)} blink={blinkAt(f, i)} holdF={<Mic flag={d.c} />} />
								<Person x={1380} y={1500} s={3.0} flip look={REPORTER} expr="shock" pose={idle(f, 3)} blink={blinkAt(f, 3 + i)} />
							</NewsFrame>
						</TVSet>
					</g>
				);
			})}
			<BigText x={960} y={540} text="TV CHANNELS CALLING..." size={90} color="#fff" k={span(f, 2, B.w('brazil') - 6)} />
			<BigText x={960} y={1040} text="IN THEIR OWN LANGUAGE" size={64} color="#ffd23f" k={pop(f, B.w('own') - 4, 10)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- fame3: job offer + secret recipes
export const Fame3: ShotFC = ({f}) => {
	const B = beats('fame3');
	const chef = B.s(1);
	if (f < chef - 4) {
		const open = ramp(f, 20, 16);
		return (
			<g>
				<Backdrop f={f} c1="#2a9d8f" c2="#155a52" accent="#bff0e0" />
				<g transform={`translate(960,560) scale(${pop(f, 0, 12)})`}>
					<Card x={0} y={-lerp(0, 160, open)} w={640} h={420} color="#fffdf8">
						<text y={-120} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill="#2a9d8f">
							GLOBAL TRANSLATE CO.
						</text>
						<text y={-30} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={INK}>
							Dear future colleague,
						</text>
						<text y={30} textAnchor="middle" fontFamily="Fredoka" fontWeight={500} fontSize={34} fill="#555">
							we would love you to join us
						</text>
						<text y={80} textAnchor="middle" fontFamily="Fredoka" fontWeight={500} fontSize={34} fill="#555">
							as our Chief Translator.
						</text>
					</Card>
					<path d="M-380,40 L380,40 L380,300 L-380,300Z" fill={lit('#e9c46a')} stroke={INK} strokeWidth={5} />
					<path d="M-380,40 L0,200 L380,40" fill="none" stroke={line('#e9c46a')} strokeWidth={5} />
				</g>
				<g transform={`translate(1500,240) rotate(-12) scale(${pop(f, 50, 8)})`}>
					<rect x={-190} y={-56} width={380} height={112} rx={16} fill="none" stroke="#e63946" strokeWidth={12} />
					<text y={24} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={70} fill="#e63946">
						JOB OFFER
					</text>
				</g>
				<Grade />
			</g>
		);
	}
	const g = f - chef;
	const read = B.w('recipes') - chef;
	const [hx, hy] = headAt(1300, 1040, 1.6, STAND, true);
	return (
		<g>
			<g transform={cam(1000, 620, lerp(1.1, 1.2, g / 140))}>
				<Restaurant f={f} />
				<rect x={-1400} y={-800} width={4800} height={2400} fill="#fff3e0" opacity={0.15} />
				<Person x={1300} y={1040} s={1.6} flip look={CHEF} expr={g > read ? 'shock' : 'smile'} pose={idle(g, 3, {...STAND, armF: [80, 10]})} talk={talking(g, 4, read - 10)} blink={blinkAt(g, 3)} />
				<ChefHat x={hx} y={hy - 46} s={1.5} />
				<Person x={640} y={1040} s={1.6} look={YOU} expr={g > read ? 'grin' : 'think'} pose={idle(g, 1, {...STAND, armF: [70, 10]})} blink={blinkAt(g, 1)} talk={talking(g, read + 10, read + 60)} />
				<g transform="translate(960,700)">
					<circle r={240} fill={glow('#ffd36b', 0.6)} />
					<path d="M-210,-130 L0,-110 L210,-130 L210,130 L0,150 L-210,130Z" fill={vert('#f6e2b3', '#d9b97a')} stroke="#8a5a2a" strokeWidth={6} />
					<path d="M0,-110 L0,150" stroke="#8a5a2a" strokeWidth={5} />
					{Array.from({length: 6}).map((_, i) => (
						<g key={i}>
							<path d={`M-180,${-80 + i * 36} q30,-10 60,0 t60,0 t40,0`} stroke="#6b3b1f" strokeWidth={4} fill="none" opacity={g > read + i * 4 ? 0 : 0.8} />
							<text x={-100} y={-70 + i * 36} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={24} fill="#6b3b1f" opacity={g > read + i * 4 ? 1 : 0}>
								{['Secret Sauce', '2 cups flour', 'pinch of love', '3 eggs', 'stir slowly', 'never tell!'][i]}
							</text>
							<path d={`M30,${-80 + i * 36} q30,-10 60,0 t60,0 t40,0`} stroke="#6b3b1f" strokeWidth={4} fill="none" opacity={0.7} />
						</g>
					))}
				</g>
			</g>
			<BigText x={960} y={170} text="GREAT-GRANDMA'S RECIPES" size={84} color="#ffd23f" k={pop(g, 50, 10)} />
			<Grade tint="#ff9f40" tintA={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- over1
export const Over1: ShotFC = ({f}) => {
	const B = beats('over1');
	const wrong = B.s(1);
	const dark = ramp(f, 10, 40);
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.0, 1.25, smooth(f / B.dur)), 0, ...(shake(f, wrong + 6, 10) as [number, number]))}>
				<Backdrop f={f} c1={dark > 0.5 ? '#2b2547' : '#ffd166'} c2={dark > 0.5 ? '#0d0a1a' : '#ff8fa3'} accent={dark > 0.5 ? '#5a5378' : '#fff3c0'} />
				<rect x={-1400} y={-800} width={4800} height={2400} fill="#0d0a1a" opacity={dark * 0.4} />
				<Person x={960} y={1450} s={3} look={YOU} expr={f < wrong ? 'smile' : 'worried'} pose={idle(f, 1)} blink={blinkAt(f, 1)} eyeX={f > wrong ? -6 : 0} />
			</g>
			<Flash f={f} at={wrong + 6} len={8} color="#ffffff" />
			<BigText x={960} y={190} text="BUT THEN..." size={120} color="#ff6b6b" k={pop(f, 4, 10)} rot={-2} />
			<Grade vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- over2: you hear everything
const OVER_BUBBLES = ['I told you already!', "Don't tell anyone...", 'This coffee is cold.', 'Why is it always me?', 'My boss is the worst', 'Where are my keys?!', 'He never listens', 'Ugh, Mondays.', 'Did you see her hair?', 'I hate this song'];
export const Over2: ShotFC = ({f}) => {
	const B = beats('over2');
	const all = B.s(1);
	const couple = B.s(5);
	const bday = B.s(6);
	const shoes = B.s(7);
	const scroll = f * 4;
	const zoomTarget = f < couple ? null : f < bday ? 0 : f < shoes ? 1 : 2;
	const tx = [560, 1400, 1250][zoomTarget ?? 0];
	const cx = zoomTarget === null ? 960 : tx;
	const z = zoomTarget === null ? lerp(1.0, 1.08, f / couple) : 1.7;
	const people = Array.from({length: 9}).map((_, i) => ({x: ((i * 330 + (i % 2 ? -1 : 1) * f * 2.5) % 3000 + 3000) % 3000 - 540, look: crowdLook(i + 3), flip: i % 2 === 1}));
	return (
		<g>
			<g transform={cam(cx, zoomTarget === null ? 600 : 700, z)}>
				<CityStreet f={f} scroll={scroll} dusk />
				{zoomTarget === null
					? people.map((p, i) => <Person key={i} x={p.x} y={980 + (i % 3) * 14} s={1} flip={p.flip} look={p.look} pose={walkPose(f / 30 + i * 0.3, 1)} expr={(['neutral', 'angry', 'worried', 'smug'] as Expr[])[i % 4]} talk={f % 18 < 9 && i % 2 === 0} blink={blinkAt(f, i)} />)
					: null}
				{zoomTarget !== null ? (
					<>
						<Person x={460} y={990} s={1.1} look={crowdLook(21)} expr="angry" pose={idle(f, 2, GESTURE(f))} talk={talking(f, couple, bday)} />
						<Person x={680} y={990} s={1.1} flip look={crowdLook(22)} expr="tearful" pose={idle(f, 3)} />
						<g transform="translate(570,700)">
							<g transform={`translate(${-6 - clamp((f - couple - 20) / 10) * 14},0) rotate(${-clamp((f - couple - 20) / 10) * 14})`}>
								<path d="M0,40 C-50,4 -40,-34 -14,-30 C-4,-28 0,-18 0,-14 L-8,6 L4,18Z" fill={lit('#ff4f7a')} stroke={INK} strokeWidth={4} />
							</g>
							<g transform={`translate(${6 + clamp((f - couple - 20) / 10) * 14},0) rotate(${clamp((f - couple - 20) / 10) * 14})`}>
								<path d="M0,40 C50,4 40,-34 14,-30 C4,-28 0,-18 0,-14 L-8,6 L4,18Z" fill={lit('#ff4f7a')} stroke={INK} strokeWidth={4} />
							</g>
						</g>
						<Person x={1400} y={990} s={1.1} look={crowdLook(30)} expr={f > bday ? 'scream' : 'neutral'} pose={idle(f, 5, {...STAND, armF: [130, 40]})} holdF={<Phone s={0.6} rot={-30} screen="#ffd23f" />} blink={blinkAt(f, 5)} />
						{f > bday && f < shoes ? (
							<g transform={`translate(1560,640) scale(${pop(f, bday + 10, 10)})`}>
								<rect x={-80} y={-70} width={160} height={150} rx={14} fill={lit('#ffffff')} stroke={INK} strokeWidth={5} />
								<rect x={-80} y={-70} width={160} height={40} rx={14} fill="#e63946" />
								<text y={50} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={70} fill={INK}>
									14
								</text>
								<text y={-180} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={44} fill="#ff6b6b" stroke={INK} strokeWidth={7} paintOrder="stroke">
									HER BIRTHDAY!
								</text>
							</g>
						) : null}
						<Person x={1060} y={990} s={1.1} look={YOU} expr={f > shoes + 30 ? 'sad' : 'worried'} pose={idle(f, 1)} eyeY={f > shoes + 30 ? 8 : 0} blink={blinkAt(f, 1)} />
						<Person x={1260} y={990} s={1.1} flip look={crowdLook(41)} expr="smug" pose={idle(f, 6)} eyeY={f > shoes ? 8 : 0} blink={blinkAt(f, 6)} />
						{f > shoes ? <Label x={1070} y={940} text="UGLY?!" color="#ff6b6b" k={pop(f, shoes + 30, 10)} size={40} /> : null}
					</>
				) : null}
			</g>
			{zoomTarget === null
				? OVER_BUBBLES.map((t, i) => {
						const at = all - 30 + i * 14;
						return <MiniBubble key={t} x={200 + rnd(i + 2) * 1520} y={140 + rnd(i + 12) * 480} text={t} k={pop(f, at, 8)} size={30 + rnd(i) * 8} rot={(rnd(i + 4) - 0.5) * 10} c={['#fffdf8', '#ffe0ec', '#fff3c0', '#d8f1ff'][i % 4]} />;
					})
				: null}
			{zoomTarget === null ? (
				<>
					<BigText x={960} y={940} text="EVERY ARGUMENT" size={80} color="#ff6b6b" k={span(f, B.s(2), B.s(3) - 4)} />
					<BigText x={960} y={940} text="EVERY SECRET" size={80} color="#c77dff" k={span(f, B.s(3), B.s(4) - 4)} />
					<BigText x={960} y={940} text="EVERY COMPLAINT" size={80} color="#ffd23f" k={span(f, B.s(4), couple - 4)} />
				</>
			) : null}
			{zoomTarget === 0 ? <TBubble f={f} x={760} y={240} w={620} at={couple + 4} orig="It's over, Kevin." tail={[-160, 180]} size={50} /> : null}
			{zoomTarget === 1 ? <TBubble f={f} x={1060} y={230} w={680} at={bday + 4} orig="Wait... what's today's date?" tail={[160, 200]} size={46} /> : null}
			{zoomTarget === 2 ? (
				<Bubble x={1360} y={260} w={440} h={150} k={pop(f, shoes + 4, 8)} think tail={[60, 200]}>
					<text y={18} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill={INK}>
						Those shoes... yikes.
					</text>
				</Bubble>
			) : null}
			<Grade tint="#ff9f7a" tintA={0.07} />
		</g>
	);
};

// ---------------------------------------------------------------- over3: 7,000 stations at once
export const Over3: ShotFC = ({f}) => {
	const B = beats('over3');
	const cant = B.s(1);
	const radio = B.s(2);
	const x = 960, y = 1600, s = 3.6;
	const pose: Pose = {...STAND, armF: [125, -40], armB: [-125, 40]};
	const [hx, hy] = headAt(x, y, s, pose);
	const station = 88 + ((f - radio) * 0.4) % 20;
	return (
		<g>
			<g transform={cam(960, 540, 1.0, Math.sin(f / 3) * (f > radio ? 1.2 : 0.3), ...(f > radio ? [Math.sin(f * 1.7) * 4, Math.cos(f * 1.3) * 4] : [0, 0]) as [number, number])}>
				<Backdrop f={f} c1="#3a1f6b" c2="#0d0a1a" accent="#ff4fa0" />
				<FocusLines f={f} amount={0.25 + 0.3 * ramp(f, radio, 20)} color="#ff9fd0" />
				<Person x={x} y={y} s={s} look={YOU} expr={f > radio ? 'dizzy' : 'scream'} pose={idle(f, 1, pose)} />
				{HELLOS.concat(HELLOS).map((h, i) => {
					const a = i * 0.41 + f * (i % 2 ? 0.05 : -0.04);
					const r = 330 + (i % 4) * 70 + Math.sin(f / 7 + i) * 20;
					return <MiniBubble key={i} x={hx + Math.cos(a) * r * 1.4} y={hy + Math.sin(a) * r * 0.8} text={h} k={pop(f, i * 2, 8)} size={26 + (i % 3) * 6} />;
				})}
			</g>
			{/* broken OFF switch */}
			<g transform={`translate(260,260) scale(${span(f, 4, radio - 6)})`}>
				<rect x={-110} y={-150} width={220} height={300} rx={30} fill={lit('#dfe6f2')} stroke={INK} strokeWidth={6} />
				<rect x={-40} y={-90} width={80} height={180} rx={30} fill={vert('#9aa3b8', '#55596e')} stroke={INK} strokeWidth={4} />
				<rect x={-36} y={-86} width={72} height={80} rx={26} fill={lit('#5fe04a')} stroke={INK} strokeWidth={4} />
				<text y={130} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill="#e63946">
					OFF
				</text>
				<path d="M-120,-160 L120,160" stroke="#e63946" strokeWidth={16} strokeLinecap="round" opacity={clamp((f - cant) / 8)} />
			</g>
			{/* radio dial */}
			<g transform={`translate(960,160) scale(${pop(f, radio, 10)})`}>
				<rect x={-460} y={-80} width={920} height={160} rx={40} fill={lit('#c9572a')} stroke={INK} strokeWidth={6} />
				<rect x={-410} y={-46} width={820} height={92} rx={14} fill={vert('#fff3c0', '#ffcf7a')} stroke={INK} strokeWidth={4} />
				{Array.from({length: 41}).map((_, i) => (
					<path key={i} d={`M${-390 + i * 19.5},${i % 5 === 0 ? -30 : -14} L${-390 + i * 19.5},10`} stroke={INK} strokeWidth={i % 5 === 0 ? 4 : 2} />
				))}
				<path d={`M${-390 + ((station - 88) / 20) * 780},-40 L${-390 + ((station - 88) / 20) * 780},40`} stroke="#e63946" strokeWidth={7} />
			</g>
			<BigText x={960} y={1010} text="7,000 STATIONS AT ONCE" size={80} color="#ffd23f" k={pop(f, B.w('thousand') - 4, 10)} />
			<Grade vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- gom1: fly to La Gomera
export const Gom1: ShotFC = ({f}) => {
	const B = beats('gom1');
	const fly = B.s(1);
	if (f < fly - 4) {
		return (
			<g>
				<g transform={cam(960, 600, lerp(1.2, 1.3, f / fly))}>
					<Backdrop f={f} c1="#5b8def" c2="#2b3a67" accent="#9fd3ff" />
					<Person x={960} y={1100} s={1.8} look={YOU_HOME} expr="sad" pose={idle(f, 1)} blink={blinkAt(f, 1)} />
					<g transform="translate(1260,1100)">
						<Suitcase />
					</g>
				</g>
				<BigText x={960} y={200} text="NEED. A. BREAK." size={110} color="#fff" k={pop(f, 4, 10)} />
				<Grade />
			</g>
		);
	}
	const g = f - fly;
	const t = g / (B.dur - fly);
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.0, 1.15, t))}>
				<OceanIsland f={f} scroll={g * 3} />
				<g transform={`translate(${lerp(-300, 1250, smooth(clamp(g / 120)))},${260 + Math.sin(g / 20) * 10}) rotate(-4)`}>
					<Plane s={0.75} />
				</g>
				<path d={`M-300,280 Q${lerp(-300, 1250, smooth(clamp(g / 120))) / 2},200 ${lerp(-300, 1250, smooth(clamp(g / 120))) - 260},270`} stroke="#fff" strokeWidth={6} strokeDasharray="20 16" fill="none" opacity={0.7} />
			</g>
			<Label x={1100} y={420} text="LA GOMERA" color="#ffd23f" k={pop(g, B.w('gomera') - fly, 10)} size={70} />
			<BigText x={960} y={1000} text="CANARY ISLANDS · SPAIN" size={60} color="#fff" k={pop(g, B.w('canary') - fly, 10)} />
			<g transform={`translate(1760,880) scale(${pop(g, B.w('africa') - fly, 10)})`}>
				<path d="M-60,0 L40,0 M10,-30 L40,0 L10,30" stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<path d="M-60,0 L40,0 M10,-30 L40,0 L10,30" stroke="#ffd23f" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<text x={-10} y={-50} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={46} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">
					AFRICA
				</text>
			</g>
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- La Gomera helpers
const Whistler: React.FC<{x: number; y: number; s?: number; look: typeof SHEPHERD_A; flip?: boolean; f: number; on: boolean; seed: number}> = ({x, y, s = 1, look, flip, f, on, seed}) => (
	<Person x={x} y={y} s={s} flip={flip} look={look} expr={on ? 'determined' : 'smile'} pose={idle(f, seed, on ? {...STAND, armF: [150, 120]} : {...STAND, armF: [30, 30]})} blink={blinkAt(f, seed)} />
);

export const Gom2: ShotFC = ({f}) => {
	const B = beats('gom2');
	const sh = B.s(1);
	if (f < sh - 4) {
		return (
			<g>
				<g transform={cam(960, 640, lerp(1.0, 1.1, f / sh))}>
					<Mountains f={f} scroll={f * 2} />
					{[MOM, DAD, YOU_HOME, BROTHER].map((l, i) => (
						<Person key={i} x={400 + i * 220 + f * 2} y={985 - i * 4} s={i === 3 ? 0.85 : 1} look={l} pose={walkPose(f / 30 + i * 0.25, 1)} expr={i === 2 && f > 60 ? 'think' : 'smile'} blink={blinkAt(f, i)} eyeX={i === 2 && f > 60 ? 6 : 0} />
					))}
				</g>
				<BigText x={1350} y={300} text="?" size={160} color="#fff" k={pop(f, 60, 10)} />
				<Grade tint="#ffe3a1" tintA={0.05} />
			</g>
		);
	}
	const g = f - sh;
	const aOn = g % 80 < 40;
	return (
		<g>
			<g transform={cam(960, 560, lerp(0.95, 1.0, g / 140))}>
				<Mountains f={f} />
				<path d="M-500,1100 L-500,520 Q-100,470 260,600 L420,1100Z" fill={vert('#6aa84f', '#3f7a3a')} stroke={line('#4f8a4a')} strokeWidth={5} />
				<path d="M2400,1100 L2400,500 Q2000,460 1640,600 L1480,1100Z" fill={vert('#6aa84f', '#3f7a3a')} stroke={line('#4f8a4a')} strokeWidth={5} />
				<g filter={blurId(1.5)}>
					<g transform="translate(140,600)">
						<Sheep f={f} s={0.5} />
					</g>
					<g transform="translate(1820,600) scale(-1,1)">
						<Sheep f={f + 20} s={0.5} />
					</g>
				</g>
				<Whistler x={240} y={600} s={0.9} look={SHEPHERD_A} f={f} on={aOn} seed={2} />
				<Whistler x={1680} y={600} s={0.9} look={SHEPHERD_B} flip f={f} on={!aOn} seed={3} />
				<WhistleWave f={f} x={300} y={390} len={1320} k={aOn ? clamp((g % 80) / 20) : 0} />
				<WhistleWave f={f} x={1620} y={420} len={1320} flip k={!aOn ? clamp(((g % 80) - 40) / 20) : 0} c="#9fe3ff" />
			</g>
			<BigText x={960} y={1000} text="WHISTLING ACROSS THE VALLEY" size={64} color="#fff" k={pop(g, 30, 10)} />
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

export const Gom3: ShotFC = ({f}) => {
	const B = beats('gom3');
	const silbo = B.s(1);
	const unesco = B.s(2);
	if (f < silbo - 4) {
		const x = 960, y = 1600, s = 3.4;
		const [hx, hy] = headAt(x, y, s);
		return (
			<g>
				<g transform={cam(960, 540, lerp(1.0, 1.1, f / silbo))}>
					<Mountains f={f} />
					<rect x={-1400} y={-800} width={4800} height={2400} fill="#fff" opacity={0.15} filter={blurId(3)} />
					<Person x={x} y={y} s={s} look={YOU_HOME} expr="shock" pose={idle(f, 1)} blink={blinkAt(f, 1)} />
					<Understand f={f} at={2} x={hx} y={hy} r={300} len={30} />
				</g>
				<Grade tint="#ffe3a1" tintA={0.05} />
			</g>
		);
	}
	const g = f - silbo;
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.08, 1.0, smooth(g / 120)))}>
				<Mountains f={f} sunset={false} scroll={g} />
				<WhistleWave f={f} x={160} y={520} len={1600} k={clamp(g / 30)} />
			</g>
			<BigText x={960} y={210} text="SILBO GOMERO" size={130} color="#ffd23f" k={pop(g, 6, 10)} />
			<BigText x={960} y={310} text="A REAL WHISTLED LANGUAGE" size={56} color="#fff" k={pop(g, 30, 10)} />
			<g transform={`translate(1560,820) scale(${pop(f, unesco, 10)}) rotate(-6)`}>
				<circle r={150} fill={glow('#ffe680', 0.5)} />
				<circle r={120} fill={ball('#2f6fe0')} stroke={INK} strokeWidth={6} />
				<path d="M-80,40 Q-100,-40 -40,-90 M80,40 Q100,-40 40,-90" stroke="#ffd23f" strokeWidth={8} fill="none" strokeLinecap="round" />
				<text y={-2} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill="#fff">
					UNESCO
				</text>
				<text y={40} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill="#fff">
					protected
				</text>
			</g>
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

export const Gom4: ShotFC = ({f}) => {
	const B = beats('gom4');
	const back = B.s(1);
	const left = f < back - 4;
	return (
		<g>
			<g transform={cam(left ? 600 : 1320, 620, 1.35)}>
				<Mountains f={f} />
				<path d="M-500,1100 L-500,520 Q-100,470 260,600 L420,1100Z" fill={vert('#6aa84f', '#3f7a3a')} stroke={line('#4f8a4a')} strokeWidth={5} />
				<path d="M2400,1100 L2400,500 Q2000,460 1640,600 L1480,1100Z" fill={vert('#6aa84f', '#3f7a3a')} stroke={line('#4f8a4a')} strokeWidth={5} />
				<Whistler x={240} y={600} s={1} look={SHEPHERD_A} f={f} on={left} seed={2} />
				<Whistler x={1680} y={600} s={1} look={SHEPHERD_B} flip f={f} on={!left} seed={3} />
				{left ? <WhistleWave f={f} x={320} y={380} len={700} k={clamp(f / 20)} /> : <WhistleWave f={f} x={1600} y={380} len={700} flip k={clamp((f - back) / 20)} c="#9fe3ff" />}
			</g>
			{left ? <TBubble f={f} x={760} y={200} w={520} at={8} tr={26} orig="♪ fiii-uu-iii ♪" en="Dinner's ready!" tail={[-160, 200]} size={46} /> : <TBubble f={f} x={1160} y={200} w={480} at={back} tr={back + 16} orig="♪ fu-iii! ♪" en="Coming!" tail={[160, 200]} size={46} />}
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- eld1: endangered languages
export const Eld1: ShotFC = ({f}) => {
	const B = beats('eld1');
	const pct = B.s(1);
	const few = B.s(2);
	if (f < pct - 4) {
		return (
			<g>
				<g transform={cam(800, 600, lerp(1.2, 1.35, f / pct))}>
					<Classroom f={f} board={<text x={0} y={30} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={72} fill="#f4f1ea">Endangered languages</text>} desks={false} />
					<Person x={500} y={960} s={1.25} look={TEACHER} expr="sad" pose={idle(f, 3, GESTURE(f))} talk={f % 20 < 10} blink={blinkAt(f, 3)} />
					<Person x={1100} y={980} s={1.3} flip look={YOU} expr={f > 60 ? 'shock' : 'neutral'} pose={idle(f, 1)} blink={blinkAt(f, 1)} />
				</g>
				<Grade />
			</g>
		);
	}
	const g = f - pct;
	const N = 100;
	const fade = clamp((g - 20) / 50);
	return (
		<g>
			<Backdrop f={f} c1="#2b2547" c2="#120a24" accent="#6b4cff" />
			{Array.from({length: N}).map((_, i) => {
				const col = i % 10, row = Math.floor(i / 10);
				const endangered = rnd(i * 3) < 0.4 ? true : false;
				const dead = endangered && rnd(i * 3) < 0.4 * fade;
				const x = 560 + col * 80, y = 180 + row * 70;
				return <circle key={i} cx={x} cy={y} r={24 * pop(g, i * 0.4, 8)} fill={dead ? '#4a4560' : ball(['#ffd23f', '#5fe04a', '#7fd1ff', '#ff8fa3'][i % 4])} stroke={dead ? '#6b6585' : INK} strokeWidth={3} opacity={dead ? 0.6 : 1} />;
			})}
			<BigText x={960} y={940} text="~40% ENDANGERED" size={100} color="#ff6b6b" k={pop(g, 30, 10)} />
			<g opacity={clamp((f - few) / 10)}>
				<rect x={0} y={0} width={1920} height={1080} fill="#120a24" opacity={0.7} />
				<BigText x={960} y={460} text="FEWER THAN" size={80} color="#fff" k={pop(f, few, 10)} />
				<BigText x={960} y={600} text="1,000 SPEAKERS" size={130} color="#ffd23f" k={pop(f, few + 10, 10)} />
			</g>
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- eld2: Grandma Ana
export const Eld2: ShotFC = ({f}) => {
	const B = beats('eld2');
	const lang = B.s(1);
	const nobody = B.s(2);
	const kids = B.s(3);
	const x = 860, y = 1010;
	const seat = <g transform={`translate(${x},${y})`}><Armchair c="#6a4c93" /></g>;
	if (f < lang - 4) {
		const walkT = clamp(f / 70);
		return (
			<g>
				<g transform={cam(960, 620, lerp(1.05, 1.15, f / lang))}>
					<LivingRoom f={f} />
					{seat}
					<Person x={x} y={y - 110} s={1.2} look={ANA} expr="smile" pose={idle(f, 9, SIT)} blink={blinkAt(f, 9)} noShadow />
					<Person x={lerp(1900, 1300, easeOut(walkT))} y={1000} s={1.25} flip look={YOU_HOME} expr="smile" pose={walkT < 1 ? walkPose(f / 30, 1.1) : idle(f, 1, {...STAND, armF: [120, 20]})} blink={blinkAt(f, 1)} />
				</g>
				<Label x={860} y={560} text="GRANDMA ANA" color="#c77dff" k={pop(f, B.w('ana'), 10)} size={50} />
				<Grade tint="#ffcf8a" tintA={0.07} />
			</g>
		);
	}
	if (f < nobody - 4) {
		const g = f - lang;
		const sx = 860, sy = 1500, ss = 3.2;
		const [hx, hy] = headAt(sx, sy, ss);
		return (
			<g>
				<g transform={cam(960, 540, lerp(1.0, 1.08, g / 110))}>
					<LivingRoom f={f} />
					<Person x={sx} y={sy} s={ss} look={ANA} expr="soft" pose={idle(f, 9)} blink={blinkAt(f, 9)} rim="#ffe3a1" />
					{[0, 1, 2, 3, 4].map((i) => (
						<Note key={i} x={hx + 220 + i * 90 + Math.sin(f / 10 + i) * 20} y={hy - 40 - ((f * 1.2 + i * 50) % 260)} s={0.9} color={['#c77dff', '#ff8fa3', '#7fd1ff'][i % 3]} />
					))}
				</g>
				<g transform={`translate(1420,320) scale(${pop(g, 20, 12)})`}>
					<Card x={0} y={0} w={500} h={340} color="#fff3e0" rot={3}>
						<rect x={-220} y={-150} width={440} height={240} fill={vert('#ffd9a8', '#c9973a')} />
						<path d="M-220,90 L-120,-10 L-40,60 L60,-60 L220,90Z" fill="#8a6a3a" opacity={0.6} />
						<circle cx={-40} cy={10} r={28} fill="#e0a578" />
						<rect x={-60} y={38} width={40} height={52} fill="#c0392b" />
						<text y={140} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#8a5a3b">
							her childhood
						</text>
					</Card>
				</g>
				<Grade tint="#ffb35a" tintA={0.12} />
			</g>
		);
	}
	const g = f - nobody;
	return (
		<g>
			<g transform={cam(960, 620, lerp(1.1, 1.2, g / 120))}>
				<LivingRoom f={f} />
				<rect x={-1400} y={-800} width={4800} height={2400} fill="#3a4a8c" opacity={0.2} />
				{seat}
				<Person x={x} y={y - 110} s={1.2} look={ANA} expr={f > kids ? 'tearful' : 'sad'} pose={idle(f, 9, SIT)} blink={blinkAt(f, 9)} noShadow />
				<Person x={1300} y={1000} s={1.0} look={GRANDKID_A} expr="neutral" pose={idle(f, 5, {...STAND, armF: [80, 60]})} holdF={<Phone s={0.5} rot={-60} />} eyeY={6} />
				<Person x={1520} y={1000} s={1.0} flip look={GRANDKID_B} expr="neutral" pose={idle(f, 6, {...STAND, armF: [80, 60]})} holdF={<Phone s={0.5} rot={-60} />} eyeY={6} />
				<circle cx={1410} cy={760} r={200} fill={glow('#7fd1ff', 0.3)} />
			</g>
			<BigText x={960} y={190} text="NOBODY TALKS TO HER" size={80} color="#fff" k={span(f, nobody + 6, kids - 4)} />
			<BigText x={960} y={190} text="NOT EVEN HER GRANDKIDS" size={80} color="#9fd3ff" k={pop(f, kids + 4, 10)} />
			<Grade tint="#7f9fff" tintA={0.08} />
		</g>
	);
};

export const Eld3: ShotFC = ({f}) => {
	const B = beats('eld3');
	const shares = B.s(1);
	const icons = ['♪', 'Aa', 'HA!'];
	return (
		<g>
			<g transform={cam(960, 640, lerp(1.2, 1.3, f / B.dur))}>
				<LivingRoom f={f} />
				<circle cx={960} cy={700} r={700} fill={glow('#ffb35a', 0.35)} />
				<g transform="translate(760,1010)">
					<Armchair c="#6a4c93" />
				</g>
				<Person x={760} y={900} s={1.2} look={ANA} expr={f > shares + 70 ? 'happy' : 'smile'} pose={idle(f, 9, {...SIT, armF: [80 + Math.sin(f / 6) * 20, 20]})} talk={talking(f, shares, B.dur)} blink={blinkAt(f, 9)} noShadow />
				<Person x={1180} y={1000} s={1.15} flip look={YOU_HOME} expr="soft" pose={idle(f, 1, {...SIT, bob: 70, legB: [80, 150], legF: [90, 150]})} blink={blinkAt(f, 1)} noShadow />
			</g>
			{['SONGS', 'STORIES', 'JOKES'].map((t, i) => (
				<g key={t} transform={`translate(${520 + i * 440},250) scale(${pop(f, shares + i * 26, 10)}) rotate(${(i - 1) * 4})`}>
					<circle r={90} fill={ball(['#c77dff', '#7fd1ff', '#ffd23f'][i])} stroke={INK} strokeWidth={5} />
					<text y={26} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={i === 0 ? 90 : 64} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">
						{icons[i]}
					</text>
					<BigText x={0} y={150} text={t} size={52} color="#fff" />
				</g>
			))}
			<Grade tint="#ffb35a" tintA={0.1} />
		</g>
	);
};

export const Eld4: ShotFC = ({f}) => {
	const B = beats('eld4');
	const feel = B.s(1);
	const imp = B.s(2);
	if (f < feel - 4) {
		return (
			<g>
				<g transform={cam(1000, 640, lerp(1.15, 1.25, f / feel))}>
					<LivingRoom f={f} />
					<circle cx={960} cy={700} r={700} fill={glow('#ffb35a', 0.35)} />
					<g transform="translate(600,1010)">
						<Armchair c="#6a4c93" />
					</g>
					<Person x={600} y={900} s={1.2} look={ANA} expr="happy" pose={idle(f, 9, SIT)} blink={blinkAt(f, 9)} noShadow />
					<Person x={960} y={1000} s={1.2} look={YOU_HOME} expr="grin" pose={idle(f, 1, GESTURE(f))} talk={f % 24 < 14} blink={blinkAt(f, 1)} />
					<Person x={1300} y={1000} s={1.0} flip look={GRANDKID_A} expr="shock" pose={idle(f, 5)} blink={blinkAt(f, 5)} />
					<Person x={1500} y={1000} s={1.0} flip look={GRANDKID_B} expr="happy" pose={idle(f, 6)} blink={blinkAt(f, 6)} />
					<g transform="translate(1120,1010)">
						<Recorder f={f} />
					</g>
				</g>
				<g transform="translate(1660,150)">
					<circle r={20} fill="#ff3b3b" opacity={Math.floor(f / 12) % 2 ? 1 : 0.3} />
					<text x={34} y={16} fontFamily="Luckiest Guy" fontSize={50} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">
						REC
					</text>
				</g>
				<BigText x={800} y={180} text="NEVER FORGOTTEN" size={90} color="#ffd23f" k={pop(f, B.w('forgotten') - 6, 10)} />
				<Grade tint="#ffb35a" tintA={0.1} />
			</g>
		);
	}
	const g = f - feel;
	const x = 960, y = 1550, s = 3.4;
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.0, 1.1, g / 130))}>
				<Backdrop f={f} c1="#ffb35a" c2="#c9426a" accent="#fff3c0" />
				<circle cx={960} cy={500} r={800} fill={glow('#fff3c0', 0.5)} />
				<Person x={x} y={y} s={s} look={YOU_HOME} expr={g > imp - feel ? 'happy' : 'soft'} pose={idle(g, 1)} blink={blinkAt(g, 1)} rim="#fff3c0" />
				{Array.from({length: 10}).map((_, i) => (
					<Sparkle key={i} x={200 + rnd(i) * 1500} y={900 - ((g * (1 + rnd(i + 1)) + rnd(i + 2) * 900) % 900)} s={0.4 + rnd(i + 3) * 0.4} />
				))}
			</g>
			<BigText x={960} y={200} text="IT FEELS IMPORTANT" size={100} color="#fff" k={pop(f, imp, 10)} />
			<Grade tint="#ffb35a" tintA={0.08} />
		</g>
	);
};

