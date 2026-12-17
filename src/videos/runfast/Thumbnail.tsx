// YouTube thumbnail (1280x720 output, drawn at 1920x1080).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import '@fontsource/luckiest-guy';
import {cam} from './shots1';
import {Person, runPose} from './kit/Person';
import {YOU, RACER} from './kit/cast';
import {Street} from './kit/Scenes';
import {SportsCar} from './kit/Props';
import {SpeedLines, DustTrail, BigText, Label, Surprise, Sweat} from './kit/Fx';

export const Thumbnail: React.FC = () => (
	<AbsoluteFill>
		<svg viewBox="0 0 1920 1080" width="100%" height="100%">
			<g transform={cam(1000, 700, 1.35)}>
				<Street scroll={2600} />
				<SpeedLines f={40} amount={1} y0={250} y1={1060} speed={100} />
				<SportsCar x={1360} y={900} s={1.15} rot={0} driver={<Person x={0} y={150} s={0.55} look={RACER} headOnly expr="shock" eyeX={-1} />} />
				<DustTrail f={20} x={610} y={1010} every={2} drift={-40} size={1.3} />
				<Person x={720} y={1030} s={1.25} look={YOU} pose={runPose(0.12, 4, 1, 26)} wheel={1.3} expr="smug" />
				<Surprise x={1420} y={650} s={0.9} rot={20} />
				<Sweat x={1470} y={720} s={1.2} />
			</g>
			<Label x={700} y={500} text="100+ MPH" color="#ff4d3a" size={110} />
			<Label x={1450} y={530} text="60 MPH" color="#4dff7a" size={90} />
			<BigText x={960} y={1010} text="FASTER THAN A CAR?!" size={120} color="#ffd23f" />
		</svg>
	</AbsoluteFill>
);
