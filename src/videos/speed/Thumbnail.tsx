// Thumbnail for "What if you could choose your speed every morning?" (1920x1080 still).
import React, {useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import '@fontsource/luckiest-guy';
import '@fontsource/fredoka/700.css';
import {PaintDefs, glow} from '../lang/kit/paint';
import {BigText, Grade, FocusLines} from '../lang/kit/Fx';
import {Hero, P_ARMSUP} from './kit/Hero';
import {Dial, MilkGlass, MilkStream, dialAngle} from './kit/Props';
import {Bedroom} from './kit/Sets';
import {SpeedDefs} from './shared';

export const SpeedThumb: React.FC = () => {
	const [h] = useState(() => delayRender('fonts'));
	useState(() => {
		Promise.all([document.fonts.load('40px "Luckiest Guy"'), document.fonts.load('700 40px "Fredoka"')]).then(
			() => continueRender(h),
			() => continueRender(h),
		);
		return 0;
	});
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1920 1080" width="100%" height="100%">
				<SpeedDefs />
				<g transform="translate(960,540) scale(1.25) translate(-960,-600)" filter="url(#desatHalf)">
					<Bedroom f={20} dial={false} dawn />
				</g>
				<FocusLines f={3} amount={0.35} color="#ffd0d4" inner={420} />
				<circle cx={1420} cy={560} r={520} fill={glow('#ff4d5a', 0.75)} />
				<g transform="translate(1420,600) scale(3.3) rotate(-6)">
					<Dial a={dialAngle(5)} glowK={1} f={12} active="100" />
				</g>
				<g transform="translate(330,640) scale(2.2) rotate(-10)">
					<g transform="rotate(38)">
						<MilkStream k={1} />
					</g>
					<MilkGlass rot={38} />
				</g>
				<Hero x={720} y={1500} s={3.1} f={10} expr="shock" pose={P_ARMSUP} lookX={0.8} />
				<BigText x={560} y={150} text="CHOOSE YOUR" size={120} color="#fff" rot={-3} />
				<BigText x={600} y={300} text="SPEED?!" size={190} color="#ffb627" rot={-3} />
				<BigText x={1430} y={990} text="100X" size={170} color="#ff4d5a" rot={4} />
				<Grade tint="#ff6a7a" tintA={0.06} vig={0.45} />
				<PaintDefs />
			</svg>
		</AbsoluteFill>
	);
};
