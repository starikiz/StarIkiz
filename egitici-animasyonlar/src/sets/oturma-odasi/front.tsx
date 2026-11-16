// Oturma odası — ön katman: bulanık ön plan objeleri + havadaki ışık (hüzme, toz, lamba halesi).
import React from 'react';
import type {TimeOfDay} from '../contracts';
import {seeded, shade, tint} from '../../characters/shared';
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

/** duvardaki lamba ışık havuzları — arka katman, duvarın hemen üstünde (mobilyanın arkasında) */
export const WallLight: React.FC<{u: string; time: TimeOfDay; glow: number; frame: number; seed: number}> = ({u, time, glow, frame, seed}) => {
  const eve = time === 'evening' || time === 'night';
  if (!eve) return null;
  const fl = 1 + 0.03 * seeded(frame, seed + 2, 2.3);
  const g = glow * fl;
  const cy0 = CEILING_LAMP.y + 60;
  return (
    <g>
      <defs>
        <radialGradient id={`${u}lampW`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD08A" stopOpacity={0.75} />
          <stop offset="0.35" stopColor="#FFC46E" stopOpacity={0.35} />
          <stop offset="1" stopColor="#FFB45A" stopOpacity={0} />
        </radialGradient>
        {/* avize kapları AŞAĞI bakar → ışık aşağıya, yumuşak bir çan (y+60 … y+400) */}
        <radialGradient
          id={`${u}down`}
          gradientUnits="userSpaceOnUse"
          cx={CEILING_LAMP.x}
          cy={cy0 + 140}
          r={400}
          fx={CEILING_LAMP.x}
          fy={cy0 + 10}
          gradientTransform={`translate(${CEILING_LAMP.x} ${cy0}) scale(1.35 1) translate(${-CEILING_LAMP.x} ${-cy0})`}
        >
          <stop offset="0" stopColor="#FFE1A8" stopOpacity={0.6} />
          <stop offset="0.45" stopColor="#FFD08A" stopOpacity={0.2} />
          <stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${u}ceilW`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE1A8" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g style={{mixBlendMode: 'screen'}}>
        {/* abajurun yukarı ve aşağı açılan ışığı (abajur ağzı iki yana açık) */}
        <ellipse cx={LAMP.x} cy={LAMP.shadeTop - 90} rx={300} ry={460} fill={`url(#${u}lampW)`} opacity={0.9 * g} />
        <ellipse cx={LAMP.x - 60} cy={LAMP.shadeBot + 200} rx={560} ry={420} fill={`url(#${u}lampW)`} opacity={0.7 * g} />
        {/* avize: aşağı doğru yumuşak çan + kapların yansıdığı hafif tavan ışığı */}
        <rect x={CEILING_LAMP.x - 700} y={cy0 - 300} width={1400} height={900} fill={`url(#${u}down)`} opacity={0.9 * g} />
        <ellipse cx={CEILING_LAMP.x} cy={300} rx={420} ry={180} fill={`url(#${u}ceilW)`} opacity={0.14 * g} />
      </g>
    </g>
  );
};

/**
 * Akşam ışık havuzları — arka katmanın EN SONUNDA (mobilyanın üstünde, karakterlerin altında).
 * Abajur: duvarda (kolon yüzü + fotoğraf) ve zeminde sıcak havuz; avize: halıda havuz; pencere: radyatör ve önündeki zeminde soğuk mavi.
 */
export const LampPools: React.FC<{u: string; time: TimeOfDay; glow: number; frame: number; seed: number}> = ({u, time, glow, frame, seed}) => {
  const eve = time === 'evening' || time === 'night';
  if (!eve) return null;
  const g = glow * (1 + 0.03 * seeded(frame, seed + 2, 2.3));
  const w = L.window;
  return (
    <g>
      <defs>
        <radialGradient id={`${u}pool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD08A" stopOpacity={0.9} />
          <stop offset="0.45" stopColor="#FFC46E" stopOpacity={0.4} />
          <stop offset="1" stopColor="#FFB45A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${u}cool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#4A5A86" stopOpacity={1} />
          <stop offset="0.6" stopColor="#4A5A86" stopOpacity={0.55} />
          <stop offset="1" stopColor="#4A5A86" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* pencereden soğuk (alacakaranlık) yayılma: radyatör + önündeki zemin */}
      <g opacity={0.14}>
        <ellipse cx={(w.x0 + w.x1) / 2} cy={(L.radiator.y0 + L.radiator.y1) / 2 + 20} rx={300} ry={230} fill={`url(#${u}cool)`} />
        <ellipse cx={(w.x0 + w.x1) / 2 - 40} cy={floorYAt(0.9)} rx={420} ry={120} fill={`url(#${u}cool)`} />
      </g>
      <g style={{mixBlendMode: 'screen'}}>
        {/* duvar: kolon yüzü ve fotoğraf #FFD08A alır */}
        <ellipse cx={LAMP.x} cy={LAMP.shadeTop - 120} rx={380} ry={420} fill={`url(#${u}pool)`} opacity={0.5 * g} />
        {/* zemin: abajurun altı */}
        <ellipse cx={LAMP.x - 80} cy={1840} rx={520} ry={110} fill={`url(#${u}pool)`} opacity={0.45 * g} />
        {/* halı: avizenin altı */}
        <ellipse cx={CEILING_LAMP.x} cy={1960} rx={600} ry={130} fill={`url(#${u}pool)`} opacity={0.3 * g} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- ön plan objeleri (bulanık, gölgede)
const LACE = '#EDE3CF';
/** perspektifte yatan oval dantel: dış kenarda iri fistolar (bulanıkken de dalgalı okunur), içte delik halkası */
const OvalDoily: React.FC<{cx: number; cy: number; rx: number; ry: number; c: string; under: string}> = ({cx, cy, rx, ry, c, under}) => {
  const n = 16;
  const sc = Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return {x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry};
  });
  const holes = Array.from({length: 12}, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    return {x: cx + Math.cos(a) * rx * 0.68, y: cy + Math.sin(a) * ry * 0.68};
  });
  const r = (rx * Math.PI * 2) / n / 2.1;
  return (
    <g>
      <ellipse cx={cx} cy={cy + ry * 0.12} rx={rx + r * 0.6} ry={ry + r * 0.45} fill={shade(c, 0.12)} />
      {sc.map((q, i) => (
        <ellipse key={i} cx={q.x} cy={q.y} rx={r} ry={r * (ry / rx) * 1.6} fill={q.y > cy ? shade(c, 0.12) : c} />
      ))}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c} />
      {holes.map((q, i) => (
        <ellipse key={'h' + i} cx={q.x} cy={q.y} rx={r * 0.42} ry={r * 0.42 * (ry / rx) * 1.6} fill={under} opacity={0.45} />
      ))}
    </g>
  );
};

/** bulanık deve tabanı — sol alt köşe; yaprakların hepsi x < spots.elifWall.x − 260 (ayaklarını örtmez) */
const FgPlant: React.FC<{pal: Pal; frame: number; seed: number}> = ({pal, frame, seed}) => {
  const lf = tones(mix(pal.leaf, '#1C2A24', 0.35));
  const leaves: [number, number, number, number][] = [
    [0, 1980, -40, 1.5], [-60, 1840, -15, 1.35], [100, 1900, 10, 1.4], [-140, 1760, -60, 1.25], [50, 1740, -5, 1.2], [140, 2060, 10, 1.3], [-120, 2100, -80, 1.4],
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
      <path d="M -180 2400 L -60 2140 L 210 2140 L 260 2400 Z" fill={shade(pal.pot, 0.45)} />
      <rect x={-80} y={2120} width={310} height={40} rx={12} fill={shade(pal.pot, 0.35)} />
    </g>
  );
};

const FgArmchair: React.FC<{u: string; pal: Pal}> = ({u, pal}) => {
  const so = tones(mix(pal.sofa, '#14201F', 0.3));
  const lace = mix(mix(LACE, pal.lace, 0.3), '#D9B98A', 0.25);
  return (
    <g>
      <defs>
        {/* ışık sağdan: sol koyu → sağ açık */}
        <linearGradient id={`${u}fgArm`} gradientUnits="userSpaceOnUse" x1={2000} y1={0} x2={2460} y2={0}>
          <stop offset="0" stopColor={so.s} />
          <stop offset="0.55" stopColor={so.b} />
          <stop offset="1" stopColor={mix(so.b, so.t, 0.6)} />
        </linearGradient>
      </defs>
      {/* berjerin sırtı (arkada) */}
      <path d="M 2230 2400 L 2240 1640 Q 2250 1580 2330 1576 L 2460 1572 L 2460 2400 Z" fill={`url(#${u}fgArm)`} />
      <path d="M 2230 2400 L 2240 1640 Q 2244 1612 2262 1596 L 2270 2400 Z" fill={so.s} />
      <path d="M 2240 1640 Q 2250 1580 2330 1576 L 2460 1572 L 2460 1610 L 2340 1614 Q 2276 1618 2268 1680 Z" fill={so.t} />
      {/* kol: yuvarlak rulo + ön yüz */}
      <path d="M 1996 2400 L 2004 1880 L 2300 1870 L 2310 2400 Z" fill={`url(#${u}fgArm)`} />
      <path d="M 1996 2400 L 2004 1880 L 2040 1900 L 2036 2400 Z" fill={so.s} />
      <path d="M 2004 1880 Q 2000 1806 2080 1800 L 2290 1794 Q 2350 1800 2346 1860 Q 2340 1910 2290 1912 L 2070 1920 Q 2008 1922 2004 1880 Z" fill={`url(#${u}fgArm)`} />
      <path d="M 2030 1820 Q 2070 1800 2290 1796 Q 2340 1800 2344 1840 L 2300 1826 Q 2160 1820 2040 1840 Z" fill={so.t} />
      <ellipse cx={2052} cy={1866} rx={38} ry={44} fill={so.s} />
      <ellipse cx={2056} cy={1862} rx={24} ry={28} fill={so.b} />
      {/* kol örtüsü (dantel): fistolu kenar, sıcak krem; alt bantta gölge */}
      <g opacity={0.78}>
      <path d={`M 2120 1800 Q 2200 1790 2290 1796 Q 2330 1806 2334 1840 L 2334 1866 ${Array.from({length: 5}, (_, i) => `Q ${2318 - i * 44} 1906 ${2296 - i * 44} 1874`).join(' ')} L 2120 1874 Q 2104 1830 2120 1800 Z`} fill={shade(lace, 0.14)} />
      <path d="M 2120 1800 Q 2200 1790 2290 1796 Q 2330 1806 2334 1840 L 2330 1848 Q 2220 1830 2116 1846 Q 2108 1822 2120 1800 Z" fill={lace} />
      {[2160, 2216, 2272].map((x) => (
        <ellipse key={x} cx={x} cy={1876} rx={11} ry={8} fill={so.s} opacity={0.5} />
      ))}
      </g>
    </g>
  );
};

const FgCoffeeTable: React.FC<{u: string; pal: Pal}> = ({u, pal}) => {
  const wd = tones(mix(pal.walnut, '#1A120E', 0.25));
  const lace = mix(mix(LACE, pal.lace, 0.3), '#D9B98A', 0.2);
  const gl = tones(pal.glass);
  return (
    <g>
      <defs>
        <linearGradient id={`${u}fgTab`} gradientUnits="userSpaceOnUse" x1={560} y1={0} x2={1780} y2={0}>
          <stop offset="0" stopColor={wd.s} />
          <stop offset="0.6" stopColor={wd.b} />
          <stop offset="1" stopColor={mix(wd.b, wd.t, 0.7)} />
        </linearGradient>
      </defs>
      <path d="M 560 2400 L 600 2090 Q 610 2060 650 2058 L 1690 2058 Q 1730 2060 1738 2090 L 1780 2400 Z" fill={`url(#${u}fgTab)`} />
      <path d="M 600 2090 Q 610 2060 650 2058 L 1690 2058 Q 1730 2060 1738 2090 L 1742 2110 L 596 2110 Z" fill={wd.t} />
      <rect x={596} y={2110} width={1146} height={18} fill={wd.d} opacity={0.5} />
      {/* cilalı üst yüzde pencere yansıması (ışık sağdan) */}
      <path d="M 1500 2070 L 1610 2070 L 1700 2400 L 1540 2400 Z" fill={wd.t} opacity={0.35} />
      <path d="M 1640 2070 L 1680 2070 L 1760 2400 L 1715 2400 Z" fill={wd.t} opacity={0.3} />
      {/* oval dantel (meyve kâsesinin altında): iri fistolu kenar, sıcak krem, yarı saydam */}
      <g opacity={0.72}>
        <OvalDoily cx={1110} cy={2150} rx={250} ry={78} c={lace} under={wd.b} />
      </g>
      {/* ince belli çay bardağı tabağıyla + cam meyve kâsesi (bulanık siluet) */}
      <ellipse cx={1500} cy={2066} rx={58} ry={12} fill={shade(pal.plate, 0.1)} />
      <path d="M 1474 2062 Q 1468 2020 1484 2000 Q 1470 1972 1478 1938 L 1522 1938 Q 1530 1972 1516 2000 Q 1532 2020 1526 2062 Z" fill={mix(pal.tea, '#2A1208', 0.25)} />
      <path d="M 1478 1938 L 1522 1938 L 1520 1950 L 1480 1950 Z" fill={tint(pal.glass, 0.3)} opacity={0.8} />
      <path d="M 1514 1946 Q 1524 1972 1512 1998" stroke="#fff" strokeWidth={5} fill="none" opacity={0.5} />
      <ellipse cx={1104} cy={2150} rx={130} ry={24} fill="#000" opacity={0.25} />
      <g transform="translate(0 74)">
      <circle cx={1060} cy={2004} r={34} fill="#C8463A" />
      <circle cx={1112} cy={1996} r={36} fill="#E0A23C" />
      <circle cx={1160} cy={2008} r={32} fill="#9DB04A" />
      <path d="M 1010 2020 Q 1016 2064 1110 2066 Q 1204 2064 1210 2020 Z" fill={gl.b} opacity={0.75} />
      <path d="M 1010 2020 L 1210 2020" stroke={gl.t} strokeWidth={6} opacity={0.8} />
      <path d="M 1180 2030 Q 1196 2040 1192 2056" stroke="#fff" strokeWidth={5} fill="none" opacity={0.5} />
      </g>
    </g>
  );
};

export const Foreground: React.FC<{u: string; pal: Pal; frame: number; seed: number}> = ({u, pal, frame, seed}) => (
  <g filter={`url(#${u}fgblur)`}>
    <FgCoffeeTable u={u} pal={pal} />
    <FgPlant pal={pal} frame={frame} seed={seed} />
    <FgArmchair u={u} pal={pal} />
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
        <radialGradient id={`${u}vig`} gradientUnits="userSpaceOnUse" cx={LAMP.x - 300} cy={1500} r={1500}>
          <stop offset="0" stopColor="#24150D" stopOpacity={0} />
          <stop offset="0.35" stopColor="#24150D" stopOpacity={0.06} />
          <stop offset="0.95" stopColor="#24150D" stopOpacity={0.6} />
        </radialGradient>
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
        // bütün sete vinyet: abajurun solundan uzaklaştıkça koyu kahve (köşeler, tavan kenarı, vitrin arkası)
        <rect x={-50} y={-50} width={2500} height={2500} fill={`url(#${u}vig)`} style={{mixBlendMode: 'multiply'}} />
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
export const FG_EXTENT = {plant: {x0: -400, x1: 300, y0: 1440}, armchair: {x0: 1990, y0: 1572}, coffeeTable: {x0: 560, x1: 1780, y0: 1984}};
