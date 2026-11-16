// Apartman girişi — arka katman parçaları (duvar, tavan, zemin, kapı, posta kutuları, pano, merdiven, pencere, lamba).
// Işık: sabah anahtar ışığı sağ-arkadaki sahanlık penceresinden (sağ üst), akşam ortadaki tavan lambasından.
import React from 'react';
import {shade, tint, seeded} from '../../characters/shared';
import {BUNDLED_FAMILY} from '../../components/fonts';
import type {EntrancePalette} from './palette';
import {mix} from './palette';
import {
  atK,
  BEAM,
  BOARD,
  BOARD_CORK,
  BOARD_HEADER,
  ceilYAt,
  CEIL_Y,
  CRACK,
  dadoAt,
  DADO_Y,
  DOOR,
  DOOR_FIXED,
  DOOR_LEAF,
  DOOR_OPEN,
  DOOR_TRANSOM,
  FLOOR_Y,
  HORIZON,
  INTERCOM,
  K_WALL,
  kToY,
  L,
  LAMP,
  LAMP_POOL,
  MAILBOX,
  METER,
  M_WALL,
  NOTICE_SLOT,
  PLANT,
  PX_PER_M,
  R,
  RAIL_H,
  STAIR,
  STAIR_K,
  stairToWall,
  STAIR_WALL,
  stairWallLineY,
  SUN_PATCH,
  SWITCH,
  VPX,
  WALL_BASE,
  WINDOW,
} from './geom';

export const FONT = `"${BUNDLED_FAMILY}", Inter, system-ui, sans-serif`;
type Pt = {x: number; y: number};
export const poly = (a: Pt[]) => a.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lp = (a: Pt, b: Pt, t: number): Pt => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t)});
/** deterministik 0..1 */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export type PartProps = {p: EntrancePalette; id: string; frame: number; seed: number; glow: number};

/** Zemin mozaik bantları: sınırlar pirinç derz çizgileri (z adımı 0,6 m) → desen dikişleri çıtanın altında kalır.
 *  Her bantta taneler derinliğe göre büyür (s ∝ k), dikey basıklık da yakında azalır. */
const FLOOR_BOTTOM = 2400 + 420;
const floorBands = () => {
  const z1 = 7.6;
  const zw = z1 / K_WALL;
  const lines: number[] = [];
  for (let z = zw - 0.6; z > 3.6; z -= 0.6) lines.push(kToY(z1 / z));
  const ys = [WALL_BASE, ...lines.filter((y) => y > kToY(0.89) + 6), FLOOR_BOTTOM];
  return {
    lines,
    bands: ys.slice(0, -1).map((y0, i) => {
      const y1 = ys[i + 1];
      const k = ((y0 + y1) / 2 - HORIZON) / (FLOOR_Y - HORIZON);
      return {y0, y1, s: 0.64 * k, sy: Math.min(0.62, 0.36 + 0.13 * k)};
    }),
  };
};
const FLOOR_BANDS = floorBands();

// ---------------------------------------------------------------- defs
export const BackDefs: React.FC<PartProps> = ({p, id}) => {
  const chips = (pid: string, s: number, sy: number) => (
    <pattern id={`${id}-${pid}`} width={90} height={90} patternUnits="userSpaceOnUse" patternTransform={`scale(${s} ${s * sy})`}>
      <rect width={90} height={90} fill={p.floor} />
      {Array.from({length: 34}, (_, i) => {
        const cols = [p.chipA, p.chipB, p.chipC, p.chipD, p.chipE, p.chipB, p.chipA];
        const c = cols[Math.floor(hash(i * 3.1) * cols.length)];
        const r = 1.6 + hash(i * 7.7) * 3.4;
        return <ellipse key={i} cx={hash(i * 1.3) * 90} cy={hash(i * 2.9) * 90} rx={r} ry={r * (0.6 + hash(i) * 0.5)} fill={c} opacity={0.75} transform={`rotate(${hash(i * 5.3) * 180} ${hash(i * 1.3) * 90} ${hash(i * 2.9) * 90})`} />;
      })}
    </pattern>
  );
  return (
    <defs>
      {FLOOR_BANDS.bands.map((b, i) => (
        <React.Fragment key={i}>{chips(`chip${i}`, b.s, b.sy)}</React.Fragment>
      ))}
      <pattern id={`${id}-chipStair`} width={90} height={90} patternUnits="userSpaceOnUse" patternTransform="scale(0.6 0.6)">
        <rect width={90} height={90} fill={p.tread} />
        {Array.from({length: 26}, (_, i) => (
          <circle key={i} cx={hash(i * 4.1) * 90} cy={hash(i * 6.3) * 90} r={1.4 + hash(i * 2.2) * 2.6} fill={[p.chipA, p.chipB, p.chipC, p.chipD][i % 4]} opacity={0.6} />
        ))}
      </pattern>
      {/* sıva dokusu: büyük (620×540) karo, seyrek ve boyu/opaklığı değişken mala izleri + çok küçük noktalar.
          Büyük düşük kontrastlı lekeler karo dışında, Wall içinde (tekrar görünmesin). */}
      <pattern id={`${id}-plaster`} width={620} height={540} patternUnits="userSpaceOnUse">
        {Array.from({length: 11}, (_, i) => {
          const cx = hash(i * 9.1) * 620;
          const cy = hash(i * 3.7) * 540;
          const w = 20 + hash(i * 2.3) * 70;
          const light = hash(i * 6.6) > 0.55;
          return (
            <path
              key={i}
              d={`M${cx} ${cy} q${w * 0.5} ${-3 - hash(i) * 5} ${w} ${hash(i * 8.8) * 4 - 2}`}
              stroke={light ? '#FFFFFF' : '#5A4A3A'}
              strokeWidth={1.5 + hash(i * 4.4) * 2.5}
              strokeLinecap="round"
              fill="none"
              opacity={(light ? 0.03 : 0.02) + hash(i * 5.5) * 0.03}
            />
          );
        })}
        {Array.from({length: 46}, (_, i) => (
          <circle key={`d${i}`} cx={hash(i * 13.3) * 620} cy={hash(i * 17.9) * 540} r={0.7 + hash(i) * 1.2} fill="#4A3B2E" opacity={0.04 + hash(i * 2.7) * 0.05} />
        ))}
      </pattern>
      {/* yağlı boya alt bant: dikey rulo izleri (~20 cm genişlik, boya bandı yüksekliğinde) + seyrek ince fırça çizgisi */}
      <pattern id={`${id}-paint`} width={560} height={420} patternUnits="userSpaceOnUse">
        {Array.from({length: 7}, (_, i) => {
          const x = hash(i * 5.1 + 0.3) * 560;
          const w = 50 + hash(i * 2.1) * 30;
          const light = i % 2 === 0;
          return <rect key={i} x={x} y={-10} width={w} height={440} fill={light ? '#FFFFFF' : '#1E2A30'} opacity={0.018 + hash(i * 3.9) * 0.02} />;
        })}
        {Array.from({length: 4}, (_, i) => (
          <rect key={`b${i}`} x={hash(i * 7.7) * 560} y={hash(i * 4.3) * 420} width={1.6} height={30 + hash(i * 1.9) * 60} rx={0.8} fill={i % 2 ? '#FFFFFF' : '#1E2A30'} opacity={0.035} />
        ))}
      </pattern>
      {/* düşük kontrastlı sıva/boya lekeleri (Wall içinde serpiştirilir) */}
      <radialGradient id={`${id}-blotL`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-blotD`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#3A2C20" stopOpacity={1} />
        <stop offset="1" stopColor="#3A2C20" stopOpacity={0} />
      </radialGradient>
      {/* duvar yatay ışık eğimi: pencere/merdiven tarafı açık, kapı tarafı koyu */}
      <linearGradient id={`${id}-wallX`} x1={L} y1="0" x2={R} y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#1E1712" stopOpacity={0.1} />
        <stop offset="0.45" stopColor="#1E1712" stopOpacity={0.03} />
        <stop offset="0.62" stopColor="#FFFFFF" stopOpacity={0} />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.07} />
      </linearGradient>
      {/* süpürgelik üstü ortam kapanması (alt bant) */}
      <linearGradient id={`${id}-wallAO`} x1="0" y1={WALL_BASE - 30 * K_WALL - 64} x2="0" y2={WALL_BASE - 30 * K_WALL} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#1A120C" stopOpacity={0} />
        <stop offset="1" stopColor="#1A120C" stopOpacity={0.22} />
      </linearGradient>
      <pattern id={`${id}-cork`} width={60} height={60} patternUnits="userSpaceOnUse">
        <rect width={60} height={60} fill={p.cork} />
        {Array.from({length: 40}, (_, i) => (
          <circle key={i} cx={hash(i * 2.7) * 60} cy={hash(i * 8.1) * 60} r={0.7 + hash(i * 3.3) * 1.5} fill={i % 2 ? shade(p.cork, 0.3) : tint(p.cork, 0.35)} opacity={0.7} />
        ))}
      </pattern>
      <pattern id={`${id}-wire`} width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0H22M0 0V22" stroke="#6A6A6A" strokeWidth={1.1} opacity={0.35} fill="none" />
      </pattern>
      <pattern id={`${id}-mat`} width={8} height={8} patternUnits="userSpaceOnUse">
        <rect width={8} height={8} fill={p.mat} />
        <path d="M0 2H8M0 6H8" stroke={shade(p.mat, 0.25)} strokeWidth={1.4} />
      </pattern>
      <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation={8} />
      </filter>
      <filter id={`${id}-soft3`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation={3} />
      </filter>
      <filter id={`${id}-soft20`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={22} />
      </filter>
      <linearGradient id={`${id}-wallV`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={shade(p.wallUp, 0.12)} />
        <stop offset="0.16" stopColor={p.wallUp} />
        <stop offset="1" stopColor={mix(p.wallUp, tint(p.wallUp, 0.2), 0.5)} />
      </linearGradient>
      <linearGradient id={`${id}-lowV`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={tint(p.wallLow, 0.06)} />
        <stop offset="1" stopColor={shade(p.wallLow, 0.12)} />
      </linearGradient>
      <linearGradient id={`${id}-lowSheen`} x1={L} y1="0" x2={R} y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
        <stop offset="0.6" stopColor="#FFFFFF" stopOpacity={0.03} />
        <stop offset="0.85" stopColor={p.beam} stopOpacity={0.12 * p.sun} />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
      </linearGradient>
      <linearGradient id={`${id}-ceilV`} x1="0" y1={-200} x2="0" y2={CEIL_Y} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={mix(shade(p.ceiling, 0.3), '#B9946E', 0.12)} />
        <stop offset="0.6" stopColor={mix(shade(p.ceiling, 0.1), '#E8D2B0', 0.15)} />
        <stop offset="1" stopColor={tint(p.ceiling, 0.05)} />
      </linearGradient>
      <linearGradient id={`${id}-beamFront`} x1="0" y1={BEAM.topY} x2="0" y2={BEAM.frontBot} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={shade(p.ceiling, 0.34)} />
        <stop offset="1" stopColor={shade(p.ceiling, 0.2)} />
      </linearGradient>
      {/* kiriş alt yüzü: duvara doğru (arka kenar) ~%15 koyulaşan ortam kapanması */}
      <linearGradient id={`${id}-beamUnder`} x1="0" y1={BEAM.frontBot} x2="0" y2={BEAM.backBot} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={tint(p.ceiling, 0.06)} />
        <stop offset="0.55" stopColor={p.ceiling} />
        <stop offset="1" stopColor={shade(p.ceiling, 0.16)} />
      </linearGradient>
      <linearGradient id={`${id}-floorV`} x1="0" y1={WALL_BASE} x2="0" y2={2400} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#2B2018" stopOpacity={0.12} />
        <stop offset="0.07" stopColor="#2B2018" stopOpacity={0.03} />
        <stop offset="0.3" stopColor="#2B2018" stopOpacity={0} />
        <stop offset="0.62" stopColor="#2B2018" stopOpacity={0.14} />
        <stop offset="1" stopColor="#2B2018" stopOpacity={0.32} />
      </linearGradient>
      {/* duvar dibi ortam kapanması (zemin, ~120 px) */}
      <linearGradient id={`${id}-floorAO`} x1="0" y1={WALL_BASE} x2="0" y2={WALL_BASE + 120} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={shade(p.floor, 0.55)} stopOpacity={0.35} />
        <stop offset="1" stopColor={shade(p.floor, 0.55)} stopOpacity={0} />
      </linearGradient>
      {/* zemin yatay eğim: pencere/merdiven tarafı (sağ) aydınlık, kapı tarafı (sol) koyu */}
      <linearGradient id={`${id}-floorX`} x1={L} y1="0" x2={R} y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#1E1712" stopOpacity={0.14} />
        <stop offset="0.5" stopColor="#1E1712" stopOpacity={0.03} />
        <stop offset="0.7" stopColor="#FFFFFF" stopOpacity={0} />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.06} />
      </linearGradient>
      <linearGradient id={`${id}-ambX`} x1={L} y1="0" x2={R} y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={p.ambient} stopOpacity={1} />
        <stop offset="0.55" stopColor={p.ambient} stopOpacity={0.35} />
        <stop offset="1" stopColor={p.ambient} stopOpacity={0} />
      </linearGradient>
      <radialGradient id={`${id}-vig`} cx={LAMP.x} cy={1350} r={1700} gradientUnits="userSpaceOnUse">
        <stop offset="0.25" stopColor={p.ambient} stopOpacity={0} />
        <stop offset="1" stopColor={p.ambient} stopOpacity={1} />
      </radialGradient>
      {/* akşam: lambadan uzaklaştıkça serin-mor düşüş (havuzun ~600 px içi temiz, kenarlar ambient) */}
      <radialGradient
        id={`${id}-eveFall`}
        cx={LAMP.x}
        cy={1420}
        r={1500}
        gradientUnits="userSpaceOnUse"
        gradientTransform={`translate(${LAMP.x} 1420) scale(1.3 0.8) translate(${-LAMP.x} -1420)`}
      >
        <stop offset="0" stopColor={p.ambient} stopOpacity={0} />
        <stop offset="0.3" stopColor={p.ambient} stopOpacity={0} />
        <stop offset="0.66" stopColor={p.ambient} stopOpacity={0.6} />
        <stop offset="1" stopColor={p.ambient} stopOpacity={1} />
      </radialGradient>
      {/* akşam: tavan — lambanın üstü aydınlık, kenarlara doğru kararır */}
      <radialGradient id={`${id}-ceilGlow`} cx={LAMP.x} cy={LAMP.mountY} r={1100} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${LAMP.x} ${LAMP.mountY}) scale(1.2 0.55) translate(${-LAMP.x} ${-LAMP.mountY})`}>
        <stop offset="0" stopColor={p.lampLight} stopOpacity={0.9} />
        <stop offset="0.35" stopColor={p.lampLight} stopOpacity={0.35} />
        <stop offset="1" stopColor={p.lampLight} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-lampWall`} cx={LAMP.x} cy={LAMP.y + 60} r={900} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={p.lampLight} stopOpacity={0.85} />
        <stop offset="0.4" stopColor={p.lampLight} stopOpacity={0.32} />
        <stop offset="1" stopColor={p.lampLight} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-pool`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={p.lampLight} stopOpacity={0.8} />
        <stop offset="0.55" stopColor={p.lampLight} stopOpacity={0.3} />
        <stop offset="1" stopColor={p.lampLight} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-glowDot`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
        <stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0.5} />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
      </radialGradient>
      {p.dusk ? (
        // akşam/gece: dışarısı soğuk mavi (içerideki amber ile sıcak/soğuk kontrast)
        <linearGradient id={`${id}-glassGlow`} x1="0" y1={DOOR_TRANSOM.y} x2="0" y2={WALL_BASE} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5A6A9A" stopOpacity={0.95} />
          <stop offset="0.55" stopColor="#4C5C8C" stopOpacity={0.85} />
          <stop offset="1" stopColor="#3A4670" stopOpacity={0.7} />
        </linearGradient>
      ) : (
        <linearGradient id={`${id}-glassGlow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF8EA" stopOpacity={0.85} />
          <stop offset="0.6" stopColor={p.sky[2]} stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFF8EA" stopOpacity={0.4} />
        </linearGradient>
      )}
      <clipPath id={`${id}-doorClip`}>
        <rect x={DOOR_OPEN.x} y={DOOR_TRANSOM.y} width={DOOR_OPEN.w} height={WALL_BASE - DOOR_TRANSOM.y} />
      </clipPath>
      <clipPath id={`${id}-winClip`}>
        <rect x={WINDOW.x + 16} y={WINDOW.y + 16} width={WINDOW.w - 32} height={WINDOW.h - 32} />
      </clipPath>
    </defs>
  );
};

