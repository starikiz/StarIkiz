// Taşıyıcı sistem kesit açılımı (xray): cephe → kolon (krem #F4F1EA), kiriş (turuncu #F2A93B), döşeme.
// Serinin diyagram renkleri zamandan bağımsızdır (her saatte aynı okunur).
import React from 'react';
import {shade, tint} from '../../characters/shared';
import {
  BAND_HEAD, BAND_SILL, BAND_WINDOWS, BASEMENT_FLOOR, BAY_KIND, BAY_W, BEAM_D, BX0, BX1, COLUMNS, COL_X, FOUND_BOTTOM, PARAPET_TOP, PAVE_Y,
  ROOF, SHOP, SLAB, SLAB_T, STARI_BALCONY, FAR_KERB_Y, ROAD_TOP, XRAY_WIPE, xrayWipeY, ENTRANCE,
} from './geometry';
import type {Ctx} from './ctx';

const CREAM = '#F4F1EA';
const ORANGE = '#F2A93B';
const SLABC = '#DCD5C6';
// İç hacim: sıcak arduvaz gri (setin sıcak paletinde kalır; krem kolon + turuncu kiriş üstünde net okunur)
const INTERIOR = '#5E5852';
const INTERIOR2 = '#6E6760';
// hayalet cephe: yarı saydam sıcak gri dolgu + açık mavi boşluklar
const INFILL = '#CFC6B6';
const OPENING = tint('#8FB3D9', 0.5);
const PERDE = '#7F8DA3'; // bodrum perde duvarı (açık beton)
const SOIL = '#6B5644';
const SOIL_LIP = '#2E241C';
const WARN = '#E5534B';
const GLASS = '#8FB3D9';

/** Kesit kenarı: yırtık/testere "kesit çizgisi" (deterministik) */
const jag = (x0: number, x1: number, y: number, step: number, amp: number, seed: number) => {
  const pts: string[] = [];
  const n = Math.max(2, Math.round((x1 - x0) / step));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const h = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
    const r = h - Math.floor(h);
    pts.push(`${x.toFixed(1)} ${(y + (i % 2 === 0 ? 0 : amp) + (r - 0.5) * amp * 0.8).toFixed(1)}`);
  }
  return pts;
};

