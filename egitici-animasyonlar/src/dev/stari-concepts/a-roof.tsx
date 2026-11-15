// Stari — Konsept 1: «A Çatı» (yalnızca Stari ajanı düzenler).
// Logodaki yeşil A harfi = gövde (izlenmiş yol, birebir silüet). A'nın iç üçgeni = pencere
// (logo zemini + şerit motifi), İ noktaları (lila) = iki göz, A'nın yatay kıl çizgisi = ağız/konuşma
// çizgisi. Parçalar (rehber §5.7) yalnızca köklerinden döner/ölçeklenir, bükülmez:
//   baş (sivri tepe üçgeni, sabit kök) · ince sol bacak · kalın sağ bacak · yatay (iki bacak arasında ölçeklenir)
// Render: npx remotion still src/dev/stari-concepts/a-roof-entry.tsx Concept out.png --frame=20
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  GLYPH_ORDER,
  LOGO_COLORS,
  LOGO_DOTS,
  LOGO_GLYPHS,
  LOGO_STRIPES,
} from '../../characters/stari/logoPaths';
import {blink, breathe, seeded, shade, tint} from '../../characters/shared';
import {theme} from '../../theme';

// ---------------------------------------------------------------------------
// Geometri (logo birimleri; logoPaths.ts LOGO_GEOMETRY.A ile aynı ölçümler)
// ---------------------------------------------------------------------------
type P = {x: number; y: number};
const A_D = LOGO_GLYPHS.A.d;
const A_H = LOGO_GLYPHS.A.bbox.h; // 241.3
const BASE: P = {x: 580, y: 311}; // ayak tabanı ortası (karakter kökü)
const JOINT_Y = 182; // baş/bacak eklemi = iç üçgenin tepesi (529.3, 181.5)
const L0 = (y: number) => 580.4 - (y - 71.6) * 0.5738; // sol dış kenar
const L1 = (y: number) => 529.3 - (y - 181.5) * 0.5957; // ince bacak iç kenarı (pencere sol)
const L2 = (y: number) => 529.3 + (y - 181.5) * 0.5649; // kalın bacak iç kenarı (pencere sağ)
const R0 = (y: number) => 580.4 + (y - 71.6) * 0.5729; // sağ dış kenar
// Bacak kökleri eklemin DIŞ köşesinde: dönünce dış silüet kesintisiz kalır (basamak yok, yalnız menteşe açısı)
const PIV_L: P = {x: L0(JOINT_Y), y: JOINT_Y}; // ≈ (517.0, 182)
const PIV_R: P = {x: R0(JOINT_Y), y: JOINT_Y}; // ≈ (643.6, 182)
const BAR_Y = 275; // yatayın orta çizgisi (269.3–280.5)

const pts = (a: P[]) => a.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
const rot = (p: P, c: P, deg: number): P => {
  const a = (deg * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return {x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a)};
};

// Parça bölgeleri (izlenmiş A yolu bu bölgelerle maskelenir). Bacaklar başın altına içe çekik bir
// üçgenle uzanır: dönünce eklemde boşluk açılmaz, uzantı dış kenardan taşmaz (±12°'ye kadar güvenli).
const REGION = {
  head: pts([{x: 400, y: 30}, {x: 760, y: 30}, {x: 760, y: JOINT_Y}, {x: 400, y: JOINT_Y}]),
  // bacak sınırları pencere kenarına 1 br yakın: dönünce pencereye "diş" girmez
  legL: pts([{x: 380, y: JOINT_Y}, PIV_L, {x: L1(156) + 1, y: 156}, {x: L1(335) + 1, y: 335}, {x: 380, y: 335}]),
  legR: pts([{x: L2(150) - 1, y: 150}, {x: 596, y: 150}, PIV_R, {x: 780, y: JOINT_Y}, {x: 780, y: 335}, {x: L2(335) - 1, y: 335}]),
  // kalın bacak İÇE dönerken: eklem üstü uzantı ince bacak iç kenarının uzantısıyla sınırlı (sol dış kenardan taşmaz)
  legRin: pts([{x: L1(150) + 1, y: 150}, {x: 596, y: 150}, PIV_R, {x: 780, y: JOINT_Y}, {x: 780, y: 335}, {x: L2(335) - 1, y: 335}, {x: L2(183.5) - 1, y: 183.5}]),
  // yatay yalnızca kendi kalınlık bandında bacakların içine 4 br uzanır (uçları bacakların altında kalır)
  bar: pts([{x: L1(268.6) - 4, y: 268.6}, {x: L2(268.6) + 4, y: 268.6}, {x: L2(281.2) + 4, y: 281.2}, {x: L1(281.2) - 4, y: 281.2}]),
};

