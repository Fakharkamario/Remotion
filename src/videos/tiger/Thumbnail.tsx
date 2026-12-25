// Thumbnail for "What if you were raised by tigers?" (1920x1080 still).
import React, {useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import '@fontsource/luckiest-guy';
import '@fontsource/fredoka/700.css';
import {Person, STAND} from '../lang/kit/Person';
import {PaintDefs, glow} from '../lang/kit/paint';
import {BigText, Grade, FocusLines} from '../lang/kit/Fx';
import {TigerFace, Tiger} from './kit/Tiger';
import {Jungle, Frame} from './kit/Jungle';
import {KID} from './kit/cast';

export const TigerThumb: React.FC = () => {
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
				<g transform="translate(960,540) scale(1.05) translate(-960,-560)">
					<Jungle f={40} tod="dusk" gy={980} trunks shafts />
				</g>
				<FocusLines f={3} amount={0.3} color="#ffe3a1" inner={420} />
				<circle cx={1280} cy={560} r={560} fill={glow('#ffb36b', 0.6)} />
				<g transform="translate(1330,600) scale(5.2)">
					<TigerFace expr="wide" lookX={-0.8} mouth={0.3} />
				</g>
				<g transform="translate(380,1010)">
					<Tiger x={0} y={0} s={0.9} cub expr="happy" mode="sit" />
				</g>
				<Person x={760} y={1420} s={3.0} look={KID} expr="grin" pose={{...STAND, armF: [110, 60], armB: [100, 60]}} rim="#ffe3a1" />
				<BigText x={600} y={170} text="RAISED BY" size={140} color="#fff" rot={-3} />
				<BigText x={600} y={330} text="TIGERS?!" size={200} color="#ffb627" rot={-3} />
				<Grade tint="#ff9a5a" tintA={0.08} vig={0.45} />
				<PaintDefs />
			</svg>
		</AbsoluteFill>
	);
};
