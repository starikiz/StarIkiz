// Ana bina: Balıkesir tipi 6 katlı betonarme apartman (zemin kat dükkân + bodrum bant pencereleri)
import React from 'react';
import {
  AC_UNITS, BALCONY_DRESS, BAND_HEAD, BAND_SILL, BAND_WINDOWS, BAY_KIND, BAY_W, BEAM_D, BX0, BX1, COL_X, ENTRANCE, PARAPET_TOP, PAVE_Y, ROOF,
  ROOF_ITEMS, SHOP, SLAB, STARI_BALCONY, type BalconyDress,
} from './geometry';
import {BASE, LIGHT, mix} from './palette';
import {shade, tint} from '../../characters/shared';
import {hash01, wob, type Ctx} from './ctx';

// ------------------------------------------------------------------ pencere / kapı
/** Akşam/gece yanan pencere mi (tohumlu, ≈%60) — Opening ve akşam ışık taşması aynı kuralı kullanır */
export const isLitOpening = (c: Ctx, n: number) => c.lit && hash01(n * 1.91 + 7) > 0.38;
type OpeningProps = {x: number; y: number; w: number; h: number; c: Ctx; n: number; door?: boolean; shutter?: number; curtain?: string; mullion?: boolean};
export const Opening: React.FC<OpeningProps> = ({x, y, w, h, c, n, door, shutter = 0, curtain, mullion = true}) => {
  const fr = c.t(BASE.pvc, 0.14, 0.08);
  const wall = c.t(BASE.facade);
  const lit = isLitOpening(c, n);
  const tv = c.lit && n % 11 === 4;
  const cur = curtain ?? [BASE.curtainA, BASE.curtainB, BASE.curtainC][n % 3];
  const gid = c.id(lit ? 'glassLit' : 'glass');
  const gx = x + 4;
  const gy = y + 4;
  const gw = w - 8;
  const gh = h - 8;
  const flick = tv ? 0.75 + 0.25 * Math.sin(c.frame * 0.9 + n) * Math.sin(c.frame * 0.37) : 1;
  return (
    <g>
      {/* söve girintisi */}
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} fill={wall.s} />
      <rect x={x - 4} y={y - 4} width={w + 8} height={3} fill={wall.d} opacity={0.5} />
      {/* panjur kutusu */}
      <rect x={x - 2} y={y - 13} width={w + 4} height={10} fill={c.g(BASE.shutter)} />
      <rect x={x - 2} y={y - 5} width={w + 4} height={2} fill={c.g(mix(BASE.shutter, '#4A4458', 0.3))} />
      {/* PVC kasa */}
      <rect x={x} y={y} width={w} height={h} fill={fr.b} />
      <rect x={x} y={y} width={w} height={2} fill={fr.l} />
      <rect x={x} y={y + h - 2} width={w} height={2} fill={fr.s} />
      {/* cam */}
      <rect x={gx} y={gy} width={gw} height={gh} fill={`url(#${gid})`} opacity={lit ? 0.85 + 0.15 * c.glow : 1} />
      {tv && <rect x={gx} y={gy} width={gw} height={gh} fill={LIGHT.tv} opacity={0.35 * flick * c.glow} />}
      {/* perde: tül + yan perdeler (kıvrımlı) */}
      <rect x={gx} y={gy} width={gw} height={gh} fill={lit ? '#FFF2D8' : '#FFFFFF'} opacity={lit ? 0.18 : 0.14} />
      <path
        d={`M${gx} ${gy} L${gx + gw * 0.26} ${gy} C${gx + gw * 0.2} ${gy + gh * 0.4} ${gx + gw * 0.3} ${gy + gh * 0.7} ${gx + gw * 0.2} ${gy + gh} L${gx} ${gy + gh} Z`}
        fill={lit ? mix(cur, LIGHT.window, 0.45) : c.g(cur)}
        opacity={lit ? 0.9 : 0.8}
      />
      <path
        d={`M${gx + gw} ${gy} L${gx + gw * 0.8} ${gy} C${gx + gw * 0.86} ${gy + gh * 0.4} ${gx + gw * 0.76} ${gy + gh * 0.7} ${gx + gw * 0.84} ${gy + gh} L${gx + gw} ${gy + gh} Z`}
        fill={lit ? mix(cur, LIGHT.window, 0.35) : c.g(mix(cur, '#4A4458', 0.12))}
        opacity={lit ? 0.9 : 0.8}
      />
      {/* yansıma şeridi (gündüz) */}
      {!lit && <path d={`M${gx + gw * 0.35} ${gy + gh} L${gx + gw * 0.62} ${gy} L${gx + gw * 0.78} ${gy} L${gx + gw * 0.5} ${gy + gh} Z`} fill="#FFFFFF" opacity={c.sunny ? 0.28 : 0.1} />}
      {/* kasanın cama düşen gölgesi (ışık sağ üstten) */}
      {c.sunny && <path d={`M${gx} ${gy} L${gx + gw} ${gy} L${gx + gw} ${gy + gh} L${gx + gw - 4} ${gy + gh} L${gx + gw - 4} ${gy + 6} L${gx} ${gy + 6} Z`} fill={c.shadow} opacity={0.22} />}
      {/* kayıt / orta dikme */}
      {mullion && !door && <rect x={x + w / 2 - 2} y={y + 2} width={4} height={h - 4} fill={fr.b} />}
      {mullion && !door && <rect x={x + w / 2 - 2} y={y + 2} width={1.4} height={h - 4} fill={fr.s} />}
      {door && <rect x={x + 2} y={y + h * 0.55} width={w - 4} height={4} fill={fr.b} />}
      {door && <rect x={x + w - 9} y={y + h * 0.5} width={3} height={10} rx={1.5} fill={c.g('#9AA3AD')} />}
      {/* panjur (kısmen indirilmiş) */}
      {shutter > 0 && (
        <g>
          <rect x={x + 1} y={y + 1} width={w - 2} height={(h - 2) * shutter} fill={c.g(BASE.shutter)} />
          {Array.from({length: Math.max(0, Math.floor(((h - 2) * shutter) / 4.5))}, (_, i) => (
            <rect key={i} x={x + 1} y={y + 4 + i * 4.5} width={w - 2} height={1.1} fill={c.g(mix(BASE.shutter, '#4A4458', 0.28))} />
          ))}
          <rect x={x + 1} y={y + (h - 2) * shutter - 2} width={w - 2} height={3} fill={c.g(mix(BASE.shutter, '#4A4458', 0.4))} />
        </g>
      )}
      {/* mermer denizlik */}
      {!door && (
        <g>
          <rect x={x - 7} y={y + h} width={w + 14} height={5} fill={c.g(BASE.sill)} />
          <rect x={x - 7} y={y + h} width={w + 14} height={1.4} fill="#FFFFFF" opacity={0.6} />
          <rect x={x - 7} y={y + h + 5} width={w + 14} height={3} fill={wall.d} opacity={0.45} />
          {/* yağmur izi */}
          <rect x={x + 4} y={y + h + 8} width={w - 8} height={30} fill={`url(#${c.id('stain')})`} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ klima dış ünitesi
export const AcUnit: React.FC<{x: number; y: number; c: Ctx; n: number}> = ({x, y, c, n}) => {
  const b = c.t(BASE.acUnit, 0.16, 0.08);
  const rot = (c.frame * (6 + (n % 3) * 2) + n * 40) % 360;
  const w = 46;
  const h = 32;
  return (
    <g>
      {c.sunny && <path d={`M${x} ${y + 4} L${x + w} ${y + 4} L${x + w - 16} ${y + h + 14} L${x - 16} ${y + h + 14} Z`} fill={c.shadow} opacity={c.shadowOp * 0.8} />}
      {/* bakır borular (beyaz izoleli) ve yoğuşma hortumu */}
      <path d={`M${x + w} ${y + 8} C${x + w + 10} ${y + 8} ${x + w + 10} ${y - 10} ${x + w + 18} ${y - 18}`} stroke={c.g('#E9E6DE')} strokeWidth={4} fill="none" />
      <path d={`M${x + 6} ${y + h} C${x + 6} ${y + h + 18} ${x + 2} ${y + h + 30} ${x + 4} ${y + h + 44}`} stroke={c.g('#BFC4C8')} strokeWidth={2} fill="none" />
      {/* askı braketleri */}
      <rect x={x + 4} y={y + h} width={4} height={6} fill={c.g(BASE.metal)} />
      <rect x={x + w - 8} y={y + h} width={4} height={6} fill={c.g(BASE.metal)} />
      <rect x={x} y={y} width={w} height={h} rx={3} fill={b.b} />
      <rect x={x} y={y} width={w} height={4} rx={2} fill={b.l} />
      <rect x={x} y={y + h - 4} width={w} height={4} rx={2} fill={b.s} />
      {/* fan ızgarası — pervane döner */}
      <circle cx={x + 17} cy={y + 16} r={11.5} fill={b.d} />
      <g transform={`rotate(${rot} ${x + 17} ${y + 16})`} fill={b.s}>
        <path d={`M${x + 17} ${y + 16} L${x + 17 - 3} ${y + 6} L${x + 17 + 3} ${y + 6} Z`} />
        <path d={`M${x + 17} ${y + 16} L${x + 17 + 9.5} ${y + 19} L${x + 17 + 6} ${y + 23} Z`} />
        <path d={`M${x + 17} ${y + 16} L${x + 17 - 9.5} ${y + 19} L${x + 17 - 6} ${y + 23} Z`} />
      </g>
      <circle cx={x + 17} cy={y + 16} r={11.5} fill="none" stroke={b.b} strokeWidth={1.4} />
      <path d={`M${x + 6} ${y + 16} L${x + 28} ${y + 16} M${x + 17} ${y + 5} L${x + 17} ${y + 27}`} stroke={b.b} strokeWidth={1} />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={x + 33} y={y + 7 + k * 5} width={9} height={1.6} fill={b.s} />
      ))}
    </g>
  );
};