// Işık/gölge bölgeleri (A ile kırpılır → silüet değişmez)
const SHADE_REGION = pts([{x: 586, y: 82}, {x: 800, y: 82}, {x: 800, y: 330}, {x: 672 + (330 - 311) * 0.3755, y: 330}]);
const LIGHT_REGION = pts([{x: 380, y: 50}, {x: L0(50) + 9, y: 50}, {x: L0(335) + 9, y: 335}, {x: 380, y: 335}]);
const RIM_REGION = pts([{x: R0(50) - 3.4, y: 50}, {x: R0(50) + 12, y: 50}, {x: R0(335) + 12, y: 335}, {x: R0(335) - 3.4, y: 335}]);

// ---------------------------------------------------------------------------
// Renk yardımcıları
// ---------------------------------------------------------------------------
const hex2 = (h: string) => {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: string, b: string, t: number) => {
  const A = hex2(a);
  const B = hex2(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const LIME = LOGO_COLORS.lime;
const LAV = LOGO_COLORS.lavender;
const WINDOW = '#05070B'; // logo zemini (#020202), çok az kaldırılmış
const RIM = '#FFD08A';

// ---------------------------------------------------------------------------
// Duygu dili (rehber §5.5): spread · curl/tilt · droop · jitter · glow · renk
// ---------------------------------------------------------------------------
export type EyeShape = 'dot' | 'happy' | 'wide' | 'sad' | 'narrow';
export type Emo = {
  tilt: number; // derece, + = sağa yaslanır (taban ortasından)
  spreadL: number; // ince bacak dışa açılma (derece, köküne göre)
  spreadR: number; // kalın bacak dışa açılma
  lift: number; // logo birimi, yukarı fırlama
  sx: number; // ezilme / uzama (tabandan)
  sy: number;
  eyes: EyeShape;
  eyeScale: number;
  lookX: number; // -1..1
  lookY: number;
  glow: number; // gövde parıltısı 0..1
  bar: number; // yatay çizgi ışığı 0..1 (konuşma nabzı)
  dim: number; // ışık kısma / doygunluk düşürme 0..1
  jitter: number; // titreme (logo birimi)
  marks?: 'sparkle' | 'startle' | 'listen' | 'curious';
};

export const EMO: Record<string, Emo> = {
  notr: {tilt: 0, spreadL: 0, spreadR: 0, lift: 0, sx: 1, sy: 1, eyes: 'dot', eyeScale: 1, lookX: 0.2, lookY: 0, glow: 0.25, bar: 0.12, dim: 0, jitter: 0},
  merak: {tilt: -10, spreadL: 3, spreadR: 4, lift: 4, sx: 1, sy: 1.02, eyes: 'dot', eyeScale: 1.2, lookX: -0.9, lookY: -0.9, glow: 0.3, bar: 0.1, dim: 0, jitter: 0},
  mutluluk: {tilt: 3, spreadL: 6, spreadR: 5, lift: 16, sx: 1, sy: 1.035, eyes: 'happy', eyeScale: 1.05, lookX: 0, lookY: 0, glow: 0.95, bar: 0.55, dim: 0, jitter: 0, marks: 'sparkle'},
  urkme: {tilt: -3, spreadL: 8, spreadR: 7, lift: 34, sx: 0.97, sy: 1.07, eyes: 'wide', eyeScale: 1.1, lookX: 0, lookY: -0.2, glow: 0.45, bar: 0, dim: 0, jitter: 1.6, marks: 'startle'},
  uzuntu: {tilt: 7, spreadL: -3, spreadR: -2, lift: 0, sx: 1.04, sy: 0.93, eyes: 'sad', eyeScale: 1.02, lookX: 0.1, lookY: 1, glow: 0, bar: 0, dim: 0.5, jitter: 0},
  dinleme: {tilt: 7, spreadL: 0, spreadR: 0, lift: 0, sx: 1, sy: 0.99, eyes: 'narrow', eyeScale: 1, lookX: 0.8, lookY: 0.1, glow: 0.06, bar: 0, dim: 0.22, jitter: 0, marks: 'listen'},
};

// ---------------------------------------------------------------------------
// Karakter
// ---------------------------------------------------------------------------
type StariProps = {
  uid: string;
  x: number;
  y: number; // ayak tabanı
  height: number; // piksel cinsinden A yüksekliği
  emo: Emo;
  frame: number;
  seed?: number;
  talk?: number; // 0..1 konuşma nabzı (yatay çizgi parlar, gövde %1 nefes)
  rig?: boolean; // dönme köklerini göster
  flip?: boolean;
  debug?: boolean; // parçaları ayrı renklerle boya (QC)
};

const DEBUG_C: Record<string, string> = {bar: '#FF3B30', legL: '#2F80FF', legR: '#FF9F0A', legRin: '#FF9F0A', head: '#34C759'};

export const StariARoof: React.FC<StariProps> = ({uid, x, y, height, emo, frame, seed = 0, talk = 0, rig = false, flip = false, debug = false}) => {
  const s = height / A_H;
  const b = breathe(frame, seed);
  const bl = blink(frame, seed);
  const jx = emo.jitter * seeded(frame * 7, seed + 1, 9);
  const jy = emo.jitter * seeded(frame * 5, seed + 2, 11);

  // renkler (ölçülen logo renkleri; üzüntü/dinlemede ışık kısılır)
  const base = mix(LIME, '#7F8C99', emo.dim * 0.55);
  const shadeC = shade(base, 0.2);
  const lightC = tint(base, 0.35);
  const eyeC = mix(LAV, '#8A86A0', emo.dim * 0.5);
  const barLight = Math.min(1, emo.bar + talk);

  // bacak açıları (SVG: + saat yönü; sol bacak dışa = +, sağ bacak dışa = −)
  const rL = emo.spreadL;
  const rR = -emo.spreadR;
  const tL = `rotate(${rL} ${PIV_L.x} ${PIV_L.y})`;
  const tR = `rotate(${rR} ${PIV_R.x} ${PIV_R.y})`;

  // yatay: sol bacağa kökten bağlı, sağ bacağın iç kenarına kadar ölçeklenir
  const b0: P = {x: L1(BAR_Y), y: BAR_Y};
  const b1: P = {x: L2(BAR_Y), y: BAR_Y};
  const p0 = rot(b0, PIV_L, rL);
  const p1 = rot(b1, PIV_R, rR);
  const len0 = b1.x - b0.x;
  const len = Math.hypot(p1.x - p0.x, p1.y - p0.y);
  const ang = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;
  const tBar = `translate(${p0.x} ${p0.y}) rotate(${ang}) scale(${len / len0} 1) translate(${-b0.x} ${-b0.y})`;

  // pencere (A'nın iç üçgeni) — bacaklarla birlikte açılır
  const wApex = {x: 529.3, y: 176};
  const wMidL = rot({x: L1(225) - 5, y: 225}, PIV_L, rL);
  const wBotL = rot({x: 470, y: 272}, PIV_L, rL);
  const wBotR = rot({x: 586, y: 272}, PIV_R, rR);
  const wMidR = rot({x: L2(225) + 5, y: 225}, PIV_R, rR);
  const windowPts = pts([wApex, wMidR, wBotR, wBotL, wMidL]);

  // gözler (İ noktaları): pencerenin içinde, yatayın hemen üstünde
  const eyeR = 12 * emo.eyeScale;
  const ecx = (wBotL.x + wBotR.x) / 2 + 0.4 + emo.lookX * 4.5;
  const ecy = 246 + ((wBotL.y + wBotR.y) / 2 - 272) + emo.lookY * 4;
  const eyeSep = 17.5 * (len / len0) * (emo.eyes === 'wide' ? 1.04 : 1);
  const eyeL: P = {x: ecx - eyeSep, y: ecy};
  const eyeR_: P = {x: ecx + eyeSep, y: ecy};

  const bodyT =
    `translate(${jx} ${-emo.lift + jy}) rotate(${emo.tilt} ${BASE.x} ${BASE.y}) ` +
    `translate(${BASE.x} ${BASE.y}) scale(${emo.sx} ${emo.sy * (1 + 0.007 * b)}) translate(${-BASE.x} ${-BASE.y})`;

  const id = (k: string) => `${uid}-${k}`;
  const part = (region: keyof typeof REGION, transform: string, art = 'art') => (
    <g transform={transform}>
      <g mask={`url(#${id(region)})`}>
        <use href={`#${id(art)}`} />
        {debug && <path d={A_D} fillRule="evenodd" fill={DEBUG_C[region]} opacity={0.55} />}
      </g>
    </g>
  );

  const eye = (c: P, side: -1 | 1) => {
    const r = eyeR;
    const open = 1 - bl;
    switch (emo.eyes) {
      case 'happy':
        return (
          <path
            d={`M ${c.x - r * 1.05} ${c.y + r * 0.35} Q ${c.x} ${c.y - r * 1.45} ${c.x + r * 1.05} ${c.y + r * 0.35}`}
            fill="none" stroke={eyeC} strokeWidth={r * 0.62} strokeLinecap="round"
          />
        );
      case 'wide':
        return (
          <g>
            <ellipse cx={c.x} cy={c.y} rx={r * 1.08} ry={r * 1.3 * open} fill={eyeC} />
            <circle cx={c.x + emo.lookX * 2} cy={c.y + emo.lookY * 2} r={r * 0.34} fill={WINDOW} />
          </g>
        );
      case 'sad': {
        // göz kapağı: dış uca doğru alçalan eğik kesik (iç uç yukarıda)
        const lid = pts([
          {x: c.x - r * 1.6, y: c.y + r * (side < 0 ? 0.25 : -1.05)},
          {x: c.x + r * 1.6, y: c.y + r * (side < 0 ? -1.05 : 0.25)},
          {x: c.x + r * 1.6, y: c.y + r * 2},
          {x: c.x - r * 1.6, y: c.y + r * 2},
        ]);
        return (
          <g>
            <clipPath id={id(`lid${side}`)}>
              <polygon points={lid} />
            </clipPath>
            <ellipse cx={c.x} cy={c.y} rx={r} ry={r * 1.04 * open} fill={eyeC} clipPath={`url(#${id(`lid${side}`)})`} />
          </g>
        );
      }
      case 'narrow':
        return <ellipse cx={c.x} cy={c.y} rx={r * 1.08} ry={r * 0.36 * open + 0.6} fill={eyeC} />;
      default:
        return (
          <g>
            <ellipse cx={c.x} cy={c.y} rx={r} ry={r * 1.08 * open} fill={eyeC} />
            {open > 0.5 && <circle cx={c.x - r * 0.32} cy={c.y - r * 0.38} r={r * 0.26} fill="#FFFFFF" opacity={0.85} />}
          </g>
        );
    }
  };

  const outer = `translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(${-BASE.x} ${-BASE.y})`;
  const shadowK = Math.max(0.45, 1 - emo.lift / 70);

  return (
    <g transform={outer}>
      <defs>
        <clipPath id={id('aclip')}>
          <path d={A_D} clipRule="evenodd" />
        </clipPath>
        {/* maske (clipPath değil): grup tek seferde kırpılır → eklemde kenar-yumuşatma dikişi olmaz */}
        {(Object.keys(REGION) as (keyof typeof REGION)[]).map((k) => (
          <mask key={k} id={id(k)} maskUnits="userSpaceOnUse" x={300} y={0} width={600} height={400}>
            <polygon points={REGION[k]} fill="#FFFFFF" />
          </mask>
        ))}
        <clipPath id={id('win')}>
          <polygon points={windowPts} />
        </clipPath>
        <linearGradient id={id('lightG')} gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="250">
          <stop offset="0" stopColor={lightC} stopOpacity={1} />
          <stop offset="1" stopColor={lightC} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={id('softG')} gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="315">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.1} />
          <stop offset="0.55" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor={shadeC} stopOpacity={0.35} />
        </linearGradient>
        <filter id={id('glow')} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={14} />
        </filter>
        <filter id={id('barGlow')} x="-30%" y="-300%" width="160%" height="700%">
          <feGaussianBlur stdDeviation={5} />
        </filter>
        {/* Tam A sanatı (logo koordinatı): ana renk + cel gölge + ışık + rim. Silüet = izlenmiş yol. */}
        {(['art', 'artR'] as const).map((k) => (
          <g key={k} id={id(k)}>
            <path d={A_D} fillRule="evenodd" fill={base} />
            <g clipPath={`url(#${id('aclip')})`}>
              <polygon points={SHADE_REGION} fill={shadeC} />
              <rect x={430} y={60} width={300} height={260} fill={`url(#${id('softG')})`} />
              {/* sol kenar ışığı yalnızca baş + ince bacakta (kalın bacak dönünce eklemde açık leke bırakmasın) */}
              {k === 'art' && <polygon points={LIGHT_REGION} fill={`url(#${id('lightG')})`} />}
              <polygon points={RIM_REGION} fill={RIM} opacity={0.8 * (1 - emo.dim)} />
            </g>
          </g>
        ))}
        {/* Parçalar: yatay → sol bacak → sağ bacak → baş (baş eklemleri örter) */}
        <g id={id('body')}>
          {part('bar', tBar)}
          {part('legL', tL)}
          {part(rR > 0 ? 'legRin' : 'legR', tR, 'artR')}
          {part('head', '')}
        </g>
      </defs>

      {/* zemin gölgesi */}
      <ellipse cx={BASE.x + jx * 0.3} cy={BASE.y + 3} rx={150 * shadowK} ry={11 * shadowK} fill="#000814" opacity={0.42 * (0.6 + 0.4 * shadowK)} />

      {emo.marks === 'sparkle' && <Sparkles frame={frame} seed={seed} />}
      {emo.marks === 'listen' && <ListenArcs eyeC={eyeC} />}

      <g transform={bodyT}>
        {emo.glow > 0 && (
          <use href={`#${id('body')}`} filter={`url(#${id('glow')})`} opacity={emo.glow * 0.6} style={{mixBlendMode: 'screen'}} />
        )}
        {/* pencere: logo zemini + şerit motifi */}
        <polygon points={windowPts} fill={WINDOW} />
        <g clipPath={`url(#${id('win')})`} opacity={0.9 - emo.dim * 0.4}>
          <rect x={484} y={170} width={15} height={120} fill="#2F2F2F" />
          <rect x={540} y={170} width={3.6} height={120} fill={LOGO_COLORS.white} opacity={0.42} />
          <rect x={556} y={170} width={11} height={120} fill="#474747" />
        </g>
        {/* gözler = İ noktaları (bacaklar/yatay taşmayı örter) */}
        {eye(eyeL, -1)}
        {eye(eyeR_, 1)}
        <use href={`#${id('body')}`} />
        {/* yatay çizgi ışığı (konuşma nabzı) */}
        {barLight > 0.01 && (
          <g transform={tBar}>
            <rect x={474} y={268.5} width={108} height={12.8} rx={6} fill="#F6FFD9" filter={`url(#${id('barGlow')})`} opacity={barLight * 0.9} />
            <rect x={476} y={270} width={104} height={9.8} rx={4.9} fill="#FBFFEC" opacity={barLight * 0.75} />
          </g>
        )}
        {emo.marks === 'startle' && <StartleMarks />}
        {emo.marks === 'curious' && <CuriousMark eyeC={eyeC} />}
        {rig && (
          <g>
            {[PIV_L, PIV_R, BASE].map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={5.5} fill="none" stroke={theme.accent} strokeWidth={2} />
                <circle cx={p.x} cy={p.y} r={1.6} fill={theme.accent} />
              </g>
            ))}
          </g>
        )}
      </g>
    </g>
  );
};

