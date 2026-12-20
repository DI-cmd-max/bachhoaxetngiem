import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {clamp, ease, Grain} from './common';
import {sans, serif, serifItalic, worlds} from './theme';

/** Opening: a lens ring draws itself, light dots pull into focus, then the title. */
export const Intro: React.FC = () => {
	const f = useCurrentFrame();
	const ring = interpolate(f, [0, 60], [0, 1], {...clamp, easing: ease});
	const focus = interpolate(f, [10, 80], [18, 0], {...clamp, easing: ease});
	const title = interpolate(f, [55, 90], [0, 1], clamp);
	const sub = interpolate(f, [85, 115], [0, 1], clamp);
	const R = 430, C = 2 * Math.PI * R;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #0c1a26 0%, #020509 70%)'}}>
			<svg width={1920} height={1080} style={{position: 'absolute', filter: `blur(${focus}px)`}}>
				{worlds.map((w, i) => Array.from({length: 9}).map((_, k) => {
					const s = `i${i}-${k}`;
					const a = random(s + 'a') * Math.PI * 2, d = 80 + random(s + 'd') * 330;
					return <circle key={s} cx={960 + Math.cos(a + f * 0.004) * d} cy={540 + Math.sin(a + f * 0.004) * d} r={3 + random(s + 'r') * 7} fill={w.accent} opacity={0.55} />;
				}))}
			</svg>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<circle cx={960} cy={540} r={R} fill="none" stroke="#d9f6ff" strokeOpacity={0.6} strokeWidth={1.5} strokeDasharray={C} strokeDashoffset={C * (1 - ring)} />
				<circle cx={960} cy={540} r={R + 14} fill="none" stroke="#d9f6ff" strokeOpacity={0.15} />
			</svg>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#f3f0ea'}}>
				<div style={{fontFamily: sans, fontSize: 24, letterSpacing: '0.4em', color: '#9fe8f0', opacity: sub, marginBottom: 26}}>LĂNG KÍNH XÉT NGHIỆM</div>
				<div style={{fontFamily: serif, fontWeight: 600, fontSize: 118, lineHeight: 1, opacity: title, transform: `translateY(${(1 - title) * 20}px)`, textShadow: '0 4px 40px #000'}}>Tám thế giới</div>
				<div style={{fontFamily: serifItalic, fontSize: 84, color: '#cfeff3', opacity: title, marginTop: 8, textShadow: '0 4px 40px #000'}}>dưới thấu kính</div>
			</AbsoluteFill>
			<Grain />
		</AbsoluteFill>
	);
};

/** Ending: the eight colours gather into one point of light, then the closing line. */
export const Outro: React.FC = () => {
	const f = useCurrentFrame();
	const gather = interpolate(f, [0, 90], [0, 1], {...clamp, easing: ease});
	const glow = interpolate(f, [70, 110], [0, 1], clamp);
	const line1 = interpolate(f, [95, 130], [0, 1], clamp);
	const line2 = interpolate(f, [140, 175], [0, 1], clamp);
	const out = interpolate(f, [215, 240], [1, 0], clamp);
	return (
		<AbsoluteFill style={{background: '#020509', opacity: out}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{worlds.map((w, i) => {
					const a = (i / worlds.length) * Math.PI * 2 - Math.PI / 2 + f * 0.01;
					const d = 300 * (1 - gather);
					return <circle key={w.slug} cx={960 + Math.cos(a) * d} cy={360 + Math.sin(a) * d} r={16} fill={w.accent} opacity={1 - glow * 0.7} />;
				})}
				<circle cx={960} cy={360} r={10 + glow * 30} fill="#fff8e6" opacity={glow} />
				<defs><radialGradient id="halo"><stop offset="0" stopColor="#fff8e6" stopOpacity={0.5} /><stop offset="1" stopColor="#fff8e6" stopOpacity={0} /></radialGradient></defs>
				<circle cx={960} cy={360} r={80 + glow * 160} fill="url(#halo)" opacity={glow} />
			</svg>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 250, textAlign: 'center', color: '#f3f0ea'}}>
				<div style={{fontFamily: serif, fontWeight: 500, fontSize: 64, lineHeight: 1.3, maxWidth: 1400, opacity: line1, transform: `translateY(${(1 - line1) * 16}px)`}}>
					Sau mỗi ống máu là một con người<br />và một gia đình đang chờ.
				</div>
				<div style={{fontFamily: sans, fontSize: 26, letterSpacing: '0.3em', color: '#9fe8f0', marginTop: 46, opacity: line2}}>BÁCH HOÁ XÉT NGHIỆM</div>
			</AbsoluteFill>
			<Grain />
		</AbsoluteFill>
	);
};