export const Xray: React.FC<{c: Ctx; highlight?: string; xr?: number}> = ({c, highlight, xr = 1}) => {
  const id = c.id;
  const wipeY = xrayWipeY(xr);
  const E = XRAY_WIPE.edge;
  const scanOp = xr > 0.001 && xr < 0.999 ? Math.min(1, Math.min(xr, 1 - xr) * 12) : 0;
  // zemin kesiti: bina önünde toprağın açıldığı bölge (yırtık üst kenar = kesit çizgisi)
  const SX0 = BX0 - 70;
  const SX1 = BX1 + 70;
  const topEdge = jag(SX0, SX1, PAVE_Y + 2, 22, 7, 3);
  const botY = FOUND_BOTTOM + 26;
  const botEdge = jag(SX0 + 30, SX1 - 30, botY, 30, 10, 7).reverse();
  const soilPath = `M${topEdge.join(' L')} L${SX1 - 6} ${PAVE_Y + 60} L${SX1 - 24} ${botY - 14} L${botEdge.join(' L')} L${SX0 + 18} ${botY - 18} L${SX0 + 4} ${PAVE_Y + 50} Z`;
  const levels = [SLAB[0], SLAB[1], SLAB[2], SLAB[3], SLAB[4], SLAB[5], ROOF];
  const pulse = 0.55 + 0.45 * Math.sin(c.frame * 0.16);
  const hl = COLUMNS.find((k) => k.id === highlight);
  return (
    <g>
      <defs>
        <pattern id={id('brick')} width="24" height="12" patternUnits="userSpaceOnUse">
          <rect width="24" height="12" fill={INFILL} />
          <path d="M0 0.5 H24 M0 6.5 H24 M6 0 V6 M18 6 V12" stroke={shade(INFILL, 0.22)} strokeWidth="1" opacity="0.9" />
        </pattern>
        <pattern id={id('soil')} width="30" height="30" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" fill={SOIL} />
          <circle cx="6" cy="8" r="2" fill={tint(SOIL, 0.12)} />
          <circle cx="20" cy="18" r="2.6" fill={shade(SOIL, 0.2)} />
          <circle cx="26" cy="5" r="1.4" fill={tint(SOIL, 0.22)} />
          <circle cx="11" cy="24" r="1.6" fill={shade(SOIL, 0.12)} />
        </pattern>
        <pattern id={id('perde')} width="40" height="20" patternUnits="userSpaceOnUse">
          <rect width="40" height="20" fill={PERDE} />
          <circle cx="10" cy="10" r="1.6" fill={tint(PERDE, 0.25)} />
          <circle cx="30" cy="10" r="1.6" fill={tint(PERDE, 0.25)} />
          <circle cx="20" cy="4" r="1.1" fill={shade(PERDE, 0.15)} />
          <path d="M0 0.5 H40" stroke={tint(PERDE, 0.15)} strokeWidth="1" />
        </pattern>
        <filter id={id('hlGlow')} x="-300%" y="-80%" width="700%" height="260%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        {/* silme maskesi: yumuşak kenarlı, alttan yukarı */}
        <linearGradient id={id('wipeG')} x1="0" y1={wipeY - E / 2} x2="0" y2={wipeY + E / 2} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" />
          <stop offset="1" stopColor="#FFF" />
        </linearGradient>
        <mask id={id('wipe')} maskUnits="userSpaceOnUse" x={BX0 - 200} y={PARAPET_TOP - 200} width={BX1 - BX0 + 400} height={FOUND_BOTTOM - PARAPET_TOP + 400}>
          <rect x={BX0 - 200} y={wipeY - E / 2} width={BX1 - BX0 + 400} height={FOUND_BOTTOM + 200 - wipeY + E / 2} fill={`url(#${id('wipeG')})`} />
          <rect x={BX0 - 200} y={wipeY + E / 2 - 1} width={BX1 - BX0 + 400} height={Math.max(0, FOUND_BOTTOM + 200 - wipeY - E / 2 + 1)} fill="#FFF" />
        </mask>
        <filter id={id('scanGlow')} x="-5%" y="-400%" width="110%" height="900%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <clipPath id={id('soilClip')}>
          <path d={soilPath} />
        </clipPath>
        <linearGradient id={id('soilShade')} x1="0" y1={PAVE_Y} x2="0" y2={PAVE_Y + 60} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#140E0A" stopOpacity={0.45} />
          <stop offset="1" stopColor="#140E0A" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id('xrBg')} x1="0" y1={PARAPET_TOP} x2="0" y2={PAVE_Y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={INTERIOR2} />
          <stop offset="1" stopColor={INTERIOR} />
        </linearGradient>
      </defs>

      <g mask={`url(#${id('wipe')})`}>
      {/* zemin altı kesit: toprak, yırtık "kesit çizgisi" kenarı ile zemine oyulmuş açıklık */}

      <g clipPath={`url(#${id('soilClip')})`}>
        <rect x={SX0} y={PAVE_Y - 10} width={SX1 - SX0} height={botY - PAVE_Y + 40} fill={`url(#${id('soil')})`} />
        {/* altta kalan kaldırım/bordür/yol izleri (zeminin açıldığı okunsun) */}
        <g opacity={0.25}>
          <rect x={SX0} y={FAR_KERB_Y - 4} width={SX1 - SX0} height={ROAD_TOP - FAR_KERB_Y + 4} fill="#D3CFC7" />
          <rect x={SX0} y={ROAD_TOP} width={SX1 - SX0} height={6} fill="#3A3D44" />
          <rect x={SX0} y={1664} width={SX1 - SX0} height={5} fill="#ECE8DE" strokeDasharray="130 110" />
        </g>
        {/* iç gölge: üst kenardan içeri */}
        <rect x={SX0} y={PAVE_Y - 10} width={SX1 - SX0} height={80} fill={`url(#${id('soilShade')})`} />
      </g>
      {/* koyu kesit dudağı (üst kenar, 6 px) */}
      <path d={`M${topEdge.join(' L')}`} fill="none" stroke={SOIL_LIP} strokeWidth={6} strokeLinejoin="round" />
      {/* krem kesit tarama kenarı */}
      <path d={soilPath} fill="none" stroke={CREAM} strokeWidth={2.2} strokeDasharray="10 7" opacity={0.75} />
      <rect x={BX0 - 70} y={PAVE_Y - 3} width={BX1 - BX0 + 140} height={5} fill="#8E8B86" />

      {/* iç hacim */}
      <rect x={BX0} y={PARAPET_TOP} width={BX1 - BX0} height={BASEMENT_FLOOR - PARAPET_TOP} fill={`url(#${id('xrBg')})`} />

      {/* normal katlarda dolgu duvarlar (tuğla) + pencere boşlukları */}
      {[1, 2, 3, 4, 5].map((fl) => {
        const bottom = SLAB[fl];
        const top = (fl === 5 ? ROOF : SLAB[fl + 1]) + BEAM_D;
        return BAY_KIND.map((kind, b) => {
          const x0 = COL_X[b] + 11;
          const x1 = COL_X[b + 1] - 11;
          const head = top + 16;
          return (
            <g key={`${fl}-${b}`}>
              <rect x={x0} y={top} width={x1 - x0} height={bottom - top} fill={`url(#${id('brick')})`} opacity={0.35} />
              {kind === 'window' ? (
                <rect x={COL_X[b] + BAY_W / 2 + (b === 0 ? -8 : 8) - 44} y={head} width={88} height={bottom - 42 - head} fill={OPENING} fillOpacity={0.3} stroke={OPENING} strokeOpacity={0.6} strokeWidth={2} />
              ) : (
                <>
                  <rect x={COL_X[b] + 22} y={head} width={42} height={bottom - head} fill={OPENING} fillOpacity={0.3} stroke={OPENING} strokeOpacity={0.6} strokeWidth={2} />
                  <rect x={COL_X[b] + 76} y={head} width={84} height={bottom - 42 - head} fill={OPENING} fillOpacity={0.3} stroke={OPENING} strokeOpacity={0.6} strokeWidth={2} />
                </>
              )}
            </g>
          );
        });
      })}

      {/* zemin kat: dolgu yok, yalnız vitrin camı → yumuşak kat */}
      {[0, 1, 2].map((b) => (
        <rect key={b} x={COL_X[b] + 14} y={SHOP.glassTop} width={BAY_W - 28} height={SLAB[0] - SHOP.glassTop - 4} fill={OPENING} fillOpacity={0.14} stroke={OPENING} strokeOpacity={0.7} strokeWidth={2} strokeDasharray="10 6" />
      ))}
      <rect x={COL_X[3] + 13} y={SLAB[1] + BEAM_D} width={BAY_W - 26} height={SLAB[0] - SLAB[1] - BEAM_D} fill={`url(#${id('brick')})`} opacity={0.45} />
      <rect x={1435} y={1398} width={70} height={SLAB[0] - 1398} fill={OPENING} fillOpacity={0.3} stroke={OPENING} strokeOpacity={0.6} strokeWidth={2} />

      {/* bodrum perde duvarı (bant pencerenin denizliğine kadar) */}
      <rect x={BX0} y={BAND_SILL} width={BX1 - BX0} height={BASEMENT_FLOOR - BAND_SILL} fill={`url(#${id('perde')})`} />
      {/* perde duvarın üst yüzü (duvar burada BİTER): açık kenar + gölge */}
      <rect x={BX0} y={BAND_SILL} width={BX1 - BX0} height={4} fill={tint(PERDE, 0.45)} />
      <rect x={BX0} y={BAND_SILL + 4} width={BX1 - BX0} height={3} fill={shade(PERDE, 0.2)} opacity={0.7} />
      {/* bant pencere boşlukları: açık cam (3. değer) — duvar / boşluk / serbest kolon ayrı okunur */}
      {BAND_WINDOWS.map((bw) => (
        <g key={bw.id}>
          <rect x={bw.x} y={bw.y} width={bw.w} height={bw.h} fill="#CFE3F0" fillOpacity={0.55} stroke={GLASS} strokeOpacity={0.9} strokeWidth={2} />
          <path d={`M${bw.x + 8} ${bw.y + bw.h - 4} L${bw.x + 24} ${bw.y + 4}`} stroke="#FFFFFF" strokeWidth={3} opacity={0.5} />
          {[1, 2].map((m) => (
            <path key={m} d={`M${bw.x + (bw.w * m) / 3} ${bw.y} V${bw.y + bw.h}`} stroke={GLASS} strokeWidth={2} />
          ))}
          <rect x={bw.x - 4} y={bw.y + bw.h - 3} width={bw.w + 8} height={3} fill="#FFFFFF" opacity={0.85} />
        </g>
      ))}
      {/* bay 3 (giriş altı): duvar tam boy */}
      <rect x={COL_X[3] + 13} y={SLAB[0] + BEAM_D} width={BAY_W - 26} height={BAND_SILL - SLAB[0] - BEAM_D + 7} fill={`url(#${id('perde')})`} />

      {/* radye temel */}
      <rect x={BX0 - 26} y={BASEMENT_FLOOR} width={BX1 - BX0 + 52} height={FOUND_BOTTOM - BASEMENT_FLOOR} fill={SLABC} />
      <rect x={BX0 - 26} y={BASEMENT_FLOOR} width={BX1 - BX0 + 52} height={4} fill={tint(SLABC, 0.3)} />
      <rect x={BX0 - 26} y={FOUND_BOTTOM - 6} width={BX1 - BX0 + 52} height={6} fill={shade(SLABC, 0.2)} />
      <rect x={BX0 - 34} y={FOUND_BOTTOM} width={BX1 - BX0 + 68} height={5} fill="#8E8B86" />

      {/* kirişler (turuncu, 3 ton: üst ışık · ana · alt yüz gölge bandı) */}
      {levels.map((y, k) => {
        const bd = k === 0 ? BEAM_D : BEAM_D + 10; // kiriş, kolon genişliğinden derin okunur (zemin kat kirişi bant pencereye değmez)
        const y0 = y + SLAB_T - 1;
        const h = bd - SLAB_T + 1;
        const ub = k === 0 ? 5 : 7;
        return (
          <g key={k}>
            {/* kirişin dolguya düşen gölgesi (ışık sağ üstten) */}
            <rect x={BX0} y={y + bd} width={BX1 - BX0} height={6} fill="#2A2420" opacity={0.25} />
            <rect x={BX0} y={y0} width={BX1 - BX0} height={h} fill={ORANGE} />
            <rect x={BX0} y={y + bd - ub} width={BX1 - BX0} height={ub} fill={shade(ORANGE, 0.25)} />
            <rect x={BX0} y={y0} width={BX1 - BX0} height={3} fill={tint(ORANGE, 0.3)} />
          </g>
        );
      })}
      {/* döşemeler: kirişten biraz geniş ön alın + alt yüz gölgesi */}
      {levels.map((y, k) => (
        <g key={k}>
          <rect x={BX0 - 14} y={y} width={BX1 - BX0 + 28} height={SLAB_T} fill={SLABC} />
          <rect x={BX0 - 14} y={y} width={BX1 - BX0 + 28} height={2} fill={tint(SLABC, 0.45)} />
          <rect x={BX0 - 14} y={y + SLAB_T - 3} width={BX1 - BX0 + 28} height={3} fill={shade(SLABC, 0.2)} />
          <rect x={BX1 + 10} y={y} width={4} height={SLAB_T} fill={tint(SLABC, 0.35)} />
        </g>
      ))}
      {/* çatı parapeti */}
      <rect x={BX0 - 6} y={PARAPET_TOP} width={BX1 - BX0 + 12} height={ROOF - PARAPET_TOP} fill={INFILL} opacity={0.25} stroke={SLABC} strokeWidth={3} strokeOpacity={0.7} />

      {/* kolonlar (krem, 3 ton: sol gölge şeridi · ana · sağ ışık kenarı) + dolguya düşen gölge + taban yüzü */}
      {COLUMNS.map((col) => {
        const x = col.x - col.w / 2;
        const isHl = col.id === highlight;
        const base = isHl ? '#F7D9C4' : CREAM;
        const h = col.bottom - col.top;
        return (
          <g key={col.id}>
            <rect x={x - 7} y={col.top} width={7} height={h} fill="#2A2420" opacity={0.22} />
            <rect x={x} y={col.top} width={col.w} height={h} fill={base} />
            <rect x={x} y={col.top} width={8} height={h} fill={shade(base, 0.18)} />
            <rect x={x + col.w - 5} y={col.top} width={5} height={h} fill={tint(base, 0.5)} />
            <rect x={x - 1} y={col.bottom - 5} width={col.w + 2} height={5} fill={shade(base, 0.26)} />
          </g>
        );
      })}
      {/* kolon-kiriş düğümleri: biraz daha geniş krem kare (kiriş içinden geçen kolon) */}
      {levels.map((y, k) =>
        COL_X.map((x) => {
          const h = (k === 0 ? BEAM_D : BEAM_D + 10) - SLAB_T + 2;
          return (
            <g key={`${y}-${x}`}>
              <rect x={x - 15} y={y + SLAB_T - 1} width={30} height={h} fill={CREAM} />
              <rect x={x - 15} y={y + SLAB_T - 1} width={8} height={h} fill={shade(CREAM, 0.18)} />
              <rect x={x + 10} y={y + SLAB_T - 1} width={5} height={h} fill={tint(CREAM, 0.5)} />
              <rect x={x - 15} y={y + SLAB_T - 1 + h - 3} width={30} height={3} fill={shade(CREAM, 0.28)} />
            </g>
          );
        }),
      )}

      {/* vurgu: dış parıltı + nabız + ölçü çizgisi + etiket sekmesi */}
      {hl &&
        (() => {
          const seg = hl.free ?? {top: hl.top, bottom: hl.bottom};
          const x = hl.x - hl.w / 2;
          const dimX = x - 16;
          const tabW = 74;
          const tabH = 38;
          const tabX = hl.x - tabW / 2;
          const tabY = seg.top - 70 - pulse * 4;
          return (
            <g>
              <rect x={x - 14} y={seg.top - 10} width={hl.w + 28} height={seg.bottom - seg.top + 20} fill={WARN} opacity={0.6 * pulse} filter={`url(#${id('hlGlow')})`} />
              <rect x={x - 3} y={hl.top - 3} width={hl.w + 6} height={hl.bottom - hl.top + 6} fill="none" stroke={WARN} strokeWidth={4} opacity={0.95} />
              <rect x={x - 3} y={seg.top} width={hl.w + 6} height={seg.bottom - seg.top} fill={WARN} opacity={0.45 + 0.35 * pulse} />
              {/* serbest boy ölçü çizgisi (koyu zeminli, oklu) */}
              {hl.free && (
                <g strokeLinecap="round" strokeLinejoin="round">
                  <g stroke="#2A2420" strokeWidth={6} fill="none" opacity={0.75}>
                    <path d={`M${dimX} ${seg.top} V${seg.bottom}`} />
                    <path d={`M${dimX - 12} ${seg.top} H${dimX + 12} M${dimX - 12} ${seg.bottom} H${dimX + 12}`} />
                  </g>
                  <g stroke={CREAM} strokeWidth={2.6} fill="none">
                    <path d={`M${dimX} ${seg.top + 2} V${seg.bottom - 2}`} />
                    <path d={`M${dimX - 12} ${seg.top} H${dimX + 12} M${dimX - 12} ${seg.bottom} H${dimX + 12}`} />
                  </g>
                  <path d={`M${dimX} ${seg.top + 1} l-5 9 h10 Z M${dimX} ${seg.bottom - 1} l-5 -9 h10 Z`} fill={CREAM} stroke="#2A2420" strokeWidth={1} />
                </g>
              )}
              {/* etiket sekmesi (kolon kimliği) */}
              <g opacity={0.85 + 0.15 * pulse}>
                <path d={`M${hl.x} ${tabY + tabH + 12} l-8 -12 h16 Z`} fill={WARN} />
                <rect x={tabX} y={tabY} width={tabW} height={tabH} rx={9} fill={WARN} />
                <rect x={tabX} y={tabY} width={tabW} height={4} rx={2} fill={tint(WARN, 0.35)} />
                <text x={hl.x} y={tabY + 28} textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontWeight={800} fontSize={24} fill="#FFFFFF">
                  {hl.id}
                </text>
              </g>
            </g>
          );
        })()}
      {/* bant pencere hizası kesikli kılavuz (kısa kolon bölgesi) */}
      <path d={`M${BX0} ${BAND_HEAD} H${BX1}`} stroke={GLASS} strokeWidth={1.2} strokeDasharray="6 6" opacity={0.35} />

      {/* hayalet bağlam: balkon çıkmaları, dükkân tabelası/tentesi, giriş — "az önce gördüğümüz bina" */}
      <g fill="none" stroke={CREAM} strokeWidth={1.5} opacity={0.35}>
        {[1, 2, 3, 4, 5].map((fl) =>
          BAY_KIND.map((kind, b) =>
            kind === 'balcony' ? <rect key={`${fl}-${b}`} x={COL_X[b] - 3} y={SLAB[fl] - 51} width={BAY_W - 6 + 12} height={61} rx={2} /> : null,
          ),
        )}
        <rect x={SHOP.x0} y={SHOP.fasciaTop} width={SHOP.x1 - SHOP.x0} height={SHOP.fasciaBottom - SHOP.fasciaTop} />
        <path d={`M${SHOP.x0} ${SHOP.fasciaBottom + 6} L${COL_X[2]} ${SHOP.fasciaBottom + 6} L${COL_X[2] + 10} ${SHOP.fasciaBottom + 30} L${SHOP.x0 - 10} ${SHOP.fasciaBottom + 30} Z`} strokeDasharray="6 5" />
        <rect x={ENTRANCE.x - ENTRANCE.doorW / 2 - 12} y={ENTRANCE.doorTop - 12} width={ENTRANCE.doorW + 24} height={8} />
        <rect x={STARI_BALCONY.x0 - 9} y={STARI_BALCONY.railTop - 5} width={STARI_BALCONY.x1 - STARI_BALCONY.x0 + 18} height={7} />
      </g>
      </g>

      {/* silme cephesi: sıcak tarama çizgisi */}
      {scanOp > 0 && (
        <g opacity={scanOp}>
          <rect x={BX0 - 90} y={wipeY - 4} width={BX1 - BX0 + 180} height={8} fill="#FFE7B0" filter={`url(#${id('scanGlow')})`} />
          <rect x={BX0 - 80} y={wipeY - 1.5} width={BX1 - BX0 + 160} height={3} fill="#FFE7B0" />
          <rect x={BX0 - 80} y={wipeY - 0.5} width={BX1 - BX0 + 160} height={1} fill="#FFFFFF" opacity={0.8} />
        </g>
      )}
    </g>
  );
};
