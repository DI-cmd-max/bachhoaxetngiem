import React from 'react';
import {Composition, Folder} from 'remotion';
import {Film, WorldScene} from './Film';
import {Intro, Outro} from './Bookends';
import {FPS, INTRO, OUTRO, totalFrames, WORLD, worlds} from './theme';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="TamTheGioi" component={Film} width={1920} height={1080} fps={FPS} durationInFrames={totalFrames} defaultProps={{withSound: true}} />
		<Folder name="Canh">
			<Composition id="MoDau" component={Intro} width={1920} height={1080} fps={FPS} durationInFrames={INTRO} />
			{worlds.map((w, i) => (
				<Composition key={w.slug} id={'TheGioi-' + w.slug} component={WorldScene} width={1920} height={1080} fps={FPS} durationInFrames={WORLD} defaultProps={{index: i}} />
			))}
			<Composition id="Ket" component={Outro} width={1920} height={1080} fps={FPS} durationInFrames={OUTRO} />
		</Folder>
	</>
);
