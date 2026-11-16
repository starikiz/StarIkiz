// Ön katman: bulanık ön plan (yapraklar, duba), Stari balkon parapeti, ışık hüzmeleri, toz zerreleri, lamba haleleri
import React from 'react';
import {EX, FAR_LAMP, NEAR_LAMP, ENTRANCE, STARI_BALCONY, xrayCover} from './geometry';
import {BASE, LIGHT} from './palette';
import {hash01, wob, type Ctx} from './ctx';
import {StariParapet} from './Building';
import {Bollard, TreeTrunk} from './Props';

/** Güneş hüzmeleri — ARKA katmanda; yalnız gökyüzü ve üst cephede (y < 1300), zemine inmez, kontrastı korur (etkin opaklık ≤ 0.08) */
export const SunBeams: React.FC<{c: Ctx}> = ({c}) => {
  if (!c.sunny) return null;
  const f = c.frame;
  const yEnd = 1300;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={c.id('beamB')} x1="0" y1={EX.y0} x2="0" y2={yEnd} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF0C8" stopOpacity={1} />
          <stop offset="0.55" stopColor="#FFF0C8" stopOpacity={0.6} />
          <stop offset="1" stopColor="#FFF0C8" stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((k) => {
        const x0 = 1500 + k * 330;
        const w = 120 + hash01(k * 3) * 140;
        const op = 0.065 + 0.015 * wob(f, k * 1.7 + c.seed, 0.5);
        const dx = ((yEnd - EX.y0) / 2520) * 1500; // eğim: eski hüzmelerle aynı açı
        return <path key={k} d={`M${x0} ${EX.y0} L${x0 + w} ${EX.y0} L${x0 + w - dx} ${yEnd} L${x0 - dx - w * 0.4} ${yEnd} Z`} fill={`url(#${c.id('beamB')})`} opacity={op} />;
      })}
    </g>
  );
};

