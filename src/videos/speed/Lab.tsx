// Test sheet for the narrator rig and the speed kit (not part of the episode).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {PaintDefs} from '../lang/kit/paint';
import * as P from './kit/Props';
import * as S from './kit/Sets';
import {SpeedDefs, DayCard, Badge} from './shared';
import {Hero, HExpr, P_HERO, P_STAND, P_POINT, P_THINK, P_SHRUG, P_LOOKUP, P_EXPLAIN, P_SIT, P_CHEER, walk, run, MOM, MAYA, LEO, TEACHER, GRANDMA, KIDBOY, KID_A, KID_B, KID_C, DAD} from './kit/Hero';

const EX: HExpr[] = ['neutral', 'smile', 'laugh', 'talk', 'think', 'worried', 'sad', 'sadtalk', 'shock', 'squint', 'grin', 'dazed', 'content', 'nervous', 'relieved', 'serious'];

export const SpeedLab: React.FC = () => {
	const f = useCurrentFrame();
	const page = Math.floor(f / 100);
	const t = (f % 100) / 30;
	return (
		<AbsoluteFill style={{background: '#efe7da'}}>
			<svg viewBox="0 0 1920 1080" width="100%" height="100%">
				{page === 0 ? (
					<g>
						<Hero x={330} y={1020} s={2.6} pose={P_HERO} expr="smile" f={f} />
						<Hero x={900} y={700} s={1.4} pose={P_HERO} expr="smile" turn={-0.6} f={f} />
						<Hero x={1250} y={700} s={1.4} pose={P_HERO} expr="smile" f={f} />
						<Hero x={1600} y={700} s={1.4} pose={P_HERO} expr="smile" turn={0.6} f={f} />
						<Hero x={1000} y={1060} s={0.9} pose={walk(t)} expr="smile" turn={0.5} f={f} />
						<Hero x={1400} y={1060} s={0.9} pose={run(t)} expr="determined" turn={0.5} f={f} wind={1} />
						<Hero x={1750} y={1060} s={0.9} pose={P_SIT} expr="content" f={f} />
					</g>
				) : page === 1 ? (
					<g>
						{EX.map((e, i) => (
							<g key={e}>
								<Hero x={170 + (i % 8) * 225} y={260 + Math.floor(i / 8) * 520} s={1.8} headOnly expr={e} f={f} />
								<text x={170 + (i % 8) * 225} y={430 + Math.floor(i / 8) * 520} textAnchor="middle" fontSize={34} fontFamily="Fredoka" fill="#333">{e}</text>
							</g>
						))}
					</g>
				) : page === 2 ? (
					<g>
						{[P_POINT, P_THINK, P_SHRUG, P_LOOKUP, P_EXPLAIN, P_CHEER].map((p, i) => (
							<Hero key={i} x={200 + i * 300} y={900} s={1.6} pose={p} expr={(['talk', 'think', 'shock', 'nervous', 'smile', 'grin'] as HExpr[])[i]} f={f} />
						))}
					</g>
				) : page === 4 ? (
					<g>
						{[
							<S.Bedroom key={0} f={f} dialActive="2" />,
							<S.Kitchen key={1} f={f} />,
							<S.Bathroom key={2} f={f} />,
							<S.Gym key={3} f={f} />,
							<S.Street key={4} f={f} scroll={f * 5} />,
							<S.Park key={5} f={f} />,
							<g key={6}><S.SkyCycle t={6 + (f % 100) * 0.2} f={f} /><S.Skyline t={6 + (f % 100) * 0.2} trails={1} f={f} /></g>,
							<S.HostBG key={7} f={f} />,
							<g key={8}><S.Room f={f} /><S.Bunting f={f} /><g transform="translate(960,780)"><S.Table cloth="#ff9fb2" /></g></g>,
						].map((el, i) => (
							<g key={i} transform={`translate(${(i % 3) * 640},${Math.floor(i / 3) * 360}) scale(0.3333)`}>
								<svg x={0} y={0} width={1920} height={1080} viewBox="0 0 1920 1080" overflow="hidden">{el}</svg>
							</g>
						))}
					</g>
				) : page === 5 ? (
					<g>
						{[
							<P.Dial key="a" a={P.dialAngle(3)} active="2" f={f} />,
							<P.AlarmClock key="b" ring={1} f={f} />,
							<P.StickyNote key="c" text={['CHOOSE YOUR', 'SPEED.', 'resets at midnight']} />,
							<P.MilkGlass key="d" rot={30} />,
							<P.Plate key="e" food="burger" />,
							<P.Fly key="f" wing={f} eyesGlow={1} s={2} />,
							<P.Bus key="g" s={0.5} f={f} />,
							<P.Car key="h" s={0.6} broken />,
							<P.Truck key="i" s={0.5} />,
							<P.Bird key="j" f={f} s={2} sing />,
							<P.Whale key="k" s={0.6} f={f} />,
							<P.Speedometer key="l" v={500} />,
							<P.Phone key="m" n={47} lines={['Maya: final!!', 'Grandma: call me']} />,
							<P.GrowPlant key="n" g={0.8} f={f} bloom={1} />,
							<P.IceCream key="o" melt={0.5} />,
							<P.Fountain key="p" f={f} frozen />,
							<P.Dog key="q" f={f} tilt={1} ears={1} />,
							<P.Vending key="r" empty={0.6} s={0.5} />,
							<P.Cake key="s" f={f} />,
							<P.Camera key="t" flash={0.5} />,
							<P.Calendar key="u" label="MON" sub="2x" />,
							<P.JuiceBox key="v" />,
							<P.Ball key="w" kind="soccer" r={50} />,
							<P.Bench key="x" s={0.6} />,
						].map((el, i) => (
							<g key={i} transform={`translate(${160 + (i % 8) * 230},${160 + Math.floor(i / 8) * 340})`}>
								<rect x={-110} y={-150} width={220} height={300} fill="none" stroke="#bbb" />
								{el}
							</g>
						))}
					</g>
				) : page === 6 ? (
					<g>
						<DayCard f={f % 100} day="WEDNESDAY" from="0.5" to="10" dur={200} />
						<Badge f={f} day="WEDNESDAY" sp="10" time="10:15" />
					</g>
				) : (
					<g>
						{[MOM, MAYA, LEO, TEACHER, GRANDMA, KIDBOY, KID_A, KID_B, KID_C, DAD].map((l, i) => (
							<Hero key={i} x={130 + i * 185} y={900} s={1.2} look={l} pose={P_STAND} expr={i % 2 ? 'smile' : 'neutral'} f={f} />
						))}
					</g>
				)}
				<SpeedDefs />
				<PaintDefs />
			</svg>
		</AbsoluteFill>
	);
};
