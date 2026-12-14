// Shots 1-11: hook → wind.
import React from 'react';
import {INK, beats, clamp, kick, lerp, pop, ramp, rnd, smooth, easeOut, easeIn} from './core';
import {Person, STAND, runPose, walkPose, mixPose, blinkAt, Pose, Expr} from './kit/Person';
import {YOU, YOU_PJ, CYCLIST, BUSDRIVER, RACER, MOM} from './kit/cast';
import {Street, Bedroom, Blanket, HouseFront, SchoolFront} from './kit/Scenes';
import {SportsCar, Bus, Bicycle, AlarmClock, Dog} from './kit/Props';
import {SpeedLines, DustTrail, Smoke, Impact, Surprise, Sweat, BigText, Label, Gauge, Sparkle, Aura, Flash, FocusLines, Bubble} from './kit/Fx';

export type ShotFC = React.FC<{f: number}>;

export const cam = (x: number, y: number, z = 1, r = 0, sx = 0, sy = 0) => `translate(${960 + sx},${540 + sy}) rotate(${r}) scale(${z}) translate(${-x},${-y})`;

/** distance travelled by frame f for a velocity function v(frame) in px/frame */
export const integ = (f: number, v: (i: number) => number) => {
	let s = 0;
	for (let i = 0; i < f; i++) s += v(i);
	return s;
};

/** Hero lying in bed (head on pillow), shared by the morning and night scenes. */
export const HeroInBed: React.FC<{f: number; expr: Expr; night?: boolean; sit?: number; look?: typeof YOU}> = ({f, expr, night, sit = 0, look = YOU_PJ}) => (
	<g>
		<Person x={1530} y={692} s={0.9} rot={lerp(-90, -10, sit)} look={look} expr={expr} blink={blinkAt(f, 3)} pose={{...STAND, armF: [lerp(20, 30, sit), 30]}} />
		<Blanket night={night} lift={sit * 20} />
	</g>
);

// ---------------------------------------------------------------- 1 hook
export const Hook: ShotFC = ({f}) => {
	const B = beats('hook');
	const cut = B.s(1);
	if (f < cut) {
		const z = 1.25 + f * 0.0016;
		const open = f > B.w('woke') + 4;
		return (
			<g transform={cam(1350, 640, z)}>
				<Bedroom />
				<HeroInBed f={f} expr={open ? 'neutral' : 'sleep'} />
				{!open ? <g transform="translate(-90,0)"><Sparkle x={1440} y={560} s={0} /></g> : null}
				{open ? <Surprise x={1360} y={560} s={pop(f, B.w('woke') + 4) * 0.8} rot={-20} /> : null}
			</g>
		);
	}
	const g = f - cut;
	const scroll = g * 70;
	const t = g / 30;
	const words = ['WHAT IF YOU COULD', 'RUN FASTER', 'THAN A CAR?'];
	const at = [0, B.w('run') - cut, B.w('car') - cut];
	return (
		<g>
			<g transform={cam(960, 560, 1.05, 0, kick(g, 0, 18))}>
				<Street scroll={scroll} />
				<SpeedLines f={g} amount={0.8} y0={150} y1={1000} speed={120} />
				<SportsCar x={760 - g * 6} y={870} rot={-g * 30} driver={<Person x={0} y={150} s={0.55} look={RACER} expr="shock" headOnly />} />
				<DustTrail f={g} x={1180} y={1000} drift={-40} every={2} />
				<Person x={1260} y={1010} s={1.05} look={YOU} pose={runPose(t, 4, 1, 24)} wheel={g * 0.9} expr="grin" />
			</g>
			{words.map((w, i) => (
				<BigText key={w} x={960} y={190 + i * 135} text={w} size={i === 0 ? 92 : 130} color={i === 1 ? '#ffd23f' : i === 2 ? '#ff4d3a' : '#fff'} k={pop(g, at[i], 8)} rot={i === 1 ? -3 : 0} />
			))}
			<Flash f={g} at={0} len={7} />
		</g>
	);
};

