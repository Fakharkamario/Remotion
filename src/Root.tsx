import React from 'react';
import {Composition} from 'remotion';
import {PlanteaPromo, PROMO_DURATION} from './PlanteaPromo';
import {BridgeShort, BRIDGE_FRAMES} from './videos/molasses/Bridge';
import {CrashShort, CRASH_FRAMES} from './videos/crashtruck/Bridge';
import {OtisShort, OTIS_FRAMES} from './videos/otis/Bridge';

export const RemotionRoot: React.FC = () => {
	return (
		<>
		<Composition
			id="PlanteaPromo"
			component={PlanteaPromo}
			durationInFrames={PROMO_DURATION}
			fps={30}
			width={1920}
			height={1080}
		/>
		<Composition id="MolassesShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="CrashTruckShort" component={CrashShort} durationInFrames={CRASH_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="OtisShort" component={OtisShort} durationInFrames={OTIS_FRAMES} fps={30} width={1080} height={1920} />
		</>
	);
};
