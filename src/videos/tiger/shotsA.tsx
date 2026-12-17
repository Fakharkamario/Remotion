// Shots: hook → title → storm → river → Amba finds you → den → siblings.
import React from 'react';
import {beats, clamp, easeOut, keys, lerp, pop, ramp, rnd, span, kick} from './core';
import {Person, STAND, idle, blinkAt, walkPose} from '../lang/kit/Person';
import {BigText, Grade, FocusLines, Flash, Sparkle, Surprise, Sweat, INK, Card, Motes, Bubble, Impact} from '../lang/kit/Fx';
import {glow, lit, line, ball, vert, blurId} from '../lang/kit/paint';
import {Tiger, TigerFace, NightEyes} from './kit/Tiger';
import {Jungle, TallGrass, Frame, FigTree, Den, River, Village, Rain, Fern, Trunk} from './kit/Jungle';
import {Basket, Deer, Croc, Piglet, Shadow} from './kit/Wild';
import {KID, CROUCH} from './kit/cast';
import {ShotFC, cam, Baby, Chuff, Fact, NameTag, Measure, NoCard, Hearts, Halo, Bars, shake} from './shared';

// ---------------------------------------------------------------- hook
export const Hook: ShotFC = ({f}) => {
	const B = beats('hook');
	const fam = B.s(4);
	if (f < fam - 4) {
		return (
			<g>
				<g transform={cam(960, 560, lerp(1.25, 1.05, ramp(f, 0, 90)))}>
					<Jungle f={f} tod="dusk" />
					<NightEyes x={960} y={560} s={1.3} k={ramp(f, 20, 30) * (1 - ramp(f, B.s(1) - 10, 10))} />
					<Frame f={f} tod="dusk" k={1.2} />
				</g>
				<BigText x={960} y={330} text="WHAT IF YOU WERE" size={92} color="#fff" k={pop(f, 8, 10)} />
				<BigText x={960} y={470} text="RAISED BY TIGERS?" size={140} color="#ffb627" k={pop(f, B.w('raised'), 10)} rot={-2} />
				<g transform="translate(0,140)">
					<NoCard f={f} at={B.s(1)} x={560} y={720} text="ZOO">
						<rect x={-110} y={-120} width={220} height={200} rx={10} fill={vert('#9ad0ff', '#d8ecff')} />
						{[-80, -40, 0, 40, 80].map((x) => (
							<rect key={x} x={x - 6} y={-130} width={12} height={220} fill="#5a5f68" />
						))}
					</NoCard>
					<NoCard f={f} at={B.s(2)} x={1360} y={720} text="PET">
						<circle r={90} cy={-30} fill="none" stroke="#e63946" strokeWidth={26} />
						<circle cx={0} cy={60} r={22} fill={ball('#ffd23f')} stroke={INK} strokeWidth={4} />
					</NoCard>
				</g>
				<Grade tint="#ff9f5a" tintA={0.1} vig={0.6} />
			</g>
		);
	}
	const g = f - fam;
	const x0 = lerp(-500, 1500, g / (B.dur - fam));
	return (
		<g>
			<g transform={cam(x0 + 200, 640, 1.0)}>
				<Jungle f={f} tod="dusk" scroll={x0 * 0.4} />
				<Tiger x={x0 + 260} y={900} s={1.15} phase={f / 34} walk={1} expr="calm" tail={Math.sin(f / 18) * 0.6} />
				<Person x={x0 - 80} y={905} s={0.9} look={KID} expr="grin" pose={walkPose(f / 30, 1.1)} blink={blinkAt(f, 1)} />
				<Tiger x={x0 - 330} y={910} s={0.75} cub phase={f / 20} walk={1} expr="happy" />
				<Tiger x={x0 - 560} y={914} s={0.62} cub phase={f / 18 + 0.3} walk={1} expr="wide" />
				<TallGrass f={f} y={1080} h={160} x0={x0 - 1400} x1={x0 + 1800} c="#c9a24a" />
			</g>
			<BigText x={960} y={170} text="RAISED." size={150} color="#ffb627" k={span(f, B.s(3), fam + 50)} />
			<Frame f={f} tod="dusk" sides="bottom" />
			<Grade tint="#ff9f5a" tintA={0.12} vig={0.5} />
		</g>
	);
};