// İ noktası biçiminde parıltılar (logoda yıldız yok → nokta dili)
const Sparkles: React.FC<{frame: number; seed: number}> = ({frame, seed}) => {
  const dots = [
    {x: 452, y: 112, r: 7, c: LAV},
    {x: 700, y: 92, r: 9, c: LIME},
    {x: 735, y: 178, r: 5.5, c: LAV},
    {x: 425, y: 200, r: 5, c: LIME},
    {x: 640, y: 30, r: 6, c: LAV},
    {x: 505, y: 40, r: 4.5, c: LIME},
  ];
  return (
    <g>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y + 2 * seeded(frame, seed + i, 2)} r={d.r} fill={d.c} opacity={0.9} />
      ))}
    </g>
  );
};

// Ürkme: kirpi gibi dikilen kısa çizgiler (tepe çevresinde)
const StartleMarks: React.FC = () => {
  const c = {x: 580, y: 120};
  const angs = [-150, -122, -95, -68, -40];
  return (
    <g stroke="#F4F1EA" strokeWidth={6} strokeLinecap="round" opacity={0.9}>
      {angs.map((a, i) => {
        const r0 = 78 + (i % 2) * 6;
        const r1 = r0 + 26;
        const t = (a * Math.PI) / 180;
        return <line key={i} x1={c.x + r0 * Math.cos(t)} y1={c.y + r0 * Math.sin(t)} x2={c.x + r1 * Math.cos(t)} y2={c.y + r1 * Math.sin(t)} />;
      })}
    </g>
  );
};

