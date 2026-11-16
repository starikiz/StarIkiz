// Orta plan objeleri: çınar ağacı, sokak lambaları, elektrik direği + kablolar, dubalar, kedi
import React from 'react';
import {CAT, FAR_LAMP, NEAR_LAMP, POLE, TREE, TREE_TRUNK_W, BX0, pxPerMeterAt} from './geometry';
import {BASE, LIGHT, mix} from './palette';
import {hash01, wob, type Ctx} from './ctx';

// ------------------------------------------------------------------ çınar
type Cluster = {x: number; y: number; r: number};
const CLUSTERS: Cluster[] = [
  {x: -260, y: -260, r: 260},
  {x: 60, y: -320, r: 240},
  {x: 380, y: -300, r: 230},
  {x: 640, y: -220, r: 180},
  {x: -330, y: 60, r: 240},
  {x: -60, y: -20, r: 250},
  {x: 260, y: 0, r: 240},
  {x: 560, y: 60, r: 190},
  {x: -200, y: 330, r: 200},
  {x: 120, y: 300, r: 220},
  {x: 430, y: 330, r: 170},
  {x: 680, y: 260, r: 120},
  {x: -20, y: 520, r: 130},
  {x: 290, y: 500, r: 120},
];

const treeDims = () => {
  const tw = TREE_TRUNK_W;
  return {tw, x: TREE.x, yb: TREE.baseY, forkY: 760, CY: 210};
};

