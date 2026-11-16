// Gökyüzü, bulutlar, kuşlar, uzak tepeler ve uzak şehir (en arka plan)
import React from 'react';
import {EX, HORIZON_Y} from './geometry';
import {SKY, mix} from './palette';
import {hash01, wob, type Ctx} from './ctx';

const Cloud: React.FC<{x: number; y: number; s: number; c: Ctx; flip?: boolean}> = ({x, y, s, c, flip}) => {
  const P = SKY[c.time];
  // kümülüs: alt düz, üstte yuvarlak loblar; alt gölge soğuk, sağ üst ışık sıcak
  const body = 'M-150 30 C-170 30 -178 6 -158 -6 C-160 -36 -120 -50 -96 -34 C-84 -74 -24 -82 -4 -46 C14 -88 92 -84 98 -30 C132 -42 168 -16 156 14 C170 22 162 32 146 32 Z';
  const lower = 'M-150 30 C-170 30 -176 12 -160 2 C-120 14 -40 18 20 10 C80 4 130 6 160 16 C166 26 160 32 146 32 Z';
  const light = 'M-4 -46 C14 -88 92 -84 98 -30 C132 -42 168 -16 156 6 C140 -14 110 -18 96 -10 C88 -50 40 -64 10 -36 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d={body} fill={P.cloud} />
      <path d={lower} fill={P.cloudShade} opacity={0.85} />
      <path d={light} fill={P.cloudLight} opacity={0.9} />
    </g>
  );
};