// ---------------------------------------------------------------- tavan
export const Ceiling: React.FC<PartProps> = ({p, id}) => {
  const conduitA = {x: SWITCH.x, y: CEIL_Y};
  const conduitB = {x: LAMP.x - 4, y: LAMP.mountY};
  return (
    <g>
      <rect x={L} y={-200} width={R - L} height={CEIL_Y + 200} fill={`url(#${id}-ceilV)`} />
      <rect x={L} y={-200} width={R - L} height={CEIL_Y + 200} fill={`url(#${id}-plaster)`} opacity={0.6} />
      {/* kartonpiyer / köşe gölgesi */}
      <rect x={L} y={CEIL_Y - 14} width={R - L} height={14} fill={tint(p.ceiling, 0.1)} />
      <rect x={L} y={CEIL_Y - 3} width={R - L} height={5} fill={shade(p.ceiling, 0.22)} />
      {/* kablo kanalı: duvardan lambaya */}
      <path d={`M${conduitA.x - 6} ${conduitA.y} L${conduitB.x - 6} ${conduitB.y + 2} L${conduitB.x + 6} ${conduitB.y - 2} L${conduitA.x + 6} ${conduitA.y - 4} Z`} fill={p.conduit} />
      <path d={`M${conduitA.x - 6} ${conduitA.y} L${conduitB.x - 6} ${conduitB.y + 2}`} stroke={shade(p.conduit, 0.25)} strokeWidth={2} />
      <rect x={conduitA.x - 12} y={CEIL_Y - 20} width={24} height={20} rx={3} fill={p.conduit} />
      <rect x={conduitA.x - 12} y={CEIL_Y - 6} width={24} height={6} fill={shade(p.conduit, 0.18)} />
      {/* sarkık betonarme kiriş (kameraya yakın, k≈1.35–1.5): alt yüz ve ön yüz */}
      <polygon points={poly([{x: L, y: BEAM.backBot}, {x: R, y: BEAM.backBot}, {x: R, y: BEAM.frontBot}, {x: L, y: BEAM.frontBot}])} fill={`url(#${id}-beamUnder)`} />
      <rect x={L} y={BEAM.backBot} width={R - L} height={6} fill={shade(p.ceiling, 0.28)} opacity={0.6} />
      {/* kirişin tavana attığı yumuşak gölge (ışık aşağıdan/önden değil: tavan kirişin arkasında koyulaşır) */}
      <rect x={L} y={BEAM.backBot + 6} width={R - L} height={46} fill={shade(p.ceiling, 0.3)} opacity={0.22} filter={`url(#${id}-soft)`} />
      <rect x={L} y={BEAM.topY} width={R - L} height={BEAM.frontBot - BEAM.topY} fill={`url(#${id}-beamFront)`} />
      <rect x={L} y={BEAM.topY} width={R - L} height={8} fill={shade(p.ceiling, 0.55)} opacity={0.5} />
      <rect x={L} y={BEAM.frontBot - 4} width={R - L} height={4} fill={tint(p.ceiling, 0.15)} opacity={0.6} />
    </g>
  );
};

// ---------------------------------------------------------------- duvar
export const Wall: React.FC<PartProps> = ({p, id}) => {
  const knee = STAIR_WALL.x0 - 30;
  const lowTop = (x: number) => dadoAt(x);
  const lowPath = `M${L} ${DADO_Y} L${knee} ${DADO_Y} L${R} ${lowTop(R)} L${R} ${WALL_BASE} L${L} ${WALL_BASE} Z`;
  const stripe = `M${L} ${DADO_Y - 6} L${knee} ${DADO_Y - 6} L${R} ${lowTop(R) - 6} L${R} ${lowTop(R) + 6} L${knee} ${DADO_Y + 6} L${L} ${DADO_Y + 6} Z`;
  // süpürgelik: düz kısım + merdivende basamak dişleri
  const sk = 30 * K_WALL;
  const skPts: Pt[] = [{x: L, y: WALL_BASE - sk}, {x: STAIR_WALL.x0, y: WALL_BASE - sk}];
  for (let i = 0; i < STAIR.n + 2; i++) {
    const x = STAIR_WALL.x0 + i * STAIR_WALL.run;
    const y = WALL_BASE - (i + 1) * STAIR_WALL.rise;
    skPts.push({x, y: y - sk}, {x: x + STAIR_WALL.run, y: y - sk});
  }
  const skLast = skPts[skPts.length - 1];
  const skPath = `M${poly(skPts).replace(/ /g, ' L')} L${skLast.x} ${WALL_BASE} L${L} ${WALL_BASE} Z`;
  // büyük, düşük kontrastlı lekeler (2 katman: açık + koyu), tohumlu; karo tekrarını kırar
  const blots = Array.from({length: 34}, (_, i) => {
    const x = L + hash(i * 3.17 + 0.4) * (R - L);
    const y = CEIL_Y + 30 + hash(i * 5.71 + 0.9) * (WALL_BASE - CEIL_Y - 60);
    const r = 80 + hash(i * 7.3) * 220;
    return {x, y, rx: r, ry: r * (0.45 + hash(i * 2.2) * 0.4), light: i % 2 === 0, o: 0.03 + hash(i * 9.9) * 0.035};
  });
  // aşınma: kalça hizasında (≈ 0,95 m) kapı ve posta kutuları önünde yoğun; birkaç alçak sandalye/çanta izi
  const hip = WALL_BASE - 0.95 * M_WALL;
  const scuffs: [number, number, number, number][] = [
    [600, hip + 10, 70, 0.16],
    [700, hip + 40, 110, 0.13],
    [820, hip - 6, 60, 0.12],
    [640, hip + 110, 50, 0.1],
    [1080, 1700, 110, 0.1],
    [1640, 1716, 80, 0.09],
  ];
  // ince sürtme çizikleri (çanta tokası, alışveriş arabası)
  const scratches = Array.from({length: 9}, (_, i) => ({
    x: 560 + hash(i * 4.1) * 360,
    y: hip - 30 + hash(i * 6.7) * 130,
    w: 14 + hash(i * 2.9) * 40,
    a: -8 + hash(i * 1.3) * 16,
    o: 0.08 + hash(i * 8.1) * 0.12,
  }));
  return (
    <g>
      <rect x={L} y={CEIL_Y} width={R - L} height={WALL_BASE - CEIL_Y} fill={`url(#${id}-wallV)`} />
      <rect x={L} y={CEIL_Y} width={R - L} height={WALL_BASE - CEIL_Y} fill={`url(#${id}-plaster)`} />
      <path d={lowPath} fill={`url(#${id}-lowV)`} />
      <path d={lowPath} fill={`url(#${id}-paint)`} />
      {/* lekeler */}
      {blots.map((b, i) => (
        <ellipse key={`bl${i}`} cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill={`url(#${id}-${b.light ? 'blotL' : 'blotD'})`} opacity={b.o} />
      ))}
      {/* yağlı boyanın hafif parlaklığı (pencere tarafı) */}
      <path d={lowPath} fill={`url(#${id}-lowSheen)`} />
      {scuffs.map(([x, y, w, o], i) => (
        <ellipse key={i} cx={x} cy={y} rx={w} ry={8 + (i % 3) * 5} fill={shade(y < DADO_Y ? p.wallUp : p.wallLow, 0.4)} opacity={o} filter={`url(#${id}-soft)`} />
      ))}
      {scratches.map((c, i) => (
        <path
          key={`sc${i}`}
          d={`M${c.x} ${c.y} l${c.w} ${Math.tan((c.a * Math.PI) / 180) * c.w}`}
          stroke={c.y < DADO_Y ? shade(p.wallUp, 0.4) : tint(p.wallLow, 0.3)}
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={c.o}
        />
      ))}
      {/* süpürgelik üstü ortam kapanması */}
      <path d={lowPath} fill={`url(#${id}-wallAO)`} />
      {/* yatay ışık eğimi (tüm duvar) */}
      <rect x={L} y={CEIL_Y} width={R - L} height={WALL_BASE - CEIL_Y} fill={`url(#${id}-wallX)`} />
      <path d={stripe} fill={p.dado} />
      <path d={`M${L} ${DADO_Y - 6} L${knee} ${DADO_Y - 6} L${R} ${lowTop(R) - 6}`} stroke={tint(p.dado, 0.35)} strokeWidth={2} fill="none" />
      <path d={skPath} fill={p.skirt} />
      <path d={`M${poly(skPts).replace(/ /g, ' L')}`} stroke={tint(p.skirt, 0.3)} strokeWidth={3} fill="none" />
      <rect x={L} y={WALL_BASE - 4} width={R - L} height={4} fill={shade(p.skirt, 0.3)} />
    </g>
  );
};

