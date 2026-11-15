// Stari — Konsept 2: "İ figürü + A".
// Logodan üç parça, izlenmiş silüetleriyle (logoPaths.ts) küçük bir insan figürü kurar:
//   baş   = İ noktası (lila daire, LOGO_DOTS.I1)
//   gövde = İ gövdesi (lila, LOGO_GLYPHS.I1)
//   baret = A harfi (yeşil, LOGO_GLYPHS.A) — çatı/baret; yatay çizgisi başın üstüne oturur,
//           iki bacağı başın iki yanından iner (kask gibi).
// Rehber §5: parçalar BÜKÜLMEZ; yalnızca kökten döner, ölçeklenir, ötelenir.
//   gövde kökü = ayak tabanı · baş kökü = boyun (başın alt noktası) · baret kökü = başın tepesi
// Duygu dili (ağızsız): eğim (lean/tilt), açılma (baret/baş kalkar), sarkma, parlama, renk/ışık,
// gözler = 2 nokta (boyut, kısıklık, bakış, mutlu kavis).
// Deterministik: yalnızca useCurrentFrame + shared.ts yardımcıları.
import React, {useId} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  GLYPH_ORDER,
  LOGO_COLORS,
  LOGO_DOTS,
  LOGO_GLYPHS,
  LOGO_STRIPES,
} from '../../characters/stari/logoPaths';
import {blink, breathe, shade, tint} from '../../characters/shared';

// ---------------------------------------------------------------- palet
const BG = '#0E1B2C';
const BG_SOFT = '#14253B';
const INK = '#F4F1EA';
const INK_SOFT = 'rgba(244,241,234,0.66)';
const RIM = '#FFD08A';
const EYE = '#24173B';
const FONT = 'Inter, "Inter Display", system-ui, sans-serif';
const LIME = LOGO_COLORS.lime;
const LAV = LOGO_COLORS.lavender;