// ------------------------------------------------------------------ balkon parapeti (ön yüz)
export const BalconyFront: React.FC<{x0: number; x1: number; floorY: number; c: Ctx; dress?: BalconyDress; n: number; front?: boolean}> = ({x0, x1, floorY, c, dress, n, front}) => {
  const acc = c.t(BASE.facadeAccent);
  const top = floorY - 46;
  const f = c.frame;
  return (
    <g>
      {/* balkon üstü eşyalar (parapetin arkasından görünür) */}
      {dress === 'plants' && (
        <g>
          {[0, 1, 2].map((k) => {
            const px = x0 + 22 + k * 50;
            const sway = wob(f, n + k, 0.7) * 1.5;
            return (
              <g key={k}>
                <path d={`M${px - 10} ${top - 2} C${px - 16 + sway} ${top - 22} ${px - 2 + sway} ${top - 30} ${px + sway} ${top - 18} C${px + 4 + sway} ${top - 32} ${px + 18 + sway} ${top - 22} ${px + 10} ${top - 2} Z`} fill={c.g(BASE.leaf)} />
                <path d={`M${px - 2} ${top - 4} C${px + sway} ${top - 18} ${px + 8 + sway} ${top - 20} ${px + 10} ${top - 2} Z`} fill={c.g(BASE.leafLight)} />
                <circle cx={px - 5 + sway} cy={top - 22} r={4} fill={c.g('#D9473F')} />
                <circle cx={px + 7 + sway} cy={top - 26} r={3.6} fill={c.g('#E8605A')} />
                <circle cx={px + 1 + sway} cy={top - 16} r={3} fill={c.g('#C23A35')} />
                <path d={`M${px - 12} ${top - 4} L${px + 12} ${top - 4} L${px + 9} ${top + 6} L${px - 9} ${top + 6} Z`} fill={c.g('#B8643E')} />
              </g>
            );
          })}
        </g>
      )}
      {dress === 'chairs' && (
        <g>
          {/* çamaşır makinesi (kapaklı ön yükleme, lombozu parapet üstünden görünür) */}
          {(() => {
            const wm = c.t('#F1F0EB', 0.14, 0.08);
            const mx = x0 + 18;
            const my = top - 30;
            return (
              <g>
                <rect x={mx} y={my} width={42} height={34} rx={3} fill={wm.b} />
                <rect x={mx} y={my} width={8} height={34} fill={wm.s} />
                <rect x={mx + 37} y={my} width={5} height={34} fill={wm.l} />
                <rect x={mx} y={my} width={42} height={7} rx={2} fill={wm.l} />
                <rect x={mx + 26} y={my + 2} width={10} height={3} rx={1} fill={c.g('#8C949C')} />
                <circle cx={mx + 22} cy={my + 22} r={11} fill={c.g('#A9B3BC')} />
                <circle cx={mx + 22} cy={my + 22} r={8} fill={c.g('#3E4A58')} />
                <path d={`M${mx + 17} ${my + 18} q4 -4 9 -1`} stroke="#FFFFFF" strokeWidth={1.6} fill="none" opacity={0.6} />
              </g>
            );
          })()}
          {/* plastik sandalye (sırtlığı görünür) */}
          {(() => {
            const pc = c.t('#ECEBE5', 0.16, 0.08);
            const cx = x0 + 92;
            return (
              <g>
                <path d={`M${cx - 16} ${top + 2} L${cx - 18} ${top - 24} Q${cx} ${top - 32} ${cx + 18} ${top - 24} L${cx + 16} ${top + 2} Z`} fill={pc.b} />
                <path d={`M${cx - 16} ${top + 2} L${cx - 18} ${top - 24} Q${cx - 12} ${top - 28} ${cx - 8} ${top - 29} L${cx - 9} ${top + 2} Z`} fill={pc.s} />
                <path d={`M${cx + 12} ${top - 26} Q${cx + 16} ${top - 25} ${cx + 18} ${top - 24} L${cx + 16} ${top + 2} L${cx + 12} ${top + 2} Z`} fill={pc.l} />
                {[0, 1].map((k) => (
                  <rect key={k} x={cx - 10} y={top - 20 + k * 8} width={20} height={3} rx={1.5} fill={pc.d} opacity={0.55} />
                ))}
              </g>
            );
          })()}
          {/* saksı + 3 tonlu yaprak kümesi */}
          {(() => {
            const px = x1 - 30;
            const sway = wob(f, n + 3, 0.6) * 1.4;
            const lf = c.t(BASE.leaf, 0.22, 0.18);
            return (
              <g>
                <circle cx={px - 8 + sway} cy={top - 22} r={14} fill={lf.s} />
                <circle cx={px + 8 + sway} cy={top - 26} r={13} fill={lf.s} />
                <circle cx={px + sway} cy={top - 34} r={13} fill={lf.b} />
                <circle cx={px - 6 + sway} cy={top - 24} r={9} fill={lf.b} />
                <circle cx={px + 6 + sway} cy={top - 38} r={6} fill={lf.l} />
                <circle cx={px + 11 + sway} cy={top - 28} r={5} fill={lf.l} />
                <path d={`M${px - 12} ${top - 10} L${px + 12} ${top - 10} L${px + 9} ${top + 4} L${px - 9} ${top + 4} Z`} fill={c.g('#B8643E')} />
                <rect x={px - 13} y={top - 12} width={26} height={4} rx={1.5} fill={c.g('#CF7A50')} />
              </g>
            );
          })()}
        </g>
      )}
      {dress === 'laundry' && (
        <g>
          <path d={`M${x0 + 8} ${floorY - 104} Q${(x0 + x1) / 2} ${floorY - 96} ${x1 - 8} ${floorY - 104}`} stroke={c.g('#D8D8D8')} strokeWidth={1.4} fill="none" />
          {[
            [x0 + 22, 22, 34, '#E7EEF5'],
            [x0 + 52, 26, 40, '#D9746A'],
            [x0 + 88, 20, 28, '#F2E6C4'],
            [x0 + 116, 30, 46, '#7FA3C9'],
          ].map(([cx, w, h, col], k) => {
            const sw = wob(f, n + k * 0.6, 1.4) * 3;
            const yy = floorY - 102;
            return (
              <g key={k}>
                <path d={`M${(cx as number)} ${yy} L${(cx as number) + (w as number)} ${yy} L${(cx as number) + (w as number) + sw} ${yy + (h as number)} L${(cx as number) + sw} ${yy + (h as number)} Z`} fill={c.g(col as string)} />
                <path d={`M${(cx as number) + (w as number) * 0.6} ${yy} L${(cx as number) + (w as number)} ${yy} L${(cx as number) + (w as number) + sw} ${yy + (h as number)} L${(cx as number) + (w as number) * 0.6 + sw} ${yy + (h as number)} Z`} fill={c.g(mix(col as string, '#4A4458', 0.18))} />
                <rect x={(cx as number) + 2} y={yy - 2} width={3} height={5} fill={c.g('#E9A93B')} />
              </g>
            );
          })}
        </g>
      )}
      {dress === 'dish' && (
        <g>
          <path d={`M${x1 - 30} ${top + 4} L${x1 - 30} ${top - 16}`} stroke={c.g(BASE.metal)} strokeWidth={3} />
          <ellipse cx={x1 - 36} cy={top - 30} rx={20} ry={23} fill={c.g('#E9ECEE')} transform={`rotate(-18 ${x1 - 36} ${top - 30})`} />
          <ellipse cx={x1 - 33} cy={top - 31} rx={14} ry={17} fill={c.g('#D3D8DC')} transform={`rotate(-18 ${x1 - 33} ${top - 31})`} />
          <path d={`M${x1 - 36} ${top - 18} L${x1 - 58} ${top - 44}`} stroke={c.g(BASE.metal)} strokeWidth={2} />
          <rect x={x1 - 64} y={top - 50} width={8} height={8} fill={c.g('#9AA0A6')} />
        </g>
      )}
      {dress === 'glazed' && (
        <g>
          <rect x={x0 + 4} y={floorY - 116} width={x1 - x0 - 8} height={72} fill={c.lit ? mix(LIGHT.window, '#FFFFFF', 0.1) : c.g(BASE.glassDay)} opacity={c.lit ? 0.75 * c.glow + 0.1 : 0.9} />
          {!c.lit && <path d={`M${x0 + 30} ${floorY - 44} L${x0 + 70} ${floorY - 116} L${x0 + 92} ${floorY - 116} L${x0 + 52} ${floorY - 44} Z`} fill="#FFFFFF" opacity={0.3} />}
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={k} x={x0 + 4 + ((x1 - x0 - 12) / 4) * k} y={floorY - 116} width={4} height={72} fill={c.g(BASE.pvc)} />
          ))}
          <rect x={x0 + 4} y={floorY - 118} width={x1 - x0 - 8} height={4} fill={c.g(BASE.pvc)} />
        </g>
      )}
      {/* güneş gölgesi: parapet + döşeme ucu cepheye sol-alta düşer */}
      {!front && (
        <path
          d={`M${x0 - 6} ${top} L${x1 + 6} ${top} L${x1 + 6 + c.sdx * 70} ${floorY + 10 + c.sdy * 44} L${x0 - 6 + c.sdx * 70} ${floorY + 10 + c.sdy * 44} Z`}
          fill={c.shadow}
          opacity={c.shadowOp * 0.9}
        />
      )}
      {/* parapet */}
      <rect x={x0 - 6} y={top} width={x1 - x0 + 12} height={46 + 10} fill={acc.b} />
      <rect x={x0 - 6} y={top + 30} width={x1 - x0 + 12} height={26} fill={acc.s} opacity={0.35} />
      <rect x={x1 - 2} y={top} width={8} height={56} fill={acc.l} opacity={0.8} />
      <rect x={x0 - 6} y={top} width={6} height={56} fill={acc.s} />
      {/* küpeşte */}
      <rect x={x0 - 9} y={top - 5} width={x1 - x0 + 18} height={7} rx={2} fill={c.g(BASE.sill)} />
      <rect x={x0 - 9} y={top + 2} width={x1 - x0 + 18} height={2} fill={acc.d} opacity={0.5} />
      {/* döşeme ucu */}
      <rect x={x0 - 8} y={floorY + 4} width={x1 - x0 + 16} height={6} fill={acc.d} opacity={0.7} />
      {/* yağmur oluğu deliği + leke */}
      <rect x={x0 + 6} y={floorY + 6} width={5} height={7} fill={c.g('#9AA0A6')} />
      <rect x={x0 + 6} y={floorY + 13} width={5} height={22} fill={`url(#${c.id('stain')})`} />
    </g>
  );
};

