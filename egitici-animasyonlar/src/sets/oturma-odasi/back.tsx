// Oturma odası — arka katman parçaları (duvar, zemin, mobilya, pencere, objeler).
import React from 'react';
import type {TimeOfDay} from '../contracts';
import {shade, tint, seeded} from '../../characters/shared';
import {BASE, CEIL, H, HZ, L, P, Pal, VPX, W, depthAtFloorY, floorYAt, hY, hash, mix, poly, px, py, sAt, tones, PXM} from './geo';

type Pt = {x: number; y: number};
const M = (a: Pt[]) => poly(a);

// ================================================================ kabuk: tavan, duvar, süpürgelik, zemin
export const Shell: React.FC<{u: string; pal: Pal; time: TimeOfDay}> = ({u, pal, time}) => {
  const wall = tones(pal.wall);
  const fl = tones(pal.floor);
  const eve = time === 'evening' || time === 'night';
  // zemin tahtaları: kaçış noktasına giden çizgiler
  const plankW = 0.13 * PXM;
  const sb = (H - HZ) / (BASE - HZ);
  const lines: string[] = [];
  const joints: string[] = [];
  const alt: string[] = [];
  for (let i = -40; i <= 70; i++) {
    const x0 = 0 + i * plankW;
    const x1 = VPX + (x0 - VPX) * sb;
    if (Math.max(x0, x1) < -200 || Math.min(x0, x1) > W + 200) continue;
    lines.push(`M ${x0.toFixed(1)} ${BASE} L ${x1.toFixed(1)} ${H}`);
    // kısa uç derzleri (kademeli)
    for (let k = 0; k < 6; k++) {
      const d = 0.35 + k * 1.15 + hash(i, 7) * 1.1;
      const s = sAt(d);
      if (s * 550 + HZ > H + 20) break;
      const y = HZ + (BASE - HZ) * s;
      const xa = VPX + (x0 - VPX) * s;
      const xb = VPX + (x0 + plankW - VPX) * s;
      joints.push(`M ${xa.toFixed(1)} ${y.toFixed(1)} L ${xb.toFixed(1)} ${y.toFixed(1)}`);
    }
    if (((i % 5) + 5) % 5 === 2 || ((i % 7) + 7) % 7 === 4) {
      const xb0 = x0 + plankW;
      const xb1 = VPX + (xb0 - VPX) * sb;
      alt.push(`M ${x0.toFixed(1)} ${BASE} L ${xb0.toFixed(1)} ${BASE} L ${xb1.toFixed(1)} ${H} L ${x1.toFixed(1)} ${H} Z`);
    }
  }
  const col = L.column;
  /** duvarın kendi tonunun koyusu (yalnız değer düşer; shade() maviye kaydırır, burada istenmez) */
  const wallDk = mix(pal.wall, '#000', 0.3);
  return (
    <g>
      <defs>
        <linearGradient id={`${u}ceil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(pal.ceiling, eve ? 0.3 : 0.16)} />
          <stop offset="1" stopColor={pal.ceiling} />
        </linearGradient>
        <linearGradient id={`${u}wallv`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(pal.wall, '#000', 0.06)} />
          <stop offset="0.35" stopColor={pal.wall} />
          <stop offset="1" stopColor={mix(pal.wall, '#000', 0.04)} />
        </linearGradient>
        <linearGradient id={`${u}floorv`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(pal.floor, 0.28)} />
          <stop offset="0.25" stopColor={shade(pal.floor, 0.08)} />
          <stop offset="1" stopColor={pal.floor} />
        </linearGradient>
        <filter id={`${u}tex`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.6" numOctaves={2} seed={7} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0 0.1  0 0 0 1.2 -0.45" />
        </filter>
        <filter id={`${u}texL`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={3} seed={3} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.18  0 0 0 0 0.12  0 0 0 1.6 -0.62" />
        </filter>
      </defs>
      {/* tavan */}
      <rect x={-50} y={-50} width={W + 100} height={CEIL + 50} fill={`url(#${u}ceil)`} />
      {/* duvar */}
      <rect x={-50} y={CEIL} width={W + 100} height={BASE - CEIL} fill={`url(#${u}wallv)`} />
      {/* ---- ışık düşüşü: pencereden (sağ) uzaklaştıkça duvar AYNI tonda kararır (yalnız değer, renk değişmez).
           Çatlak duvarı (wallA): vitrin tarafında shade 0.07 → kolona 40 px kala shade 0.02. */}
      <linearGradient id={`${u}wallfall`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={2000} y2={0}>
        <stop offset="0" stopColor={wallDk} stopOpacity={eve ? 0.45 : 0.32} />
        <stop offset={L.wallA.x0 / 2000} stopColor={wallDk} stopOpacity={0.19} />
        <stop offset={(col.x0 - 40) / 2000} stopColor={wallDk} stopOpacity={0.05} />
        <stop offset="1" stopColor={wallDk} stopOpacity={0} />
      </linearGradient>
      <linearGradient id={`${u}wallR`} gradientUnits="userSpaceOnUse" x1={2180} y1={0} x2={2420} y2={0}>
        <stop offset="0" stopColor={wallDk} stopOpacity={0} />
        <stop offset="1" stopColor={wallDk} stopOpacity={eve ? 0.5 : 0.3} />
      </linearGradient>
      <linearGradient id={`${u}wallTop`} gradientUnits="userSpaceOnUse" x1={0} y1={CEIL} x2={0} y2={900}>
        <stop offset="0" stopColor={wallDk} stopOpacity={0.3} />
        <stop offset="1" stopColor={wallDk} stopOpacity={0} />
      </linearGradient>
      <radialGradient id={`${u}bounce`} gradientUnits="userSpaceOnUse" cx={1450} cy={1120} r={1000}>
        <stop offset="0" stopColor="#FFE2B0" stopOpacity={0.16} />
        <stop offset="0.55" stopColor="#FFE2B0" stopOpacity={0.07} />
        <stop offset="1" stopColor="#FFE2B0" stopOpacity={0} />
      </radialGradient>
      <filter id={`${u}corner`} x="-5%" y="-50%" width="110%" height="200%">
        <feGaussianBlur stdDeviation={40} />
      </filter>
      <rect x={-50} y={CEIL} width={W + 100} height={BASE - CEIL} fill={`url(#${u}wallfall)`} />
      <rect x={2180} y={CEIL} width={270} height={BASE - CEIL} fill={`url(#${u}wallR)`} />
      <rect x={-50} y={CEIL} width={W + 100} height={300} fill={`url(#${u}wallTop)`} />
      {/* duvar–tavan ve duvar–zemin köşelerinde yumuşak gölge (≈80 px) */}
      <rect x={-100} y={BASE - 80} width={W + 200} height={90} fill="#2A1C12" opacity={0.16} filter={`url(#${u}corner)`} />
      {!eve && <rect x={400} y={CEIL} width={1800} height={BASE - CEIL} fill={`url(#${u}bounce)`} style={{mixBlendMode: 'screen'}} />}
      {/* ---- kolon (pilaster): ışık sağdan → yüzü bir ton açık, sol dönüş yüzü gölgede, duvara düşen yumuşak gölge */}
      <linearGradient id={`${u}colsh`} x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor={wallDk} stopOpacity={0.5} />
        <stop offset="1" stopColor={wallDk} stopOpacity={0} />
      </linearGradient>
      <rect x={col.x0 - 34} y={L.beamBottom + 4} width={26} height={BASE - L.beamBottom - 4} fill={`url(#${u}colsh)`} />
      <rect x={col.x0} y={L.beamBottom} width={col.x1 - col.x0} height={BASE - L.beamBottom} fill={tint(pal.wall, 0.03)} />
      <rect x={col.x0 - 8} y={L.beamBottom} width={8} height={BASE - L.beamBottom} fill={shade(pal.wall, 0.12)} />
      <rect x={col.x1 - 9} y={L.beamBottom} width={9} height={BASE - L.beamBottom} fill={tint(pal.wall, 0.08)} />
      {/* ---- sarkık kiriş (3 ton): ön yüz açık · alt yüz şeridi koyu · altında duvara düşen gölge · alt ön kenarda ışık çizgisi */}
      <linearGradient id={`${u}soffit`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={shade(pal.wall, 0.18)} stopOpacity={0.8} />
        <stop offset="1" stopColor={shade(pal.wall, 0.18)} stopOpacity={0} />
      </linearGradient>
      <rect x={-50} y={CEIL} width={W + 100} height={L.beamBottom - 14 - CEIL} fill={tint(pal.wall, 0.04)} />
      {/* alt yüz: kolonun üstünde kesilir (kolon kirişe girer) */}
      {[[-50, col.x0 - 8], [col.x1, W + 50]].map(([a, b]) => (
        <g key={a}>
          <rect x={a} y={L.beamBottom} width={b - a} height={34} fill={`url(#${u}soffit)`} />
          <rect x={a} y={L.beamBottom - 14} width={b - a} height={14} fill={shade(pal.wall, 0.12)} />
        </g>
      ))}
      <rect x={-50} y={L.beamBottom - 17} width={W + 100} height={3} fill={tint(pal.wall, 0.2)} />
      {/* kolonun kirişe girdiği köşe: dikey gölge + kolon başında alt yüz yok (yüzey sürekli) */}
      <rect x={col.x0 - 8} y={L.beamBottom - 14} width={col.x1 - col.x0 + 8} height={14} fill={tint(pal.wall, 0.03)} />
      <linearGradient id={`${u}jointv`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={shade(pal.wall, 0.3)} stopOpacity={0} />
        <stop offset="0.45" stopColor={shade(pal.wall, 0.3)} stopOpacity={0.7} />
        <stop offset="1" stopColor={shade(pal.wall, 0.3)} stopOpacity={0} />
      </linearGradient>
      <rect x={col.x0 - 8} y={L.beamBottom - 30} width={6} height={70} fill={`url(#${u}jointv)`} />
      <rect x={col.x1 - 2} y={L.beamBottom - 30} width={4} height={60} fill={tint(pal.wall, 0.25)} opacity={0.6} />
      {/* boya dokusu: bütün duvar düzlemlerinde (duvar, kolon, kiriş) AYNI opaklıkta — kolon üstte çizildiği için en sona */}
      <rect x={0} y={CEIL} width={W} height={BASE - CEIL} filter={`url(#${u}tex)`} opacity={0.12} />
      <rect x={0} y={CEIL} width={W} height={BASE - CEIL} filter={`url(#${u}texL)`} opacity={0.06} />
      {/* tavan–duvar köşesi */}
      <rect x={-100} y={CEIL - 30} width={W + 200} height={70} fill="#2A1C12" opacity={0.2} filter={`url(#${u}corner)`} />
      {/* kartonpiyer */}
      <rect x={-50} y={CEIL - 20} width={W + 100} height={20} fill={pal.cornice} />
      <rect x={-50} y={CEIL - 20} width={W + 100} height={5} fill={tint(pal.cornice, 0.3)} />
      <rect x={-50} y={CEIL - 9} width={W + 100} height={4} fill={shade(pal.cornice, 0.12)} />
      <rect x={-50} y={CEIL} width={W + 100} height={18} fill={wall.d} opacity={0.16} />
      <rect x={-50} y={CEIL} width={W + 100} height={6} fill={wall.d} opacity={0.18} />
      {/* zemin */}
      <rect x={-50} y={BASE} width={W + 100} height={H - BASE + 50} fill={`url(#${u}floorv)`} />
      <path d={alt.join(' ')} fill={tint(pal.floor, 0.08)} opacity={0.55} />
      <rect x={0} y={BASE} width={W} height={H - BASE} filter={`url(#${u}texL)`} opacity={0.45} />
      <path d={lines.join(' ')} stroke={fl.d} strokeWidth={2} opacity={0.5} />
      <path d={lines.join(' ')} stroke={fl.t} strokeWidth={1.2} opacity={0.35} transform="translate(2.5 0)" />
      <path d={joints.join(' ')} stroke={fl.d} strokeWidth={2} opacity={0.45} />
      {/* süpürgelik */}
      <rect x={-50} y={BASE - 46} width={W + 100} height={46} fill={pal.skirting} />
      <rect x={-50} y={BASE - 46} width={W + 100} height={6} fill={tint(pal.skirting, 0.3)} />
      <rect x={-50} y={BASE - 14} width={W + 100} height={14} fill={shade(pal.skirting, 0.1)} />
      <rect x={-50} y={BASE - 52} width={W + 100} height={6} fill={wall.d} opacity={0.14} />
      {/* duvar dibi ortam gölgesi zeminde */}
      <rect x={-50} y={BASE} width={W + 100} height={26} fill="#000" opacity={0.16} />
      <rect x={-50} y={BASE} width={W + 100} height={8} fill="#000" opacity={0.16} />
    </g>
  );
};

// ================================================================ vitrin (tabaklı dolap)
export const Cabinet: React.FC<{u: string; pal: Pal}> = ({u, pal}) => {
  const c = L.cabinet;
  const d = c.d;
  const wd = tones(pal.walnut);
  const top = hY(c.h);
  const A = P(c.x0, top, d);
  const B = P(c.x1, top, d);
  const fb = floorYAt(d);
  const x0 = A.x;
  const x1 = B.x;
  const y0 = A.y;
  const k = sAt(d);
  const Y = (h: number) => py(hY(h), d);
  // yan yüz (sağ, pencereye bakıyor → aydınlık)
  const side = [B, P(c.x1, top, 0), {x: c.x1, y: BASE}, {x: x1, y: fb}];
  const gTop = Y(1.88);
  const gBot = Y(1.06);
  const mid = (x0 + x1) / 2;
  const plates = [] as React.ReactNode[];
  const shelfY = [Y(1.62), Y(1.33), gBot];
  shelfY.forEach((sy, si) => {
    const n = si === 2 ? 0 : 3;
    for (let i = 0; i < n; i++) {
      const cx = x0 + 70 + i * ((x1 - x0 - 140) / 2);
      const r = 42 + (i % 2) * 6;
      plates.push(
        <g key={`p${si}${i}`}>
          <ellipse cx={cx - 4} cy={sy - r - 2} rx={r} ry={r} fill="#000" opacity={0.18} />
          <circle cx={cx} cy={sy - r - 4} r={r} fill={pal.plate} />
          <circle cx={cx} cy={sy - r - 4} r={r - 6} fill="none" stroke={pal.plateRim} strokeWidth={5} />
          <circle cx={cx} cy={sy - r - 4} r={r - 16} fill={shade(pal.plate, 0.06)} />
          <path d={`M ${cx - r * 0.5} ${sy - r - 4} a ${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.5} ${-r * 0.5}`} stroke={pal.plateRim} strokeWidth={3} fill="none" opacity={0.7} />
          <path d={`M ${cx + r * 0.62} ${sy - r * 1.4} a ${r * 0.75} ${r * 0.75} 0 0 1 ${r * 0.2} ${r * 0.5}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.75} />
          {/* tabak ayağı */}
          <rect x={cx - 10} y={sy - 6} width={20} height={6} fill={shade(pal.brass, 0.1)} />
        </g>,
      );
    }
    // fincanlar alt rafta
    if (si === 1) {
      [0, 1].forEach((j) => {
        const cx = x0 + 110 + j * 170;
        plates.push(
          <g key={`c${j}`}>
            <path d={`M ${cx - 20} ${sy - 34} L ${cx + 20} ${sy - 34} Q ${cx + 18} ${sy - 4} ${cx} ${sy - 4} Q ${cx - 18} ${sy - 4} ${cx - 20} ${sy - 34} Z`} fill={pal.plate} />
            <path d={`M ${cx - 20} ${sy - 34} L ${cx + 20} ${sy - 34} L ${cx + 19} ${sy - 28} L ${cx - 19} ${sy - 28} Z`} fill={pal.plateRim} />
            <path d={`M ${cx + 19} ${sy - 28} q 12 2 4 16`} stroke={pal.plate} strokeWidth={4} fill="none" />
            <path d={`M ${cx - 20} ${sy - 34} Q ${cx - 18} ${sy - 4} ${cx} ${sy - 4} L ${cx - 4} ${sy - 4} Q ${cx - 16} ${sy - 10} ${cx - 16} ${sy - 32} Z`} fill={shade(pal.plate, 0.12)} />
            <ellipse cx={cx} cy={sy - 2} rx={30} ry={4} fill={tint(pal.plate, 0.2)} />
          </g>,
        );
      });
    }
  });
  return (
    <g>
      {/* zemin gölgesi */}
      <ellipse cx={mid + 10} cy={fb + 4} rx={(x1 - x0) * 0.62} ry={20} fill="#000" opacity={0.28} filter={`url(#${u}soft)`} />
      <path d={M(side)} fill={wd.t} />
      <path d={M([side[0], side[1], {x: side[1].x, y: side[1].y + 26}, {x: side[0].x, y: side[0].y + 28}])} fill={tint(pal.walnut, 0.25)} />
      {/* gövde */}
      <rect x={x0} y={y0} width={x1 - x0} height={fb - y0} fill={wd.b} />
      {/* üst korniş */}
      <rect x={x0 - 10} y={y0 - 4} width={x1 - x0 + 14} height={30} rx={4} fill={wd.b} />
      <rect x={x0 - 10} y={y0 + 18} width={x1 - x0 + 14} height={8} fill={wd.s} />
      <rect x={x0 - 10} y={y0 - 4} width={x1 - x0 + 14} height={6} fill={wd.t} />
      {/* cam bölme */}
      <rect x={x0 + 26} y={gTop} width={x1 - x0 - 52} height={gBot - gTop} fill={mix(pal.walnut, '#2A1A14', 0.55)} />
      <rect x={x0 + 26} y={gTop} width={x1 - x0 - 52} height={40} fill="#000" opacity={0.25} />
      <linearGradient id={`${u}shelfIn`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity={0.16} />
        <stop offset="1" stopColor="#000" stopOpacity={0} />
      </linearGradient>
      {[gTop, Y(1.62) + 8, Y(1.33) + 8].map((sy, i) => (
        <rect key={'in' + i} x={x0 + 26} y={sy} width={x1 - x0 - 52} height={60} fill={`url(#${u}shelfIn)`} />
      ))}
      {[Y(1.62), Y(1.33)].map((sy, i) => (
        <g key={i}>
          <rect x={x0 + 26} y={sy} width={x1 - x0 - 52} height={8} fill={wd.t} />
          <rect x={x0 + 26} y={sy + 8} width={x1 - x0 - 52} height={10} fill="#000" opacity={0.22} />
        </g>
      ))}
      {plates}
      {/* cam kapaklar: çerçeve + yansıma */}
      <rect x={x0 + 26} y={gTop} width={x1 - x0 - 52} height={gBot - gTop} fill={pal.glass} opacity={0.16} />
      {[0, 1].map((i) => {
        const gx = x0 + 26 + i * ((x1 - x0 - 52) / 2);
        const gw = (x1 - x0 - 52) / 2;
        return (
          <g key={i}>
            <rect x={gx} y={gTop} width={gw} height={gBot - gTop} fill="none" stroke={wd.b} strokeWidth={14} />
            <rect x={gx + 7} y={gTop + 7} width={gw - 14} height={4} fill={wd.s} />
            <path d={`M ${gx + gw * 0.55} ${gTop + 10} L ${gx + gw - 10} ${gTop + 10} L ${gx + 30} ${gBot - 10} L ${gx + 10} ${gBot - 10} L ${gx + 10} ${gBot - 60} Z`} fill="#fff" opacity={0.1} />
            <path d={`M ${gx + gw - 22} ${gTop + 10} L ${gx + gw - 10} ${gTop + 10} L ${gx + gw - 10} ${gTop + 70} L ${gx + 50} ${gBot - 10} L ${gx + 38} ${gBot - 10} Z`} fill="#fff" opacity={0.16} />
            {/* soğuk cam tonu (tabaklar camın arkasında) */}
            <rect x={gx + 7} y={gTop + 7} width={gw - 14} height={gBot - gTop - 14} fill="#CFE3EE" opacity={0.08} />
          </g>
        );
      })}
      {/* kulplar: orta kayıtta (camın üstünde değil) */}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <rect x={mid + sd * 9 - 2.5} y={(gTop + gBot) / 2 - 20} width={5} height={40} rx={2.5} fill={shade(pal.brass, 0.2)} transform="translate(-1 2)" />
          <rect x={mid + sd * 9 - 2.5} y={(gTop + gBot) / 2 - 20} width={5} height={40} rx={2.5} fill={pal.brass} />
          <rect x={mid + sd * 9 - 0.5} y={(gTop + gBot) / 2 - 18} width={1.6} height={30} fill={tint(pal.brass, 0.5)} />
        </g>
      ))}
      {/* çekmece bandı */}
      <rect x={x0 + 18} y={gBot + 14} width={x1 - x0 - 36} height={Y(0.86) - gBot - 20} rx={4} fill={wd.b} />
      <rect x={x0 + 18} y={gBot + 14} width={x1 - x0 - 36} height={5} fill={wd.t} />
      <rect x={x0 + 18} y={Y(0.86) - 12} width={x1 - x0 - 36} height={6} fill={wd.s} />
      {[0.33, 0.67].map((f) => (
        <rect key={f} x={x0 + (x1 - x0) * f - 22} y={(gBot + Y(0.86)) / 2 - 3} width={44} height={8} rx={4} fill={pal.brass} />
      ))}
      {/* alt kapaklar */}
      {[0, 1].map((i) => {
        const dx = x0 + 18 + i * ((x1 - x0 - 36) / 2);
        const dw = (x1 - x0 - 36) / 2 - 4;
        const dy0 = Y(0.84);
        const dy1 = Y(0.14);
        return (
          <g key={i}>
            <rect x={dx + 2} y={dy0} width={dw} height={dy1 - dy0} rx={4} fill={wd.b} />
            <rect x={dx + 20} y={dy0 + 20} width={dw - 36} height={dy1 - dy0 - 40} rx={6} fill={wd.s} opacity={0.75} />
            <rect x={dx + 24} y={dy0 + 24} width={dw - 44} height={dy1 - dy0 - 48} rx={5} fill={wd.b} />
            <rect x={dx + 24} y={dy0 + 24} width={dw - 44} height={5} fill={wd.t} opacity={0.8} />
            <rect x={dx + 2 + dw - 10} y={dy0} width={10} height={dy1 - dy0} fill={wd.t} opacity={0.35} />
            <circle cx={dx + (i ? 22 : dw - 18)} cy={(dy0 + dy1) / 2} r={7} fill={pal.brass} />
            <circle cx={dx + (i ? 24 : dw - 16)} cy={(dy0 + dy1) / 2 - 2} r={2.5} fill={tint(pal.brass, 0.5)} />
          </g>
        );
      })}
      {/* kaide */}
      <rect x={x0} y={Y(0.12)} width={x1 - x0} height={fb - Y(0.12)} fill={wd.d} />
      <rect x={x0} y={Y(0.12)} width={x1 - x0} height={4} fill={wd.s} />
      {/* sol gölge yarısı (ışık sağda) */}
      <rect x={x0} y={y0} width={30} height={fb - y0} fill={wd.d} opacity={0.35} />
      {/* üstte dantel örtü ve vazo (alttan görünür) */}
      <path
        d={`M ${x0 + 60} ${y0 - 4} L ${x1 - 40} ${y0 - 4} ${[...Array(9)].map((_, i) => `Q ${x1 - 40 - (i + 0.5) * ((x1 - x0 - 100) / 9)} ${y0 + 34} ${x1 - 40 - (i + 1) * ((x1 - x0 - 100) / 9)} ${y0 + 14}`).join(' ')} Z`}
        fill={pal.lace}
      />
      {[...Array(9)].map((_, i) => (
        <circle key={i} cx={x1 - 40 - (i + 0.5) * ((x1 - x0 - 100) / 9)} cy={y0 + 16} r={4} fill={shade(pal.lace, 0.2)} />
      ))}
      <g transform={`translate(${mid + 70} ${y0 - 4})`}>
        <path d="M -34 0 Q -44 -50 -18 -84 L -14 -104 L 14 -104 L 18 -84 Q 44 -50 34 0 Z" fill={pal.plateRim} />
        <path d="M 6 -100 L 14 -104 L 18 -84 Q 44 -50 34 0 L 12 0 Q 26 -50 6 -100 Z" fill={shade(pal.plateRim, 0.2)} />
        <path d="M -24 -60 Q -20 -78 -10 -86" stroke={tint(pal.plateRim, 0.5)} strokeWidth={5} fill="none" />
        <path d="M -30 -34 Q 0 -26 30 -34" stroke={pal.brass} strokeWidth={4} fill="none" />
        {/* kuru çiçekler */}
        {[-30, -12, 8, 26].map((a, i) => (
          <g key={i} transform={`rotate(${a} 0 -104)`}>
            <path d={`M 0 -104 Q ${4 - i * 2} -150 0 -${190 + (i % 2) * 24}`} stroke={shade(pal.leaf, 0.2)} strokeWidth={3} fill="none" />
            <circle cx={0} cy={-(192 + (i % 2) * 24)} r={9} fill={i % 2 ? pal.pillowB : tint(pal.pillowA, 0.2)} />
            <circle cx={2} cy={-(194 + (i % 2) * 24)} r={4} fill={tint(pal.lace, 0.1)} opacity={0.6} />
          </g>
        ))}
      </g>
      <rect x={x0 - 10} y={y0 - 4} width={x1 - x0 + 14} height={3} fill={wd.d} opacity={0.4} />
    </g>
  );
};

// ================================================================ dantel (lace doily) — ışık sağ üstten
export const Doily: React.FC<{cx: number; y: number; w: number; drop: number; pal: Pal; n?: number}> = ({cx, y, w, drop, pal, n = 7}) => {
  const lace = pal.lace;
  const hw = w / 2;
  let d = `M ${cx - hw} ${y} L ${cx + hw} ${y} L ${cx + hw * 0.92} ${y + drop * 0.6}`;
  for (let i = 0; i < n; i++) {
    const xa = cx + hw * 0.92 - ((i + 0.5) / n) * hw * 1.84;
    const xb = cx + hw * 0.92 - ((i + 1) / n) * hw * 1.84;
    const yy = y + drop * (0.6 + 0.4 * Math.sin(((i + 0.5) / n) * Math.PI));
    d += ` Q ${xa} ${yy + 14} ${xb} ${y + drop * (0.6 + 0.4 * Math.sin(((i + 1) / n) * Math.PI))}`;
  }
  d += ' Z';
  const holes: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const xa = cx + hw * 0.92 - ((i + 0.5) / n) * hw * 1.84;
    const yy = y + drop * (0.6 + 0.4 * Math.sin(((i + 0.5) / n) * Math.PI));
    holes.push(<circle key={'a' + i} cx={xa} cy={yy - 4} r={3.4} fill={shade(lace, 0.28)} />);
    holes.push(<circle key={'b' + i} cx={xa} cy={yy - 18} r={2.2} fill={shade(lace, 0.22)} />);
  }
  return (
    <g>
      <path d={d} fill="#000" opacity={0.16} transform="translate(-3 5)" />
      <path d={d} fill={lace} />
      <path d={`M ${cx + hw * 0.92} ${y + drop * 0.6} L ${cx + hw} ${y} L ${cx + hw - 10} ${y} L ${cx + hw * 0.86} ${y + drop * 0.6} Z`} fill={tint(lace, 0.3)} />
      <path d={`M ${cx - hw} ${y} L ${cx - hw + 14} ${y} L ${cx - hw * 0.78} ${y + drop * 0.62} L ${cx - hw * 0.9} ${y + drop * 0.6} Z`} fill={shade(lace, 0.12)} />
      {holes}
      <ellipse cx={cx} cy={y + drop * 0.42} rx={hw * 0.3} ry={drop * 0.18} fill="none" stroke={shade(lace, 0.2)} strokeWidth={2.5} strokeDasharray="4 4" />
      <circle cx={cx} cy={y + drop * 0.42} r={drop * 0.08} fill={shade(lace, 0.2)} />
    </g>
  );
};

// ================================================================ kanepe (üçlü koltuk)
export const SOFA_GEO = (() => {
  const s = L.sofa;
  const armX0 = s.x0 + s.armW * PXM;
  const armX1 = s.x1 - s.armW * PXM;
  return {
    armX0,
    armX1,
    frontX0: px(s.x0, s.d),
    frontX1: px(s.x1, s.d),
    seatFrontY: py(hY(s.seatH), s.d),
    seatBackY: py(hY(s.seatH), s.seatBackD),
    floorY: floorYAt(s.d),
    backTopY: py(hY(s.backH), s.backD),
  };
})();

export const Sofa: React.FC<{u: string; pal: Pal; frame: number}> = ({u, pal}) => {
  const s = L.sofa;
  const g = SOFA_GEO;
  const so = tones(pal.sofa);
  const d0 = s.backD;
  const d1 = s.d;
  const ds = s.seatBackD;
  const sh = hY(s.seatH);
  const ah = hY(s.armH);
  const bh = hY(s.backH);
  const baseH = hY(0.13);
  const legH = hY(0.03);
  // arka yaslanma (duvar önünde)
  const bx0 = px(g.armX0 - 20, d0);
  const bx1 = px(g.armX1 + 20, d0);
  const btY = py(bh, d0);
  const seatBackY = py(sh, ds);
  // oturak üst yüzeyi
  const seatTop = [P(g.armX0, sh, ds), P(g.armX1, sh, ds), P(g.armX1, sh, d1), P(g.armX0, sh, d1)];
  const seatFrontY = py(sh, d1);
  const seatFrontBot = py(hY(0.2), d1);
  const fx0 = px(g.armX0, d1);
  const fx1 = px(g.armX1, d1);
  const cw = (fx1 - fx0) / 3;
  // kollar
  const armTop = (x0: number, x1: number) => [P(x0, ah, d0), P(x1, ah, d0), P(x1, ah, d1), P(x0, ah, d1)];
  const armFront = (x0: number, x1: number) => {
    const a = P(x0, ah, d1);
    const b = P(x1, ah, d1);
    const by = py(baseH, d1);
    return `M ${a.x} ${a.y + 14} Q ${a.x} ${a.y - 10} ${a.x + 18} ${a.y - 12} L ${b.x - 18} ${b.y - 12} Q ${b.x} ${b.y - 10} ${b.x} ${b.y + 14} L ${b.x} ${by} L ${a.x} ${by} Z`;
  };
  const leftInner = [P(g.armX0, ah, ds), P(g.armX0, ah, d1), P(g.armX0, sh, d1), P(g.armX0, sh, ds)];
  const backCush = [0, 1, 2].map((i) => {
    const w = (g.armX1 - g.armX0) / 3;
    const x0 = px(g.armX0 + i * w + 4, 0.2);
    const x1 = px(g.armX0 + (i + 1) * w - 4, 0.2);
    const y0 = py(hY(0.86), 0.2);
    const y1 = seatBackY + 6;
    return {x0, x1, y0, y1};
  });
  const fy = floorYAt(d1);
  return (
    <g>
      {/* duvara düşen ortam gölgesi */}
      <path d={`M ${bx0 - 30} ${btY + 20} Q ${(bx0 + bx1) / 2} ${btY - 40} ${bx1 + 40} ${btY + 20} L ${bx1 + 40} ${BASE} L ${bx0 - 30} ${BASE} Z`} fill="#000" opacity={0.22} filter={`url(#${u}soft)`} />
      <ellipse cx={(g.frontX0 + g.frontX1) / 2} cy={fy + 2} rx={(g.frontX1 - g.frontX0) * 0.56} ry={26} fill="#000" opacity={0.32} filter={`url(#${u}soft)`} />
      {/* arka yaslanma */}
      <path d={`M ${bx0} ${btY + 30} Q ${bx0} ${btY} ${bx0 + 40} ${btY - 2} L ${bx1 - 40} ${btY - 2} Q ${bx1} ${btY} ${bx1} ${btY + 30} L ${bx1} ${seatBackY} L ${bx0} ${seatBackY} Z`} fill={so.b} />
      <path d={`M ${bx0 + 30} ${btY + 1} L ${bx1 - 40} ${btY - 1} Q ${bx1 - 6} ${btY + 2} ${bx1 - 2} ${btY + 22} L ${bx1 - 30} ${btY + 14} Z`} fill={so.t} />
      <rect x={bx0} y={btY + 30} width={bx1 - bx0} height={20} fill={so.s} opacity={0.5} />
      {/* sırt minderleri */}
      {backCush.map((c, i) => (
        <g key={i}>
          <path d={`M ${c.x0} ${c.y0 + 30} Q ${c.x0 + 2} ${c.y0} ${c.x0 + 34} ${c.y0 + 2} L ${c.x1 - 34} ${c.y0 + 2} Q ${c.x1 - 2} ${c.y0} ${c.x1} ${c.y0 + 30} L ${c.x1 + 4} ${c.y1} L ${c.x0 - 4} ${c.y1} Z`} fill={so.b} />
          <path d={`M ${c.x0} ${c.y0 + 30} Q ${c.x0 + 2} ${c.y0} ${c.x0 + 34} ${c.y0 + 2} L ${c.x0 + 40} ${c.y0 + 2} Q ${c.x0 + 14} ${c.y0 + 30} ${c.x0 + 18} ${c.y1} L ${c.x0 - 4} ${c.y1} Z`} fill={so.s} />
          <path d={`M ${c.x1 - 40} ${c.y0 + 4} L ${c.x1 - 34} ${c.y0 + 2} Q ${c.x1 - 2} ${c.y0} ${c.x1} ${c.y0 + 30} L ${c.x1 - 10} ${c.y0 + 60} Q ${c.x1 - 16} ${c.y0 + 20} ${c.x1 - 40} ${c.y0 + 4} Z`} fill={so.t} />
          <path d={`M ${c.x0 + 30} ${c.y1 - 18} Q ${(c.x0 + c.x1) / 2} ${c.y1 - 8} ${c.x1 - 30} ${c.y1 - 18} L ${c.x1 + 4} ${c.y1} L ${c.x0 - 4} ${c.y1} Z`} fill={so.d} opacity={0.6} />
          {/* sağ üçte birde yumuşak dikey ışık (pencere sağda) — düğme/kıvrım yok (yüz gibi okunmasın) */}
          <path d={`M ${c.x1 - (c.x1 - c.x0) * 0.3} ${c.y0 + 40} Q ${c.x1 - (c.x1 - c.x0) * 0.2} ${(c.y0 + c.y1) / 2} ${c.x1 - (c.x1 - c.x0) * 0.28} ${c.y1 - 26} L ${c.x1 - 26} ${c.y1 - 30} Q ${c.x1 - 18} ${(c.y0 + c.y1) / 2} ${c.x1 - 30} ${c.y0 + 36} Z`} fill={so.t} opacity={0.35} />
        </g>
      ))}
      {/* oturak üst yüzeyi */}
      <path d={M(seatTop)} fill={so.t} />
      {[1, 2].map((i) => {
        const xw = g.armX0 + ((g.armX1 - g.armX0) * i) / 3;
        const a = P(xw, sh, ds);
        const b = P(xw, sh, d1);
        return <path key={i} d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke={so.s} strokeWidth={4} />;
      })}
      <path d={M([seatTop[0], seatTop[1], {x: seatTop[1].x, y: seatTop[1].y + 10}, {x: seatTop[0].x, y: seatTop[0].y + 10}])} fill={so.d} opacity={0.55} />
      {/* minderler arası koyu derz (açık zemin görünmesin) */}
      <rect x={fx0} y={seatFrontY - 6} width={fx1 - fx0} height={seatFrontBot - seatFrontY + 8} fill={so.d} />
      {/* oturak minderleri ön yüzü */}
      {[0, 1, 2].map((i) => {
        const x0 = fx0 + i * cw + 2;
        const x1 = fx0 + (i + 1) * cw - 2;
        return (
          <g key={i}>
            <path d={`M ${x0} ${seatFrontY + 10} Q ${x0} ${seatFrontY - 4} ${x0 + 18} ${seatFrontY - 4} L ${x1 - 18} ${seatFrontY - 4} Q ${x1} ${seatFrontY - 4} ${x1} ${seatFrontY + 10} L ${x1} ${seatFrontBot - 10} Q ${x1} ${seatFrontBot} ${x1 - 16} ${seatFrontBot} L ${x0 + 16} ${seatFrontBot} Q ${x0} ${seatFrontBot} ${x0} ${seatFrontBot - 10} Z`} fill={so.b} />
            <path d={`M ${x0} ${seatFrontY + 10} Q ${x0} ${seatFrontY - 4} ${x0 + 18} ${seatFrontY - 4} L ${x1 - 18} ${seatFrontY - 4} Q ${x1} ${seatFrontY - 4} ${x1} ${seatFrontY + 10} L ${x1} ${seatFrontY + 8} L ${x0} ${seatFrontY + 8} Z`} fill={so.t} />
            <rect x={x0} y={seatFrontBot - 16} width={x1 - x0} height={16} rx={8} fill={so.s} />
            <path d={`M ${x0 + 14} ${seatFrontY + 14} L ${x1 - 14} ${seatFrontY + 14}`} stroke={so.s} strokeWidth={2} strokeDasharray="6 5" opacity={0.6} />
          </g>
        );
      })}
      {/* taban bandı ve ayaklar */}
      <rect x={fx0 - 4} y={seatFrontBot} width={fx1 - fx0 + 8} height={py(baseH, d1) - seatFrontBot} fill={so.s} />
      <rect x={fx0 - 4} y={py(baseH, d1) - 8} width={fx1 - fx0 + 8} height={8} fill={so.d} />
      {[g.frontX0 + 24, g.frontX1 - 24, (g.frontX0 + g.frontX1) / 2].map((lx, i) => (
        <g key={i}>
          <path d={`M ${lx - 9} ${py(baseH, d1)} L ${lx + 9} ${py(baseH, d1)} L ${lx + 5} ${py(legH, d1) + 14} L ${lx - 5} ${py(legH, d1) + 14} Z`} fill={pal.oak} />
          <path d={`M ${lx + 2} ${py(baseH, d1)} L ${lx + 9} ${py(baseH, d1)} L ${lx + 5} ${py(legH, d1) + 14} L ${lx + 1} ${py(legH, d1) + 14} Z`} fill={tint(pal.oak, 0.2)} />
        </g>
      ))}
      {/* sol kol: iç yüz + üst + ön */}
      <path d={M(leftInner)} fill={so.s} />
      <path d={M([leftInner[0], leftInner[1], {x: leftInner[1].x, y: leftInner[1].y + 20}, {x: leftInner[0].x, y: leftInner[0].y + 18}])} fill={so.b} opacity={0.7} />
      <path d={M(armTop(s.x0, g.armX0))} fill={so.t} />
      <path d={armFront(s.x0, g.armX0)} fill={so.b} />
      <path d={`M ${px(s.x0, d1)} ${py(ah, d1) + 14} L ${px(s.x0, d1) + 16} ${py(ah, d1) + 4} L ${px(s.x0, d1) + 16} ${py(baseH, d1)} L ${px(s.x0, d1)} ${py(baseH, d1)} Z`} fill={so.s} />
      <circle cx={(px(s.x0, d1) + px(g.armX0, d1)) / 2} cy={py(ah, d1) + 20} r={18} fill={so.s} opacity={0.6} />
      <circle cx={(px(s.x0, d1) + px(g.armX0, d1)) / 2 + 3} cy={py(ah, d1) + 17} r={12} fill={so.b} />
      {/* sağ kol */}
      <path d={M(armTop(g.armX1, s.x1))} fill={so.t} />
      <path d={armFront(g.armX1, s.x1)} fill={so.b} />
      <path d={`M ${px(s.x1, d1) - 18} ${py(ah, d1) - 10} Q ${px(s.x1, d1)} ${py(ah, d1) - 10} ${px(s.x1, d1)} ${py(ah, d1) + 14} L ${px(s.x1, d1)} ${py(baseH, d1)} L ${px(s.x1, d1) - 10} ${py(baseH, d1)} L ${px(s.x1, d1) - 10} ${py(ah, d1) + 6} Z`} fill={so.t} />
      <path d={`M ${px(g.armX1, d1)} ${py(ah, d1) + 14} L ${px(g.armX1, d1) + 14} ${py(ah, d1) + 4} L ${px(g.armX1, d1) + 14} ${py(baseH, d1)} L ${px(g.armX1, d1)} ${py(baseH, d1)} Z`} fill={so.s} />
      <circle cx={(px(s.x1, d1) + px(g.armX1, d1)) / 2} cy={py(ah, d1) + 20} r={18} fill={so.s} opacity={0.6} />
      <circle cx={(px(s.x1, d1) + px(g.armX1, d1)) / 2 + 3} cy={py(ah, d1) + 17} r={12} fill={so.b} />
      {/* dantel: sırt ortası + kollar */}
      <Doily cx={(bx0 + bx1) / 2} y={btY - 2} w={200} drop={86} pal={pal} n={8} />
      <Doily cx={(px(s.x0, 0.45) + px(g.armX0, 0.45)) / 2} y={py(ah, 0.45) - 2} w={96} drop={58} pal={pal} n={5} />
      <Doily cx={(px(g.armX1, 0.45) + px(s.x1, 0.45)) / 2} y={py(ah, 0.45) - 2} w={96} drop={58} pal={pal} n={5} />
      {/* kırlent: sol köşe (kilim desenli) */}
      <g transform={`translate(${fx0 + 40} ${seatBackY - 6}) rotate(-8)`}>
        <path d="M -50 -120 Q 0 -134 56 -118 Q 66 -60 54 0 Q 0 10 -48 0 Q -62 -60 -50 -120 Z" fill={pal.pillowA} />
        <path d="M -50 -120 Q -62 -60 -48 0 Q -30 4 -24 4 Q -40 -60 -30 -124 Z" fill={shade(pal.pillowA)} />
        <path d="M 30 -124 Q 50 -124 56 -118 Q 66 -60 54 0 L 44 2 Q 54 -60 30 -124 Z" fill={tint(pal.pillowA)} />
        <path d="M 2 -96 L 26 -60 L 2 -24 L -22 -60 Z" fill={pal.rugField} />
        <path d="M 2 -80 L 14 -60 L 2 -40 L -10 -60 Z" fill={pal.rugMotif} />
        <path d="M -40 -12 L 44 -12" stroke={pal.rugBorder} strokeWidth={6} strokeDasharray="10 6" />
        <path d="M -42 -110 L 46 -110" stroke={pal.rugBorder} strokeWidth={6} strokeDasharray="10 6" />
      </g>
      {/* kırlent: sağ köşe */}
      <g transform={`translate(${fx1 - 40} ${seatBackY - 6}) rotate(7)`}>
        <path d="M -52 -110 Q 0 -122 50 -112 Q 60 -56 50 0 Q 0 8 -48 0 Q -60 -56 -52 -110 Z" fill={pal.pillowB} />
        <path d="M -52 -110 Q -60 -56 -48 0 Q -34 3 -28 3 Q -42 -56 -34 -114 Z" fill={shade(pal.pillowB)} />
        <path d="M 30 -116 Q 46 -114 50 -112 Q 60 -56 50 0 L 40 1 Q 50 -56 30 -116 Z" fill={tint(pal.pillowB)} />
        <circle cx={0} cy={-56} r={20} fill="none" stroke={pal.rugMotif} strokeWidth={5} />
        <circle cx={0} cy={-56} r={6} fill={pal.rugMotif} />
      </g>
    </g>
  );
};

// ================================================================ yan sehpa + lamba + tablet + çay bardağı
export const TABLE_GEO = (() => {
  const t = L.sideTable;
  const topBack = hY(t.h);
  return {
    x0: px(t.x0, t.d),
    x1: px(t.x1, t.d),
    topFrontY: py(topBack, t.d),
    topBackY: topBack,
    floorY: floorYAt(t.d),
  };
})();
const TB = TABLE_GEO;
export const TABLET = {x: TB.x0 + 6, y: TB.topFrontY - 58, w: 78, h: 52, tilt: -4};
export const TEA = {x: TB.x0 + 104, y: TB.topFrontY - 3};
export const LAMP = {x: TB.x1 - 30, baseY: TB.topBackY + 10, shadeTop: TB.topBackY - 222, shadeBot: TB.topBackY - 118};

export const SideTable: React.FC<{u: string; pal: Pal; frame: number; time: TimeOfDay; glow: number; seed: number}> = ({u, pal, frame, time, glow, seed}) => {
  const t = L.sideTable;
  const wd = tones(pal.walnut);
  const x0 = TB.x0;
  const x1 = TB.x1;
  const yf = TB.topFrontY;
  const yb = TB.topBackY;
  const bx0 = px(t.x0, 0.04);
  const bx1 = px(t.x1, 0.04);
  const fl = TB.floorY;
  const eve = time === 'evening' || time === 'night';
  const lampOn = eve;
  const shd = tones(pal.shade);
  const flick = 1 + 0.03 * seeded(frame, seed + 2, 2.3) * (lampOn ? 1 : 0);
  // ekran
  const T = TABLET;
  const scr = eve ? '#CFE3F5' : '#DCE8F2';
  const steam = (i: number) => {
    const ph = frame * 0.9 + i * 40;
    const yy = (ph % 80) / 80;
    const sx = TEA.x + (i - 0.5) * 8 + Math.sin(frame * 0.07 + i * 2) * 4;
    return (
      <path
        key={i}
        d={`M ${sx} ${TEA.y - 56} q ${-8} ${-14} 0 ${-28} q ${8} ${-14} 0 ${-28}`}
        stroke="#fff"
        strokeWidth={3.2}
        strokeLinecap="round"
        fill="none"
        opacity={0.4 * Math.sin(yy * Math.PI)}
        transform={`translate(0 ${-yy * 18})`}
      />
    );
  };
  return (
    <g>
      <ellipse cx={(x0 + x1) / 2} cy={fl + 2} rx={(x1 - x0) * 0.62} ry={16} fill="#000" opacity={0.3} filter={`url(#${u}soft)`} />
      <rect x={bx0 - 30} y={yb - 10} width={bx1 - bx0 + 50} height={BASE - yb} fill="#000" opacity={0.12} filter={`url(#${u}soft)`} />
      {/* arka ayaklar */}
      {[bx0 + 10, bx1 - 18].map((lx) => (
        <rect key={lx} x={lx} y={yb} width={9} height={BASE - yb + 2} fill={wd.d} />
      ))}
      {/* alt raf */}
      <path d={M([P(t.x0 + 10, hY(0.16), 0.04), P(t.x1 - 10, hY(0.16), 0.04), P(t.x1 - 10, hY(0.16), t.d - 0.03), P(t.x0 + 10, hY(0.16), t.d - 0.03)])} fill={wd.t} />
      <rect x={px(t.x0 + 10, t.d - 0.03)} y={py(hY(0.16), t.d - 0.03)} width={px(t.x1 - 10, t.d) - px(t.x0 + 10, t.d)} height={12} fill={wd.s} />
      {/* rafta dergi/kitap yığını */}
      <rect x={x0 + 30} y={py(hY(0.16), 0.3) - 26} width={96} height={12} rx={2} fill={pal.pillowB} />
      <rect x={x0 + 36} y={py(hY(0.16), 0.3) - 38} width={84} height={12} rx={2} fill={tint(pal.lace, 0)} />
      <rect x={x0 + 26} y={py(hY(0.16), 0.3) - 50} width={92} height={12} rx={2} fill={pal.plateRim} />
      {/* ön ayaklar */}
      {[x0 + 8, x1 - 22].map((lx, i) => (
        <g key={lx}>
          <path d={`M ${lx} ${yf + 14} L ${lx + 14} ${yf + 14} L ${lx + 11} ${fl} L ${lx + 3} ${fl} Z`} fill={wd.b} />
          <path d={`M ${lx + 8} ${yf + 14} L ${lx + 14} ${yf + 14} L ${lx + 11} ${fl} L ${lx + 8} ${fl} Z`} fill={i ? wd.t : wd.s} />
        </g>
      ))}
      {/* çekmece */}
      <rect x={x0 + 4} y={yf + 12} width={x1 - x0 - 8} height={52} fill={wd.b} />
      <rect x={x0 + 4} y={yf + 12} width={x1 - x0 - 8} height={8} fill={wd.s} />
      <rect x={x0 + 14} y={yf + 26} width={x1 - x0 - 28} height={30} rx={3} fill={wd.s} opacity={0.6} />
      <rect x={x0 + 16} y={yf + 28} width={x1 - x0 - 32} height={26} rx={3} fill={wd.b} />
      <circle cx={(x0 + x1) / 2} cy={yf + 41} r={5} fill={pal.brass} />
      {/* tabla */}
      <path d={M([{x: bx0 - 6, y: yb}, {x: bx1 + 6, y: yb}, {x: x1 + 6, y: yf}, {x: x0 - 6, y: yf}])} fill={wd.t} />
      <rect x={x0 - 6} y={yf} width={x1 - x0 + 12} height={13} rx={3} fill={wd.b} />
      <rect x={x1 - 30} y={yf} width={36} height={13} rx={3} fill={tint(pal.walnut, 0.3)} />
      {/* masa örtüsü (dantel, köşeli) */}
      <path d={`M ${(x0 + x1) / 2 - 70} ${yf + 1} L ${(x0 + x1) / 2} ${yb + 2} L ${(x0 + x1) / 2 + 70} ${yf + 1} L ${(x0 + x1) / 2} ${yf + 34} Z`} fill={pal.lace} opacity={0.95} />
      {[-40, -20, 0, 20, 40].map((o) => (
        <circle key={o} cx={(x0 + x1) / 2 + o} cy={yf + 30 - Math.abs(o) * 0.7 - 6} r={2.6} fill={shade(pal.lace, 0.25)} />
      ))}
      {/* lamba: seramik gövde + pirinç boyun + abajur */}
      <g>
        <ellipse cx={LAMP.x} cy={LAMP.baseY} rx={26} ry={5} fill="#000" opacity={0.25} />
        <g transform={`translate(${LAMP.x} 0) scale(0.7 1) translate(${-LAMP.x} 0)`}>
        <path d={`M ${LAMP.x - 30} ${LAMP.baseY} Q ${LAMP.x - 46} ${LAMP.baseY - 50} ${LAMP.x - 22} ${LAMP.baseY - 90} L ${LAMP.x + 22} ${LAMP.baseY - 90} Q ${LAMP.x + 46} ${LAMP.baseY - 50} ${LAMP.x + 30} ${LAMP.baseY} Z`} fill={pal.plateRim} />
        <path d={`M ${LAMP.x + 6} ${LAMP.baseY - 90} L ${LAMP.x + 22} ${LAMP.baseY - 90} Q ${LAMP.x + 46} ${LAMP.baseY - 50} ${LAMP.x + 30} ${LAMP.baseY} L ${LAMP.x + 14} ${LAMP.baseY} Q ${LAMP.x + 30} ${LAMP.baseY - 50} ${LAMP.x + 6} ${LAMP.baseY - 90} Z`} fill={tint(pal.plateRim, 0.3)} />
        <path d={`M ${LAMP.x - 30} ${LAMP.baseY} Q ${LAMP.x - 46} ${LAMP.baseY - 50} ${LAMP.x - 22} ${LAMP.baseY - 90} L ${LAMP.x - 12} ${LAMP.baseY - 90} Q ${LAMP.x - 34} ${LAMP.baseY - 50} ${LAMP.x - 18} ${LAMP.baseY} Z`} fill={shade(pal.plateRim, 0.2)} />
        <path d={`M ${LAMP.x - 26} ${LAMP.baseY - 50} Q ${LAMP.x} ${LAMP.baseY - 40} ${LAMP.x + 26} ${LAMP.baseY - 50}`} stroke={pal.lace} strokeWidth={4} fill="none" opacity={0.8} />
        </g>
        <rect x={LAMP.x - 5} y={LAMP.shadeBot - 4} width={10} height={LAMP.baseY - 90 - LAMP.shadeBot + 4} fill={pal.brass} />
        <rect x={LAMP.x + 1} y={LAMP.shadeBot - 4} width={4} height={LAMP.baseY - 90 - LAMP.shadeBot + 4} fill={tint(pal.brass, 0.4)} />
        <path d={`M ${LAMP.x - 46} ${LAMP.shadeTop} L ${LAMP.x + 46} ${LAMP.shadeTop} L ${LAMP.x + 74} ${LAMP.shadeBot} L ${LAMP.x - 74} ${LAMP.shadeBot} Z`} fill={lampOn ? tint(BASE_SHADE_ON, 0) : shd.b} opacity={lampOn ? Math.min(1, 0.92 * flick) : 1} />
        <path d={`M ${LAMP.x - 46} ${LAMP.shadeTop} L ${LAMP.x - 22} ${LAMP.shadeTop} L ${LAMP.x - 40} ${LAMP.shadeBot} L ${LAMP.x - 74} ${LAMP.shadeBot} Z`} fill={lampOn ? '#F2B865' : shd.s} />
        <path d={`M ${LAMP.x + 30} ${LAMP.shadeTop} L ${LAMP.x + 46} ${LAMP.shadeTop} L ${LAMP.x + 74} ${LAMP.shadeBot} L ${LAMP.x + 52} ${LAMP.shadeBot} Z`} fill={lampOn ? '#FFF4D6' : shd.t} />
        <rect x={LAMP.x - 74} y={LAMP.shadeBot - 6} width={148} height={6} fill={lampOn ? '#F8C774' : shd.s} />
        <rect x={LAMP.x - 46} y={LAMP.shadeTop} width={92} height={5} fill={lampOn ? '#FFE7B0' : shd.t} />
        {lampOn && <ellipse cx={LAMP.x} cy={LAMP.shadeBot} rx={66} ry={7} fill="#FFF6DD" opacity={0.95 * glow} />}
      </g>
      {/* şarj kablosu: tabletten sehpanın sol kenarından sarkar, alttaki prize gider */}
      <path d={`M ${T.x + 6} ${T.y + T.h + 1} Q ${x0 - 8} ${yf - 4} ${x0 - 6} ${yf + 30} Q ${x0 - 2} ${yf + 110} ${SOCKET.x - 4} ${SOCKET.y + 12}`} stroke="#ECE9E2" strokeWidth={3} fill="none" />
      <path d={`M ${T.x + 6} ${T.y + T.h + 1} Q ${x0 - 8} ${yf - 4} ${x0 - 6} ${yf + 30} Q ${x0 - 2} ${yf + 110} ${SOCKET.x - 4} ${SOCKET.y + 12}`} stroke="#000" strokeOpacity={0.15} strokeWidth={3} fill="none" transform="translate(-2 3)" />
      {/* tablet (katlanır kılıf ayağında) */}
      <g transform={`rotate(${T.tilt} ${T.x + T.w / 2} ${T.y + T.h})`}>
        <path d={`M ${T.x + 14} ${T.y + T.h} L ${T.x + 30} ${T.y + 10} L ${T.x + 44} ${T.y + 10} L ${T.x + 30} ${T.y + T.h} Z`} fill={shade(pal.tabletCase, 0.2)} />
        <rect x={T.x - 5} y={T.y - 5} width={T.w + 10} height={T.h + 10} rx={7} fill={pal.tabletCase} />
        <rect x={T.x - 5} y={T.y - 5} width={T.w + 10} height={4} rx={2} fill={tint(pal.tabletCase, 0.3)} />
        <rect x={T.x} y={T.y} width={T.w} height={T.h} rx={2} fill={scr} />
        {/* jenerik içerik: başlık bandı, görsel kutusu, metin çubukları (okunur yazı yok) */}
        <rect x={T.x} y={T.y} width={T.w} height={9} fill="#4C7FB0" />
        <rect x={T.x + 5} y={T.y + 14} width={30} height={22} rx={2} fill="#A9C7A0" />
        <path d={`M ${T.x + 5} ${T.y + 36} L ${T.x + 16} ${T.y + 24} L ${T.x + 24} ${T.y + 31} L ${T.x + 29} ${T.y + 27} L ${T.x + 35} ${T.y + 36} Z`} fill="#6E9A6A" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={T.x + 40} y={T.y + 15 + i * 8} width={i === 3 ? 22 : 38} height={4} rx={2} fill="#8DA2B7" />
        ))}
        <rect x={T.x + 5} y={T.y + 42} width={T.w - 10} height={4} rx={2} fill="#8DA2B7" />
        <path d={`M ${T.x + T.w * 0.55} ${T.y} L ${T.x + T.w} ${T.y} L ${T.x + T.w} ${T.y + T.h * 0.35} Z`} fill="#fff" opacity={0.25} />
      </g>
      {/* ince belli çay bardağı + tabak + kaşık */}
      <g>
        <ellipse cx={TEA.x} cy={TEA.y + 1} rx={24} ry={5.5} fill="#000" opacity={0.18} />
        <ellipse cx={TEA.x} cy={TEA.y - 2} rx={22} ry={5.5} fill={pal.plate} />
        <ellipse cx={TEA.x} cy={TEA.y - 3} rx={18} ry={3.6} fill={shade(pal.plate, 0.08)} />
        <path d={`M ${TEA.x - 22} ${TEA.y - 2} Q ${TEA.x} ${TEA.y + 7} ${TEA.x + 22} ${TEA.y - 2}`} stroke={pal.plateRim} strokeWidth={2.4} fill="none" />
        {/* çay (lale gövde) */}
        <path d={`M ${TEA.x - 13} ${TEA.y - 42} Q ${TEA.x - 15} ${TEA.y - 28} ${TEA.x - 8} ${TEA.y - 22} Q ${TEA.x - 14} ${TEA.y - 12} ${TEA.x - 11} ${TEA.y - 4} L ${TEA.x + 11} ${TEA.y - 4} Q ${TEA.x + 14} ${TEA.y - 12} ${TEA.x + 8} ${TEA.y - 22} Q ${TEA.x + 15} ${TEA.y - 28} ${TEA.x + 13} ${TEA.y - 42} Z`} fill={pal.tea} />
        <path d={`M ${TEA.x + 4} ${TEA.y - 42} L ${TEA.x + 13} ${TEA.y - 42} Q ${TEA.x + 15} ${TEA.y - 28} ${TEA.x + 8} ${TEA.y - 22} Q ${TEA.x + 14} ${TEA.y - 12} ${TEA.x + 11} ${TEA.y - 4} L ${TEA.x + 5} ${TEA.y - 4} Q ${TEA.x + 8} ${TEA.y - 14} ${TEA.x + 3} ${TEA.y - 22} Q ${TEA.x + 8} ${TEA.y - 30} ${TEA.x + 4} ${TEA.y - 42} Z`} fill={tint(pal.tea, 0.3)} />
        <ellipse cx={TEA.x} cy={TEA.y - 42} rx={13} ry={2.6} fill={shade(pal.tea, 0.15)} />
        {/* cam */}
        <path d={`M ${TEA.x - 15} ${TEA.y - 52} Q ${TEA.x - 17} ${TEA.y - 30} ${TEA.x - 8} ${TEA.y - 22} Q ${TEA.x - 16} ${TEA.y - 12} ${TEA.x - 12} ${TEA.y - 2} L ${TEA.x + 12} ${TEA.y - 2} Q ${TEA.x + 16} ${TEA.y - 12} ${TEA.x + 8} ${TEA.y - 22} Q ${TEA.x + 17} ${TEA.y - 30} ${TEA.x + 15} ${TEA.y - 52} Z`} fill={pal.glass} opacity={0.22} stroke="#fff" strokeOpacity={0.55} strokeWidth={1.6} />
        <ellipse cx={TEA.x} cy={TEA.y - 52} rx={15} ry={3} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={1.6} />
        <path d={`M ${TEA.x + 9} ${TEA.y - 48} Q ${TEA.x + 12} ${TEA.y - 36} ${TEA.x + 6} ${TEA.y - 26}`} stroke="#fff" strokeWidth={2.4} fill="none" opacity={0.85} />
        <path d={`M ${TEA.x + 6} ${TEA.y - 50} L ${TEA.x + 16} ${TEA.y - 64}`} stroke={pal.steel} strokeWidth={2.4} strokeLinecap="round" />
        <path d={`M ${TEA.x + 14} ${TEA.y - 4} l 14 -2`} stroke={pal.steel} strokeWidth={2.6} strokeLinecap="round" />
        {/* şeker */}
        
        {[0, 1].map(steam)}
      </g>
    </g>
  );
};
const BASE_SHADE_ON = '#FFE2A6';

// ================================================================ priz
export const SOCKET = {x: px(L.sideTable.x0, 0) + 66, y: hY(0.3)};
export const Socket: React.FC<{pal: Pal}> = ({pal}) => (
  <g>
    <rect x={SOCKET.x - 18} y={SOCKET.y - 18} width={38} height={38} rx={7} fill="#000" opacity={0.14} transform="translate(-2 3)" />
    <rect x={SOCKET.x - 18} y={SOCKET.y - 18} width={36} height={36} rx={7} fill={pal.skirting} />
    <rect x={SOCKET.x - 18} y={SOCKET.y - 18} width={36} height={5} rx={3} fill={tint(pal.skirting, 0.3)} />
    <circle cx={SOCKET.x} cy={SOCKET.y} r={11} fill={shade(pal.skirting, 0.08)} />
    <circle cx={SOCKET.x - 4.5} cy={SOCKET.y} r={2.2} fill={shade(pal.skirting, 0.5)} />
    <circle cx={SOCKET.x + 4.5} cy={SOCKET.y} r={2.2} fill={shade(pal.skirting, 0.5)} />
    <rect x={SOCKET.x - 7} y={SOCKET.y + 6} width={14} height={14} rx={3} fill="#E9E6E0" />
  </g>
);

// ================================================================ aile fotoğrafı (yüz yok, siluet)
export const Photo: React.FC<{u: string; pal: Pal}> = ({u, pal}) => {
  const p = L.photo;
  const fr = tones(pal.frame);
  const w = p.x1 - p.x0;
  const h = p.y1 - p.y0;
  const ix = p.x0 + 18;
  const iy = p.y0 + 18;
  const iw = w - 36;
  const ih = h - 36;
  const mx = ix + 12;
  const my = iy + 12;
  const mw = iw - 24;
  const mh = ih - 24;
  const sil = (cx: number, by: number, hr: number, sw: number, c: string) => (
    <g>
      <path d={`M ${cx - sw} ${by} Q ${cx - sw} ${by - hr * 1.9} ${cx} ${by - hr * 2} Q ${cx + sw} ${by - hr * 1.9} ${cx + sw} ${by} Z`} fill={c} />
      <ellipse cx={cx} cy={by - hr * 2.9} rx={hr * 0.9} ry={hr} fill={c} />
    </g>
  );
  return (
    <g>
      <path d={`M ${(p.x0 + p.x1) / 2} ${p.y0 - 46} L ${p.x0 + 30} ${p.y0 + 4} M ${(p.x0 + p.x1) / 2} ${p.y0 - 46} L ${p.x1 - 30} ${p.y0 + 4}`} stroke={shade(pal.wall, 0.3)} strokeWidth={2} />
      <circle cx={(p.x0 + p.x1) / 2} cy={p.y0 - 46} r={4} fill={pal.brass} />
      <rect x={p.x0 - 10} y={p.y0 + 10} width={w} height={h} rx={4} fill="#000" opacity={0.25} filter={`url(#${u}soft)`} />
      <rect x={p.x0} y={p.y0} width={w} height={h} rx={4} fill={fr.b} />
      <path d={`M ${p.x0} ${p.y0} L ${p.x1} ${p.y0} L ${p.x1 - 18} ${p.y0 + 18} L ${p.x0 + 18} ${p.y0 + 18} Z`} fill={fr.s} />
      <path d={`M ${p.x1} ${p.y0} L ${p.x1} ${p.y1} L ${p.x1 - 18} ${p.y1 - 18} L ${p.x1 - 18} ${p.y0 + 18} Z`} fill={fr.t} />
      <path d={`M ${p.x0} ${p.y1} L ${p.x1} ${p.y1} L ${p.x1 - 18} ${p.y1 - 18} L ${p.x0 + 18} ${p.y1 - 18} Z`} fill={tint(pal.frame, 0.2)} />
      <path d={`M ${p.x0} ${p.y0} L ${p.x0 + 18} ${p.y0 + 18} L ${p.x0 + 18} ${p.y1 - 18} L ${p.x0} ${p.y1} Z`} fill={fr.d} />
      {[0.3, 0.7].map((f) => (
        <circle key={f} cx={p.x0 + w * f} cy={p.y0 + 9} r={3} fill={tint(pal.frame, 0.4)} />
      ))}
      <rect x={ix} y={iy} width={iw} height={ih} fill={pal.lace} />
      <rect x={ix} y={iy} width={iw} height={6} fill="#000" opacity={0.12} />
      {/* fotoğraf: yumuşak gökyüzü, tepe, üç siluet */}
      <svg x={mx} y={my} width={mw} height={mh} viewBox={`0 0 ${mw} ${mh}`}>
        <rect width={mw} height={mh} fill={mix(pal.photoBg, '#9FC3DA', 0.5)} />
        <rect y={mh * 0.55} width={mw} height={mh * 0.45} fill={mix(pal.photoBg, pal.leaf, 0.35)} />
        <path d={`M 0 ${mh * 0.6} Q ${mw * 0.4} ${mh * 0.45} ${mw} ${mh * 0.58} L ${mw} ${mh} L 0 ${mh} Z`} fill={mix(pal.photoBg, pal.leaf, 0.5)} />
        <circle cx={mw * 0.8} cy={mh * 0.18} r={10} fill="#FFF3D0" opacity={0.8} />
        {sil(mw * 0.3, mh, 13, 26, mix(pal.photoBg, '#5B4A44', 0.55))}
        {sil(mw * 0.62, mh, 14, 28, mix(pal.photoBg, '#4C4A5C', 0.55))}
        {sil(mw * 0.46, mh, 9, 18, mix(pal.photoBg, '#6E5048', 0.5))}
        <rect width={mw} height={mh} fill="#C9A56A" opacity={0.18} />
      </svg>
      <path d={`M ${mx + mw * 0.6} ${my} L ${mx + mw} ${my} L ${mx + mw} ${my + mh * 0.4} Z`} fill="#fff" opacity={0.22} />
    </g>
  );
};

// ================================================================ pencere + tül + fon perde + denizlik
export const WindowWall: React.FC<{u: string; pal: Pal; time: TimeOfDay; frame: number; seed: number; glow: number}> = ({u, pal, time, frame, seed, glow}) => {
  const w = L.window;
  const fw = 22;
  const eve = time === 'evening' || time === 'night';
  const pvc = tones(pal.pvc);
  const midX = (w.x0 + w.x1) / 2;
  const skyTop = eve ? (time === 'night' ? '#141A2E' : '#2D3566') : time === 'morning' ? '#8FB3D9' : '#9CC9EC';
  const skyBot = eve ? (time === 'night' ? '#2A2F4A' : '#D88A5E') : time === 'morning' ? '#F6C27A' : '#E3F1F8';
  const bA = eve ? '#2E2A3E' : '#D6C6AE';
  const bB = eve ? '#25233A' : '#C4B399';
  const win = eve ? '#FFC979' : '#8FA9BC';
  // karşı apartmanlar
  const blds = [
    {x: w.x0 - 20, y: w.y0 + 150, w: 170, c: bA},
    {x: w.x0 + 150, y: w.y0 + 90, w: 140, c: bB},
    {x: w.x0 + 290, y: w.y0 + 200, w: 160, c: bA},
  ];
  const sway = seeded(frame, seed + 5, 0.6);
  const rodY = w.y0 - 50;
  const tx0 = w.x0 - 60;
  const tx1 = w.x1 + 60;
  const hemY = w.y1 + 44;
  // tül kıvrımları
  const folds = 16;
  const fwid = (tx1 - tx0) / folds;
  let hem = `M ${tx0} ${rodY + 6}`;
  hem += ` L ${tx1} ${rodY + 6} L ${tx1 + sway * 3} ${hemY}`;
  for (let i = folds; i > 0; i--) {
    const xa = tx0 + (i - 0.5) * fwid + sway * 3;
    const xb = tx0 + (i - 1) * fwid + sway * 3;
    hem += ` Q ${xa} ${hemY + (i % 2 ? 12 : 4)} ${xb} ${hemY}`;
  }
  hem += ' Z';
  const dr = tones(pal.drape);
  const drape = (x0: number, x1: number, left: boolean) => {
    const n = 4;
    const ww = (x1 - x0) / n;
    const top = rodY + 4;
    const bot = BASE - 6;
    const s2 = sway * (left ? 1 : -1) * 2;
    return (
      <g>
        <path d={`M ${x0} ${top} L ${x1} ${top} Q ${x1 + 6 + s2} ${(top + bot) / 2} ${x1 + 10 + s2} ${bot} L ${x0 - 6 + s2} ${bot} Q ${x0 - 4} ${(top + bot) / 2} ${x0} ${top} Z`} fill={dr.b} />
        {[...Array(n)].map((_, i) => {
          const xa = x0 + i * ww;
          return (
            <g key={i}>
              <path d={`M ${xa + ww * 0.05} ${top} Q ${xa + ww * 0.3 + s2} ${(top + bot) / 2} ${xa + ww * 0.1 + s2 * 1.4} ${bot} L ${xa + ww * 0.42 + s2 * 1.4} ${bot} Q ${xa + ww * 0.5 + s2} ${(top + bot) / 2} ${xa + ww * 0.4} ${top} Z`} fill={dr.s} opacity={0.85} />
              <path d={`M ${xa + ww * 0.6} ${top} Q ${xa + ww * 0.72 + s2} ${(top + bot) / 2} ${xa + ww * 0.66 + s2 * 1.4} ${bot} L ${xa + ww * 0.8 + s2 * 1.4} ${bot} Q ${xa + ww * 0.84 + s2} ${(top + bot) / 2} ${xa + ww * 0.78} ${top} Z`} fill={dr.t} opacity={0.9} />
            </g>
          );
        })}
        <rect x={x0 - 4} y={top} width={x1 - x0 + 8} height={18} fill={dr.s} />
        <path d={`M ${x0 - 6 + s2} ${bot} L ${x1 + 10 + s2} ${bot} L ${x1 + 12 + s2} ${bot + 6} L ${x0 - 8 + s2} ${bot + 6} Z`} fill={dr.d} />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <linearGradient id={`${u}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBot} />
        </linearGradient>
        <clipPath id={`${u}glass`}>
          <rect x={w.x0 + fw} y={w.y0 + fw} width={w.x1 - w.x0 - fw * 2} height={w.y1 - w.y0 - fw * 2} />
        </clipPath>
        <radialGradient id={`${u}winglow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={eve ? '#FFB877' : '#FFF6E2'} stopOpacity={eve ? 0.12 : 0.5} />
          <stop offset="1" stopColor={eve ? '#FFB877' : '#FFF6E2'} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* pencerenin çevresinde duvara yayılan aydınlık */}
      {!eve && <ellipse cx={midX} cy={(w.y0 + w.y1) / 2} rx={520} ry={520} fill={`url(#${u}winglow)`} opacity={glow} />}
      {/* pencere girintisi (söve) */}
      <rect x={w.x0 - 16} y={w.y0 - 16} width={w.x1 - w.x0 + 32} height={w.y1 - w.y0 + 22} fill={shade(pal.wall, 0.1)} />
      <rect x={w.x0 - 16} y={w.y0 - 16} width={w.x1 - w.x0 + 32} height={8} fill={tint(pal.wall, 0.2)} />
      {/* dış görüntü */}
      <g clipPath={`url(#${u}glass)`}>
        <rect x={w.x0} y={w.y0} width={w.x1 - w.x0} height={w.y1 - w.y0} fill={`url(#${u}sky)`} />
        {!eve && (
          <g opacity={0.9}>
            <ellipse cx={w.x0 + 120} cy={w.y0 + 80} rx={70} ry={16} fill="#fff" opacity={0.7} />
            <ellipse cx={w.x0 + 300} cy={w.y0 + 120} rx={50} ry={11} fill="#fff" opacity={0.6} />
          </g>
        )}
        {blds.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={w.y1 - b.y} fill={b.c} />
            <rect x={b.x + b.w - 14} y={b.y} width={14} height={w.y1 - b.y} fill={shade(b.c, 0.12)} />
            <rect x={b.x - 4} y={b.y - 8} width={b.w + 8} height={10} fill={shade(b.c, 0.18)} />
            {[...Array(5)].map((_, r) =>
              [...Array(3)].map((__, c) => {
                const lit = eve ? hash(i * 31 + r * 7 + c, 2) > 0.45 : false;
                return (
                  <rect key={`${r}${c}`} x={b.x + 16 + c * ((b.w - 30) / 3)} y={b.y + 22 + r * 64} width={(b.w - 30) / 3 - 14} height={34} fill={lit ? win : eve ? '#1B1A2C' : win} opacity={eve && !lit ? 0.8 : 1} />
                );
              }),
            )}
            {!eve && [...Array(5)].map((_, r) => <rect key={r} x={b.x + 8} y={b.y + 58 + r * 64} width={b.w - 16} height={5} fill={shade(b.c, 0.2)} />)}
          </g>
        ))}
        {/* ağaç tepesi */}
        <g transform={`translate(${w.x1 - 90} ${w.y1 - 70}) rotate(${sway * 1.5})`}>
          <ellipse cx={0} cy={0} rx={90} ry={70} fill={eve ? '#1E2A2A' : '#6E9B5E'} />
          <ellipse cx={-30} cy={-30} rx={50} ry={40} fill={eve ? '#24302E' : '#86B271'} />
        </g>
        {/* cam yansıması */}
        <path d={`M ${w.x0 + 40} ${w.y0 + fw} L ${w.x0 + 110} ${w.y0 + fw} L ${w.x0 + 30} ${w.y1 - fw} L ${w.x0 + fw} ${w.y1 - fw} Z`} fill="#fff" opacity={eve ? 0.06 : 0.14} />
        <path d={`M ${midX + 40} ${w.y0 + fw} L ${midX + 70} ${w.y0 + fw} L ${midX + 10} ${w.y1 - fw} L ${midX - 20} ${w.y1 - fw} Z`} fill="#fff" opacity={eve ? 0.05 : 0.12} />
      </g>
      {/* PVC kasa ve kanat */}
      <path d={`M ${w.x0} ${w.y0} L ${w.x1} ${w.y0} L ${w.x1} ${w.y1} L ${w.x0} ${w.y1} Z M ${w.x0 + fw} ${w.y0 + fw} L ${w.x0 + fw} ${w.y1 - fw} L ${w.x1 - fw} ${w.y1 - fw} L ${w.x1 - fw} ${w.y0 + fw} Z`} fill={pvc.b} fillRule="evenodd" />
      <rect x={midX - 12} y={w.y0} width={24} height={w.y1 - w.y0} fill={pvc.b} />
      <rect x={midX + 6} y={w.y0} width={6} height={w.y1 - w.y0} fill={pvc.t} />
      <rect x={midX - 12} y={w.y0} width={5} height={w.y1 - w.y0} fill={pvc.s} />
      <rect x={w.x0} y={w.y0} width={w.x1 - w.x0} height={6} fill={pvc.t} />
      <rect x={w.x0 + fw} y={w.y0 + fw} width={w.x1 - w.x0 - fw * 2} height={6} fill={pvc.s} />
      <rect x={w.x0 + fw - 6} y={w.y0 + fw} width={6} height={w.y1 - w.y0 - fw * 2} fill={pvc.s} />
      {/* kol */}
      <rect x={midX + 16} y={(w.y0 + w.y1) / 2 - 6} width={12} height={46} rx={5} fill={pvc.t} />
      <rect x={midX + 16} y={(w.y0 + w.y1) / 2 - 6} width={12} height={12} rx={4} fill={pvc.s} />
      {/* mermer denizlik */}
      <rect x={w.x0 - 30} y={w.y1 - 2} width={w.x1 - w.x0 + 60} height={12} fill={tint(pal.cornice, 0.2)} />
      <rect x={w.x0 - 30} y={w.y1 + 10} width={w.x1 - w.x0 + 60} height={12} fill={shade(pal.cornice, 0.1)} />
      <rect x={w.x0 - 30} y={w.y1 + 22} width={w.x1 - w.x0 + 60} height={10} fill="#000" opacity={0.14} />
      {/* denizlikte sardunya (tülün arkasında) */}
      <g transform={`translate(${w.x1 - 70} ${w.y1 - 2})`}>
        <path d="M -26 0 L 26 0 L 20 -40 L -20 -40 Z" fill={pal.pot} />
        <path d="M 6 0 L 26 0 L 20 -40 L 4 -40 Z" fill={tint(pal.pot)} />
        <rect x={-23} y={-46} width={46} height={8} rx={3} fill={shade(pal.pot)} />
        {[[-26, -64, 22], [4, -78, 26], [26, -60, 20], [-6, -96, 18]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? pal.leaf : shade(pal.leaf, 0.1)} />
        ))}
        {[[-14, -110], [16, -104], [-30, -88], [30, -86]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={11} fill="#D8443A" />
            <circle cx={x + 3} cy={y - 3} r={5} fill="#F06B5C" />
          </g>
        ))}
      </g>
      {/* tül */}
      <path d={hem} fill={pal.tulle} opacity={eve ? 0.3 : 0.42} />
      {[...Array(folds)].map((_, i) => (
        <path key={i} d={`M ${tx0 + i * fwid + fwid * 0.3} ${rodY + 8} L ${tx0 + i * fwid + fwid * 0.42 + sway * 3} ${hemY}`} stroke={eve ? shade(pal.tulle, 0.5) : '#fff'} strokeWidth={fwid * 0.3} opacity={eve ? 0.18 : 0.35} />
      ))}
      {/* tül etek danteli */}
      {[...Array(folds * 2)].map((_, i) => (
        <circle key={i} cx={tx0 + (i + 0.5) * (fwid / 2) + sway * 3} cy={hemY - 8} r={5} fill="none" stroke={pal.tulle} strokeWidth={2} opacity={eve ? 0.35 : 0.6} />
      ))}
      {/* fon perdeler */}
      {drape(w.x0 - 120, w.x0 - 26, true)}
      {drape(w.x1 + 26, w.x1 + 120, false)}
      {/* korniş */}
      <rect x={w.x0 - 190} y={rodY - 7} width={w.x1 - w.x0 + 380} height={12} rx={6} fill={pal.brass} />
      <rect x={w.x0 - 190} y={rodY - 7} width={w.x1 - w.x0 + 380} height={4} rx={2} fill={tint(pal.brass, 0.4)} />
      {[w.x0 - 196, w.x1 + 196].map((x) => (
        <g key={x}>
          <circle cx={x} cy={rodY - 1} r={13} fill={pal.brass} />
          <circle cx={x + 4} cy={rodY - 5} r={5} fill={tint(pal.brass, 0.5)} />
        </g>
      ))}
      {[w.x0 - 120, w.x1 + 120].map((x) => (
        <rect key={x} x={x - 6} y={rodY - 4} width={12} height={22} fill={shade(pal.brass, 0.2)} />
      ))}
      {/* nazar boncuğu (sağ fon perdede) */}
      <g transform={`translate(${w.x1 + 74} ${1250}) rotate(${sway * 4})`}>
        <path d="M 0 -60 L 0 -14" stroke="#B33A3A" strokeWidth={2} />
        <circle cx={0} cy={0} r={15} fill="#2F5FB3" />
        <circle cx={0} cy={0} r={10} fill="#F4F1EA" />
        <circle cx={0} cy={0} r={6} fill="#6FB2E8" />
        <circle cx={0} cy={0} r={3} fill="#14233D" />
        <circle cx={5} cy={-6} r={3} fill="#fff" opacity={0.8} />
      </g>
    </g>
  );
};