/** Çınar gövdesi + kök şişkinliği — ÖN katmanda (gövde tabanı y 1905 karakter çizgisinden yakın) */
export const TreeTrunk: React.FC<{c: Ctx}> = ({c}) => {
  // ön plan düzlemi: kanopi/arka plandan belirgin koyu ve doygun (derinlik), sağda sıcak kenar ışığı
  const bark = c.t('#6E5A48', 0.24, 0.3);
  const patch = c.t('#9A8A6C', 0.2, 0.12);
  const {tw, x, yb, forkY} = treeDims();
  const fadeId = c.id('trunkFade');
  return (
    <g mask={`url(#${fadeId})`}>
      {/* üst uç yumuşak biter: arka katmandaki dallar/kanopi devam eder (sert yatay kesik görünmez) */}
      <defs>
        <linearGradient id={`${fadeId}G`} x1="0" y1={forkY + 60} x2="0" y2={forkY + 220} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" />
          <stop offset="1" stopColor="#FFF" />
        </linearGradient>
        <mask id={fadeId} maskUnits="userSpaceOnUse" x={x - 400} y={forkY} width={800} height={yb - forkY + 200}>
          <rect x={x - 400} y={forkY} width={800} height={yb - forkY + 200} fill={`url(#${fadeId}G)`} />
        </mask>
      </defs>
      {/* gövde (hafif kıvrımlı) */}
      <path
        d={`M${x - tw / 2 - 10} ${yb} C${x - tw / 2} ${yb - 300} ${x - tw / 2 + 14} ${yb - 700} ${x - tw / 2 + 6} ${forkY + 60} L${x + tw / 2 - 2} ${forkY + 60} C${x + tw / 2 + 10} ${yb - 700} ${x + tw / 2 - 6} ${yb - 300} ${x + tw / 2 + 12} ${yb} Z`}
        fill={bark.b}
      />
      {/* çınar kabuğu lekeleri (kamuflaj): düzensiz lekeler */}
      {Array.from({length: 14}, (_, k) => {
        const py = forkY + 120 + hash01(k * 3) * (yb - forkY - 220);
        const px = x - tw / 2 + 18 + hash01(k * 7) * (tw - 40);
        const r = 16 + hash01(k * 11) * 20;
        const j = (m: number) => 0.7 + hash01(k * 13 + m) * 0.6;
        const d = `M${px - r * j(1)} ${py} Q${px - r * j(2)} ${py - r * 1.6 * j(3)} ${px} ${py - r * 1.4 * j(4)} Q${px + r * j(5)} ${py - r * 1.2} ${px + r * 0.8 * j(6)} ${py + r * 0.2} Q${px + r * j(7)} ${py + r * 1.5 * j(8)} ${px - r * 0.2} ${py + r * 1.3 * j(9)} Q${px - r * 1.1 * j(10)} ${py + r} ${px - r * j(1)} ${py} Z`;
        const tone = hash01(k * 5) > 0.66 ? bark.s : hash01(k) > 0.5 ? patch.b : patch.s;
        return <path key={k} d={d} fill={tone} opacity={0.75} />;
      })}
      {/* gövde gölge (sol) + ışık (sağ) */}
      <path d={`M${x - tw / 2 - 10} ${yb} C${x - tw / 2} ${yb - 300} ${x - tw / 2 + 14} ${yb - 700} ${x - tw / 2 + 6} ${forkY + 60} L${x - tw / 2 + 36} ${forkY + 60} C${x - tw / 2 + 40} ${yb - 700} ${x - tw / 2 + 26} ${yb - 300} ${x - tw / 2 + 24} ${yb} Z`} fill={bark.d} opacity={0.55} />
      <path d={`M${x + tw / 2 - 14} ${forkY + 60} L${x + tw / 2 - 2} ${forkY + 60} C${x + tw / 2 + 10} ${yb - 700} ${x + tw / 2 - 6} ${yb - 300} ${x + tw / 2 + 12} ${yb} L${x + tw / 2 - 6} ${yb} C${x + tw / 2 - 20} ${yb - 300} ${x + tw / 2 - 8} ${yb - 700} ${x + tw / 2 - 14} ${forkY + 60} Z`} fill={c.sunny ? '#E8C890' : bark.l} opacity={c.sunny ? 0.7 : 0.5} />
      {/* kanopinin gövdeye düşen benekli gölgesi (üst kısım) */}
      <path d={`M${x - tw / 2 + 6} ${forkY + 60} L${x + tw / 2 - 2} ${forkY + 60} L${x + tw / 2 + 2} ${forkY + 260} Q${x} ${forkY + 200} ${x - tw / 2 + 8} ${forkY + 300} Z`} fill={c.shadow} opacity={0.22} />
      {/* kök şişkinliği */}
      <path d={`M${x - tw / 2 - 30} ${yb + 4} Q${x - tw / 2 - 4} ${yb - 30} ${x - tw / 2 + 10} ${yb - 60} L${x + tw / 2 - 6} ${yb - 60} Q${x + tw / 2 + 8} ${yb - 30} ${x + tw / 2 + 34} ${yb + 4} Z`} fill={bark.s} />
      <path d={`M${x + tw / 2 - 6} ${yb - 60} Q${x + tw / 2 + 8} ${yb - 30} ${x + tw / 2 + 34} ${yb + 4} L${x + tw / 2 + 8} ${yb + 4} Q${x + tw / 2} ${yb - 30} ${x + tw / 2 - 14} ${yb - 56} Z`} fill={bark.l} opacity={0.5} />
    </g>
  );
};

