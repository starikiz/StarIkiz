// Oturma odası — ön katman: bulanık ön plan objeleri + havadaki ışık (hüzme, toz, lamba halesi).
import React from 'react';
import type {TimeOfDay} from '../contracts';
import {seeded, shade} from '../../characters/shared';
import {BASE, L, Pal, floorYAt, hash, mix, px, PXM, tones} from './geo';
import {CEILING_LAMP, LAMP} from './back';

type Pt = {x: number; y: number};

// güneş: pencereden sola-aşağı ve kameraya doğru (1 m düşüşte 0.85 m öne, 0.5 m sola)
const SUN = {fwd: 0.85, left: 0.5};
const sunFloor = (xw: number, yw: number): Pt => {
  const h = (BASE - yw) / PXM;
  const d = SUN.fwd * h;
  const x = xw - SUN.left * h * PXM;
  return {x: px(x, d), y: floorYAt(d)};
};
/** pencere ışığının zemindeki lekesi (4 köşe) */
export const SUN_PATCH = (() => {
  const w = L.window;
  return [sunFloor(w.x0, w.y0), sunFloor(w.x1, w.y0), sunFloor(w.x1, w.y1), sunFloor(w.x0, w.y1)];
})();
const lerp = (a: Pt, b: Pt, t: number): Pt => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});

/** zemindeki güneş lekesi — arka katmana çizilir (karakterlerin altında kalır) */
export const SunPatch: React.FC<{u: string; time: TimeOfDay; glow: number}> = ({u, time, glow}) => {
  if (time === 'evening' || time === 'night') return null;
  const w = L.window;
  const midX = (w.x0 + w.x1) / 2;
  const [a, b, c, d] = SUN_PATCH;
  const pane = (t0: number, t1: number) => {
    // pencere kanatları (orta kayıt gölgesi)
    const A = lerp(a, b, t0);
    const B = lerp(a, b, t1);
    const C = lerp(d, c, t1);
    const D = lerp(d, c, t0);
    return `M ${A.x} ${A.y} L ${B.x} ${B.y} L ${C.x} ${C.y} L ${D.x} ${D.y} Z`;
  };
  const m = (midX - 14 - w.x0) / (w.x1 - w.x0);
  const m2 = (midX + 14 - w.x0) / (w.x1 - w.x0);
  return (
    <g style={{mixBlendMode: 'screen'}} opacity={glow * (time === 'morning' ? 0.8 : 1)}>
      <g filter={`url(#${u}soft)`}>
        <path d={pane(0.05, m)} fill="#FFE9BF" opacity={0.75} />
        <path d={pane(m2, 0.95)} fill="#FFE9BF" opacity={0.75} />
      </g>
    </g>
  );
};