// ------------------------------------------------------------------ bina
export const Building: React.FC<{c: Ctx}> = ({c}) => {
  const id = c.id;
  const wall = c.t(BASE.facade);
  const acc = c.t(BASE.facadeAccent);
  const plinth = c.t(BASE.plinth);
  const clad = c.t(BASE.shopClad);
  const f = c.frame;
  const upperFloors = [1, 2, 3, 4, 5];

  return (
    <g>
      <defs>
        <linearGradient id={id('facade')} x1={BX0} y1="0" x2={BX1} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={wall.s} stopOpacity={0.35} />
          <stop offset="0.25" stopColor={wall.b} stopOpacity={0} />
          <stop offset="1" stopColor={wall.l} stopOpacity={0.55} />
        </linearGradient>
        <linearGradient id={id('facadeV')} x1="0" y1={ROOF} x2="0" y2={SLAB[1]} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={c.sunny ? 0.12 : 0} />
          <stop offset="1" stopColor={c.shadow} stopOpacity={0.08} />
        </linearGradient>
        {/* anahtar ışık (güneş sağ üst): sağ kenar sıcak-açık → sol kenar serin-koyu */}
        <linearGradient id={id('keyWarm')} x1={BX1} y1={PARAPET_TOP} x2={BX0} y2={PAVE_Y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFE6B8" stopOpacity={0.3} />
          <stop offset="0.6" stopColor="#FFE6B8" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id('keyCool')} x1={BX0} y1="0" x2={BX1} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6B5A7A" stopOpacity={0.3} />
          <stop offset="0.45" stopColor="#6B5A7A" stopOpacity={0.1} />
          <stop offset="1" stopColor="#6B5A7A" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id('keyLow')} x1="0" y1={PARAPET_TOP} x2="0" y2={PAVE_Y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6B5A7A" stopOpacity={0} />
          <stop offset="0.6" stopColor="#6B5A7A" stopOpacity={0.06} />
          <stop offset="1" stopColor="#6B5A7A" stopOpacity={0.2} />
        </linearGradient>
        <linearGradient id={id('soffit')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFC27A" stopOpacity={0.5} />
          <stop offset="1" stopColor="#FFC27A" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id('sign')} x1="0" y1={SHOP.fasciaTop} x2="0" y2={SHOP.fasciaBottom} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.g('#4C7365')} />
          <stop offset="0.25" stopColor={c.g('#2F5A4C')} />
          <stop offset="1" stopColor={c.g('#22413A')} />
        </linearGradient>
        <linearGradient id={id('skyFill')} x1="0" y1={PARAPET_TOP} x2="0" y2={SLAB[1]} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7A6AA8" stopOpacity={0.2} />
          <stop offset="1" stopColor="#7A6AA8" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={id('winGlow')}>
          <stop offset="0" stopColor="#FFC27A" stopOpacity={0.3} />
          <stop offset="1" stopColor="#FFC27A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={id('stain')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.g('#6E6150')} stopOpacity={0.28} />
          <stop offset="1" stopColor={c.g('#6E6150')} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id('glass')} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={c.g(mix(BASE.glassDay, '#FFFFFF', 0.35))} />
          <stop offset="0.6" stopColor={c.g(BASE.glassDay)} />
          <stop offset="1" stopColor={c.g(BASE.glassDeep)} />
        </linearGradient>
        <linearGradient id={id('glassLit')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LIGHT.windowHot} />
          <stop offset="1" stopColor={LIGHT.window} />
        </linearGradient>
        <pattern id={id('plaster')} width="64" height="64" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="12" r="1.4" fill={wall.d} opacity="0.35" />
          <circle cx="40" cy="6" r="1" fill={wall.d} opacity="0.3" />
          <circle cx="26" cy="38" r="1.6" fill={wall.d} opacity="0.25" />
          <circle cx="54" cy="50" r="1.1" fill={wall.l} opacity="0.6" />
          <circle cx="14" cy="56" r="1" fill={wall.l} opacity="0.6" />
          <path d="M30 20 q8 -2 14 3" stroke={wall.s} strokeWidth="1" fill="none" opacity="0.3" />
        </pattern>
        <pattern id={id('serpme')} width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="5" r="1.6" fill={plinth.d} opacity="0.5" />
          <circle cx="15" cy="9" r="1.2" fill={plinth.l} opacity="0.7" />
          <circle cx="9" cy="17" r="1.4" fill={plinth.d} opacity="0.4" />
          <circle cx="19" cy="19" r="1" fill={plinth.l} opacity="0.6" />
        </pattern>
        <linearGradient id={id('shopGlass')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.lit ? LIGHT.shop : c.g('#8FA9BC')} />
          <stop offset="1" stopColor={c.lit ? mix(LIGHT.shop, LIGHT.window, 0.6) : c.g('#4E6476')} />
        </linearGradient>
      </defs>

      {/* ===== çatı üstü (parapetin arkası) ===== */}
      {/* asansör/merdiven kulesi */}
      <rect x={ROOF_ITEMS.penthouse.x0} y={ROOF_ITEMS.penthouse.top} width={ROOF_ITEMS.penthouse.x1 - ROOF_ITEMS.penthouse.x0} height={ROOF - ROOF_ITEMS.penthouse.top} fill={wall.b} />
      <rect x={ROOF_ITEMS.penthouse.x1 - 26} y={ROOF_ITEMS.penthouse.top} width={26} height={ROOF - ROOF_ITEMS.penthouse.top} fill={wall.l} />
      <rect x={ROOF_ITEMS.penthouse.x0 - 6} y={ROOF_ITEMS.penthouse.top - 8} width={ROOF_ITEMS.penthouse.x1 - ROOF_ITEMS.penthouse.x0 + 12} height={10} fill={acc.b} />
      <rect x={ROOF_ITEMS.penthouse.x0 + 30} y={ROOF_ITEMS.penthouse.top + 14} width={30} height={22} fill={c.lit ? LIGHT.window : c.g(BASE.glassDeep)} opacity={c.lit ? 0.6 * c.glow : 1} />
      {/* su depoları (yatay silindir, ayaklı) */}
      {ROOF_ITEMS.tanks.map((t, k) => {
        const tk = c.t(BASE.tank, 0.16, 0.06);
        return (
          <g key={k}>
            <rect x={t.x + 8} y={PARAPET_TOP - 14} width={4} height={20} fill={c.g(BASE.metal)} />
            <rect x={t.x + t.w - 12} y={PARAPET_TOP - 14} width={4} height={20} fill={c.g(BASE.metal)} />
            <rect x={t.x} y={PARAPET_TOP - 48} width={t.w} height={36} rx={16} fill={tk.b} />
            <rect x={t.x} y={PARAPET_TOP - 30} width={t.w} height={18} rx={9} fill={tk.s} />
            <rect x={t.x + 6} y={PARAPET_TOP - 44} width={t.w - 12} height={6} rx={3} fill={tk.l} />
            <rect x={t.x + t.w * 0.3} y={PARAPET_TOP - 48} width={2} height={36} fill={tk.s} opacity={0.6} />
            <rect x={t.x + t.w * 0.7} y={PARAPET_TOP - 48} width={2} height={36} fill={tk.s} opacity={0.6} />
            <rect x={t.x + t.w / 2 - 5} y={PARAPET_TOP - 54} width={10} height={7} rx={2} fill={tk.s} />
          </g>
        );
      })}
      {/* güneş enerjili su ısıtıcı */}
      {(() => {
        const s = ROOF_ITEMS.solar;
        const top = PARAPET_TOP - 70;
        return (
          <g>
            <path d={`M${s.x + 10} ${PARAPET_TOP} L${s.x + 18} ${top + 30} M${s.x + s.w - 10} ${PARAPET_TOP} L${s.x + s.w - 18} ${top + 30}`} stroke={c.g(BASE.metal)} strokeWidth={3} />
            <rect x={s.x} y={top - 22} width={s.w} height={22} rx={11} fill={c.g(BASE.tank)} />
            <rect x={s.x} y={top - 10} width={s.w} height={10} rx={5} fill={c.g(mix(BASE.tank, '#4A4458', 0.18))} />
            <path d={`M${s.x - 4} ${top + 46} L${s.x + 6} ${top} L${s.x + s.w - 6} ${top} L${s.x + s.w + 4} ${top + 46} Z`} fill={c.g(BASE.solar)} />
            <path d={`M${s.x + s.w * 0.55} ${top} L${s.x + s.w * 0.75} ${top} L${s.x + s.w * 0.55} ${top + 46} L${s.x + s.w * 0.35} ${top + 46} Z`} fill="#FFFFFF" opacity={c.sunny ? 0.22 : 0.08} />
            {[1, 2, 3].map((k) => (
              <path key={k} d={`M${s.x + 6 - 10 * (k / 4) * 0} ${top + k * 11.5} L${s.x + s.w - 6} ${top + k * 11.5}`} stroke={c.g(mix(BASE.solar, '#FFFFFF', 0.25))} strokeWidth={1.2} />
            ))}
          </g>
        );
      })()}
      {/* TV anteni */}
      <g stroke={c.g('#555B64')} strokeWidth={2.6} strokeLinecap="round">
        <path d={`M1368 ${PARAPET_TOP} L1368 ${PARAPET_TOP - 92}`} />
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M${1350 + k * 3} ${PARAPET_TOP - 86 + k * 14} L${1386 - k * 3} ${PARAPET_TOP - 86 + k * 14}`} />
        ))}
      </g>

      {/* ===== cephe duvarı ===== */}
      <rect x={BX0} y={ROOF - 2} width={BX1 - BX0} height={SLAB[1] + BEAM_D - ROOF + 2} fill={wall.b} />
      <rect x={BX0} y={ROOF - 2} width={BX1 - BX0} height={SLAB[1] + BEAM_D - ROOF + 2} fill={`url(#${id('plaster')})`} />
      <rect x={BX0} y={ROOF - 2} width={BX1 - BX0} height={SLAB[1] + BEAM_D - ROOF + 2} fill={`url(#${id('facade')})`} />
      <rect x={BX0} y={ROOF - 2} width={BX1 - BX0} height={SLAB[1] + BEAM_D - ROOF + 2} fill={`url(#${id('facadeV')})`} />
      {/* köşe pilastırları: sol gölge, sağ ışık */}
      <rect x={BX0} y={ROOF} width={14} height={SLAB[0] - ROOF} fill={wall.s} />
      <rect x={BX1 - 12} y={ROOF} width={12} height={SLAB[0] - ROOF} fill={wall.l} />
      <rect x={BX1 - 3} y={ROOF} width={3} height={SLAB[0] - ROOF} fill={c.sunny ? '#FFF3D6' : wall.l} opacity={0.8} />

      {/* kat bantları (döşeme alınları) */}
      {[...upperFloors.map((i) => SLAB[i]), ROOF].map((y, k) => (
        <g key={k}>
          <rect x={BX0} y={y - 3} width={BX1 - BX0} height={15} fill={acc.b} />
          <rect x={BX0} y={y - 3} width={BX1 - BX0} height={3} fill={acc.l} />
          <rect x={BX0} y={y + 10} width={BX1 - BX0} height={3} fill={acc.d} opacity={0.55} />
          {c.sunny && <rect x={BX0} y={y + 12} width={BX1 - BX0} height={6} fill={c.shadow} opacity={0.12} />}
        </g>
      ))}

      {/* ===== normal katlar: pencereler, balkonlar ===== */}
      {upperFloors.map((fl) => {
        const floorY = SLAB[fl];
        const ceil = fl === 5 ? ROOF : SLAB[fl + 1];
        const head = ceil + BEAM_D + 16;
        return (
          <g key={fl}>
            {BAY_KIND.map((kind, b) => {
              const x0 = COL_X[b];
              const n = fl * 4 + b;
              if (kind === 'window') {
                const w = 88;
                const sill = floorY - 42;
                const cx = x0 + BAY_W / 2 + (b === 0 ? -8 : 8);
                return <Opening key={b} x={cx - w / 2} y={head} w={w} h={sill - head} c={c} n={n} shutter={hash01(n * 2.3) > 0.72 ? 0.35 + hash01(n) * 0.4 : 0} />;
              }
              // balkon: kapı + pencere
              const dress = BALCONY_DRESS[fl]?.[b];
              return (
                <g key={b}>
                  {dress !== 'glazed' && (
                    <>
                      <Opening x={x0 + 22} y={head} w={42} h={floorY - head} c={c} n={n + 100} door mullion={false} />
                      <Opening x={x0 + 76} y={head} w={84} h={floorY - 42 - head} c={c} n={n} shutter={hash01(n * 3.1) > 0.75 ? 0.3 : 0} />
                    </>
                  )}
                  {dress === 'glazed' && <rect x={x0 + 10} y={head - 2} width={BAY_W - 20} height={floorY - head} fill={wall.s} />}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* yağmur iniş borusu (sağ köşe) */}
      <rect x={BX1 - 24} y={ROOF + 10} width={9} height={PAVE_Y - ROOF - 12} fill={c.g('#C9CDD0')} />
      <rect x={BX1 - 24} y={ROOF + 10} width={3} height={PAVE_Y - ROOF - 12} fill={c.g('#9EA3A8')} />
      {[860, 1110, 1360].map((y) => (
        <rect key={y} x={BX1 - 27} y={y} width={15} height={5} fill={c.g('#9EA3A8')} />
      ))}
      <path d={`M${BX1 - 24} ${PAVE_Y - 14} Q${BX1 - 24} ${PAVE_Y - 2} ${BX1 - 38} ${PAVE_Y - 2}`} stroke={c.g('#C9CDD0')} strokeWidth={9} fill="none" />

      {/* balkon parapetleri (cepheden taşar, gölge düşürür) */}
      {upperFloors.map((fl) =>
        BAY_KIND.map((kind, b) =>
          kind === 'balcony' ? (
            <BalconyFront key={`${fl}-${b}`} x0={COL_X[b] + 6} x1={COL_X[b + 1] - 6} floorY={SLAB[fl]} c={c} dress={BALCONY_DRESS[fl]?.[b]} n={fl * 4 + b} />
          ) : null,
        ),
      )}

      {/* klimalar */}
      {AC_UNITS.map(([, x, y], k) => (
        <AcUnit key={k} x={x} y={y} c={c} n={k} />
      ))}

      {/* cephe kabloları (elektrik / uydu) */}
      <g fill="none" stroke={c.g(BASE.cable)} strokeWidth={1.8} opacity={0.75}>
        <path d={`M${BX0} 1252 C900 1258 940 1258 1000 1250 L1004 1100 L1006 ${ROOF + 40}`} />
        <path d={`M${BX0 + 20} 1262 L${BX0 + 20} ${SLAB[1] + 30}`} />
      </g>
      {[1250, 1180, 1050, 900].map((y) => (
        <rect key={y} x={1001} y={y} width={7} height={4} fill={c.g('#BFC4C8')} />
      ))}

      {/* ===== parapet ===== */}
      <rect x={BX0 - 6} y={PARAPET_TOP} width={BX1 - BX0 + 12} height={ROOF - PARAPET_TOP + 2} fill={wall.b} />
      <rect x={BX0 - 6} y={PARAPET_TOP} width={BX1 - BX0 + 12} height={ROOF - PARAPET_TOP + 2} fill={`url(#${id('facade')})`} />
      <rect x={BX0 - 10} y={PARAPET_TOP - 6} width={BX1 - BX0 + 20} height={8} fill={c.g(BASE.sill)} />
      <rect x={BX0 - 10} y={PARAPET_TOP + 2} width={BX1 - BX0 + 20} height={3} fill={wall.d} opacity={0.5} />
      {/* çatı uydu çanağı */}
      <g>
        <path d={`M${ROOF_ITEMS.dish.x} ${PARAPET_TOP - 4} L${ROOF_ITEMS.dish.x + 4} ${ROOF_ITEMS.dish.y + 14}`} stroke={c.g(BASE.metal)} strokeWidth={3} />
        <ellipse cx={ROOF_ITEMS.dish.x} cy={ROOF_ITEMS.dish.y} rx={22} ry={26} fill={c.g('#EEF0F1')} transform={`rotate(-22 ${ROOF_ITEMS.dish.x} ${ROOF_ITEMS.dish.y})`} />
        <ellipse cx={ROOF_ITEMS.dish.x + 3} cy={ROOF_ITEMS.dish.y - 1} rx={16} ry={19} fill={c.g('#D5DADE')} transform={`rotate(-22 ${ROOF_ITEMS.dish.x} ${ROOF_ITEMS.dish.y})`} />
        <path d={`M${ROOF_ITEMS.dish.x} ${ROOF_ITEMS.dish.y + 12} L${ROOF_ITEMS.dish.x - 26} ${ROOF_ITEMS.dish.y - 16}`} stroke={c.g(BASE.metal)} strokeWidth={2} />
      </g>
      {/* güvercin (başını sallar) */}
      {(() => {
        const px = 1238;
        const py = PARAPET_TOP - 6;
        const bob = Math.max(0, Math.sin(f * 0.25 + c.seed)) * 3;
        return (
          <g>
            <ellipse cx={px} cy={py - 8} rx={11} ry={7} fill={c.g('#8C90A0')} />
            <ellipse cx={px + 3} cy={py - 9} rx={6} ry={4} fill={c.g('#A9ADBB')} />
            <circle cx={px + 10} cy={py - 15 + bob} r={4.4} fill={c.g('#7A7F90')} />
            <path d={`M${px + 14} ${py - 15 + bob} l4 1 l-4 1 Z`} fill={c.g('#E3A34A')} />
            <path d={`M${px - 10} ${py - 7} l-8 -2 l2 5 Z`} fill={c.g('#6E7282')} />
          </g>
        );
      })()}

      {/* ===== zemin kat: dükkân + giriş ===== */}
      <rect x={BX0} y={SLAB[1] + BEAM_D - 4} width={BX1 - BX0} height={SLAB[0] - SLAB[1] - BEAM_D + 4} fill={clad.b} />
      {/* kiriş/alın bandı */}
      <rect x={BX0} y={SLAB[1] + 8} width={BX1 - BX0} height={BEAM_D} fill={acc.s} />
      {/* giriş bölümü taş kaplama */}
      <rect x={COL_X[3] - 4} y={SLAB[1] + BEAM_D} width={BX1 - COL_X[3] + 4} height={SLAB[0] - SLAB[1] - BEAM_D} fill={c.g('#CFC4B0')} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <rect key={k} x={COL_X[3] - 4} y={SLAB[1] + BEAM_D + 22 + k * 22} width={BX1 - COL_X[3] + 4} height={1.6} fill={c.g('#B3A892')} />
      ))}
      {/* tabela panosu (yazısız, 3 ton: üst ışık · ana · alt gölge) + ortada genel ekmek piktogramı + iki tabela lambası */}
      {(() => {
        const x0 = SHOP.x0 - 6;
        const x1 = SHOP.x1 + 6;
        const y0 = SHOP.fasciaTop;
        const y1 = SHOP.fasciaBottom;
        const cx = (SHOP.x0 + SHOP.x1) / 2;
        const cy = (y0 + y1) / 2 + 1;
        const cream = c.lit ? '#FFE9C0' : c.g('#EFE3C4');
        return (
          <g>
            <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={`url(#${id('sign')})`} />
            <rect x={x0} y={y0} width={x1 - x0} height={3} fill={c.g('#6E9A88')} />
            <rect x={x0} y={y1 - 4} width={x1 - x0} height={4} fill={c.g('#18302A')} />
            <rect x={x1 - 5} y={y0} width={5} height={y1 - y0} fill={c.g('#5E8A78')} opacity={0.8} />
            {/* ince çerçeve çizgisi */}
            <rect x={x0 + 10} y={y0 + 6} width={x1 - x0 - 20} height={y1 - y0 - 12} fill="none" stroke={cream} strokeWidth={1.2} opacity={0.45} />
            {/* ortalanmış rozet + somun ekmek piktogramı (harfsiz) */}
            <ellipse cx={cx} cy={cy} rx={34} ry={11} fill={cream} />
            <path d={`M${cx - 22} ${cy + 4} Q${cx - 24} ${cy - 7} ${cx} ${cy - 7} Q${cx + 24} ${cy - 7} ${cx + 22} ${cy + 4} Z`} fill={c.g('#C98A45')} />
            <path d={`M${cx - 22} ${cy + 4} Q${cx} ${cy + 7} ${cx + 22} ${cy + 4} L${cx + 20} ${cy + 1} Q${cx} ${cy + 4} ${cx - 20} ${cy + 1} Z`} fill={c.g('#9A6230')} />
            {[-10, 0, 10].map((dx) => (
              <path key={dx} d={`M${cx + dx - 4} ${cy + 1} L${cx + dx + 4} ${cy - 5}`} stroke={c.g('#F3D9A8')} strokeWidth={2} strokeLinecap="round" />
            ))}
            {/* buğday başakları (iki yanda, simge) */}
            {[-1, 1].map((sd) => (
              <g key={sd} stroke={cream} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.85}>
                <path d={`M${cx + sd * 50} ${cy + 6} Q${cx + sd * 58} ${cy - 2} ${cx + sd * 70} ${cy - 6}`} />
                {[0, 1, 2].map((k) => (
                  <path key={k} d={`M${cx + sd * (54 + k * 5)} ${cy + 2 - k * 2.4} l${sd * 3} -5`} />
                ))}
              </g>
            ))}
            {/* tabela lambaları (kuğu boyunlu) */}
            {[SHOP.x0 + 90, SHOP.x1 - 90].map((lx, k) => (
              <g key={k}>
                <path d={`M${lx} ${y0} Q${lx} ${y0 - 14} ${lx + 12} ${y0 - 16}`} stroke={c.g('#2E343C')} strokeWidth={2.6} fill="none" />
                <path d={`M${lx + 6} ${y0 - 21} L${lx + 22} ${y0 - 19} L${lx + 18} ${y0 - 12} L${lx + 8} ${y0 - 13} Z`} fill={c.g('#3A4048')} />
                <rect x={lx + 9} y={y0 - 14} width={10} height={2.4} rx={1} fill={c.lit ? LIGHT.lampCore : c.g('#D9DCDE')} />
                {c.lit && <path d={`M${lx + 9} ${y0 - 12} L${lx + 19} ${y0 - 12} L${lx + 40} ${y1 - 2} L${lx - 14} ${y1 - 2} Z`} fill={LIGHT.lamp} opacity={0.22 * c.glow} />}
              </g>
            ))}
          </g>
        );
      })()}
      {/* vitrin camları */}
      {[0, 1, 2].map((b) => {
        const gx0 = COL_X[b] + 14;
        const gx1 = COL_X[b + 1] - 14;
        const isDoorBay = b === 2;
        const gw = isDoorBay ? gx1 - gx0 - 58 : gx1 - gx0;
        return (
          <g key={b}>
            <rect x={gx0} y={SHOP.glassTop} width={gw} height={SHOP.glassBottom - SHOP.glassTop} fill={`url(#${id('shopGlass')})`} opacity={c.lit ? 0.7 + 0.3 * c.glow : 1} />
            {/* raflar ve ürünler (soyut) */}
            {[0, 1, 2].map((r) => {
              const ry = SHOP.glassTop + 22 + r * 22;
              return (
                <g key={r}>
                  <rect x={gx0 + 6} y={ry} width={gw - 12} height={3} fill={c.lit ? '#C9A57A' : c.g('#3E4A58')} opacity={0.8} />
                  {Array.from({length: Math.floor((gw - 16) / 13)}, (_, k) => {
                    const hh = 8 + hash01(b * 50 + r * 9 + k) * 8;
                    const col = ['#D9734E', '#E9C25A', '#6FA7C9', '#8DBF6A', '#E8E1D2'][Math.floor(hash01(b * 31 + r * 7 + k * 3) * 5)];
                    return <rect key={k} x={gx0 + 8 + k * 13} y={ry - hh} width={9} height={hh} rx={1.5} fill={c.lit ? col : c.g(mix(col, '#2E3644', 0.55))} opacity={0.9} />;
                  })}
                </g>
              );
            })}
            {/* yansıma */}
            <path d={`M${gx0 + gw * 0.15} ${SHOP.glassBottom} L${gx0 + gw * 0.45} ${SHOP.glassTop} L${gx0 + gw * 0.62} ${SHOP.glassTop} L${gx0 + gw * 0.32} ${SHOP.glassBottom} Z`} fill="#FFFFFF" opacity={c.lit ? 0.08 : 0.24} />
            <rect x={gx0} y={SHOP.glassTop} width={gw} height={3} fill={clad.d} />
            {isDoorBay && (
              <g>
                <rect x={gx1 - 52} y={SHOP.glassTop - 6} width={52} height={SLAB[0] - SHOP.glassTop + 6} fill={c.g(BASE.doorAlu)} />
                <rect x={gx1 - 47} y={SHOP.glassTop} width={42} height={SLAB[0] - SHOP.glassTop - 6} fill={`url(#${id('shopGlass')})`} />
                <rect x={gx1 - 14} y={SHOP.glassTop + 40} width={4} height={18} rx={2} fill={c.g('#D5DADE')} />
              </g>
            )}
          </g>
        );
      })}
      {/* kepenk kutusu */}
      <rect x={SHOP.x0} y={SHOP.fasciaBottom} width={SHOP.x1 - SHOP.x0} height={10} fill={c.g('#AEB3B8')} />
      <rect x={SHOP.x0} y={SHOP.fasciaBottom + 8} width={SHOP.x1 - SHOP.x0} height={2} fill={c.g('#7E848B')} />
      {/* tente: dükkânın üç açıklığı boyunca, çizgili, dalgalı kenar, iki uçta yan yanak — hafif salınır */}
      {(() => {
        const x0 = SHOP.x0 - 4;
        const x1 = SHOP.x1 + 4;
        const y0 = SHOP.fasciaBottom + 6;
        const y1 = y0 + 30 + wob(f, 3 + c.seed, 1.2) * 1.2;
        const stripes = 22;
        const sw = (x1 - x0) / stripes;
        return (
          <g>
            {c.sunny && <path d={`M${x0} ${y1 + 2} L${x1} ${y1 + 2} L${x1 - 18} ${y1 + 26} L${x0 - 18} ${y1 + 26} Z`} fill={c.shadow} opacity={c.shadowOp * 0.8} />}
            {Array.from({length: stripes}, (_, k) => (
              <path key={k} d={`M${x0 + k * sw} ${y0} L${x0 + (k + 1) * sw} ${y0} L${x0 + (k + 1) * sw} ${y1} Q${x0 + (k + 0.5) * sw} ${y1 + 8} ${x0 + k * sw} ${y1} Z`} fill={c.g(k % 2 ? BASE.awningB : BASE.awningA)} />
            ))}
            <rect x={x0} y={y0} width={x1 - x0} height={8} fill={c.g('#FFFFFF')} opacity={0.18} />
            <rect x={x0} y={y1 - 8} width={x1 - x0} height={8} fill={c.shadow} opacity={0.15} />
            {/* yan yanaklar: sol gölgede, sağ ışıkta */}
            <path d={`M${x0} ${y0 - 2} L${x0} ${y1 + 4} L${x0 - 7} ${y1 + 1} L${x0 - 7} ${y0 + 2} Z`} fill={c.g(shade(BASE.awningA, 0.3))} />
            <path d={`M${x1} ${y0 - 2} L${x1} ${y1 + 4} L${x1 + 7} ${y1 + 1} L${x1 + 7} ${y0 + 2} Z`} fill={c.g(tint(BASE.awningA, 0.2))} />
            <rect x={x0 - 7} y={y0 - 4} width={x1 - x0 + 14} height={4} rx={2} fill={c.g('#4A5058')} />
          </g>
        );
      })()}
      {/* dükkân kolon kaplamaları (piyesler) */}
      {COL_X.slice(0, 4).map((x, k) => (
        <g key={k}>
          <rect x={x - 14} y={SHOP.fasciaBottom + 10} width={28} height={SLAB[0] - SHOP.fasciaBottom - 10} fill={clad.b} />
          <rect x={x + 8} y={SHOP.fasciaBottom + 10} width={6} height={SLAB[0] - SHOP.fasciaBottom - 10} fill={clad.l} />
          <rect x={x - 14} y={SHOP.fasciaBottom + 10} width={5} height={SLAB[0] - SHOP.fasciaBottom - 10} fill={clad.s} />
        </g>
      ))}
      {/* vitrin altı */}
      <rect x={SHOP.x0} y={SHOP.glassBottom} width={SHOP.x1 - SHOP.x0} height={SLAB[0] - SHOP.glassBottom} fill={clad.s} />
      {/* apartman girişi: sundurma + kapı */}
      {(() => {
        const ex = ENTRANCE.x;
        const dw = ENTRANCE.doorW;
        return (
          <g>
            <rect x={ex - dw / 2 - 8} y={ENTRANCE.doorTop - 8} width={dw + 16} height={SLAB[0] - ENTRANCE.doorTop + 8} fill={c.g('#8C857A')} />
            <rect x={ex - dw / 2} y={ENTRANCE.doorTop} width={dw} height={SLAB[0] - ENTRANCE.doorTop} fill={c.g(BASE.doorAlu)} />
            {[0, 1].map((k) => (
              <rect key={k} x={ex - dw / 2 + 5 + k * (dw / 2)} y={ENTRANCE.doorTop + 16} width={dw / 2 - 10} height={SLAB[0] - ENTRANCE.doorTop - 26} fill={c.lit ? mix(LIGHT.window, '#FFFFFF', 0.2) : c.g('#7E9AB0')} opacity={c.lit ? 0.6 + 0.3 * c.glow : 1} />
            ))}
            <rect x={ex - dw / 2 + 5} y={ENTRANCE.doorTop + 4} width={dw - 10} height={9} fill={c.lit ? LIGHT.window : c.g('#9DB5C6')} opacity={c.lit ? 0.7 : 1} />
            <rect x={ex - 2} y={ENTRANCE.doorTop + 44} width={4} height={18} fill={c.g('#D5DADE')} />
            {/* sundurma */}
            <rect x={ex - dw / 2 - 26} y={ENTRANCE.doorTop - 18} width={dw + 52} height={9} fill={c.g(BASE.sill)} />
            <rect x={ex - dw / 2 - 26} y={ENTRANCE.doorTop - 9} width={dw + 52} height={3} fill={c.g('#7E7A72')} />
            {c.sunny && <path d={`M${ex - dw / 2 - 26} ${ENTRANCE.doorTop - 6} L${ex + dw / 2 + 26} ${ENTRANCE.doorTop - 6} L${ex + dw / 2 + 8} ${ENTRANCE.doorTop + 22} L${ex - dw / 2 - 44} ${ENTRANCE.doorTop + 22} Z`} fill={c.shadow} opacity={c.shadowOp} />}
            {/* zil paneli + aplik */}
            <rect x={ex - dw / 2 - 22} y={1430} width={12} height={22} rx={2} fill={c.g('#B9BDC1')} />
            {[0, 1, 2, 3].map((k) => (
              <rect key={k} x={ex - dw / 2 - 19} y={1433 + k * 5} width={6} height={2.4} fill={c.g('#6E747B')} />
            ))}
            <rect x={ex + dw / 2 + 12} y={1410} width={10} height={16} rx={3} fill={c.lit ? LIGHT.lampCore : c.g('#E9E4D6')} />
            <rect x={ex + dw / 2 + 10} y={1407} width={14} height={4} fill={c.g('#4A4F58')} />
          </g>
        );
      })()}

      {/* ===== bodrum: serpme sıva, bant pencereler ===== */}
      <rect x={BX0} y={SLAB[0]} width={BX1 - BX0} height={PAVE_Y - SLAB[0]} fill={plinth.b} />
      <rect x={BX0} y={SLAB[0]} width={BX1 - BX0} height={PAVE_Y - SLAB[0]} fill={`url(#${id('serpme')})`} />
      <rect x={BX0} y={SLAB[0] - 2} width={BX1 - BX0} height={8} fill={c.g('#B8B2A6')} />
      <rect x={BX0} y={SLAB[0] + 6} width={BX1 - BX0} height={3} fill={plinth.d} opacity={0.6} />
      {/* sıçrama lekesi (kaldırım hizası) */}
      <rect x={BX0} y={PAVE_Y - 12} width={BX1 - BX0} height={12} fill={plinth.d} opacity={0.35} />
      {BAND_WINDOWS.map((bw, k) => {
        const alu = c.t('#A9B0B7', 0.2, 0.1);
        const litB = c.lit && k === 1;
        return (
          <g key={bw.id}>
            {/* söve girintisi */}
            <rect x={bw.x - 5} y={bw.y - 5} width={bw.w + 10} height={bw.h + 9} fill={plinth.d} />
            <rect x={bw.x - 5} y={bw.y - 5} width={bw.w + 10} height={3} fill={c.shadow} opacity={0.4} />
            {/* alüminyum kasa */}
            <rect x={bw.x} y={bw.y} width={bw.w} height={bw.h} fill={alu.b} />
            <rect x={bw.x} y={bw.y + bw.h - 2} width={bw.w} height={2} fill={alu.s} />
            {/* cam: üstte kaldırım yansıması, altta karanlık bodrum */}
            <rect x={bw.x + 3} y={bw.y + 3} width={bw.w - 6} height={bw.h - 6} fill={litB ? mix(LIGHT.window, '#8A6A4A', 0.3) : c.g('#26303C')} opacity={litB ? 0.75 * c.glow + 0.25 : 1} />
            {!litB && <rect x={bw.x + 3} y={bw.y + 3} width={bw.w - 6} height={(bw.h - 6) * 0.45} fill={c.g('#5E6E7E')} opacity={0.55} />}
            <path d={`M${bw.x + bw.w * 0.3} ${bw.y + bw.h - 3} L${bw.x + bw.w * 0.4} ${bw.y + 3} L${bw.x + bw.w * 0.48} ${bw.y + 3} L${bw.x + bw.w * 0.38} ${bw.y + bw.h - 3} Z`} fill="#FFFFFF" opacity={0.14} />
            {/* bölme kayıtları */}
            {[1, 2].map((m) => (
              <rect key={m} x={bw.x + (bw.w / 3) * m - 1.5} y={bw.y + 2} width={3} height={bw.h - 4} fill={alu.b} />
            ))}
            {/* güvenlik parmaklığı (ince, koyu) */}
            {Array.from({length: Math.floor(bw.w / 18)}, (_, m) => (
              <rect key={m} x={bw.x + 9 + m * 18} y={bw.y - 2} width={1.8} height={bw.h + 4} fill={c.g('#3A3F47')} opacity={0.7} />
            ))}
            {/* denizlik */}
            <rect x={bw.x - 7} y={BAND_SILL + 1} width={bw.w + 14} height={4} fill={c.g(BASE.sill)} />
            <rect x={bw.x - 7} y={BAND_SILL + 5} width={bw.w + 14} height={2} fill={plinth.d} opacity={0.6} />
          </g>
        );
      })}
      {/* bodrum ayakları (kısa kolonların yeri): hafif çıkıntı, sağ kenar ışık */}
      {COL_X.slice(0, 4).map((x, k) => (
        <g key={k}>
          <rect x={x - 13} y={SLAB[0] + 9} width={26} height={PAVE_Y - SLAB[0] - 9} fill={plinth.l} opacity={0.45} />
          <rect x={x + 9} y={SLAB[0] + 9} width={4} height={PAVE_Y - SLAB[0] - 9} fill={plinth.l} />
          <rect x={x - 13} y={SLAB[0] + 9} width={3} height={PAVE_Y - SLAB[0] - 9} fill={plinth.d} opacity={0.6} />
        </g>
      ))}
      {/* havalandırma ızgarası */}
      <rect x={1528} y={1518} width={30} height={20} fill={plinth.d} />
      {[0, 1, 2, 3].map((k) => (
        <rect key={k} x={1530} y={1521 + k * 4.5} width={26} height={2} fill={plinth.l} />
      ))}
      {/* giriş merdiveni (cepheye dik, öne doğru iner) + korkuluklar */}
      {(() => {
        const ex = ENTRANCE.x;
        const steps = 5;
        const rows = [];
        for (let k = 0; k < steps; k++) {
          const yT = SLAB[0] + k * 14;
          const half = 48 + k * 2.5;
          rows.push(
            <g key={k}>
              <rect x={ex - half} y={yT} width={half * 2} height={5} fill={c.g('#D8D2C6')} />
              <rect x={ex - half} y={yT + 5} width={half * 2} height={9} fill={c.g('#B4ADA0')} />
              <rect x={ex - half} y={yT + 12} width={half * 2} height={2} fill={c.g('#8E887C')} />
            </g>,
          );
        }
        return (
          <g>
            <path d={`M${ex - 50} ${SLAB[0]} L${ex - 62} ${PAVE_Y} L${ex - 58} ${PAVE_Y} L${ex - 48} ${SLAB[0]} Z`} fill={c.g('#8E887C')} />
            {rows}
            {[-1, 1].map((s) => (
              <g key={s} stroke={c.g('#4A4F58')} strokeWidth={3} strokeLinecap="round" fill="none">
                <path d={`M${ex + s * 46} ${SLAB[0] - 34} L${ex + s * 58} ${PAVE_Y - 30}`} />
                <path d={`M${ex + s * 46} ${SLAB[0] - 34} L${ex + s * 46} ${SLAB[0]}`} />
                <path d={`M${ex + s * 58} ${PAVE_Y - 30} L${ex + s * 58} ${PAVE_Y}`} />
              </g>
            ))}
          </g>
        );
      })()}
      {/* ===== büyük form ışığı: sağ (güneş) sıcak, sol soğuk ===== */}
      {!c.lit && (
        <g>
          <rect x={BX0 - 10} y={PARAPET_TOP - 6} width={BX1 - BX0 + 20} height={PAVE_Y - PARAPET_TOP + 6} fill={`url(#${id('keyWarm')})`} style={{mixBlendMode: 'screen'}} />
          <rect x={BX0 - 10} y={PARAPET_TOP - 6} width={BX1 - BX0 + 20} height={PAVE_Y - PARAPET_TOP + 6} fill={`url(#${id('keyCool')})`} style={{mixBlendMode: 'multiply'}} />
          <rect x={BX0 - 10} y={PARAPET_TOP - 6} width={BX1 - BX0 + 20} height={PAVE_Y - PARAPET_TOP + 6} fill={`url(#${id('keyLow')})`} style={{mixBlendMode: 'multiply'}} />
        </g>
      )}
      {c.lit && (
        <rect x={BX0 - 10} y={PARAPET_TOP - 6} width={BX1 - BX0 + 20} height={PAVE_Y - PARAPET_TOP + 6} fill={`url(#${id('keyCool')})`} style={{mixBlendMode: 'multiply'}} opacity={0.6} />
      )}
      {/* sağ pilastır + parapet kenarında ışık şeridi */}
      <rect x={BX1 - 10} y={PARAPET_TOP - 6} width={10} height={SLAB[1] + BEAM_D - PARAPET_TOP + 6} fill={c.lit ? LIGHT.window : '#FFF1D6'} opacity={c.lit ? 0.12 : 0.35} />
      <rect x={BX0 - 10} y={PARAPET_TOP - 6} width={BX1 - BX0 + 20} height={3} fill={c.lit ? '#C9B8E8' : '#FFF6E2'} opacity={c.lit ? 0.35 : 0.7} />

      {/* ===== akşam: (a) üst katlara soğuk gök ışığı, (b) yanan pencerelerin altına sıcak taşma ===== */}
      {c.lit && (
        <g>
          <rect x={BX0 - 10} y={PARAPET_TOP - 6} width={BX1 - BX0 + 20} height={SLAB[1] - PARAPET_TOP + 6} fill={`url(#${id('skyFill')})`} style={{mixBlendMode: 'multiply'}} />
          <g style={{mixBlendMode: 'screen'}} opacity={c.glow}>
            {upperFloors.map((fl) => {
              const floorY = SLAB[fl];
              return BAY_KIND.map((kind, b) => {
                const n = fl * 4 + b;
                const dress = BALCONY_DRESS[fl]?.[b];
                const pts: number[] = [];
                if (kind === 'window' && isLitOpening(c, n)) pts.push(COL_X[b] + BAY_W / 2 + (b === 0 ? -8 : 8));
                if (kind === 'balcony' && dress !== 'glazed') {
                  if (isLitOpening(c, n + 100)) pts.push(COL_X[b] + 43);
                  if (isLitOpening(c, n)) pts.push(COL_X[b] + 118);
                }
                if (dress === 'glazed') pts.push(COL_X[b] + BAY_W / 2);
                const ceil = fl === 5 ? ROOF : SLAB[fl + 1];
                return pts.map((x, k) => (
                  <g key={`${n}-${k}`}>
                    <ellipse cx={x} cy={floorY - (kind === 'balcony' ? 30 : 40)} rx={90} ry={60} fill={`url(#${id('winGlow')})`} />
                    {/* üstteki döşeme altına sıcak yıkama */}
                    <rect x={x - 56} y={ceil + 12} width={112} height={18} fill={`url(#${id('soffit')})`} />
                  </g>
                ));
              });
            })}
            {/* dükkân vitrininin üstündeki tente/soffit ve alın bandı sıcak */}
            <ellipse cx={(SHOP.x0 + SHOP.x1) / 2} cy={SHOP.fasciaBottom + 20} rx={330} ry={70} fill={`url(#${id('winGlow')})`} />
          </g>
        </g>
      )}

      {/* bina dibi temas gölgesi */}
      <rect x={BX0 - 10} y={PAVE_Y - 3} width={BX1 - BX0 + 20} height={5} fill={c.shadow} opacity={0.35} />
      {/* bodrum bant pencere üstü kiriş bandı (gölge) */}
      <rect x={BX0} y={BAND_HEAD - 9} width={BX1 - BX0} height={3} fill={plinth.d} opacity={0.3} />
    </g>
  );
};

/** Stari balkonunun parapeti — ön katmanda tekrar çizilir (Stari arkasından çıkar) */
export const StariParapet: React.FC<{c: Ctx}> = ({c}) => (
  <BalconyFront x0={STARI_BALCONY.x0} x1={STARI_BALCONY.x1} floorY={STARI_BALCONY.floorY} c={c} n={6} front />
);