// ---------------------------------------------------------------- 2 alarm
export const Alarm: ShotFC = ({f}) => {
	const B = beats('alarm');
	const ringing = f >= B.s(1) - 4 && f < B.s(2) + 4 ? 1 : f >= B.s(2) + 18 && f < B.s(3) + 4 ? 1 : 0;
	const ring = ringing ? Math.sin(f * 2.4) : 0;
	const slam1 = B.s(2) + 4;
	const slam2 = B.s(3) + 10;
	const time = f < B.s(3) ? '7:30' : f < B.s(4) ? '7:41' : '7:52';
	const red = f >= B.s(4) + 4;
	const handY = (at: number) => {
		const d = f - at;
		if (d < -8 || d > 14) return -400;
		if (d < 0) return lerp(-400, 470, easeIn((d + 8) / 8));
		return lerp(470, -400, easeIn(Math.max(0, d - 6) / 8));
	};
	const hy = Math.max(handY(slam1), handY(slam2));
	const zoomEnd = ramp(f, B.s(4), 18);
	const z = lerp(2.0, 2.6, zoomEnd) + f * 0.0006;
	return (
		<g>
			<g transform={cam(1000, 560, z, 0, kick(f, slam1, 20) + kick(f, slam2, 20), kick(f, slam1 + 1, 10))}>
				<Bedroom />
				<HeroInBed f={f} expr={f < B.s(4) ? 'sleep' : 'shock'} />
				<AlarmClock x={980} y={640} s={0.9} time={time} ring={ring} red={red} />
				{hy > -399 ? (
					<g>
						<path d={`M1150,${hy - 500} L1000,${hy - 40}`} stroke={INK} strokeWidth={60} strokeLinecap="round" />
						<path d={`M1150,${hy - 500} L1000,${hy - 40}`} stroke={YOU_PJ.top} strokeWidth={46} strokeLinecap="round" />
						<circle cx={1000} cy={hy - 20} r={38} fill={YOU.skin} stroke={INK} strokeWidth={7} />
					</g>
				) : null}
				<Impact f={f} at={slam1 + 1} x={980} y={500} s={0.45} />
				<Impact f={f} at={slam2 + 1} x={980} y={500} s={0.45} />
			</g>
			{ringing ? <BigText x={560 + Math.sin(f) * 8} y={300} text="RIIING!" size={110} color="#ffd23f" rot={-8} /> : null}
			<BigText x={960} y={170} text="MONDAY" size={100} color="#7bdff2" k={pop(f, B.w('Monday') - 4) * (1 - ramp(f, B.s(1) - 6, 6))} />
			{f > slam1 && f < slam1 + 26 ? <BigText x={1400} y={300} text="SNOOZE" size={80} color="#fff" k={pop(f, slam1)} rot={6} /> : null}
			{f > slam2 && f < slam2 + 26 ? <BigText x={1400} y={300} text="SNOOZE x2" size={80} color="#fff" k={pop(f, slam2)} rot={6} /> : null}
			{red ? <FocusLines f={f} amount={0.6 * ramp(f, B.s(4) + 2, 6)} inner={460} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- 3 late
export const Late: ShotFC = ({f}) => {
	const B = beats('late');
	const door = ramp(f, 0, 6);
	const run = clamp((f - 2) / 30);
	const heroX = lerp(705, 980, easeOut(run));
	const busGo = Math.max(0, f - (B.s(1) - 10));
	const busX = 1450 + busGo * busGo * 0.09 + busGo * 3;
	const shocked = f > B.w('left') - 2;
	return (
		<g>
			<g transform={cam(960, 540, 1.02 + f * 0.0008)}>
				<HouseFront door={door} />
				<Bus x={busX} y={905} s={0.55} rot={busGo * 8} />
				{busGo > 0 ? <DustTrail f={busGo} x={busX - 260} y={890} drift={-4} every={4} color="#9aa0b5" size={0.8} /> : null}
				<Person x={heroX} y={740} s={0.9} look={YOU} pose={run < 1 ? runPose(f / 30, 3, 0.8) : mixPose(STAND, {...STAND, armF: [-160, 20], armB: [-150, 20]}, ramp(f, B.w('left'), 6))} expr={shocked ? 'shock' : 'worried'} eyeX={shocked ? 1 : 0} />
				{shocked ? <Surprise x={heroX + 20} y={440} s={pop(f, B.w('left') - 2) * 0.9} /> : null}
				{shocked ? <Sweat x={heroX - 60} y={500} /> : null}
			</g>
			<g transform={`translate(330,190) scale(${pop(f, B.w('eight') - 3)})`}>
				<circle r={120} fill="#fff" stroke={INK} strokeWidth={10} />
				<path d={`M0,0 L0,-90`} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${f * 4})`} />
				<path d="M0,0 L60,0" stroke="#ff4d3a" strokeWidth={10} strokeLinecap="round" />
			</g>
			<BigText x={330} y={380} text="8 MIN!" size={84} color="#ff4d3a" k={pop(f, B.w('eight'))} />
			<BigText x={1450} y={300} text="NOOO!" size={110} color="#ffd23f" k={pop(f, B.w('without'))} rot={-6} />
		</g>
	);
};

// ---------------------------------------------------------------- 4 run
export const Run: ShotFC = ({f}) => {
	const B = beats('run');
	const go = B.s(1) + 4;
	const diff = B.w('different.');
	const v = (i: number) => (i < go ? 0 : i < diff ? Math.min(26, (i - go) * 1.2) : Math.min(120, 26 + (i - diff) * 6));
	const scroll = integ(f, v);
	const fast = f >= diff;
	const t = f / 30;
	const crouch: Pose = {lean: 30, armF: [-40, 90], armB: [50, 70], legF: [40, 80], legB: [-30, 40], bob: 14, tilt: 0};
	const pose = f < go ? mixPose(STAND, crouch, ramp(f, B.w('only'), 14)) : runPose(t, fast ? 4 : 2.6, 1, fast ? 26 : 14);
	const z = fast ? lerp(1.4, 1.1, ramp(f, diff, 12)) : lerp(1.1, 1.4, ramp(f, B.s(2), 40));
	return (
		<g>
			<g transform={cam(fast ? 900 : 860, fast ? 700 : 740, z, 0, kick(f, diff, 26))}>
				<Street scroll={scroll} />
				<SpeedLines f={f} amount={fast ? 0.9 : v(f) / 60} y0={300} y1={1040} speed={fast ? 140 : 50} />
				<Aura f={f} x={800} y={850} amount={ramp(f, B.s(2), 20) * (fast ? 0.6 : 1)} />
				<DustTrail f={f} x={740} y={1000} on={f > go} every={fast ? 2 : 4} drift={fast ? -50 : -14} />
				<Person x={800} y={1010} s={1.1} look={YOU} pose={pose} wheel={fast ? f * 0.9 : undefined} expr={fast ? 'shock' : f > go ? 'determined' : 'determined'} eyeY={f > B.s(2) && !fast ? 1 : 0} />
				<Impact f={f} at={diff} x={760} y={900} s={1.4} />
			</g>
			<Flash f={f} at={diff} len={6} />
			{fast ? <BigText x={1350} y={260} text="?!" size={160} color="#ffd23f" k={pop(f, diff + 2)} rot={8} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- 5 bike
export const Bike: ShotFC = ({f}) => {
	const B = beats('bike');
	const vH = 30;
	const vC = 16;
	const scroll = f * vH;
	const cycX = 1500 + (vC - vH) * f;
	const t = f / 30;
	const pedal = f * 0.35;
	const cycPose: Pose = {lean: 22, legF: [70 + Math.sin(pedal) * 28, 80 + Math.sin(pedal) * 20], legB: [70 - Math.sin(pedal) * 28, 80 - Math.sin(pedal) * 20], armF: [-80, 10], armB: [-80, 10], bob: 0, tilt: 0};
	const passed = cycX < 860;
	return (
		<g>
			<g transform={cam(960, 680, 1.15)}>
				<Street scroll={scroll} />
				<SpeedLines f={f} amount={0.35} y0={300} y1={1040} speed={50} />
				<g transform={`translate(${cycX},1000)`}>
					<Bicycle rot={-f * 18} />
					<Person x={-38} y={-56} s={0.9} look={CYCLIST} pose={cycPose} expr={passed ? 'shock' : 'smile'} eyeX={passed ? 1 : 0} />
					{passed ? <Surprise x={-20} y={-330} s={pop(f, 0) * 0.7} /> : null}
				</g>
				<DustTrail f={f} x={940} y={1000} every={4} drift={-16} />
				<Person x={1000} y={1010} s={1.0} look={YOU} pose={runPose(t, 2.8, 1, 16)} expr={f > B.s(1) ? 'smug' : 'determined'} eyeX={f > B.s(1) ? -1 : 0} />
			</g>
			<BigText x={1500} y={220} text="FINE." size={110} color="#fff" k={pop(f, B.w('Fine.'))} rot={-4} />
		</g>
	);
};

// ---------------------------------------------------------------- 6 bus
export const BusShot: ShotFC = ({f}) => {
	const B = beats('bus');
	const cut = B.s(1) - 3;
	if (f < cut) {
		const scroll = f * 36;
		const busX = 700 + (22 - 36) * f * 0.5 + 300;
		return (
			<g transform={cam(960, 650, 1.0)}>
				<Street scroll={scroll} />
				<Bus x={busX} y={905} s={0.85} rot={-f * 14} driver={<Person x={0} y={150} s={0.6} look={BUSDRIVER} headOnly expr="neutral" />} />
				<SpeedLines f={f} amount={0.4} y0={300} y1={1040} speed={60} />
				<DustTrail f={f} x={1300} y={1010} every={3} drift={-20} />
				<Person x={1360} y={1020} s={0.9} look={YOU} pose={runPose(f / 30, 3.2, 1, 20)} expr="grin" />
			</g>
		);
	}
	const g = f - cut;
	const twice = B.s(2) - cut;
	const look1 = g > 8 && g < twice - 6;
	const look2 = g > twice + 2;
	const eyeX = look1 || look2 ? 1 : -0.4;
	return (
		<g>
			<rect width={1920} height={1080} fill="#ffc83d" />
			<rect x={0} y={760} width={1920} height={40} fill="#ff8f1f" stroke={INK} strokeWidth={6} />
			<g transform={`translate(0,${kick(g, twice + 2, 10)})`}>
				<rect x={330} y={110} width={1000} height={620} rx={40} fill="#a9e7ff" stroke={INK} strokeWidth={10} />
				<clipPath id="bdc">
					<rect x={340} y={120} width={980} height={600} rx={34} />
				</clipPath>
				<g clipPath="url(#bdc)">
					<Person x={810} y={1240} s={3.4} look={BUSDRIVER} headOnly expr={look2 ? 'shock' : 'neutral'} eyeX={eyeX} />
				</g>
				{/* side mirror */}
				<path d="M1330,380 L1480,380" stroke={INK} strokeWidth={18} />
				<g transform="translate(1600,380)">
					<ellipse rx={130} ry={170} fill="#2b2d3a" stroke={INK} strokeWidth={10} />
					<ellipse rx={108} ry={146} fill="#bfe8ff" />
					<g opacity={look1 || look2 ? 1 : 0}>
						<path d="M-80,40 L80,20" stroke="#ff4d3a" strokeWidth={30} strokeLinecap="round" opacity={0.8} />
						<path d="M-60,70 L70,60" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
						<path d="M-70,0 L60,-10" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
					</g>
				</g>
			</g>
			{look2 ? <Surprise x={830} y={170} s={pop(g, twice + 2)} /> : null}
			<BigText x={1500} y={900} text="TWICE." size={120} color="#fff" k={pop(g, twice)} rot={-5} />
		</g>
	);
};

// ---------------------------------------------------------------- 7 car
export const CarShot: ShotFC = ({f}) => {
	const B = beats('car');
	const sixty = B.s(2);
	const hundred = B.s(4);
	const speed = f < B.s(1) ? 35 : f < sixty ? 40 : f < hundred ? lerp(60, 80, ramp(f, B.s(3) - 4, 8)) : lerp(80, 104, ramp(f, hundred - 4, 30));
	const mph = f < B.s(1) ? 35 : f < sixty ? lerp(35, 45, ramp(f, B.w('gas.'), 10)) : f < B.s(3) - 4 ? lerp(45, 60, ramp(f, sixty - 4, 8)) : f < hundred - 4 ? lerp(60, 80, ramp(f, B.s(3) - 4, 8)) : lerp(80, 100, ramp(f, hundred - 4, 12)) + (f > hundred + 10 ? Math.sin(f * 1.3) * 1.5 : 0);
	const scroll = integ(f, (i) => (i < B.s(1) ? 35 : i < sixty ? 40 : i < hundred ? 70 : 110));
	const carIn = easeOut(clamp(f / 50));
	const carX = lerp(-500, 1080, carIn);
	const wheel = f > sixty;
	const waving = f > B.s(6) - 4;
	const pose = waving ? {...runPose(f / 30, 4, 1, 22), armF: [170 + Math.sin(f * 0.6) * 25, 25] as [number, number]} : runPose(f / 30, wheel ? 4 : 3.2, 1, wheel ? 24 : 18);
	const driverExpr = f < B.w('smiles,') ? 'smug' : f < B.s(5) ? 'grin' : 'shock';
	const gaugeK = pop(f, sixty - 8);
	return (
		<g>
			<g transform={cam(1000, 720, 1.12, 0, f > hundred ? kick(f, hundred, 10) + Math.sin(f * 2.1) * 2 : 0)}>
				<Street scroll={scroll} />
				<SpeedLines f={f} amount={clamp(speed / 100)} y0={280} y1={1040} speed={speed * 1.6} />
				<SportsCar x={carX} y={880} s={1.05} rot={-scroll * 0.5} bounce={Math.sin(f * 0.8) * 2} driver={<Person x={0} y={150} s={0.55} look={RACER} headOnly expr={driverExpr} eyeX={1} />} />
				{f > B.w('gas.') && f < B.w('gas.') + 30 ? <DustTrail f={f - B.w('gas.')} x={carX - 300} y={850} every={2} drift={-30} color="#c9c6d6" /> : null}
				<DustTrail f={f} x={720} y={1010} every={2} drift={-30} />
				<Person x={800} y={1020} s={1.0} look={YOU} pose={pose} wheel={wheel ? f * 0.9 : undefined} expr={waving ? 'happy' : wheel ? 'grin' : 'determined'} eyeX={waving ? 1 : 0} />
				{f > B.s(5) ? <Sparkle x={980} y={640} s={0.6 + Math.sin(f * 0.5) * 0.2} /> : null}
			</g>
			<Gauge x={1660} y={250} value={mph} s={gaugeK * 0.95} />
			<BigText x={1280} y={180} text="60" size={110} color="#4dff7a" k={f > sixty && f < B.s(3) ? pop(f, sixty) : 0} />
			<BigText x={1280} y={180} text="80" size={110} color="#ffd23f" k={f > B.s(3) && f < hundred ? pop(f, B.s(3)) : 0} />
			<BigText x={1240} y={180} text="100!" size={120} color="#ff4d3a" k={f > hundred && f < B.s(5) ? pop(f, hundred) : 0} />
			<Label x={820} y={560} text="YOU" k={f > B.s(5) && f < B.s(6) ? pop(f, B.s(5)) : 0} />
		</g>
	);
};

// ---------------------------------------------------------------- 8 facts
export const Facts: ShotFC = ({f}) => {
	const B = beats('facts');
	const lanes = [
		{y: 330, label: 'FASTEST HUMAN', val: 27, at: B.w('Bolt,'), col: '#4dff7a'},
		{y: 590, label: 'CHEETAH', val: 70, at: B.s(1), col: '#ffd23f'},
		{y: 850, label: 'YOU', val: 100, at: B.s(2), col: '#ff4d3a'},
	];
	const maxW = 1000;
	const x0 = 330;
	return (
		<g>
			<rect width={1920} height={1080} fill="#2b2d7a" />
			{Array.from({length: 20}).map((_, i) => (
				<path key={i} d={`M${i * 110 - ((f * 3) % 110)},0 L${i * 110 - 400 - ((f * 3) % 110)},1080`} stroke="#33369a" strokeWidth={40} />
			))}
			<BigText x={960} y={130} text="TOP SPEEDS" size={90} color="#fff" k={pop(f, 4)} />
			{lanes.map((l, i) => {
				const grow = easeOut(clamp((f - l.at) / (i === 2 ? 14 : 26)));
				const w = (l.val / 100) * maxW * grow * (i === 2 ? 1.2 : 1);
				const t = f / 30;
				return (
					<g key={l.label} opacity={f >= l.at - 6 ? 1 : 0.25}>
						<rect x={x0} y={l.y - 40} width={maxW * 1.2} height={80} rx={40} fill="#1b1d55" stroke={INK} strokeWidth={6} />
						<rect x={x0} y={l.y - 40} width={Math.max(80, w)} height={80} rx={40} fill={l.col} stroke={INK} strokeWidth={6} />
						<BigText x={x0 - 30} y={l.y - 90} text={l.label} size={46} color="#fff" anchor="start" k={1} />
						<BigText x={x0 + Math.max(80, w) + 30} y={l.y + 18} text={grow > 0.05 ? `${Math.round(l.val * grow)}${i === 2 ? '+' : ''} MPH` : ''} size={54} color={l.col} anchor="start" />
						<g transform={`translate(${x0 + Math.max(80, w) - 60},${l.y - 34})`}>
							{i === 0 ? <Person x={0} y={0} s={0.6} look={{skin: '#8d5a3b', hair: 'short', hairColor: '#111', top: '#ffd23f', topStyle: 'tank', pants: '#2fa84f', legs: 'shorts', shoes: '#fff'}} pose={runPose(t, 2.6)} expr="determined" /> : null}
							{i === 1 ? <Dog x={0} y={0} s={1.0} t={t * 1.4} coat="#f5c04a" ear="#c98a2a" spots collar={false} tongue={false} /> : null}
							{i === 2 ? <Person x={0} y={0} s={0.6} look={YOU} pose={runPose(t, 4, 1, 24)} wheel={f * 0.9} expr="grin" /> : null}
						</g>
					</g>
				);
			})}
			{f > B.w('hoodie,') ? <BigText x={1500} y={1010} text="+ HOODIE" size={56} color="#ff9ad5" k={pop(f, B.w('hoodie,'))} rot={-4} /> : null}
			{f > B.w('backpack') ? <BigText x={1100} y={1010} text="+ BACKPACK" size={56} color="#ffc93c" k={pop(f, B.w('backpack'))} rot={3} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- 9 brake
export const Brake: ShotFC = ({f}) => {
	const B = beats('brake');
	const plant = B.w('stopping') - 6;
	const gate = B.w('gate,');
	const hedge = B.w('hedge,');
	const bed = B.w('flower');
	// hero world x keyframes
	const keys: [number, number][] = [[0, -700], [plant, 200], [gate, 520], [hedge, 1075], [bed, 1600]];
	let hx = keys[keys.length - 1][1];
	for (let i = 0; i < keys.length - 1; i++) {
		const [fa, xa] = keys[i];
		const [fb, xb] = keys[i + 1];
		if (f >= fa && f < fb) hx = lerp(xa, xb, (f - fa) / (fb - fa));
	}
	const airborne = f > hedge && f < bed;
	const flyT = clamp((f - hedge) / (bed - hedge));
	const hy = airborne ? 800 - Math.sin(flyT * Math.PI) * 160 : 800;
	const landed = f >= bed;
	const skid: Pose = {lean: -24, armF: [120, 20], armB: [140, 10], legF: [50, 10], legB: [20, 30], bob: 0, tilt: -10};
	const fly: Pose = {...STAND, armF: [160, 10], armB: [-160, 10], legF: [40, 60], legB: [-40, 60]};
	const pose = f < plant ? runPose(f / 30, 4, 1, 24) : airborne ? fly : skid;
	const rot = airborne ? lerp(0, 160, flyT) : landed ? 160 : 0;
	const camX = clamp(hx, 700, 1400);
	return (
		<g>
			<g transform={cam(camX, 600, 1.0, 0, kick(f, hedge, 22) + kick(f, bed, 30), kick(f, bed + 1, 14))}>
				<SchoolFront scroll={0} hedgeHole={f > hedge ? 1 : 0} flowers={landed ? 1 : 0} />
				{!landed && f > plant ? <Smoke f={f} x={hx - 40} y={hy - 10} amount={0.8} /> : null}
				{f < plant ? <SpeedLines f={f} amount={0.7} y0={400} y1={900} speed={110} /> : null}
				{!landed && f > plant && !airborne ? <DustTrail f={f} x={hx + 40} y={hy} every={2} drift={-8} /> : null}
				{!landed ? <Person x={hx} y={landed ? 830 : hy} s={0.85} rot={rot} look={YOU} pose={pose} wheel={f < plant ? f * 0.9 : undefined} expr={f < plant ? 'grin' : 'scream'} /> : null}
				{landed ? (
					<g>
						<Person x={1600} y={560} s={0.85} rot={180} look={YOU} pose={{...STAND, legF: [Math.sin(f * 0.5) * 20, 10], legB: [-Math.sin(f * 0.5) * 20, 10], armF: [30, 10], armB: [-30, 10]}} expr="sleep" />
						<ellipse cx={1600} cy={800} rx={150} ry={40} fill="#8a5a3b" stroke={INK} strokeWidth={7} />
					</g>
				) : null}
				{f > hedge && f < hedge + 24
					? Array.from({length: 14}).map((_, i) => {
							const d = f - hedge;
							return <ellipse key={i} cx={1075 + (rnd(i) - 0.3) * d * 22} cy={720 + (rnd(i + 5) - 0.6) * d * 18 + d * d * 0.4} rx={14} ry={8} fill="#3fa34d" stroke={INK} strokeWidth={3} transform={`rotate(${i * 40 + d * 20} ${1075 + (rnd(i) - 0.3) * d * 22} ${720 + (rnd(i + 5) - 0.6) * d * 18})`} />;
						})
					: null}
				{f > bed && f < bed + 40
					? Array.from({length: 16}).map((_, i) => {
							const d = f - bed;
							return <circle key={i} cx={1600 + (rnd(i) - 0.5) * d * 26} cy={760 - (rnd(i + 3) * 18 - d * 0.5) * d} r={10} fill={['#ff4f9a', '#ffd23f', '#c77dff'][i % 3]} stroke={INK} strokeWidth={3} />;
						})
					: null}
				<Impact f={f} at={bed} x={1600} y={760} s={1.2} />
			</g>
			<BigText x={960} y={170} text="SCREEEECH!" size={100} color="#fff" k={f > plant && f < gate + 10 ? pop(f, plant) : 0} rot={-4} />
			<BigText x={960} y={170} text="CRASH!" size={130} color="#ffd23f" k={f > hedge && f < bed ? pop(f, hedge) : 0} rot={4} />
			<BigText x={960} y={170} text="SPLAT!" size={130} color="#ff4f9a" k={f > bed ? pop(f, bed) : 0} rot={-3} />
		</g>
	);
};

// ---------------------------------------------------------------- 10 arrive
export const Arrive: ShotFC = ({f}) => {
	const B = beats('arrive');
	const cut = B.s(2) - 2;
	if (f < cut) {
		return (
			<g>
				<g transform={cam(1400, 560, 1.35 + f * 0.0015)}>
					<SchoolFront scroll={0} hedgeHole={1} flowers={1} />
					<Person x={1600} y={800} s={0.95} look={YOU} pose={{...STAND, armF: [f > B.s(1) ? 20 : 150, f > B.s(1) ? 20 : 40]}} expr={f > B.s(1) ? 'worried' : 'smug'} />
					<circle cx={1580} cy={490} r={14} fill="#ff4f9a" stroke={INK} strokeWidth={4} />
					<circle cx={1625} cy={480} r={12} fill="#ffd23f" stroke={INK} strokeWidth={4} />
					{f > B.s(1) ? <Sweat x={1530} y={520} /> : null}
					<Smoke f={f} x={1600} y={800} amount={0.5} />
				</g>
				<Label x={1300} y={300} text="3 MIN EARLY!" color="#4dff7a" size={70} k={pop(f, B.w('three') - 2)} up />
			</g>
		);
	}
	const g = f - cut;
	return (
		<g>
			<rect width={1920} height={1080} fill="#7ecb72" />
			<FocusLines f={g} amount={0.5} color="#5aa656" inner={420} />
			<g transform={`translate(960,960) scale(4.6)`}>
				<Person x={0} y={0} look={YOU} pose={STAND} expr="worried" />
			</g>
			<Smoke f={g} x={900} y={760} amount={1} />
			<Smoke f={g + 20} x={1060} y={760} amount={1} />
			{Array.from({length: 6}).map((_, i) => (
				<path key={i} d={`M${880 + i * 36},800 q${10},-${40 + Math.sin(g * 0.7 + i) * 20} ${0},-${80 + Math.sin(g * 0.5 + i) * 30}`} stroke={i % 2 ? '#ff8a1f' : '#ffd23f'} strokeWidth={12} fill="none" strokeLinecap="round" />
			))}
			<BigText x={1480} y={300} text="SMOKING?!" size={120} color="#ff8a1f" k={pop(g, 2)} rot={-3} />
		</g>
	);
};

// ---------------------------------------------------------------- 11 wind
export const Wind: ShotFC = ({f}) => {
	const B = beats('wind');
	const c1 = B.s(1) - 3;
	const c2 = B.s(2) - 3;
	if (f < c1) {
		// sole close-up: shoe seen from below with a hole and wiggling toes
		const w = Math.sin(f * 0.5) * 6;
		return (
			<g>
				<rect width={1920} height={1080} fill="#9fe3ff" />
				<FocusLines f={f} amount={0.3} color="#7ccff4" />
				<g transform={`translate(960,560) rotate(-14)`}>
					<path d="M-170,-360 Q-200,-60 -150,200 Q-120,360 0,370 Q130,360 160,200 Q200,-60 170,-360 Q100,-420 0,-420 Q-100,-420 -170,-360 Z" fill="#ffffff" stroke={INK} strokeWidth={12} />
					<path d="M-150,-330 Q-170,-60 -130,190 Q-100,320 0,330 Q110,320 140,190 Q180,-60 150,-330 Q90,-380 0,-380 Q-90,-380 -150,-330 Z" fill="#5fe04a" stroke={INK} strokeWidth={8} opacity={0.9} />
					<path d="M-110,-250 Q-120,-40 -80,120 Q0,180 80,120 Q120,-40 110,-250 Q0,-320 -110,-250 Z" fill="#ffe2c4" stroke={INK} strokeWidth={10} />
					{[-70, -30, 10, 50, 82].map((x, i) => (
						<ellipse key={x} cx={x} cy={-200 + Math.abs(i - 2) * 16 + (i % 2 ? w : -w)} rx={i === 0 ? 30 : 22} ry={i === 0 ? 36 : 28} fill="#ffcfa8" stroke={INK} strokeWidth={7} />
					))}
				</g>
				<BigText x={960} y={170} text="NO SOLES" size={120} color="#fff" k={pop(f, 4)} rot={-3} />
			</g>
		);
	}
	if (f < c2) {
		const g = f - c1;
		return (
			<g>
				<rect width={1920} height={1080} fill="#ffd166" />
				<FocusLines f={g} amount={0.35} color="#f5b942" />
				<g transform={`translate(960,${1250}) scale(4.2)`}>
					<Person x={0} y={0} look={YOU} pose={STAND} expr="grin" headOnly />
				</g>
				{[[-40, 0], [10, 14], [50, -4], [90, 18]].map(([x, y], i) => (
					<g key={i} transform={`translate(${1000 + x * 1.6},${375 + y * 1.6 + Math.sin(g * 0.8 + i) * 3})`}>
						<ellipse rx={12} ry={8} fill={INK} />
						<ellipse cx={-6} cy={-10} rx={9} ry={5} fill="#d8f3ff" stroke={INK} strokeWidth={2} transform={`rotate(${-30 + Math.sin(g * 3 + i) * 30})`} />
						<ellipse cx={6} cy={-10} rx={9} ry={5} fill="#d8f3ff" stroke={INK} strokeWidth={2} transform={`rotate(${30 - Math.sin(g * 3 + i) * 30})`} />
					</g>
				))}
				<BigText x={1500} y={220} text="BUGS!" size={130} color="#4dff7a" k={pop(g, 6)} rot={6} />
			</g>
		);
	}
	const g = f - c2;
	const flap = Math.sin(g * 1.7);
	return (
		<g>
			<g transform={cam(800, 760, 1.35, 0, flap * 3)}>
				<Street scroll={g * 110} />
				<SpeedLines f={g} amount={1} y0={260} y1={1040} speed={160} />
				<Person x={800} y={1010} s={1.1} look={YOU} pose={runPose(g / 30, 4, 1, 26)} wheel={g * 0.9} expr="wind" squash={1 + flap * 0.03} />
			</g>
			{/* comparison panel */}
			<g transform={`translate(1450,330) scale(${pop(g, B.w('hurricane.') - 20)})`}>
				<rect x={-360} y={-200} width={720} height={420} rx={36} fill="#fff" stroke={INK} strokeWidth={10} />
				<g transform={`translate(-200,-10) rotate(${g * 12})`}>
					{[0, 120, 240].map((a) => (
						<path key={a} d="M0,0 Q80,-30 90,-100" transform={`rotate(${a})`} stroke="#5b8def" strokeWidth={24} fill="none" strokeLinecap="round" />
					))}
					<circle r={22} fill="#fff" stroke={INK} strokeWidth={6} />
				</g>
				<BigText x={110} y={-110} text="HURRICANE" size={44} color="#5b8def" />
				<BigText x={110} y={-40} text="74+ MPH" size={60} color="#5b8def" />
				<BigText x={110} y={70} text="YOUR FACE" size={44} color="#ff4d3a" />
				<BigText x={110} y={145} text="100+ MPH" size={60} color="#ff4d3a" />
			</g>
		</g>
	);
};

