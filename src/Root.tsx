import React from 'react';
import {Composition} from 'remotion';
import {PlanteaPromo, PROMO_DURATION} from './PlanteaPromo';
import {BridgeShort, BRIDGE_FRAMES} from './videos/molasses/Bridge';
import {RunFast, RUNFAST_FRAMES} from './videos/runfast/RunFast';
import {Thumbnail} from './videos/runfast/Thumbnail';
import {Lang, LANG_FRAMES} from './videos/lang/Lang';
import {LangThumb} from './videos/lang/Thumbnail';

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
		<Composition id="RunFaster" component={RunFast} durationInFrames={RUNFAST_FRAMES} fps={30} width={1920} height={1080} defaultProps={{mix: false}} />
		<Composition id="RunFasterThumb" component={Thumbnail} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="EveryLanguage" component={Lang} durationInFrames={LANG_FRAMES} fps={30} width={1920} height={1080} defaultProps={{mix: false}} />
		<Composition id="EveryLanguageThumb" component={LangThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
		</>
	);
};
