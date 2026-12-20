import React from 'react';
import {Audio, staticFile} from 'remotion';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {arts} from './art';
import {WorldFrame} from './common';
import {Intro, Outro} from './Bookends';
import {FADE, INTRO, OUTRO, WORLD, worlds} from './theme';

export const WorldScene: React.FC<{index: number}> = ({index}) => {
	const Art = arts[index];
	return <WorldFrame world={worlds[index]} index={index}><Art /></WorldFrame>;
};

const t = () => <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: FADE})} />;

export const Film: React.FC<{withSound?: boolean}> = ({withSound = true}) => (
	<>
		<TransitionSeries>
			<TransitionSeries.Sequence name="Mở đầu" durationInFrames={INTRO}><Intro /></TransitionSeries.Sequence>
			{worlds.flatMap((w, i) => [
				<React.Fragment key={'t' + i}>{t()}</React.Fragment>,
				<TransitionSeries.Sequence key={w.slug} name={w.name} durationInFrames={WORLD}><WorldScene index={i} /></TransitionSeries.Sequence>,
			])}
			{t()}
			<TransitionSeries.Sequence name="Kết" durationInFrames={OUTRO}><Outro /></TransitionSeries.Sequence>
		</TransitionSeries>
		{withSound && <Audio src={staticFile('ambient.m4a')} />}
	</>
);
