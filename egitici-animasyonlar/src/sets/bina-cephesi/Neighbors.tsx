// Komşu binalar (arka plan): solda eski 4 katlı kiremit çatılı, sağda yeni 7 katlı. Aralıklarda yan cepheler.
import React from 'react';
import {HORIZON_Y, NEIGHBOR_L, NEIGHBOR_R, PAVE_Y, SIDE_DEPTH_F, persp} from './geometry';
import {BASE, LIGHT, mix, tri} from './palette';
import {hash01, wob, type Ctx} from './ctx';

/** Hava perspektifi: komşu binaların bütün renkleri gökyüzü pusuna doğru çekilir (gündüz açık mavi, akşam mor) */
export const hazeCtx = (c: Ctx, extra = 0): Ctx => {
  const target = c.lit ? '#6E5579' : c.time === 'morning' ? '#F2DCC0' : '#D5E7EE';
  const amt = (c.lit ? 0.25 : 0.2) + extra;
  const cache = new Map<string, string>();
  const g = (hex: string) => {
    let v = cache.get(hex);
    if (!v) {
      v = mix(c.g(hex), target, amt);
      cache.set(hex, v);
    }
    return v;
  };
  return {...c, g, t: (base, sa, la) => tri(g, base, sa, la), shadow: mix(c.shadow, target, amt * 0.6), shadowOp: c.shadowOp * 0.8};
};

/** Pencere çeşitlemesi (tohumlu): kepenk, kapalı perde, karanlık/boş daire */
type WinDress = 'none' | 'curtain' | 'dark';
const SimpleWindow: React.FC<{x: number; y: number; w: number; h: number; c: Ctx; n: number; wall: string; frame?: string; shutter?: number; dress?: WinDress}> = ({x, y, w, h, c, n, wall, frame, shutter = 0, dress = 'none'}) => {
  const fr = c.t(frame ?? mix(wall, '#FFFFFF', 0.25));
  // akşam: komşularda pencerelerin ≈ %40'ı yanar ve kısıktır — ana bina en parlak ışıklı kütle kalır
  const lit = c.lit && dress !== 'dark' && hash01(n * 3.7 + 1) > 0.6;
  const glassDay = mix(BASE.glassDay, '#A9B2BA', 0.5); // doygunluğu düşük cam
  const glassTop = lit ? mix(LIGHT.window, LIGHT.windowHot, 0.4) : c.g(mix(glassDay, '#FFFFFF', 0.2));
  const glassBot = lit ? LIGHT.window : c.g(dress === 'dark' ? '#3E4552' : mix(BASE.glassDeep, '#7A828C', 0.45));
  const op = lit ? (0.55 + 0.15 * c.glow) : 1;
  return (
    <g>
      <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} fill={c.g(mix(wall, '#3A3050', 0.25))} />
      <rect x={x} y={y} width={w} height={h} fill={fr.b} />
      <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill={glassBot} opacity={op} />
      <rect x={x + 4} y={y + 4} width={w - 8} height={(h - 8) * 0.5} fill={glassTop} opacity={op * 0.8} />
      {!lit && <path d={`M${x + 6} ${y + h - 6} L${x + w * 0.55} ${y + 6} L${x + w * 0.75} ${y + 6} L${x + 12} ${y + h - 6} Z`} fill="#FFFFFF" opacity={0.22} />}
      {lit && <rect x={x + 4} y={y + 4} width={(w - 8) * 0.3} height={h - 8} fill={mix(LIGHT.window, BASE.curtainC, 0.5)} opacity={0.7} />}
      {dress === 'curtain' && (
        <g>
          <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill={lit ? mix(LIGHT.window, '#E8D2B8', 0.5) : c.g('#D9CDBE')} opacity={0.92} />
          {[0.25, 0.5, 0.75].map((t) => (
            <rect key={t} x={x + 4 + (w - 8) * t - 1} y={y + 4} width={2} height={h - 8} fill={c.g('#B8A996')} opacity={0.6} />
          ))}
        </g>
      )}
      <rect x={x + w / 2 - 1.5} y={y + 3} width={3} height={h - 6} fill={fr.s} />
      {(shutter > 0 || dress === 'dark') && (
        <g>
          <rect x={x + 2} y={y + 2} width={w - 4} height={(h - 4) * (dress === 'dark' ? 1 : shutter)} fill={c.g(dress === 'dark' ? '#9C9A94' : BASE.shutter)} />
          {Array.from({length: Math.floor(((h - 4) * (dress === 'dark' ? 1 : shutter)) / 5)}, (_, i) => (
            <rect key={i} x={x + 2} y={y + 6 + i * 5} width={w - 4} height={1.2} fill={c.g(shadeHex(BASE.shutter))} />
          ))}
        </g>
      )}
      <rect x={x - 5} y={y + h} width={w + 10} height={4} fill={c.g(BASE.sill)} />
      <rect x={x - 5} y={y + h + 4} width={w + 10} height={2} fill={c.g(mix(wall, '#3A3050', 0.35))} />
    </g>
  );
};
const shadeHex = (h: string) => mix(h, '#4A4458', 0.25);
/** Tohumlu çeşitleme: ≈%30 kepenk (farklı yüksekliklerde), birkaç kapalı perde, tek karanlık daire */
const vary = (n: number) => {
  const h = hash01(n * 5.31 + 0.7);
  const shutter = h > 0.7 ? 0.2 + hash01(n * 2.17) * 0.7 : 0;
  const dress: WinDress = hash01(n * 9.13 + 2) > 0.86 ? 'curtain' : 'none';
  return {shutter, dress};
};

