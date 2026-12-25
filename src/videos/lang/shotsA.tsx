// Shots: hook → facts.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, smooth, span} from './core';
import {Person, STAND, SIT, walkPose, runPose, idle, blinkAt, talking, mixPose, Pose} from './kit/Person';
import {YOU, TOURIST_M, TOURIST_F, PHONEMAN, crowdLook} from './kit/cast';
import {Bedroom, BusInterior, CityStreet, Space, Backdrop, Fill, StreetTree} from './kit/Scenes';
import {Globe, Phone, Toothbrush, BusSeat, SignBoard, Bar} from './kit/Props';
import {BigText, Label, TBubble, Sparkle, Surprise, Sweat, Grade, FocusLines, Flash, INK, SCRIPT_FONTS, Card} from './kit/Fx';
import {ShotFC, cam, headAt, mouthAt, Understand, HELLOS, MiniBubble, HeroInBed, Smear, fmt, shake} from './shared';
import {glow, lit, line, vert, ball, light, shade, blurId} from './kit/paint';

// ---------------------------------------------------------------- hook
export const Hook: ShotFC = ({f}) => {
	const B = beats('hook');
	const cut = B.s(1) - 6;
	if (f < cut) {
		const open = f > 40;
		return (
			<g>
				<g transform={cam(1640, 640, lerp(1.7, 1.95, f / cut))}>
					<Bedroom f={f} />
					<HeroInBed f={f} expr={open ? 'shock' : 'sleep'} />
					<Surprise x={1790} y={560} s={pop(f, 44) * 0.7} rot={10} />
				</g>
				<Grade tint="#ffcf8a" tintA={0.08} />
			</g>
		);
	}
	const g = f - cut;
	// tiny-planet: YOU standing on a slowly turning globe, hellos popping around
	const z = keys(g, [[0, 1.6], [70, 1.15], [B.s(4) - cut, 1.15], [B.dur - cut, 0.92]]);
	const helloA = B.s(2) - cut;
	const holaA = B.s(3) - cut;
	const allA = B.s(4) - cut;
	const everyA = B.s(5) - cut;
	const pose = g < allA ? idle(g, 1) : mixPose(STAND, {...STAND, armF: [125, -40], armB: [-125, 40]}, ramp(g, allA, 8));
	return (
		<g>
			<g transform={cam(960, 560, z, Math.sin(g / 80) * 2)}>
				<Space f={g} />
				<g transform="translate(960,1060)">
					<Globe r={460} rot={g * 2.5} glowA={0.6} />
				</g>
				<Person x={960} y={612} s={0.9} look={YOU} expr={g < helloA ? 'smile' : 'grin'} pose={pose} blink={blinkAt(g, 2)} talk={talking(g, helloA, helloA + 30) || talking(g, holaA, holaA + 30)} rim="#9fd3ff" />
				<MiniBubble x={1170} y={330} text="Hello!" k={span(g, helloA, holaA - 4)} size={48} />
				<MiniBubble x={1170} y={330} text="¡Hola!" k={span(g, holaA, allA - 4)} size={48} c="#fff3c0" />
				{HELLOS.map((h, i) => {
					const a = -Math.PI / 2 + (i - HELLOS.length / 2) * 0.17 + (rnd(i) - 0.5) * 0.1;
					const r = 520 + (i % 3) * 120 + (rnd(i + 2) - 0.5) * 40;
					const at = allA + i * 2.2;
					const k = pop(g, at, 9);
					const bob = Math.sin((g + i * 20) / 18) * 8;
					return <MiniBubble key={h} x={960 + Math.cos(a) * r} y={1060 + Math.sin(a) * r + bob} text={h} k={k} size={34} rot={(rnd(i + 5) - 0.5) * 14} c={['#fffdf8', '#fff3c0', '#d8f1ff', '#ffe0ec'][i % 4]} />;
				})}
				<Understand f={g} at={allA - 4} x={966} y={612 - 222} r={160} len={30} />
			</g>
			<defs>
				<linearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0d0826" stopOpacity={0} />
					<stop offset="1" stopColor="#0d0826" stopOpacity={0.85} />
				</linearGradient>
			</defs>
			<rect y={760} width={1920} height={320} fill="url(#fadeBottom)" opacity={clamp((g - everyA) / 10)} />
			<BigText x={960} y={930} text="EVERY LANGUAGE" size={120} color="#ffd23f" k={pop(g, everyA, 10)} rot={-2} />
			<BigText x={960} y={1030} text="ON EARTH" size={70} color="#fff" k={pop(g, everyA + 10, 10)} />
			<Grade tint="#7f6bff" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- hook2
export const Hook2: ShotFC = ({f}) => {
	const B = beats('hook2');
	const well = B.s(1);
	const comp = B.s(2);
	const dim = ramp(f, well, 20);
	const x = 960, y = 1180, s = 2.3;
	const pose = idle(f, 3);
	const [hx, hy] = headAt(x, y, s, pose);
	return (
		<g>
			<g transform={cam(960, 560, lerp(1, 1.08, f / B.dur))}>
				<Backdrop f={f} c1={lerp(0, 1, dim) > 0.5 ? '#3a2f6b' : '#ffb86b'} c2={dim > 0.5 ? '#1d1a33' : '#ff6b8a'} accent={dim > 0.5 ? '#6b4cff' : '#fff3b0'} />
				{dim < 0.5 ? <FocusLines f={f} amount={0.4 * (1 - dim * 2)} /> : null}
				<Person x={x} y={y} s={s} look={YOU} expr={f < well ? 'grin' : f < comp ? 'worried' : 'shock'} pose={pose} blink={blinkAt(f, 4)} eyeX={f > well ? -4 : 0} />
				{f < well ? [0, 1, 2].map((i) => <Sparkle key={i} x={hx - 200 + i * 200} y={hy - 200 + (i % 2) * 60} s={0.8 * pop(f, i * 6, 10) * (0.7 + 0.3 * Math.sin(f / 6 + i))} />) : null}
				{f > well ? <Sweat x={hx + 140} y={hy - 70 + ((f - well) % 30)} s={1.8} /> : null}
				{/* tangle of bubbles overhead */}
				{f > comp
					? HELLOS.slice(0, 12).map((h, i) => {
							const t = (f - comp) / 30;
							const a = i * 0.52 + t * (i % 2 ? 1.4 : -1.1);
							const r = 280 + (i % 3) * 70;
							return <MiniBubble key={h} x={hx + Math.cos(a) * r} y={hy - 120 + Math.sin(a) * r * 0.45} text={h} k={pop(f, comp + i * 3, 8)} size={30} rot={Math.sin(t + i) * 10} />;
						})
					: null}
			</g>
			<BigText x={960} y={150} text="SOUNDS AMAZING?" size={100} color="#ffd23f" k={span(f, 2, well - 4)} rot={-3} />
			<BigText x={960} y={160} text="NOT SO FAST..." size={100} color="#ff6b6b" k={pop(f, comp, 10)} rot={2} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- bus1
const SEAT_Y = 950;
/** Seated passenger on a bus seat (seat drawn first). */
const SITP: Pose = {...SIT, armF: [60, 40], armB: [50, 40]};

export const Bus1: ShotFC = ({f}) => {
	const B = beats('bus1');
	const brush = B.s(1) - 4;
	const onBus = B.w('catch');
	const tour = B.s(2);
	const ital = B.s(3);
	if (f < onBus) {
		// bathroom mirror: brushing teeth, a blob of toothpaste lands on the cheek
		const g = f;
		const scrub = Math.sin(g * 1.4) * 14;
		const x = 820, y = 1260, s = 2.6;
		const pose: Pose = {...STAND, armF: [150 + scrub * 0.4, 70], armB: [-6, 12]};
		const [hx, hy] = headAt(x, y, s, pose);
		return (
			<g>
				<g transform={cam(960, 560, 1 + g * 0.0008)}>
					<Fill c={vert('#bfe9e0', '#8ccfc3')} />
					<g opacity={0.3}>
						{Array.from({length: 16}).map((_, i) => (
							<path key={i} d={`M${-400 + i * 180},-200 L${-400 + i * 180},1400 M-600,${-100 + i * 120} L3000,${-100 + i * 120}`} stroke="#fff" strokeWidth={4} />
						))}
					</g>
					<rect x={1240} y={120} width={560} height={700} rx={40} fill={lit('#d8eef5')} stroke={INK} strokeWidth={6} />
					<rect x={1270} y={150} width={500} height={640} rx={26} fill={vert('#f4fbff', '#bfdde8')} />
					<path d="M1290,640 L1540,170 L1620,170 L1370,640Z" fill="#fff" opacity={0.4} />
					<clipPath id="mirrorclip">
						<rect x={1270} y={150} width={500} height={640} rx={26} />
					</clipPath>
					<g clipPath="url(#mirrorclip)" opacity={0.55}>
						<g transform="translate(2900,0) scale(-1,1)">
							<Person x={1340} y={1260} s={2.6} look={YOU} expr={g > 60 ? 'grin' : 'sleep'} pose={pose} />
						</g>
					</g>
					<Person x={x} y={y} s={s} look={YOU} expr={g > 60 ? 'grin' : 'sleep'} pose={pose} blink={blinkAt(g, 1)} holdF={<Toothbrush />} />
					<Smear x={hx + 70} y={hy + 50} s={2} k={pop(g, 50, 8)} />
					{g > 20 ? [0, 1, 2].map((i) => <circle key={i} cx={hx + 110 + Math.sin(g / 3 + i) * 30} cy={hy + 30 - ((g * 3 + i * 30) % 90)} r={12 + i * 4} fill={ball('#ffffff')} opacity={0.8} />) : null}
				</g>
				<Card x={300} y={180} w={420} h={140} k={pop(f, 4, 10)} rot={-4} color="#fff3c0">
					<text x={0} y={22} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={72} fill="#e63946">
						TUESDAY
					</text>
				</Card>
				<Grade tint="#bff0ff" tintA={0.05} />
			</g>
		);
	}
	const g = f - onBus;
	const scroll = f * 9;
	// tourists walk in from the right and sit on the seat behind the hero
	const walkIn = clamp((f - tour) / 50);
	const tx = lerp(2300, 560, easeOut(walkIn));
	const seated = walkIn >= 1;
	const tPose = seated ? idle(f, 5, SITP) : walkPose(f / 30, 1.4);
	const z = keys(f, [[onBus, 1.15], [tour, 1.05], [ital, 1.25]]);
	const cx = keys(f, [[onBus, 1200], [tour, 1000], [ital, 900]]);
	const sp = (i: number) => mixPose(walkPose(f / 30, 1.4), SITP, 1);
	void sp;
	return (
		<g>
			<g transform={cam(cx, 620, z, 0, 0, Math.sin(f / 4) * 1.5)}>
				<BusInterior f={f} scroll={scroll} />
				<g transform={`translate(1240,${SEAT_Y})`}>
					<BusSeat />
				</g>
				<Person x={1280} y={SEAT_Y - 8} s={1.05} look={YOU} expr="smile" pose={idle(f, 2, SITP)} blink={blinkAt(f, 2)} noShadow />
				<Smear x={headAt(1280, SEAT_Y - 8, 1.05, SITP)[0] + 30} y={headAt(1280, SEAT_Y - 8, 1.05, SITP)[1] + 20} s={0.9} />
				<g transform={`translate(560,${SEAT_Y})`}>
					<BusSeat />
				</g>
				<g transform={`translate(800,${SEAT_Y})`}>
					<BusSeat c="#3a7ff0" />
				</g>
				{f > tour ? (
					<>
						<Person x={seated ? 600 : tx} y={SEAT_Y - 8} s={1.05} flip={!seated} look={TOURIST_M} expr="smile" pose={tPose} blink={blinkAt(f, 6)} noShadow={seated} talk={talking(f, ital, ital + 50)} />
						<Person x={seated ? 840 : tx + 240} y={SEAT_Y - 8} s={1.05} flip={!seated} look={TOURIST_F} expr="smile" pose={seated ? idle(f, 8, SITP) : walkPose(f / 30 + 0.4, 1.4)} blink={blinkAt(f, 7)} noShadow={seated} />
					</>
				) : null}
				<Label x={720} y={560} text="ITALIAN" color="#5fe04a" k={pop(f, ital, 10)} />
				{f > ital ? (
					<g transform="translate(720,460)">
						<rect x={-60} y={-90} width={40} height={60} fill="#2fa84f" opacity={pop(f, ital + 4, 8)} />
						<rect x={-20} y={-90} width={40} height={60} fill="#fff" opacity={pop(f, ital + 4, 8)} />
						<rect x={20} y={-90} width={40} height={60} fill="#e63946" opacity={pop(f, ital + 4, 8)} />
					</g>
				) : null}
			</g>
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- bus2: the tourists gossip
export const Bus2: ShotFC = ({f}) => {
	const B = beats('bus2');
	const l1 = B.l('it1');
	const l2 = B.l('it2');
	const turn = B.s(2);
	if (f < turn - 4) {
		const z = 1;
		return (
			<g>
				<g transform={cam(960, 560, lerp(1.0, 1.06, f / turn))}>
					<BusInterior f={f} scroll={f * 9} />
					<Person x={560} y={1500} s={2.6} look={TOURIST_M} expr={f < l2.a ? 'smug' : 'neutral'} pose={idle(f, 5, {...STAND, armF: [70 + (f < l1.b ? Math.sin(f / 5) * 20 : 0), 60]})} talk={talking(f, l1.a, l1.b)} blink={blinkAt(f, 6)} eyeX={2} />
					<Person x={1180} y={1500} s={2.6} flip look={TOURIST_F} expr={f < l2.a ? 'smile' : 'worried'} pose={idle(f, 8, {...STAND, armF: [f > l2.a ? 140 : 10, f > l2.a ? 120 : 12]})} talk={talking(f, l2.a, l2.b)} blink={blinkAt(f, 7)} />
					<g filter={blurId(8)}>
						<Person x={1700} y={1400} s={2.4} look={YOU} expr="neutral" pose={STAND} />
						<Smear x={headAt(1700, 1400, 2.4)[0] + 70} y={headAt(1700, 1400, 2.4)[1] + 48} s={2.2} />
					</g>
				</g>
				<TBubble f={f} x={720} y={260} w={760} at={l1.a} tr={l1.a + 46} out={l2.a - 2} orig={l1.text} en={l1.en} tail={[-120, 200]} size={42} />
				<TBubble f={f} x={1180} y={300} w={640} at={l2.a} tr={l2.a + 20} orig={l2.text} en={l2.en} tail={[60, 170]} size={42} />
				<Grade tint="#ffe3a1" tintA={0.05} />
			</g>
		);
	}
	const g = f - turn;
	const x = 960, y = 1640, s = 3.4;
	const pose = idle(g, 1);
	const [hx, hy] = headAt(x, y, s, pose);
	return (
		<g>
			<g transform={cam(960, 540, lerp(1, 1.12, smooth(g / 90)))}>
				<BusInterior f={f} scroll={f * 9} />
				<Person x={x} y={y} s={s} look={YOU} expr={g < 34 ? 'neutral' : 'shock'} pose={pose} blink={blinkAt(g, 1)} eyeX={g < 34 ? 0 : -6} />
				<Smear x={hx + 100} y={hy + 70} s={3} />
				<Understand f={g} at={B.s(3) - turn - 10} x={hx} y={hy} r={300} len={44} n={20} />
			</g>
			<BigText x={960} y={170} text="EVERY. SINGLE. WORD." size={96} color="#ffd23f" k={pop(g, B.s(3) - turn + 6, 10)} />
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- bus3: grazie!
export const Bus3: ShotFC = ({f}) => {
	const B = beats('bus3');
	const wipe = 4;
	const turn = 40;
	const perfect = B.s(1);
	const lesson = B.s(2);
	const mamma = B.l('it3');
	if (f < lesson - 4 || f >= mamma.a - 6) {
		const back = f >= mamma.a - 6;
		const wipeArm = clamp((f - wipe) / 12) * (1 - clamp((f - wipe - 22) / 10));
		const smearK = 1 - clamp((f - wipe - 14) / 6);
		const turned = f > turn;
		const yx = 1300;
		const pose: Pose = mixPose(idle(f, 2, SITP), {...SITP, armF: [150, 110]}, wipeArm);
		const [hx, hy] = headAt(yx, SEAT_Y - 8, 1.6, pose, turned);
		const z = back ? 1.35 : 1.25;
		return (
			<g>
				<g transform={cam(back ? 760 : 1000, 620, z, 0, 0, Math.sin(f / 4) * 1.5)}>
					<BusInterior f={f} scroll={f * 9} />
					<g transform={`translate(1240,${SEAT_Y})`}>
						<BusSeat />
					</g>
					<Person x={yx} y={SEAT_Y - 8} s={1.6} flip={turned} look={YOU} expr={turned ? 'grin' : 'neutral'} pose={pose} blink={blinkAt(f, 2)} noShadow talk={talking(f, 50, 82)} />
					<Smear x={hx + 44} y={hy + 32} s={1.4} k={smearK} />
					<g transform={`translate(560,${SEAT_Y})`}>
						<BusSeat />
					</g>
					<Person x={620} y={SEAT_Y - 8} s={1.6} look={TOURIST_M} expr={back ? 'shock' : f > 50 ? 'shock' : 'smug'} pose={idle(f, 5, SITP)} blink={blinkAt(f, 6)} noShadow talk={talking(f, mamma.a, mamma.b)} />
					<Person x={860} y={SEAT_Y - 8} s={1.6} look={TOURIST_F} expr={f > 50 ? 'shock' : 'smile'} pose={idle(f, 8, f > 60 ? {...SITP, armF: [150, 120]} : SITP)} blink={blinkAt(f, 7)} noShadow />
					{f > 50 && !back ? <Surprise x={720} y={520} s={pop(f, 54) * 1.2} /> : null}
				</g>
				{!back ? <TBubble f={f} x={1240} y={240} w={640} at={48} tr={70} out={lesson - 6} orig="Grazie mille! Buona giornata!" en="Thanks so much! Have a nice day!" tail={[60, 190]} size={44} /> : null}
				{!back ? <BigText x={960} y={940} text="PERFECT ITALIAN" size={86} color="#5fe04a" k={pop(f, perfect, 10)} rot={-2} /> : null}
				{back ? <TBubble f={f} x={560} y={260} w={480} at={mamma.a} tr={mamma.a + 18} orig={mamma.text} en={mamma.en} tail={[40, 180]} size={50} /> : null}
				<Grade tint="#ffe3a1" tintA={0.05} />
			</g>
		);
	}
	// insert: Italian lessons counter = 0
	const g = f - lesson;
	return (
		<g>
			<Backdrop f={f} c1="#2fa84f" c2="#1d6b3a" accent="#ffffff" />
			<Card x={960} y={520} w={900} h={520} k={pop(g, 0, 10)} color="#fffdf8" rot={-1.5}>
				<text x={0} y={-150} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={60} fill={INK}>
					Italian lessons taken
				</text>
				<text x={0} y={140} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={300} fill="#e63946" stroke={INK} strokeWidth={10} paintOrder="stroke">
					0
				</text>
				<g transform={`translate(260,60) rotate(-18) scale(${pop(g, 40, 8)})`}>
					<rect x={-150} y={-46} width={300} height={92} rx={14} fill="none" stroke="#e63946" strokeWidth={10} />
					<text x={0} y={24} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={64} fill="#e63946">
						ZERO!
					</text>
				</g>
			</Card>
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- walk1: pajama phone man
export const Walk1: ShotFC = ({f}) => {
	const B = beats('walk1');
	const man = B.s(1);
	const hi = B.l('hi1');
	const pj = B.s(4);
	const scroll = f * 7;
	// man runs from left to right past the hero then stops at a crossing, still on the phone
	const mx = keys(f, [[man, -500], [hi.a, 900], [hi.b, 1480]]);
	const running = f < hi.b;
	const mPose = running ? runPose(f / 30, 2.2, 0.8, 10) : idle(f, 4, {...STAND, armF: [150, 120]});
	const phoneArm: Pose = {...mPose, armF: [150, 125]};
	const zoom = ramp(f, pj - 30, 30);
	const cx = lerp(960, 1480, zoom);
	const cy = lerp(600, 690, zoom);
	const z = lerp(1, 2.1, zoom);
	return (
		<g>
			<g transform={cam(cx, cy, z)}>
				<CityStreet f={f} scroll={scroll} />
				<Person x={640} y={990} s={1.05} look={YOU} pose={walkPose(f / 30, 1.1)} expr={f > hi.a ? 'smile' : 'neutral'} blink={blinkAt(f, 1)} eyeX={f > man + 30 ? 6 : 0} />
				{f > man ? <Person x={mx} y={1000} s={1.08} look={PHONEMAN} pose={phoneArm} expr={running ? 'determined' : 'worried'} blink={blinkAt(f, 4)} talk={talking(f, hi.a, hi.b)} holdF={<Phone s={0.6} rot={-20} />} /> : null}
				{f > man && running ? <Sweat x={mx - 40} y={700} s={1} /> : null}
				<StreetTree x={1900 - (scroll * 1.6) % 2600} y={1180} s={1.6} blur />
			</g>
			<TBubble f={f} x={1080} y={250} w={720} at={hi.a} tr={hi.a + 40} out={pj - 8} orig={hi.text} en={hi.en} tail={[200, 200]} size={44} />
			<Label x={1180} y={300} text="PAJAMAS" color="#9ad0ff" k={pop(f, pj + 10, 10)} size={70} />
			<BigText x={960} y={950} text="HE WON'T BE." size={80} color="#fff" k={span(f, B.s(3), pj - 4)} />
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- walk2: signs turn into English
const SignInsert: React.FC<{f: number; at: number; c: string; orig: string; en: string; rtl?: boolean; kind: 'sign' | 'paper' | 'menu'}> = ({f, at, c, orig, en, rtl, kind}) => {
	const g = f - at;
	const t = clamp((g - 18) / 12);
	const sweep = clamp((g - 14) / 16);
	const W = kind === 'sign' ? 1100 : 820;
	const H = kind === 'sign' ? 300 : 620;
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.08, 1.0, smooth(g / 40)), kind === 'paper' ? -2 : kind === 'menu' ? 2 : 0)}>
				{kind === 'sign' ? <CityStreet f={f} scroll={1200} signs={false} /> : <Backdrop f={f} c1={kind === 'paper' ? '#ffe3b0' : '#ffd6d6'} c2={kind === 'paper' ? '#e9b872' : '#e07a7a'} />}
				<g transform={`translate(960,${kind === 'sign' ? 470 : 540})`} filter="url(#drop)">
					<rect x={-W / 2} y={-H / 2} width={W} height={H} rx={kind === 'sign' ? 30 : 14} fill={kind === 'sign' ? lit(c) : vert('#fffdf3', '#efe6cf')} stroke={line(kind === 'sign' ? c : '#c9b98f')} strokeWidth={8} />
					{kind === 'sign' ? <rect x={-W / 2 + 16} y={-H / 2 + 14} width={W - 32} height={H * 0.3} rx={20} fill="#fff" opacity={0.2} /> : null}
					{kind === 'paper' ? (
						<>
							<text x={0} y={-H / 2 + 90} textAnchor="middle" fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={70} fill={INK} direction="rtl" opacity={1 - t}>
								{orig}
							</text>
							<text x={0} y={-H / 2 + 90} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={70} fill={INK} opacity={t}>
								{en}
							</text>
							<path d={`M${-W / 2 + 40},${-H / 2 + 130} L${W / 2 - 40},${-H / 2 + 130}`} stroke={INK} strokeWidth={5} />
							<rect x={-W / 2 + 40} y={-H / 2 + 160} width={340} height={220} fill={vert('#bfe3ff', '#7fb3e0')} stroke={INK} strokeWidth={3} />
							{Array.from({length: 9}).map((_, i) => (
								<rect key={i} x={i < 5 ? 20 : -W / 2 + 40} y={-H / 2 + 170 + (i < 5 ? i : i - 3) * 44} width={i < 5 ? W / 2 - 60 : 340} height={14} rx={7} fill="#c9bfa8" />
							))}
						</>
					) : kind === 'menu' ? (
						<>
							<text x={0} y={-H / 2 + 100} textAnchor="middle" fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={74} fill="#c0392b" opacity={1 - t}>
								{orig}
							</text>
							<text x={0} y={-H / 2 + 100} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={74} fill="#c0392b" opacity={t}>
								{en}
							</text>
							{[['ラーメン', 'Ramen', '800'], ['ぎょうざ', 'Dumplings', '450'], ['おにぎり', 'Rice ball', '200']].map(([a, b, p], i) => (
								<g key={i} transform={`translate(0,${-H / 2 + 220 + i * 120})`}>
									<text x={-W / 2 + 60} y={0} fontFamily={t > 0.5 ? 'Fredoka' : SCRIPT_FONTS} fontWeight={700} fontSize={54} fill={INK}>
										{t > 0.5 ? b : a}
									</text>
									<text x={W / 2 - 60} y={0} textAnchor="end" fontFamily="Fredoka" fontWeight={700} fontSize={54} fill={INK}>
										¥{p}
									</text>
									<path d={`M${-W / 2 + 60},24 L${W / 2 - 60},24`} stroke="#d9c9a8" strokeWidth={3} strokeDasharray="8 8" />
								</g>
							))}
						</>
					) : (
						<>
							<text x={0} y={34} textAnchor="middle" fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={110} fill="#fff" opacity={1 - t} direction={rtl ? 'rtl' : undefined}>
								{orig}
							</text>
							<text x={0} y={34} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={100} fill="#fff" opacity={t}>
								{en}
							</text>
						</>
					)}
					{g > 14 && g < 34 ? <rect x={lerp(-W / 2 - 200, W / 2, sweep)} y={-H / 2} width={200} height={H} fill={glow('#ffd23f', 0.95)} transform="skewX(-18)" /> : null}
					{g > 18 && g < 40 ? [0, 1, 2, 3].map((i) => <Sparkle key={i} x={(rnd(i + at) - 0.5) * W} y={(rnd(i + 3 + at) - 0.5) * H} s={0.8 * Math.sin(clamp((g - 18) / 22) * Math.PI)} />) : null}
				</g>
			</g>
			<Grade />
		</g>
	);
};

export const Walk2: ShotFC = ({f}) => {
	const B = beats('walk2');
	const a1 = 0, a2 = B.s(1) - 4, a3 = B.s(2) - 4, a4 = B.s(3) - 4;
	if (f < a2) return <SignInsert f={f} at={a1} c="#2f6fe0" orig="편의점" en="Convenience Store" kind="sign" />;
	if (f < a3) return <SignInsert f={f} at={a2} c="#2a9d8f" orig="الأخبار اليومية" en="The Daily News" kind="paper" />;
	if (f < a4) return <SignInsert f={f} at={a3} c="#e63946" orig="メニュー" en="Menu" kind="menu" />;
	// wide street: every sign turns English
	const g = f - a4;
	const eng = B.s(4) - a4;
	const ENG = ['Corner Shop', 'Bakery', 'Ramen', 'Café', 'Tea', 'Bookshop', 'Books', 'Coffee'];
	const ORIG = ['편의점', 'مخبز', 'ラーメン', 'Café', 'चाय', 'Librería', '书店', 'ร้านกาแฟ'];
	const C = ['#2f6fe0', '#2a9d8f', '#e63946', '#8c5a3c', '#ff9f1c', '#6a4c93', '#d62828', '#00a6a6'];
	const scroll = 400 + g * 4;
	return (
		<g>
			<g transform={cam(960, 600, lerp(1.25, 1.05, smooth(g / 100)))}>
				<CityStreet f={f} scroll={scroll} signs={false} />
				{Array.from({length: 14}).map((_, i) => {
					const spanW = 14 * 520;
					const x = ((i * 520 - scroll * 0.6) % spanW + spanW) % spanW - 1800;
					const flip = clamp((g - eng + 6 - i * 2) / 8);
					return (
						<g key={i} transform={`translate(${x + 240},540) scale(1,${Math.abs(1 - 2 * flip) + 0.02})`}>
							<SignBoard w={340} h={84} c={C[i % 8]} text={flip < 0.5 ? ORIG[i % 8] : ENG[i % 8]} size={flip < 0.5 ? 52 : 46} rtl={i % 8 === 1 && flip < 0.5} />
						</g>
					);
				})}
				<Person x={960} y={990} s={1.1} look={YOU} pose={idle(g, 1)} expr={g > eng ? 'grin' : 'think'} blink={blinkAt(g, 1)} eyeY={-4} />
				{g > eng ? <Understand f={g} at={eng - 6} x={966} y={990 - 270} r={150} len={30} /> : null}
			</g>
			<BigText x={960} y={170} text="...LIKE ENGLISH" size={100} color="#ffd23f" k={pop(g, eng + 6, 10)} />
			<Grade tint="#ffe3a1" tintA={0.05} />
		</g>
	);
};

// ---------------------------------------------------------------- facts
export const Fact1: ShotFC = ({f}) => {
	const B = beats('fact1');
	const n = B.s(1);
	const v = 7000 * easeOut(clamp((f - B.w('seven')) / 40));
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.1, 1.0, smooth(f / 60)))}>
				<Space f={f} />
				<g transform="translate(960,600)">
					<Globe r={260} rot={f * 3} />
				</g>
				{HELLOS.map((h, i) => {
					const a = (i / HELLOS.length) * Math.PI * 2 + f / 90;
					return <MiniBubble key={h} x={960 + Math.cos(a) * 520} y={600 + Math.sin(a) * 300} text={h} k={pop(f, i * 3, 8)} size={30} />;
				})}
			</g>
			<g opacity={clamp((f - n + 10) / 10)}>
				<BigText x={960} y={190} text={`~${fmt(v)}`} size={150} color="#ffd23f" k={pop(f, B.w('seven') - 4, 10)} />
				<BigText x={960} y={1000} text="LANGUAGES ON EARTH" size={76} color="#fff" k={pop(f, B.w('seven') + 20, 10)} />
			</g>
			<Grade tint="#7f6bff" tintA={0.05} />
		</g>
	);
};

const PNG = 'M-340,-40 Q-250,-120 -120,-100 Q-40,-140 40,-90 Q120,-80 160,-20 Q260,-10 340,60 Q300,110 200,90 Q120,140 20,100 Q-60,140 -160,80 Q-260,60 -340,-40Z';
export const Fact2: ShotFC = ({f}) => {
	const B = beats('fact2');
	const more = B.s(1);
	const n = Math.round(lerp(100, 800, easeOut(clamp((f - 20) / 50))));
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.15, 1.0, smooth(f / 60)))}>
				<Backdrop f={f} c1="#2a8fd8" c2="#1a5fa0" accent="#9fe3ff" />
				<g transform="translate(960,600) scale(1.5)">
					<path d={PNG} fill={vert('#7fd17a', '#3f8f3a')} stroke={line('#4f8a4a')} strokeWidth={5} filter="url(#drop)" />
					<path d="M-200,-60 Q-80,-20 60,-60 M-120,40 Q20,0 160,40" stroke="#3c6e3a" strokeWidth={4} fill="none" opacity={0.5} />
					{Array.from({length: 46}).map((_, i) => {
						const x = (rnd(i) - 0.5) * 560;
						const y = (rnd(i + 40) - 0.5) * 140;
						return <circle key={i} cx={x} cy={y} r={Math.max(0, 9 * pop(f, 20 + i, 6))} fill={['#ffd23f', '#ff6b6b', '#fff', '#c77dff'][i % 4]} stroke={INK} strokeWidth={2} />;
					})}
				</g>
				{Array.from({length: 10}).map((_, i) => (
					<MiniBubble key={i} x={500 + rnd(i + 9) * 900} y={360 + rnd(i + 19) * 120} text={['Tok Pisin', 'Enga', 'Hiri Motu', 'Kuanua', 'Melpa', 'Huli', 'Kâte', 'Tolai', 'Wahgi', 'Kewa'][i]} k={pop(f, 40 + i * 5, 8)} size={26} />
				))}
			</g>
			<BigText x={960} y={170} text={`${n}+ LANGUAGES`} size={110} color="#ffd23f" k={pop(f, 20, 10)} />
			<BigText x={960} y={1000} text="PAPUA NEW GUINEA" size={70} color="#fff" k={pop(f, 8, 10)} />
			<g transform={`translate(1560,380) scale(${pop(f, more, 10)})`}>
				<circle r={110} fill={glow('#ffd23f', 0.6)} />
				<path d="M-70,30 L-80,-50 L-35,-10 L0,-70 L35,-10 L80,-50 L70,30 Z" fill={lit('#ffd23f')} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
				<text y={100} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={64} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke">
					#1
				</text>
			</g>
			<Grade />
		</g>
	);
};

