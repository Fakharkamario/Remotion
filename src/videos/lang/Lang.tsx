// "What if you understood every language in the world?" — 1920x1080, 30 fps.
import React, {useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/luckiest-guy';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/noto-sans/700.css';
import '@fontsource/noto-sans-jp/700.css';
import '@fontsource/noto-sans-kr/700.css';
import '@fontsource/noto-sans-sc/700.css';
import '@fontsource/noto-sans-arabic/700.css';
import '@fontsource/noto-sans-devanagari/700.css';
import '@fontsource/noto-sans-thai/700.css';
import {SHOTS, TOTAL_FRAMES, clamp} from './core';
import {PaintDefs} from './kit/paint';
import {ShotFC} from './shared';
import {FONT_SAMPLE} from './fontSample';
import * as A from './shotsA';
import * as B from './shotsB';
import * as C from './shotsC';
import * as D from './shotsD';

export const LANG_FRAMES = TOTAL_FRAMES;

const ALL = {...A, ...B, ...C, ...D} as Record<string, unknown>;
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
	const z = 1 + 0.03 * (f / dur); // gentle push-in so no shot ever holds still
	const fade = (first ? clamp(f / 12) : 1) * (last ? 1 - clamp((f - (dur - 40)) / 36) : 1);
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{display: 'block'}}>
				<g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
					<Shot f={f} />
				</g>
				{fade < 1 ? <rect width={1920} height={1080} fill="#000" opacity={1 - fade} /> : null}
				<PaintDefs />
			</svg>
		</AbsoluteFill>
	);
};

export const Lang: React.FC<{mix?: boolean}> = ({mix = true}) => {
	const [handle] = useState(() => delayRender('fonts'));
	useState(() => {
		const fams = ['Noto Sans', 'Noto Sans JP', 'Noto Sans KR', 'Noto Sans SC', 'Noto Sans Arabic', 'Noto Sans Devanagari', 'Noto Sans Thai'];
		Promise.all([
			document.fonts.load('40px "Luckiest Guy"'),
			document.fonts.load('700 40px Fredoka'),
			document.fonts.load('500 40px Fredoka'),
			...fams.map((fm) => document.fonts.load(`700 40px "${fm}"`, FONT_SAMPLE)),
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
			{mix ? <Audio src={staticFile('lang/mix.wav')} /> : <Audio src={staticFile('lang/voice.wav')} />}
		</AbsoluteFill>
	);
};