/** duvardaki lamba ışık havuzları — arka katman (karakterin arkasında) */
export const WallLight: React.FC<{u: string; time: TimeOfDay; glow: number; frame: number; seed: number}> = ({u, time, glow, frame, seed}) => {
  const eve = time === 'evening' || time === 'night';
  if (!eve) return null;
  const fl = 1 + 0.03 * seeded(frame, seed + 2, 2.3);
  const g = glow * fl;
  return (
    <g>
      <defs>
        <radialGradient id={`${u}lampW`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD08A" stopOpacity={0.75} />
          <stop offset="0.35" stopColor="#FFC46E" stopOpacity={0.35} />
          <stop offset="1" stopColor="#FFB45A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${u}dark`} gradientUnits="userSpaceOnUse" cx={1350} cy={1150} r={1500}>
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.4" stopColor="#E6D6CA" />
          <stop offset="1" stopColor="#5A4450" />
        </radialGradient>
        <linearGradient id={`${u}cone`} gradientUnits="userSpaceOnUse" x1={0} y1={CEILING_LAMP.y + 20} x2={0} y2={-80}>
          <stop offset="0" stopColor="#FFE1A8" stopOpacity={0.7} />
          <stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${u}ceilW`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE1A8" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* lambalardan uzak köşeler kararır (ortam ışığı düşük) */}
      <rect x={-50} y={-50} width={2500} height={2500} fill={`url(#${u}dark)`} style={{mixBlendMode: 'multiply'}} />
      <g style={{mixBlendMode: 'screen'}}>
        {/* abajurun yukarı ve aşağı açılan ışığı */}
        <ellipse cx={LAMP.x} cy={LAMP.shadeTop - 90} rx={300} ry={460} fill={`url(#${u}lampW)`} opacity={1 * g} />
        <ellipse cx={LAMP.x - 60} cy={LAMP.shadeBot + 200} rx={640} ry={480} fill={`url(#${u}lampW)`} opacity={0.85 * g} />
        {/* avizenin yukarı açılan konisi (kaplardan tavana) */}
        <path
          d={`M ${CEILING_LAMP.x - 150} ${CEILING_LAMP.y + 30} L ${CEILING_LAMP.x + 150} ${CEILING_LAMP.y + 30} L ${CEILING_LAMP.x + 560} -60 L ${CEILING_LAMP.x - 560} -60 Z`}
          fill={`url(#${u}cone)`}
          filter={`url(#${u}beamblur)`}
          opacity={0.75 * g}
        />
        {/* tavan avizesi: tavanda ve üst duvarda geniş havuz */}
        <ellipse cx={CEILING_LAMP.x} cy={420} rx={900} ry={480} fill={`url(#${u}ceilW)`} opacity={0.6 * g} />
        {/* zeminde avize havuzu */}
        <ellipse cx={CEILING_LAMP.x} cy={1960} rx={760} ry={200} fill={`url(#${u}ceilW)`} opacity={0.5 * g} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- ön plan objeleri (bulanık, gölgede)
const FgPlant: React.FC<{pal: Pal; frame: number; seed: number}> = ({pal, frame, seed}) => {
  const lf = tones(mix(pal.leaf, '#1C2A24', 0.35));
  const leaves: [number, number, number, number][] = [
    [120, 1980, -40, 1.5], [60, 1840, -15, 1.35], [220, 1900, 25, 1.4], [-20, 1760, -60, 1.25], [170, 1720, 5, 1.2], [300, 2040, 50, 1.3], [0, 2100, -80, 1.4],
  ];
  return (
    <g>
      {leaves.map(([x, y, r, s], i) => {
        const a = r + seeded(frame, seed + 20 + i, 0.4) * 2;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            {/* deve tabanı yaprağı: yarıklı */}
            <path d="M 0 0 Q 90 -40 100 -150 Q 70 -250 0 -260 Q -70 -250 -100 -150 Q -90 -40 0 0 Z" fill={lf.b} />
            <path d="M 0 0 Q -90 -40 -100 -150 Q -70 -250 0 -260 Q -40 -200 -30 -100 Q -20 -40 0 0 Z" fill={lf.s} />
            <path d="M 30 -60 Q 70 -100 84 -170" stroke={lf.t} strokeWidth={8} fill="none" opacity={0.7} />
            {[-1, 1].map((sd) =>
              [0.3, 0.55, 0.78].map((t) => (
                <path key={`${sd}${t}`} d={`M ${sd * 104 * Math.sin(t * Math.PI) * 0.95} ${-260 * t + 10} L ${sd * 30} ${-260 * t + 24}`} stroke={shade(lf.b, 0.6)} strokeWidth={9} strokeLinecap="round" />
              )),
            )}
            <path d="M 0 0 L 0 -250" stroke={shade(lf.b, 0.3)} strokeWidth={5} />
          </g>
        );
      })}
      <path d="M -60 2400 L 60 2140 L 330 2140 L 380 2400 Z" fill={shade(pal.pot, 0.45)} />
      <rect x={40} y={2120} width={310} height={40} rx={12} fill={shade(pal.pot, 0.35)} />
    </g>
  );
};

const FgArmchair: React.FC<{pal: Pal}> = ({pal}) => {
  const so = tones(mix(pal.sofa, '#14201F', 0.3));
  return (
    <g>
      {/* berjerin sırtı (arkada) */}
      <path d="M 2230 2400 L 2240 1640 Q 2250 1580 2330 1576 L 2460 1572 L 2460 2400 Z" fill={so.s} />
      <path d="M 2240 1640 Q 2250 1580 2330 1576 L 2460 1572 L 2460 1610 L 2340 1614 Q 2276 1618 2268 1680 Z" fill={so.b} />
      {/* kol: yuvarlak rulo + ön yüz */}
      <path d="M 1996 2400 L 2004 1880 L 2300 1870 L 2310 2400 Z" fill={so.b} />
      <path d="M 1996 2400 L 2004 1880 L 2040 1900 L 2036 2400 Z" fill={so.s} />
      <path d="M 2004 1880 Q 2000 1806 2080 1800 L 2290 1794 Q 2350 1800 2346 1860 Q 2340 1910 2290 1912 L 2070 1920 Q 2008 1922 2004 1880 Z" fill={so.b} />
      <path d="M 2030 1820 Q 2070 1800 2290 1796 Q 2340 1800 2344 1840 L 2300 1826 Q 2160 1820 2040 1840 Z" fill={so.t} />
      <ellipse cx={2052} cy={1866} rx={38} ry={44} fill={so.s} />
      <ellipse cx={2056} cy={1862} rx={24} ry={28} fill={so.b} />
      {/* kol örtüsü (dantel) */}
      <path d="M 2110 1798 L 2290 1794 Q 2330 1840 2300 1900 Q 2200 1924 2120 1906 Q 2090 1850 2110 1798 Z" fill={mix(pal.lace, '#2B2A2A', 0.18)} />
      {[2140, 2180, 2220, 2260].map((x, i) => (
        <circle key={x} cx={x} cy={1902 + (i % 2) * 6} r={7} fill={shade(pal.lace, 0.35)} />
      ))}
    </g>
  );
};

const FgCoffeeTable: React.FC<{pal: Pal}> = ({pal}) => {
  const wd = tones(mix(pal.walnut, '#1A120E', 0.25));
  return (
    <g>
      <path d="M 560 2400 L 600 2090 Q 610 2060 650 2058 L 1690 2058 Q 1730 2060 1738 2090 L 1780 2400 Z" fill={wd.b} />
      <path d="M 600 2090 Q 610 2060 650 2058 L 1690 2058 Q 1730 2060 1738 2090 L 1742 2110 L 596 2110 Z" fill={wd.t} />
      {/* dantel yol örtüsü */}
      <path d="M 900 2058 L 1360 2058 L 1380 2200 Q 1130 2240 880 2200 Z" fill={mix(pal.lace, '#2B2A2A', 0.12)} />
      {[920, 990, 1060, 1130, 1200, 1270, 1340].map((x) => (
        <circle key={x} cx={x} cy={2196 + Math.sin(x) * 4} r={8} fill={shade(pal.lace, 0.32)} />
      ))}
      {/* cam şekerlik */}
      <path d="M 1060 2060 Q 1060 1996 1130 1990 Q 1200 1996 1200 2060 Z" fill={pal.glass} opacity={0.5} />
      <path d="M 1170 2004 Q 1192 2020 1190 2052" stroke="#fff" strokeWidth={6} fill="none" opacity={0.45} />
    </g>
  );
};

export const Foreground: React.FC<{u: string; pal: Pal; frame: number; seed: number}> = ({u, pal, frame, seed}) => (
  <g filter={`url(#${u}fgblur)`}>
    <FgCoffeeTable pal={pal} />
    <FgPlant pal={pal} frame={frame} seed={seed} />
    <FgArmchair pal={pal} />
  </g>
);

// ---------------------------------------------------------------- hava: hüzme + toz zerreleri + hale
export const Atmosphere: React.FC<{u: string; time: TimeOfDay; frame: number; seed: number; glow: number}> = ({u, time, frame, seed, glow}) => {
  const eve = time === 'evening' || time === 'night';
  const w = L.window;
  const [fa, fb, fc, fd] = SUN_PATCH;
  const wa = {x: w.x0, y: w.y0};
  const wb = {x: w.x1, y: w.y0};
  const wc = {x: w.x1, y: w.y1};
  const wd = {x: w.x0, y: w.y1};
  // hüzme hacmi: pencere ve zemin lekesinin dış zarfı
  const beam = [wa, wb, wc, fc, fd, fa];
  const motes: React.ReactNode[] = [];
  const n = eve ? 18 : 34;
  for (let i = 0; i < n; i++) {
    const t = hash(i, 11 + seed);
    const s = hash(i, 23 + seed);
    const v = hash(i, 37 + seed);
    let p: Pt;
    let edge = 1;
    if (eve) {
      // abajurun üstündeki sıcak havada
      p = {x: LAMP.x - 200 + s * 380, y: LAMP.shadeTop - 200 + t * 460};
      edge = 1 - Math.min(1, Math.hypot(s - 0.5, t - 0.5) * 1.6);
    } else {
      // pencere noktası W(u,v) → zemindeki karşılığı F(u,v); toz yalnızca bu ışın hacminde
      const u0 = 0.08 + s * 0.84;
      const v0 = 0.08 + v * 0.84;
      const W0 = {x: w.x0 + u0 * (w.x1 - w.x0), y: w.y0 + v0 * (w.y1 - w.y0)};
      const F0 = lerp(lerp(fa, fb, u0), lerp(fd, fc, u0), v0);
      p = lerp(W0, F0, 0.1 + t * 0.75);
      edge = 1 - Math.min(1, Math.max(Math.abs(u0 - 0.5), Math.abs(v0 - 0.5)) * 2);
    }
    const sp = 0.4 + hash(i, 5) * 0.6;
    const x = p.x + Math.sin(frame * 0.018 * sp + i * 1.7 + seed) * 14 + seeded(frame, i + seed, 0.3) * 5;
    const y = p.y + Math.cos(frame * 0.013 * sp + i * 2.3) * 10 - ((frame * 0.25 * sp) % 30);
    const r = 1.5 + hash(i, 9) * 1.5;
    const tw = 0.6 + 0.4 * Math.max(0, Math.sin(frame * 0.05 * sp + i * 3.1));
    const op = (0.25 + 0.25 * edge) * tw * glow * (0.35 + 0.65 * edge);
    motes.push(<circle key={i} cx={x} cy={y} r={r} fill={eve ? '#FFE3AE' : '#FFF8E6'} opacity={op} />);
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${u}beam`} gradientUnits="userSpaceOnUse" x1={(w.x0 + w.x1) / 2} y1={w.y0} x2={(fa.x + fc.x) / 2} y2={(fa.y + fc.y) / 2}>
          <stop offset="0" stopColor="#FFF4DA" stopOpacity={0.55} />
          <stop offset="0.6" stopColor="#FFF0CF" stopOpacity={0.26} />
          <stop offset="1" stopColor="#FFF0CF" stopOpacity={0.08} />
        </linearGradient>
        <radialGradient id={`${u}halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE3A8" stopOpacity={0.55} />
          <stop offset="0.4" stopColor="#FFD08A" stopOpacity={0.18} />
          <stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </radialGradient>
      </defs>
      {!eve && (
        <g style={{mixBlendMode: 'screen'}} opacity={glow * (time === 'morning' ? 0.85 : 1)}>
          <path d={`M ${beam.map((q) => `${q.x} ${q.y}`).join(' L ')} Z`} fill={`url(#${u}beam)`} filter={`url(#${u}beamblur)`} />
        </g>
      )}
      {eve && (
        <g style={{mixBlendMode: 'screen'}}>
          <ellipse cx={LAMP.x} cy={(LAMP.shadeTop + LAMP.shadeBot) / 2} rx={260} ry={220} fill={`url(#${u}halo)`} opacity={glow} />
          <ellipse cx={CEILING_LAMP.x} cy={CEILING_LAMP.y + 120} rx={300} ry={220} fill={`url(#${u}halo)`} opacity={glow * 0.8} />
        </g>
      )}
      <g style={{mixBlendMode: 'screen'}}>{motes}</g>
    </g>
  );
};

/** ön plan objelerinin kapladığı alanlar (kadraj planlaması için) */
export const FG_EXTENT = {plant: {x0: -100, x1: 420, y0: 1480}, armchair: {x0: 1990, y0: 1572}, coffeeTable: {x0: 560, x1: 1780, y0: 1984}};
