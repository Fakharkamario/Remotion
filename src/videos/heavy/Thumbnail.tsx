// Thumbnail for "What if you were born wearing 1,000 pounds?" (1920x1080 still).
import React, {useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import '@fontsource/luckiest-guy';
import '@fontsource/fredoka/700.css';
import {PaintDefs, glow} from '../lang/kit/paint';
import {BigText, FocusLines, Grade} from '../lang/kit/Fx';
import {SpeedDefs} from '../speed/shared';
import {P_ARMSUP} from '../speed/kit/Hero';
import {LEO, Pal, VBaby} from './kit/You';
import {Cracks, Debris, Dust} from './kit/fx';
import {Seesaw} from './kit/Props';
import {Playground} from './kit/Sets';

export const HeavyThumb: React.FC = () => {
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
				<g transform="translate(960,540) scale(1.12) translate(-960,-560)">
					<Playground f={20} swing={false} />
				</g>
				<FocusLines f={3} amount={0.5} color="#ffffff" inner={520} cx={1250} cy={640} />
				<circle cx={1330} cy={640} r={620} fill={glow('#ffd23f', 0.6)} />
				<Cracks x={1370} y={985} k={1} s={2.6} n={14} hole={false} />
				<g transform="translate(860,1010) scale(1.45)">
					<Seesaw a={16} L={430} />
				</g>
				<Debris f={14} at={0} x={1400} y={940} n={26} c={['#d8bc80', '#ffd23f', '#a5683a']} pow={1.5} size={44} spread={2} />
				<Dust f={9} at={0} x={1400} y={1000} s={3.2} n={16} />
				<g transform="translate(1390,1075) rotate(8)">
					<VBaby f={8} s={2.75} expr="grin" noShadow />
				</g>
				<Pal look={LEO} age={6} x={300} y={640} s={2.6} f={3} rot={-24} pose={P_ARMSUP} expr="shock" noShadow />
				<BigText x={860} y={150} text="BORN WEARING" size={130} color="#fff" rot={-3} />
				<BigText x={830} y={320} text="1,000 LB?!" size={215} color="#ffd23f" rot={-3} />
				<Grade tint="#ff9a5a" tintA={0.05} vig={0.4} />
				<PaintDefs />
			</svg>
		</AbsoluteFill>
	);
};