// Dinleme: sağdan gelen ses yayları (karaktere doğru)
const ListenArcs: React.FC<{eyeC: string}> = ({eyeC}) => {
  const src = {x: 812, y: 175};
  return (
    <g fill="none" stroke={eyeC} strokeWidth={6} strokeLinecap="round">
      {[46, 70, 94].map((r, i) => {
        const a0 = (150 * Math.PI) / 180;
        const a1 = (210 * Math.PI) / 180;
        return (
          <path key={r} opacity={0.35 + i * 0.22}
            d={`M ${src.x + r * Math.cos(a0)} ${src.y + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${src.x + r * Math.cos(a1)} ${src.y + r * Math.sin(a1)}`} />
        );
      })}
    </g>
  );
};

// Merak: tepe üstünde lila nokta (İ noktası) — "soru" işareti yerine
const CuriousMark: React.FC<{eyeC: string}> = ({eyeC}) => (
  <g>
    <circle cx={520} cy={42} r={9} fill={eyeC} opacity={0.95} />
    <circle cx={492} cy={20} r={6} fill={eyeC} opacity={0.7} />
    <circle cx={470} cy={6} r={4} fill={eyeC} opacity={0.45} />
  </g>
);

// ---------------------------------------------------------------------------
// Konsept sayfası (1600x1000)
// ---------------------------------------------------------------------------
const INK = theme.ink;
const INK2 = 'rgba(244,241,234,0.66)';
const FONT = theme.font;