/** Yan cephe (perspektif trapezi): ön kenar x, alt yB, üst yT */
const sideFace = (x: number, yT: number, yB: number) => {
  const a = persp(x, yT, SIDE_DEPTH_F);
  const b = persp(x, yB, SIDE_DEPTH_F);
  return `M${x} ${yT} L${a.x} ${a.y} L${b.x} ${b.y} L${x} ${yB} Z`;
};

export const NeighborLeft: React.FC<{c: Ctx}> = ({c: c0}) => {
  const c = hazeCtx(c0, -0.04);
  const N = NEIGHBOR_L;
  const wall = c.t(BASE.neighborL);
  const roof = c.t('#B5654A');
  const floors = [1500, 1362, 1226, N.eave];
  const bays = 5;
  const bw = (N.x1 - N.x0) / bays;
  const eaveO = 26; // saçak taşması
  return (
    <g>
      {/* yan cephe (güneşe bakar → açık) + çatının yan yüzü */}
      {/* aralığın zemini (yan cephenin altında perspektifte kaçan kaldırım) */}
      {(() => {
        const a = persp(N.x1, PAVE_Y, SIDE_DEPTH_F);
        return <path d={`M${N.x1} ${PAVE_Y + 2} L${a.x} ${a.y} L${a.x + 260} ${a.y} L${a.x + 260} ${PAVE_Y + 2} Z`} fill={c.t(BASE.pavement).s} />;
      })()}
      <path d={sideFace(N.x1, N.eave, PAVE_Y)} fill={wall.l} />
      <path d={sideFace(N.x1, N.eave, N.eave + 18)} fill={c.g('#3A2E40')} opacity={0.25} />
      {(() => {
        const e = persp(N.x1 + eaveO, N.eave, SIDE_DEPTH_F);
        const r = persp(N.x1 - 160, N.ridge, (1 + SIDE_DEPTH_F) / 2);
        return <path d={`M${N.x1 + eaveO} ${N.eave} L${r.x} ${r.y} L${e.x} ${e.y} Z`} fill={roof.l} />;
      })()}
      {/* ön cephe */}
      <rect x={N.x0} y={N.eave} width={N.x1 - N.x0} height={PAVE_Y - N.eave} fill={wall.b} />
      <rect x={N.x0} y={1500} width={N.x1 - N.x0} height={PAVE_Y - 1500} fill={c.g('#9C968C')} />
      <rect x={N.x0} y={1496} width={N.x1 - N.x0} height={6} fill={c.g('#B4AEA4')} />
      {/* kat silmeleri */}
      {floors.slice(1, 3).map((y) => (
        <g key={y}>
          <rect x={N.x0} y={y - 4} width={N.x1 - N.x0} height={9} fill={wall.l} />
          <rect x={N.x0} y={y + 5} width={N.x1 - N.x0} height={3} fill={wall.s} />
        </g>
      ))}
      {/* pencereler (eski tip, dikey) */}
      {floors.slice(0, 3).map((fy, fi) =>
        Array.from({length: bays}, (_, b) => {
          const cx = N.x0 + bw * (b + 0.5);
          const isDoor = fi === 0 && b === 3;
          if (isDoor) {
            return (
              <g key={`${fi}-${b}`}>
                <rect x={cx - 34} y={fy - 108} width={68} height={108} fill={c.g('#6B4E3A')} />
                <rect x={cx - 28} y={fy - 102} width={26} height={90} fill={c.g('#7E5E46')} />
                <rect x={cx + 2} y={fy - 102} width={26} height={90} fill={c.g('#7E5E46')} />
                <rect x={cx - 44} y={fy - 118} width={88} height={8} fill={wall.l} />
              </g>
            );
          }
          const balcony = fi > 0 && (b === 1 || b === 2);
          return (
            <g key={`${fi}-${b}`}>
              <SimpleWindow x={cx - 30} y={fy - 112} w={60} h={balcony ? 106 : 80} c={c} n={fi * 10 + b + 50} wall={BASE.neighborL} frame="#E2DCCB" {...vary(fi * 10 + b + 50)} />
              {balcony && (
                <g>
                  <rect x={cx - 64} y={fy - 4} width={128} height={9} fill={wall.l} />
                  <rect x={cx - 64} y={fy + 5} width={128} height={4} fill={wall.s} />
                  <path d={`M${cx - 60} ${fy - 44} L${cx + 60} ${fy - 44}`} stroke={c.g('#4A4F58')} strokeWidth={4} />
                  {Array.from({length: 13}, (_, k) => (
                    <rect key={k} x={cx - 60 + k * 10} y={fy - 44} width={2.4} height={40} fill={c.g('#4A4F58')} />
                  ))}
                  <path d={`M${cx - 60 - 12} ${fy + 9} L${cx + 60 - 12} ${fy + 9} L${cx + 60 - 22} ${fy + 24} L${cx - 60 - 22} ${fy + 24} Z`} fill={c.shadow} opacity={c.shadowOp * 0.7} />
                </g>
              )}
            </g>
          );
        }),
      )}
      {/* saçak + kırma kiremit çatı */}
      <rect x={N.x0 - 20} y={N.eave - 6} width={N.x1 - N.x0 + 20 + eaveO} height={12} fill={c.g('#F0E8D8')} />
      <rect x={N.x0 - 20} y={N.eave + 6} width={N.x1 - N.x0 + 20 + eaveO} height={10} fill={c.shadow} opacity={c.shadowOp} />
      <path d={`M${N.x0 - 20} ${N.eave - 6} L${N.x0 + 60} ${N.ridge} L${N.x1 - 160} ${N.ridge} L${N.x1 + eaveO} ${N.eave - 6} Z`} fill={roof.b} />
      {/* kiremit sıraları */}
      {Array.from({length: 6}, (_, i) => {
        const y = N.ridge + 10 + i * 16;
        const t = (y - N.ridge) / (N.eave - 6 - N.ridge);
        const xl = N.x0 + 60 + (N.x0 - 20 - (N.x0 + 60)) * t;
        const xr = N.x1 - 160 + (N.x1 + eaveO - (N.x1 - 160)) * t;
        return <rect key={i} x={xl} y={y} width={xr - xl} height={4} fill={roof.s} opacity={0.6} />;
      })}
      <path d={`M${N.x1 - 160} ${N.ridge} L${N.x1 + eaveO} ${N.eave - 6} L${N.x1 - 40} ${N.eave - 6} Z`} fill={roof.l} opacity={0.5} />
      <rect x={N.x0 + 60} y={N.ridge - 5} width={N.x1 - 220 - N.x0} height={7} fill={roof.d} />
      {/* baca */}
      <rect x={260} y={N.ridge - 50} width={34} height={70} fill={wall.s} />
      <rect x={252} y={N.ridge - 58} width={50} height={10} fill={wall.d} />
      {/* aralığa doğru gölge (bina ile komşu arasındaki boşluk) */}
      <rect x={N.x1 - 14} y={N.eave} width={14} height={PAVE_Y - N.eave} fill={wall.s} opacity={0.6} />
    </g>
  );
};

