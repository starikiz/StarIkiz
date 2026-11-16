// Zemin: bina önü kaldırım, bordürler, asfalt yol, ön kaldırım (perspektif karo), ışık havuzları
import React from 'react';
import {
  BX0, BX1, EX, FAR_KERB_Y, FAR_LAMP, HORIZON_Y, NEAR_KERB_Y, NEAR_LAMP, NEAR_PAVE_Y, PAVE_Y, ROAD_BOTTOM, ROAD_TOP, SHOP, TACTILE_Y, TREE, VP_X,
  pxPerMeterAt,
} from './geometry';
import {BASE, LIGHT, mix} from './palette';
import {hash01, type Ctx} from './ctx';

const F = 2061;
const scaleAtY = (y: number) => (y - HORIZON_Y) / 350; // f · kamera yüksekliği (px·m): y = HORIZON_Y + F / d
const yAtD = (d: number) => HORIZON_Y + F / d;
/** VP'den geçen ışın üzerinde, y'deki x (alt kenarda xb olan doğru) */
const rayX = (xb: number, yb: number, y: number) => VP_X + ((xb - VP_X) * (y - HORIZON_Y)) / (yb - HORIZON_Y);

export const Ground: React.FC<{c: Ctx}> = ({c}) => {
  const id = c.id;
  const pave = c.t(BASE.pavement);
  const kerb = c.t(BASE.kerb);
  const asph = c.t(BASE.asphalt, 0.2, 0.08);
  const yB = EX.y1;

  // ön kaldırım karoları (50 cm)
  const rows: number[] = [];
  for (let d = 7.7; d > 1.3; d -= 0.5) rows.push(yAtD(d));
  rows.push(yB);
  const cols: number[] = [];
  for (let k = -16; k <= 16; k++) cols.push(VP_X + k * 300);

  return (
    <g>
      <defs>
        <pattern id={id('asph')} width="40" height="18" patternUnits="userSpaceOnUse">
          <rect width="40" height="18" fill={asph.b} />
          <circle cx="6" cy="4" r="1.3" fill={asph.l} opacity="0.5" />
          <circle cx="26" cy="12" r="1.1" fill={asph.d} opacity="0.6" />
          <circle cx="34" cy="3" r="0.9" fill={asph.l} opacity="0.4" />
          <circle cx="15" cy="14" r="1" fill={asph.d} opacity="0.5" />
        </pattern>
        <radialGradient id={id('pool')}>
          <stop offset="0" stopColor={LIGHT.lamp} stopOpacity={0.55} />
          <stop offset="0.5" stopColor={LIGHT.lamp} stopOpacity={0.2} />
          <stop offset="1" stopColor={LIGHT.lamp} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id('dapple')}>
          <stop offset="0" stopColor={c.shadow} stopOpacity={0.26} />
          <stop offset="0.7" stopColor={c.shadow} stopOpacity={0.16} />
          <stop offset="1" stopColor={c.shadow} stopOpacity={0} />
        </radialGradient>
        <filter id={id('soft')} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <linearGradient id={id('spill')} x1="0" y1={PAVE_Y} x2="0" y2={ROAD_BOTTOM} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={LIGHT.shop} stopOpacity={0.5} />
          <stop offset="1" stopColor={LIGHT.shop} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* bina önü kaldırım (kilit parke) */}
      <rect x={EX.x0} y={PAVE_Y - 2} width={EX.x1 - EX.x0} height={FAR_KERB_Y - PAVE_Y + 2} fill={pave.b} />
      <rect x={EX.x0} y={PAVE_Y - 2} width={EX.x1 - EX.x0} height={6} fill={pave.s} opacity={0.6} />
      {Array.from({length: 40}, (_, k) => {
        const xb = -600 + k * 90;
        return <path key={k} d={`M${rayX(xb, FAR_KERB_Y + 300, PAVE_Y)} ${PAVE_Y} L${rayX(xb, FAR_KERB_Y + 300, FAR_KERB_Y)} ${FAR_KERB_Y}`} stroke={pave.s} strokeWidth={1.2} opacity={0.5} />;
      })}
      <rect x={EX.x0} y={1575} width={EX.x1 - EX.x0} height={1.2} fill={pave.s} opacity={0.5} />
      {/* bordür (bina tarafı): üst yüz + yola bakan yüz */}
      <rect x={EX.x0} y={FAR_KERB_Y - 4} width={EX.x1 - EX.x0} height={4} fill={kerb.l} />
      <rect x={EX.x0} y={FAR_KERB_Y} width={EX.x1 - EX.x0} height={ROAD_TOP - FAR_KERB_Y} fill={kerb.b} />
      {Array.from({length: 30}, (_, k) => (
        <rect key={k} x={-400 + k * 112} y={FAR_KERB_Y - 4} width={1.6} height={ROAD_TOP - FAR_KERB_Y + 4} fill={kerb.s} />
      ))}

      {/* asfalt */}
      <rect x={EX.x0} y={ROAD_TOP} width={EX.x1 - EX.x0} height={ROAD_BOTTOM - ROAD_TOP} fill={`url(#${id('asph')})`} />
      <rect x={EX.x0} y={ROAD_TOP} width={EX.x1 - EX.x0} height={8} fill={asph.d} opacity={0.5} />
      {/* lastik izleri (koyu) ve yama */}
      <rect x={EX.x0} y={1626} width={EX.x1 - EX.x0} height={9} fill={asph.d} opacity={0.22} />
      <rect x={EX.x0} y={1700} width={EX.x1 - EX.x0} height={14} fill={asph.d} opacity={0.2} />
      {/* düzensiz asfalt yaması + çatlaklar */}
      <path d="M430 1694 L520 1690 L610 1689 L688 1700 L681 1709 L672 1718 L560 1720 L455 1721 L440 1708 Z" fill={asph.s} opacity={0.45} />
      <path d="M430 1694 L520 1690 L610 1689 L688 1700" stroke={asph.l} strokeWidth={1} fill="none" opacity={0.6} />
      <g stroke={asph.d} strokeWidth={1.5} fill="none" opacity={0.7} strokeLinecap="round">
        <path d="M980 1712 L1010 1716 L1034 1711 L1070 1719 L1092 1716" />
        <path d="M1604 1640 L1630 1646 L1648 1641 L1676 1650" />
        <path d="M150 1652 L176 1657 L190 1652" />
      </g>
      {/* orta şerit (kesik) */}
      {Array.from({length: 14}, (_, k) => (
        <rect key={k} x={-380 + k * 240} y={1664} width={130} height={5} fill={c.g(BASE.roadLine)} opacity={0.85} />
      ))}
      {/* rögar kapağı + yağmur ızgarası */}
      <ellipse cx={1300} cy={1692} rx={64} ry={10} fill={asph.d} />
      <ellipse cx={1300} cy={1691} rx={56} ry={8} fill={c.g('#4B4E55')} />
      {[0, 1, 2].map((k) => (
        <ellipse key={k} cx={1300} cy={1691} rx={44 - k * 13} ry={6 - k * 1.8} fill="none" stroke={c.g('#62666E')} strokeWidth={1.4} />
      ))}
      <rect x={1880} y={1730} width={110} height={10} fill={c.g('#3A3D44')} />
      {Array.from({length: 9}, (_, k) => (
        <rect key={k} x={1884 + k * 12} y={1731} width={6} height={8} fill={c.g('#25272C')} />
      ))}
      {/* yol kenarı oluk gölgesi */}
      <rect x={EX.x0} y={ROAD_BOTTOM - 8} width={EX.x1 - EX.x0} height={8} fill={asph.d} opacity={0.5} />

      {/* ön bordür üst yüzü (granit) */}
      <rect x={EX.x0} y={NEAR_KERB_Y} width={EX.x1 - EX.x0} height={NEAR_PAVE_Y - NEAR_KERB_Y} fill={kerb.b} />
      <rect x={EX.x0} y={NEAR_KERB_Y} width={EX.x1 - EX.x0} height={3} fill={kerb.l} />
      <rect x={EX.x0} y={NEAR_PAVE_Y - 3} width={EX.x1 - EX.x0} height={3} fill={kerb.s} />
      {Array.from({length: 26}, (_, k) => {
        const xb = -1400 + k * 260;
        return <path key={k} d={`M${rayX(xb, yB, NEAR_KERB_Y)} ${NEAR_KERB_Y} L${rayX(xb, yB, NEAR_PAVE_Y)} ${NEAR_PAVE_Y}`} stroke={kerb.s} strokeWidth={2} />;
      })}

      {/* ön kaldırım karoları */}
      <rect x={EX.x0} y={NEAR_PAVE_Y} width={EX.x1 - EX.x0} height={yB - NEAR_PAVE_Y} fill={pave.b} />
      {rows.slice(0, -1).map((y0, r) => {
        const y1 = rows[r + 1];
        return cols.slice(0, -1).map((xb, k) => {
          const h = hash01(r * 37 + k * 11);
          if (h < 0.55) return null;
          const xb1 = cols[k + 1];
          const tone = h > 0.85 ? pave.l : BASE.pavementB;
          return (
            <path
              key={`${r}-${k}`}
              d={`M${rayX(xb, yB, y0)} ${y0} L${rayX(xb1, yB, y0)} ${y0} L${rayX(xb1, yB, y1)} ${y1} L${rayX(xb, yB, y1)} ${y1} Z`}
              fill={h > 0.85 ? tone : c.g(tone)}
              opacity={0.6}
            />
          );
        });
      })}
      {rows.map((y, r) => (
        <rect key={r} x={EX.x0} y={y - 1} width={EX.x1 - EX.x0} height={Math.max(1.4, (y - HORIZON_Y) / 160)} fill={pave.s} opacity={0.7} />
      ))}
      {cols.map((xb, k) => (
        <path key={k} d={`M${rayX(xb, yB, NEAR_PAVE_Y)} ${NEAR_PAVE_Y} L${xb} ${yB}`} stroke={pave.s} strokeWidth={2.2} opacity={0.6} />
      ))}
      {/* sarı hissedilebilir yüzey şeridi */}
      {(() => {
        const y0 = TACTILE_Y;
        const y1 = y0 + 20;
        const TACT = '#C9A548'; // doygunluğu düşük: gözü karakterlerden çekmez
        return (
          <g>
            <rect x={EX.x0} y={y0} width={EX.x1 - EX.x0} height={y1 - y0} fill={c.g(TACT)} />
            <rect x={EX.x0} y={y0} width={EX.x1 - EX.x0} height={2} fill={c.g(mix(TACT, '#FFFFFF', 0.2))} />
            {Array.from({length: 70}, (_, k) => {
              const xb = -1600 + k * 85;
              return <path key={k} d={`M${rayX(xb, yB, y0)} ${y0 + 4} L${rayX(xb, yB, y1)} ${y1 - 3}`} stroke={c.g(mix(TACT, '#7A5A10', 0.18))} strokeWidth={2.4} strokeLinecap="round" />;
            })}
          </g>
        );
      })()}

      {/* ağaç çukuru (döküm ızgara) */}
      {(() => {
        const d0 = 5.57;
        const d1 = 4.37;
        const y0 = yAtD(d0);
        const y1 = yAtD(d1);
        const hw0 = 0.62 * pxPerMeterAt(y0);
        const hw1 = 0.62 * pxPerMeterAt(y1);
        const cx0 = rayX(TREE.x, TREE.baseY, y0);
        const cx1 = rayX(TREE.x, TREE.baseY, y1);
        return (
          <g>
            {/* granit çerçeve (perspektif yamuk) + toprak + döküm ızgara çubukları */}
            <path d={`M${cx0 - hw0 - 10} ${y0 - 3} L${cx0 + hw0 + 10} ${y0 - 3} L${cx1 + hw1 + 14} ${y1 + 5} L${cx1 - hw1 - 14} ${y1 + 5} Z`} fill={c.g('#CFC8BC')} />
            <path d={`M${cx0 - hw0} ${y0} L${cx0 + hw0} ${y0} L${cx1 + hw1} ${y1} L${cx1 - hw1} ${y1} Z`} fill={c.g('#6E5E4C')} />
            <path d={`M${cx0 - hw0} ${y0} L${cx0 + hw0} ${y0} L${cx0 + hw0 + 2} ${y0 + 8} L${cx0 - hw0 - 2} ${y0 + 8} Z`} fill={c.g('#4A3E32')} opacity={0.7} />
            {Array.from({length: 9}, (_, i) => {
              const t = (i + 0.5) / 9;
              const y = y0 + (y1 - y0) * t;
              const hw = hw0 + (hw1 - hw0) * t;
              const cx = cx0 + (cx1 - cx0) * t;
              const th = 3 + 4 * t;
              return <rect key={i} x={cx - hw + 4} y={y - th / 2} width={hw * 2 - 8} height={th} fill={c.g('#3A3632')} opacity={0.5} />;
            })}
            {[-0.5, 0, 0.5].map((u) => (
              <path key={u} d={`M${cx0 + hw0 * u} ${y0} L${cx1 + hw1 * u} ${y1}`} stroke={c.g('#3A3632')} strokeWidth={3} opacity={0.5} />
            ))}
            <path d={`M${cx1 - hw1 - 14} ${y1 + 5} L${cx1 + hw1 + 14} ${y1 + 5}`} stroke={c.g('#E6E0D4')} strokeWidth={3} />
          </g>
        );
      })()}

      {/* gündüz: ağaç altı benekli gölge */}
      {c.sunny && (
        <g>
          <ellipse cx={360} cy={1880} rx={620} ry={110} fill={`url(#${id('dapple')})`} />
          {Array.from({length: 9}, (_, k) => (
            <ellipse key={k} cx={40 + hash01(k * 5) * 700} cy={1810 + hash01(k * 9) * 150} rx={40 + hash01(k) * 50} ry={9 + hash01(k * 2) * 10} fill={c.g('#FFF1D2')} opacity={0.22} />
          ))}
        </g>
      )}

      {/* gündüz: lamba direği ve ağaç gövdesinin gölgesi (güneş sağ-önden → gölge sol-arkaya) */}
      {c.sunny && (
        <g fill={c.shadow} opacity={0.22}>
          <path d={`M${NEAR_LAMP.x - 16} ${NEAR_LAMP.baseY + 2} L${NEAR_LAMP.x + 16} ${NEAR_LAMP.baseY + 2} L${NEAR_LAMP.x - 330} ${NEAR_KERB_Y + 2} L${NEAR_LAMP.x - 352} ${NEAR_KERB_Y + 2} Z`} />
          <path d={`M${TREE.x - 60} ${TREE.baseY} L${TREE.x + 62} ${TREE.baseY} L${TREE.x - 300} ${NEAR_PAVE_Y + 4} L${TREE.x - 420} ${NEAR_PAVE_Y + 4} Z`} />
        </g>
      )}
      {/* kaldırımda dökülmüş yapraklar (çınar: 5 loblu, perspektifte basık) */}
      {Array.from({length: 12}, (_, k) => {
        const lx = -100 + hash01(k * 17 + 3) * 2500;
        const ly = NEAR_PAVE_Y + 60 + hash01(k * 29 + 5) * 600;
        const sc = scaleAtY(ly) * 0.9;
        const rot = hash01(k * 41) * 360;
        const col = c.g(k % 3 === 0 ? '#B8923A' : k % 3 === 1 ? '#C99A4A' : '#9AA04A');
        return (
          <g key={k} transform={`translate(${lx} ${ly}) scale(${sc} ${sc * 0.45}) rotate(${rot})`}>
            <path d="M0 14 L0 4 L-12 6 L-8 -2 L-16 -10 L-6 -8 L-4 -18 L2 -9 L10 -16 L9 -5 L17 -2 L8 3 L11 10 L2 5 Z" fill={col} />
            <path d="M0 14 L0 -12 M0 2 L-10 -6 M0 2 L9 -8" stroke={c.g('#7A5A24')} strokeWidth={1.3} fill="none" opacity={0.7} />
          </g>
        );
      })}
      {/* akşam: ışık havuzları + vitrin taşması */}
      {c.lit && (
        <g opacity={c.glow}>
          <path d={`M${SHOP.x0} ${PAVE_Y} L${SHOP.x1} ${PAVE_Y} L${SHOP.x1 + 120} ${ROAD_BOTTOM} L${SHOP.x0 - 120} ${ROAD_BOTTOM} Z`} fill={`url(#${id('spill')})`} filter={`url(#${id('soft')})`} />
          <ellipse cx={NEAR_LAMP.headX - 20} cy={1860} rx={520} ry={120} fill={`url(#${id('pool')})`} />
          <ellipse cx={FAR_LAMP.headX} cy={1600} rx={200} ry={30} fill={`url(#${id('pool')})`} />
          <ellipse cx={1500} cy={1566} rx={110} ry={12} fill={`url(#${id('pool')})`} />
        </g>
      )}
      {/* bina dibi ile kaldırım temas çizgisi */}
      <rect x={BX0 - 20} y={PAVE_Y - 1} width={BX1 - BX0 + 40} height={3} fill={c.shadow} opacity={0.2} />
    </g>
  );
};