// ---------------------------------------------------------------- hook2: crouched in the grass
export const Hook2: ShotFC = ({f}) => {
	const B = beats('hook2');
	const z = keys(f, [[0, 1.0], [B.s(1), 1.08], [B.s(3), 1.5], [B.dur, 1.65]]);
	return (
		<g>
			<g transform={cam(lerp(960, 900, ramp(f, B.s(3), 60)), lerp(640, 720, ramp(f, B.s(3), 60)), z)}>
				<Jungle f={f} tod="day" gy={860} meadow />
				<g filter={blurId(5)}>
					<g transform="translate(1560,860)">
						<Deer f={f} s={0.7} eat />
					</g>
				</g>
				<TallGrass f={f} y={900} h={200} n={70} seed={4} blur={3} />
				<Tiger x={760} y={960} s={1.1} crouch={1} expr="calm" lookX={1} tail={Math.sin(f / 30) * 0.3} />
				<Person x={1230} y={965} s={0.88} look={KID} expr="determined" pose={idle(f, 1, CROUCH)} eyeX={1} blink={blinkAt(f, 2)} />
				<TallGrass f={f} y={1080} h={260} n={80} seed={9} />
			</g>
			<Fact f={f} at={B.w('ten')} out={B.s(2)} big="AGE 10" sub="you, in the tall grass" x={460} y={190} w={560} />
			<BigText x={960} y={200} text="SHHH..." size={110} color="#fff" k={span(f, B.s(3), B.dur)} />
			<Frame f={f} sides="bottom" />
			<Grade tint="#ffd08a" tintA={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- hook3: the sneeze
export const Hook3: ShotFC = ({f}) => {
	const B = beats('hook3');
	const sn = B.w('sneeze') + 6;
	const [sx, sy] = shake(f, sn, 22, 14);
	const after = f > sn;
	return (
		<g transform={`translate(${sx},${sy})`}>
			<g transform={cam(after ? 960 : 1080, after ? 620 : 700, after ? 1.0 : 1.7)}>
				<Jungle f={f} tod="day" gy={860} meadow />
				<g transform={`translate(${after ? 1560 + (f - sn) * 30 : 1560},860)`} filter={blurId(3)}>
					<Deer f={f} s={0.7} run={after} phase={f / 10} eat={!after} alert={after} />
				</g>
				<TallGrass f={f} y={900} h={200} n={70} seed={4} blur={3} />
				<Tiger x={760} y={960} s={1.1} crouch={after ? 0.4 : 1} expr={after ? 'sad' : 'calm'} lookX={after ? 1 : 1} tilt={after ? -8 : 0} />
				<Person x={1230} y={965} s={0.88} look={KID} expr={after ? 'grin' : f > sn - 18 ? 'scream' : 'worried'} pose={after ? {...CROUCH, lean: 10, armF: [120, 60]} : CROUCH} blink={false} />
				<TallGrass f={f} y={1080} h={260} n={80} seed={9} />
			</g>
			<BigText x={1200} y={300} text="AH... AH..." size={80} color="#fff" k={span(f, sn - 30, sn - 2)} />
			<BigText x={960} y={300} text="ACHOO!" size={200} color="#ffe08a" k={span(f, sn, B.dur, 6)} rot={-6} />
			<Flash f={f} at={sn} len={6} />
			<Grade />
		</g>
	);
};

// ---------------------------------------------------------------- title card
export const Title: ShotFC = ({f}) => {
	const B = beats('title');
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.0, 1.08, f / B.dur))}>
				<Jungle f={f} tod="dusk" />
				<circle cx={960} cy={500} r={520} fill={glow('#ffcf7a', 0.55)} />
				<g transform={`translate(960,${lerp(700, 560, easeOut(f / 30))}) scale(1.7)`}>
					<TigerFace expr={f > 60 && f < 90 ? 'happy' : 'calm'} lookX={Math.sin(f / 30)} blink={blinkAt(f, 4)} />
				</g>
				<Frame f={f} tod="dusk" />
			</g>
			<BigText x={960} y={160} text="RAISED BY" size={110} color="#fff" k={pop(f, 4, 10)} />
			<BigText x={960} y={960} text="TIGERS" size={230} color="#ffb627" k={pop(f, 12, 12)} rot={-2} />
			<Sparkle x={420} y={880} s={pop(f, 20)} />
			<Sparkle x={1500} y={930} s={pop(f, 26)} />
			<Grade tint="#ff9f5a" tintA={0.1} vig={0.55} />
		</g>
	);
};