// ---------------------------------------------------------------- dış görünüm (kapı ve pencere camının arkası)
const Outside: React.FC<PartProps & {kind: 'door' | 'window'}> = ({p, id, kind, frame, seed}) => {
  if (kind === 'window') {
    const {x, y, w, h} = WINDOW;
    return (
      <g clipPath={`url(#${id}-winClip)`}>
        <defs>
          <linearGradient id={`${id}-skyW`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sky[0]} />
            <stop offset="0.6" stopColor={p.sky[1]} />
            <stop offset="1" stopColor={p.sky[2]} />
          </linearGradient>
        </defs>
        <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-skyW)`} />
        {/* karşı apartmanın üst katları: cephe, pencereler, çatı saçağı, TV anteni */}
        <rect x={x} y={y + h * 0.42} width={w * 0.78} height={h * 0.6} fill={mix(p.facade, p.sky[1], 0.2)} />
        <rect x={x} y={y + h * 0.42} width={w * 0.78} height={h * 0.05} fill={mix(shade(p.facade, 0.25), p.sky[1], 0.2)} />
        <polygon points={poly([{x: x - 10, y: y + h * 0.42}, {x: x + w * 0.82, y: y + h * 0.42}, {x: x + w * 0.74, y: y + h * 0.33}, {x: x, y: y + h * 0.33}])} fill={mix('#9C5A3E', p.sky[1], 0.25)} />
        {[0.08, 0.32, 0.56].map((u, i) => (
          <g key={i}>
            <rect x={x + w * u} y={y + h * 0.56} width={w * 0.13} height={h * 0.2} fill={p.litWin > 0 && i !== 1 ? '#F2C06A' : mix(p.facadeWin, p.sky[1], 0.15)} />
            <rect x={x + w * u} y={y + h * 0.76} width={w * 0.13} height={h * 0.03} fill={mix(tint(p.facade, 0.2), p.sky[1], 0.2)} />
          </g>
        ))}
        <path d={`M${x + w * 0.5} ${y + h * 0.33} V${y + h * 0.12} M${x + w * 0.42} ${y + h * 0.16} H${x + w * 0.6} M${x + w * 0.45} ${y + h * 0.21} H${x + w * 0.57}`} stroke={mix('#4A4F57', p.sky[1], 0.35)} strokeWidth={2.5} fill="none" />
        {/* daha uzakta ikinci blok (atmosferik, açık) */}
        <rect x={x + w * 0.8} y={y + h * 0.5} width={w * 0.3} height={h * 0.5} fill={mix(p.facade, p.sky[1], 0.55)} />
        {/* uzakta kuş (yalnızca sabah/gündüz, çok yavaş) */}
        {p.sun > 0 && (
          <path
            d={`M${x + 60 + ((frame * 0.6 + seed * 40) % 240)} ${y + 60} q6 -6 12 0 q6 -6 12 0`}
            stroke={mix(p.sky[0], '#33404F', 0.6)}
            strokeWidth={2.2}
            fill="none"
            opacity={0.55}
          />
        )}
      </g>
    );
  }
  // kapı dışı: karşı apartman cephesi, ağaç, kaldırım
  const {x, w} = DOOR_OPEN;
  const top = DOOR_TRANSOM.y;
  const h = WALL_BASE - top;
  return (
    <g clipPath={`url(#${id}-doorClip)`}>
      <defs>
        <linearGradient id={`${id}-skyD`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[1]} />
          <stop offset="1" stopColor={p.sky[2]} />
        </linearGradient>
        <radialGradient id={`${id}-streetLamp`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE2A8" stopOpacity={1} />
          <stop offset="0.25" stopColor="#FFB65C" stopOpacity={0.6} />
          <stop offset="1" stopColor="#FFB65C" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x} y={top} width={w} height={h} fill={`url(#${id}-skyD)`} />
      <rect x={x} y={top + h * 0.12} width={w} height={h * 0.62} fill={p.facade} />
      {Array.from({length: 8}, (_, i) => {
        const cx = x + 30 + (i % 4) * 100;
        const cy = top + h * 0.18 + Math.floor(i / 4) * 170;
        const lit = p.litWin > 0 && hash(i * 2.2 + 1) < p.litWin;
        return <rect key={i} x={cx} y={cy} width={58} height={92} fill={lit ? '#F4C26B' : p.facadeWin} />;
      })}
      <rect x={x} y={top + h * 0.5} width={w} height={8} fill={shade(p.facade, 0.15)} />
      {/* kaldırım ve yol */}
      <rect x={x} y={top + h * 0.74} width={w} height={h * 0.26} fill={p.street} />
      <rect x={x} y={top + h * 0.74} width={w} height={10} fill={tint(p.street, 0.2)} />
      {/* ağaç: iki tonlu gövde + üç taç kümesi (ışık sağda), çoğu kapı kasasının solunda kalır */}
      <g transform={`rotate(${0.8 * seeded(frame, seed + 41, 0.5)} ${x + 30} ${top + h * 0.76})`}>
        <path d={`M${x + 22} ${top + h * 0.76} L${x + 30} ${top + h * 0.4} L${x + 46} ${top + h * 0.4} L${x + 50} ${top + h * 0.76} Z`} fill={shade(p.tree, 0.42)} />
        <path d={`M${x + 38} ${top + h * 0.76} L${x + 40} ${top + h * 0.4} L${x + 46} ${top + h * 0.4} L${x + 50} ${top + h * 0.76} Z`} fill={mix(shade(p.tree, 0.42), '#8A6A4A', 0.35)} />
        <path d={`M${x + 38} ${top + h * 0.5} L${x + 70} ${top + h * 0.4}`} stroke={shade(p.tree, 0.42)} strokeWidth={6} strokeLinecap="round" />
        <circle cx={x - 6} cy={top + h * 0.33} r={86} fill={shade(p.tree, 0.2)} />
        <circle cx={x + 64} cy={top + h * 0.37} r={70} fill={shade(p.tree, 0.12)} />
        <circle cx={x + 36} cy={top + h * 0.25} r={78} fill={p.tree} />
        <circle cx={x + 60} cy={top + h * 0.22} r={48} fill={tint(p.tree, 0.16)} />
        <circle cx={x + 92} cy={top + h * 0.33} r={34} fill={tint(p.tree, 0.1)} />
        <path d={`M${x - 70} ${top + h * 0.36} q40 26 96 18 q40 -6 76 10`} stroke={shade(p.tree, 0.32)} strokeWidth={10} fill="none" opacity={0.5} />
      </g>
      {p.streetLamp > 0 && <circle cx={x + w * 0.78} cy={top + h * 0.3} r={150} fill={`url(#${id}-streetLamp)`} />}
    </g>
  );
};

// ---------------------------------------------------------------- kapı
export const Door: React.FC<PartProps & {open: number}> = (props) => {
  const {p, id, open} = props;
  const m = p.doorMetal;
  const mS = shade(m, 0.25);
  const mT = tint(m, 0.22);
  // kanat çizimi: dörtgene eşlenmiş (açılınca perspektifle içeri döner)
  const theta = Math.min(1, Math.max(0, open)) * 1.25; // rad (~72°)
  const z1 = 7.6;
  const zw = z1 / K_WALL;
  const wM = DOOR_LEAF.w / M_WALL;
  const kE = z1 / (zw - wM * Math.sin(theta));
  const planeX = (sx: number) => VPX + (sx - VPX) / K_WALL;
  const planeY = (sy: number) => HORIZON + (sy - HORIZON) / K_WALL;
  const hx = DOOR_LEAF.hinge;
  const exPlane = planeX(hx) + wM * PX_PER_M * Math.cos(theta);
  const E = {x: VPX + (exPlane - VPX) * kE, top: HORIZON + (planeY(DOOR_LEAF.top) - HORIZON) * kE, bot: HORIZON + (planeY(DOOR_LEAF.bottom) - HORIZON) * kE};
  const H0 = {x: hx, top: DOOR_LEAF.top, bot: DOOR_LEAF.bottom};
  const map = (u: number, v: number): Pt => {
    const x = lerp(H0.x, E.x, u);
    const yt = lerp(H0.top, E.top, u);
    const yb = lerp(H0.bot, E.bot, u);
    return {x, y: lerp(yt, yb, v)};
  };
  const quad = (u0: number, v0: number, u1: number, v1: number) => poly([map(u0, v0), map(u1, v0), map(u1, v1), map(u0, v1)]);
  const lh = DOOR_LEAF.bottom - DOOR_LEAF.top;
  const V = (y: number) => (y - DOOR_LEAF.top) / lh;
  const U = (dx: number) => dx / DOOR_LEAF.w;
  const glassTop = V(1086);
  const glassBot = V(1520);
  const panelTop = V(1546);
  const panelBot = V(1762);
  const st = U(20);
  const leafShade = open > 0.02 ? 0.12 * open : 0; // açıldıkça kanat ışıktan uzaklaşır
  const leafBase = shade(m, leafShade);

  // sabit kanat
  const fx = DOOR_FIXED.x;
  const fw = DOOR_FIXED.w;
  const Leaf = ({x0, w0}: {x0: number; w0: number}) => (
    <g>
      <rect x={x0} y={DOOR_LEAF.top} width={w0} height={lh} fill={m} />
      <rect x={x0 + 20} y={1086} width={w0 - 40} height={434} fill={`rgba(255,255,255,${p.frost})`} />
      <rect x={x0 + 20} y={1086} width={w0 - 40} height={434} fill={`url(#${id}-glassGlow)`} opacity={p.glassGlow} />
      <rect x={x0 + 20} y={1086} width={w0 - 40} height={434} fill={`url(#${id}-wire)`} />
      <rect x={x0 + 20} y={1086} width={w0 - 40} height={6} fill={mS} opacity={0.6} />
      <rect x={x0 + 20} y={1546} width={w0 - 40} height={216} fill={shade(m, 0.08)} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={x0 + 30} y={1572 + i * 64} width={w0 - 60} height={30} fill={mT} opacity={0.5} />
          <rect x={x0 + 30} y={1598 + i * 64} width={w0 - 60} height={5} fill={mS} />
        </g>
      ))}
      <rect x={x0 + w0 - 6} y={DOOR_LEAF.top} width={6} height={lh} fill={mT} opacity={0.7} />
      <rect x={x0} y={DOOR_LEAF.top} width={5} height={lh} fill={mS} />
    </g>
  );

  return (
    <g>
      {/* kapı boşluğu derinliği ve dış görünüm */}
      <Outside {...props} kind="door" />
      {/* dış kasa */}
      <path d={`M${DOOR.x} ${DOOR.y} H${DOOR.x + DOOR.w} V${WALL_BASE} H${DOOR.x + DOOR.w - 22} V${DOOR.y + 22} H${DOOR.x + 22} V${WALL_BASE} H${DOOR.x} Z`} fill={m} />
      <path d={`M${DOOR.x} ${DOOR.y} H${DOOR.x + DOOR.w} V${DOOR.y + 5} H${DOOR.x} Z`} fill={mT} />
      <rect x={DOOR.x + DOOR.w - 6} y={DOOR.y} width={6} height={DOOR.h} fill={mT} />
      <rect x={DOOR.x} y={DOOR.y} width={6} height={DOOR.h} fill={mS} />
      {/* üst vasistas camı */}
      <rect x={DOOR_TRANSOM.x} y={DOOR_TRANSOM.y} width={DOOR_TRANSOM.w} height={DOOR_TRANSOM.h} fill={`rgba(255,255,255,${p.frost})`} />
      <rect x={DOOR_TRANSOM.x} y={DOOR_TRANSOM.y} width={DOOR_TRANSOM.w} height={DOOR_TRANSOM.h} fill={`url(#${id}-glassGlow)`} opacity={p.glassGlow} />
      <rect x={DOOR_TRANSOM.x} y={DOOR_TRANSOM.y} width={DOOR_TRANSOM.w} height={DOOR_TRANSOM.h} fill={`url(#${id}-wire)`} />
      <rect x={DOOR.x + 22} y={1040} width={DOOR.w - 44} height={22} fill={m} />
      <rect x={DOOR.x + 22} y={1040} width={DOOR.w - 44} height={4} fill={mT} />
      <rect x={DOOR.x + 22} y={1058} width={DOOR.w - 44} height={4} fill={mS} />
      <rect x={322} y={DOOR_TRANSOM.y} width={8} height={DOOR_TRANSOM.h} fill={m} />
      {/* sabit kanat */}
      <Leaf x0={fx} w0={fw} />
      <rect x={398} y={DOOR_LEAF.top} width={4} height={lh} fill={shade(m, 0.45)} />
      {/* açılır kanat */}
      <g>
        <polygon points={quad(0, 0, 1, 1)} fill={leafBase} />
        <polygon points={quad(st, glassTop, 1 - st, glassBot)} fill={`rgba(255,255,255,${p.frost})`} />
        <polygon points={quad(st, glassTop, 1 - st, glassBot)} fill={`url(#${id}-glassGlow)`} opacity={p.glassGlow * (1 - open)} />
        <polygon points={quad(st, glassTop, 1 - st, glassBot)} fill={`url(#${id}-wire)`} />
        <polygon points={quad(st, panelTop, 1 - st, panelBot)} fill={shade(leafBase, 0.08)} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <polygon points={quad(U(30), V(1572 + i * 64), 1 - U(30), V(1602 + i * 64))} fill={tint(leafBase, 0.22)} opacity={0.5} />
            <polygon points={quad(U(30), V(1598 + i * 64), 1 - U(30), V(1603 + i * 64))} fill={shade(leafBase, 0.25)} />
          </g>
        ))}
        <polygon points={quad(0, 0, U(5), 1)} fill={shade(leafBase, 0.25)} />
        <polygon points={quad(1 - U(6), 0, 1, 1)} fill={tint(leafBase, 0.2)} opacity={0.7} />
        {/* itme kolu + kilit */}
        <polygon points={quad(1 - U(40), V(1330), 1 - U(28), V(1490))} fill={tint('#B9B4AC', 0.1)} />
        <polygon points={quad(1 - U(31), V(1330), 1 - U(28), V(1490))} fill={shade('#B9B4AC', 0.3)} />
        <polygon points={quad(1 - U(38), V(1520), 1 - U(30), V(1532))} fill="#2A2724" />
      </g>
      {/* akşam/gece: sokak lambasının buzlu camdaki sıcak sıcak noktası (yalnız cam alanlarında) */}
      {p.dusk && (
        <g clipPath={`url(#${id}-glassClip)`} style={{mixBlendMode: 'screen'}}>
          <defs>
            <clipPath id={`${id}-glassClip`}>
              <rect x={fx + 20} y={1086} width={fw - 40} height={434} />
              <rect x={DOOR_TRANSOM.x} y={DOOR_TRANSOM.y} width={DOOR_TRANSOM.w} height={DOOR_TRANSOM.h} />
              <polygon points={quad(st, glassTop, 1 - st, glassBot)} />
            </clipPath>
          </defs>
          <circle cx={452} cy={1350} r={150} fill="#FFB25C" opacity={0.25 * p.streetLamp} filter={`url(#${id}-soft20)`} />
          <circle cx={452} cy={1350} r={46} fill="#FFE2A8" opacity={0.28 * p.streetLamp} filter={`url(#${id}-soft)`} />
          <circle cx={250} cy={1380} r={120} fill="#FFB25C" opacity={0.1 * p.streetLamp * (1 - open)} filter={`url(#${id}-soft20)`} />
        </g>
      )}
      {/* eşik mermeri */}
      <rect x={DOOR.x - 6} y={WALL_BASE - 2} width={DOOR.w + 12} height={10} fill={tint(p.skirt, 0.35)} />
      <rect x={DOOR.x - 6} y={WALL_BASE + 6} width={DOOR.w + 12} height={3} fill={shade(p.skirt, 0.3)} />
    </g>
  );
};

