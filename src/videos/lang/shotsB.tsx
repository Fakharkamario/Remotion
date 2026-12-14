// Shots: French class → Lucía → untranslatable words → Kuuk Thaayorre directions.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, smooth, span} from './core';
import {Person, STAND, SIT, walkPose, runPose, idle, blinkAt, talking, mixPose, Pose} from './kit/Person';
import {YOU, YOU_HOME, YOU_PJ, TEACHER, LUCIA, KIDA, KIDB, KIDC, KIDD} from './kit/cast';
import {Classroom, Cafeteria, Bedroom, Backdrop, Field, Space, LivingRoom, Armchair, Window, Wall, Floor} from './kit/Scenes';
import {Book, FlatBook, Bacon, Candle, Mug, Ant, Compass, Table, Desk, Plate, Plane} from './kit/Props';
import {BigText, Label, TBubble, Bubble, Sparkle, Surprise, Sweat, Heart, Grade, FocusLines, INK, SCRIPT_FONTS, Card, Motes, Note} from './kit/Fx';
import {ShotFC, cam, headAt, Understand, MiniBubble, fmt, shake} from './shared';
import {glow, lit, line, vert, ball, light, shade, blurId, horiz} from './kit/paint';

const SITP: Pose = {...SIT, armF: [70, 50], armB: [60, 50]};
const DESK_Y = 1000;

/** A seated student behind a desk (drawn person then desk). */
const Student: React.FC<{x: number; y?: number; s?: number; look: typeof YOU; f: number; seed: number; expr?: any; pose?: Pose; talk?: boolean; flip?: boolean; eyeX?: number}> = ({x, y = DESK_Y, s = 1, look, f, seed, expr = 'neutral', pose, talk, flip, eyeX}) => (
	<g>
		<Person x={x} y={y - 6} s={s} look={look} flip={flip} expr={expr} pose={pose ?? idle(f, seed, SITP)} blink={blinkAt(f, seed)} talk={talk} noShadow eyeX={eyeX} />
		<g transform={`translate(${x + (flip ? -1 : 1) * 70 * s},${y}) scale(${s * 0.75})`}>
			<Desk />
		</g>
	</g>
);