export const NeighborRight: React.FC<{c: Ctx}> = ({c: c0}) => {
  const c = hazeCtx(c0);
  const N = NEIGHBOR_R;
  const wall = c.t(BASE.neighborR);
  const band = c.t('#8C8F96');
  const floorH = 132;
  const floors = Array.from({length: 7}, (_, i) => 1500 - 150 - i * floorH); // 1350 .. 558
  const bays = 5;
  const bw = (N.x1 - N.x0) / bays;
  const f = c.frame;
  return (
    <g>
      {/* yan cephe (güneşe sırtı dönük → gölge) */}
      {(() => {
        const a = persp(N.x0, PAVE_Y, SIDE_DEPTH_F);
        return <path d={`M${N.x0} ${PAVE_Y + 2} L${a.x} ${a.y} L${a.x - 260} ${a.y} L${a.x - 260} ${PAVE_Y + 2} Z`} fill={c.t(BASE.pavement).s} />;
      })()}
      <path d={sideFace(N.x0, N.top, PAVE_Y)} fill={wall.s} />
      <path d={sideFace(N.x0, N.top, PAVE_Y)} fill={c.shadow} opacity={0.18} />
      {[1350, 1218, 1086, 954, 822, 690].map((y) => {
        const a = persp(N.x0, y, SIDE_DEPTH_F);
        return <path key={y} d={`M${N.x0} ${y} L${a.x} ${a.y}`} stroke={wall.d} strokeWidth={3} opacity={0.5} />;
      })}
      {/* yan cephede küçük banyo pencereleri */}
      {[1290, 1158, 1026, 894, 762].map((y, i) => {
        const a = persp(N.x0, y, 0.93);
        const b = persp(N.x0, y + 26, 0.93);
        const a2 = persp(N.x0, y, 0.89);
        const b2 = persp(N.x0, y + 26, 0.89);
        return <path key={i} d={`M${a.x} ${a.y} L${a2.x} ${a2.y} L${b2.x} ${b2.y} L${b.x} ${b.y} Z`} fill={c.lit && i % 2 === 0 ? LIGHT.window : c.g('#6E7F96')} opacity={c.lit && i % 2 === 0 ? 0.4 * c.glow : 0.8} />;
      })}
      {/* ön cephe */}
      <rect x={N.x0} y={N.top} width={N.x1 - N.x0} height={PAVE_Y - N.top} fill={wall.b} />
      <rect x={N.x0} y={N.top} width={34} height={PAVE_Y - N.top} fill={wall.s} opacity={0.5} />
      {/* zemin kat: kepenkli dükkân */}
      <rect x={N.x0} y={1350} width={N.x1 - N.x0} height={150} fill={c.g('#6F737C')} />
      <rect x={N.x0 + 40} y={1370} width={420} height={126} fill={c.g('#B9BCC0')} />
      {Array.from({length: 24}, (_, i) => (
        <rect key={i} x={N.x0 + 40} y={1374 + i * 5.2} width={420} height={1.6} fill={c.g('#8E9298')} />
      ))}
      <rect x={N.x0 + 40} y={1362} width={420} height={10} fill={c.g('#4B4F57')} />
      <rect x={N.x0} y={1500} width={N.x1 - N.x0} height={PAVE_Y - 1500} fill={c.g('#8A8680')} />
      {/* kat bantları + pencereler */}
      {floors.map((fy, fi) => (
        <g key={fi}>
          <rect x={N.x0} y={fy - 6} width={N.x1 - N.x0} height={12} fill={band.b} />
          <rect x={N.x0} y={fy - 6} width={N.x1 - N.x0} height={3} fill={band.l} />
          {fi < 6 &&
            Array.from({length: bays}, (_, b) => {
              const cx = N.x0 + bw * (b + 0.5);
              const glassRail = b === 1 || b === 3;
              const n = fi * 7 + b + 200;
              // iki kapalı (camlı) balkon kutusu + tek karanlık/boş daire
              const boxed = glassRail && ((fi === 2 && b === 1) || (fi === 4 && b === 3));
              const v = vary(n);
              const dress: WinDress = fi === 1 && b === 4 ? 'dark' : v.dress;
              return (
                <g key={b}>
                  <SimpleWindow x={cx - 52} y={fy - 108} w={104} h={glassRail ? 100 : 70} c={c} n={n} wall={BASE.neighborR} shutter={v.shutter} dress={dress} />
                  {boxed && (
                    <g>
                      <rect x={cx - 72} y={fy - 118} width={144} height={116} fill={c.g('#AEB8C0')} />
                      <rect x={cx - 68} y={fy - 114} width={136} height={70} fill={c.lit && hash01(n) > 0.4 ? mix(LIGHT.window, '#FFFFFF', 0.1) : c.g('#9FB0BE')} opacity={c.lit ? 0.6 : 0.9} />
                      {[0, 1, 2, 3].map((k) => (
                        <rect key={k} x={cx - 68 + k * 44} y={fy - 114} width={4} height={70} fill={c.g('#E4E6E6')} />
                      ))}
                      <rect x={cx - 72} y={fy - 44} width={144} height={42} fill={c.g('#C9CED2')} />
                      <rect x={cx - 72} y={fy - 44} width={144} height={4} fill={c.g('#E4E6E6')} />
                    </g>
                  )}
                  {glassRail && !boxed && (
                    <g>
                      <rect x={cx - 70} y={fy - 46} width={140} height={44} fill={c.g('#BFD8E2')} opacity={0.45} />
                      {hash01(fi * 7.31 + b * 3.17 + 0.5) > 0.62 && (
                        <g>
                          <ellipse cx={cx - 40} cy={fy - 40} rx={16} ry={20} fill={c.g(BASE.leaf)} />
                          <ellipse cx={cx - 34} cy={fy - 48} rx={8} ry={9} fill={c.g(BASE.leafLight)} />
                          <rect x={cx - 50} y={fy - 26} width={20} height={22} fill={c.g('#B8643E')} />
                        </g>
                      )}
                      <rect x={cx - 70} y={fy - 48} width={140} height={4} fill={c.g('#9AA3AD')} />
                      <path d={`M${cx - 82} ${fy + 6} L${cx + 58} ${fy + 6} L${cx + 46} ${fy + 22} L${cx - 94} ${fy + 22} Z`} fill={c.shadow} opacity={c.shadowOp * 0.6} />
                    </g>
                  )}
                  {!glassRail && b === 4 && fi % 2 === 0 && (
                    // klima
                    <g>
                      <rect x={cx + 58} y={fy - 70} width={40} height={28} rx={3} fill={c.g(BASE.acUnit)} />
                      <circle cx={cx + 72} cy={fy - 56} r={9} fill={c.g('#9AA0A6')} />
                    </g>
                  )}
                </g>
              );
            })}
        </g>
      ))}
      <rect x={N.x0 - 6} y={N.top - 14} width={N.x1 - N.x0 + 12} height={16} fill={band.l} />
      {/* çatıda anten */}
      <g stroke={c.g('#4A4F58')} strokeWidth={3}>
        <path d={`M1960 ${N.top - 14} L1960 ${N.top - 110}`} />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${1938 + k * 4} ${N.top - 100 + k * 24} L${1982 - k * 4} ${N.top - 100 + k * 24 + wob(f, 9 + k, 0.4)}`} />
        ))}
      </g>
    </g>
  );
};

export {HORIZON_Y};