// ================================================================ kalorifer peteği
export const Radiator: React.FC<{u: string; pal: Pal; time?: TimeOfDay}> = ({u, pal, time = 'day'}) => {
  const r = L.radiator;
  const x0 = px(r.x0, r.d);
  const x1 = px(r.x1, r.d);
  const y0 = py(r.y0, r.d);
  const y1 = py(r.y1, r.d);
  const eve = time === 'evening' || time === 'night';
  // tülden parlak görünmesin: gündüz ≈%8, akşam ≈%30 koyu
  const base = mix(pal.radiator, '#3A2E2A', eve ? 0.3 : 0.08);
  const rt = tones(base);
  const ribs: string[] = [];
  for (let x = x0 + 10; x < x1 - 6; x += 15) ribs.push(`M ${x} ${y0 + 22} L ${x} ${y1 - 12}`);
  return (
    <g>
      <defs>
        <linearGradient id={`${u}radform`} gradientUnits="userSpaceOnUse" x1={x0} y1={0} x2={x1} y2={0}>
          <stop offset="0" stopColor="#2A1E1A" stopOpacity={0.16} />
          <stop offset="0.55" stopColor="#2A1E1A" stopOpacity={0.03} />
          <stop offset="1" stopColor="#FFF4E0" stopOpacity={0.14} />
        </linearGradient>
        <linearGradient id={`${u}radao`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1A120E" stopOpacity={0.3} />
          <stop offset="1" stopColor="#1A120E" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* duvara düşen gölge (arkada, sola-aşağı) + denizlik altı ortam kapanması */}
      <rect x={x0 - 18} y={y0 + 14} width={x1 - x0 + 6} height={y1 - y0 + 10} rx={10} fill="#000" opacity={0.2} filter={`url(#${u}soft)`} />
      <rect x={r.x0 - 40} y={L.window.y1 + 30} width={r.x1 - r.x0 + 80} height={y0 - L.window.y1 - 20} fill={`url(#${u}radao)`} />
      {/* konsol */}
      {[x0 + 40, x1 - 40].map((x) => (
        <rect key={x} x={x - 6} y={y1 - 4} width={12} height={BASE - y1 - 30} fill={shade(base, 0.3)} />
      ))}
      {/* üst yüz (göz hizasının altında → görünür) */}
      <path d={M([{x: r.x0, y: r.y0}, {x: r.x1, y: r.y0}, {x: x1, y: y0}, {x: x0, y: y0}])} fill={rt.s} />
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={6} fill={rt.b} />
      <rect x={x0} y={y0} width={x1 - x0} height={18} rx={4} fill={rt.t} />
      {[...Array(Math.floor((x1 - x0 - 12) / 10))].map((_, i) => (
        <rect key={i} x={x0 + 8 + i * 10} y={y0 + 4} width={5} height={9} rx={2} fill={rt.s} />
      ))}
      <path d={ribs.join(' ')} stroke={rt.s} strokeWidth={6} />
      <path d={ribs.join(' ')} stroke={rt.t} strokeWidth={2.4} transform="translate(4 0)" />
      <rect x={x0} y={y1 - 14} width={x1 - x0} height={14} rx={5} fill={rt.s} />
      {/* biçim: sol gölgede, sağ ışıkta */}
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={6} fill={`url(#${u}radform)`} />
      <rect x={x0} y={y0} width={14} height={y1 - y0} fill={rt.d} opacity={0.22} />
      {/* vana + boru */}
      <rect x={x1 + 4} y={y1 - 34} width={30} height={20} rx={4} fill={pal.steel} />
      <rect x={x1 + 4} y={y1 - 34} width={30} height={6} rx={3} fill={tint(pal.steel, 0.4)} />
      <rect x={x1 + 10} y={y1 - 60} width={18} height={26} rx={5} fill={base} />
      <rect x={x1 + 20} y={y1 - 60} width={6} height={26} rx={3} fill={rt.t} />
      <rect x={x1 + 22} y={y1 - 14} width={10} height={BASE - y1 + 14} fill={pal.steel} />
      <rect x={x1 + 22} y={y1 - 14} width={3} height={BASE - y1 + 14} fill={shade(pal.steel, 0.2)} />
      <ellipse cx={x1 + 27} cy={BASE + 4} rx={12} ry={4} fill={tint(pal.steel, 0.2)} />
    </g>
  );
};

