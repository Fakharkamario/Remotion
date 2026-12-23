// "What if you were born wearing a 1,000-pound weight?" — 1920x1080, 30 fps.
import React, {useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/luckiest-guy';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/700.css';
import {SHOTS, TOTAL_FRAMES, clamp} from './core';
import {PaintDefs} from '../lang/kit/paint';
import {SpeedDefs} from '../speed/shared';
import {ShotFC} from './kit/fx';
import * as A from './shotsA';
import * as B from './shotsB';
import * as C from './shotsC';
import * as D from './shotsD';
import * as E from './shotsE';
import * as F from './shotsF';

export const HEAVY_FRAMES = TOTAL_FRAMES;

const ALL = {...A, ...B, ...C, ...D, ...E, ...F} as Record<string, unknown>;
const toName = (id: string) => id.charAt(0).toUpperCase() + id.slice(1);

const Missing: ShotFC = ({f}) => (
	<g>
		<rect width={1920} height={1080} fill="#333" />
		<text x={960} y={540} textAnchor="middle" fontSize={80} fill="#fff">
			{f}
		</text>
	</g>
);

const ShotFrame: React.FC<{C: ShotFC; dur: number; first: boolean; last: boolean}> = ({C: Shot, dur, first, last}) => {
	const f = useCurrentFrame();
	// slow push-in plus a tiny punch on every cut
	const z = 1.004 + 0.03 * (f / dur) + 0.035 * Math.exp(-f / 3.5);
	const fade = (first ? clamp(f / 12) : 1) * (last ? 1 - clamp((f - (dur - 40)) / 36) : 1);
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{display: 'block'}}>
				<g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
					<Shot f={f} />
				</g>
				{fade < 1 ? <rect width={1920} height={1080} fill="#000" opacity={1 - fade} /> : null}
				<SpeedDefs />
				<PaintDefs />
			</svg>
		</AbsoluteFill>
	);
};

export const Heavy: React.FC<{mix?: boolean}> = ({mix = true}) => {
	const [handle] = useState(() => delayRender('fonts'));
	useState(() => {
		Promise.all([
			document.fonts.load('40px "Luckiest Guy"'),
			document.fonts.load('700 40px Fredoka'),
			document.fonts.load('500 40px Fredoka'),
		]).then(
			() => continueRender(handle),
			() => continueRender(handle),
		);
		return 0;
	});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SHOTS.map((s, i) => {
				const C = (ALL[toName(s.id)] as ShotFC) ?? Missing;
				return (
					<Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
						<ShotFrame C={C} dur={s.dur} first={i === 0} last={i === SHOTS.length - 1} />
					</Sequence>
				);
			})}
			{mix ? <Audio src={staticFile('heavy/mix.wav')} /> : <Audio src={staticFile('heavy/voice.wav')} />}
		</AbsoluteFill>
	);
};
