// Thumbnail for "What if you understood every language?" (1920x1080 still).
import React, {useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import '@fontsource/luckiest-guy';
import '@fontsource/fredoka/700.css';
import '@fontsource/noto-sans/700.css';
import '@fontsource/noto-sans-jp/700.css';
import '@fontsource/noto-sans-kr/700.css';
import '@fontsource/noto-sans-sc/700.css';
import '@fontsource/noto-sans-arabic/700.css';
import '@fontsource/noto-sans-devanagari/700.css';
import '@fontsource/noto-sans-thai/700.css';
import {Person, STAND} from './kit/Person';
import {PaintDefs, glow} from './kit/paint';
import {Globe, Cat} from './kit/Props';
import {Space} from './kit/Scenes';
import {BigText, Label, Grade, FocusLines} from './kit/Fx';
import {YOU} from './kit/cast';
import {MiniBubble} from './shared';
import {FONT_SAMPLE} from './fontSample';

const B = [
	['こんにちは', 300, 230, -8],
	['¡Hola!', 260, 520, 6],
	['مرحبا', 420, 760, -4],
	['नमस्ते', 600, 400, 5],
	['안녕하세요', 1430, 250, 6],
	['Bonjour!', 1640, 470, -6],
	['你好', 1560, 720, 4],
	['Привет', 1320, 860, -5],
] as const;

export const LangThumb: React.FC = () => {
	const [h] = useState(() => delayRender('fonts'));
	useState(() => {
		const fams = ['Noto Sans', 'Noto Sans JP', 'Noto Sans KR', 'Noto Sans SC', 'Noto Sans Arabic', 'Noto Sans Devanagari'];
		Promise.all([document.fonts.load('40px "Luckiest Guy"'), ...fams.map((fm) => document.fonts.load(`700 40px "${fm}"`, FONT_SAMPLE))]).then(
			() => continueRender(h),
			() => continueRender(h),
		);
		return 0;
	});
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1920 1080" width="100%" height="100%">
				<Space f={20} />
				<FocusLines f={3} amount={0.35} color="#ffe3a1" inner={380} />
				<g transform="translate(960,1500)">
					<Globe r={760} rot={140} glowA={0.6} />
				</g>
				<circle cx={960} cy={500} r={430} fill={glow('#ffd36b', 0.55)} />
				<Person x={960} y={1300} s={3.1} look={YOU} expr="shock" pose={STAND} rim="#ffe3a1" />
				{B.map(([t, x, y, r]) => (
					<MiniBubble key={t} x={x} y={y} text={t} size={64} rot={r} c={['#fffdf8', '#fff3c0', '#d8f1ff', '#ffe0ec'][Math.round(x) % 4]} />
				))}
				<g transform="translate(1720,1080) scale(-1,1)">
					<Cat s={1.2} expr="smug" mouth={0.6} />
				</g>
				<BigText x={960} y={140} text="EVERY LANGUAGE?!" size={150} color="#ffd23f" rot={-2} />
				<Label x={700} y={620} text="YOU" color="#5fe04a" size={80} />
				<Grade tint="#ffb35a" tintA={0.05} vig={0.45} />
				<PaintDefs />
			</svg>
		</AbsoluteFill>
	);
};