// ---------------------------------------------------------------- kablo kanalı, anahtar, diyafon
export const Fixtures: React.FC<PartProps> = ({p, id, frame, seed}) => {
  const c = p.conduit;
  const neon = p.neon * (0.85 + 0.15 * seeded(frame, seed + 3, 3));
  return (
    <g>
      {/* dikey kablo kanalı (anahtar → diyafon → tavan) */}
      <rect x={SWITCH.x - 6} y={CEIL_Y} width={12} height={INTERCOM.y - 46 - CEIL_Y} fill={c} />
      <rect x={SWITCH.x - 6} y={CEIL_Y} width={3} height={INTERCOM.y - 46 - CEIL_Y} fill={shade(c, 0.22)} />
      <rect x={SWITCH.x + 3} y={CEIL_Y} width={2} height={INTERCOM.y - 46 - CEIL_Y} fill={tint(c, 0.4)} />
      <rect x={SWITCH.x - 6} y={INTERCOM.y + 44} width={12} height={SWITCH.y - 22 - INTERCOM.y - 44} fill={c} />
      <rect x={SWITCH.x - 6} y={INTERCOM.y + 44} width={3} height={SWITCH.y - 22 - INTERCOM.y - 44} fill={shade(c, 0.22)} />
      {/* diyafon */}
      <rect x={INTERCOM.x - 22 + 3} y={INTERCOM.y - 44 + 5} width={44} height={88} rx={7} fill="#000" opacity={0.18} filter={`url(#${id}-soft3)`} />
      <rect x={INTERCOM.x - 22} y={INTERCOM.y - 46} width={44} height={88} rx={7} fill={p.intercom} />
      <rect x={INTERCOM.x - 22} y={INTERCOM.y - 46} width={8} height={88} rx={4} fill={shade(p.intercom, 0.16)} />
      <rect x={INTERCOM.x - 14} y={INTERCOM.y - 40} width={30} height={76} rx={10} fill={tint(p.intercom, 0.25)} />
      <rect x={INTERCOM.x - 14} y={INTERCOM.y - 40} width={6} height={76} rx={3} fill={shade(p.intercom, 0.1)} />
      <circle cx={INTERCOM.x + 1} cy={INTERCOM.y - 26} r={7} fill={shade(p.intercom, 0.3)} />
      <circle cx={INTERCOM.x + 1} cy={INTERCOM.y + 22} r={7} fill={shade(p.intercom, 0.3)} />
      <path d={`M${INTERCOM.x - 22} ${INTERCOM.y + 30} q-16 30 0 70`} stroke={shade(p.intercom, 0.35)} strokeWidth={3} fill="none" />
      {/* ışık anahtarı + zamanlayıcı düğmesi (neon) */}
      <rect x={SWITCH.x - 17 + 3} y={SWITCH.y - 24 + 4} width={34} height={50} rx={5} fill="#000" opacity={0.18} filter={`url(#${id}-soft3)`} />
      <rect x={SWITCH.x - 17} y={SWITCH.y - 24} width={34} height={50} rx={5} fill={p.plate} />
      <rect x={SWITCH.x - 17} y={SWITCH.y - 24} width={6} height={50} rx={3} fill={shade(p.plate, 0.14)} />
      <circle cx={SWITCH.x} cy={SWITCH.y} r={10} fill={tint(p.plate, 0.2)} />
      <circle cx={SWITCH.x} cy={SWITCH.y} r={10} fill="none" stroke={shade(p.plate, 0.25)} strokeWidth={2} />
      <circle cx={SWITCH.x} cy={SWITCH.y} r={3.5} fill={mix('#B85A2A', '#FF9A3C', neon)} />
      {p.neon > 0.5 && <circle cx={SWITCH.x} cy={SWITCH.y} r={26} fill={`url(#${id}-glowDot)`} opacity={0.45 * neon} style={{mixBlendMode: 'screen'}} />}
    </g>
  );
};

// ---------------------------------------------------------------- posta kutuları
export const Mailboxes: React.FC<PartProps> = ({p, id}) => {
  const {x, y, w, h, cols, rows} = MAILBOX;
  const cw = w / cols;
  const ch = h / rows;
  const b = p.mailbox;
  const bS = shade(b, 0.22);
  const bT = tint(b, 0.25);
  return (
    <g>
      <rect x={x - 14} y={y + 16} width={w + 8} height={h + 10} rx={4} fill="#20160F" opacity={0.25} filter={`url(#${id}-soft)`} />
      <rect x={x - 6} y={y - 10} width={w + 12} height={h + 16} rx={3} fill={shade(b, 0.12)} />
      <rect x={x - 6} y={y - 10} width={w + 12} height={6} rx={3} fill={bT} />
      <rect x={x - 6} y={y - 10} width={6} height={h + 16} fill={bS} />
      {Array.from({length: cols * rows}, (_, i) => {
        const cx = x + (i % cols) * cw;
        const cy = y + Math.floor(i / cols) * ch;
        const n = i + 1;
        return (
          <g key={i}>
            <rect x={cx + 3} y={cy + 3} width={cw - 6} height={ch - 6} fill={b} />
            <rect x={cx + 3} y={cy + 3} width={cw - 6} height={3} fill={bT} />
            <rect x={cx + 3} y={cy + ch - 6} width={cw - 6} height={3} fill={bS} />
            <rect x={cx + 3} y={cy + 3} width={3} height={ch - 6} fill={bS} opacity={0.7} />
            {/* mektup ağzı */}
            <rect x={cx + 12} y={cy + 13} width={cw - 24} height={7} rx={2} fill="#1E2226" />
            <rect x={cx + 12} y={cy + 20} width={cw - 24} height={2} fill={bT} />
            {/* isimlik + numara */}
            <rect x={cx + 12} y={cy + 30} width={30} height={14} fill={tint(p.paper, 0.1)} stroke={shade(b, 0.3)} strokeWidth={1} />
            <text x={cx + 27} y={cy + 41} textAnchor="middle" fontFamily={FONT} fontSize={11} fontWeight={700} fill="#3A3A3A">
              {n}
            </text>
            <circle cx={cx + cw - 16} cy={cy + 37} r={4.5} fill={shade(b, 0.35)} />
            <circle cx={cx + cw - 17} cy={cy + 36} r={1.6} fill={bT} />
          </g>
        );
      })}
      {/* iki kutudan taşan el ilanı / zarf */}
      <polygon points={poly([{x: x + cw + 14, y: y + ch + 13}, {x: x + 2 * cw - 14, y: y + ch + 13}, {x: x + 2 * cw - 18, y: y + ch - 4}, {x: x + cw + 20, y: y + ch - 8}])} fill={p.paper} />
      <polygon points={poly([{x: x + cw + 20, y: y + ch - 8}, {x: x + 2 * cw - 18, y: y + ch - 4}, {x: x + 2 * cw - 19, y: y + ch}, {x: x + cw + 21, y: y + ch - 4}])} fill={shade(p.paper, 0.12)} />
      <polygon points={poly([{x: x + 2 * cw + 16, y: y + 3 * ch + 13}, {x: x + 3 * cw - 16, y: y + 3 * ch + 13}, {x: x + 3 * cw - 20, y: y + 3 * ch + 2}, {x: x + 2 * cw + 18, y: y + 3 * ch + 4}])} fill={p.paperB} />
    </g>
  );
};

