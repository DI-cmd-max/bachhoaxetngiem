import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {sans, serif, type World} from './theme';

export const ease = Easing.bezier(0.22, 0.7, 0.2, 1);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Film grain, changes every frame. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
			<svg width="100%" height="100%">
				<filter id="grain">
					<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 17} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter="url(#grain)" />
			</svg>
		</AbsoluteFill>
	);
};

/** The microscope field: a round window that pulls into focus. Children draw in a 1000×1000 box. */
export const Eyepiece: React.FC<{accent: string; children: React.ReactNode; cx?: number; r?: number}> = ({accent, children, cx = 1260, r = 430}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const blur = interpolate(frame, [0, 46], [16, 0], {...clamp, easing: ease});
	const scale = interpolate(frame, [0, durationInFrames], [1.07, 1], clamp);
	const ring = interpolate(frame, [0, 40], [0, 1], {...clamp, easing: ease});
	const size = r * 2;
	return (
		<div style={{position: 'absolute', left: cx - r, top: 540 - r, width: size, height: size}}>
			<div style={{position: 'absolute', inset: -120, borderRadius: '50%', background: `radial-gradient(circle, ${accent}33 0%, transparent 62%)`}} />
			<div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', filter: `blur(${blur}px)`}}>
				<div style={{position: 'absolute', inset: 0, transform: `scale(${scale})`}}>
					<svg viewBox="0 0 1000 1000" width={size} height={size} style={{display: 'block'}}>
						{children}
					</svg>
				</div>
				<div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 0 0 120px 40px #000c'}} />
			</div>
			<svg width={size + 40} height={size + 40} style={{position: 'absolute', left: -20, top: -20}}>
				<circle cx={r + 20} cy={r + 20} r={r + 8} fill="none" stroke={accent} strokeOpacity={0.55} strokeWidth={1.5}
					strokeDasharray={Math.PI * 2 * (r + 8)} strokeDashoffset={Math.PI * 2 * (r + 8) * (1 - ring)} />
				<circle cx={r + 20} cy={r + 20} r={r + 16} fill="none" stroke={accent} strokeOpacity={0.18} strokeWidth={1} />
			</svg>
		</div>
	);
};

const Reveal: React.FC<{text: string; start: number; style: React.CSSProperties}> = ({text, start, style}) => {
	const frame = useCurrentFrame();
	const words = text.split(' ');
	return (
		<div style={style}>
			{words.map((w, i) => {
				const t = start + i * 3.2;
				const o = interpolate(frame, [t, t + 16], [0, 1], clamp);
				const y = interpolate(frame, [t, t + 22], [14, 0], {...clamp, easing: ease});
				return <span key={i} style={{display: 'inline-block', opacity: o, transform: `translateY(${y}px)`, marginRight: '0.26em', filter: `blur(${(1 - o) * 6}px)`}}>{w}</span>;
			})}
		</div>
	);
};

/** Left column: world name, title and two lines of the poem. */
export const PoemBlock: React.FC<{world: World; index: number}> = ({world, index}) => {
	const frame = useCurrentFrame();
	const label = interpolate(frame, [12, 34], [0, 1], clamp);
	const line = interpolate(frame, [14, 60], [0, 160], {...clamp, easing: ease});
	return (
		<div style={{position: 'absolute', left: 130, top: 0, bottom: 0, width: 640, display: 'flex', flexDirection: 'column', justifyContent: 'center', color: '#f3f0ea'}}>
			<div style={{fontFamily: sans, fontSize: 24, letterSpacing: '0.32em', textTransform: 'uppercase', color: world.accent, opacity: label, display: 'flex', alignItems: 'center', gap: 18}}>
				<span style={{fontWeight: 600}}>{String(index + 1).padStart(2, '0')}</span>
				<span style={{display: 'inline-block', height: 1, width: line * 0.4, background: world.accent}} />
				<span>{world.name}</span>
			</div>
			<Reveal text={world.title} start={26} style={{fontFamily: serif, fontWeight: 600, fontSize: 92, lineHeight: 1.04, margin: '28px 0 38px', letterSpacing: '-0.01em'}} />
			<Reveal text={world.lines[0]} start={70} style={{fontFamily: serif, fontWeight: 500, fontSize: 46, lineHeight: 1.32, color: '#e9e4dc'}} />
			<Reveal text={world.lines[1]} start={140} style={{fontFamily: serif, fontWeight: 500, fontSize: 46, lineHeight: 1.32, color: '#cfc8bd', marginTop: 22}} />
			<div style={{marginTop: 44, height: 1, width: line, background: `linear-gradient(90deg, ${world.accent}, transparent)`}} />
		</div>
	);
};

export const WorldFrame: React.FC<{world: World; index: number; children: React.ReactNode}> = ({world, index, children}) => (
	<AbsoluteFill style={{background: `radial-gradient(ellipse at 70% 50%, ${world.bg[0]} 0%, ${world.bg[1]} 70%)`}}>
		<Eyepiece accent={world.accent}>{children}</Eyepiece>
		<PoemBlock world={world} index={index} />
		<Grain />
	</AbsoluteFill>
);
