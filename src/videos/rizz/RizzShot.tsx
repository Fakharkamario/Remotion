import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import plan from './felax_line5.json';

export const RIZZ_TEST_FRAMES = 138;
const LINE = [33, 74] as const; // caption on screen
const ease = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.45, 0, 0.2, 1)} as const;

export const Caption: React.FC<{text: string; from: number; to: number}> = ({text, from, to}) => {
	const f = useCurrentFrame();
	if (f < from || f >= to) return null;
	return (
		<div style={{position: 'absolute', left: 90, right: 90, top: 1440, textAlign: 'center', fontFamily: '"Liberation Sans", Arial, sans-serif', fontWeight: 700, fontSize: 66, lineHeight: 1.18, color: '#ffff00', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 4px 0 rgba(0,0,0,.55)'}}>
			{text}
		</div>
	);
};

export const RizzTest: React.FC = () => {
	const f = useCurrentFrame();
	const push = interpolate(f, [22, 100], [0, 1], ease); // the rizz push-in
	const creep = f / RIZZ_TEST_FRAMES;
	const pose = plan.index[Math.min(plan.index.length - 1, Math.floor(f / 2))];
	const breathe = Math.sin((f / 30) * 1.7);
	const char = 1.2 * (1 + 0.012 * creep + 0.13 * push);
	return (
		<AbsoluteFill style={{backgroundColor: '#20140e', overflow: 'hidden'}}>
			<Img src={staticFile('rizz/cafe_felax.jpg')} style={{position: 'absolute', left: -108, top: -192, width: 1296, height: 2304, transformOrigin: '50% 40%', transform: `translateX(${-14 * push}px) scale(${1 + 0.004 * creep + 0.045 * push})`, filter: `blur(${7 + 9 * push}px) saturate(${1 - 0.12 * push}) brightness(${1.02 - 0.07 * push})`}} />
			<div style={{position: 'absolute', left: 545, top: 860, width: 0, height: 0, transform: `scale(${char}) rotate(${0.25 * Math.sin((f / 30) * 0.9)}deg)`}}>
				<Img src={staticFile(`rizz/felax34/${pose}.webp`)} style={{position: 'absolute', left: -650, top: -320 + breathe * 1.1, width: 1400, height: 1240, maxWidth: 'none'}} />
			</div>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(20,6,0,.62) 100%)', opacity: 0.35 + 0.35 * push}} />
			<Caption text="Did you eat today?" from={LINE[0]} to={LINE[1]} />
			<Audio src={staticFile('rizz/test_mix.wav')} />
		</AbsoluteFill>
	);
};
