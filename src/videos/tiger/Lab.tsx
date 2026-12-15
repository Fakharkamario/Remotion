// Test sheet for the tiger kit (not part of the episode).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {PaintDefs} from '../lang/kit/paint';
import {Tiger, TigerFace} from './kit/Tiger';
import {Person, STAND, walkPose} from '../lang/kit/Person';
import {KID, TODDLER, RANGER, RES_F, MOM_V, CROUCH, CRAWL, ARMS_UP} from './kit/cast';
import {Jungle, TallGrass, Frame, FigTree, Den, River, Village, Rain, Mangrove} from './kit/Jungle';
import {Basket, Deer, MangoTree, Croc, Piglet, CameraTrap, Jeep, Hive} from './kit/Wild';
import {Baby} from '../lang/shared';

export const TigerLab: React.FC = () => {
	const f = useCurrentFrame();
	const page = Math.floor(f / 100);
	const t = (f % 100) / 30;
	return (
		<AbsoluteFill style={{background: '#9fc98a'}}>
			<svg viewBox="0 0 1920 1080" width="100%" height="100%">
				{page === 0 ? (
					<g>
						<Tiger x={330} y={420} s={0.8} phase={t} walk={0} expr="calm" />
						<Tiger x={960} y={420} s={0.8} phase={t} walk={1} expr="happy" />
						<Tiger x={1590} y={420} s={0.8} phase={t} run expr="angry" mouth={0.6} />
						<Tiger x={330} y={900} s={0.8} crouch={1} expr="calm" />
						<Tiger x={960} y={900} s={0.8} mode="sit" expr="soft" />
						<Tiger x={1590} y={900} s={0.8} mode="lie" expr="sleep" />
					</g>
				) : page === 1 ? (
					<g>
						<g transform="translate(300,300) scale(1.1)"><TigerFace expr="calm" /></g>
						<g transform="translate(960,300) scale(1.1)"><TigerFace expr="happy" /></g>
						<g transform="translate(1620,300) scale(1.1)"><TigerFace expr="angry" mouth={0.9} notch /></g>
						<g transform="translate(300,800) scale(1.1)"><TigerFace expr="soft" cub /></g>
						<g transform="translate(960,800) scale(1.1)"><TigerFace expr="wide" tongue={0.8} /></g>
						<g transform="translate(1620,800) scale(1.1)"><TigerFace expr="sad" gray={1} /></g>
					</g>
				) : page === 3 ? (
					<g>
						<Jungle f={f} />
						<Tiger x={600} y={940} s={1} phase={t} walk={1} expr="calm" />
						<Person x={1000} y={940} s={0.9} look={KID} expr="grin" pose={STAND} />
						<Person x={1250} y={940} s={0.9} look={KID} expr="determined" pose={CROUCH} />
						<Person x={1500} y={940} s={0.7} look={TODDLER} expr="happy" pose={CRAWL(t)} />
						<Person x={1750} y={940} s={0.9} look={KID} expr="scream" pose={ARMS_UP} />
						<Tiger x={250} y={1000} s={0.8} cub phase={t} walk={1} expr="happy" />
						<TallGrass f={f} y={1080} h={200} />
						<Frame f={f} />
					</g>
				) : page === 4 ? (
					<g>
						<Den f={f} />
						<Tiger x={900} y={900} s={1} mode="lie" expr="soft" />
						<Person x={1300} y={900} s={0.9} look={RANGER} expr="smile" />
						<Person x={1500} y={900} s={0.9} look={RES_F} expr="smile" />
						<Person x={1700} y={900} s={0.9} look={MOM_V} expr="smile" />
						<g transform="translate(300,900)"><Basket><Baby x={0} y={-60} s={0.4} f={f} /></Basket></g>
					</g>
				) : page === 5 ? (
					<g>
						<River f={f} y0={600} />
						<g transform="translate(400,600)"><Croc f={f} /></g>
						<g transform="translate(1200,600)"><Deer f={f} phase={t} walk={1} /></g>
						<g transform="translate(1600,900)"><Piglet f={f} /></g>
						<g transform="translate(400,1000)"><Jeep f={f} s={0.7} /></g>
						<g transform="translate(900,400)"><CameraTrap led /></g>
						<g transform="translate(1500,200)"><Hive f={f} s={0.6} /></g>
					</g>
				) : page === 6 ? (
					<g>
						<Village f={f} />
						<Rain f={f} />
					</g>
				) : page === 7 ? (
					<g>
						<Jungle f={f} tod="night" />
						<g transform="translate(960,1000) scale(0.8)"><FigTree f={f} /></g>
					</g>
				) : page === 8 ? (
					<Mangrove f={f} />
				) : (
					<g>
						<Tiger x={400} y={500} s={1.2} cub phase={t} walk={1} expr="wide" />
						<Tiger x={1100} y={500} s={1.2} cub mode="sit" expr="happy" />
						<Tiger x={500} y={1000} s={1.2} cub crouch={1} expr="angry" />
						<Tiger x={1400} y={1000} s={0.9} notch gray={0.6} phase={t} walk={1} expr="angry" />
					</g>
				)}
				<PaintDefs />
			</svg>
		</AbsoluteFill>
	);
};
