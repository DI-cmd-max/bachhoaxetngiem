import React from 'react';
import {interpolate, random, useCurrentFrame} from 'remotion';
import {clamp, ease} from './common';

const rnd = (seed: string, a = 0, b = 1) => a + random(seed) * (b - a);
const wrap = (v: number, min: number, max: number) => ((((v - min) % (max - min)) + (max - min)) % (max - min)) + min;

/* 1 · Huyết học: red cells drifting like boats */
const RedCell: React.FC<{x: number; y: number; r: number; tilt: number; rot: number; id: string; opacity?: number}> = ({x, y, r, tilt, rot, id, opacity = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(1 ${tilt})`} opacity={opacity}>
		<circle r={r} fill={`url(#${id})`} />
		<circle r={r * 0.42} fill="#ffd2cc" opacity={0.35} />
		<circle r={r} fill="none" stroke="#7a0f18" strokeOpacity={0.5} strokeWidth={r * 0.06} />
	</g>
);
const RbcDefs = () => (
	<defs>
		<radialGradient id="rbc">
			<stop offset="0%" stopColor="#f7b9b2" />
			<stop offset="40%" stopColor="#e8676a" />
			<stop offset="78%" stopColor="#c0252f" />
			<stop offset="100%" stopColor="#8d1320" />
		</radialGradient>
	</defs>
);
export const BloodArt = () => {
	const f = useCurrentFrame();
	const layers = [0, 1, 2];
	return (
		<>
			<RbcDefs />
			<rect width={1000} height={1000} fill="#efd2bd" />
			<rect width={1000} height={1000} fill="#f7e6d8" opacity={0.5} />
			{layers.map((layer) => (
				<g key={layer} style={{filter: layer === 0 ? 'blur(5px)' : layer === 1 ? 'blur(1.2px)' : undefined}}>
					{Array.from({length: layer === 2 ? 34 : 44}).map((_, i) => {
						const s = `b${layer}-${i}`;
						const r = (layer === 0 ? 34 : layer === 1 ? 44 : 56) * rnd(s + 'r', 0.85, 1.15);
						const speed = (layer + 1) * 0.35 * Math.max(0, 1 - f / 260);
						const x = wrap(rnd(s + 'x', -100, 1100) + f * speed, -100, 1100);
						const y = rnd(s + 'y', 0, 1000) + Math.sin(f / 50 + i) * 6;
						return <RedCell key={i} id="rbc" x={x} y={y} r={r} tilt={rnd(s + 't', 0.72, 1)} rot={rnd(s + 'o', 0, 180)} opacity={layer === 0 ? 0.55 : 1} />;
					})}
				</g>
			))}
		</>
	);
};

/* 2 · Sinh hoá: a beam of light through a cuvette that turns amber */
export const ChemistryArt = () => {
	const f = useCurrentFrame();
	const fill = interpolate(f, [30, 170], [0, 1], {...clamp, easing: ease});
	const after = 1 - fill * 0.55;
	const digits = interpolate(f, [120, 200], [0, 0.482], clamp);
	return (
		<>
			<defs>
				<linearGradient id="beam" x1="0" x2="1">
					<stop offset="0" stopColor="#fff6dc" stopOpacity={0} />
					<stop offset="0.3" stopColor="#fff2c8" stopOpacity={0.9} />
					<stop offset="1" stopColor="#fff2c8" stopOpacity={0.9} />
				</linearGradient>
				<linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffd27a" />
					<stop offset="1" stopColor="#e88a1a" />
				</linearGradient>
			</defs>
			<rect width={1000} height={1000} fill="#120a03" />
			{Array.from({length: 14}).map((_, i) => {
				const s = 'm' + i;
				const x = rnd(s + 'x', 60, 940), y = wrap(rnd(s + 'y', 0, 1000) - f * rnd(s + 'v', 0.3, 0.8), -60, 1060);
				const a = f * 0.02 + i;
				const d = rnd(s + 'd', 22, 38);
				return (
					<g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`} opacity={0.35}>
						<line x1={-d} x2={d} stroke="#ffbd70" strokeWidth={3} />
						<line x1={0} y1={0} x2={d * 0.4} y2={d} stroke="#ffbd70" strokeWidth={3} />
						<circle cx={-d} r={9} fill="#ffbd70" />
						<circle cx={d} r={7} fill="#ffe2b3" />
						<circle cx={d * 0.4} cy={d} r={6} fill="#ffd08a" />
					</g>
				);
			})}
			<rect x={0} y={470} width={420} height={60} fill="url(#beam)" />
			<rect x={580} y={470} width={420} height={60} fill="#fff2c8" opacity={0.9 * after} />
			<rect x={580} y={485} width={420} height={30} fill="#ffffff" opacity={0.5 * after} />
			<rect x={420} y={250} width={160} height={520} rx={8} fill="#ffffff" fillOpacity={0.05} stroke="#fff3d6" strokeOpacity={0.6} strokeWidth={3} />
			<rect x={428} y={360 + (1 - fill) * 10} width={144} height={402 - (1 - fill) * 10} rx={4} fill="url(#liquid)" opacity={0.08 + fill * 0.82} />
			<rect x={436} y={260} width={10} height={500} fill="#ffffff" opacity={0.18} />
			<g opacity={interpolate(f, [110, 140], [0, 1], clamp)}>
				<rect x={690} y={620} width={230} height={96} rx={10} fill="#0b0602" stroke="#ffbd70" strokeOpacity={0.6} />
				<text x={805} y={683} textAnchor="middle" fill="#ffd9a0" fontSize={44} fontFamily="monospace">{digits.toFixed(3).replace('.', ',')}</text>
			</g>
		</>
	);
};

/* 3 · Vi sinh: a street of rod-shaped bacteria (false colour, like SEM) */
export const MicrobeArt = () => {
	const f = useCurrentFrame();
	const pan = f * 0.7;
	return (
		<>
			<defs>
				<linearGradient id="rod" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffb3e6" />
					<stop offset="0.45" stopColor="#d9479f" />
					<stop offset="1" stopColor="#5e1250" />
				</linearGradient>
				<radialGradient id="seafloor" cx="0.5" cy="0.4">
					<stop offset="0" stopColor="#2e5a63" />
					<stop offset="1" stopColor="#081c21" />
				</radialGradient>
			</defs>
			<rect width={1000} height={1000} fill="url(#seafloor)" />
			<g transform={`translate(${-pan} 0) scale(${1 + f * 0.0006})`}>
				{Array.from({length: 150}).map((_, i) => {
					const s = 'r' + i;
					const len = rnd(s + 'l', 70, 130), w = rnd(s + 'w', 26, 34);
					const x = rnd(s + 'x', -50, 1250), y = rnd(s + 'y', -40, 1040);
					return (
						<g key={i} transform={`translate(${x} ${y}) rotate(${rnd(s + 'a', 0, 180)})`}>
							<rect x={-len / 2 + 4} y={-w / 2 + 6} width={len} height={w} rx={w / 2} fill="#000" opacity={0.35} />
							<rect x={-len / 2} y={-w / 2} width={len} height={w} rx={w / 2} fill="url(#rod)" />
							<rect x={-len / 2 + w * 0.3} y={-w / 2 + 4} width={len - w * 0.6} height={w * 0.22} rx={w * 0.1} fill="#fff" opacity={0.35} />
						</g>
					);
				})}
			</g>
		</>
	);
};

/* 4 · Ký sinh trùng: an egg in amber, its shell catches light first */
export const ParasiteArt = () => {
	const f = useCurrentFrame();
	const shell = interpolate(f, [10, 70], [0, 1], {...clamp, easing: ease});
	const inner = interpolate(f, [70, 160], [0, 1], {...clamp, easing: ease});
	const sweep = interpolate(f, [40, 200], [-400, 400], clamp);
	return (
		<>
			<defs>
				<radialGradient id="amber" cx="0.45" cy="0.4">
					<stop offset="0" stopColor="#c9952f" />
					<stop offset="0.7" stopColor="#5e3d0c" />
					<stop offset="1" stopColor="#1d1203" />
				</radialGradient>
				<radialGradient id="yolk">
					<stop offset="0" stopColor="#f3d98a" />
					<stop offset="1" stopColor="#9c7424" />
				</radialGradient>
				<clipPath id="egg"><ellipse cx={500} cy={500} rx={300} ry={195} /></clipPath>
			</defs>
			<rect width={1000} height={1000} fill="url(#amber)" />
			{Array.from({length: 40}).map((_, i) => {
				const s = 'd' + i;
				return <circle key={i} cx={wrap(rnd(s + 'x', 0, 1000) + f * rnd(s + 'v', -0.3, 0.3), 0, 1000)} cy={rnd(s + 'y', 0, 1000)} r={rnd(s + 'r', 2, 9)} fill="#ffe6a8" opacity={rnd(s + 'o', 0.08, 0.3)} />;
			})}
			<g transform={`rotate(-14 500 500) translate(0 ${Math.sin(f / 40) * 6})`}>
				<ellipse cx={500} cy={500} rx={300} ry={195} fill="#e9cf8a" opacity={0.25 * shell} />
				<g clipPath="url(#egg)" opacity={inner}>
					{Array.from({length: 14}).map((_, i) => {
						const a = (i / 14) * Math.PI * 2, rr = i % 2 ? 70 : 130;
						const pulse = 1 + Math.sin(f / 18 + i) * 0.04;
						return <circle key={i} cx={500 + Math.cos(a) * rr * 1.2} cy={500 + Math.sin(a) * rr * 0.7} r={58 * pulse} fill="url(#yolk)" stroke="#6f4d10" strokeOpacity={0.5} strokeWidth={3} />;
					})}
					<circle cx={500} cy={500} r={64} fill="url(#yolk)" stroke="#6f4d10" strokeOpacity={0.5} strokeWidth={3} />
					<rect x={500 + sweep} y={250} width={90} height={500} fill="#fff8df" opacity={0.25} transform={`skewX(-20)`} />
				</g>
				<ellipse cx={500} cy={500} rx={300} ry={195} fill="none" stroke="#fff1c2" strokeWidth={26} strokeOpacity={0.85 * shell} />
				<ellipse cx={500} cy={500} rx={288} ry={183} fill="none" stroke="#8a5f14" strokeWidth={6} strokeOpacity={shell} />
			</g>
		</>
	);
};

/* 5 · Miễn dịch: Y-shaped antibodies, one particle docks on a tip */
const Antibody: React.FC<{x: number; y: number; s: number; rot: number; color: string}> = ({x, y, s, rot, color}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={color} strokeLinecap="round" fill="none">
		<path d="M0 90 L0 0 M0 0 L-62 -78 M0 0 L62 -78" strokeWidth={22} />
		<path d="M-14 -4 L-70 -74 M14 -4 L70 -74" strokeWidth={8} stroke="#ffffff" strokeOpacity={0.35} />
		<circle cx={-62} cy={-78} r={14} fill={color} stroke="none" />
		<circle cx={62} cy={-78} r={14} fill={color} stroke="none" />
	</g>
);
export const ImmuneArt = () => {
	const f = useCurrentFrame();
	const sway = (i: number) => Math.sin(f / 38 + i * 1.7) * 5;
	const dock = interpolate(f, [40, 160], [0, 1], {...clamp, easing: ease});
	const th = (sway(0) * Math.PI) / 180;
	const tip = {x: 500 + 1.3 * (62 * Math.cos(th) + 78 * Math.sin(th)), y: 560 + 1.3 * (62 * Math.sin(th) - 78 * Math.cos(th))};
	const px = interpolate(dock, [0, 1], [80, tip.x]), py = interpolate(dock, [0, 1], [760, tip.y]) + Math.sin(dock * 9) * 30 * (1 - dock);
	const flash = interpolate(f, [160, 210], [0, 1], clamp);
	const abs = [
		{x: 500, y: 560, s: 1.3}, {x: 240, y: 300, s: 0.8}, {x: 780, y: 280, s: 0.9}, {x: 210, y: 720, s: 0.75},
		{x: 800, y: 740, s: 0.85}, {x: 520, y: 180, s: 0.6}, {x: 360, y: 880, s: 0.6}, {x: 900, y: 500, s: 0.6},
	];
	return (
		<>
			<defs>
				<radialGradient id="garden" cx="0.5" cy="0.5"><stop offset="0" stopColor="#0d5049" /><stop offset="1" stopColor="#02130f" /></radialGradient>
			</defs>
			<rect width={1000} height={1000} fill="url(#garden)" />
			{Array.from({length: 90}).map((_, i) => {
				const s = 'p' + i;
				const x = wrap(rnd(s + 'x', 0, 1000) + f * rnd(s + 'v', 1, 2.6), -20, 1020);
				const y = rnd(s + 'y', 0, 1000) + Math.sin(f / 30 + i) * 14;
				return <circle key={i} cx={x} cy={y} r={rnd(s + 'r', 2, 6)} fill="#bffff2" opacity={rnd(s + 'o', 0.2, 0.7)} />;
			})}
			{abs.map((a, i) => <Antibody key={i} x={a.x} y={a.y} s={a.s} rot={sway(i)} color={i === 0 ? '#64eed2' : '#2fae98'} />)}
			<circle cx={px} cy={py} r={18} fill="#fff6c2" />
			<circle cx={px} cy={py} r={34} fill="#fff6c2" opacity={0.25} />
			<circle cx={tip.x} cy={tip.y} r={30 + flash * 160} fill="none" stroke="#fff6c2" strokeWidth={4} opacity={(1 - flash) * (f > 160 ? 1 : 0)} />
		</>
	);
};

/* 6 · Đông máu: fibrin threads woven across, red cells caught */
export const ClotArt = () => {
	const f = useCurrentFrame();
	const threads = Array.from({length: 22}).map((_, i) => {
		const s = 't' + i;
		const a = rnd(s + 'a', 0, Math.PI);
		const cx = rnd(s + 'x', 200, 800), cy = rnd(s + 'y', 200, 800);
		return {x1: cx - Math.cos(a) * 700, y1: cy - Math.sin(a) * 700, x2: cx + Math.cos(a) * 700, y2: cy + Math.sin(a) * 700, start: 10 + i * 9, w: rnd(s + 'w', 2, 6)};
	});
	return (
		<>
			<RbcDefs />
			<rect width={1000} height={1000} fill="#0a1d33" />
			{Array.from({length: 16}).map((_, i) => {
				const s = 'c' + i;
				const x = rnd(s + 'x', 80, 920) + Math.min(f, 200) * 0.9 * (1 - Math.min(f, 200) / 400);
				return <RedCell key={i} id="rbc" x={x} y={rnd(s + 'y', 80, 920)} r={rnd(s + 'r', 40, 56)} tilt={rnd(s + 't', 0.7, 1)} rot={rnd(s + 'o', 0, 180)} />;
			})}
			{threads.map((t, i) => {
				const len = 1400;
				const p = interpolate(f, [t.start, t.start + 60], [0, 1], {...clamp, easing: ease});
				return (
					<g key={i}>
						<line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="#bfe6ff" strokeOpacity={0.25} strokeWidth={t.w * 4} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
						<line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="#eaf7ff" strokeWidth={t.w} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
					</g>
				);
			})}
		</>
	);
};

/* 7 · Sinh học phân tử: a turning double helix with A, T, G, C */
const baseColor: Record<string, string> = {A: '#ff9db2', T: '#ffd27a', G: '#7ef0d4', C: '#8fb8ff'};
export const DnaArt = () => {
	const f = useCurrentFrame();
	const pairs = Array.from({length: 26}).map((_, i) => {
		const a = i * 0.48 + f * 0.035;
		const y = 70 + i * 34;
		const z = Math.sin(a);
		const x1 = 500 + Math.cos(a) * 230, x2 = 500 - Math.cos(a) * 230;
		const b = 'ATGC'[Math.floor(rnd('base' + i) * 4)];
		const pair = {A: 'T', T: 'A', G: 'C', C: 'G'}[b] as string;
		return {i, y, z, x1, x2, b, pair};
	});
	const letters = interpolate(f, [90, 150], [0, 1], clamp);
	const sorted = [...pairs].sort((p, q) => p.z - q.z);
	return (
		<>
			<defs>
				<radialGradient id="night" cx="0.5" cy="0.5"><stop offset="0" stopColor="#2a1d5c" /><stop offset="1" stopColor="#07041a" /></radialGradient>
			</defs>
			<rect width={1000} height={1000} fill="url(#night)" />
			<g transform={`rotate(-18 500 500)`}>
				{[0, 1].map((strand) => (
					<path key={strand} fill="none" stroke={strand ? '#8f7cf0' : '#b2a0ff'} strokeWidth={10} strokeLinecap="round" opacity={0.75}
						d={pairs.map((p, k) => `${k ? 'L' : 'M'}${strand ? p.x2 : p.x1} ${p.y}`).join(' ')} />
				))}
				{sorted.map((p) => {
					const depth = (p.z + 1) / 2;
					return (
						<g key={p.i} opacity={0.35 + depth * 0.65}>
							<line x1={p.x1} y1={p.y} x2={(p.x1 + p.x2) / 2} y2={p.y} stroke={baseColor[p.b]} strokeWidth={8} strokeLinecap="round" />
							<line x1={(p.x1 + p.x2) / 2} y1={p.y} x2={p.x2} y2={p.y} stroke={baseColor[p.pair]} strokeWidth={8} strokeLinecap="round" />
							<circle cx={p.x1} cy={p.y} r={13 + depth * 7} fill="#b2a0ff" />
							<circle cx={p.x2} cy={p.y} r={13 + (1 - depth) * 7} fill="#8f7cf0" />
							{p.i % 3 === 0 && Math.abs(p.x1 - p.x2) > 200 && (
								<text x={p.x1 + (p.x1 > p.x2 ? 34 : -34)} y={p.y + 10} textAnchor="middle" fontSize={30} fontFamily="Georgia" fill={baseColor[p.b]} opacity={letters}>{p.b}</text>
							)}
						</g>
					);
				})}
			</g>
		</>
	);
};

/* 8 · Giải phẫu bệnh: H&E garden, zoom in to nuclei and back out */
export const TissueArt = () => {
	const f = useCurrentFrame();
	const zoom = interpolate(f, [0, 110, 200, 270], [0.75, 1.7, 1.7, 0.95], {...clamp, easing: ease});
	const glands = [
		[300, 320], [650, 280], [500, 560], [250, 680], [760, 640], [520, 860], [860, 420], [130, 450],
	];
	return (
		<>
			<defs>
				<radialGradient id="eosin" cx="0.5" cy="0.5"><stop offset="0" stopColor="#f7cde0" /><stop offset="1" stopColor="#e598bf" /></radialGradient>
			</defs>
			<rect width={1000} height={1000} fill="url(#eosin)" />
			<g transform={`translate(500 520) scale(${zoom}) translate(-500 -520)`}>
				{Array.from({length: 120}).map((_, i) => {
					const s = 's' + i;
					return <ellipse key={i} cx={rnd(s + 'x', 0, 1000)} cy={rnd(s + 'y', 0, 1000)} rx={rnd(s + 'a', 8, 16)} ry={4} transform={`rotate(${rnd(s + 'r', 0, 180)} ${rnd(s + 'x', 0, 1000)} ${rnd(s + 'y', 0, 1000)})`} fill="#7b3f9a" opacity={0.55} />;
				})}
				{glands.map(([gx, gy], g) => {
					const n = 18, R = rnd('g' + g, 80, 110);
					return (
						<g key={g}>
							<ellipse cx={gx} cy={gy} rx={R + 26} ry={R * 0.85 + 26} fill="#f0a8cc" />
							<ellipse cx={gx} cy={gy} rx={R - 22} ry={R * 0.85 - 22} fill="#fff1f6" />
							{Array.from({length: n}).map((_, i) => {
								const a = (i / n) * Math.PI * 2;
								return <ellipse key={i} cx={gx + Math.cos(a) * R} cy={gy + Math.sin(a) * R * 0.85} rx={13} ry={9} transform={`rotate(${(a * 180) / Math.PI} ${gx + Math.cos(a) * R} ${gy + Math.sin(a) * R * 0.85})`} fill="#5a2a86" />;
							})}
						</g>
					);
				})}
			</g>
		</>
	);
};

export const arts = [BloodArt, ChemistryArt, MicrobeArt, ParasiteArt, ImmuneArt, ClotArt, DnaArt, TissueArt];