// ---------------------------------------------------------------- storm1
export const Storm1: ShotFC = ({f}) => {
	const B = beats('storm1');
	const bolt = B.s(1) - 4;
	return (
		<g>
			<g transform={cam(lerp(800, 1100, f / B.dur), 560, 1.1)}>
				<Village f={f} />
				<Rain f={f} />
			</g>
			<Flash f={f} at={bolt} len={10} color="#e8f0ff" />
			<Flash f={f} at={bolt + 14} len={6} color="#e8f0ff" />
			{f > bolt && f < bolt + 8 ? <path d="M1300,0 L1240,180 L1290,190 L1200,420" stroke="#fff" strokeWidth={10} fill="none" filter="url(#bloom)" /> : null}
			<BigText x={960} y={180} text="MONSOON" size={120} color="#9ad0ff" k={span(f, B.w('monsoon'), B.dur)} />
			<Fact f={f} at={B.w('india')} big="INDIA" sub="a village by the forest" x={1450} y={880} w={520} color="#ffb627" />
			<Grade tint="#5a7aa8" tintA={0.15} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- storm2: basket floats away
export const Storm2: ShotFC = ({f}) => {
	const B = beats('storm2');
	const away = B.s(1);
	const inside = B.s(2);
	if (f < inside - 4) {
		const bx = lerp(500, 1300, ramp(f, away, 120));
		return (
			<g>
				<g transform={cam(960, 540, 1.05)}>
					<rect x={-600} y={-600} width={3200} height={2400} fill={vert('#3a4658', '#6a7888')} />
					<g filter={blurId(5)}>
						<path d="M-600,520 Q400,440 900,500 Q1500,560 2600,480 L2600,700 L-600,700Z" fill="#2a3a3a" />
					</g>
					<River f={f} y0={lerp(700, 600, ramp(f, 0, 60))} flood />
					<g transform={`translate(${bx},${640 + Math.sin(f / 8) * 8}) rotate(${Math.sin(f / 10) * 6})`}>
						<Basket s={0.8} />
					</g>
					<Rain f={f} />
				</g>
				<BigText x={960} y={170} text="THE RIVER RISES" size={100} color="#fff" k={span(f, 6, away)} />
				<Grade tint="#5a7aa8" tintA={0.15} vig={0.6} />
			</g>
		);
	}
	const g = f - inside;
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.0, 1.6, ramp(g, 0, 70)))}>
				<rect x={-600} y={-600} width={3200} height={2400} fill={vert('#3a4658', '#6a7888')} />
				<River f={f} y0={640} flood />
				<g transform={`translate(960,${700 + Math.sin(f / 8) * 8}) rotate(${Math.sin(f / 10) * 5})`}>
					<Basket s={1.2}>
						<Baby x={0} y={-30} s={0.55} f={f} expr={f > B.s(3) ? 'happy' : 'sleep'} />
					</Basket>
				</g>
				<Rain f={f} a={0.6} />
			</g>
			<BigText x={960} y={190} text="...IS YOU." size={130} color="#ffb627" k={pop(f, B.s(3), 10)} />
			<Grade tint="#5a7aa8" tintA={0.12} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- drift
