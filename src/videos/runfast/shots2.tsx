// Shots 12-25: lunch → outro.
import React from 'react';
import {INK, beats, clamp, kick, lerp, pop, ramp, rnd, easeOut} from './core';
import {Person, STAND, runPose, walkPose, mixPose, blinkAt, Pose} from './kit/Person';
import {YOU, YOU_PJ, COACH, MAX, LUNCHLADY, OFFICER, NEIGHBOUR, REPORTER, MOM, SISTER, KID1, KID2, KID3, RACER} from './kit/cast';
import {Street, Bedroom, HouseFront, Cafeteria, Track, Sky, Skyline, Buildings} from './kit/Scenes';
import {Burger, Stopwatch, Phone, Dog, Truck, SpeedSign, Notebook, Microphone, TvCamera, Envelope, Rocket, Ball, Train, SportsCar} from './kit/Props';
import {SpeedLines, DustTrail, Impact, Surprise, Sweat, Heart, BigText, Label, Sparkle, Flash, FocusLines, Bubble} from './kit/Fx';
import {ShotFC, cam, HeroInBed} from './shots1';

// ---------------------------------------------------------------- 12 lunch
export const Lunch: ShotFC = ({f}) => {
	const B = beats('lunch');
	const fact = B.s(1);
	const factEnd = B.s(3) - 6;
	const eat = B.s(3);
	const burgers = f < eat ? 0 : Math.min(6, 1 + Math.floor((f - eat) / 9));
	const chew = f > eat && Math.floor(f / 5) % 2 === 0;
	const rumble = f < fact ? Math.sin(f * 2.2) * 3 : 0;
	const lady = f > B.s(4) - 4;
	return (
		<g>
			<g transform={cam(lady ? 1300 : 900, lady ? 520 : 600, lady ? 1.7 : 1.15 + f * 0.0004)}>
				<Cafeteria />
				<Person x={1350} y={770} s={1.05} look={LUNCHLADY} expr={lady ? 'worried' : 'smile'} eyeX={-1} pose={{...STAND, armF: [lady ? 140 : 40, lady ? 60 : 30]}} />
				<rect x={1080} y={600} width={1000} height={320} rx={16} fill="#c9ced8" stroke={INK} strokeWidth={7} />
				<rect x={1080} y={590} width={1000} height={40} rx={10} fill="#e9ecf2" stroke={INK} strokeWidth={7} />
				{lady ? <Sweat x={1270} y={430} s={1.2} /> : null}
				<rect x={600} y={590} width={520} height={30} rx={8} fill="#ff9f5a" stroke={INK} strokeWidth={6} />
				{Array.from({length: burgers}).map((_, i) => (
					<Burger key={i} x={680 + (i % 3) * 170} y={590 - Math.floor(i / 3) * 105 - (f - eat - i * 9 < 6 ? (6 - (f - eat - i * 9)) * 8 : 0)} s={0.9} />
				))}
				<Person x={560 + rumble} y={1010} s={1.25} look={YOU} pose={{...STAND, armF: [chew ? 120 : 70, 60]}} expr={f < fact ? 'worried' : chew ? 'chew' : f > eat ? 'happy' : 'neutral'} eyeX={1} />
				{f < fact ? <BigText x={600} y={500} text="GRRRUMBLE" size={56} color="#ffb627" rot={-6 + Math.sin(f) * 2} k={pop(f, 4)} /> : null}
			</g>
			{f > fact && f < factEnd ? (
				<g transform={`translate(960,520) scale(${pop(f, fact) * (1 - ramp(f, factEnd - 6, 6))})`}>
					<rect x={-640} y={-300} width={1280} height={600} rx={48} fill="#fffdf2" stroke={INK} strokeWidth={12} />
					<BigText x={0} y={-200} text="REAL FACT" size={64} color="#ff4d3a" />
					<BigText x={0} y={-70} text="MARATHON = 42 KM" size={80} color="#5b8def" />
					<BigText x={0} y={60} text="≈ 3,000 CALORIES" size={96} color="#ff8a1f" k={pop(f, B.w('three') - 2)} />
					<BigText x={0} y={200} text="FAST OR SLOW!" size={64} color="#2fa84f" k={pop(f, B.w('no') - 2)} rot={-3} />
				</g>
			) : null}
			{f > B.s(2) && f < eat ? (
				<g>
					<BigText x={960} y={190} text="KM TODAY:" size={70} color="#fff" k={pop(f, B.s(2))} />
					<BigText x={960} y={330} text={`${Math.round(lerp(3, 60, ramp(f, B.s(2), eat - B.s(2) - 8)))}`} size={140} color="#ffd23f" k={pop(f, B.s(2) + 4)} />
				</g>
			) : null}
			{f >= eat ? <BigText x={300} y={180} text={`x${burgers}`} size={140} color="#ffd23f" k={pop(f, eat + (burgers - 1) * 9, 6)} rot={-6} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- 13 pe
export const PE: ShotFC = ({f}) => {
	const B = beats('pe');
	const maxOn = B.s(2) - 4;
	const stretch = Math.sin(f * 0.12);
	const lunge: Pose = {lean: 10, armF: [150 + stretch * 20, 10], armB: [-150 - stretch * 10, 10], legF: [55 + stretch * 10, 70], legB: [-40, 0], bob: 18 + stretch * 6, tilt: 0};
	return (
		<g>
			<g transform={cam(f < maxOn ? 760 : 1180, 640, f < maxOn ? 1.2 : 1.35)}>
				<Track scroll={0} />
				<Person x={620} y={840} s={1.05} look={COACH} expr="smile" pose={{...STAND, armF: [100, 40]}} holdF={<Stopwatch x={10} y={-20} s={0.25} text="0.0" />} />
				<Person x={940} y={850} s={0.95} look={YOU} expr={f > maxOn ? 'think' : 'smile'} pose={STAND} eyeX={f > maxOn ? 1 : 0} blink={blinkAt(f, 2)} />
				<Person x={1260} y={860} s={1.0} flip look={MAX} pose={f > maxOn ? lunge : STAND} expr={f > maxOn ? 'smug' : 'neutral'} />
				{f > maxOn ? [0, 1, 2].map((i) => <Sparkle key={i} x={1180 + i * 90} y={460 + Math.sin(f * 0.2 + i) * 20} s={0.6 + 0.3 * Math.sin(f * 0.3 + i)} />) : null}
			</g>
			<BigText x={960} y={200} text="P.E." size={170} color="#ffd23f" k={f < B.s(1) + 10 ? pop(f, 2) : 0} rot={-4} />
			<Label x={500} y={390} text="COACH BARRY" color="#7bdff2" size={56} k={f > B.s(1) && f < maxOn ? pop(f, B.w('Barry')) : 0} />
			<BigText x={1180} y={230} text="100 M" size={90} color="#fff" k={f > B.w('hundred') && f < maxOn ? pop(f, B.w('hundred')) : 0} />
			<Label x={1180} y={330} text="MAX" color="#ff4d3a" size={80} k={f > maxOn ? pop(f, B.w('Max,')) : 0} />
			{f > B.w('Olympics.') - 6 ? <BigText x={1180} y={130} text="(FASTEST KID)" size={50} color="#fff" k={pop(f, B.w('fastest'))} /> : f > B.w('fastest') ? <BigText x={1180} y={130} text="(FASTEST KID)" size={50} color="#fff" k={pop(f, B.w('fastest'))} /> : null}
		</g>
	);
};

const CROUCH: Pose = {lean: 55, armF: [10, 10], armB: [-10, 10], legF: [70, 120], legB: [-10, 120], bob: 40, tilt: -20};

// ---------------------------------------------------------------- 14 ready
export const Ready: ShotFC = ({f}) => {
	const B = beats('ready');
	const set = B.s(1);
	return (
		<g>
			<g transform={cam(900, 800, 2.1 + f * 0.004)}>
				<Track scroll={300} />
				<Person x={780} y={920} s={1} look={YOU} pose={CROUCH} expr="worried" blink={false} />
				<Person x={1060} y={860} s={1} look={MAX} pose={CROUCH} expr="determined" />
				<Sweat x={810} y={720} s={1} />
			</g>
			<BigText x={960} y={240} text="READY..." size={150} color="#fff" k={f < set ? pop(f, 2) : 0} />
			<BigText x={960} y={240} text="SET..." size={170} color="#ffd23f" k={f >= set ? pop(f, set) : 0} />
		</g>
	);
};

// ---------------------------------------------------------------- 15 go
export const Go: ShotFC = ({f}) => {
	const B = beats('go');
	const zip = B.w('cross') - 2;
	const finish = 1750;
	const maxX = 300 + Math.min(zip, f) * 2.2;
	const heroX = f < zip ? 300 + f * 0.25 : finish + 60;
	const vib = f < zip && f > B.s(1) ? Math.sin(f * 3) * 4 : 0;
	const tape = f >= zip ? 1 : 0;
	const maxPose = f < zip ? runPose(f / 30, 1.4, 0.7, 10) : runPose(zip / 30 + 0.12, 1.4, 0.7, 10);
	return (
		<g>
			<g transform={cam(1000, 640, 0.98)}>
				<Track scroll={0} finishX={finish} tape={tape} />
				<Person x={maxX} y={900} s={0.8} look={MAX} pose={maxPose} expr={f > zip + 4 ? 'shock' : 'determined'} eyeX={f > zip + 4 ? 1 : 0} />
				{f < zip ? (
					<Person x={heroX + vib} y={1010} s={0.85} look={YOU} pose={walkPose(f / 30, 0.4)} expr={f > B.s(1) ? 'worried' : 'think'} />
				) : (
					<Person x={heroX} y={1010} s={0.85} look={YOU} pose={{...STAND, armF: [160, 10]}} expr="smug" />
				)}
				{f > B.s(1) && f < zip ? <Sweat x={heroX - 40 + vib} y={760} s={0.9} /> : null}
				{f >= zip && f < zip + 12 ? <path d={`M${300},950 L${finish + 60},950`} stroke="#fff" strokeWidth={90 * (1 - (f - zip) / 12)} strokeLinecap="round" opacity={0.9} /> : null}
				{f >= zip ? <DustTrail f={f - zip} x={finish - 20} y={1000} every={2} drift={-30} on={f - zip < 16} /> : null}
				{f >= zip ? (
					<>
						<path d={`M${finish - 16},780 Q${finish - 60},${820 + (f - zip) * 2} ${finish - 120},${900}`} stroke="#ff2d3d" strokeWidth={8} fill="none" />
						<path d={`M${finish + 60},780 Q${finish + 90},${830} ${finish + 130},${910}`} stroke="#ff2d3d" strokeWidth={8} fill="none" />
					</>
				) : null}
				{f > zip + 4 ? <Surprise x={maxX + 10} y={620} s={pop(f, zip + 4) * 0.7} /> : null}
				<Impact f={f} at={zip} x={finish} y={820} s={1} />
			</g>
			<BigText x={960} y={170} text="TWEEEET!" size={120} color="#fff" k={f < 26 ? pop(f, 0) : 0} rot={-4} />
			<BigText x={700} y={200} text="slow... slow..." size={70} color="#7bdff2" k={f > B.s(0) + 10 && f < zip ? pop(f, B.s(0) + 10) : 0} font="Fredoka" />
			<BigText x={1300} y={200} text="WHOOSH!" size={140} color="#ffd23f" k={f >= zip ? pop(f, zip) : 0} rot={-5} />
			<Flash f={f} at={zip} len={5} />
		</g>
	);
};

// ---------------------------------------------------------------- 16 coach
export const Coach: ShotFC = ({f}) => {
	const B = beats('coach');
	const shake = f > B.s(1) && f < B.s(2) ? Math.sin(f * 2.6) * 14 : 0;
	const lookYou = f > B.s(2) + 4;
	return (
		<g>
			<rect width={1920} height={1080} fill="#7bdff2" />
			<FocusLines f={f} amount={0.25} color="#5fc4e0" />
			<g transform={`translate(${720},${1650}) scale(4.2)`}>
				<Person x={0} y={0} look={COACH} headOnly expr={lookYou ? 'smug' : f > B.s(1) ? 'shock' : 'think'} eyeX={lookYou ? -1 : 1} eyeY={lookYou ? 0 : 0.6} />
			</g>
			<Stopwatch x={1380 + shake} y={620} s={1.6} rot={shake} text="0.9s" />
			{f > B.s(1) && f < B.s(2) ? (
				<>
					<path d="M1080,500 q-40,120 0,240" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
					<path d="M1680,500 q40,120 0,240" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
				</>
			) : null}
			{lookYou ? (
				<g transform={`translate(${lerp(-200, 140, easeOut(clamp((f - B.s(2) - 4) / 12)))},1080)`}>
					<Person x={0} y={0} s={1.5} look={YOU} pose={{...STAND, armF: [150 + Math.sin(f * 0.6) * 15, 20]}} expr="grin" />
				</g>
			) : null}
			{lookYou ? <BigText x={720} y={160} text="..." size={140} color="#fff" k={pop(f, B.s(2) + 6)} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- 17 viral
export const Viral: ShotFC = ({f}) => {
	const B = beats('viral');
	const views = Math.round(10_000_000 * Math.pow(ramp(f, 6, B.w('views.') - 6), 2.2));
	const fmt = views.toLocaleString('en-US');
	return (
		<g>
			<rect width={1920} height={1080} fill="#c77dff" />
			<FocusLines f={f} amount={0.3} color="#b065f0" />
			{Array.from({length: 10}).map((_, i) => {
				const t = ((f * 1.3 + i * 23) % 90) / 90;
				return <Heart key={i} x={300 + rnd(i) * 1300} y={1100 - t * 1200} s={0.8 + rnd(i + 2)} color={i % 2 ? '#ff4f7a' : '#ffd23f'} />;
			})}
			<Phone x={960} y={560} s={1.25} rot={-4}>
				<rect width={360} height={720} fill="#14121f" />
				<rect x={0} y={150} width={360} height={220} fill="#e2574c" />
				<rect x={0} y={150} width={360} height={60} fill="#5b6bd8" />
				{[0, 1, 2].map((i) => (
					<rect key={i} x={0} y={250 + i * 40} width={360} height={5} fill="#fff" />
				))}
				<path d={`M20,300 L${120 + (f % 20) * 6},300`} stroke="#fff" strokeWidth={26} strokeLinecap="round" opacity={0.8} />
				<circle cx={180} cy={260} r={36} fill="rgba(0,0,0,0.5)" />
				<path d="M168,242 L198,260 L168,278 Z" fill="#fff" />
				<text x={20} y={420} fontFamily="Fredoka" fontWeight={700} fontSize={26} fill="#fff">KID BEATS CAR?!</text>
				<text x={20} y={470} fontFamily="Fredoka" fontWeight={700} fontSize={24} fill="#9aa0b5">{fmt} views</text>
				<rect x={20} y={510} width={140} height={46} rx={23} fill="#ff4d3a" />
				<text x={90} y={542} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#fff">SHARE</text>
			</Phone>
			<BigText x={960} y={1010} text={`${fmt}`} size={110} color="#ffd23f" k={pop(f, 4)} />
			<BigText x={1560} y={300} text="VIRAL!" size={120} color="#fff" k={pop(f, B.w('views.') - 4)} rot={8} />
		</g>
	);
};

// ---------------------------------------------------------------- 18 fame
export const Fame: ShotFC = ({f}) => {
	const B = beats('fame');
	const p1 = B.s(1) - 3;
	const p2 = B.s(2) - 3;
	const p3 = B.s(3) - 3;
	if (f < p1) {
		const flashes = [8, 20, 31, 45, 52];
		return (
			<g>
				<g transform={cam(800, 560, 1.15)}>
					<HouseFront mode="dusk" windowFace={<Person x={0} y={180} s={0.75} look={YOU} headOnly expr="worried" />} />
					<TvCamera x={1300} y={900} s={1.1} />
					<Person x={1050} y={900} s={0.95} look={REPORTER} pose={{...STAND, armF: [100, 30]}} holdF={<Microphone />} expr="grin" eyeX={-1} />
					<Person x={1550} y={930} s={0.95} look={{...REPORTER, hair: 'long', hairColor: '#f2c14e', top: '#e63946', acc: []}} pose={{...STAND, armF: [110, 20]}} holdF={<Microphone />} expr="smile" eyeX={-1} flip />
					<Person x={250} y={940} s={0.9} look={{...REPORTER, hair: 'curly', hairColor: '#111', top: '#2fa84f'}} pose={{...STAND, armF: [130, 10]}} expr="shock" />
					{flashes.map((a) => (f >= a && f < a + 4 ? <circle key={a} cx={300 + rnd(a) * 1300} cy={500 + rnd(a + 1) * 300} r={120} fill="#fff" opacity={0.9} /> : null))}
				</g>
				<BigText x={960} y={170} text="REPORTERS" size={110} color="#fff" k={pop(f, 4)} />
			</g>
		);
	}
	if (f < p2) {
		const g = f - p1;
		return (
			<g>
				<rect width={1920} height={1080} fill="#2fa84f" />
				{Array.from({length: 8}).map((_, i) => (
					<rect key={i} x={i * 240} y={0} width={120} height={1080} fill="#35b858" />
				))}
				<g transform={`translate(960,560) rotate(-4) scale(${pop(g, 2)})`}>
					<rect x={-360} y={-400} width={720} height={800} rx={20} fill="#fffdf2" stroke={INK} strokeWidth={12} />
					<BigText x={0} y={-290} text="CONTRACT" size={80} color="#2fa84f" />
					{Array.from({length: 6}).map((_, i) => (
						<rect key={i} x={-280} y={-200 + i * 60} width={i === 5 ? 300 : 560} height={14} rx={7} fill="#c9ced8" />
					))}
					<path d={`M-280,280 ${Array.from({length: Math.floor(clamp((g - 20) / 30) * 14)}).map((_, i) => `L${-280 + i * 26},${280 + (i % 2 ? -30 : 10)}`).join(' ')}`} stroke="#1f3a78" strokeWidth={8} fill="none" />
					<path d="M-280,300 L120,300" stroke={INK} strokeWidth={5} />
				</g>
				<Ball x={1520} y={760 - Math.abs(Math.sin(g * 0.15)) * 200} r={110} rot={g * 8} />
				<BigText x={400} y={300} text="$$$" size={160} color="#ffd23f" k={pop(g, 8)} rot={-10} />
			</g>
		);
	}
	if (f < p3) {
		const g = f - p2;
		return (
			<g>
				<rect width={1920} height={1080} fill="#121650" />
				{Array.from({length: 60}).map((_, i) => (
					<circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 99) * 1080} r={1.5 + rnd(i + 7) * 3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(g * 0.2 + i)} />
				))}
				<Rocket x={1550} y={900 - g * 6} s={1.6} rot={10} />
				<Phone x={760} y={560} s={1.2} rot={3}>
					<rect width={360} height={720} fill="#f4f6ff" />
					<rect width={360} height={110} fill="#3a3f58" />
					<text x={180} y={76} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#fff">INBOX (1)</text>
					<g transform={`translate(0,${lerp(-200, 0, easeOut(clamp(g / 10)))})`}>
						<rect x={16} y={140} width={328} height={230} rx={20} fill="#fff" stroke="#c9ced8" strokeWidth={3} />
						<text x={36} y={190} fontFamily="Fredoka" fontWeight={700} fontSize={22} fill="#5b8def">FROM: SPACE AGENCY</text>
						<text x={36} y={240} fontFamily="Fredoka" fontWeight={700} fontSize={22} fill={INK}>Subject: Can you</text>
						<text x={36} y={275} fontFamily="Fredoka" fontWeight={700} fontSize={22} fill={INK}>outrun a rocket?</text>
						<text x={36} y={330} fontFamily="Fredoka" fontWeight={500} fontSize={20} fill="#9aa0b5">Asking for science...</text>
					</g>
					<Envelope x={180} y={540} s={0.9} />
				</Phone>
				<BigText x={1450} y={250} text="NEW EMAIL!" size={90} color="#7bdff2" k={pop(g, 6)} rot={5} />
			</g>
		);
	}
	const g = f - p3;
	const point = Math.sin(g * 0.5) * 6;
	return (
		<g>
			<g transform={cam(960, 600, 1.2)}>
				<Bedroom />
				<rect x={500} y={700} width={700} height={40} rx={8} fill="#a46a43" stroke={INK} strokeWidth={7} />
				<rect x={540} y={740} width={20} height={200} fill="#8a5a3b" stroke={INK} strokeWidth={5} />
				<rect x={1140} y={740} width={20} height={200} fill="#8a5a3b" stroke={INK} strokeWidth={5} />
				{[0, 1, 2, 3].map((i) => (
					<rect key={i} x={760 + i * 6} y={690 - i * 26} width={240} height={26} rx={4} fill={['#5b8def', '#ff4d3a', '#2fa84f', '#ffd23f'][i]} stroke={INK} strokeWidth={5} />
				))}
				<Person x={700} y={960} s={1.0} look={YOU} pose={{...STAND, lean: 14, armF: [80, 40]}} expr="sad" />
				<Person x={1350} y={960} s={1.05} flip look={MOM} pose={{...STAND, armF: [100 + point, 0]}} expr="smug" eyeX={-1} />
			</g>
			<BigText x={960} y={170} text="HOMEWORK FIRST." size={100} color="#fff" k={pop(g, B.w('homework') - p3 - 2)} />
		</g>
	);
};

// ---------------------------------------------------------------- 19 police
export const Police: ShotFC = ({f}) => {
	const B = beats('police');
	const c1 = B.s(1) - 3;
	const c2 = B.s(2) - 3;
	if (f < c1) {
		return (
			<g>
				<g transform={cam(1000, 620, 1.15 + f * 0.001)}>
					<Street scroll={4200} mode="morning" />
					<SpeedSign x={1500} y={700} n="30" />
					<Person x={760} y={1000} s={1.05} look={YOU} pose={{...STAND, armF: [30, 60], armB: [-30, 60]}} expr="worried" />
					<Person x={1150} y={1010} s={1.1} flip look={OFFICER} pose={{...STAND, armF: [90, 30]}} expr="angry" holdF={<g transform="rotate(-10)"><rect x={-10} y={-30} width={90} height={50} rx={10} fill="#3a3f58" stroke={INK} strokeWidth={5} /><rect x={-4} y={-22} width={56} height={32} rx={4} fill="#14121f" /><text x={24} y={4} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={26} fill="#ff3b3b">112</text></g>} />
				</g>
				<g transform={`translate(1500,300) rotate(-6) scale(${pop(f, B.w('ticket.') - 4)})`}>
					<rect x={-230} y={-130} width={460} height={260} rx={14} fill="#fff6a8" stroke={INK} strokeWidth={10} />
					<BigText x={0} y={-50} text="TICKET" size={80} color="#ff4d3a" />
					<BigText x={0} y={70} text="112 IN A 30" size={60} color={INK} />
				</g>
			</g>
		);
	}
	if (f < c2) {
		const g = f - c1;
		return (
			<g>
				<rect width={1920} height={1080} fill="#d9d4cc" />
				<FocusLines f={g} amount={0.3} color="#bdb6aa" />
				<g transform="translate(960,1060) scale(3.2)">
					<Person x={0} y={0} look={YOU} pose={STAND} expr="worried" />
				</g>
				<BigText x={960} y={190} text="ON FOOT" size={150} color="#ffd23f" k={pop(g, 3)} rot={-3} />
			</g>
		);
	}
	const g = f - c2;
	return (
		<g>
			<rect width={1920} height={1080} fill="#7bdff2" />
			<g transform="translate(820,1600) scale(4)">
				<Person x={0} y={0} look={OFFICER} headOnly expr="think" eyeY={0.8} eyeX={0.6} />
			</g>
			<g transform={`translate(1380,640) rotate(${4 + Math.sin(g * 0.2) * 2}) scale(3.4)`}>
				<Notebook lines={4} scribble={0} />
				<text x={-36} y={-36} fontFamily="Fredoka" fontWeight={700} fontSize={13} fill={INK}>VEHICLE:</text>
				<text x={-8} y={0} fontFamily="Luckiest Guy" fontSize={26} fill="#ff4d3a" opacity={g > 20 ? 1 : 0}>???</text>
				<text x={-36} y={30} fontFamily="Fredoka" fontWeight={700} fontSize={13} fill={INK}>PLATE: </text>
				<text x={14} y={30} fontFamily="Luckiest Guy" fontSize={14} fill="#ff4d3a" opacity={g > 40 ? 1 : 0}>SNEAKERS?</text>
			</g>
			{[0, 1, 2].map((i) => (
				<BigText key={i} x={560 + i * 140} y={180 - (i % 2) * 40} text="?" size={130} color="#fff" k={pop(g, 6 + i * 8)} rot={-10 + i * 10} />
			))}
		</g>
	);
};

// ---------------------------------------------------------------- 20 dog
export const DogShot: ShotFC = ({f}) => {
	const B = beats('dog');
	const scream = B.w('scream.') - 2;
	const slip = B.s(1);
	const road = B.s(2);
	const dogX = f < slip ? 780 : 780 + (f - slip) * 7;
	const dogY = f < road ? 690 : lerp(690, 900, ramp(f, road, 40));
	return (
		<g>
			<g transform={cam(f < road ? 900 : 1100, 600, f < road ? 1.1 : 1.0, 0, kick(f, scream, 16))}>
				<Street scroll={9000} mode="dusk" light="green" />
				{f > road ? <Truck x={1400 + ((f - road) * 14) % 2400 - 1200} y={1000} s={0.75} rot={-f * 10} /> : null}
				<Person x={f < scream ? lerp(200, 320, f / scream) : 320} y={700} s={0.8} look={YOU} pose={f < scream ? walkPose(f / 30) : STAND} expr={f > scream ? 'shock' : 'smile'} eyeX={f > scream ? 1 : 0} />
				<Person x={620} y={700} s={0.85} look={NEIGHBOUR} pose={{...STAND, armF: [f > slip ? 120 : 60, 20], armB: [f > scream ? -150 : -10, 20]}} expr={f > scream ? 'scream' : 'smile'} holdF={<path d={f > slip ? 'M0,0 q20,30 50,20' : `M0,0 Q${(dogX - 640) / 2},40 ${dogX - 640},40`} stroke="#e63946" strokeWidth={5} fill="none" />} />
				<Dog x={dogX} y={dogY} s={0.8} t={f / 30} run={f > slip} />
				{f > slip ? <DustTrail f={f} x={dogX - 50} y={dogY} every={3} drift={-10} size={0.6} /> : null}
			</g>
			{f > scream && f < slip ? <Bubble x={900} y={220} w={460} h={170} tx={-160} ty={160} k={pop(f, scream)}><BigText x={0} y={30} text="AAAH!" size={100} color="#ff4d3a" /></Bubble> : null}
			<Label x={f < road ? 1030 : 1300} y={440} text="BISCUIT" color="#ffb627" size={64} k={f > B.w('Biscuit,') && f < road + 30 ? pop(f, B.w('Biscuit,')) : 0} />
			{f > road ? <FocusLines f={f} amount={0.45 * ramp(f, road, 10)} color="#e63946" inner={520} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- 21 save
export const Save: ShotFC = ({f}) => {
	const B = beats('save');
	const jog = B.s(1);
	const s2 = B.s(2);
	const trucks = B.w('trucks,');
	const scoop = B.w('scoop');
	const back = B.w('sidewalk');
	const change = B.w('changes.');
	const slow = f < change - 4;
	const tA = 300 + f * (slow ? 0.6 : 8);
	const tB = 1700 - f * (slow ? 0.6 : 8);
	// hero path
	const path: [number, number, number][] = [[0, 520, 700], [s2, 560, 700], [trucks, 900, 900], [scoop, 1150, 960], [back, 600, 700]];
	let hx = path[path.length - 1][1];
	let hy = path[path.length - 1][2];
	for (let i = 0; i < path.length - 1; i++) {
		const [fa, xa, ya] = path[i];
		const [fb, xb, yb] = path[i + 1];
		if (f >= fa && f < fb) {
			const t = (f - fa) / (fb - fa);
			hx = lerp(xa, xb, t);
			hy = lerp(ya, yb, t);
		}
	}
	const holding = f >= scoop;
	const dogX = holding ? hx + 40 : 1150;
	const dogY = holding ? hy - 150 : 960;
	const moving = f > s2 && f < back;
	const pose = moving ? walkPose(f / 30, 1.2) : STAND;
	const holdPose = holding ? {...pose, armF: [100, 40] as [number, number], armB: [80, 40] as [number, number]} : pose;
	const items = [
		{y: 850, el: <Truck key="a" x={tA} y={850} s={0.62} rot={-f} color="#2fa84f" label="FRESH" />},
		{y: 1010, el: <Truck key="b" x={tB} y={1010} s={0.7} rot={f} color="#e63946" label="MOVERS" />},
		{y: hy, el: <Person key="h" x={hx} y={hy} s={0.85} flip={f > scoop} look={YOU} pose={holdPose} expr={f < jog ? 'determined' : 'smile'} blink={blinkAt(f, 4)} />},
		{y: holding ? hy + 1 : 960, el: <Dog key="d" x={dogX} y={dogY} s={0.7} t={slow ? f / 300 : f / 30} run={!holding} rot={holding ? -10 : 0} flip={holding} />},
	].sort((a, b) => a.y - b.y);
	return (
		<g>
			<g transform={cam(1000, 640, 1.0)}>
				<Street scroll={9000} mode="dusk" light={f < change ? 'red' : 'green'} />
				{items.map((i) => i.el)}
				{f > scoop && f < scoop + 20 ? <Heart x={dogX + 40} y={dogY - 120 - (f - scoop) * 3} s={0.8} /> : null}
			</g>
			{slow ? <rect width={1920} height={1080} fill="#3b5bdb" opacity={0.22 * ramp(f, 0, 12)} /> : null}
			{slow ? <rect width={1920} height={1080} fill="none" stroke="#0b1650" strokeWidth={60} opacity={0.35 * ramp(f, 0, 12)} /> : null}
			<BigText x={960} y={160} text="S  L  O  W  -  M  O" size={70} color="#cfe0ff" k={f < s2 ? pop(f, 4) : 0} font="Fredoka" />
			<BigText x={1500} y={170} text="*jog*" size={90} color="#fff" k={f > jog && f < s2 + 30 ? pop(f, jog + 4) : 0} font="Fredoka" />
			<Flash f={f} at={change - 4} len={6} />
		</g>
	);
};

// ---------------------------------------------------------------- 22 cheer
export const Cheer: ShotFC = ({f}) => {
	const B = beats('cheer');
	const lick = B.s(1) - 3;
	const hero = B.s(2) - 3;
	const confetti = Array.from({length: 40}).map((_, i) => {
		const t = ((f + rnd(i) * 80) % 80) / 80;
		return <rect key={i} x={rnd(i + 3) * 1920 + Math.sin(f * 0.1 + i) * 30} y={-40 + t * 1160} width={18} height={10} fill={['#ff4d3a', '#ffd23f', '#4dff7a', '#7bdff2', '#ff4f9a'][i % 5]} transform={`rotate(${f * 6 + i * 30} ${rnd(i + 3) * 1920} ${-40 + t * 1160})`} />;
	});
	if (f < lick) {
		const jump = (k: number) => -Math.abs(Math.sin(f * 0.25 + k)) * 40;
		const crowd = [KID1, NEIGHBOUR, KID2, OFFICER, KID3, REPORTER];
		return (
			<g>
				<g transform={cam(960, 560, 1.05)}>
					<Street scroll={9000} mode="dusk" light="green" />
					{crowd.map((l, i) => (
						<Person key={i} x={180 + i * 300 + (i > 2 ? 200 : 0)} y={760 + (i % 2) * 40 + jump(i)} s={0.85} flip={i > 2} look={l} pose={{...STAND, armF: [160, 10], armB: [-160, 10]}} expr="happy" />
					))}
					<Person x={1050} y={820} s={0.95} look={YOU} pose={{...STAND, armF: [100, 40], armB: [80, 40]}} expr="grin" />
					<Dog x={1090} y={670} s={0.65} t={f / 30} run={false} happy />
				</g>
				{confetti}
				<BigText x={960} y={180} text="HOORAY!" size={140} color="#ffd23f" k={pop(f, 4)} />
			</g>
		);
	}
	if (f < hero) {
		const g = f - lick;
		const l = Math.sin(g * 0.9);
		return (
			<g>
				<rect width={1920} height={1080} fill="#ff9ad5" />
				<FocusLines f={g} amount={0.3} color="#ff7fc4" />
				<g transform="translate(860,1500) scale(3.6)">
					<Person x={0} y={0} look={YOU} headOnly expr="happy" />
				</g>
				<g transform={`translate(1320,${840 + l * 10}) rotate(${-20 + l * 5})`}>
					<Dog x={0} y={0} s={2.6} t={g / 30} run={false} flip happy tongue />
				</g>
				{[0, 1, 2, 3].map((i) => (
					<Heart key={i} x={1100 + i * 140} y={300 - ((g * 3 + i * 40) % 160)} s={1} />
				))}
				<BigText x={600} y={200} text="SLURP!" size={120} color="#fff" k={pop(g, 4)} rot={-6} />
			</g>
		);
	}
	const g = f - hero;
	return (
		<g>
			<g transform={cam(960, 620, 1.25 + g * 0.0012)}>
				<Sky mode="dusk" id="skych" />
				<circle cx={960} cy={560} r={360} fill="#ffe7a8" opacity={0.5} />
				{Array.from({length: 24}).map((_, i) => (
					<path key={i} d={`M960,560 L${960 + Math.cos(i * 0.26 + g * 0.01) * 1400},${560 + Math.sin(i * 0.26 + g * 0.01) * 1400}`} stroke="#ffe7a8" strokeWidth={30} opacity={0.18} />
				))}
				<Skyline scroll={0} base={760} color="#a07ad8" />
				<Buildings scroll={1200} base={800} night />
				<rect x={-400} y={800} width={2720} height={500} fill="#5d5f73" />
				<Person x={960} y={960} s={1.25} look={YOU} pose={{...STAND, armF: [30, 100], armB: [-30, 100], legF: [10, 0], legB: [-10, 0]}} expr="smug" />
				<Dog x={1150} y={960} s={0.75} t={g / 30} run={false} happy />
				{[0, 1, 2, 3, 4].map((i) => (
					<Sparkle key={i} x={760 + i * 100} y={480 + Math.sin(g * 0.1 + i) * 40} s={0.6 + 0.3 * Math.sin(g * 0.2 + i)} />
				))}
			</g>
			{confetti}
		</g>
	);
};

// ---------------------------------------------------------------- 23 night
export const Night: ShotFC = ({f}) => {
	const B = beats('night');
	const b1 = B.s(1) - 4;
	const b2 = B.s(2) - 4;
	const scroll = f * 30;
	return (
		<g>
			<g transform={cam(1200, 560, 1.15)}>
				<Bedroom night />
				<HeroInBed f={f} expr="think" night />
			</g>
			{f > b1 ? (
				<Bubble x={740} y={360} w={980} h={520} tx={480} ty={330} k={pop(f, b1)} think fill="#fffdf2">
					<clipPath id="nb">
						<rect x={-470} y={-240} width={940} height={480} rx={240} />
					</clipPath>
					<g clipPath="url(#nb)">
						{f < b2 ? (
							<g transform="translate(-960,-560) scale(1)">
								<g transform="translate(480,300) scale(0.5)">
									<Sky mode="day" id="nbsky" />
									<Buildings scroll={scroll} base={700} />
									<rect x={-400} y={700} width={2720} height={400} fill="#7ecb72" />
									<rect x={-400} y={820} width={2720} height={24} fill="#8a5a3b" />
									<Train x={900 + Math.sin(f * 0.05) * 20} y={830} s={1.2} />
									<Person x={1500} y={850} s={1} look={YOU} pose={runPose(f / 30, 4)} wheel={f * 0.9} expr="grin" />
									<SpeedLines f={f} amount={0.8} y0={500} y1={900} />
								</g>
							</g>
						) : (
							<g>
								<rect x={-500} y={-300} width={1000} height={600} fill="#ffe7c2" />
								<g transform="translate(0,90)">
									<ellipse rx={300} ry={110} fill="#a8d2f5" stroke={INK} strokeWidth={6} />
									{Array.from({length: 9}).map((_, i) => (
										<rect key={i} x={-200 + i * 45} y={-40 - (i % 3) * 30} width={36} height={60 + (i % 3) * 30} fill={['#ff8fa3', '#ffd166', '#7bdff2', '#c3a6ff'][i % 4]} stroke={INK} strokeWidth={4} />
									))}
									<ellipse rx={330} ry={140} fill="none" stroke="#ff4d3a" strokeWidth={10} strokeDasharray="60 30" strokeDashoffset={-f * 12} />
									<g transform={`translate(${Math.cos(f * 0.2) * 330},${Math.sin(f * 0.2) * 140})`}>
										<circle r={22} fill="#ff4d3a" stroke={INK} strokeWidth={5} />
									</g>
								</g>
								<text x={0} y={-150} textAnchor="middle" fontFamily="Luckiest Guy" fontSize={56} fill={INK}>BEFORE BREAKFAST</text>
							</g>
						)}
					</g>
				</Bubble>
			) : null}
		</g>
	);
};

// ---------------------------------------------------------------- 24 twist
export const Twist: ShotFC = ({f}) => {
	const B = beats('twist');
	const zoom1 = B.w('zooms') - 2;
	const sis = B.s(1) - 4;
	const faster = B.s(2) - 2;
	const family = B.s(3) - 2;
	const streak = (at: number, big: number) => {
		const d = f - at;
		if (d < 0 || d > 14) return null;
		const x = lerp(-200, 2200, d / 10);
		return <path d={`M${x - 900 * big},430 L${x},430`} stroke="#ffd23f" strokeWidth={70 * big} strokeLinecap="round" opacity={0.9} />;
	};
	if (f < sis) {
		return (
			<g>
				<g transform={cam(900, 540, 1.1, 0, kick(f, zoom1 + 3, 16))}>
					<Bedroom night windowSky={<g transform="translate(-330,-170)">{streak(zoom1, 0.4)}</g>} />
					<HeroInBed f={f} expr={f > zoom1 + 4 ? 'shock' : 'think'} night sit={ramp(f, zoom1 + 4, 8)} />
				</g>
				<BigText x={600} y={160} text="ZOOM!" size={120} color="#ffd23f" k={f > zoom1 ? pop(f, zoom1 + 2) : 0} rot={-6} />
			</g>
		);
	}
	if (f < family) {
		const g = f - sis;
		const gone = f >= faster;
		return (
			<g>
				<rect width={1920} height={1080} fill="#121650" />
				{Array.from({length: 30}).map((_, i) => (
					<circle key={i} cx={rnd(i) * 1920} cy={rnd(i + 50) * 700} r={2 + rnd(i + 5) * 3} fill="#fff" />
				))}
				<rect x={0} y={760} width={1920} height={320} fill="#26244f" />
				{/* window frame */}
				<rect x={30} y={30} width={1860} height={1020} rx={30} fill="none" stroke="#fff" strokeWidth={50} />
				<rect x={30} y={30} width={1860} height={1020} rx={30} fill="none" stroke={INK} strokeWidth={8} />
				{!gone ? (
					<g>
						<Person x={1000} y={960} s={2.1} look={SISTER} pose={{...STAND, armF: [160 + Math.sin(g * 0.7) * 20, 20], legF: [10, 5]}} expr="smug" />
						<DustTrail f={g} x={900} y={950} on={g < 14} every={2} drift={-30} size={1.6} />
					</g>
				) : (
					<g>
						{f - faster < 16 ? <circle cx={1000} cy={600} r={(f - faster) * 70} fill="none" stroke="#fff" strokeWidth={30 * (1 - (f - faster) / 16)} /> : null}
						<SpeedLines f={f} amount={1 - ramp(f, faster + 10, 20)} y0={400} y1={1000} speed={200} color="#ffd23f" />
					</g>
				)}
				<Label x={1000} y={330} text="LITTLE SISTER" color="#ff4f9a" size={70} k={!gone ? pop(g, 6) : 0} />
				{gone ? <BigText x={960} y={200} text="KA-BOOM!" size={150} color="#ffd23f" k={pop(f, faster)} rot={-4} /> : null}
				<Flash f={f} at={faster} len={6} />
			</g>
		);
	}
	const g = f - family;
	return (
		<g>
			<g transform={cam(1300, 560, 1.4)}>
				<Bedroom night />
				<HeroInBed f={f} expr={g > 20 ? 'happy' : 'shock'} night sit={1} />
			</g>
			<BigText x={960} y={170} text="IT RUNS IN THE FAMILY" size={84} color="#ffd23f" k={pop(g, B.w('runs') - family - 2)} />
		</g>
	);
};

// ---------------------------------------------------------------- 25 outro
export const Outro: ShotFC = ({f}) => {
	const B = beats('outro');
	const scroll = f * 60;
	const q = B.s(1);
	return (
		<g>
			<g transform={cam(960, 640, 1.05)}>
				<Street scroll={scroll} mode="day" />
				<SpeedLines f={f} amount={0.8} y0={300} y1={1040} speed={120} />
				<SportsCar x={600} y={880} rot={-scroll * 0.4} driver={<Person x={0} y={150} s={0.55} look={RACER} headOnly expr="shock" />} />
				<Person x={1150} y={1010} s={0.95} look={YOU} pose={runPose(f / 30, 4, 1, 24)} wheel={f * 0.9} expr="grin" />
				<Person x={1450} y={1010} s={0.8} look={SISTER} pose={runPose(f / 30 + 0.3, 4, 1, 24)} wheel={f * 1.1} expr="happy" />
				<DustTrail f={f} x={1080} y={1005} every={2} drift={-36} />
			</g>
			<rect width={1920} height={1080} fill="#000" opacity={0.25 * ramp(f, q - 10, 20)} />
			<BigText x={960} y={300} text="WHAT WOULD" size={140} color="#fff" k={pop(f, q)} />
			<BigText x={960} y={460} text="YOU DO?" size={170} color="#ffd23f" k={pop(f, q + 8)} rot={-3} />
			<BigText x={960} y={620} text="TELL US IN THE COMMENTS!" size={60} color="#7bdff2" k={pop(f, B.w('car?') + 10)} font="Fredoka" />
			<rect width={1920} height={1080} fill="#000" opacity={ramp(f, B.dur - 30, 30)} />
		</g>
	);
};