// ================================================================ köşede saksı bitkisi (kauçuk)
export const FloorPlant: React.FC<{u: string; pal: Pal; frame: number; seed: number}> = ({u, pal, frame, seed}) => {
  const d = 0.35;
  const x = px(2300, d);
  const fy = floorYAt(d);
  const lf = tones(pal.leaf);
  const pot = tones(pal.pot);
  const leaves: [number, number, number, number][] = [
    [-20, -520, -40, 1.1], [30, -560, 30, 1.0], [-60, -440, -70, 0.95], [60, -470, 60, 1.05], [-10, -620, -10, 0.9],
    [-80, -580, -50, 0.85], [80, -640, 40, 0.85], [0, -380, 80, 0.95], [-40, -340, -90, 0.9], [40, -700, 15, 0.8],
  ];
  return (
    <g>
      <ellipse cx={x} cy={fy} rx={90} ry={16} fill="#000" opacity={0.3} filter={`url(#${u}soft)`} />
      <path d={`M ${x - 4} ${fy - 150} Q ${x - 14} ${fy - 400} ${x} ${fy - 700}`} stroke={shade(pal.oak, 0.2)} strokeWidth={8} fill="none" />
      {leaves.map(([lx, ly, rot, s], i) => {
        const a = rot + seeded(frame, seed + i, 0.5) * 2.5;
        return (
          <g key={i} transform={`translate(${x + lx} ${fy + ly}) rotate(${a}) scale(${s})`}>
            <path d="M 0 0 Q 46 -30 40 -110 Q 0 -150 -6 -110 Q -30 -40 0 0 Z" fill={lf.b} />
            <path d="M 0 0 Q -30 -40 -6 -110 Q 2 -122 10 -124 Q -10 -60 0 0 Z" fill={lf.s} />
            <path d="M 4 -10 Q 30 -40 30 -100" stroke={lf.t} strokeWidth={4} fill="none" />
            <path d="M 0 0 Q 14 -60 10 -124" stroke={shade(pal.leaf, 0.28)} strokeWidth={2.4} fill="none" />
          </g>
        );
      })}
      {/* saksı */}
      <path d={`M ${x - 76} ${fy - 170} L ${x + 76} ${fy - 170} L ${x + 60} ${fy} L ${x - 60} ${fy} Z`} fill={pot.b} />
      <path d={`M ${x + 20} ${fy - 170} L ${x + 76} ${fy - 170} L ${x + 60} ${fy} L ${x + 18} ${fy} Z`} fill={pot.t} />
      <path d={`M ${x - 76} ${fy - 170} L ${x - 40} ${fy - 170} L ${x - 34} ${fy} L ${x - 60} ${fy} Z`} fill={pot.s} />
      <rect x={x - 82} y={fy - 186} width={164} height={22} rx={6} fill={pot.b} />
      <rect x={x - 82} y={fy - 186} width={164} height={6} rx={3} fill={pot.t} />
      <path d={`M ${x - 70} ${fy - 110} L ${x + 70} ${fy - 110}`} stroke={pot.d} strokeWidth={6} opacity={0.5} />
    </g>
  );
};