export const Drift: ShotFC = ({f}) => {
	const B = beats('drift');
	const croc = B.s(3);
	const bump = B.s(4);
	const scroll = f * 9 * (1 - ramp(f, bump + 30, 40));
	const bankX = lerp(2600, 1300, ramp(f, bump, 60));
	return (
		<g>
			<g transform={cam(960, 560, 1.0)}>
				<Jungle f={f} tod="dawn" gy={620} scroll={scroll} trunks shafts />
				<River f={f} y0={640} scroll={scroll} tod="dawn" />
				<g transform={`translate(${lerp(2400, -600, ramp(f, croc - 30, 200))},640)`}>
					<Croc f={f} s={1.1} eye={f > croc + 40 ? 0.6 : 0.1} />
				</g>
				<path d={`M${bankX},640 Q${bankX + 200},560 ${bankX + 700},580 L${bankX + 900},1200 L${bankX - 200},1200Z`} fill={vert('#8a6a42', '#5a4430')} />
				<g transform={`translate(${f > bump + 50 ? 1180 : 960},${720 + Math.sin(f / 9) * 8}) rotate(${Math.sin(f / 11) * 5 + kick(f, bump + 50, 8)})`}>
					<Basket s={0.9}>
						<Baby x={0} y={-30} s={0.42} f={f} expr={f > bump + 50 ? 'shock' : 'sleep'} />
					</Basket>
				</g>
				<Frame f={f} tod="day" sides="bottom" />
			</g>
			<Fact f={f} at={B.s(0)} out={B.s(2)} big="3 MONTHS" sub="old. And floating." x={960} y={190} w={620} />
			<BigText x={1500} y={360} text="*BURP*" size={64} color="#bfe08a" k={span(f, B.w('ate'), B.w('ate') + 40)} />
			<BigText x={1200} y={500} text="BONK!" size={90} color="#ffe08a" k={span(f, bump + 50, bump + 80, 6)} rot={8} />
			<Grade tint="#ffb36b" tintA={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- find1: the tigress
export const Find1: ShotFC = ({f}) => {
	const B = beats('find1');
	const tx = lerp(-300, 760, easeOut(ramp(f, 0, 110)));
	const walking = f < 110;
	const meas = ramp(f, B.s(2), 30) * (1 - ramp(f, B.s(3) - 6, 8));
	return (
		<g>
			<g transform={cam(lerp(700, 900, f / B.dur), 620, keys(f, [[0, 1.05], [B.s(3), 1.0], [B.s(4), 1.3]]))}>
				<Jungle f={f} tod="dawn" gy={860} />
				<River f={f} y0={1010} tod="dawn" />
				<g transform="translate(1480,900)">
					<Basket s={0.75}>
						<Baby x={0} y={-30} s={0.36} f={f} expr="shock" />
					</Basket>
				</g>
				<Tiger x={tx} y={900} s={1.25} phase={f / 32} walk={walking ? 1 : 0} expr={f > B.s(4) ? 'soft' : 'calm'} lookX={1} />
				<Measure x0={tx - 400} x1={tx + 300} y={560} k={meas} text="ALMOST 3 METERS" />
				<Frame f={f} tod="dawn" />
			</g>
			<BigText x={960} y={170} text="A TIGRESS." size={120} color="#ffb627" k={span(f, B.s(1), B.s(2))} />
			<NameTag f={f} at={B.w('amba')} x={760} y={260} name="AMBA" />
			<Grade tint="#ffb36b" tintA={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- find2: dinner... or mine
export const Find2: ShotFC = ({f}) => {
	const B = beats('find2');
	const cubs = B.s(2);
	const cry = B.s(3);
	const mine = B.w('mine');
	const sniff = f < B.s(1) ? Math.sin(f / 3) * 4 : 0;
	return (
		<g>
			<g transform={cam(960, 540, lerp(1.0, 1.15, f / B.dur))}>
				<Jungle f={f} tod="dawn" gy={900} />
				<circle cx={960} cy={480} r={600} fill={glow(f > mine ? '#ffb3c8' : '#fff0c0', f > mine ? 0.6 : 0.3)} />
				<g transform={`translate(${720},${lerp(470, 520, ramp(f, 0, 40)) + sniff}) scale(2.2)`}>
					<TigerFace expr={f > mine ? 'soft' : f > B.s(1) && f < cubs ? 'angry' : 'sniff'} lookX={1} lookY={1} />
				</g>
				<g transform="translate(1320,1040)">
					<Basket s={1.3}>
						<Baby x={0} y={-36} s={0.6} f={f} expr={f > cry && f < mine + 20 ? 'tearful' : f > mine + 20 ? 'happy' : 'shock'} talk={f > cry && f < mine} />
					</Basket>
				</g>
				{f > cry && f < mine ? <Impact f={f} at={cry} x={1320} y={700} s={0.7} color="#9ad0ff" /> : null}
				<Hearts f={f} at={cubs + 10} x={720} y={300} n={8} />
				<Hearts f={f} at={mine} x={960} y={500} n={10} />
			</g>
			<BigText x={1350} y={230} text="DINNER?" size={110} color="#ff6b6b" k={span(f, B.w('dinner'), cubs - 4)} rot={4} />
			<Fact f={f} at={cubs + 30} out={cry - 4} big="MOM MODE: ON" sub="she just had cubs of her own" x={1300} y={200} w={640} color="#ff9fb2" />
			<BigText x={1300} y={450} text="WAAAH!" size={80} color="#9ad0ff" k={span(f, cry + 10, mine - 6)} rot={-6} />
			<BigText x={960} y={200} text="MINE." size={200} color="#ff7aa8" k={pop(f, mine, 12)} />
			<Grade tint="#ffb36b" tintA={0.1} />
		</g>
	);
};

// ---------------------------------------------------------------- piglets
export const Piglets: ShotFC = ({f}) => {
	const B = beats('piglets');
	return (
		<g>
			<g transform={cam(960, 560, lerp(1.08, 1.0, f / B.dur))}>
				<rect x={-600} y={-600} width={3200} height={2400} fill={vert('#ffe8c8', '#f2c89a')} />
				<rect x={-600} y={760} width={3200} height={1000} fill={vert('#d8b07a', '#b8905a')} />
				<g opacity={0.35}>
					{Array.from({length: 14}).map((_, i) => (
						<rect key={i} x={-200 + i * 170} y={-200} width={14} height={980} fill="#8a6a4a" />
					))}
				</g>
				<Tiger x={700} y={900} s={1.1} mode="lie" expr={f % 100 < 50 ? 'soft' : 'happy'} />
				{[0, 1, 2, 3].map((i) => (
					<g key={i} transform={`translate(${1000 + i * 150 - ramp(f, B.s(1) + i * 6, 30) * 160},${900 + (i % 2) * 30}) scale(-1,1)`}>
						<Piglet f={f + i * 7} s={pop(f, B.s(1) + i * 6, 10) * 0.75} />
					</g>
				))}
			</g>
			<BigText x={960} y={160} text="TRUE STORY" size={100} color="#ffb627" k={span(f, B.s(0), B.s(1) + 20)} />
			<Fact f={f} at={B.w('thailand')} big="THAILAND" sub="a tiger mom nursed baby piglets" x={960} y={180} w={740} />
			<BigText x={1400} y={420} text="TIGER VESTS!" size={80} color="#ff8a1f" k={pop(f, B.w('vests'), 10)} rot={6} />
			<Grade tint="#ffb36b" tintA={0.08} />
		</g>
	);
};

// ---------------------------------------------------------------- carry
export const Carry: ShotFC = ({f}) => {
	const B = beats('carry');
	const scroll = f * 7;
	const baby = (
		<g transform={`rotate(${Math.sin(f / 7) * 8})`}>
			<Baby x={0} y={62} s={0.2} f={f} expr="happy" pose={{...STAND, armF: [60 + Math.sin(f / 5) * 25, 20], armB: [-40, 20], legF: [30 + Math.sin(f / 6) * 20, 30], legB: [-10, 30], bob: 0}} />
		</g>
	);
	return (
		<g>
			<g transform={cam(960, 600, 1.05)}>
				<Jungle f={f} tod="dusk" scroll={scroll} />
				<Tiger x={900} y={920} s={1.2} phase={f / 30} walk={1} expr="soft" carry={baby} />
				<TallGrass f={f} y={1080} h={150} x0={-800 - (scroll % 400)} x1={2800 - (scroll % 400)} />
				<Frame f={f} tod="dusk" sides="bottom" />
			</g>
			<BigText x={960} y={170} text="GENTLY..." size={100} color="#fff" k={span(f, B.w('gently'), B.s(1) - 6)} />
			<Fact f={f} at={B.w('scruff')} out={B.s(1) + 10} big="SCRUFF CARRY" sub="how tiger moms move cubs" x={1400} y={250} w={620} />
			<BigText x={960} y={170} text="HOME" size={130} color="#ffb627" k={pop(f, B.w('home'), 10)} />
			<Grade tint="#ff9f5a" tintA={0.12} />
		</g>
	);
};

// ---------------------------------------------------------------- den1
export const Den1: ShotFC = ({f}) => {
	const B = beats('den1');
	const inside = B.s(1);
	if (f < inside) {
		return (
			<g>
				<g transform={cam(960, lerp(380, 700, ramp(f, 0, inside)), lerp(0.6, 1.15, ramp(f, 0, inside)))}>
					<Jungle f={f} tod="dusk" gy={1000} trunks={false} />
					<g transform="translate(960,1000)">
						<FigTree f={f} />
					</g>
					<Tiger x={lerp(400, 950, ramp(f, 20, 100))} y={1010} s={0.9} phase={f / 30} walk={f < 120 ? 1 : 0} expr="soft" />
					<Frame f={f} tod="dusk" />
				</g>
				<Fact f={f} at={B.w('fig')} big="GIANT FIG" sub="the den is under its roots" x={1450} y={180} w={560} />
				<Grade tint="#ff9f5a" tintA={0.12} vig={0.6} />
			</g>
		);
	}
	const g = f - inside;
	return (
		<g>
			<g transform={cam(960, 640, lerp(1.4, 1.0, ramp(g, 0, 60)))}>
				<Den f={f} />
				<NightEyes x={1300} y={760} s={0.5} k={ramp(g, 10, 15)} />
				<NightEyes x={1560} y={800} s={0.38} k={ramp(g, 24, 15)} />
			</g>
			<BigText x={960} y={180} text="SIBLINGS!" size={120} color="#ffb627" k={pop(f, B.s(2), 10)} />
			<Grade tint="#ffb36b" tintA={0.1} vig={0.65} />
		</g>
	);
};

// ---------------------------------------------------------------- den2: Thunder & Pebble
export const Den2: ShotFC = ({f}) => {
	const B = beats('den2');
	const peb = B.s(1);
	return (
		<g>
			<g transform={cam(lerp(820, 1080, ramp(f, peb - 10, 30)), 660, 1.15)}>
				<Den f={f} />
				<Tiger x={760} y={900} s={0.95} cub phase={f / 22} walk={f < peb ? 0.6 : 0} expr={f % 90 < 20 ? 'happy' : 'wide'} tilt={Math.sin(f / 10) * 6} />
				<Tiger x={1400} y={910} s={0.7} cub crouch={f > peb + 20 ? 1 : 0} expr="angry" flip tail={Math.sin(f / 4)} />
				<g transform="translate(1060,880)">
					<Basket s={0.6} blanket="#c9a46a">
						<Baby x={0} y={-30} s={0.3} f={f} expr="happy" />
					</Basket>
				</g>
			</g>
			<NameTag f={f} at={B.w('thunder')} x={620} y={280} name="THUNDER" color="#ff8a1f" />
			<NameTag f={f} at={B.w('pebble')} x={1340} y={300} name="PEBBLE" color="#ff6b9a" />
			<BigText x={420} y={900} text="BIG + CLUMSY" size={56} color="#fff" k={pop(f, B.w('clumsy'), 10)} />
			<BigText x={1500} y={900} text="TINY + FIERCE" size={56} color="#fff" k={pop(f, B.w('fierce'), 10)} />
			<Grade tint="#ffb36b" tintA={0.1} vig={0.6} />
		</g>
	);
};

// ---------------------------------------------------------------- den3: born blind, grow fast
export const Den3: ShotFC = ({f}) => {
	const B = beats('den3');
	const fast = B.s(3);
	const grow = ramp(f, B.w('fast') - 4, 20);
	if (f < fast - 4) {
		return (
			<g>
				<g transform={cam(960, 600, 1.0)}>
					<Den f={f} />
				</g>
				<Card x={600} y={560} w={620} h={620} k={pop(f, 4)}>
					<g transform="translate(0,140)">
						<Tiger x={0} y={0} s={0.8} cub mode="lie" expr="sleep" />
					</g>
					<BigText x={0} y={-200} text="BORN BLIND" size={70} color="#ffb627" />
					<BigText x={0} y={240} text="~1 KG" size={90} color="#fff" k={pop(f, B.w('kilogram'), 10)} />
				</Card>
				<Card x={1320} y={560} w={620} h={620} k={pop(f, B.s(1), 10)}>
					<Baby x={0} y={150} s={0.55} f={f} expr="smug" />
					<BigText x={0} y={-200} text="YOU AT BIRTH" size={64} color="#9ad0ff" />
					<BigText x={0} y={240} text="~3.3 KG" size={90} color="#fff" />
				</Card>
				<BigText x={960} y={560} text="<" size={160} color="#ffd23f" k={pop(f, B.s(1) + 10)} />
				<Grade tint="#ffb36b" tintA={0.08} vig={0.6} />
			</g>
		);
	}
	return (
		<g>
			<g transform={cam(960, 600, 1.0)}>
				<Den f={f} />
				<Tiger x={760} y={920} s={lerp(0.45, 1.25, grow)} cub={grow < 0.6} phase={f / 26} expr="wide" />
				<g transform="translate(1300,920)">
					<Basket s={0.7} blanket="#c9a46a">
						<Baby x={0} y={-30} s={0.34} f={f} expr={grow > 0.5 ? 'shock' : 'smile'} />
					</Basket>
				</g>
				{grow > 0 && grow < 1 ? <FocusLines f={f} cx={760} cy={700} amount={0.7} /> : null}
			</g>
			<BigText x={960} y={190} text="FAST." size={170} color="#ffb627" k={pop(f, B.w('fast') - 2, 8)} />
			<Grade tint="#ffb36b" tintA={0.08} vig={0.6} />
		</g>
	);
};