// ---------------------------------------------------------------- ilan panosu
const Pin: React.FC<{x: number; y: number; c: string}> = ({x, y, c}) => (
  <g>
    <ellipse cx={x - 3} cy={y + 4} rx={6} ry={3.5} fill="#000" opacity={0.25} />
    <circle cx={x} cy={y} r={6.5} fill={c} />
    <circle cx={x + 1.5} cy={y + 1.5} r={6.5} fill={shade(c, 0.25)} opacity={0.6} clipPath="none" />
    <circle cx={x} cy={y} r={5} fill={c} />
    <circle cx={x - 2} cy={y - 2} r={1.8} fill="#FFFFFF" opacity={0.75} />
  </g>
);

const Paper: React.FC<{x: number; y: number; w: number; h: number; c: string; rot: number; children?: React.ReactNode; curl?: number}> = ({x, y, w, h, c, rot, children, curl = 0}) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y})`}>
    <rect x={x - 3} y={y + 4} width={w} height={h} fill="#2A1A0E" opacity={0.25} />
    <path d={`M${x} ${y} H${x + w} V${y + h - curl} L${x + w - curl * 1.4} ${y + h} H${x} Z`} fill={c} />
    {curl > 0 && <path d={`M${x + w} ${y + h - curl} L${x + w - curl * 1.4} ${y + h} L${x + w - curl * 1.2} ${y + h - curl * 1.1} Z`} fill={shade(c, 0.18)} />}
    <rect x={x} y={y} width={3} height={h} fill={shade(c, 0.08)} />
    {children}
  </g>
);

const Bars: React.FC<{x: number; y: number; w: number; n: number; gap?: number; c?: string}> = ({x, y, w, n, gap = 9, c = '#9A958C'}) => (
  <g>
    {Array.from({length: n}, (_, i) => (
      <rect key={i} x={x} y={y + i * gap} width={w * (i === n - 1 ? 0.55 : 0.82 + 0.18 * hash(i * 3.3 + x))} height={3.2} rx={1.5} fill={c} />
    ))}
  </g>
);

export const NoticeBoard: React.FC<PartProps & {highlight: number}> = ({p, id, frame, seed, highlight}) => {
  const {x, y, w, h} = BOARD;
  const wd = p.boardWood;
  const flutter = 1.2 * seeded(frame, seed + 7, 1.4);
  const S = NOTICE_SLOT;
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.18);
  return (
    <g>
      {/* panonun duvara gölgesi (ışık sağ üstten) */}
      <rect x={x - 16} y={y + 18} width={w} height={h} rx={6} fill="#20160F" opacity={0.28} filter={`url(#${id}-soft)`} />
      {/* ahşap çerçeve (3 ton) */}
      <rect x={x} y={y} width={w} height={h} rx={5} fill={wd} />
      <rect x={x} y={y} width={w} height={6} rx={3} fill={tint(wd, 0.28)} />
      <rect x={x + w - 7} y={y} width={7} height={h} rx={3} fill={tint(wd, 0.18)} />
      <rect x={x} y={y + h - 7} width={w} height={7} rx={3} fill={shade(wd, 0.28)} />
      <rect x={x} y={y} width={7} height={h} rx={3} fill={shade(wd, 0.2)} />
      {/* başlık levhası */}
      <rect x={BOARD_HEADER.x} y={BOARD_HEADER.y} width={BOARD_HEADER.w} height={BOARD_HEADER.h} rx={3} fill={p.header} />
      <rect x={BOARD_HEADER.x} y={BOARD_HEADER.y} width={BOARD_HEADER.w} height={4} fill={tint(p.header, 0.25)} />
      <rect x={BOARD_HEADER.x} y={BOARD_HEADER.y + BOARD_HEADER.h - 4} width={BOARD_HEADER.w} height={4} fill={shade(p.header, 0.3)} />
      <text
        x={BOARD_HEADER.x + BOARD_HEADER.w / 2}
        y={BOARD_HEADER.y + 30}
        textAnchor="middle"
        fontFamily={FONT}
        fontSize={25}
        fontWeight={800}
        letterSpacing={4}
        fill={p.headerInk}
      >
        İLAN PANOSU
      </text>
      {/* mantar yüzey */}
      <rect x={BOARD_CORK.x} y={BOARD_CORK.y} width={BOARD_CORK.w} height={BOARD_CORK.h} fill={`url(#${id}-cork)`} />
      <rect x={BOARD_CORK.x} y={BOARD_CORK.y} width={BOARD_CORK.w} height={8} fill={shade(p.cork, 0.35)} opacity={0.55} />
      <rect x={BOARD_CORK.x} y={BOARD_CORK.y} width={6} height={BOARD_CORK.h} fill={shade(p.cork, 0.35)} opacity={0.45} />
      {/* boş yuva: çıplak mantar. Sökülmüş eski ilanın bıraktığı soluk, yumuşak kenarlı iz + eski iğne delikleri + bekleyen tek iğne */}
      <rect x={S.x + 4} y={S.y + 4} width={S.w - 8} height={S.h - 8} rx={4} fill={tint(p.cork, 0.08)} opacity={0.5} filter={`url(#${id}-soft3)`} />
      {[
        [S.x + 7, S.y + 5],
        [S.x + S.w - 8, S.y + 7],
        [S.x + 9, S.y + S.h - 8],
        [S.x + S.w - 7, S.y + S.h - 10],
        [S.x + S.w / 2 + 14, S.y + 4],
      ].map(([a, b], i) => (
        <g key={i}>
          <circle cx={a} cy={b} r={2.1} fill={shade(p.cork, 0.55)} />
          <circle cx={a + 0.8} cy={b + 0.8} r={1} fill={tint(p.cork, 0.3)} opacity={0.6} />
        </g>
      ))}
      <Pin x={S.x + S.w / 2} y={S.y - 2} c="#D2433B" />
      {/* ilanlar */}
      <Paper x={1188} y={1180} w={98} h={128} c={p.paper} rot={-2.5}>
        <text x={1237} y={1200} textAnchor="middle" fontFamily={FONT} fontSize={15} fontWeight={800} fill="#2F3A4A" letterSpacing={1}>
          DUYURU
        </text>
        <rect x={1200} y={1206} width={74} height={2} fill="#C0473F" />
        <Bars x={1198} y={1216} w={78} n={8} />
      </Paper>
      <Pin x={1237} y={1182} c="#D2433B" />
      <Paper x={1296} y={1176} w={86} h={104} c={p.paperY} rot={1.5}>
        <text x={1339} y={1194} textAnchor="middle" fontFamily={FONT} fontSize={13} fontWeight={800} fill="#5A4318" letterSpacing={1}>
          AİDAT
        </text>
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={1302} x2={1376} y1={1202 + i * 15} y2={1202 + i * 15} stroke="#9C8550" strokeWidth={1.2} />
        ))}
        <line x1={1326} x2={1326} y1={1202} y2={1262} stroke="#9C8550" strokeWidth={1.2} />
        <line x1={1352} x2={1352} y1={1202} y2={1262} stroke="#9C8550" strokeWidth={1.2} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${1357} ${1211 + i * 15} l4 4 l8 -8`} stroke="#3C8A5A" strokeWidth={2} fill="none" />
        ))}
      </Paper>
      <Pin x={1339} y={1178} c="#3D80D4" />
      {/* koparmalı el ilanı (alt saçak hafifçe kıpırdar) */}
      <Paper x={1200} y={1318} w={86} h={52} c={p.paperB} rot={1}>
        <Bars x={1210} y={1328} w={66} n={2} c="#7E8E9C" />
      </Paper>
      <g transform={`rotate(${1 + flutter} 1243 1366)`}>
        {Array.from({length: 7}, (_, i) =>
          i === 2 || i === 5 ? null : <rect key={i} x={1202 + i * 12} y={1366} width={10} height={16} fill={p.paperB} stroke={shade(p.paperB, 0.15)} strokeWidth={0.8} />,
        )}
      </g>
      <Pin x={1243} y={1322} c="#4CC38A" />
      <Paper x={1300} y={1296} w={76} h={66} c={p.paperP} rot={3} curl={8}>
        <path d="M1310 1316 q8 -6 16 0 t16 0 t16 0" stroke="#7A4A50" strokeWidth={2} fill="none" />
        <path d="M1310 1332 q8 -6 16 0 t16 0" stroke="#7A4A50" strokeWidth={2} fill="none" />
      </Paper>
      <Pin x={1338} y={1300} c="#F2A93B" />
      {/* vurgu (sahne kodu noticeHighlight ile açar) */}
      {highlight > 0 && (
        <g opacity={highlight}>
          <rect x={S.x - 8} y={S.y - 8} width={S.w + 16} height={S.h + 16} rx={6} fill="none" stroke="#F2A93B" strokeWidth={10} opacity={0.35 * pulse} filter={`url(#${id}-soft3)`} />
          <rect x={S.x - 5} y={S.y - 5} width={S.w + 10} height={S.h + 10} rx={4} fill="none" stroke="#F2A93B" strokeWidth={3.5} />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- sahanlık penceresi
export const LandingWindow: React.FC<PartProps> = (props) => {
  const {p, id, frame, seed} = props;
  const {x, y, w, h} = WINDOW;
  const f = p.winFrame;
  const fS = shade(f, 0.2);
  const fT = tint(f, 0.3);
  const rev = 26; // duvar kalınlığı (sağ ve üst pervaz görünür)
  const sway = 1.5 * seeded(frame, seed + 11, 0.8);
  return (
    <g>
      {/* pervaz boşluğu: üst ve sağ iç yüz */}
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} fill={shade(p.wallUp, 0.08)} />
      <polygon points={poly([{x: x - 10, y: y - 10}, {x: x + w + 10, y: y - 10}, {x: x + w - rev + 10, y: y + rev - 10}, {x: x - 10 + rev, y: y + rev - 10}])} fill={shade(p.wallUp, 0.22)} />
      <polygon points={poly([{x: x + w + 10, y: y - 10}, {x: x + w + 10, y: y + h + 10}, {x: x + w - rev + 10, y: y + h + 10}, {x: x + w - rev + 10, y: y + rev - 10}])} fill={shade(p.wallUp, 0.12)} />
      <Outside {...props} kind="window" />
      {/* doğrama: iki kanat */}
      <path
        d={`M${x} ${y} H${x + w} V${y + h} H${x} Z M${x + 16} ${y + 16} V${y + h - 16} H${x + w / 2 - 6} V${y + 16} Z M${x + w / 2 + 6} ${y + 16} V${y + h - 16} H${x + w - 16} V${y + 16} Z`}
        fill={f}
        fillRule="evenodd"
      />
      <rect x={x} y={y} width={w} height={4} fill={fT} />
      <rect x={x} y={y} width={4} height={h} fill={fS} />
      <rect x={x + w / 2 - 6} y={y + 16} width={4} height={h - 32} fill={fS} />
      <rect x={x + w / 2 + 2} y={y + 16} width={4} height={h - 32} fill={fT} />
      <rect x={x + 16} y={y + h - 20} width={w - 32} height={4} fill={fS} opacity={0.6} />
      {/* kol */}
      <rect x={x + w / 2 + 10} y={y + h / 2 - 16} width={7} height={32} rx={3} fill={shade(f, 0.35)} />
      {/* cam parlaması */}
      <polygon points={poly([{x: x + 30, y: y + 16}, {x: x + 70, y: y + 16}, {x: x + 16, y: y + 90}, {x: x + 16, y: y + 50}])} fill="#FFFFFF" opacity={0.18 + 0.2 * p.sun} />
      <polygon points={poly([{x: x + w / 2 + 40, y: y + 16}, {x: x + w / 2 + 62, y: y + 16}, {x: x + w / 2 + 6, y: y + 92}, {x: x + w / 2 + 6, y: y + 62}])} fill="#FFFFFF" opacity={0.12 + 0.15 * p.sun} />
      {/* denizlik + altı gölge */}
      <rect x={x - 22} y={y + h + 8} width={w + 44} height={22} rx={3} fill="#2A1E15" opacity={0.25} filter={`url(#${id}-soft3)`} />
      <rect x={x - 24} y={y + h - 4} width={w + 48} height={16} rx={3} fill={tint(p.skirt, 0.4)} />
      <rect x={x - 24} y={y + h + 8} width={w + 48} height={5} fill={shade(p.skirt, 0.2)} />
      {/* denizlikte sardunya saksısı */}
      <g transform={`translate(${x + w - 70} ${y + h - 4})`}>
        <path d="M-26 -44 L26 -44 L20 0 L-20 0 Z" fill={p.pot} />
        <path d="M-26 -44 L-12 -44 L-9 0 L-20 0 Z" fill={shade(p.pot, 0.22)} />
        <path d="M14 -44 L26 -44 L20 0 L13 0 Z" fill={tint(p.pot, 0.2)} />
        <rect x={-29} y={-50} width={58} height={9} rx={3} fill={tint(p.pot, 0.1)} />
        <g transform={`rotate(${sway} 0 -50)`}>
          {[
            [-24, -66, 20],
            [2, -72, 22],
            [22, -62, 18],
            [-8, -84, 16],
          ].map(([a, b, r], i) => (
            <g key={i}>
              <ellipse cx={a} cy={b} rx={r} ry={r * 0.7} fill={i % 2 ? p.leaf : p.leafDark} />
              <ellipse cx={a + 3} cy={b - 3} rx={r * 0.55} ry={r * 0.35} fill={tint(p.leaf, 0.2)} />
            </g>
          ))}
          {[
            [-14, -96],
            [10, -104],
            [26, -88],
          ].map(([a, b], i) => (
            <g key={`f${i}`}>
              <circle cx={a} cy={b} r={11} fill="#D7423F" />
              <circle cx={a + 3} cy={b - 3} r={5.5} fill="#F06A5A" />
              <circle cx={a - 3} cy={b + 3} r={5} fill="#A72F35" opacity={0.7} />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- tavan lambası
export const Lamp: React.FC<PartProps> = ({p, id, frame, seed, glow}) => {
  const on = p.lamp * glow * (1 + 0.025 * seeded(frame, seed + 5, 9) + 0.015 * seeded(frame, seed + 2, 23));
  const {x, mountY} = LAMP;
  const gl = p.lampGlass;
  const lit = mix(gl, '#FFF4D6', Math.min(1, on));
  return (
    <g>
      <ellipse cx={x} cy={mountY} rx={26} ry={6} fill={shade(p.ceiling, 0.15)} />
      <rect x={x - 3} y={mountY} width={6} height={14} fill={shade('#B8B0A0', 0.2)} />
      <rect x={x - 22} y={mountY + 12} width={44} height={7} rx={3} fill="#B8B0A0" />
      <path d={`M${x - 36} ${mountY + 19} H${x + 36} C${x + 36} ${mountY + 62} ${x + 16} ${mountY + 74} ${x} ${mountY + 74} C${x - 16} ${mountY + 74} ${x - 36} ${mountY + 62} ${x - 36} ${mountY + 19} Z`} fill={lit} />
      <path d={`M${x - 36} ${mountY + 19} H${x - 18} C${x - 18} ${mountY + 58} ${x - 8} ${mountY + 72} ${x} ${mountY + 74} C${x - 16} ${mountY + 74} ${x - 36} ${mountY + 62} ${x - 36} ${mountY + 19} Z`} fill={shade(lit, on > 0.3 ? 0.06 : 0.18)} />
      <path d={`M${x + 14} ${mountY + 24} C${x + 22} ${mountY + 40} ${x + 22} ${mountY + 52} ${x + 16} ${mountY + 62}`} stroke={tint(lit, 0.5)} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
      {/* sabah: kapalı lambanın opal camına pencereden sıcak yansıma (siyah-beyaz kesik gibi durmasın) */}
      {on <= 0.01 && p.sun > 0 && (
        <g style={{mixBlendMode: 'screen'}}>
          <path d={`M${x + 4} ${mountY + 22} H${x + 36} C${x + 36} ${mountY + 62} ${x + 16} ${mountY + 74} ${x + 4} ${mountY + 74} Z`} fill={p.beam} opacity={0.22 * p.sun} />
          <ellipse cx={x + 10} cy={mountY + 46} rx={70} ry={50} fill={p.beam} opacity={0.15 * p.sun} filter={`url(#${id}-soft20)`} />
        </g>
      )}
      {on > 0.01 && (
        <g style={{mixBlendMode: 'screen'}}>
          <circle cx={x} cy={mountY + 50} r={120} fill={`url(#${id}-glowDot)`} opacity={0.55 * on} />
          <circle cx={x} cy={mountY + 50} r={40} fill={`url(#${id}-glowDot)`} opacity={0.9 * on} />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- zemin (mozaik)
export const Floor: React.FC<PartProps> = ({p, id}) => {
  const bottom = FLOOR_BOTTOM;
  const yBorder = kToY(0.875);
  const yBorder2 = kToY(0.89);
  // derz çıtaları: derinlik (yatay) ve kaçış (radyal)
  const depthLines = FLOOR_BANDS.lines;
  const radial: number[] = [];
  for (let i = -8; i <= 9; i++) radial.push(VPX + i * 0.6 * PX_PER_M + 90);
  const kBottom = (bottom - HORIZON) / (FLOOR_Y - HORIZON);
  return (
    <g>
      {FLOOR_BANDS.bands.map((b, i) => (
        <rect key={`fb${i}`} x={L} y={b.y0} width={R - L} height={b.y1 - b.y0 + 0.5} fill={`url(#${id}-chip${i})`} />
      ))}
      {/* bordür şeridi */}
      <rect x={L} y={yBorder} width={R - L} height={yBorder2 - yBorder} fill={p.floorBorder} />
      <rect x={L} y={yBorder} width={R - L} height={2} fill={shade(p.floorBorder, 0.3)} />
      <rect x={L} y={yBorder2 - 2} width={R - L} height={2} fill={tint(p.floorBorder, 0.3)} />
      {depthLines
        .filter((y) => y > yBorder2 + 6)
        .map((y, i) => (
          <line key={i} x1={L} x2={R} y1={y} y2={y} stroke={p.divider} strokeWidth={1.4 + (y - WALL_BASE) / 300} opacity={0.75} />
        ))}
      {radial.map((X, i) => {
        const a = {x: VPX + (X - VPX) * (yBorder2 - HORIZON) / (FLOOR_Y - HORIZON), y: yBorder2};
        const b = {x: VPX + (X - VPX) * kBottom, y: bottom};
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={p.divider} strokeWidth={2} opacity={0.7} />;
      })}
      {/* cila: genel ton + duvar dibinde ambiyans gölgesi + yakın kenar kararması + pencere→kapı eğimi */}
      <rect x={L} y={WALL_BASE} width={R - L} height={bottom - WALL_BASE} fill={`url(#${id}-floorV)`} />
      <rect x={L} y={WALL_BASE} width={R - L} height={120} fill={`url(#${id}-floorAO)`} />
      <rect x={L} y={WALL_BASE} width={R - L} height={bottom - WALL_BASE} fill={`url(#${id}-floorX)`} />
    </g>
  );
};

/** Kapı camının cilalı mozaikteki yansıması + kapı önü ışığı */
export const FloorReflections: React.FC<PartProps> = ({p, id}) => (
  <g style={{mixBlendMode: 'screen'}}>
    {p.glassGlow > 0.05 && (
      <>
        <rect x={150} y={WALL_BASE + 10} width={360} height={150} fill="#FFFFFF" opacity={0.2 * p.glassGlow} filter={`url(#${id}-soft20)`} />
        <ellipse cx={330} cy={WALL_BASE + 60} rx={330} ry={70} fill={p.sky[2]} opacity={0.22 * p.glassGlow} filter={`url(#${id}-soft20)`} />
      </>
    )}
    {p.dusk && (
      // kapı camından zemine sızan soğuk sokak ışığı
      <polygon
        points={poly([{x: 120, y: WALL_BASE + 6}, {x: 540, y: WALL_BASE + 6}, {x: 700, y: WALL_BASE + 150}, {x: 20, y: WALL_BASE + 150}])}
        fill="#7E92C8"
        opacity={0.08 * (p.glassGlow / 0.35)}
        filter={`url(#${id}-soft20)`}
      />
    )}
  </g>
);

// ---------------------------------------------------------------- merdiven
const stepPts = (i: number) => {
  const x = STAIR.x0 + i * STAIR.run;
  const yt = STAIR.baseY - (i + 1) * STAIR.rise;
  return {x, yt, yb: yt + STAIR.rise};
};
export const Stairs: React.FC<PartProps> = ({p, id}) => {
  const t = p.tread;
  const parts: React.ReactNode[] = [];
  for (let i = STAIR.n - 1; i >= 0; i--) {
    const {x, yt, yb} = stepPts(i);
    const nA = {x, y: yb};
    const nB = {x, y: yt};
    const wA = stairToWall(x, yb);
    const wB = stairToWall(x, yt);
    const nC = {x: x + STAIR.run, y: yt};
    const wC = stairToWall(x + STAIR.run, yt);
    // rıht (sola bakar: gölge tarafı)
    parts.push(<polygon key={`r${i}`} points={poly([nA, nB, wB, wA])} fill={shade(p.riser, 0.12)} />);
    parts.push(<polygon key={`ro${i}`} points={poly([nA, lp(nA, wA, 1), lp(nB, wB, 1), nB])} fill={`url(#${id}-chipStair)`} opacity={0.35} />);
    // basamak üstü (aydınlık)
    parts.push(<polygon key={`t${i}`} points={poly([nB, nC, wC, wB])} fill={`url(#${id}-chipStair)`} />);
    parts.push(<polygon key={`th${i}`} points={poly([nB, nC, lp(nC, wC, 0.35), lp(nB, wB, 0.35)])} fill={tint(t, 0.3)} opacity={0.35} />);
    // duvar dibinde basamak gölgesi
    parts.push(<polygon key={`ta${i}`} points={poly([lp(nB, wB, 0.8), lp(nC, wC, 0.8), wC, wB])} fill="#2B2018" opacity={0.18} />);
  }
  // ön (korkuluk tarafı) yan yüz: testere dişi
  const pts: Pt[] = [{x: STAIR.x0, y: STAIR.baseY}];
  for (let i = 0; i < STAIR.n; i++) {
    const {x, yt} = stepPts(i);
    pts.push({x, y: yt}, {x: x + STAIR.run, y: yt});
  }
  const last = pts[pts.length - 1];
  pts.push({x: last.x, y: STAIR.baseY});
  // basamak plakalarının ön kenarı (mozaik şerit) ve yan yüz alt bandı
  const slab = 14;
  return (
    <g>
      {parts}
      <polygon points={poly(pts)} fill={p.wallLow} />
      <polygon points={poly(pts)} fill={`url(#${id}-paint)`} />
      {/* yan yüzde ışık: üstte açık, altta koyu */}
      <polygon points={poly(pts)} fill={`url(#${id}-lowV)`} opacity={0.5} />
      {Array.from({length: STAIR.n}, (_, i) => {
        const {x, yt} = stepPts(i);
        return (
          <g key={i}>
            <rect x={x} y={yt} width={STAIR.run + 1} height={slab} fill={tint(t, 0.12)} />
            <rect x={x} y={yt} width={STAIR.run + 1} height={3} fill={tint(t, 0.45)} />
            <rect x={x} y={yt + slab - 3} width={STAIR.run + 1} height={3} fill={shade(t, 0.3)} />
            <rect x={x} y={yt + slab} width={STAIR.run + 1} height={STAIR.rise - slab} fill={p.skirt} opacity={0.0} />
          </g>
        );
      })}
      {/* yan yüzde merdiven süpürgeliği (eğik mozaik bant) */}
      <polygon
        points={poly([
          {x: STAIR.x0, y: STAIR.baseY},
          {x: STAIR.x0, y: STAIR.baseY - 34},
          {x: R, y: STAIR.baseY - 34 - (R - STAIR.x0) * (STAIR.rise / STAIR.run)},
          {x: R, y: STAIR.baseY - (R - STAIR.x0) * (STAIR.rise / STAIR.run) + 20},
        ])}
        fill="none"
      />
      <rect x={STAIR.x0} y={STAIR.baseY - 30} width={R - STAIR.x0} height={30} fill={p.skirt} />
      <rect x={STAIR.x0} y={STAIR.baseY - 30} width={R - STAIR.x0} height={3} fill={tint(p.skirt, 0.3)} />
      <rect x={STAIR.x0} y={STAIR.baseY - 4} width={R - STAIR.x0} height={4} fill={shade(p.skirt, 0.3)} />
      {/* yan yüzün sol kenarı (ilk rıht köşesi) */}
      <rect x={STAIR.x0} y={stepPts(0).yt} width={5} height={STAIR.rise} fill={shade(p.wallLow, 0.25)} />
      {/* merdivenin zemine düşen yumuşak gölgesi (ışık sağ arkadan → gölge sola/öne) */}
      <ellipse cx={STAIR.x0 + 140} cy={STAIR.baseY + 10} rx={240} ry={16} fill="#20160F" opacity={0.22} filter={`url(#${id}-soft)`} />
    </g>
  );
};

// ---------------------------------------------------------------- korkuluk (ferforje + ahşap küpeşte)
export const Railing: React.FC<PartProps & {blur?: boolean}> = ({p}) => {
  const ir = p.iron;
  const slope = STAIR.rise / STAIR.run;
  const nosY = (x: number) => STAIR.baseY - STAIR.rise - (x - STAIR.x0) * slope;
  const railY = (x: number) => nosY(x) - RAIL_H;
  const newelX = STAIR.x0 - 24;
  const x1 = R;
  const hr = p.handrail;
  const bars: React.ReactNode[] = [];
  for (let i = 0; i < STAIR.n; i++) {
    const {x, yt} = stepPts(i);
    for (const f of [0.28, 0.72]) {
      const bx = x + STAIR.run * f;
      const top = railY(bx) + 10;
      bars.push(
        <g key={`${i}-${f}`}>
          <rect x={bx - 4} y={top} width={8} height={yt - top} fill={ir} />
          <rect x={bx + 1.5} y={top} width={2.5} height={yt - top} fill={tint(ir, 0.35)} />
          {f === 0.28 && <rect x={bx - 7} y={(top + yt) / 2 - 10} width={14} height={20} rx={3} fill={shade(ir, 0.1)} />}
        </g>,
      );
    }
  }
  // alt ve orta lama (küpeşteye paralel)
  const lama = (off: number, wdt: number) => (
    <polygon
      points={poly([
        {x: newelX, y: nosY(newelX) - off},
        {x: x1, y: nosY(x1) - off},
        {x: x1, y: nosY(x1) - off + wdt},
        {x: newelX, y: nosY(newelX) - off + wdt},
      ])}
      fill={ir}
    />
  );
  const nTop = railY(newelX) - 26;
  return (
    <g>
      {bars}
      {lama(26, 9)}
      {lama(RAIL_H * 0.55, 7)}
      {/* küpeşte: üst ışık, alt gölge */}
      <polygon points={poly([{x: newelX - 10, y: railY(newelX) - 4}, {x: x1, y: railY(x1) - 4}, {x: x1, y: railY(x1) + 18}, {x: newelX - 10, y: railY(newelX) + 18}])} fill={hr} />
      <polygon points={poly([{x: newelX - 10, y: railY(newelX) - 4}, {x: x1, y: railY(x1) - 4}, {x: x1, y: railY(x1) + 3}, {x: newelX - 10, y: railY(newelX) + 3}])} fill={tint(hr, 0.35)} />
      <polygon points={poly([{x: newelX - 10, y: railY(newelX) + 12}, {x: x1, y: railY(x1) + 12}, {x: x1, y: railY(x1) + 18}, {x: newelX - 10, y: railY(newelX) + 18}])} fill={shade(hr, 0.3)} />
      {/* başlangıç babası */}
      <rect x={newelX - 13} y={nTop} width={26} height={STAIR.baseY - nTop} fill={ir} />
      <rect x={newelX + 4} y={nTop} width={7} height={STAIR.baseY - nTop} fill={tint(ir, 0.3)} />
      <rect x={newelX - 13} y={nTop} width={6} height={STAIR.baseY - nTop} fill={shade(ir, 0.3)} />
      <ellipse cx={newelX} cy={nTop} rx={18} ry={14} fill={hr} />
      <ellipse cx={newelX + 4} cy={nTop - 4} rx={8} ry={6} fill={tint(hr, 0.4)} />
      <rect x={newelX - 20} y={STAIR.baseY - 14} width={40} height={14} rx={3} fill={shade(ir, 0.1)} />
      <ellipse cx={newelX - 20} cy={STAIR.baseY + 2} rx={44} ry={7} fill="#140E0A" opacity={0.25} />
    </g>
  );
};

// ---------------------------------------------------------------- saksı (kauçuk bitkisi) — kapı yanında, arka plan
export const PottedPlant: React.FC<PartProps> = ({p, id, frame, seed}) => {
  const {x, y} = PLANT;
  const sway = 1.2 * seeded(frame, seed + 1, 0.7);
  const leaves: [number, number, number, number][] = [
    // [kök x, kök y, açı, boy]
    [0, -120, -38, 78],
    [0, -150, 32, 84],
    [-4, -190, -48, 80],
    [4, -215, 40, 86],
    [-2, -250, -28, 76],
    [2, -270, 22, 72],
    [0, -300, -8, 64],
    [-30, -150, -70, 70],
    [30, -175, 68, 72],
  ];
  return (
    <g>
      <ellipse cx={x - 30} cy={y + 2} rx={90} ry={12} fill="#1A120C" opacity={0.28} filter={`url(#${id}-soft3)`} />
      {/* saksı */}
      <path d={`M${x - 58} ${y - 112} L${x + 58} ${y - 112} L${x + 44} ${y} L${x - 44} ${y} Z`} fill={p.pot} />
      <path d={`M${x - 58} ${y - 112} L${x - 26} ${y - 112} L${x - 20} ${y} L${x - 44} ${y} Z`} fill={shade(p.pot, 0.22)} />
      <path d={`M${x + 30} ${y - 112} L${x + 58} ${y - 112} L${x + 44} ${y} L${x + 26} ${y} Z`} fill={tint(p.pot, 0.18)} />
      <rect x={x - 64} y={y - 128} width={128} height={20} rx={5} fill={tint(p.pot, 0.08)} />
      <rect x={x - 64} y={y - 128} width={128} height={5} rx={3} fill={tint(p.pot, 0.3)} />
      <rect x={x - 64} y={y - 110} width={128} height={4} fill={shade(p.pot, 0.3)} />
      <ellipse cx={x} cy={y - 124} rx={54} ry={6} fill="#3A2A20" />
      <g transform={`rotate(${sway} ${x} ${y - 124})`}>
        <path d={`M${x} ${y - 124} C${x - 6} ${y - 200} ${x + 6} ${y - 250} ${x} ${y - 300}`} stroke="#5D4A32" strokeWidth={6} fill="none" />
        {leaves.map(([dx, dy, a, l], i) => {
          const c = i % 3 === 0 ? p.leafDark : p.leaf;
          const lx = x + dx;
          const ly = y + dy;
          const ls = 1 + 0.02 * seeded(frame, seed + i, 1.1);
          return (
            <g key={i} transform={`translate(${lx} ${ly}) rotate(${a + 2 * seeded(frame, seed + i * 0.7, 0.9)}) scale(${ls})`}>
              <path d={`M0 0 C${l * 0.25} ${-l * 0.28} ${l * 0.25} ${-l * 0.86} 0 ${-l} C${-l * 0.25} ${-l * 0.86} ${-l * 0.25} ${-l * 0.28} 0 0 Z`} fill={c} />
              <path d={`M0 0 C${-l * 0.25} ${-l * 0.28} ${-l * 0.25} ${-l * 0.86} 0 ${-l} Z`} fill={shade(c, 0.2)} />
              <path d={`M${l * 0.04} ${-l * 0.2} C${l * 0.16} ${-l * 0.4} ${l * 0.14} ${-l * 0.7} ${l * 0.03} ${-l * 0.86}`} stroke={tint(c, 0.4)} strokeWidth={3} fill="none" opacity={0.7} />
              <path d={`M0 0 L0 ${-l * 0.95}`} stroke={tint(c, 0.25)} strokeWidth={1.6} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- paspas
export const Doormat: React.FC<PartProps> = ({p, id}) => {
  const k0 = 0.848;
  const k1 = 0.9;
  const a = atK(150, kToY(k0), k0, k0);
  const b = atK(500, kToY(k0), k0, k0);
  const c = atK(500, kToY(k0), k0, k1);
  const d = atK(150, kToY(k0), k0, k1);
  return (
    <g>
      <polygon points={poly([{x: a.x - 6, y: a.y + 4}, {x: b.x - 6, y: b.y + 4}, {x: c.x - 6, y: c.y + 8}, {x: d.x - 6, y: d.y + 8}])} fill="#120C08" opacity={0.3} filter={`url(#${id}-soft3)`} />
      <polygon points={poly([a, b, c, d])} fill={`url(#${id}-mat)`} />
      <polygon points={poly([d, c, {x: c.x, y: c.y + 6}, {x: d.x, y: d.y + 6}])} fill={shade(p.mat, 0.35)} />
      <polygon points={poly([lp(a, d, 0.15), lp(b, c, 0.15), lp(b, c, 0.85), lp(a, d, 0.85)])} fill="none" stroke={tint(p.mat, 0.2)} strokeWidth={2.5} />
    </g>
  );
};

// ---------------------------------------------------------------- zemin ışıkları
export const SunPatch: React.FC<PartProps> = ({p, id, glow}) => {
  if (p.sun <= 0) return null;
  const P = SUN_PATCH;
  const s = p.sun * glow;
  // iki kanat camı → zeminde iki parlak dörtgen, aralarında orta kayıt gölgesi
  const pane = (u0: number, u1: number) => poly([P.map(u0, 0.07), P.map(u1, 0.07), P.map(u1, 0.92), P.map(u0, 0.92)]);
  return (
    <g>
      <g style={{mixBlendMode: 'screen'}}>
        <polygon points={poly([P.tl, P.tr, P.br, P.bl])} fill={p.beam} opacity={0.35 * s} filter={`url(#${id}-soft20)`} />
        {/* sahanlık camından duvara ve basamaklara yayılan sıcak ışık */}
        <ellipse cx={WINDOW.x + WINDOW.w / 2 - 40} cy={WINDOW.y + WINDOW.h + 170} rx={330} ry={210} fill={p.beam} opacity={0.22 * s} filter={`url(#${id}-soft20)`} />
        <ellipse cx={WINDOW.x + WINDOW.w / 2} cy={WINDOW.y + WINDOW.h / 2} rx={300} ry={260} fill={p.beam} opacity={0.18 * s} filter={`url(#${id}-soft20)`} />
      </g>
      <g filter={`url(#${id}-soft3)`}>
        <polygon points={pane(0.06, 0.47)} fill={p.beam} opacity={0.62 * s} />
        <polygon points={pane(0.53, 0.94)} fill={p.beam} opacity={0.62 * s} />
      </g>
      <g style={{mixBlendMode: 'screen'}}>
        <polygon points={pane(0.1, 0.43)} fill="#FFF6E2" opacity={0.25 * s} filter={`url(#${id}-soft3)`} />
        <polygon points={pane(0.57, 0.9)} fill="#FFF6E2" opacity={0.25 * s} filter={`url(#${id}-soft3)`} />
      </g>
    </g>
  );
};

export const LampPool: React.FC<PartProps> = ({p, id, frame, seed, glow}) => {
  if (p.lamp <= 0) return null;
  const on = p.lamp * glow * (1 + 0.025 * seeded(frame, seed + 5, 9));
  const eve = p.time === 'evening';
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <rect x={L} y={CEIL_Y - 400} width={R - L} height={WALL_BASE - CEIL_Y + 400} fill={`url(#${id}-lampWall)`} opacity={(eve ? 0.55 : 0.9) * on} />
      {/* tavan: lambanın üstü ve kiriş alt yüzü aydınlanır; ön tavana (kirişin önü) zayıf yansıma */}
      <rect x={L} y={-420} width={R - L} height={CEIL_Y + 420} fill={`url(#${id}-ceilGlow)`} opacity={(eve ? 0.75 : 0.45) * on} />
      {/* lambanın üstünde duvara vuran sıcak hale */}
      <ellipse cx={LAMP.x} cy={LAMP.y + 120} rx={520} ry={300} fill={p.lampLight} opacity={(eve ? 0.26 : 0.16) * on} filter={`url(#${id}-soft20)`} />
      {/* havuz alt banda (karakterlerin arkasındaki dadoya) taşar */}
      <ellipse cx={LAMP_POOL.x} cy={1610} rx={760} ry={250} fill={p.lampLight} opacity={(eve ? 0.2 : 0.16) * on} filter={`url(#${id}-soft20)`} />
      {/* zemindeki ışık havuzu: doygun, belirgin */}
      <ellipse cx={LAMP_POOL.x} cy={LAMP_POOL.y} rx={LAMP_POOL.rx} ry={LAMP_POOL.ry * 1.25} fill={`url(#${id}-pool)`} opacity={0.55 * on} />
      <ellipse cx={LAMP_POOL.x} cy={LAMP_POOL.y} rx={520} ry={LAMP_POOL.ry * 0.95} fill="#FFC97A" opacity={(eve ? 0.5 : 0.35) * on} filter={`url(#${id}-soft20)`} />
      <ellipse cx={LAMP_POOL.x} cy={LAMP_POOL.y} rx={260} ry={LAMP_POOL.ry * 0.5} fill="#FFE2B0" opacity={0.3 * on} filter={`url(#${id}-soft20)`} />
    </g>
  );
};

/** Ortam renk katmanı (arka): sabah solda soğuk gölge; akşam/gece lambadan uzaklaştıkça kararma */
export const BackGrade: React.FC<PartProps> = ({p, id}) => (
  <g style={{mixBlendMode: 'multiply'}}>
    {p.sun > 0 ? (
      <>
        <rect x={L} y={-420} width={R - L} height={2400 + 840} fill={p.ambient} opacity={p.ambientAlpha * 0.9} />
        <rect x={L} y={-420} width={R - L} height={2400 + 840} fill={`url(#${id}-ambX)`} opacity={p.ambientAlpha * 1.6} />
      </>
    ) : p.time === 'evening' ? (
      <rect x={L} y={-420} width={R - L} height={2400 + 840} fill={`url(#${id}-eveFall)`} opacity={p.ambientAlpha} />
    ) : (
      <rect x={L} y={-420} width={R - L} height={2400 + 840} fill={`url(#${id}-vig)`} opacity={p.ambientAlpha} />
    )}
  </g>
);

// ---------------------------------------------------------------- duvar yıpranması: rutubet lekeleri + kabaran boya (tavan çizgisi yakını)
export const WallWear: React.FC<PartProps> = ({p, id}) => {
  const stain = mix(shade(p.wallUp, 0.45), '#7A6440', 0.4);
  const blots: [number, number, number, number][] = [
    [250, 872, 150, 46],
    [330, 900, 70, 40],
    [1040, 860, 210, 34],
    [1890, 868, 170, 52],
    [1980, 905, 80, 34],
    [1500, 856, 120, 24],
  ];
  return (
    <g>
      <g filter={`url(#${id}-soft20)`}>
        {blots.map(([x, y, rx, ry], i) => (
          <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={stain} opacity={0.06 + 0.04 * (i % 2)} />
        ))}
      </g>
      {/* rutubet halkası (kenarı biraz daha belirgin) */}
      <ellipse cx={1040} cy={858} rx={150} ry={26} fill="none" stroke={stain} strokeWidth={5} opacity={0.07} filter={`url(#${id}-soft3)`} />
      {/* kabarmış/dökülmüş boya parçası: açık iç + koyu kenar + ışık alan alt dudak */}
      {[
        [760, 852, 1],
        [1950, 846, 0.8],
      ].map(([x, y, k], i) => (
        <g key={`pe${i}`} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M0 0 C10 -6 26 -4 34 2 C40 8 36 18 26 20 C18 26 6 24 2 16 C-4 10 -6 4 0 0 Z" fill={tint(p.wallUp, 0.14)} />
          <path d="M0 0 C10 -6 26 -4 34 2 C40 8 36 18 26 20 C18 26 6 24 2 16 C-4 10 -6 4 0 0 Z" fill="none" stroke={shade(p.wallUp, 0.3)} strokeWidth={1.6} opacity={0.55} />
          <path d="M4 18 C10 23 20 24 26 20" stroke={tint(p.wallUp, 0.4)} strokeWidth={1.6} fill="none" opacity={0.7} />
          <path d="M38 6 C44 8 46 12 44 16" stroke={shade(p.wallUp, 0.3)} strokeWidth={1.2} fill="none" opacity={0.4} />
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- elektrik sayaç panosu (genel, markasız sac dolap)
export const MeterBox: React.FC<PartProps> = ({p, id}) => {
  const {x, y, w, h} = METER;
  const b = p.meter;
  const bS = shade(b, 0.22);
  const bT = tint(b, 0.28);
  const dep = 14; // dolap derinliği: sol yan yüz görünür (VP sağda)
  return (
    <g>
      {/* tavana çıkan iki boru */}
      {[w * 0.3, w * 0.62].map((dx, i) => (
        <g key={i}>
          <rect x={x + dx - 7} y={CEIL_Y} width={14} height={y - CEIL_Y} fill={p.conduit} />
          <rect x={x + dx - 7} y={CEIL_Y} width={4} height={y - CEIL_Y} fill={shade(p.conduit, 0.22)} />
          <rect x={x + dx + 3} y={CEIL_Y} width={2} height={y - CEIL_Y} fill={tint(p.conduit, 0.4)} />
          <rect x={x + dx - 10} y={y - 30} width={20} height={8} rx={2} fill={shade(p.conduit, 0.12)} />
        </g>
      ))}
      {/* duvara gölge (ışık sağ üstten → sola-aşağı) */}
      <rect x={x - 18} y={y + 14} width={w} height={h} rx={3} fill="#20160F" opacity={0.26} filter={`url(#${id}-soft)`} />
      {/* sol yan yüz */}
      <polygon points={poly([{x: x - dep, y: y + 6}, {x, y}, {x, y: y + h}, {x: x - dep, y: y + h - 4}])} fill={shade(b, 0.32)} />
      {/* gövde + kapak */}
      <rect x={x} y={y} width={w} height={h} rx={2} fill={shade(b, 0.06)} />
      <rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} rx={2} fill={b} />
      <rect x={x + 6} y={y + 6} width={w - 12} height={4} fill={bT} />
      <rect x={x + w - 10} y={y + 6} width={4} height={h - 12} fill={bT} opacity={0.8} />
      <rect x={x + 6} y={y + h - 10} width={w - 12} height={4} fill={bS} />
      {/* menteşeler (solda) */}
      {[0.18, 0.78].map((v, i) => (
        <rect key={i} x={x + 2} y={y + h * v} width={7} height={16} rx={2} fill={bS} />
      ))}
      {/* sayaç okuma penceresi: koyu cam + belli belirsiz kadranlar */}
      <rect x={x + 30} y={y + 24} width={w - 60} height={50} rx={4} fill={shade(b, 0.5)} />
      <rect x={x + 30} y={y + 24} width={w - 60} height={50} rx={4} fill="none" stroke={bS} strokeWidth={3} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x + 42 + i * 34} y={y + 40} width={22} height={16} rx={2} fill={mix(shade(b, 0.5), '#E8E2D2', 0.35)} />
      ))}
      <polygon points={poly([{x: x + 34, y: y + 28}, {x: x + 64, y: y + 28}, {x: x + 44, y: y + 70}, {x: x + 34, y: y + 70}])} fill="#FFFFFF" opacity={0.12} />
      {/* yüksek gerilim uyarı etiketi (yazısız üçgen) */}
      <polygon points={poly([{x: x + w / 2, y: y + 88}, {x: x + w / 2 + 15, y: y + 113}, {x: x + w / 2 - 15, y: y + 113}])} fill="#E9B530" />
      <polygon points={poly([{x: x + w / 2, y: y + 88}, {x: x + w / 2 + 15, y: y + 113}, {x: x + w / 2 - 15, y: y + 113}])} fill="none" stroke="#2A2620" strokeWidth={2} />
      <path d={`M${x + w / 2 + 2} ${y + 95} l-5 8 h5 l-4 7`} stroke="#2A2620" strokeWidth={2} fill="none" strokeLinejoin="round" />
      {/* havalandırma panjuru */}
      {Array.from({length: 4}, (_, i) => (
        <g key={i}>
          <rect x={x + 34} y={y + 124 + i * 8} width={w - 68} height={4} rx={2} fill={shade(b, 0.4)} />
          <rect x={x + 34} y={y + 128 + i * 8} width={w - 68} height={1.5} fill={bT} />
        </g>
      ))}
      {/* kilit */}
      <circle cx={x + w - 24} cy={y + h / 2} r={6} fill={shade(b, 0.35)} />
      <rect x={x + w - 25} y={y + h / 2 - 3} width={2} height={6} fill="#1E1E1E" />
    </g>
  );
};

// ---------------------------------------------------------------- kıl çatlak (opsiyonel): 0 → 1 ilerleyerek çizilir
const crackD = (pts: [number, number][]) => 'M' + pts.map(([a, b]) => `${a} ${b}`).join(' L');
export const Crack: React.FC<PartProps & {amount: number}> = ({p, id, amount}) => {
  if (amount <= 0) return null;
  const c = shade(p.wallUp, 0.35);
  const lit = tint(p.wallUp, 0.3);
  const seg = (d: string, t: number, wd: number, key: string) => {
    const v = Math.max(0, Math.min(1, t));
    if (v <= 0) return null;
    const dash = {pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - v};
    return (
      <g key={key}>
        <path d={d} stroke={c} strokeWidth={wd * 3} fill="none" opacity={0.1} filter={`url(#${id}-soft3)`} strokeLinecap="round" strokeLinejoin="round" {...dash} />
        <path d={d} stroke={lit} strokeWidth={wd * 0.5} fill="none" opacity={0.6} transform="translate(1.6 1.4)" strokeLinecap="round" strokeLinejoin="round" {...dash} />
        <path d={d} stroke={c} strokeWidth={wd} fill="none" strokeLinecap="round" strokeLinejoin="round" {...dash} />
      </g>
    );
  };
  return (
    <g>
      {seg(crackD(CRACK.main), amount / 0.75, 2.8, 'm')}
      {seg(crackD(CRACK.branches[0]), (amount - 0.3) / 0.45, 1.9, 'b0')}
      {seg(crackD(CRACK.branches[1]), (amount - 0.55) / 0.45, 1.7, 'b1')}
    </g>
  );
};

// ---------------------------------------------------------------- akşam: panoya düşen lamba ışığı (pano okunur kalsın)
export const BoardWash: React.FC<PartProps> = ({p, id, glow}) => {
  if (p.lamp <= 0 || p.sun > 0) return null;
  return <ellipse cx={LAMP.x - 20} cy={1180} rx={520} ry={360} fill={p.lampLight} opacity={0.12 * p.lamp * glow} style={{mixBlendMode: 'screen'}} filter={`url(#${id}-soft20)`} />;
};

// ---------------------------------------------------------------- karakterlerin ışıktan uzağa düşen gölgeleri (ENTRANCE.shadowFor)
export type CastShadow = {x: number; y: number; dx: number; rx: number; ry: number; opacity: number};
export const CastShadows: React.FC<PartProps & {items: CastShadow[]}> = ({p, id, items}) => {
  if (!items.length) return null;
  const col = mix(p.ambient, '#120C08', 0.6);
  return (
    <g style={{mixBlendMode: 'multiply'}}>
      {items.map((s, i) => (
        <g key={i}>
          {/* uzun, yumuşak yön gölgesi */}
          <ellipse cx={s.x + s.dx} cy={s.y} rx={s.rx} ry={s.ry} fill={col} opacity={s.opacity} filter={`url(#${id}-soft)`} />
          {/* ayak altında koyu temas çekirdeği */}
          <ellipse cx={s.x + s.dx * 0.2} cy={s.y + 1} rx={s.rx * 0.42} ry={s.ry * 0.55} fill={col} opacity={s.opacity * 0.9} filter={`url(#${id}-soft3)`} />
        </g>
      ))}
    </g>
  );
};