// ================================================================ tavan avizesi
export const CEILING_LAMP = {x: 1010, y: 300};
export const CeilingLamp: React.FC<{pal: Pal; on: boolean; frame: number; seed: number; glow: number}> = ({pal, on, frame, seed, glow}) => {
  const {x} = CEILING_LAMP;
  const top = py(CEIL, 2.9);
  const br = tones(pal.brass);
  const fl = 1 + 0.025 * seeded(frame, seed + 9, 2.1);
  const glass = on ? '#FFE9B8' : '#F1EAD9';
  const cup = (cx: number, cy: number, s: number) => (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <path d="M -30 0 Q -34 -26 -16 -34 L 16 -34 Q 34 -26 30 0 Q 0 12 -30 0 Z" fill={glass} opacity={on ? Math.min(1, fl) : 1} />
      <path d="M -30 0 Q -34 -26 -16 -34 L -6 -34 Q -20 -20 -16 4 Z" fill={on ? '#F5C77A' : shade(glass, 0.12)} />
      <path d="M 14 -32 Q 28 -24 26 -4" stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} />
      <ellipse cx={0} cy={-34} rx={16} ry={4} fill={br.s} />
    </g>
  );
  return (
    <g>
      <ellipse cx={x} cy={top + 6} rx={46} ry={12} fill={br.s} />
      <ellipse cx={x} cy={top + 2} rx={46} ry={10} fill={br.b} />
      <rect x={x - 4} y={top + 8} width={8} height={120} fill={br.b} />
      <rect x={x} y={top + 8} width={3} height={120} fill={br.t} />
      <ellipse cx={x} cy={top + 140} rx={22} ry={16} fill={br.b} />
      <ellipse cx={x + 6} cy={top + 134} rx={8} ry={6} fill={br.t} />
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${x} ${top + 140} Q ${x + s * 80} ${top + 150} ${x + s * 110} ${top + 116}`} stroke={br.b} strokeWidth={7} fill="none" />
      ))}
      <path d={`M ${x} ${top + 150} L ${x} ${top + 176}`} stroke={br.b} strokeWidth={7} />
      {cup(x - 110, top + 110, 1)}
      {cup(x + 110, top + 110, 1)}
      {cup(x, top + 210, 1.1)}
      
    </g>
  );
};

// ================================================================ halı (kilim desenli, perspektif doğru)
export const Rug: React.FC<{u: string; pal: Pal}> = ({u, pal}) => {
  const r = L.rug;
  const Wm = (r.x1 - r.x0) / PXM; // metre
  const Dm = r.d1 - r.d0;
  const map = (u: number, v: number) => {
    const d = r.d0 + v;
    const xw = r.x0 + u * PXM;
    return {x: px(xw, d), y: floorYAt(d)};
  };
  const quad = (u0: number, v0: number, u1: number, v1: number) => M([map(u0, v0), map(u1, v0), map(u1, v1), map(u0, v1)]);
  const polyUV = (a: [number, number][]) => M(a.map(([u, v]) => map(u, v)));
  const b = 0.2;
  const parts: React.ReactNode[] = [];
  // dış bordür
  parts.push(<path key="o" d={quad(0, 0, Wm, Dm)} fill={pal.rugBorder} />);
  parts.push(<path key="f" d={quad(b, b, Wm - b, Dm - b)} fill={pal.rugField} />);
  // bordür zikzak (eli belinde benzeri üçgen dizisi)
  const zig = (v0: number, v1: number, horiz: boolean) => {
    const n = horiz ? 16 : 14;
    const len = horiz ? Wm : Dm;
    const out: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * len;
      const w = i % 2 ? v1 : v0;
      out.push(horiz ? [t, w] : [w, t]);
    }
    return out;
  };
  const zz = (pts0: [number, number][]) => 'M ' + pts0.map(([u, v]) => {
    const q = map(u, v);
    return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  }).join(' L ');
  parts.push(
    <g key="z" fill="none" stroke={pal.rugGold} strokeWidth={4} strokeLinejoin="round">
      <path d={zz(zig(0.06, 0.14, true))} />
      <path d={zz(zig(Dm - 0.06, Dm - 0.14, true))} />
      <path d={zz(zig(0.06, 0.14, false))} />
      <path d={zz(zig(Wm - 0.06, Wm - 0.14, false))} />
    </g>,
  );
  // iç ince çerçeve
  parts.push(<path key="i1" d={quad(b + 0.04, b + 0.04, Wm - b - 0.04, Dm - b - 0.04)} fill="none" stroke={pal.rugMotif} strokeWidth={3} />);
  // orta madalyon: kademeli baklava
  const cu = Wm / 2;
  const cv = Dm / 2;
  const dia = (rx: number, ry: number) => polyUV([[cu, cv - ry], [cu + rx, cv], [cu, cv + ry], [cu - rx, cv]]);
  const hooked = (rx: number, ry: number) => {
    const st = 6;
    const a: [number, number][] = [];
    for (let i = 0; i < st; i++) {
      a.push([cu + (rx * i) / st, cv - ry + (ry * i) / st]);
      a.push([cu + (rx * (i + 1)) / st, cv - ry + (ry * i) / st]);
    }
    for (let i = 0; i < st; i++) {
      a.push([cu + rx - (rx * i) / st, cv + (ry * i) / st]);
      a.push([cu + rx - (rx * i) / st, cv + (ry * (i + 1)) / st]);
    }
    for (let i = 0; i < st; i++) {
      a.push([cu - (rx * i) / st, cv + ry - (ry * i) / st]);
      a.push([cu - (rx * (i + 1)) / st, cv + ry - (ry * i) / st]);
    }
    for (let i = 0; i < st; i++) {
      a.push([cu - rx + (rx * i) / st, cv - (ry * i) / st]);
      a.push([cu - rx + (rx * i) / st, cv - (ry * (i + 1)) / st]);
    }
    return polyUV(a);
  };
  parts.push(<path key="m1" d={hooked(0.62, 0.55)} fill={pal.rugBorder} />);
  parts.push(<path key="m2" d={dia(0.48, 0.42)} fill={pal.rugMotif} />);
  parts.push(<path key="m3" d={dia(0.32, 0.28)} fill={pal.rugField} />);
  parts.push(<path key="m4" d={dia(0.14, 0.12)} fill={pal.rugGold} />);
  // köşe motifleri ve serpiştirilmiş küçük baklavalar
  const small = (u: number, v: number, s: number, c: string, k: string) => (
    <path key={k} d={polyUV([[u, v - s], [u + s, v], [u, v + s], [u - s, v]])} fill={c} />
  );
  [[b + 0.18, b + 0.18], [Wm - b - 0.18, b + 0.18], [b + 0.18, Dm - b - 0.18], [Wm - b - 0.18, Dm - b - 0.18]].forEach(([u, v], i) => {
    parts.push(small(u, v, 0.12, pal.rugBorder, 'c' + i));
    parts.push(small(u, v, 0.06, pal.rugGold, 'cc' + i));
  });
  [[0.55, 0.62], [Wm - 0.55, 0.62], [0.55, Dm - 0.62], [Wm - 0.55, Dm - 0.62], [cu, b + 0.2], [cu, Dm - b - 0.2]].forEach(([u, v], i) => {
    parts.push(small(u, v, 0.07, pal.rugMotif, 's' + i));
  });
  // kenar püsküller: her püskül 3 lif, hafif yelpaze (ön kenar uzun, arka kenar kısa ve soluk)
  const frFront: string[] = [];
  const frBack: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const u0 = (i / 40) * Wm;
    for (let k = -1; k <= 1; k++) {
      const fan = k * 0.012 + (hash(i * 3 + k, 31) - 0.5) * 0.01;
      const lenF = 0.065 + hash(i * 3 + k, 32) * 0.02;
      const a = map(u0 + k * 0.006, Dm);
      const c = map(u0 + k * 0.006 + fan, Dm + lenF);
      frFront.push(`M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`);
      if (k === 0 || i % 2 === 0) {
        const b0 = map(u0 + k * 0.006, 0);
        const b1 = map(u0 + k * 0.006 + fan, -0.045);
        frBack.push(`M ${b0.x.toFixed(1)} ${b0.y.toFixed(1)} L ${b1.x.toFixed(1)} ${b1.y.toFixed(1)}`);
      }
    }
  }
  // atkı dokusu: ekranda ≈6 px aralıklı, perspektifte sıklaşan ince yatay çizgiler
  const back = map(0, 0).y;
  const front = map(0, Dm).y;
  const weave: string[] = [];
  for (let y = back + 3; y < front - 2; y += 6) {
    const d = depthAtFloorY(y);
    const v = d - r.d0;
    const a = map(0.03, v);
    const c = map(Wm - 0.03, v);
    const j = (hash(Math.round(y), 51) - 0.5) * 1.2;
    weave.push(`M ${a.x.toFixed(1)} ${(y + j).toFixed(1)} L ${c.x.toFixed(1)} ${(y - j).toFixed(1)}`);
  }
  const full = quad(0, 0, Wm, Dm);
  const fl = map(0, Dm);
  const fr2 = map(Wm, Dm);
  const ctr = map(Wm / 2, Dm / 2);
  return (
    <g>
      <defs>
        <clipPath id={`${u}rugclip`}>
          <path d={full} />
        </clipPath>
        <linearGradient id={`${u}rugdepth`} gradientUnits="userSpaceOnUse" x1={0} y1={back} x2={0} y2={front}>
          <stop offset="0" stopColor="#1C0E0A" stopOpacity={0.22} />
          <stop offset="0.45" stopColor="#1C0E0A" stopOpacity={0.04} />
          <stop offset="1" stopColor="#FFF1DC" stopOpacity={0.07} />
        </linearGradient>
        <radialGradient id={`${u}rugwear`} gradientUnits="userSpaceOnUse" cx={ctr.x} cy={ctr.y} r={360} gradientTransform={`translate(${ctr.x} ${ctr.y}) scale(1 0.42) translate(${-ctr.x} ${-ctr.y})`}>
          <stop offset="0" stopColor="#FFF4E0" stopOpacity={0.1} />
          <stop offset="1" stopColor="#FFF4E0" stopOpacity={0} />
        </radialGradient>
        <filter id={`${u}rugsh`} x="-5%" y="-50%" width="110%" height="200%">
          <feGaussianBlur stdDeviation={6} />
        </filter>
      </defs>
      {/* temas gölgesi: halının altında ve ön kenar boyunca yumuşak */}
      <path d={quad(-0.02, -0.02, Wm + 0.02, Dm + 0.03)} fill="#000" opacity={0.22} />
      <path d={`M ${fl.x} ${fl.y + 4} L ${fr2.x} ${fr2.y + 4} L ${fr2.x + 6} ${fr2.y + 14} L ${fl.x - 6} ${fl.y + 14} Z`} fill="#000" opacity={0.28} filter={`url(#${u}rugsh)`} />
      {parts}
      <g clipPath={`url(#${u}rugclip)`}>
        {/* atkı dokusu */}
        <path d={weave.join(' ')} stroke="#000" strokeWidth={1} opacity={0.07} />
        <path d={weave.join(' ')} stroke="#FFF6E8" strokeWidth={1} opacity={0.05} transform="translate(0 2)" />
        {/* derinlik: arka kenar gölgede, ön kenar aydınlık; ortası hafif aşınmış */}
        <rect x={fl.x - 50} y={back - 10} width={fr2.x - fl.x + 100} height={front - back + 20} fill={`url(#${u}rugdepth)`} />
        <ellipse cx={ctr.x} cy={ctr.y} rx={420} ry={180} fill={`url(#${u}rugwear)`} />
      </g>
      <path d={frBack.join(' ')} stroke={pal.rugMotif} strokeWidth={1.8} strokeLinecap="round" opacity={0.55} />
      <path d={frFront.join(' ')} stroke={shade(pal.rugMotif, 0.25)} strokeWidth={2.2} strokeLinecap="round" transform="translate(-1 1.5)" opacity={0.5} />
      <path d={frFront.join(' ')} stroke={pal.rugMotif} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
};
export const RUG_CORNERS = (() => {
  const r = L.rug;
  return {
    backLeft: {x: px(r.x0, r.d0), y: floorYAt(r.d0)},
    backRight: {x: px(r.x1, r.d0), y: floorYAt(r.d0)},
    frontLeft: {x: px(r.x0, r.d1), y: floorYAt(r.d1)},
    frontRight: {x: px(r.x1, r.d1), y: floorYAt(r.d1)},
  };
})();