export const Backdrop: React.FC<{c: Ctx}> = ({c}) => {
  const P = SKY[c.time];
  const f = c.frame;
  const drift = f * 0.12; // bulutlar yavaşça sürüklenir (geniş planlar donmaz)
  const id = c.id;
  return (
    <g>
      <defs>
        <linearGradient id={id('skyg')} x1="0" y1={EX.y0} x2="0" y2={HORIZON_Y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={P.top} />
          <stop offset="0.55" stopColor={P.mid} />
          <stop offset="1" stopColor={P.horizon} />
        </linearGradient>
        <radialGradient id={id('sun')} cx={P.sunX} cy={P.sunY} r={P.sunR} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={P.sun} stopOpacity={0.95} />
          <stop offset="0.35" stopColor={P.sun} stopOpacity={0.35} />
          <stop offset="1" stopColor={P.sun} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={id('haze')} x1="0" y1="820" x2="0" y2={HORIZON_Y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={P.haze} stopOpacity={0} />
          <stop offset="1" stopColor={P.haze} stopOpacity={0.75} />
        </linearGradient>
        <linearGradient id={id('hazeLow')} x1="0" y1={HORIZON_Y - 120} x2="0" y2={HORIZON_Y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor={c.lit ? P.horizon : '#FFFFFF'} stopOpacity={0.25} />
        </linearGradient>
      </defs>
      <rect x={EX.x0} y={EX.y0} width={EX.x1 - EX.x0} height={HORIZON_Y + 200 - EX.y0} fill={`url(#${id('skyg')})`} />
      <rect x={EX.x0} y={EX.y0} width={EX.x1 - EX.x0} height={HORIZON_Y + 200 - EX.y0} fill={`url(#${id('sun')})`} />
      {/* yıldızlar (akşam/gece) — hafif parıldama */}
      {P.starOpacity > 0 && (
        <g fill="#FFF6E0">
          {Array.from({length: 26}, (_, i) => {
            const sx = -200 + hash01(i + 3) * 2800;
            const sy = -300 + hash01(i * 7 + 1) * 700;
            const tw = 0.5 + 0.5 * wob(f, i * 0.37 + c.seed, 1.6);
            return <circle key={i} cx={sx} cy={sy} r={1.6 + hash01(i * 5) * 1.8} opacity={P.starOpacity * (0.35 + 0.65 * tw) * (1 - sy / 900)} />;
          })}
        </g>
      )}
      {/* bulutlar: yavaş sürüklenir */}
      <Cloud x={420 + drift} y={150} s={1.5} c={c} />
      <Cloud x={1380 + drift * 0.7} y={300} s={1.05} c={c} flip />
      <Cloud x={2150 + drift * 0.85} y={110} s={1.25} c={c} />
      <Cloud x={980 + drift * 0.5} y={520} s={0.7} c={c} />
      {/* kuşlar: uzakta küçük V'ler */}
      <g fill="none" stroke={mix(P.top, '#1E2333', 0.6)} strokeWidth={3} strokeLinecap="round" opacity={c.time === 'night' ? 0 : 0.7}>
        {[0, 1, 2].map((i) => {
          const bx = 1500 + ((f * (1.6 + i * 0.2) + i * 90) % 1400) - 300;
          const by = 380 + i * 34 + wob(f, i + c.seed, 0.8) * 10;
          const flap = 6 + 5 * Math.sin(f * 0.6 + i * 2);
          return <path key={i} d={`M${bx - 12} ${by - flap} Q${bx - 5} ${by - 2} ${bx} ${by} Q${bx + 5} ${by - 2} ${bx + 12} ${by - flap}`} />;
        })}
      </g>
      {/* uzak tepeler (2 kat, pusa gömülür) */}
      <path
        d={`M${EX.x0} 1000 C-120 930 120 860 360 905 C560 942 700 860 900 880 C1120 902 1300 960 1520 930 C1760 896 1980 840 2240 900 C2460 950 2620 920 ${EX.x1} 940 L${EX.x1} ${HORIZON_Y + 40} L${EX.x0} ${HORIZON_Y + 40} Z`}
        fill={P.hillFar}
      />
      <path
        d={`M${EX.x0} 1080 C-80 1040 160 1010 380 1040 C600 1070 760 1030 980 1060 C1240 1094 1460 1050 1700 1070 C1960 1092 2240 1040 ${EX.x1} 1080 L${EX.x1} ${HORIZON_Y + 40} L${EX.x0} ${HORIZON_Y + 40} Z`}
        fill={P.hillNear}
      />
      {/* daha yakın ikinci sırt (yeşil-gri, daha az pus) */}
      <path
        d={`M${EX.x0} 1140 C-60 1100 200 1086 420 1110 C640 1134 820 1092 1060 1112 C1300 1132 1520 1098 1760 1118 C2000 1138 2280 1100 ${EX.x1} 1130 L${EX.x1} ${HORIZON_Y + 40} L${EX.x0} ${HORIZON_Y + 40} Z`}
        fill={mix(P.hillNear, c.lit ? '#3E3A4E' : '#6E8070', 0.6)}
        opacity={0.85}
      />
      {/* tepelerde ağaç noktaları */}
      <g fill={mix(P.hillNear, '#2E3A2A', 0.22)}>
        {Array.from({length: 18}, (_, i) => {
          const tx = -300 + i * 160 + hash01(i * 3) * 80;
          const ty = 1060 + hash01(i) * 30;
          return <ellipse key={i} cx={tx} cy={ty} rx={16 + hash01(i * 9) * 10} ry={11} />;
        })}
      </g>
      {/* uzak şehir: yamaçta sade blok silüetleri */}
      <g>
        {Array.from({length: 22}, (_, i) => {
          const bx = -380 + i * 150 + hash01(i * 11) * 40;
          const bw = 70 + hash01(i * 13) * 60;
          const bh = 50 + hash01(i * 17) * 90;
          const by = 1150 - bh + hash01(i * 19) * 40;
          const lit = c.lit && hash01(i * 23) > 0.3;
          return (
            <g key={i}>
              <rect x={bx} y={by} width={bw} height={HORIZON_Y - by} fill={P.cityFar} />
              <rect x={bx + bw * 0.72} y={by} width={bw * 0.28} height={HORIZON_Y - by} fill={mix(P.cityFar, P.top, 0.18)} />
              {/* pencere sıraları (çok küçük) */}
              {[0, 1, 2].map((r) => (
                <rect key={r} x={bx + 6} y={by + 10 + r * 16} width={bw * 0.6} height={3} fill={lit ? '#FFD08A' : mix(P.cityFar, P.top, 0.3)} opacity={lit ? 0.55 * c.glow : 0.5} />
              ))}
            </g>
          );
        })}
      </g>
      {/* uzak şehir bandı (pus içinde düz silüet, minaresiz) */}
      <path
        d={`M${EX.x0} ${HORIZON_Y - 150} ${Array.from({length: 40}, (_, i) => {
          const x0 = EX.x0 + i * 82;
          const h = 30 + hash01(i * 3.3 + 1) * 70;
          return `L${x0} ${HORIZON_Y - 150 - h} L${x0 + 58 + hash01(i * 1.7) * 20} ${HORIZON_Y - 150 - h}`;
        }).join(' ')} L${EX.x1} ${HORIZON_Y - 150} L${EX.x1} ${HORIZON_Y + 40} L${EX.x0} ${HORIZON_Y + 40} Z`}
        fill={mix(P.cityFar, P.haze, 0.7)}
      />
      {/* ufuk pusu */}
      <rect x={EX.x0} y={820} width={EX.x1 - EX.x0} height={HORIZON_Y + 40 - 820} fill={`url(#${id('haze')})`} />
      <rect x={EX.x0} y={HORIZON_Y - 120} width={EX.x1 - EX.x0} height={160} fill={`url(#${id('hazeLow')})`} />
    </g>
  );
};