// ---------------------------------------------------------------- renk yardımcıları
const hex2 = (h: string) => {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (c: number[]) =>
  '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a: string, b: string, t: number) => {
  const A = hex2(a);
  const B = hex2(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};
/** Işık kısılması: doygunluğu düşür + koyulaştır + hafif soğut (üzüntü / dinleme). */
const dimmed = (c: string, dim: number) => {
  if (dim <= 0) return c;
  const [r, g, b] = hex2(c);
  const l = 0.3 * r + 0.59 * g + 0.11 * b;
  const grey = toHex([l * 0.92, l * 0.95, l * 1.04]);
  return mix(mix(c, grey, dim * 0.75), '#3A4A66', dim * 0.32);
};
type Tone = {base: string; dark: string; light: string};
const toneOf = (c: string, dim: number, glow: number): Tone => {
  const base = mix(dimmed(c, dim), '#FFFFFF', glow * 0.06);
  return {base, dark: shade(base, 0.2), light: mix(tint(base, 0.3), RIM, 0.45 * (1 - dim))};
};

// ---------------------------------------------------------------- geometri (logo birimi)
const STEM = LOGO_GLYPHS.I1; // 100.5 x 224 dikdörtgen gövde
const STEM_ROOT = {x: STEM.bbox.x + STEM.bbox.w / 2, y: STEM.bbox.y + STEM.bbox.h};
const STEM_S = 0.9; // gövde: İ gövdesi, düzgün ölçek (oran 1:2.23 korunur)
const STEM_H = STEM.bbox.h * STEM_S;
const DOT = LOGO_DOTS.I1;
const DOT_D = `M${DOT.cx - DOT.r} ${DOT.cy}A${DOT.r} ${DOT.r} 0 1 0 ${DOT.cx + DOT.r} ${DOT.cy}A${DOT.r} ${DOT.r} 0 1 0 ${DOT.cx - DOT.r} ${DOT.cy}Z`;
const HEAD_R = 54; // baş yarıçapı; İ noktası x2.39 (gövde genişliğinden biraz büyük → sevimli oran)
const HEAD_S = HEAD_R / DOT.r;
const NECK_GAP = 20; // logodaki nokta-gövde boşluğu (24.6 → gövde ölçeğinde ~22) hafif sıkılaştırılır
const HAT = LOGO_GLYPHS.A;
const HAT_S = 0.72; // baret genişliği ≈ 1.8 × baş
const HAT_CONTACT = {x: 579, y: 276}; // A koordinatında: tepe noktasının (580.4) tam altı, yatay çizgi hizası = başın tepesi
const HAT_CLIP_Y = 269.3; // yatay çizginin üst kenarı: başın bu çizgiden yukarısı baretin içinde kalır
export const IP_NEUTRAL_H = STEM_H + NECK_GAP + 2 * HEAD_R + (HAT_CONTACT.y - HAT.bbox.y) * HAT_S;
/** Nötr pozda kök noktaları (px): gövde = ayak, baş = boyun, baret = başın tepesi; head = baş merkezi. */
export const ipAnchors = (x: number, y: number, height: number) => {
  const k = height / IP_NEUTRAL_H;
  const neck = y - k * (STEM_H + NECK_GAP);
  return {feet: {x, y}, neck: {x, y: neck}, head: {x, y: neck - k * HEAD_R}, hat: {x, y: neck - k * 2 * HEAD_R}};
};

// ---------------------------------------------------------------- tonlu parça (cel gölge + rim)
// Silüet aynen korunur: gölge ve kenar ışığı yalnızca şeklin İÇİNE kırpılır.
const Toned: React.FC<{
  d: string;
  tone: Tone;
  shadeOff: [number, number]; // ışığa doğru vektör: buradan uzak kenarlar gölgede
  rimOff: [number, number]; // ışığa bakan kenarlarda ince bant
  transform?: string;
}> = ({d, tone, shadeOff, rimOff, transform}) => {
  const id = useId().replace(/:/g, '');
  return (
    <g transform={transform}>
      <defs>
        <clipPath id={`${id}c`}>
          <path d={d} clipRule="evenodd" />
        </clipPath>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-4000} y={-4000} width={8000} height={8000}>
          <path d={d} fill="#fff" fillRule="evenodd" />
          <path d={d} fill="#000" fillRule="evenodd" transform={`translate(${-rimOff[0]} ${-rimOff[1]})`} />
        </mask>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <path d={d} fill={tone.dark} fillRule="evenodd" />
        <path d={d} fill={tone.base} fillRule="evenodd" transform={`translate(${shadeOff[0]} ${shadeOff[1]})`} />
        <path d={d} fill={tone.light} fillRule="evenodd" mask={`url(#${id}m)`} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- duygu durumu
export type IPersonState = {
  lean: number; // gövde eğimi (derece, ayak tabanından)
  stretch: number; // gövde dikey ölçek (1 = nötr)
  hop: number; // yerden yükselme (birim)
  headLift: number; // boyun boşluğu değişimi
  headTilt: number; // baş eğimi (derece, boyundan)
  headDx: number; // baş öne/yana kayma
  hatLift: number; // baret başın üstünden kalkma (+) / gözlere inme (-)
  hatTilt: number; // baret eğimi (derece, başın tepesinden)
  eye: 'dot' | 'happy';
  eyeScale: number;
  squint: number; // 0 açık … 1 kapalı
  lid: number; // 0..1 üzgün göz kapağı (dış köşe aşağı eğik kesik)
  eyeAsym: number; // sağ göz büyüklük farkı (merak: "kaş kaldırma")
  lookX: number;
  lookY: number;
  glow: number; // 0..1 parlama
  dim: number; // 0..1 ışık kısılması
  cue: 'none' | 'confetti' | 'spikes' | 'listen';
};

export const NEUTRAL: IPersonState = {
  lean: 0, stretch: 1, hop: 0,
  headLift: 0, headTilt: 0, headDx: 0,
  hatLift: 0, hatTilt: 0,
  eye: 'dot', eyeScale: 1, squint: 0, lid: 0, eyeAsym: 0, lookX: 0.12, lookY: 0,
  glow: 0.3, dim: 0, cue: 'none',
};

export const EMOTIONS: Record<'merak' | 'mutluluk' | 'urkme' | 'uzuntu' | 'dinleme', IPersonState> = {
  // yana eğik, parçalar öne açık
  merak: {...NEUTRAL, lean: 7, headTilt: 16, headDx: 10, hatLift: 8, hatTilt: -6, eyeScale: 1.1, eyeAsym: 0.24, lookX: 0.85, lookY: -0.45, glow: 0.4},
  // dalga gibi açılma, parlama
  mutluluk: {...NEUTRAL, hop: 22, stretch: 1.04, headLift: 8, headTilt: -7, hatLift: 16, hatTilt: -13, eye: 'happy', glow: 1, cue: 'confetti'},
  // kirpi gibi dikilme, yukarı fırlama
  urkme: {...NEUTRAL, hop: 26, stretch: 1.07, headLift: 22, headTilt: 2, hatLift: 54, hatTilt: 16, eyeScale: 1.5, lookX: 0, lookY: -0.15, glow: 0.35, cue: 'spikes'},
  // parçalar sarkar, ışık kısılır
  uzuntu: {...NEUTRAL, lean: -3, stretch: 0.95, headLift: -15, headTilt: -7, headDx: -5, hatLift: -24, hatTilt: -8, eyeScale: 1, lid: 0.36, lookX: -0.2, lookY: 0.95, glow: 0, dim: 0.5},
  // ışık kısık, gözler kısık, hareketsiz
  dinleme: {...NEUTRAL, lean: -3, headTilt: -9, hatTilt: -9, squint: 0.62, lookX: -0.6, lookY: 0.1, glow: 0.12, dim: 0.22, cue: 'listen'},
};

// ---------------------------------------------------------------- karakter
export const IPerson: React.FC<{
  x: number; // ayak tabanının ortası (px)
  y: number;
  height: number; // nötr boy (px)
  state?: IPersonState;
  seed?: number;
  flip?: boolean;
}> = ({x, y, height, state = NEUTRAL, seed = 0, flip = false}) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, '');
  const s = state;
  const k = height / IP_NEUTRAL_H;
  const br = breathe(frame, seed);
  const bl = blink(frame, seed);
  const unit = 1 / k; // 1 px'in logo birimi karşılığı (ince detaylar ölçeğe göre)

  const stretch = s.stretch * (1 + 0.006 * br);
  const hop = s.hop + 1.2 * br;
  const stemTop = -STEM_H * stretch;
  const neckY = stemTop - NECK_GAP - s.headLift;

  const bodyTone = toneOf(LAV, s.dim, s.glow);
  const headTone = toneOf(LAV, s.dim, s.glow);
  const hatTone = toneOf(LIME, s.dim, s.glow);

  // baret dönüşümü (baş grubunun koordinatında; baş merkezi = (0, -HEAD_R))
  const hatT = `translate(0 ${-2 * HEAD_R - s.hatLift}) rotate(${s.hatTilt}) scale(${HAT_S}) translate(${-HAT_CONTACT.x} ${-HAT_CONTACT.y})`;

  // gözler (baş merkezine göre)
  const eyeR0 = 9.5 * s.eyeScale;
  const eyeY = -HEAD_R + 5 + s.lookY * 6;
  const eyeX = s.lookX * 7;
  const close = Math.max(s.squint, bl);
  const glowC = s.eye === 'happy' ? mix(LIME, '#FFFFFF', 0.25) : mix(LAV, '#FFFFFF', 0.3);

  const eyes = [-19, 19].map((ex, i) => {
    const cx = ex + eyeX;
    const eyeR = eyeR0 * (i === 1 ? 1 + s.eyeAsym : 1 - s.eyeAsym * 0.25);
    if (s.eye === 'happy') {
      const w = eyeR * 1.05;
      return (
        <path key={i} d={`M${cx - w} ${eyeY + 3}Q${cx} ${eyeY - w * 1.25} ${cx + w} ${eyeY + 3}`}
          fill="none" stroke={EYE} strokeWidth={6.2} strokeLinecap="round" />
      );
    }
    const ry = eyeR * Math.max(0.13, 1 - close);
    return (
      <g key={i}>
        <ellipse cx={cx} cy={eyeY} rx={eyeR} ry={ry} fill={EYE} />
        {close < 0.45 && <circle cx={cx + eyeR * 0.34} cy={eyeY - ry * 0.36} r={eyeR * 0.3} fill="#FFFFFF" opacity={0.92} />}
        {s.lid > 0 && (
          // üzgün kapak: başın ana tonunda kesik, dış köşe aşağıda
          <rect x={-eyeR * 1.5} y={-eyeR * 1.8} width={eyeR * 3} height={eyeR * 1.8 - eyeR * (1 - 2 * s.lid)}
            fill={headTone.base} transform={`translate(${cx} ${eyeY}) rotate(${i === 0 ? -28 : 28})`} />
        )}
      </g>
    );
  });

  // ipuçları (sahne okunurluğu için, baş merkezine göre)
  let cue: React.ReactNode = null;
  if (s.cue === 'confetti') {
    const dots = [
      {a: -158, r: 104, s: 7, c: LIME}, {a: -128, r: 122, s: 5.5, c: LAV}, {a: -100, r: 132, s: 6.5, c: '#FFFFFF'},
      {a: -62, r: 124, s: 6, c: LAV}, {a: -30, r: 108, s: 7.5, c: LIME}, {a: -8, r: 96, s: 5, c: LAV},
      {a: -180, r: 88, s: 5, c: LAV},
    ];
    cue = dots.map((d, i) => (
      <circle key={i} cx={Math.cos((d.a * Math.PI) / 180) * d.r} cy={-HEAD_R + Math.sin((d.a * Math.PI) / 180) * d.r}
        r={d.s * Math.max(1, unit * 0.9)} fill={d.c} opacity={0.95} />
    ));
  } else if (s.cue === 'spikes') {
    const angs = [-172, -148, -124, -56, -32, -8];
    cue = angs.map((a, i) => {
      const c = Math.cos((a * Math.PI) / 180);
      const sn = Math.sin((a * Math.PI) / 180);
      return (
        <line key={i} x1={c * 74} y1={-HEAD_R + sn * 74} x2={c * 100} y2={-HEAD_R + sn * 100}
          stroke={i % 2 ? LIME : INK} strokeWidth={Math.max(6, unit * 2.2)} strokeLinecap="round" />
      );
    });
  } else if (s.cue === 'listen') {
    cue = [0, 1, 2].map((i) => {
      const r = 26 + i * 18;
      const cx = -150;
      const a = (34 * Math.PI) / 180;
      return (
        <path key={i} d={`M${cx + Math.cos(-a) * r} ${-HEAD_R + Math.sin(-a) * r}A${r} ${r} 0 0 1 ${cx + Math.cos(a) * r} ${-HEAD_R + Math.sin(a) * r}`}
          fill="none" stroke={INK} strokeOpacity={0.5 - i * 0.13} strokeWidth={Math.max(4.5, unit * 2)} strokeLinecap="round" />
      );
    });
  }

  const headCenterBody = {x: s.headDx, y: neckY - HEAD_R};
  const shadowW = 74 * (1 - Math.min(0.45, hop / 110));

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
      <defs>
        <radialGradient id={`${id}glow`}>
          <stop offset="0%" stopColor={glowC} stopOpacity={0.55} />
          <stop offset="55%" stopColor={glowC} stopOpacity={0.16} />
          <stop offset="100%" stopColor={glowC} stopOpacity={0} />
        </radialGradient>
        {/* baş, baretin yatay çizgisinin üstünde kalan kısmı göstermez (baretin içi) */}
        <clipPath id={`${id}hc`}>
          <rect transform={hatT} x={-4000} y={HAT_CLIP_Y} width={8000} height={8000} />
        </clipPath>
      </defs>

      {/* yer gölgesi */}
      <ellipse cx={0} cy={0} rx={shadowW} ry={11} fill="#050B14" opacity={0.55} />

      {/* parlama */}
      {s.glow > 0.02 && (
        <g transform={`translate(0 ${-hop}) rotate(${s.lean})`}>
          <circle cx={headCenterBody.x} cy={headCenterBody.y - 20} r={170 + 60 * s.glow} fill={`url(#${id}glow)`} opacity={s.glow} />
        </g>
      )}

      <g transform={`translate(0 ${-hop}) rotate(${s.lean})`}>
        {/* gövde = İ gövdesi */}
        <Toned
          d={STEM.d}
          tone={bodyTone}
          transform={`scale(${STEM_S} ${STEM_S * stretch}) translate(${-STEM_ROOT.x} ${-STEM_ROOT.y})`}
          shadeOff={[30, 0]}
          rimOff={[Math.max(4, unit * 1.6) / STEM_S, 0]}
        />
        {/* baş + gözler + baret (boyundan döner) */}
        <g transform={`translate(${s.headDx} ${neckY}) rotate(${s.headTilt})`}>
          <g clipPath={`url(#${id}hc)`}>
            <Toned
              d={DOT_D}
              tone={headTone}
              transform={`translate(0 ${-HEAD_R}) scale(${HEAD_S}) translate(${-DOT.cx} ${-DOT.cy})`}
              shadeOff={[5.5, -4.5]}
              rimOff={[Math.max(1.6, (unit * 1.5) / HEAD_S), -Math.max(1, (unit * 0.8) / HEAD_S)]}
            />
            {eyes}
          </g>
          {/* baret = A harfi */}
          <Toned
            d={HAT.d}
            tone={hatTone}
            transform={hatT}
            shadeOff={[7, -2]}
            rimOff={[Math.max(5, (unit * 1.8) / HAT_S), -Math.max(2, (unit * 0.8) / HAT_S)]}
          />
          {cue}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- logo parçaları (kaynak)
export const PARTS_VB = {x: 30, y: 50, w: 940, h: 580};
const LogoParts: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const vb = PARTS_VB;
  const sc = w / vb.w;
  const used = new Set(['A', 'I1']);
  const id = useId().replace(/:/g, '');
  return (
    <g transform={`translate(${x} ${y}) scale(${sc}) translate(${-vb.x} ${-vb.y})`}>
      <defs>
        <clipPath id={`${id}lc`}>
          <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} rx={22} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}lc)`}>
      <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="#020202" />
      <g opacity={0.32}>
        {LOGO_STRIPES.map((st, i) => (
          <rect key={i} x={st.x} y={vb.y} width={st.w} height={Math.min(st.bottom, vb.y + vb.h) - vb.y} fill={st.color} />
        ))}
      </g>
      {GLYPH_ORDER.map((gid) => {
        const g = LOGO_GLYPHS[gid];
        return (
          <path key={gid} d={g.d} fillRule="evenodd" fill={LOGO_COLORS[g.color]} opacity={used.has(gid) ? 1 : 0.2} />
        );
      })}
      <circle cx={LOGO_DOTS.I1.cx} cy={LOGO_DOTS.I1.cy} r={LOGO_DOTS.I1.r} fill={LAV} />
      <circle cx={LOGO_DOTS.I2.cx} cy={LOGO_DOTS.I2.cy} r={LOGO_DOTS.I2.r} fill={LAV} opacity={0.2} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- konsept sayfası
const T: React.FC<{x: number; y: number; size: number; weight?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({
  x, y, size, weight = 500, fill = INK, anchor = 'start', children,
}) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} fontFamily={FONT}>
    {children}
  </text>
);

const PanelStripes: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => {
  // logodaki piyano-tuşu şerit motifi, çok soluk (sahne zemini)
  const bars = LOGO_STRIPES.map((st) => ({x: st.x / 1000, w: st.w / 1000, white: st.kind === 'white'}));
  return (
    <g opacity={0.5}>
      {bars.map((b, i) => (
        <rect key={i} x={x + b.x * w} y={y} width={Math.max(2, b.w * w)} height={h} fill={b.white ? '#2A3D58' : '#1B2E47'} />
      ))}
    </g>
  );
};

const EMO_ROW: {key: keyof typeof EMOTIONS; name: string; desc: [string, string]; seed: number}[] = [
  {key: 'merak', name: 'Merak', desc: ['yana eğik, öne uzanır,', 'baret hafif kalkar'], seed: 1},
  {key: 'mutluluk', name: 'Mutluluk', desc: ['zıplar, gözler kavis,', 'parlar, baret havalanır'], seed: 2},
  {key: 'urkme', name: 'Ürkme', desc: ['dikilir, baş fırlar,', 'baret uçar'], seed: 3},
  {key: 'uzuntu', name: 'Üzüntü', desc: ['baş sarkar, baret gözüne', 'iner, ışık kısılır'], seed: 4},
  {key: 'dinleme', name: 'Dinleme', desc: ['gözler kısık, ışık kısık,', 'hareketsiz'], seed: 5},
];

export const IPersonConcept: React.FC = () => {
  const W = 1600;
  const H = 1000;
  const emo = {x: 584, y: 132, w: 976, h: 520};
  const colW = emo.w / 5;
  const tiny = {x: 584, y: 676, w: 520, h: 284};
  const parts = {x: 1128, y: 676, w: 432, h: 284};
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* başlık */}
        <T x={48} y={66} size={34} weight={800}>Stari — Konsept 2: “İ figürü + A”</T>
        <T x={48} y={100} size={18} fill={INK_SOFT}>
          Baş = İ noktası · Gövde = İ gövdesi · Baret/çatı = A harfi. Üç parça da izlenmiş logo silüeti; yalnızca kökten döner ve ölçeklenir.
        </T>

        {/* büyük nötr */}
        <rect x={40} y={132} width={520} height={828} rx={22} fill={BG_SOFT} />
        <PanelStripes x={40} y={132} w={520} h={828} />
        <IPerson x={300} y={850} height={620} seed={0} />
        {(() => {
          const an = ipAnchors(300, 850, 620);
          const rows = [
            {p: an.hat, t: 'baret kökü', y: an.hat.y},
            {p: an.neck, t: 'boyun kökü', y: an.neck.y},
            {p: an.feet, t: 'gövde kökü', y: an.feet.y - 14},
          ];
          return rows.map((r, i) => (
            <g key={i} opacity={0.9}>
              <circle cx={r.p.x} cy={r.p.y} r={6} fill="none" stroke={RIM} strokeWidth={2} />
              <circle cx={r.p.x} cy={r.p.y} r={2} fill={RIM} />
              <line x1={r.p.x + 8} y1={r.p.y} x2={448} y2={r.y} stroke={RIM} strokeWidth={1.2} strokeDasharray="3 4" strokeOpacity={0.7} />
              <T x={454} y={r.y + 5} size={13.5} fill={RIM}>{r.t}</T>
            </g>
          ));
        })()}
        <T x={300} y={906} size={28} weight={800} anchor="middle">Nötr</T>
        <T x={300} y={936} size={16} fill={INK_SOFT} anchor="middle">büyük boy · 620 px</T>

        {/* duygular */}
        <rect x={emo.x} y={emo.y} width={emo.w} height={emo.h} rx={22} fill={BG_SOFT} />
        {EMO_ROW.map((e, i) => {
          const cx = emo.x + colW * (i + 0.5);
          return (
            <g key={e.key}>
              {i > 0 && <line x1={emo.x + colW * i} y1={emo.y + 24} x2={emo.x + colW * i} y2={emo.y + emo.h - 24} stroke="#22344E" strokeWidth={2} />}
              <IPerson x={cx} y={emo.y + 392} height={250} state={EMOTIONS[e.key]} seed={e.seed} />
              <T x={cx} y={emo.y + 440} size={25} weight={800} anchor="middle">{e.name}</T>
              <T x={cx} y={emo.y + 468} size={14.5} fill={INK_SOFT} anchor="middle">{e.desc[0]}</T>
              <T x={cx} y={emo.y + 488} size={14.5} fill={INK_SOFT} anchor="middle">{e.desc[1]}</T>
            </g>
          );
        })}

        {/* 120 px okunurluk */}
        <rect x={tiny.x} y={tiny.y} width={tiny.w} height={tiny.h} rx={22} fill={BG_SOFT} />
        <T x={tiny.x + 24} y={tiny.y + 40} size={20} weight={800}>120 px okunurluk testi</T>
        <T x={tiny.x + 24} y={tiny.y + 64} size={14.5} fill={INK_SOFT}>dikey videoda köşe maskotu boyu</T>
        {(() => {
          const base = tiny.y + 236;
          const items: {st: IPersonState; label: string}[] = [
            {st: NEUTRAL, label: 'nötr'},
            {st: EMOTIONS.mutluluk, label: 'mutlu'},
            {st: EMOTIONS.urkme, label: 'ürkme'},
            {st: EMOTIONS.uzuntu, label: 'üzgün'},
          ];
          return (
            <g>
              {/* cetvel */}
              <line x1={tiny.x + 44} y1={base} x2={tiny.x + 44} y2={base - 120} stroke={RIM} strokeWidth={2} />
              <line x1={tiny.x + 36} y1={base} x2={tiny.x + 52} y2={base} stroke={RIM} strokeWidth={2} />
              <line x1={tiny.x + 36} y1={base - 120} x2={tiny.x + 52} y2={base - 120} stroke={RIM} strokeWidth={2} />
              <T x={tiny.x + 58} y={base - 56} size={13} fill={RIM}>120</T>
              {items.map((it, i) => (
                <g key={i}>
                  <IPerson x={tiny.x + 150 + i * 98} y={base} height={120} state={it.st} seed={i + 1} />
                  <T x={tiny.x + 150 + i * 98} y={base + 30} size={14} fill={INK_SOFT} anchor="middle">{it.label}</T>
                </g>
              ))}
            </g>
          );
        })()}

        {/* logodan parçalar */}
        <rect x={parts.x} y={parts.y} width={parts.w} height={parts.h} rx={22} fill={BG_SOFT} />
        <T x={parts.x + 24} y={parts.y + 40} size={20} weight={800}>Logodan alınan parçalar</T>
        <LogoParts x={parts.x + 24} y={parts.y + 60} w={262} />
        {(() => {
          const sc = 262 / PARTS_VB.w;
          const px = (lx: number) => parts.x + 24 + (lx - PARTS_VB.x) * sc;
          const py = (ly: number) => parts.y + 60 + (ly - PARTS_VB.y) * sc;
          const lab = parts.x + 310;
          const rows = [
            {from: {x: 690, y: 230}, y: parts.y + 104, t1: 'A harfi', t2: '→ baret / çatı', c: LIME},
            {from: {x: 216, y: 338}, y: parts.y + 166, t1: 'İ noktası', t2: '→ baş (x2,4)', c: LAV},
            {from: {x: 243, y: 520}, y: parts.y + 228, t1: 'İ gövdesi', t2: '→ gövde (x0,9)', c: LAV},
          ];
          return rows.map((r, i) => (
            <g key={i}>
              <polyline points={`${px(r.from.x)},${py(r.from.y)} ${lab - 12},${r.y - 7}`} fill="none" stroke={r.c} strokeWidth={1.5} strokeOpacity={0.75} />
              <circle cx={px(r.from.x)} cy={py(r.from.y)} r={3.2} fill={r.c} />
              <T x={lab} y={r.y - 2} size={16} weight={800} fill={r.c}>{r.t1}</T>
              <T x={lab} y={r.y + 18} size={14} fill={INK_SOFT}>{r.t2}</T>
            </g>
          ));
        })()}
      </svg>
    </AbsoluteFill>
  );
};