/** Çınar kanopisi + dallar — ARKA katmanda (bütün başların üstünde) */
export const TreeCanopy: React.FC<{c: Ctx}> = ({c}) => {
  const bark = c.t('#7A6650', 0.2, 0.2);
  const leaf = {d: c.g(BASE.leafDark), b: c.g(BASE.leaf), l: c.g(BASE.leafLight)};
  const f = c.frame;
  const sway = wob(f, c.seed + 2, 0.45) * 0.5;
  const {x, forkY, CY} = treeDims();
  return (
    <g>
      <g transform={`rotate(${sway} ${x} ${forkY + 60})`}>
        {/* gövdenin üst bölümü (arka katman): ön katmandaki gövde buraya yumuşakça geçer */}
        {(() => {
          const tb = c.t('#6E5A48', 0.24, 0.3);
          const tw = TREE_TRUNK_W;
          return (
            <g>
              <path d={`M${x - tw / 2 + 4} ${forkY + 320} C${x - tw / 2 + 10} ${forkY + 200} ${x - tw / 2 + 4} ${forkY + 100} ${x - tw / 2 + 14} ${forkY + 30} L${x + tw / 2 - 10} ${forkY + 30} C${x + tw / 2 + 2} ${forkY + 100} ${x + tw / 2 - 4} ${forkY + 200} ${x + tw / 2 - 2} ${forkY + 320} Z`} fill={tb.b} />
              <path d={`M${x - tw / 2 + 4} ${forkY + 320} C${x - tw / 2 + 10} ${forkY + 200} ${x - tw / 2 + 4} ${forkY + 100} ${x - tw / 2 + 14} ${forkY + 30} L${x - tw / 2 + 40} ${forkY + 30} L${x - tw / 2 + 34} ${forkY + 320} Z`} fill={tb.d} opacity={0.55} />
              <path d={`M${x + tw / 2 - 14} ${forkY + 30} L${x + tw / 2 - 10} ${forkY + 30} C${x + tw / 2 + 2} ${forkY + 100} ${x + tw / 2 - 4} ${forkY + 200} ${x + tw / 2 - 2} ${forkY + 320} L${x + tw / 2 - 18} ${forkY + 320} Z`} fill={c.sunny ? '#E8C890' : tb.l} opacity={c.sunny ? 0.55 : 0.4} />
              <path d={`M${x - tw / 2 + 14} ${forkY + 30} L${x + tw / 2 - 10} ${forkY + 30} L${x + tw / 2} ${forkY + 260} Q${x} ${forkY + 200} ${x - tw / 2 + 8} ${forkY + 300} Z`} fill={c.shadow} opacity={0.22} />
            </g>
          );
        })()}
        {/* dallar */}
        <g stroke={bark.s} strokeLinecap="round" fill="none">
          <path d={`M${x} ${forkY + 80} C${x - 40} ${forkY - 60} ${x - 160} ${forkY - 160} ${x - 300} ${forkY - 260}`} strokeWidth={46} />
          <path d={`M${x + 10} ${forkY + 80} C${x + 40} ${forkY - 80} ${x + 160} ${forkY - 200} ${x + 300} ${forkY - 330}`} strokeWidth={40} />
          <path d={`M${x} ${forkY + 40} C${x - 10} ${forkY - 120} ${x + 10} ${forkY - 300} ${x - 20} ${forkY - 500}`} strokeWidth={34} />
        </g>
        {CLUSTERS.map((cl, k) => {
          const dx = wob(f, k * 0.7 + c.seed, 0.8) * 3;
          return (
            <g key={k} transform={`translate(${dx} 0)`}>
              {[0, 1, 2, 3, 4].map((m) => {
                const a = (m / 5) * Math.PI * 2 + k;
                return <circle key={m} cx={cl.x + Math.cos(a) * cl.r * 0.45} cy={CY + cl.y + Math.sin(a) * cl.r * 0.3 + cl.r * 0.1} r={cl.r * 0.55} fill={leaf.d} />;
              })}
            </g>
          );
        })}
        {CLUSTERS.map((cl, k) => {
          const dx = wob(f, k * 0.7 + c.seed, 0.8) * 3;
          return (
            <g key={k} transform={`translate(${dx} 0)`}>
              {[0, 1, 2, 3].map((m) => {
                const a = (m / 4) * Math.PI * 2 + k * 1.3;
                return <circle key={m} cx={cl.x + 20 + Math.cos(a) * cl.r * 0.35} cy={CY + cl.y - 18 + Math.sin(a) * cl.r * 0.25} r={cl.r * 0.42} fill={leaf.b} />;
              })}
              {/* ışık (sağ üst) */}
              <circle cx={cl.x + cl.r * 0.38} cy={CY + cl.y - cl.r * 0.34} r={cl.r * 0.26} fill={leaf.l} opacity={c.sunny ? 0.95 : 0.55} />
              <circle cx={cl.x + cl.r * 0.1} cy={CY + cl.y - cl.r * 0.46} r={cl.r * 0.18} fill={leaf.l} opacity={c.sunny ? 0.85 : 0.45} />
              {/* yaprak çentikleri */}
              <circle cx={cl.x - cl.r * 0.5} cy={CY + cl.y + cl.r * 0.35} r={cl.r * 0.12} fill={leaf.d} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** Geriye uyumluluk: tek parça ağaç (gövde + kanopi). Sette gövde ön katmanda ayrı çizilir. */
export const Tree: React.FC<{c: Ctx}> = ({c}) => (
  <g>
    <TreeCanopy c={c} />
    <TreeTrunk c={c} />
  </g>
);

// ------------------------------------------------------------------ sokak lambası
const Lamp: React.FC<{c: Ctx; x: number; baseY: number; headX: number; headY: number; w: number; n: number; bin?: boolean}> = ({c, x, baseY, headX, headY, w, n, bin}) => {
  const p = c.t(BASE.lampPole, 0.2, 0.18);
  const topY = headY + w * 2.2;
  const flick = c.lit ? 0.94 + 0.06 * Math.sin(c.frame * 1.7 + n) * Math.sin(c.frame * 0.23 + n) : 0;
  const hw = w * 3.4;
  return (
    <g>
      {/* gövde */}
      <path d={`M${x - w * 0.5} ${baseY} L${x - w * 0.36} ${topY} L${x + w * 0.36} ${topY} L${x + w * 0.5} ${baseY} Z`} fill={p.b} />
      <path d={`M${x - w * 0.5} ${baseY} L${x - w * 0.36} ${topY} L${x - w * 0.12} ${topY} L${x - w * 0.18} ${baseY} Z`} fill={p.s} />
      <path d={`M${x + w * 0.22} ${baseY} L${x + w * 0.2} ${topY} L${x + w * 0.36} ${topY} L${x + w * 0.5} ${baseY} Z`} fill={p.l} />
      {/* kaide */}
      <path d={`M${x - w * 0.9} ${baseY} L${x - w * 0.62} ${baseY - w * 2.6} L${x + w * 0.62} ${baseY - w * 2.6} L${x + w * 0.9} ${baseY} Z`} fill={p.b} />
      <path d={`M${x + w * 0.3} ${baseY} L${x + w * 0.3} ${baseY - w * 2.6} L${x + w * 0.62} ${baseY - w * 2.6} L${x + w * 0.9} ${baseY} Z`} fill={p.l} opacity={0.8} />
      <rect x={x - w * 0.7} y={baseY - w * 2.75} width={w * 1.4} height={w * 0.3} fill={p.s} />
      {/* kol */}
      <path d={`M${x} ${topY + w} C${x} ${headY - w * 0.6} ${x - (x - headX) * 0.4} ${headY - w * 1.2} ${headX + hw * 0.3} ${headY - w * 0.2}`} stroke={p.b} strokeWidth={w * 0.5} fill="none" strokeLinecap="round" />
      {/* armatür */}
      <path d={`M${headX - hw} ${headY + w * 0.2} Q${headX - hw * 0.4} ${headY - w * 0.9} ${headX + hw * 0.45} ${headY - w * 0.4} L${headX + hw * 0.5} ${headY + w * 0.2} Z`} fill={p.b} />
      <path d={`M${headX - hw * 0.4} ${headY - w * 0.55} Q${headX} ${headY - w * 0.75} ${headX + hw * 0.45} ${headY - w * 0.4}`} stroke={p.l} strokeWidth={w * 0.14} fill="none" />
      <rect x={headX - hw * 0.85} y={headY + w * 0.1} width={hw * 1.3} height={w * 0.36} rx={w * 0.18} fill={c.lit ? LIGHT.lampCore : c.g('#D9DCDE')} opacity={c.lit ? flick : 1} />
      {bin && (
        // direğe asılı çöp kutusu
        <g>
          <rect x={x - w * 1.45} y={baseY - w * 7} width={w * 1.2} height={w * 0.5} fill={p.s} />
          <path d={`M${x - w * 2.5} ${baseY - w * 6.6} L${x - w * 0.6} ${baseY - w * 6.6} L${x - w * 0.8} ${baseY - w * 3.9} L${x - w * 2.3} ${baseY - w * 3.9} Z`} fill={c.g('#4F7A52')} />
          <path d={`M${x - w * 1.1} ${baseY - w * 6.6} L${x - w * 0.6} ${baseY - w * 6.6} L${x - w * 0.8} ${baseY - w * 3.9} L${x - w * 1.25} ${baseY - w * 3.9} Z`} fill={c.g('#6E9A6E')} />
          <rect x={x - w * 2.6} y={baseY - w * 6.8} width={w * 2.1} height={w * 0.35} rx={w * 0.1} fill={c.g('#3E6342')} />
        </g>
      )}
    </g>
  );
};

export const NearLamp: React.FC<{c: Ctx}> = ({c}) => <Lamp c={c} x={NEAR_LAMP.x} baseY={NEAR_LAMP.baseY} headX={NEAR_LAMP.headX} headY={NEAR_LAMP.headY} w={34} n={1} />;
export const FarLamp: React.FC<{c: Ctx}> = ({c}) => <Lamp c={c} x={FAR_LAMP.x} baseY={FAR_LAMP.baseY} headX={FAR_LAMP.headX} headY={FAR_LAMP.headY} w={9} n={2} />;

// ------------------------------------------------------------------ elektrik direği + kablolar
export const PoleAndCables: React.FC<{c: Ctx}> = ({c}) => {
  const p = c.t(BASE.pole, 0.2, 0.12);
  const x = POLE.x;
  const cab = c.g(BASE.cable);
  const sag = wob(c.frame, 4 + c.seed, 0.6) * 2;
  return (
    <g>
      <path d={`M${x - 10} ${POLE.baseY} L${x - 6} ${POLE.topY} L${x + 6} ${POLE.topY} L${x + 10} ${POLE.baseY} Z`} fill={p.b} />
      <path d={`M${x - 10} ${POLE.baseY} L${x - 6} ${POLE.topY} L${x - 2} ${POLE.topY} L${x - 4} ${POLE.baseY} Z`} fill={p.s} />
      <path d={`M${x + 4} ${POLE.baseY} L${x + 3} ${POLE.topY} L${x + 6} ${POLE.topY} L${x + 10} ${POLE.baseY} Z`} fill={p.l} />
      <rect x={x - 40} y={POLE.topY + 18} width={80} height={6} fill={p.s} />
      {[-34, -12, 12, 34].map((dx) => (
        <g key={dx}>
          <rect x={x + dx - 3} y={POLE.topY + 8} width={6} height={11} rx={2} fill={c.g('#CFD6DC')} />
        </g>
      ))}
      {/* trafo kutusu / sigorta */}
      <rect x={x - 14} y={POLE.topY + 120} width={28} height={36} rx={3} fill={c.g('#B9BEC2')} />
      <rect x={x + 6} y={POLE.topY + 120} width={8} height={36} fill={c.g('#D4D8DB')} />
      {/* kablolar (hafif salınım) */}
      <g fill="none" stroke={cab} strokeWidth={2.2} opacity={0.85}>
        <path d={`M${x - 34} ${POLE.topY + 10} Q${x - 500} ${POLE.topY + 90 + sag} -460 ${POLE.topY - 20}`} />
        <path d={`M${x - 12} ${POLE.topY + 10} Q${x - 520} ${POLE.topY + 120 + sag} -460 ${POLE.topY + 30}`} />
        <path d={`M${x + 12} ${POLE.topY + 10} Q${(x + BX0) / 2 + 20} ${POLE.topY + 120 + sag} ${BX0 + 2} 1252`} />
        <path d={`M${FAR_LAMP.x} ${FAR_LAMP.headY + 30} Q${FAR_LAMP.x + 300} ${FAR_LAMP.headY + 80 + sag} 2820 ${FAR_LAMP.headY - 40}`} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ dubalar (yol kenarı)
export const Bollard: React.FC<{c: Ctx; x: number; baseY: number; blur?: boolean}> = ({c, x, baseY}) => {
  const k = pxPerMeterAt(baseY);
  const h = 0.85 * k;
  const w = 0.12 * k;
  const b = c.t('#3A3F47', 0.2, 0.2);
  return (
    <g>
      {/* temas gölgesi: yumuşak dış + keskin çekirdek, güneşten uzağa (sola) */}
      <ellipse cx={x - w * 1.6} cy={baseY + w * 0.04} rx={w * 2.1} ry={w * 0.36} fill={c.shadow} opacity={0.16} />
      <ellipse cx={x - w * 0.7} cy={baseY} rx={w * 1.05} ry={w * 0.2} fill={c.shadow} opacity={0.32} />
      <rect x={x - w / 2} y={baseY - h} width={w} height={h} rx={w * 0.2} fill={b.b} />
      <rect x={x - w / 2} y={baseY - h} width={w * 0.3} height={h} fill={b.s} />
      <rect x={x + w * 0.18} y={baseY - h} width={w * 0.22} height={h} fill={b.l} />
      <path d={`M${x - w / 2} ${baseY - h} Q${x} ${baseY - h - w * 0.5} ${x + w / 2} ${baseY - h} Z`} fill={b.l} />
      <rect x={x - w / 2} y={baseY - h * 0.82} width={w} height={h * 0.08} fill={c.g('#EDEBE4')} />
      <rect x={x - w / 2} y={baseY - h * 0.7} width={w} height={h * 0.05} fill={c.g('#E2B23A')} />
    </g>
  );
};

// ------------------------------------------------------------------ kedi (merdivende, kuyruk sallar)
export const Cat: React.FC<{c: Ctx}> = ({c}) => {
  const {x, y} = CAT;
  const col = c.t(BASE.cat);
  const tail = Math.sin(c.frame * 0.12 + c.seed) * 7;
  const ear = c.frame % 140 < 6 ? -2 : 0;
  return (
    <g>
      <ellipse cx={x} cy={y + 1} rx={12} ry={2.4} fill={c.shadow} opacity={0.3} />
      <path d={`M${x + 8} ${y - 2} C${x + 20} ${y - 2} ${x + 22 + tail * 0.3} ${y - 12} ${x + 18 + tail} ${y - 20}`} stroke={col.s} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <path d={`M${x - 9} ${y} C${x - 11} ${y - 12} ${x - 6} ${y - 18} ${x} ${y - 18} C${x + 7} ${y - 18} ${x + 11} ${y - 10} ${x + 9} ${y} Z`} fill={col.b} />
      <path d={`M${x + 2} ${y - 17} C${x + 8} ${y - 15} ${x + 10} ${y - 8} ${x + 9} ${y} L${x + 4} ${y} Z`} fill={col.l} />
      <circle cx={x - 3} cy={y - 22} r={6.6} fill={col.b} />
      <path d={`M${x - 9} ${y - 25} L${x - 8} ${y - 33 + ear} L${x - 4} ${y - 27} Z`} fill={col.b} />
      <path d={`M${x - 1} ${y - 27} L${x + 2} ${y - 33} L${x + 3} ${y - 24} Z`} fill={col.b} />
      <rect x={x - 7} y={y - 23} width={2} height={1.4} fill={c.g('#3A2A20')} />
      <rect x={x - 2} y={y - 23} width={2} height={1.4} fill={c.g('#3A2A20')} />
      <path d={`M${x - 6} ${y - 14} L${x + 2} ${y - 14}`} stroke={col.s} strokeWidth={1.2} />
      <path d={`M${x - 4} ${y - 9} l0 9 M${x + 1} ${y - 9} l0 9`} stroke={col.s} strokeWidth={1.2} />
    </g>
  );
};

export {mix};

// ------------------------------------------------------------------ park etmiş araba (genel hatchback, markasız)
export const CAR = {x: 70, baseY: 1654, len: 430};
export const ParkedCar: React.FC<{c: Ctx}> = ({c}) => {
  const {x, baseY: yb, len: L} = CAR;
  const k = L / 4; // px/m
  const body = c.t('#5D86A8', 0.2, 0.14);
  const glass = c.lit ? c.g('#2E3A4E') : c.g('#7FA2BE');
  const h = 1.45 * k;
  const wr = 0.32 * k;
  const yt = yb - h;
  const belt = yb - 0.85 * k;
  return (
    <g>
      <ellipse cx={x + L / 2 - 10} cy={yb + 2} rx={L * 0.52} ry={9} fill={c.shadow} opacity={0.4} />
      {/* gövde */}
      <path d={`M${x + 8} ${yb - wr * 0.7} L${x + 4} ${belt + 6} Q${x + 6} ${belt - 14} ${x + 40} ${belt - 18} L${x + L * 0.25} ${belt - 22} L${x + L * 0.36} ${yt + 6} Q${x + L * 0.4} ${yt} ${x + L * 0.48} ${yt} L${x + L * 0.82} ${yt} Q${x + L * 0.9} ${yt + 2} ${x + L * 0.95} ${belt - 20} L${x + L - 4} ${belt - 4} L${x + L} ${yb - wr * 0.7} Z`} fill={body.b} />
      <path d={`M${x + 4} ${belt + 6} Q${x + 6} ${belt - 14} ${x + 40} ${belt - 18} L${x + L * 0.25} ${belt - 22} L${x + L * 0.95} ${belt - 20} L${x + L - 4} ${belt - 4} Z`} fill={body.l} />
      <path d={`M${x + 8} ${yb - wr * 0.7} L${x + 6} ${belt + 16} L${x + L - 2} ${belt + 16} L${x + L} ${yb - wr * 0.7} Z`} fill={body.s} />
      {/* camlar */}
      <path d={`M${x + L * 0.29} ${belt - 24} L${x + L * 0.38} ${yt + 10} Q${x + L * 0.41} ${yt + 6} ${x + L * 0.47} ${yt + 6} L${x + L * 0.6} ${yt + 6} L${x + L * 0.6} ${belt - 24} Z`} fill={glass} />
      <path d={`M${x + L * 0.63} ${belt - 24} L${x + L * 0.63} ${yt + 6} L${x + L * 0.81} ${yt + 6} Q${x + L * 0.87} ${yt + 8} ${x + L * 0.91} ${belt - 24} Z`} fill={glass} />
      <path d={`M${x + L * 0.42} ${belt - 24} L${x + L * 0.5} ${yt + 6} L${x + L * 0.55} ${yt + 6} L${x + L * 0.47} ${belt - 24} Z`} fill="#FFFFFF" opacity={0.25} />
      {/* kapı çizgileri, kol, ayna */}
      <path d={`M${x + L * 0.615} ${yt + 6} L${x + L * 0.6} ${yb - wr * 0.9} M${x + L * 0.33} ${belt - 22} L${x + L * 0.31} ${yb - wr * 1.2}`} stroke={body.d} strokeWidth={2} />
      <rect x={x + L * 0.52} y={belt - 10} width={16} height={4} rx={2} fill={body.d} />
      <rect x={x + L * 0.7} y={belt - 10} width={16} height={4} rx={2} fill={body.d} />
      <path d={`M${x + L * 0.33} ${belt - 26} l-14 -4 l2 10 Z`} fill={body.s} />
      {/* farlar */}
      <path d={`M${x + 6} ${belt - 2} L${x + 30} ${belt - 8} L${x + 30} ${belt + 4} L${x + 6} ${belt + 6} Z`} fill={c.g('#F2EEE2')} />
      <rect x={x + L - 16} y={belt - 6} width={12} height={16} rx={3} fill={c.g('#C8443B')} />
      <rect x={x + 2} y={yb - wr * 1.0} width={L - 4} height={8} rx={4} fill={c.g('#3E434B')} />
      {/* tekerlekler */}
      {[0.2, 0.8].map((t) => (
        <g key={t}>
          <path d={`M${x + L * t - wr * 1.25} ${yb - wr * 0.7} A${wr * 1.25} ${wr * 1.25} 0 0 1 ${x + L * t + wr * 1.25} ${yb - wr * 0.7} Z`} fill={c.g('#2A2D33')} />
          <circle cx={x + L * t} cy={yb - wr} r={wr} fill={c.g('#24272C')} />
          <circle cx={x + L * t} cy={yb - wr} r={wr * 0.55} fill={c.g('#A9B0B7')} />
          <circle cx={x + L * t + wr * 0.12} cy={yb - wr - wr * 0.12} r={wr * 0.25} fill={c.g('#D5DADE')} />
        </g>
      ))}
    </g>
  );
};