// ---------------------------------------------------------------- fr1
export const Fr1: ShotFC = ({f}) => {
	const B = beats('fr1');
	const ask = B.s(1);
	const q = B.l('fr1');
	const silence = ask + 50;
	const cx = keys(f, [[0, 900], [ask, 700], [q.a, 620]]);
	const z = keys(f, [[0, 1.0], [ask, 1.15], [q.a, 1.3]]);
	return (
		<g>
			<g transform={cam(cx, 530, z)}>
				<Classroom f={f} />
				<Person x={420} y={960} s={1.25} look={TEACHER} expr={f > silence && f < q.a ? 'smug' : 'smile'} pose={idle(f, 3, f > ask && f < silence ? {...STAND, armF: [90, 10]} : STAND)} blink={blinkAt(f, 3)} talk={talking(f, ask, ask + 60) || talking(f, q.a, q.b)} />
				<Label x={440} y={540} text="MADAME ROUX" color="#ff9fb2" k={span(f, ask, q.a - 10)} size={44} />
			</g>
			{/* foreground students (backs of heads, blurred) */}
			<g filter={blurId(5)}>
				{[260, 960, 1660].map((x, i) => (
					<Person key={x} x={x} y={1500} s={2.2} flip look={[KIDA, KIDC, KIDD][i]} pose={idle(f, i + 4)} expr="neutral" />
				))}
			</g>
			{f > silence && f < q.a ? (
				<g>
					<BigText x={1380} y={300} text="..." size={140} color="#fff" k={pop(f, silence, 10)} />
					<text x={1380} y={380} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={pop(f, silence + 12)}>
						*cricket noises*
					</text>
				</g>
			) : null}
			<TBubble f={f} x={1120} y={240} w={780} at={q.a} tr={q.a + 30} orig={q.text} en={q.en} tail={[-300, 220]} size={44} />
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- fr2
const FR_LINES = ['Samedi, je suis allé au marché...', "J'ai acheté des croissants...", "Puis j'ai fait du vélo...", "Et j'ai vu un chien très drôle...", "C'était magnifique!"];
export const Fr2: ShotFC = ({f}) => {
	const B = beats('fr2');
	const gram = B.s(1);
	const acc = B.s(2);
	const joke = B.s(3);
	const imp = B.l('fr2');
	const sit = B.s(5);
	const raise = ramp(f, 2, 10);
	const yPose = f < 30 ? mixPose(idle(f, 1, SITP), {...SITP, armF: [125, -40]}, raise) : idle(f, 1, {...SITP, armF: [75 + Math.sin(f / 6) * 20, 20]});
	if (f < imp.a - 4) {
		const g = f;
		return (
			<g>
				<g transform={cam(1100, 600, lerp(1.25, 1.35, f / imp.a))}>
					<Classroom f={f} desks={false} />
					<Student x={700} look={KIDA} f={f} seed={4} expr={f > joke + 10 ? 'happy' : 'shock'} eyeX={6} />
					<Student x={1500} look={KIDB} f={f} seed={5} flip expr={f > joke + 10 ? 'happy' : 'shock'} />
					<Student x={1100} look={YOU} f={f} seed={1} expr={f > joke ? 'grin' : 'determined'} pose={yPose} talk={talking(f, 30, joke + 40)} />
				</g>
				{FR_LINES.map((t, i) => {
					const a = 30 + i * 18;
					return <MiniBubble key={i} x={480 + (i % 2) * 960 + (rnd(i) - 0.5) * 120} y={220 + i * 70} text={t} k={span(f, a, gram - 6, 8)} size={30} c="#fffdf8" rot={(rnd(i + 3) - 0.5) * 6} />;
				})}
				{/* 3-minute clock */}
				<g transform={`translate(1680,190) scale(${span(f, 30, gram - 4)})`}>
					<circle r={90} fill={ball('#ffffff')} stroke={INK} strokeWidth={6} />
					<path d={`M0,0 L0,-62`} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${(f - 30) * 6})`} />
					<path d={`M0,0 L40,0`} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${(f - 30) * 0.6})`} />
					<text y={140} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={50} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
						3 MIN
					</text>
				</g>
				<g>
					<BigText x={520} y={260} text="✓ PERFECT GRAMMAR" size={70} color="#5fe04a" k={span(f, gram, joke - 4)} rot={-2} font="Luckiest Guy" />
					<BigText x={1400} y={380} text="✓ PERFECT ACCENT" size={70} color="#5fe04a" k={span(f, acc, joke - 4)} rot={2} />
					<BigText x={960} y={240} text="HA HA HA!" size={110} color="#ffd23f" k={pop(f, joke + 12, 8)} rot={-3} />
				</g>
				<Grade tint="#ffe3a1" tintA={0.05} />
			</g>
		);
	}
	const g = f - imp.a;
	const sitT = ramp(f, sit + 4, 14);
	const tPose = mixPose(idle(f, 3, {...STAND, armF: [150, 120], armB: [-150, -100]}), {...SIT, armF: [40, 40], armB: [30, 40]}, sitT);
	return (
		<g>
			<g transform={cam(540, 560, 1.7)}>
				<Classroom f={f} />
				<g transform="translate(560,960)">
					<rect x={-80} y={-150} width={40} height={150} fill={lit('#8a5a3b')} />
					<rect x={-100} y={-170} width={140} height={30} rx={8} fill={lit('#a5683a')} stroke={INK} strokeWidth={4} />
					<rect x={-100} y={-340} width={28} height={180} rx={8} fill={lit('#a5683a')} stroke={INK} strokeWidth={4} />
				</g>
				<Person x={lerp(470, 520, sitT)} y={lerp(960, 960 - 4, sitT)} s={1.25} look={TEACHER} expr={f < sit ? 'shock' : 'dizzy'} pose={tPose} blink={false} talk={talking(f, imp.a, imp.b)} />
				{f > sit ? [0, 1, 2].map((i) => <Sparkle key={i} x={520 + Math.cos(f / 6 + i * 2.1) * 90} y={570 + Math.sin(f / 6 + i * 2.1) * 26} s={0.4} />) : null}
				<Surprise x={520} y={560} s={span(f, imp.a, sit) * 1.1} />
			</g>
			<TBubble f={f} x={1200} y={300} w={680} at={imp.a} tr={imp.a + 18} out={sit + 4} orig={imp.text} en={imp.en} tail={[-280, 160]} size={50} />
			<BigText x={1450} y={960} text="*sits down*" size={70} color="#fff" k={pop(f, sit + 12, 10)} font="Fredoka" />
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- lucia1
export const Lucia1: ShotFC = ({f}) => {
	const B = beats('lucia1');
	const name = B.s(1);
	const moved = B.s(2);
	const cx = keys(f, [[0, 900], [name - 20, 1500], [moved, 1500]]);
	const z = keys(f, [[0, 1.0], [name - 20, 1.6], [moved, 1.7], [B.dur, 1.8]]);
	const gloom = ramp(f, 30, 40);
	return (
		<g>
			<g transform={cam(cx, 700, z)}>
				<Classroom f={f} desks={false} />
				<rect x={1100} y={-400} width={1400} height={1800} fill={vert('#3a4a8c', '#1d2a5a')} opacity={0.35 * gloom} />
				<Student x={500} look={KIDA} f={f} seed={4} expr="smile" />
				<Student x={900} look={KIDC} f={f} seed={6} expr="happy" talk={f % 40 < 20} />
				<Student x={1500} look={LUCIA} f={f} seed={8} expr={'sad'} eyeX={-2} pose={idle(f, 8, {...SITP, armF: [60, 90]})} />
			</g>
			<g opacity={clamp((f - moved) / 10)}>
				<Card x={480} y={330} w={560} h={320} k={pop(f, moved, 10)} color="#fff6e0" rot={-3}>
					<path d="M-220,60 Q-80,-120 200,-40" stroke="#e63946" strokeWidth={6} strokeDasharray="14 12" fill="none" />
					<g transform={`translate(${lerp(-220, 200, clamp((f - moved - 10) / 40))},${lerp(60, -40, clamp((f - moved - 10) / 40)) - 50 * Math.sin(clamp((f - moved - 10) / 40) * Math.PI)}) rotate(-15) scale(0.2)`}>
						<Plane />
					</g>
					<text x={-200} y={120} fontFamily="Luckiest Guy" fontSize={48} fill="#2a9d8f">
						MÉXICO
					</text>
					<text x={70} y={40} fontFamily="Luckiest Guy" fontSize={48} fill="#e63946">
						HERE
					</text>
				</Card>
			</g>
			<Label x={1500} y={400} text="LUCÍA" color="#ffd166" k={pop(f, name, 10)} size={66} />
			<Bubble x={1700} y={600} w={140} h={90} k={span(f, B.w('word') - 6, B.dur)} tail={[-80, 80]}>
				<text y={18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={60} fill="#999">
					...
				</text>
			</Bubble>
			<Grade tint="#7f9fff" tintA={0.06 * gloom} />
		</g>
	);
};

// ---------------------------------------------------------------- lucia2
const TRAY = (
	<g transform="translate(0,0)">
		<rect x={-90} y={-18} width={180} height={22} rx={6} fill={lit('#ff9f1c')} stroke={INK} strokeWidth={3} />
	</g>
);
void TRAY;
export const Lucia2: ShotFC = ({f}) => {
	const B = beats('lucia2');
	const sitDown = B.s(1);
	const es = B.l('es1');
	const walkT = clamp((f - sitDown) / 45);
	const yx = lerp(-300, 1180, easeOut(walkT));
	const sat = walkT >= 1;
	const lExpr = f < es.a ? (sat ? 'shock' : 'sad') : 'happy';
	const z = keys(f, [[0, 1.2], [sitDown, 1.1], [es.a, 1.45]]);
	const cx = keys(f, [[0, 860], [sitDown, 960], [es.a, 950]]);
	return (
		<g>
			<g transform={cam(cx, 690, z)}>
				<Cafeteria f={f} />
				<Person x={820} y={990} s={1.25} look={LUCIA} expr={lExpr as any} pose={idle(f, 8, f > es.a ? {...SITP, armF: [80 + Math.sin(f / 5) * 15, 20]} : SITP)} blink={blinkAt(f, 8)} eyeX={sat ? 4 : -2} talk={talking(f, es.a, es.b)} noShadow />
				{sat ? <Person x={yx} y={990} s={1.25} flip look={YOU} expr="smile" pose={idle(f, 1, {...SITP, armF: [100, 50]})} blink={blinkAt(f, 1)} talk={talking(f, sitDown + 50, sitDown + 90)} noShadow /> : <Person x={yx} y={990} s={1.25} look={YOU} expr="smile" pose={walkPose(f / 30, 1.2)} blink={blinkAt(f, 1)} />}
				<g transform="translate(1000,1000) scale(1.05)">
					<Table w={760} h={130} c="#d9a066" />
				</g>
				<g transform="translate(870,860)">
					<Plate food="curry" s={0.7} />
				</g>
				{sat ? (
					<g transform="translate(1120,860)">
						<Plate food="naan" s={0.7} />
					</g>
				) : null}
			</g>
			<MiniBubble x={1300} y={300} text="¡Hola! ¿Cómo estás?" k={span(f, sitDown + 52, es.a - 4)} size={44} />
			<TBubble f={f} x={760} y={250} w={900} at={es.a} tr={es.a + 40} orig={es.text} en={es.en} tail={[-60, 210]} size={42} />
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- lucia3
export const Lucia3: ShotFC = ({f}) => {
	const B = beats('lucia3');
	const bf = B.s(1);
	const two = f > bf - 6;
	const pose = idle(f, 8);
	return (
		<g>
			<g transform={cam(two ? 960 : 900, 560, two ? 1.0 : 1.15)}>
				<Backdrop f={f} c1="#ffd166" c2="#ff8fa3" accent="#fff3c0" />
				<circle cx={960} cy={500} r={700} fill={glow('#fff3c0', 0.6)} />
				{!two ? (
					<Person x={900} y={1700} s={3.6} look={LUCIA} expr={f < 20 ? 'soft' : 'happy'} pose={pose} blink={blinkAt(f, 8)} rim="#fff3c0" />
				) : (
					<>
						<Person x={1180} y={1380} s={2.2} flip look={YOU} expr="happy" pose={idle(f, 1)} rim="#fff3c0" />
						<Person x={760} y={1380} s={2.2} look={LUCIA} expr="happy" pose={idle(f, 8)} rim="#fff3c0" />
					</>
				)}
				{Array.from({length: 8}).map((_, i) => (
					<Heart key={i} x={300 + rnd(i) * 1300} y={900 - ((f * (1.5 + rnd(i + 3)) + rnd(i + 5) * 900) % 900)} s={0.5 + rnd(i + 7) * 0.5} color={i % 2 ? '#ff4f7a' : '#ff8fa3'} />
				))}
			</g>
			<BigText x={960} y={180} text="NEW BEST FRIEND" size={110} color="#fff" k={pop(f, bf + 30, 10)} rot={-2} />
			<Grade tint="#ffcf8a" tintA={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- words1: the dictionary of untranslatable words
export const Words1: ShotFC = ({f}) => {
	const B = beats('words1');
	const some = B.s(1);
	const open = ramp(f, 10, 20);
	const W = ['tsundoku', 'Kummerspeck', 'hygge', 'saudade', 'wabi-sabi', 'gigil', 'sobremesa', 'mångata', 'utepils', 'kilig'];
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.15, 1.0, smooth(f / 80)))}>
				<Backdrop f={f} c1="#3a2f6b" c2="#6b2f6b" accent="#c77dff" />
				<circle cx={960} cy={640} r={420} fill={glow('#ffd36b', 0.5 * open)} />
				<g transform="translate(960,760)">
					<path d={`M0,0 L${-420 * open - 20},${-40} L${-420 * open - 20},${-320} L0,-290Z`} fill={vert('#fffdf3', '#efe6cf')} stroke={INK} strokeWidth={5} />
					<path d={`M0,0 L${420 * open + 20},${-40} L${420 * open + 20},${-320} L0,-290Z`} fill={vert('#fffdf3', '#e6dcc0')} stroke={INK} strokeWidth={5} />
					<path d={`M${-430 * open - 30},-30 L0,14 L${430 * open + 30},-30`} stroke={lit('#6a4c93')} strokeWidth={22} fill="none" />
					{open > 0.6
						? Array.from({length: 7}).map((_, i) => (
								<g key={i}>
									<rect x={-380} y={-260 + i * 34} width={300 - (i % 3) * 40} height={12} rx={6} fill="#d9cfb3" />
									<rect x={80} y={-260 + i * 34} width={300 - ((i + 1) % 3) * 50} height={12} rx={6} fill="#d9cfb3" />
								</g>
							))
						: null}
				</g>
				{W.map((w, i) => {
					const t = clamp((f - 30 - i * 9) / 60);
					if (t <= 0) return null;
					const a = -Math.PI / 2 + (i - 4.5) * 0.28;
					const r = 200 + t * 420;
					return (
						<g key={w} opacity={Math.min(1, t * 4)}>
							<MiniBubble x={960 + Math.cos(a) * r * 1.4} y={600 + Math.sin(a) * r} text={w} k={pop(f, 30 + i * 9, 8)} size={36} c={['#fff3c0', '#d8f1ff', '#ffe0ec', '#fffdf8'][i % 4]} />
						</g>
					);
				})}
			</g>
			<BigText x={960} y={960} text="NO ENGLISH WORD FOR IT" size={80} color="#ffd23f" k={pop(f, some + 20, 10)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- words2: tsundoku
export const Words2: ShotFC = ({f}) => {
	const B = beats('words2');
	const never = B.s(1);
	const n = Math.min(14, Math.floor(f / 6) + 4);
	const C = ['#e63946', '#2a9d8f', '#e9c46a', '#6a4c93', '#f4a261', '#457b9d', '#8ab17d', '#ff6b8a'];
	return (
		<g>
			<g transform={cam(1000, 600, lerp(1.2, 1.3, f / B.dur))}>
				<Bedroom f={f} />
				<g transform="translate(1180,940)">
					{Array.from({length: n}).map((_, i) => {
						const drop = i === n - 1 && f < 90 ? Math.max(0, 1 - ((f % 6) / 6)) * -80 : 0;
						return (
							<g key={i} transform={`translate(${Math.sin(i * 1.7) * 14},${-i * 36 + drop}) rotate(${Math.sin(i * 2.3) * 4})`}>
								<FlatBook w={220 - (i % 3) * 16} h={36} c={C[i % C.length]} />
							</g>
						);
					})}
					{f > never ? <path d={`M-120,${-n * 36 - 20} L-80,${-n * 36 + 40} M110,${-n * 36 - 10} L80,${-n * 36 + 50}`} stroke="#fff" strokeWidth={2} opacity={0.8} /> : null}
				</g>
				<Person x={820} y={950} s={1.3} look={YOU_HOME} expr={f < never ? 'grin' : 'smug'} pose={idle(f, 1, {...STAND, armF: [70, 10]})} blink={blinkAt(f, 1)} holdF={f < 80 ? <g transform="rotate(-80)"><FlatBook w={140} h={30} c="#ffd23f" /></g> : undefined} />
			</g>
			<g transform="translate(1560,190)">
				<BigText x={0} y={0} text="積ん読" size={100} color="#fff" k={pop(f, 4, 10)} font={SCRIPT_FONTS} />
				<BigText x={0} y={100} text="TSUNDOKU" size={80} color="#ffd23f" k={pop(f, 12, 10)} />
			</g>
			<g transform={`translate(1450,520) rotate(-14) scale(${pop(f, never + 8, 8)})`}>
				<rect x={-200} y={-60} width={400} height={120} rx={16} fill="none" stroke="#e63946" strokeWidth={12} />
				<text y={26} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={68} fill="#e63946">
					UNREAD
				</text>
			</g>
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- words3: Kummerspeck
export const Words3: ShotFC = ({f}) => {
	const B = beats('words3');
	const bacon = B.w('bacon');
	const weight = B.w('weight');
	const sad = B.w('sad');
	const needle = lerp(-60, 50, easeOut(clamp((f - weight) / 50)));
	return (
		<g>
			<g transform={cam(960, 600, lerp(1.0, 1.08, f / B.dur))}>
				<LivingRoom f={f} />
				<rect x={-1400} y={-800} width={4800} height={2400} fill="#2b2d60" opacity={0.25} />
				<g transform="translate(860,1010)">
					<Armchair c="#6a8caf" />
				</g>
				<Person x={860} y={1000 - 120} s={1.2} look={{...YOU_HOME, top: '#7a8ab0'}} expr="tearful" pose={idle(f, 1, {...SIT, armF: [130 + Math.sin(f / 4) * 16, 120], armB: [40, 40]})} blink={blinkAt(f, 1)} noShadow />
				<g transform="translate(1100,860)">
					<rect x={-60} y={-90} width={120} height={90} rx={10} fill={lit('#e63946')} stroke={INK} strokeWidth={4} />
					<text y={-36} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={30} fill="#fff">
						CHIPS
					</text>
				</g>
				{/* scale */}
				<g transform={`translate(1400,980) scale(${pop(f, weight - 6, 10)})`}>
					<rect x={-110} y={-60} width={220} height={60} rx={16} fill={lit('#dfe6f2')} stroke={INK} strokeWidth={4} />
					<circle cy={-120} r={90} fill={ball('#ffffff')} stroke={INK} strokeWidth={5} />
					<path d="M-60,-140 A70,70 0 0 1 60,-140" stroke="#e63946" strokeWidth={8} fill="none" opacity={0.4} />
					<path d={`M0,-120 L0,-190`} stroke="#e63946" strokeWidth={6} strokeLinecap="round" transform={`rotate(${needle} 0 -120)`} />
					<text y={-62} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={40} fill="#e63946" opacity={clamp((f - weight - 30) / 10)}>
						+3 KG
					</text>
				</g>
			</g>
			<g transform="translate(960,170)">
				<BigText x={0} y={0} text="KUMMERSPECK" size={100} color="#ffd23f" k={pop(f, 4, 10)} />
			</g>
			<g transform={`translate(480,420) scale(${pop(f, bacon - 4, 10)})`}>
				<circle r={170} fill={glow('#ffe3a1', 0.4)} />
				<Bacon s={1.1} rot={-8} />
				<g transform="translate(-30,-40)">
					<circle cx={-20} cy={0} r={9} fill={INK} />
					<circle cx={20} cy={0} r={9} fill={INK} />
					<path d="M-14,26 Q0,16 14,26" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
					<path d="M-24,12 q-4,14 0,22" stroke="#7fd1ff" strokeWidth={6} fill="none" strokeLinecap="round" />
				</g>
				<text y={130} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke">
					"GRIEF BACON"
				</text>
			</g>
			<Grade tint="#7f9fff" tintA={0.06} />
		</g>
	);
};

// ---------------------------------------------------------------- words4: hygge
export const Words4: ShotFC = ({f}) => {
	const B = beats('words4');
	return (
		<g>
			<g transform={cam(960, 620, lerp(1.25, 1.12, smooth(f / B.dur)))}>
				<Wall y={780} c="#7a4a3a" lightX={900} />
				<Window x={1300} y={160} w={420} h={420} night f={f}>
					{Array.from({length: 40}).map((_, i) => (
						<circle key={i} cx={1300 + rnd(i) * 420} cy={160 + ((rnd(i + 9) * 420 + f * (1 + rnd(i) * 1.5)) % 420)} r={3 + rnd(i + 4) * 4} fill="#fff" opacity={0.85} />
					))}
				</Window>
				<Floor y={780} c="#8a5a3b" />
				<circle cx={900} cy={700} r={700} fill={glow('#ffb35a', 0.45)} />
				<g transform="translate(920,1000)">
					<Armchair c="#c9572a" />
				</g>
				<Person x={920} y={1000 - 110} s={1.25} look={{...YOU_HOME, top: '#ffd9a8'}} expr="soft" pose={idle(f, 1, {...SIT, armF: [80, 60], armB: [60, 60]})} blink={blinkAt(f, 1)} noShadow holdF={<g transform="scale(0.7)"><Mug f={f} c="#e63946" /></g>} />
				<path d="M700,820 Q920,720 1140,820 L1160,1000 Q920,1040 680,1000Z" fill={vert('#ffd166', '#e09a2a')} stroke={line('#e09a2a')} strokeWidth={5} />
				<path d="M720,860 L1140,860 M716,920 L1150,920" stroke="#fff3c0" strokeWidth={8} strokeDasharray="20 16" opacity={0.7} />
				{[480, 560, 1300, 1380].map((x, i) => (
					<g key={x} transform={`translate(${x},${i < 2 ? 980 : 1000}) scale(${0.9 + (i % 2) * 0.3})`}>
						<Candle f={f + i * 7} h={60 + (i % 2) * 40} />
					</g>
				))}
				<Motes f={f} n={16} color="#ffd9a8" />
			</g>
			<BigText x={960} y={170} text="HYGGE" size={130} color="#ffd23f" k={pop(f, 4, 10)} />
			<BigText x={960} y={260} text="(Danish)" size={50} color="#fff" k={pop(f, 12, 10)} font="Fredoka" />
			<Grade tint="#ff9f40" tintA={0.1} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- words5: friends are confused
export const Words5: ShotFC = ({f}) => {
	const B = beats('words5');
	const lost = B.s(1);
	return (
		<g>
			<g transform={cam(960, 640, lerp(1.25, 1.35, f / B.dur))}>
				<Cafeteria f={f} />
				<Person x={700} y={1000} s={1.3} look={YOU} expr="grin" pose={idle(f, 1, {...STAND, armF: [80 + Math.sin(f / 4) * 20, 20]})} talk={talking(f, 4, lost + 10)} blink={blinkAt(f, 1)} />
				<Person x={1150} y={1000} s={1.3} flip look={KIDA} expr={f > lost ? 'worried' : 'neutral'} pose={idle(f, 4)} blink={blinkAt(f, 4)} eyeX={f > lost + 10 ? -8 : 0} />
				<Person x={1420} y={1000} s={1.3} flip look={KIDB} expr={f > lost ? 'worried' : 'neutral'} pose={idle(f, 5)} blink={blinkAt(f, 5)} eyeX={f > lost + 10 ? 8 : 0} />
				{f > lost ? <Sweat x={1220} y={600} s={1.2} /> : null}
				{f > lost ? <Sweat x={1490} y={610} s={1.2} /> : null}
			</g>
			<MiniBubble x={560} y={250} text="Total hygge today!" k={pop(f, 4, 8)} size={40} />
			<MiniBubble x={640} y={370} text="Bit of Kummerspeck..." k={pop(f, 24, 8)} size={40} c="#fff3c0" />
			<MiniBubble x={520} y={490} text="So much tsundoku!" k={pop(f, 44, 8)} size={40} c="#d8f1ff" />
			<Bubble x={1340} y={320} w={180} h={130} k={pop(f, lost + 6, 8)} think tail={[-70, 150]}>
				<text y={30} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={90} fill="#e63946">
					?!
				</text>
			</Bubble>
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- dir1: Kuuk Thaayorre
const AUS = 'M-300,-40 Q-280,-140 -160,-150 Q-120,-210 -40,-180 Q0,-230 60,-200 Q90,-260 120,-250 Q150,-160 200,-120 Q300,-60 310,40 Q300,150 180,190 Q100,240 20,180 Q-60,150 -140,170 Q-260,170 -300,80Z';
export const Dir1: ShotFC = ({f}) => {
	const B = beats('dir1');
	const noLR = B.s(1);
	const nsew = B.s(2);
	if (f < nsew - 4) {
		return (
			<g>
				<g transform={cam(960, 560, lerp(1.1, 1.0, smooth(f / 100)))}>
					<Backdrop f={f} c1="#ff9e5a" c2="#c9572a" accent="#ffe3a1" />
					<g transform="translate(960,600) scale(1.6)">
						<path d={AUS} fill={vert('#f2b25a', '#c97a2a')} stroke={line('#c97a2a')} strokeWidth={5} filter="url(#drop)" />
						<g transform={`translate(110,-220) scale(${pop(f, 30, 10)})`}>
							<circle r={36} fill={glow('#fff3b0', 0.8)} />
							<path d="M0,0 C-20,-30 -18,-50 0,-52 C18,-50 20,-30 0,0Z" fill={lit('#e63946')} stroke={INK} strokeWidth={3} />
							<circle cy={-34} r={7} fill="#fff" />
						</g>
					</g>
					{f < noLR - 4 ? <BigText x={960} y={180} text="KUUK THAAYORRE" size={100} color="#fff" k={pop(f, 14, 10)} /> : null}
					{f >= noLR - 4 ? (
						<g>
							{[['LEFT', 640], ['RIGHT', 1280]].map(([t, x], i) => (
								<g key={t as string} transform={`translate(${x},200) scale(${pop(f, noLR + i * 8, 10)})`}>
									<BigText x={0} y={0} text={t as string} size={110} color="#fff" />
									<path d="M-160,-70 L160,40 M160,-70 L-160,40" stroke="#e63946" strokeWidth={22} strokeLinecap="round" opacity={clamp((f - noLR - 20 - i * 8) / 6)} />
								</g>
							))}
						</g>
					) : null}
				</g>
				<BigText x={960} y={1000} text="NORTHERN AUSTRALIA" size={60} color="#ffd23f" k={span(f, 30, noLR - 6)} />
				<Grade />
			</g>
		);
	}
	const g = f - nsew;
	const spin = g < 30 ? g * 24 : 30 * 24 + (g - 30) * 2;
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.2, 1.0, smooth(g / 40)))}>
				<Backdrop f={f} c1="#2a6f97" c2="#163a5a" accent="#9fe3ff" />
				<g transform="translate(960,560)">
					<Compass r={300} needle={spin} />
				</g>
				{['NORTH', 'EAST', 'SOUTH', 'WEST'].map((t, i) => {
					const a = (i * Math.PI) / 2;
					return <BigText key={t} x={960 + Math.sin(a) * 600} y={560 - Math.cos(a) * 420 + 30} text={t} size={70} color={i === 0 ? '#ff6b6b' : '#ffd23f'} k={pop(g, 10 + i * 10, 10)} />;
				})}
			</g>
			<BigText x={960} y={1030} text="FOR EVERYTHING" size={60} color="#fff" k={pop(g, B.w('everything') - nsew, 10)} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- dir2: the ant on your leg
export const Dir2: ShotFC = ({f}) => {
	const B = beats('dir2');
	const sw = B.w('southwest');
	const ax = lerp(820, 1100, clamp(f / B.dur));
	return (
		<g>
			<g transform={cam(1000, 560, 1.0)}>
				<Backdrop f={f} c1="#bfe9e0" c2="#6fbfa8" accent="#ffffff" />
				{/* giant leg (shin + shoe) lying horizontally */}
				<g transform="translate(960,640)">
					<rect x={-700} y={-110} width={1200} height={220} rx={110} fill={horiz('#1f7f8c', '#1f7f8c')} />
					<rect x={-700} y={-110} width={1200} height={220} rx={110} fill={vert(light('#1f7f8c', 0.12), shade('#1f7f8c', 0.18))} stroke={line('#1f7f8c')} strokeWidth={6} />
					<path d="M-600,-60 L400,-60" stroke="#fff" strokeWidth={10} opacity={0.18} strokeLinecap="round" />
					<g transform="translate(560,0)">
						<path d="M-80,-130 Q80,-150 160,-40 Q220,60 200,130 L-80,130Z" fill={lit('#f7f7f7')} stroke={line('#bbbbbb')} strokeWidth={6} />
						<rect x={-90} y={110} width={310} height={36} rx={18} fill={lit('#5fe04a')} stroke={INK} strokeWidth={5} />
					</g>
				</g>
				<g transform={`translate(${ax},${530})`}>
					<Ant f={f} s={1.6} />
				</g>
			</g>
			<g transform={`translate(560,240) scale(${span(f, 4, sw - 10)})`}>
				<BigText x={0} y={0} text="LEFT LEG" size={100} color="#fff" />
				<path d="M-260,-60 L260,40" stroke="#e63946" strokeWidth={22} strokeLinecap="round" opacity={clamp((f - B.w("they'd")) / 6)} />
			</g>
			<g transform={`translate(1360,220) scale(${pop(f, sw, 10)})`}>
				<g transform="translate(0,-10)">
					<Compass r={70} needle={225} labels={false} />
				</g>
				<BigText x={0} y={150} text="SOUTH-WEST LEG" size={80} color="#ffd23f" />
			</g>
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- dir3: P.E. chaos
export const Dir3: ShotFC = ({f}) => {
	const B = beats('dir3');
	const pe = B.s(1);
	const run = B.s(2) - 4;
	const kids = [KIDA, KIDB, KIDC, KIDD, LUCIA, KIDA, KIDC];
	const dirs = [[-1, -0.25], [1, -0.3], [-1, 0.2], [1, 0.25], [0.2, -0.4], [-0.3, 0.35], [0.9, 0]];
	if (f < pe - 4) {
		return (
			<g>
				<g transform={cam(960, 560, lerp(1.1, 1.18, f / pe))}>
					<Backdrop f={f} c1="#5fe04a" c2="#2a9d8f" accent="#fff3b0" />
					<Person x={960} y={1300} s={2.4} look={YOU} expr="grin" pose={idle(f, 1, {...STAND, armF: [125, -40]})} blink={blinkAt(f, 1)} />
					<FocusLines f={f} amount={0.4} />
				</g>
				<BigText x={960} y={200} text="GREAT..." size={110} color="#fff" k={pop(f, 4, 10)} />
				<Grade />
			</g>
		);
	}
	const g = f - pe;
	const t = Math.max(0, f - run);
	return (
		<g>
			<g transform={cam(960, 700, lerp(1.0, 0.92, smooth(t / 60)))}>
				<Field f={f} />
				<Person x={330} y={980} s={1.1} look={YOU} expr={f < run ? 'grin' : 'shock'} pose={idle(f, 1, {...STAND, armF: [125, -40]})} talk={talking(f, pe + 10, run)} blink={blinkAt(f, 1)} />
				{kids.map((k, i) => {
					const [dx, dy] = dirs[i];
					const x = 760 + i * 150 + dx * t * 14;
					const y = 900 + (i % 2) * 60 + dy * t * 8;
					return <Person key={i} x={x} y={y} s={0.95} flip={dx < 0} look={k} expr={t > 0 ? 'scream' : 'neutral'} pose={t > 0 ? runPose(t / 30 + i * 0.2, 2.4, 1, 14) : idle(f, i + 4)} blink={blinkAt(f, i + 4)} />;
				})}
				{t > 0 ? [0, 1, 2, 3].map((i) => <Sweat key={i} x={900 + i * 260 + Math.sin(i) * 40} y={620} s={1} />) : null}
			</g>
			<MiniBubble x={520} y={300} text="Everyone run... north-east!" k={span(f, pe + 10, run + 30)} size={40} />
			<BigText x={1100} y={190} text="P.E." size={110} color="#ffd23f" k={span(f, pe, run - 4)} />
			<BigText x={1100} y={200} text="CHAOS!" size={120} color="#ff6b6b" k={pop(f, run + 30, 10)} rot={-4} />
			<Grade />
		</g>
	);
};

export {Space, Book, Table, Desk, Plate, Note, KIDA, YOU_PJ, fmt, shake, headAt, Understand, Label, Surprise, Card, Motes, glow, line, rnd, horiz};
