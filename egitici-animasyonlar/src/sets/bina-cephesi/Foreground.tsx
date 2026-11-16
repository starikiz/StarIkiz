// Ön katman: bulanık ön plan (yapraklar, duba), Stari balkon parapeti, ışık hüzmeleri, toz zerreleri, lamba haleleri
import React from 'react';
import {EX, FAR_LAMP, NEAR_LAMP, ENTRANCE, STARI_BALCONY, xrayCover} from './geometry';
import {BASE, LIGHT} from './palette';
import {hash01, wob, type Ctx} from './ctx';
import {StariParapet} from './Building';
import {Bollard, TreeTrunk} from './Props';

/** Güneş hüzmeleri — ARKA katmanda (binanın önünde, karakterlerin arkasında) çizilir, yüzleri yıkamaz */
export const SunBeams: React.FC<{c: Ctx}> = ({c}) => {
  if (!c.sunny) return null;
  const f = c.frame;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={c.id('beamB')} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF0C8" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFF0C8" stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((k) => {
        const x0 = 1500 + k * 330;
        const w = 120 + hash01(k * 3) * 140;
        const op = (0.2 + 0.08 * wob(f, k * 1.7 + c.seed, 0.5)) * (k === 1 ? 1.2 : 1);
        return <path key={k} d={`M${x0} ${EX.y0} L${x0 + w} ${EX.y0} L${x0 + w - 1500} ${2100} L${x0 - 1500 - w * 0.6} ${2100} Z`} fill={`url(#${c.id('beamB')})`} opacity={op} />;
      })}
    </g>
  );
};

