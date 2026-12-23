import React from 'react';
import {Composition} from 'remotion';
import {PlanteaPromo, PROMO_DURATION} from './PlanteaPromo';
import {BridgeShort, BRIDGE_FRAMES} from './videos/molasses/Bridge';
import {RunFast, RUNFAST_FRAMES} from './videos/runfast/RunFast';
import {Thumbnail} from './videos/runfast/Thumbnail';
import {Lang, LANG_FRAMES} from './videos/lang/Lang';
import {LangThumb} from './videos/lang/Thumbnail';
import {TigerLab} from './videos/tiger/Lab';
import {Tigers, TIGER_FRAMES} from './videos/tiger/Tigers';
import {TigerThumb} from './videos/tiger/Thumbnail';
import {SpeedThumb} from './videos/speed/Thumbnail';
import {HeavyThumb} from './videos/heavy/Thumbnail';
import {SpeedLab} from './videos/speed/Lab';
import {Speed, SPEED_FRAMES} from './videos/speed/Speed';
import {Heavy, HEAVY_FRAMES} from './videos/heavy/Heavy';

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
		<Composition id="RaisedByTigers" component={Tigers} durationInFrames={TIGER_FRAMES} fps={30} width={1920} height={1080} defaultProps={{mix: false}} />
		<Composition id="RaisedByTigersThumb" component={TigerThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="BornHeavy" component={Heavy} durationInFrames={HEAVY_FRAMES} fps={30} width={1920} height={1080} defaultProps={{mix: false}} />
		<Composition id="BornHeavyThumb" component={HeavyThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ChooseYourSpeedThumb" component={SpeedThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ChooseYourSpeed" component={Speed} durationInFrames={SPEED_FRAMES} fps={30} width={1920} height={1080} defaultProps={{mix: false}} />
		<Composition id="SpeedLab" component={SpeedLab} durationInFrames={800} fps={30} width={1920} height={1080} />
		<Composition id="TigerLab" component={TigerLab} durationInFrames={1000} fps={30} width={1920} height={1080} />
		</>
	);
};