export const Fact3: ShotFC = ({f}) => {
	const B = beats('fact3');
	const en = B.s(1);
	const big = B.w('billion');
	const hM = 520 * easeOut(clamp((f - 10) / 30));
	const hE = lerp(0, 600, easeOut(clamp((f - en - 10) / 50)));
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.06, 1.0, smooth(f / 80)))}>
				<Backdrop f={f} c1="#ff9e7a" c2="#c9426a" accent="#ffe3a1" />
				<rect x={-400} y={900} width={2800} height={400} fill={vert('#7a2a4a', '#4a1430')} />
				<g transform="translate(680,900)">
					<Bar h={hM} w={260} c="#e63946" value="" />
					<text x={0} y={-hM / 2 + 30} textAnchor="middle" fontFamily={SCRIPT_FONTS} fontWeight={700} fontSize={120} fill="#ffd23f" stroke={INK} strokeWidth={8} paintOrder="stroke">
						中文
					</text>
					<g transform={`translate(0,${-hM - 90}) scale(${pop(f, 40, 10)})`}>
						<rect x={-200} y={-44} width={400} height={84} rx={42} fill={lit('#ffd23f')} stroke={INK} strokeWidth={5} />
						<text y={18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={44} fill={INK}>
							#1 NATIVE
						</text>
					</g>
				</g>
				<g transform="translate(1240,900)">
					<Bar h={hE} w={260} c="#2f6fe0" value="" />
					{f > en ? (
						<text x={0} y={-hE / 2 + 30} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={100} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
							ABC
						</text>
					) : null}
					<g transform={`translate(0,${-hE - 90}) scale(${pop(f, big - 6, 10)})`}>
						<rect x={-200} y={-44} width={400} height={84} rx={42} fill={lit('#5fe04a')} stroke={INK} strokeWidth={5} />
						<text y={18} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={44} fill={INK}>
							#1 OVERALL
						</text>
					</g>
				</g>
				<text x={680} y={980} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={54} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
					MANDARIN
				</text>
				<text x={1240} y={980} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={54} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={clamp((f - en) / 10)}>
					ENGLISH
				</text>
			</g>
			<BigText x={960} y={120} text="1.5 BILLION SPEAKERS" size={84} color="#ffd23f" k={pop(f, big, 10)} />
			<Grade />
		</g>
	);
};

export {Fill, Flash, SignBoard, runPose, light, shade, crowdLook, rnd, mouthAt, shake};