export const Foreground: React.FC<{c: Ctx; xray: number}> = ({c, xray}) => {
  const id = c.id;
  const f = c.frame;
  const leaf = {d: c.g(BASE.leafDark), b: c.g(BASE.leaf), l: c.g(BASE.leafLight)};
  return (
    <g>
      <defs>
        <filter id={id('fgBlur')} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={id('fgBlur2')} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <linearGradient id={id('beam')} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF0C8" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFF0C8" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={id('halo')}>
          <stop offset="0" stopColor={LIGHT.lampCore} stopOpacity={0.9} />
          <stop offset="0.2" stopColor={LIGHT.lamp} stopOpacity={0.45} />
          <stop offset="1" stopColor={LIGHT.lamp} stopOpacity={0} />
        </radialGradient>
        <filter id={id('coneBlur')} x="-20%" y="-10%" width="140%" height="120%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <linearGradient id={id('cone')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LIGHT.lamp} stopOpacity={0.28} />
          <stop offset="1" stopColor={LIGHT.lamp} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Stari balkonu parapeti (Stari bunun arkasından çıkar) — kesit silme çizgisi geçince kaybolur */}
      {(() => {
        const cov = xrayCover(STARI_BALCONY.floorY - 20, xray);
        return cov < 1 ? (
          <g opacity={1 - cov}>
            <StariParapet c={c} />
          </g>
        ) : null;
      })()}

      {/* çınar gövdesi: karakter çizgisinden (FLOOR_Y) yakın → ön katman; arkasından geçen karakteri örter */}
      <TreeTrunk c={c} />

      {/* gündüz: ön katmanda tek, çok soluk hüzme (derinlik için; karakter noktalarının dışından geçer) */}
      {c.sunny && (
        <g style={{mixBlendMode: 'screen'}}>
          <path d={`M2560 ${EX.y0} L2760 ${EX.y0} L1160 2820 L860 2820 Z`} fill={`url(#${id('beam')})`} opacity={0.1 + 0.03 * wob(f, c.seed + 3, 0.5)} />
        </g>
      )}

      {/* akşam: lamba haleleri + ışık konisi */}
      {c.lit && (
        <g opacity={c.glow} style={{mixBlendMode: 'screen'}}>
          <path d={`M${NEAR_LAMP.headX - 90} ${NEAR_LAMP.headY + 12} L${NEAR_LAMP.headX + 50} ${NEAR_LAMP.headY + 12} L${NEAR_LAMP.headX + 380} ${NEAR_LAMP.baseY + 60} L${NEAR_LAMP.headX - 480} ${NEAR_LAMP.baseY + 60} Z`} fill={`url(#${id('cone')})`} filter={`url(#${id('coneBlur')})`} />
          <circle cx={NEAR_LAMP.headX - 20} cy={NEAR_LAMP.headY + 14} r={260} fill={`url(#${id('halo')})`} />
          <circle cx={FAR_LAMP.headX - 6} cy={FAR_LAMP.headY + 4} r={90} fill={`url(#${id('halo')})`} />
          <circle cx={ENTRANCE.x + 52} cy={1418} r={46} fill={`url(#${id('halo')})`} />
          {/* lamba etrafında pervaneler */}
          {[0, 1, 2].map((k) => {
            const a = f * (0.11 + k * 0.03) + k * 2.1 + c.seed;
            return <circle key={k} cx={NEAR_LAMP.headX - 20 + Math.cos(a) * (60 + k * 18)} cy={NEAR_LAMP.headY + 40 + Math.sin(a * 1.3) * (30 + k * 10)} r={3} fill="#FFF4D6" opacity={0.8} />;
          })}
        </g>
      )}

      {/* toz / polen zerreleri (tohumlu sinüs) */}
      <g fill={c.lit ? '#FFE2A8' : '#FFF8E6'}>
        {Array.from({length: 34}, (_, k) => {
          const bx = 300 + hash01(k * 13 + 1) * 1900;
          const by = 900 + hash01(k * 7 + 2) * 1100;
          const x = bx + wob(f, k * 0.31 + c.seed, 0.35) * 40 + f * 0.25 * (hash01(k) - 0.3);
          const y = by + wob(f, k * 0.53 + c.seed + 1, 0.27) * 30 - f * 0.15;
          const tw = 0.5 + 0.5 * wob(f, k * 0.91 + c.seed, 1.1);
          const near = c.lit ? Math.max(0, 1 - Math.hypot(x - NEAR_LAMP.headX, y - 1100) / 900) : 1;
          return <circle key={k} cx={x} cy={y} r={1.6 + hash01(k * 3) * 2.6} opacity={(c.lit ? 0.75 * near : 0.55) * tw} />;
        })}
      </g>

      {/* düşen yaprak */}
      {(() => {
        const t = ((f + c.seed * 40) % 240) / 240;
        const lx = 520 + t * 380 + Math.sin(t * 12) * 50;
        const ly = 420 + t * 1500;
        const rot = Math.sin(t * 14) * 60;
        return (
          <g transform={`translate(${lx} ${ly}) rotate(${rot})`} opacity={t < 0.92 ? 0.9 : (1 - t) * 10}>
            <path d="M0 -14 C10 -8 12 6 0 14 C-12 6 -10 -8 0 -14 Z" fill={c.g('#C9A23E')} />
            <path d="M0 -12 L0 12" stroke={c.g('#8C6A24')} strokeWidth={1.4} />
          </g>
        );
      })()}

      {/* bulanık ön plan: sol üstten sarkan yapraklar (kameraya çok yakın) */}
      <g filter={`url(#${id('fgBlur')})`} transform={`rotate(${wob(f, c.seed + 5, 0.6) * 1.2} -300 -300)`}>
        {[
          [-200, -120, 260],
          [80, -240, 200],
          [-320, 220, 220],
          [300, -330, 160],
          [-80, 160, 170],
          [-260, 520, 170],
          [40, 470, 120],
          [560, -180, 150],
          [230, 330, 90],
        ].map(([x, y, r], k) => (
          <g key={k}>
            <circle cx={x} cy={y} r={r} fill={leaf.d} />
            <circle cx={x + r * 0.2} cy={y - r * 0.2} r={r * 0.7} fill={leaf.b} />
            <circle cx={x + r * 0.4} cy={y - r * 0.4} r={r * 0.3} fill={leaf.l} opacity={0.8} />
          </g>
        ))}
      </g>
      {/* bulanık ön plan: sol alt köşede saksıda çalı (yatay kadrajda ön plan) */}
      <g filter={`url(#${id('fgBlur')})`}>
        {/* beton saksı: üst yüz (ışık), ön yüz (ana), sağ kenar ışık, alt dudak (koyu) */}
        <path d="M-420 2820 L-420 2030 L330 2030 L370 2820 Z" fill={c.g('#8A7E70')} />
        <path d="M-420 2030 L330 2030 L340 2300 L-420 2300 Z" fill={c.g('#9A8E80')} opacity={0.6} />
        <path d="M300 2030 L330 2030 L370 2820 L330 2820 Z" fill={c.g('#C9BBA4')} opacity={0.8} />
        <path d="M-420 2700 L360 2700 L370 2820 L-420 2820 Z" fill={c.g('#5E5448')} />
        <path d="M-440 1990 L352 1990 L340 2034 L-440 2034 Z" fill={c.g('#D8CCB6')} />
        <path d="M-440 2024 L344 2024 L340 2044 L-440 2044 Z" fill={c.g('#6E6356')} opacity={0.7} />
        {[
          [-300, 1880, 170],
          [-60, 1820, 160],
          [180, 1880, 130],
          [-200, 1700, 120],
          [60, 1690, 100],
          [300, 1950, 90],
          [340, 2060, 70],
          [-120, 2050, 80],
          [230, 2110, 54],
        ].map(([x, y, r], k) => {
          const sw = wob(f, k * 0.8 + c.seed, 0.7) * 4;
          return (
            <g key={k} transform={`translate(${sw} 0)`}>
              <circle cx={x} cy={y} r={r} fill={c.g('#355C2C')} />
              <circle cx={x + r * 0.25} cy={y - r * 0.25} r={r * 0.65} fill={c.g('#4E7E3A')} />
              <circle cx={x + r * 0.45} cy={y - r * 0.45} r={r * 0.28} fill={c.g('#86AE4E')} opacity={0.85} />
            </g>
          );
        })}
      </g>
      {/* bulanık ön plan: dubalar (alt köşeler) */}
      <g filter={`url(#${id('fgBlur2')})`}>
        <Bollard c={c} x={470} baseY={2660} />
        <Bollard c={c} x={1960} baseY={2720} />
      </g>
    </g>
  );
};