export const Foreground: React.FC<{c: Ctx; xray: number}> = ({c, xray}) => {
  const id = c.id;
  const f = c.frame;
  // ön plan: değer olarak koyu ve doygun (derinlik), gölge tonu serin
  const leaf = {d: c.g('#2C3A2A'), b: c.g('#3E5A34'), l: c.g('#62853E')};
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
          <stop offset="0" stopColor={LIGHT.lamp} stopOpacity={0.34} />
          <stop offset="0.7" stopColor={LIGHT.lamp} stopOpacity={0.12} />
          <stop offset="1" stopColor={LIGHT.lamp} stopOpacity={0.02} />
        </linearGradient>
        <radialGradient id={id('bokeh')}>
          <stop offset="0" stopColor="#FFF4D8" stopOpacity={0.9} />
          <stop offset="0.75" stopColor="#FFF4D8" stopOpacity={0.7} />
          <stop offset="1" stopColor="#FFF4D8" stopOpacity={0} />
        </radialGradient>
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

      {/* akşam: lamba haleleri + ışık konisi */}
      {c.lit && (
        <g opacity={c.glow} style={{mixBlendMode: 'screen'}}>
          {/* ışık konileri (hafif titreşim 0.92–1.0) */}
          <path
            d={`M${NEAR_LAMP.headX - 90} ${NEAR_LAMP.headY + 12} L${NEAR_LAMP.headX + 50} ${NEAR_LAMP.headY + 12} L${NEAR_LAMP.headX + 380} ${NEAR_LAMP.baseY + 60} L${NEAR_LAMP.headX - 480} ${NEAR_LAMP.baseY + 60} Z`}
            fill={`url(#${id('cone')})`}
            filter={`url(#${id('coneBlur')})`}
            opacity={0.96 + 0.04 * Math.sin(f * 1.7 + 1) * Math.sin(f * 0.23 + 1)}
          />
          <path
            d={`M${FAR_LAMP.headX - 26} ${FAR_LAMP.headY + 4} L${FAR_LAMP.headX + 14} ${FAR_LAMP.headY + 4} L${FAR_LAMP.headX + 110} ${FAR_LAMP.baseY + 10} L${FAR_LAMP.headX - 150} ${FAR_LAMP.baseY + 10} Z`}
            fill={`url(#${id('cone')})`}
            filter={`url(#${id('fgBlur2')})`}
            opacity={0.96 + 0.04 * Math.sin(f * 1.7 + 2) * Math.sin(f * 0.23 + 2)}
          />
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
        {/* yaprak arasından sızan güneş: bokeh diskleri */}
        {c.sunny &&
          [
            [120, -60, 46],
            [-120, 300, 34],
            [380, -120, 58],
          ].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill={`url(#${id('bokeh')})`} opacity={0.15 + 0.04 * wob(f, k + c.seed, 0.8)} />)}
      </g>
      {/* bulanık sarkan çınar dalı: sol üstten iner; 16:9 kahraman kadrajının sol üst köşesine ve 9:16 ikili kadrajının sol üstüne girer
          (yaprak kütlesi y ≤ 800 — tüm başların çok üstünde) */}
      <g filter={`url(#${id('fgBlur')})`} transform={`rotate(${wob(f, c.seed + 8, 0.5) * 0.7} -440 720)`}>
        <path d="M-460 730 C-100 650 300 540 830 400" stroke={c.g('#2E2620')} strokeWidth={26} fill="none" strokeLinecap="round" />
        {Array.from({length: 18}, (_, k) => {
          const x = -420 + k * 68;
          const t = k / 17;
          const yLine = 730 - (x + 460) * 0.255;
          const r = 118 - t * 62 + hash01(k * 3 + 1) * 24;
          const y = yLine + 30 + hash01(k * 5 + 2) * 50 + r * 0.25;
          const sw = wob(f, k * 0.6 + c.seed + 2, 0.9) * 3;
          return (
            <g key={k} transform={`translate(${sw} ${sw * 0.4})`}>
              <circle cx={x} cy={y} r={r} fill={leaf.d} />
              <circle cx={x + r * 0.18} cy={y - r * 0.22} r={r * 0.72} fill={leaf.b} />
              {hash01(k * 7) > 0.35 && <circle cx={x + r * 0.4} cy={y - r * 0.42} r={r * 0.3} fill={leaf.l} opacity={c.sunny ? 0.8 : 0.45} />}
            </g>
          );
        })}
        {c.sunny &&
          [
            [60, 560, 44],
            [420, 470, 36],
          ].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill={`url(#${id('bokeh')})`} opacity={0.16} />)}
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
      {/* bulanık ön plan: sağ altta beton saksı + çalı (16:9 orta/kahraman kadrajının sağ alt köşesine girer) */}
      <g filter={`url(#${id('fgBlur')})`}>
        <path d="M1900 2820 L1930 2190 L2820 2190 L2820 2820 Z" fill={c.g('#6E6458')} />
        <path d="M1930 2190 L2000 2190 L1975 2820 L1900 2820 Z" fill={c.g('#4E463E')} />
        <path d="M1914 2150 L2820 2150 L2820 2196 L1910 2196 Z" fill={c.g('#BDB09A')} />
        {[
          [1950, 1905, 100],
          [2150, 1860, 120],
          [2330, 1890, 130],
          [2520, 1850, 140],
          [2080, 2050, 110],
          [2300, 2060, 120],
          [2600, 2040, 130],
        ].map(([x, y, r], k) => {
          const sw = wob(f, k * 0.9 + c.seed + 4, 0.7) * 4;
          return (
            <g key={k} transform={`translate(${sw} 0)`}>
              <circle cx={x} cy={y} r={r} fill={c.g('#2C3A2A')} />
              <circle cx={x + r * 0.25} cy={y - r * 0.25} r={r * 0.65} fill={c.g('#3E5A34')} />
              <circle cx={x + r * 0.45} cy={y - r * 0.45} r={r * 0.28} fill={c.g('#6E9444')} opacity={0.85} />
            </g>
          );
        })}
      </g>
      {/* bulanık ön plan: dubalar (alt köşeler) */}
      <g filter={`url(#${id('fgBlur2')})`}>
        <Bollard c={c} x={470} baseY={2660} />
      </g>
    </g>
  );
};