const CARDS: {key: keyof typeof EMO; name: string; desc: string}[] = [
  {key: 'merak', name: 'Merak', desc: 'yana eğik · bacaklar öne açık · gözler yukarı'},
  {key: 'mutluluk', name: 'Mutluluk', desc: 'zıplar · bacaklar açılır · parlar'},
  {key: 'urkme', name: 'Ürkme', desc: 'yukarı fırlar · bacaklar dikilir · göz büyür'},
  {key: 'uzuntu', name: 'Üzüntü', desc: 'çöker · bacaklar kapanır · ışık kısılır'},
  {key: 'dinleme', name: 'Dinleme', desc: 'hareketsiz · gözler kısık · ışık kısık'},
];

const Callout: React.FC<{from: P; to: P; label: string; sub?: string; anchor: 'start' | 'end'}> = ({from, to, label, sub, anchor}) => {
  const tx = anchor === 'start' ? to.x + 10 : to.x - 10;
  return (
    <g>
      <polyline points={pts([from, {x: (from.x + to.x) / 2, y: to.y}, to])} fill="none" stroke="rgba(244,241,234,0.45)" strokeWidth={1.5} />
      <circle cx={from.x} cy={from.y} r={4} fill={INK} />
      <text x={tx} y={to.y - 2} fill={INK} fontSize={17} fontWeight={700} fontFamily={FONT} textAnchor={anchor}>
        {label}
      </text>
      {sub && (
        <text x={tx} y={to.y + 18} fill={INK2} fontSize={14} fontFamily={FONT} textAnchor={anchor}>
          {sub}
        </text>
      )}
    </g>
  );
};

