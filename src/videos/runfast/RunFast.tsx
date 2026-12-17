// "What if you could run faster than a car?" — 1920x1080, 30 fps.
import React, {useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/luckiest-guy';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/700.css';
import {SHOTS, TOTAL_FRAMES} from './core';
import {Hook, Alarm, Late, Run, Bike, BusShot, CarShot, Facts, Brake, Arrive, Wind, ShotFC} from './shots1';
import {Lunch, PE, Ready, Go, Coach, Viral, Fame, Police, DogShot, Save, Cheer, Night, Twist, Outro} from './shots2';

export const RUNFAST_FRAMES = TOTAL_FRAMES;

const MAP: Record<string, ShotFC> = {
	hook: Hook, alarm: Alarm, late: Late, run: Run, bike: Bike, bus: BusShot, car: CarShot, facts: Facts, brake: Brake,
	arrive: Arrive, wind: Wind, lunch: Lunch, pe: PE, ready: Ready, go: Go, coach: Coach, viral: Viral, fame: Fame,
	police: Police, dog: DogShot, save: Save, cheer: Cheer, night: Night, twist: Twist, outro: Outro,
};

const ShotFrame: React.FC<{C: ShotFC; dur: number}> = ({C, dur}) => {
	const f = useCurrentFrame();
	const z = 1 + 0.035 * (f / dur); // gentle push-in so no shot ever holds still
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{display: 'block'}}>
				<g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
					<C f={f} />
				</g>
			</svg>
		</AbsoluteFill>
	);
};

export const RunFast: React.FC<{mix?: boolean}> = ({mix = true}) => {
	const [handle] = useState(() => delayRender('fonts'));
	useState(() => {
		Promise.all([
			document.fonts.load('40px "Luckiest Guy"'),
			document.fonts.load('700 40px Fredoka'),
			document.fonts.load('500 40px Fredoka'),
		]).then(() => continueRender(handle), () => continueRender(handle));
		return 0;
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SHOTS.map((s) => (
				<Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
					<ShotFrame C={MAP[s.id]} dur={s.dur} />
				</Sequence>
			))}
			{mix ? <Audio src={staticFile('runfast/mix.wav')} /> : <Audio src={staticFile('runfast/voice.wav')} />}
		</AbsoluteFill>
	);
};