const LogoSource: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => {
  const crop = {x: 28, y: 54, w: 940, h: 316};
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-crop.x} ${-crop.y})`}>
      <defs>
        <clipPath id="src-crop">
          <rect x={crop.x} y={crop.y} width={crop.w} height={crop.h} rx={16} />
        </clipPath>
      </defs>
      <g clipPath="url(#src-crop)">
        <rect x={crop.x} y={crop.y} width={crop.w} height={crop.h} fill={LOGO_COLORS.background} />
        {LOGO_STRIPES.map((st, i) => (
          <rect key={i} x={st.x} y={0} width={st.w} height={st.bottom} fill={st.color} opacity={0.55} />
        ))}
        {GLYPH_ORDER.map((g) => {
          const gl = LOGO_GLYPHS[g];
          const on = g === 'A';
          return <path key={g} d={gl.d} fillRule="evenodd" fill={LOGO_COLORS[gl.color]} opacity={on ? 1 : 0.22} />;
        })}
        {(['I1', 'I2'] as const).map((d) => (
          <circle key={d} cx={LOGO_DOTS[d].cx} cy={LOGO_DOTS[d].cy} r={LOGO_DOTS[d].r} fill={LAV} />
        ))}
        <rect x={436} y={64} width={288} height={256} rx={14} fill="none" stroke={theme.accent} strokeWidth={4} strokeDasharray="14 10" />
      </g>
    </g>
  );
};

export const ARoofConcept: React.FC = () => {
  const frame = useCurrentFrame();

  // büyük nötr
  const big = {x: 470, y: 560, h: 372};
  const bs = big.h / A_H;
  const bp = (lx: number, ly: number): P => ({x: big.x + (lx - BASE.x) * bs, y: big.y + (ly - BASE.y) * bs});

  // kartlar
  const cardY = 622;
  const cardW = 296;
  const cardH = 346;
  const gap = 12;
  const cardX0 = 40;

  return (
    <AbsoluteFill style={{backgroundColor: theme.bg}}>
      <svg width={1600} height={1000} viewBox="0 0 1600 1000">
        {/* başlık */}
        <text x={40} y={58} fill={INK} fontSize={36} fontWeight={800} fontFamily={FONT}>
          Stari · Konsept 1 — «A Çatı»
        </text>
        <text x={40} y={90} fill={INK2} fontSize={17} fontFamily={FONT}>
          Logodaki yeşil A gövde olur, İ noktaları göz, A'nın yatay kıl çizgisi konuşma çizgisi. Silüet izlenmiş logo yolu (IoU 0.996); parçalar yalnızca kökten döner.
        </text>

        {/* büyük nötr */}
        <StariARoof uid="big" x={big.x} y={big.y} height={big.h} emo={EMO.notr} frame={frame} seed={1} rig />
        <Callout from={bp(580.4, 74)} to={{x: 730, y: 150}} label="Sivri tepe = çatı" sub="A'nın tepesi, sabit kök" anchor="start" />
        <Callout from={bp(650, 245)} to={{x: 730, y: 300}} label="Kalın bacak = gövde" sub="silüet logodaki A ile aynı" anchor="start" />
        <Callout from={bp(PIV_R.x, PIV_R.y)} to={{x: 730, y: 430}} label="● Dönme kökleri" sub="eklemden döner, bükülmez" anchor="start" />
        <Callout from={bp(512, 238)} to={{x: 236, y: 180}} label="İ noktaları = gözler" sub="lila #DCB7FA, iki basit nokta" anchor="end" />
        <Callout from={bp(540, 200)} to={{x: 236, y: 285}} label="İç üçgen = pencere" sub="logo zemini + şerit motifi" anchor="end" />
        <Callout from={bp(500, 275)} to={{x: 236, y: 390}} label="Yatay = konuşma çizgisi" sub="konuşurken ışık nabzı atar" anchor="end" />
        <Callout from={bp(458, 300)} to={{x: 236, y: 495}} label="İnce bacak" sub="kıl çizgi, kıvrık ayak" anchor="end" />
        <text x={470} y={604} fill={INK2} fontSize={14} fontFamily={FONT} textAnchor="middle">
          renkler logodan ölçüldü: yeşil #CAF776 · lila #DCB7FA · zemin #020202
        </text>

        {/* kaynak logo */}
        <text x={960} y={146} fill={INK} fontSize={18} fontWeight={700} fontFamily={FONT}>
          Kaynak: logo
        </text>
        <text x={1094} y={146} fill={INK2} fontSize={14} fontFamily={FONT}>
          A harfi + iki İ noktası, başka şekil eklenmedi
        </text>
        <LogoSource x={960} y={160} k={0.6} />

        {/* okunurluk testi */}
        <text x={960} y={392} fill={INK} fontSize={18} fontWeight={700} fontFamily={FONT}>
          Okunurluk · 120 px
        </text>
        <rect x={1340} y={404} width={180} height={156} rx={14} fill="#F4F1EA" />
        <StariARoof uid="t1" x={1040} y={535} height={120} emo={EMO.notr} frame={frame} seed={2} />
        <StariARoof uid="t2" x={1232} y={535} height={120} emo={EMO.notr} frame={frame} seed={3} talk={0.9} />
        <StariARoof uid="t3" x={1430} y={535} height={120} emo={EMO.notr} frame={frame} seed={4} />
        {[
          {x: 1040, t: 'lacivert zemin'},
          {x: 1232, t: 'konuşurken'},
          {x: 1430, t: 'açık zemin'},
        ].map((l) => (
          <text key={l.t} x={l.x} y={584} fill={INK2} fontSize={14} fontFamily={FONT} textAnchor="middle">
            {l.t}
          </text>
        ))}

        {/* duygu kartları */}
        {CARDS.map((c, i) => {
          const cx = cardX0 + i * (cardW + gap);
          return (
            <g key={c.key}>
              <rect x={cx} y={cardY} width={cardW} height={cardH} rx={18} fill={theme.bgSoft} />
              <StariARoof uid={`e${i}`} x={cx + cardW / 2} y={cardY + 248} height={178} emo={EMO[c.key]} frame={frame} seed={5 + i} />
              <text x={cx + cardW / 2} y={cardY + 298} fill={INK} fontSize={26} fontWeight={800} fontFamily={FONT} textAnchor="middle">
                {c.name}
              </text>
              <text x={cx + cardW / 2} y={cardY + 324} fill={INK2} fontSize={14} fontFamily={FONT} textAnchor="middle">
                {c.desc}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
