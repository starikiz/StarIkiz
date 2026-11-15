// Stari — Konsept 3: «Şerit Yıldız» (yalnızca Stari ajanı düzenler).
// Logodan ESİNLENEN özgün tasarım (logonun harfi değil):
//   · 5 ışınlı yıldız; her ışının uç açısı = logodaki A'nın tepe açısı (60.5°, LOGO_GEOMETRY.A.apexAngleDeg)
//   · her ışın sırtından ikiye bölünmüş «ikiz» yüzey: STAR yeşili + İKİZ lilası (ölçülen renkler)
//   · yüz = logo penceresi: siyah zemin + logodaki şeritlerin renk/genişlik/kademe ritmi (LOGO_STRIPES)
//   · gözler = İ noktaları (iki basit lila nokta); ışın sırtında logodaki ince beyaz şerit
// Parçalar (rehber §5.3/§5.7): her ışın merkezden başlayan ayrı poligon; yalnızca kökten (merkez)
// döner ve ölçeklenir, bükülmez. Duygu dili (§5.5): spread · curl · droop · jitter · glow · tilt + renk.
// Render: npx remotion still src/dev/stari-concepts/stripe-star-entry.tsx Concept out.png --frame=20
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LOGO_COLORS, LOGO_DOTS, LOGO_GEOMETRY, LOGO_GLYPHS, LOGO_STRIPES} from '../../characters/stari/logoPaths';
import {blink, breathe, seeded, shade, tint} from '../../characters/shared';
import {theme} from '../../theme';

// ---------------------------------------------------------------------------
// Geometri (yerel birim: yıldız merkezi 0,0 · ışın ucu yarıçapı R = 100 · y aşağı)
// ---------------------------------------------------------------------------
type P = {x: number; y: number};
const D2R = Math.PI / 180;
const R = 100;
const ALPHA = LOGO_GEOMETRY.A.apexAngleDeg; // 60.5° — ışın ucu açısı
// iç (vadi) yarıçapı: uç açısı α olan 5 ışınlı yıldız → r/R = sin(α/2) / sin(36° + α/2) ≈ 0.55
const RIN = (R * Math.sin((ALPHA / 2) * D2R)) / Math.sin((36 + ALPHA / 2) * D2R);
const VX = RIN * Math.sin(36 * D2R); // sağ vadi (yukarı bakan ışının yerel koordinatında)
const VY = -RIN * Math.cos(36 * D2R);
export const STAR_H = R * (1 + Math.cos(36 * D2R)); // nötr duruş yüksekliği ≈ 180.9 birim
const TR = 6; // uç yuvarlatma (Art Deco sivriliği korunur, yumuşak biter)
const EL = Math.hypot(VX, VY + R);
const PX = (TR * VX) / EL; // uca yakın kenar noktası
const PY = -R + (TR * (VY + R)) / EL;
const MY = (PY - R) / 2; // yuvarlak ucun eksen üzerindeki noktası (de Casteljau t=0.5)
const f2 = (n: number) => n.toFixed(2);

// yukarı bakan tek ışın (kök = merkez). İki yüzeye sırt çizgisinden bölünür.
const RAY_FULL = `M0 0 L${f2(-VX)} ${f2(VY)} L${f2(-PX)} ${f2(PY)} Q0 ${-R} ${f2(PX)} ${f2(PY)} L${f2(VX)} ${f2(VY)} Z`;
const FACET_R = `M0 0 L${f2(VX)} ${f2(VY)} L${f2(PX)} ${f2(PY)} Q${f2(PX / 2)} ${f2(MY)} 0 ${f2(MY)} Z`;
const FACET_L = `M0 0 L${f2(-VX)} ${f2(VY)} L${f2(-PX)} ${f2(PY)} Q${f2(-PX / 2)} ${f2(MY)} 0 ${f2(MY)} Z`;
// kenar normali (sağ kenar, dışa doğru) — kenar ışığı yönü için
const EDX = (PX - VX) / Math.hypot(PX - VX, PY - VY);
const EDY = (PY - VY) / Math.hypot(PX - VX, PY - VY);
const NR: P = {x: -EDY, y: EDX};

// ray içi şeritler (logodaki dikey şerit motifi; ışının eksenine paralel → yukarı ışında dikey)
const edgeXAt = (y: number) => ((y + R) * VX) / (VY + R); // ışın kenarının y'deki yarı genişliği
const flute = (x: number, w: number, y0: number, margin: number) => {
  const yEnd = -R + ((Math.abs(x) + w / 2 + margin) * (VY + R)) / VX; // kenara 'margin' kala biter
  return {x: x - w / 2, y: yEnd, w, h: y0 - yEnd, width: w, height: y0 - yEnd};
};

// yüz plakası: ucu aşağı beşgen (vadilerle aynı açılar), köşeler yuvarlatılmış
const FACE_RHO = 42;
const facePts: P[] = [0, 1, 2, 3, 4].map((j) => {
  const a = (-54 + 72 * j) * D2R;
  return {x: FACE_RHO * Math.cos(a), y: FACE_RHO * Math.sin(a)};
});
const roundedPoly = (pts: P[], rc: number) => {
  let d = '';
  pts.forEach((v, i) => {
    const p = pts[(i + pts.length - 1) % pts.length];
    const n = pts[(i + 1) % pts.length];
    const lp = Math.hypot(p.x - v.x, p.y - v.y);
    const ln = Math.hypot(n.x - v.x, n.y - v.y);
    const a = {x: v.x + ((p.x - v.x) * rc) / lp, y: v.y + ((p.y - v.y) * rc) / lp};
    const b = {x: v.x + ((n.x - v.x) * rc) / ln, y: v.y + ((n.y - v.y) * rc) / ln};
    d += `${i === 0 ? 'M' : 'L'}${f2(a.x)} ${f2(a.y)} Q${f2(v.x)} ${f2(v.y)} ${f2(b.x)} ${f2(b.y)} `;
  });
  return d + 'Z';
};
const FACE_D = roundedPoly(facePts, 11);
const HUB_D = roundedPoly(
  [0, 1, 2, 3, 4].map((j) => {
    const a = (-54 + 72 * j) * D2R;
    return {x: RIN * 0.86 * Math.cos(a), y: RIN * 0.86 * Math.sin(a)};
  }),
  1,
);

// gözler = İ noktaları (iki basit lila nokta)
const EYE_X = 16;
const EYE_Y = 0;
const EYE_R = 9;
// yüz şeritleri: logodaki şeritlerin renkleri, genişlik oranları (ince beyaz / geniş gri) ve kademeli
// bitişleri (piyano tuşu) — gözlerin dışında, merkez temiz kalacak şekilde yeniden dizildi.
// (Birebir eşleme denendi: şeritler gözlerin içinden geçip «ip» gibi duruyordu.)
type FaceStripe = {x: number; w: number; bottom: number; color: string; kind: 'white' | 'grey'};
const FACE_STRIPES: FaceStripe[] = [
  {x: -34.6, w: 1.3, bottom: 15, color: LOGO_STRIPES[0].color, kind: 'white'},
  {x: -31.8, w: 5.4, bottom: 27, color: LOGO_STRIPES[1].color, kind: 'grey'},
  {x: 26.6, w: 5.0, bottom: 33, color: LOGO_STRIPES[5].color, kind: 'grey'},
  {x: 33.2, w: 1.3, bottom: 9, color: LOGO_STRIPES[6].color, kind: 'white'},
];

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
const FACE_BG = '#050608'; // logo zemini #020202, çok az kaldırılmış
const RIM = '#FFD08A';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const wrap180 = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
const rotP = (p: P, deg: number): P => {
  const a = deg * D2R;
  return {x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a)};
};

// ---------------------------------------------------------------------------
// Duygu dili (rehber §5.5)
// ---------------------------------------------------------------------------
export type EyeShape = 'dot' | 'happy' | 'wide' | 'sad' | 'narrow';
export type Emo = {
  tilt: number; // gövde eğimi (derece, + saat yönü)
  lift: number; // yukarı fırlama (yerel birim)
  sx: number; // ezilme/uzama
  sy: number;
  spread: number; // + kollar/ışınlar yukarı-dışa açılır (derece)
  droop: number; // + ışınlar yerçekimiyle aşağı sarkar (derece)
  curl: number; // bütün ışınların aynı yöne toplu dönüşü (derece)
  len: number; // ışın boyu çarpanı (kökten ölçek)
  width: number; // ışın eni çarpanı (kirpi gibi dikilmede incelir)
  wave: number; // ışın boylarında dalga (mutluluk)
  eyes: EyeShape;
  eyeScale: number;
  lookX: number; // -1..1
  lookY: number;
  glow: number; // 0..1 parıltı
  dim: number; // 0..1 ışık kısma / doygunluk düşürme
  jitter: number; // titreme (yerel birim)
  still?: boolean; // nefes bile yavaş (dinleme)
  marks?: 'curious' | 'sparkle' | 'startle' | 'listen';
};

export const EMO: Record<string, Emo> = {
  notr: {tilt: 0, lift: 0, sx: 1, sy: 1, spread: 0, droop: 0, curl: 0, len: 1, width: 1, wave: 0, eyes: 'dot', eyeScale: 1, lookX: 0.15, lookY: 0, glow: 0.2, dim: 0, jitter: 0},
  merak: {tilt: -11, lift: 4, sx: 1, sy: 1.02, spread: 5, droop: 0, curl: -8, len: 1.02, width: 1, wave: 0, eyes: 'dot', eyeScale: 1.18, lookX: -0.9, lookY: -0.8, glow: 0.3, dim: 0, jitter: 0, marks: 'curious'},
  mutluluk: {tilt: 3, lift: 16, sx: 1, sy: 1.03, spread: 13, droop: 0, curl: 0, len: 1.04, width: 1, wave: 0.07, eyes: 'happy', eyeScale: 1.05, lookX: 0, lookY: 0, glow: 1, dim: 0, jitter: 0, marks: 'sparkle'},
  urkme: {tilt: -2, lift: 32, sx: 0.97, sy: 1.05, spread: 6, droop: 0, curl: 0, len: 1.13, width: 0.85, wave: 0, eyes: 'wide', eyeScale: 1.12, lookX: 0, lookY: -0.2, glow: 0.45, dim: 0, jitter: 1.4, marks: 'startle'},
  uzuntu: {tilt: 4, lift: 0, sx: 1.04, sy: 0.94, spread: 0, droop: 30, curl: 0, len: 0.95, width: 1.02, wave: 0, eyes: 'sad', eyeScale: 1, lookX: 0.1, lookY: 0.9, glow: 0, dim: 0.55, jitter: 0},
  dinleme: {tilt: 8, lift: 0, sx: 1, sy: 0.99, spread: 0, droop: 3, curl: 0, len: 1, width: 1, wave: 0, eyes: 'narrow', eyeScale: 1, lookX: 0.8, lookY: 0.15, glow: 0.05, dim: 0.25, jitter: 0, still: true, marks: 'listen'},
};

// ---------------------------------------------------------------------------
// Karakter
// ---------------------------------------------------------------------------
export type StripeStarLook = {
  facet?: 'twin' | 'mono'; // ikiz (yeşil+lila) ya da tek renk 3 ton
  rayStripes?: 'none' | 'ridge' | 'flutes' | 'keys';
};

type StarProps = {
  uid: string;
  x: number; // zemin noktası (gölge ortası)
  y: number;
  height: number; // nötr duruş yüksekliği (px)
  emo: Emo;
  frame: number;
  seed?: number;
  talk?: number; // 0..1 konuşma nabzı (yüz şeritleri parlar, gövde ~%3 ölçek nabzı)
  rig?: boolean; // dönme kökü + ışın eksenleri
  explode?: number; // parçaları eksenleri boyunca ayır (yalnızca şema için)
  onLight?: boolean; // açık zeminde ince koyu kontur
  shadow?: boolean;
  look?: StripeStarLook;
  tipArc?: boolean; // üst ışının uç açısını göster (şema)
};

export const StripeStar: React.FC<StarProps> = ({
  uid, x, y, height, emo, frame, seed = 0, talk = 0, rig = false, explode = 0, onLight = false, shadow = true, look = {}, tipArc = false,
}) => {
  const facet = look.facet ?? 'twin';
  const rayStripes = look.rayStripes ?? 'ridge';
  const s = height / STAR_H;
  const b = breathe(frame, seed) * (emo.still ? 0.35 : 1);
  const bl = blink(frame, seed);
  const jx = emo.jitter * seeded(frame * 7, seed + 1, 9);
  const jy = emo.jitter * seeded(frame * 5, seed + 2, 11);

  // renkler (ölçülen logo renkleri; üzüntü/dinlemede ışık kısılır)
  const lime = mix(LIME, '#7F8C99', emo.dim * 0.6);
  const lav = mix(LAV, '#8A86A0', emo.dim * 0.5);
  const litC = lime;
  const shdC = facet === 'twin' ? lav : shade(lime, 0.2);
  const hubC = shade(shdC, 0.22);
  const eyeC = mix(LAV, '#9A96B0', emo.dim * 0.5);
  const pulse = 1 + 0.03 * talk + 0.006 * b;

  // ışın dönüş/ölçekleri (yalnızca kökten)
  const rays = [0, 1, 2, 3, 4].map((k) => {
    const theta = -90 + 72 * k;
    const d = wrap180(90 - theta);
    // kollar (1,4) yukarı açılır / aşağı sarkar; ayaklar (2,3) çökerken dışa yayılır; baş ışını yana düşer
    const sd = Math.sin(d * D2R);
    const isLeg = k === 2 || k === 3;
    let delta = -emo.spread * sd + emo.curl - 0.8 * b * sd + (isLeg ? -emo.droop * 0.45 * sd : emo.droop * sd);
    if (k === 0) delta += emo.droop * 0.5;
    const sag = k === 1 || k === 4 ? 1 - emo.droop * 0.003 : 1; // sarkan kollar biraz kısalır (kökten ölçek)
    const len = emo.len * sag * (1 + emo.wave * Math.sin(frame * 0.22 + k * 1.2566 + seed));
    return {k, rot: 72 * k + delta, len, w: emo.width};
  });

  // zemine oturtma: dönüş + eğim + ezilme sonrası en alttaki uç zemine değsin
  const tips = rays.map((r) => {
    const t = rotP({x: 0, y: -R * r.len * pulse}, r.rot);
    return rotP({x: t.x * emo.sx, y: t.y * emo.sy}, emo.tilt);
  });
  const lowest = Math.max(...tips.map((t) => t.y));
  const cx = x + jx * s;
  const cy = y - (lowest + emo.lift + explode * 0.6) * s + jy * s;

  // kenar ışığı: sağ üstten gelen ışığa bakan kenarlar
  const L: P = {x: 0.7071, y: -0.7071};
  const rimFor = (rotDeg: number, side: 1 | -1) => {
    const n = rotP({x: NR.x * side, y: NR.y}, rotDeg + emo.tilt);
    return clamp01((n.x * L.x + n.y * L.y - 0.15) / 0.7);
  };

  // yüz şeritleri (logodan, birebir ritim) — konuşurken parlar
  const faceStripes = FACE_STRIPES.map((st, i) => {
    const bright = st.kind === 'white';
    const sp = talk * (0.55 + 0.45 * Math.abs(seeded(frame * 3 + i * 7, seed + i, 4)));
    const col = bright ? mix(st.color, '#FFFFFF', sp) : mix(st.color, LAV, sp * 0.75);
    return {
      x: st.x,
      w: st.w,
      y: -FACE_RHO,
      h: st.bottom + FACE_RHO + talk * 7 * Math.abs(seeded(frame * 2 + i * 5, seed + i, 5)),
      col,
      op: bright ? 0.5 + 0.45 * talk : 1 - emo.dim * 0.3,
    };
  });

  const ex = (k: number) => {
    if (!explode) return undefined;
    const a = (-90 + 72 * k) * D2R;
    return `translate(${f2(Math.cos(a) * explode)} ${f2(Math.sin(a) * explode)})`;
  };

  // ışın çizim sırası: ayaklar → kollar → baş (kollar açılınca başın altında kalır)
  const order = [2, 3, 1, 4, 0];

  const lookDX = emo.lookX * 3.2;
  const lookDY = emo.lookY * 2.6;

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-gLit`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tint(litC, 0.22)} />
          <stop offset="0.55" stopColor={litC} />
          <stop offset="1" stopColor={shade(litC, 0.1)} />
        </linearGradient>
        <linearGradient id={`${uid}-gShd`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tint(shdC, 0.08)} />
          <stop offset="0.55" stopColor={shdC} />
          <stop offset="1" stopColor={shade(shdC, 0.18)} />
        </linearGradient>
        <radialGradient id={`${uid}-halo`}>
          <stop offset="0" stopColor={mix(LIME, '#FFFFFF', 0.3)} stopOpacity="0.85" />
          <stop offset="0.45" stopColor={LIME} stopOpacity="0.28" />
          <stop offset="1" stopColor={LIME} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}-face`}>
          <path d={FACE_D} />
        </clipPath>
      </defs>

      {shadow && (
        <ellipse cx={x} cy={y + 2} rx={0.62 * R * s * (1 - emo.lift / 140)} ry={0.075 * R * s * (1 - emo.lift / 140)} fill="#000" opacity={0.33 * (1 - emo.lift / 110)} />
      )}

      <g transform={`translate(${f2(cx)} ${f2(cy)}) scale(${f2(s * pulse)})`}>
        {/* parıltı */}
        {emo.glow + talk > 0.02 && <circle cx={0} cy={0} r={R * 1.65} fill={`url(#${uid}-halo)`} opacity={clamp01(emo.glow * 0.6 + talk * 0.35)} />}

        <g transform={`rotate(${f2(emo.tilt)}) scale(${f2(emo.sx)} ${f2(emo.sy)})`}>
          {/* göbek (ışınlar dönünce aradaki boşlukta zemin görünmesin) */}
          {!explode && <path d={HUB_D} fill={hubC} />}

          {order.map((k) => {
            const r = rays[k];
            const rimR = rimFor(r.rot, 1);
            const rimL = rimFor(r.rot, -1);
            return (
              <g key={k} transform={ex(k)}>
                <g transform={`rotate(${f2(r.rot)}) scale(${f2(r.w)} ${f2(r.len)})`}>
                  {onLight && <path d={RAY_FULL} fill="none" stroke={shade(LIME, 0.55)} strokeWidth={2.6} strokeLinejoin="round" opacity={0.85} />}
                  <path d={FACET_L} fill={`url(#${uid}-gShd)`} />
                  <path d={FACET_R} fill={`url(#${uid}-gLit)`} />
                  {rayStripes === 'ridge' && (
                    <polygon points={`-1.1,-8 1.1,-8 0.35,${f2(MY + 4)} -0.35,${f2(MY + 4)}`} fill="#FAFBF6" opacity={0.75} />
                  )}
                  {rayStripes === 'keys' && (
                    <>
                      <rect {...flute(-15, 7, -36, 4)} rx={3.5} fill={tint(shdC, 0.14)} opacity={0.55} />
                      <rect {...flute(15, 7, -36, 4)} rx={3.5} fill={shade(litC, 0.07)} opacity={0.7} />
                      <polygon points={`-1.15,-8 1.15,-8 0.35,${f2(MY + 4)} -0.35,${f2(MY + 4)}`} fill="#FAFBF6" opacity={0.8} />
                    </>
                  )}
                  {rayStripes === 'flutes' &&
                    [
                      {...flute(-12, 2.2, -30, 2.2), c: shade(shdC, 0.16)},
                      {...flute(-21.5, 1.6, -30, 2.2), c: shade(shdC, 0.12)},
                      {...flute(12, 2.2, -30, 2.2), c: shade(litC, 0.12)},
                      {...flute(21.5, 1.6, -30, 2.2), c: shade(litC, 0.09)},
                    ].map((fl, i) => <rect key={i} x={fl.x} y={fl.y} width={fl.w} height={fl.h} rx={fl.w / 2} fill={fl.c} />)}
                  {/* kenar ışığı (ince bant, ışığa bakan kenarda) */}
                  {[{side: 1 as const, a: rimR}, {side: -1 as const, a: rimL}].map(
                    (e) =>
                      e.a > 0.02 && (
                        <polygon
                          key={e.side}
                          points={[
                            {x: VX + (PX - VX) * 0.12, y: VY + (PY - VY) * 0.12},
                            {x: PX, y: PY},
                            {x: PX - NR.x * 2.2, y: PY - NR.y * 2.2},
                            {x: VX + (PX - VX) * 0.12 - NR.x * 0.6, y: VY + (PY - VY) * 0.12 - NR.y * 0.6},
                          ]
                            .map((p) => `${f2(p.x * e.side)},${f2(p.y)}`)
                            .join(' ')}
                          fill={RIM}
                          opacity={0.85 * e.a * (1 - emo.dim * 0.6)}
                        />
                      ),
                  )}
                </g>
                {tipArc && k === 0 && (
                  <g>
                    <path
                      d={`M${f2(Math.cos((90 - ALPHA / 2) * D2R) * 34)} ${f2(-R + Math.sin((90 - ALPHA / 2) * D2R) * 34)} A34 34 0 0 1 ${f2(Math.cos((90 + ALPHA / 2) * D2R) * 34)} ${f2(-R + Math.sin((90 + ALPHA / 2) * D2R) * 34)}`}
                      fill="none"
                      stroke={theme.accent}
                      strokeWidth={3}
                    />
                    <text x={24} y={-R + 8} fill={theme.accent} fontSize={19} fontWeight={800} fontFamily={theme.font}>
                      60.5°
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* yüz plakası = logo penceresi */}
          <path d={FACE_D} fill={FACE_BG} />
          <g clipPath={`url(#${uid}-face)`}>
            {faceStripes.map((st, i) => (
              <rect key={i} x={st.x} y={st.y} width={st.w} height={st.h} fill={st.col} opacity={st.op} />
            ))}
            {/* üst bant (logodaki yarı saydam beyaz bant) */}
            <rect x={-FACE_RHO} y={-FACE_RHO} width={FACE_RHO * 2} height={FACE_RHO - 33.2} fill="#FFFFFF" opacity={0.22 + talk * 0.2} />
          </g>
          <path d={FACE_D} fill="none" stroke={mix(hubC, '#000000', 0.25)} strokeWidth={1.6} />

          {/* gözler (İ noktaları) */}
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${f2(side * EYE_X + lookDX)} ${f2(EYE_Y + lookDY)})`}>
              <Eye shape={emo.eyes} side={side as 1 | -1} r={EYE_R * emo.eyeScale} blink={bl} color={eyeC} glow={talk} />
            </g>
          ))}

          {rig && (
            <g>
              {[0, 1, 2, 3, 4].map((k) => {
                const t = rotP({x: 0, y: -R * rays[k].len}, rays[k].rot);
                return <line key={k} x1={0} y1={0} x2={t.x} y2={t.y} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={0.8} strokeDasharray="2.5 2.5" />;
              })}
              <circle cx={0} cy={0} r={4.2} fill="none" stroke={theme.accent} strokeWidth={1.2} />
              <circle cx={0} cy={0} r={1.4} fill={theme.accent} />
            </g>
          )}
        </g>

        {emo.marks && <Marks kind={emo.marks} frame={frame} seed={seed} />}
      </g>
    </g>
  );
};

// daire, normal n yönündeki kapak kesilmiş hâli (üzgün göz kapağı)
const cutCircle = (r: number, nx: number, ny: number, dist: number) => {
  const tx = -ny;
  const ty = nx;
  const h = Math.sqrt(Math.max(0, r * r - dist * dist));
  const p1 = {x: dist * nx + h * tx, y: dist * ny + h * ty};
  const p2 = {x: dist * nx - h * tx, y: dist * ny - h * ty};
  return `M${f2(p1.x)} ${f2(p1.y)} A${f2(r)} ${f2(r)} 0 ${dist > 0 ? 1 : 0} 1 ${f2(p2.x)} ${f2(p2.y)} Z`;
};

const Eye: React.FC<{shape: EyeShape; side: 1 | -1; r: number; blink: number; color: string; glow: number}> = ({shape, side, r, blink: bl, color, glow}) => {
  const sy = shape === 'happy' ? 1 : 1 - 0.9 * bl;
  const hl = (
    <circle cx={-r * 0.32} cy={-r * 0.34} r={r * 0.24} fill="#FFFFFF" opacity={0.9} />
  );
  let body: React.ReactNode;
  if (shape === 'happy') {
    body = <path d={`M${-r * 0.95} ${r * 0.35} Q0 ${-r * 1.25} ${r * 0.95} ${r * 0.35}`} fill="none" stroke={color} strokeWidth={r * 0.46} strokeLinecap="round" />;
  } else if (shape === 'wide') {
    body = (
      <>
        <circle r={r * 1.18} fill={color} />
        <circle cx={-r * 0.36} cy={-r * 0.4} r={r * 0.3} fill="#FFFFFF" opacity={0.95} />
        <circle cx={r * 0.38} cy={r * 0.36} r={r * 0.12} fill="#FFFFFF" opacity={0.8} />
      </>
    );
  } else if (shape === 'sad') {
    const a = 24 * D2R;
    body = (
      <>
        <path d={cutCircle(r, side * Math.sin(a), -Math.cos(a), r * 0.12)} fill={color} />
        <circle cx={-r * 0.25 * side} cy={r * 0.2} r={r * 0.18} fill="#FFFFFF" opacity={0.6} />
      </>
    );
  } else if (shape === 'narrow') {
    body = <ellipse rx={r * 1.02} ry={r * 0.34} fill={color} />;
  } else {
    body = (
      <>
        <circle r={r} fill={color} />
        {hl}
      </>
    );
  }
  return (
    <g transform={`scale(1 ${f2(sy)})`}>
      {glow > 0.05 && <circle r={r * 1.9} fill={LAV} opacity={0.18 * glow} />}
      {body}
    </g>
  );
};

// duygu işaretleri (yerel birim, yıldız merkezine göre)
const Marks: React.FC<{kind: NonNullable<Emo['marks']>; frame: number; seed: number}> = ({kind, frame, seed}) => {
  if (kind === 'curious') {
    return (
      <g fill={LAV}>
        <circle cx={-92} cy={-92} r={4.2} opacity={0.6} />
        <circle cx={-110} cy={-112} r={5.6} opacity={0.8} />
        <circle cx={-132} cy={-136} r={7.4} />
      </g>
    );
  }
  if (kind === 'sparkle') {
    const sp = (cx: number, cy: number, k: number, c: string) => (
      <path
        d={`M${cx} ${cy - k} Q${cx + k * 0.16} ${cy - k * 0.16} ${cx + k} ${cy} Q${cx + k * 0.16} ${cy + k * 0.16} ${cx} ${cy + k} Q${cx - k * 0.16} ${cy + k * 0.16} ${cx - k} ${cy} Q${cx - k * 0.16} ${cy - k * 0.16} ${cx} ${cy - k} Z`}
        fill={c}
      />
    );
    const tw = 1 + 0.15 * seeded(frame, seed, 6);
    return (
      <g>
        {sp(-118, -78, 13 * tw, LIME)}
        {sp(122, -96, 10, LAV)}
        {sp(132, 26, 8 * tw, '#FAFBF6')}
        {sp(-128, 40, 7, LAV)}
      </g>
    );
  }
  if (kind === 'startle') {
    return (
      <g stroke="#FAFBF6" strokeWidth={5} strokeLinecap="round">
        {[-58, -78, -102, -122].map((a, i) => {
          const ang = a * D2R;
          const r0 = 132;
          const r1 = 158;
          return <line key={i} x1={Math.cos(ang) * r0} y1={Math.sin(ang) * r0} x2={Math.cos(ang) * r1} y2={Math.sin(ang) * r1} />;
        })}
      </g>
    );
  }
  // listen: yan tarafta ses halkaları
  return (
    <g fill="none" stroke={LAV} strokeWidth={5} strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const rr = 104 + i * 16;
        const a0 = -24 * D2R;
        const a1 = 24 * D2R;
        return (
          <path
            key={i}
            d={`M${f2(Math.cos(a0) * rr)} ${f2(Math.sin(a0) * rr - 20)} A${rr} ${rr} 0 0 1 ${f2(Math.cos(a1) * rr)} ${f2(Math.sin(a1) * rr - 20)}`}
            opacity={0.85 - i * 0.25}
          />
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Konsept sayfası (1600×1000)
// ---------------------------------------------------------------------------
const INK = theme.ink;
const INK2 = theme.inkSoft;
const FONT = theme.font;

const Callout: React.FC<{from: P; to: P; label: string; sub?: string; anchor: 'start' | 'end'}> = ({from, to, label, sub, anchor}) => {
  const tx = anchor === 'start' ? to.x + 10 : to.x - 10;
  return (
    <g>
      <polyline points={`${f2(from.x)},${f2(from.y)} ${f2(to.x)},${f2(to.y)}`} fill="none" stroke={INK2} strokeOpacity={0.55} strokeWidth={1.3} />
      <circle cx={from.x} cy={from.y} r={3} fill={INK} />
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

// kaynak: logodaki A + İ noktası + şeritler (izlenmiş yol), tepe açısı yayı
const LogoSource: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => {
  const ox = 392;
  const oy = 44;
  const w = 380;
  const h = 330;
  const apex = LOGO_GEOMETRY.A.apex;
  const ar = 62;
  const a0 = (90 + ALPHA / 2) * D2R;
  const a1 = (90 - ALPHA / 2) * D2R;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <defs>
        <clipPath id="src-clip">
          <rect x={0} y={0} width={w} height={h} rx={18} />
        </clipPath>
      </defs>
      <g clipPath="url(#src-clip)">
        <rect x={0} y={0} width={w} height={h} fill={LOGO_COLORS.background} />
        <g transform={`translate(${-ox} ${-oy})`}>
          {LOGO_STRIPES.map((st, i) => (
            <rect key={i} x={st.x} y={st.top} width={st.w} height={st.bottom - st.top} fill={st.color} />
          ))}
          <path d={LOGO_GLYPHS.A.d} fillRule="evenodd" fill={LIME} />
          <circle cx={LOGO_DOTS.I2.cx} cy={LOGO_DOTS.I2.cy} r={LOGO_DOTS.I2.r} fill={LAV} />
          <path
            d={`M${f2(apex.x + Math.cos(a0) * ar)} ${f2(apex.y + Math.sin(a0) * ar)} A${ar} ${ar} 0 0 0 ${f2(apex.x + Math.cos(a1) * ar)} ${f2(apex.y + Math.sin(a1) * ar)}`}
            fill="none"
            stroke={theme.accent}
            strokeWidth={5}
          />
          <text x={apex.x + 44} y={apex.y + 30} fill={theme.accent} fontSize={30} fontWeight={800} fontFamily={FONT}>
            60.5°
          </text>
        </g>
      </g>
    </g>
  );
};

const CARDS = [
  {key: 'merak', name: 'Merak', desc: 'yana eğik · ışınlar öne açık · gözler yukarı'},
  {key: 'mutluluk', name: 'Mutluluk', desc: 'zıplar · ışınlar dalga gibi açılır · parlar'},
  {key: 'urkme', name: 'Ürkme', desc: 'kirpi gibi dikilir · yukarı fırlar · göz büyür'},
  {key: 'uzuntu', name: 'Üzüntü', desc: 'ışınlar sarkar · ışık kısılır · çöker'},
  {key: 'dinleme', name: 'Dinleme', desc: 'hareketsiz · gözler kısık · ışık kısık'},
];

export const StripeStarConcept: React.FC = () => {
  const frame = useCurrentFrame();

  // büyük nötr
  const big = {x: 452, y: 566, h: 346};
  const bs = big.h / STAR_H;
  const bcy = big.y - R * Math.cos(36 * D2R) * bs; // nötrde merkez
  const bp = (lx: number, ly: number): P => ({x: big.x + lx * bs, y: bcy + ly * bs});
  const ray = (k: number, t: number, off = 0): P => {
    const a = (-90 + 72 * k) * D2R;
    const n = {x: -Math.sin(a), y: Math.cos(a)};
    return bp(Math.cos(a) * R * t + n.x * off, Math.sin(a) * R * t + n.y * off);
  };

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
          Stari · Konsept 3 — «Şerit Yıldız»
        </text>
        <text x={40} y={90} fill={INK2} fontSize={17} fontFamily={FONT}>
          Logodan esinlenen özgün yıldız: ışın ucu = A'nın tepe açısı, ikiz yüzeyler STAR yeşili + İKİZ lilası, yüz = logodaki şerit penceresi, gözler = İ noktaları.
        </text>

        {/* büyük nötr */}
        <StripeStar uid="big" x={big.x} y={big.y} height={big.h} emo={EMO.notr} frame={frame} seed={1} />
        <Callout from={bp(0, -R + 4)} to={{x: 668, y: 162}} label="Işın ucu 60.5°" sub="logodaki A'nın tepe açısı" anchor="start" />
        <Callout from={ray(1, 0.74, -7)} to={{x: 668, y: 270}} label="İkiz yüzey" sub="STAR yeşili + İKİZ lilası, sırttan bölünür" anchor="start" />
        <Callout from={ray(1, 0.5, 9)} to={{x: 668, y: 378}} label="Işın = ayrı parça" sub="merkezden döner, ölçeklenir" anchor="start" />
        <Callout from={ray(2, 0.72, 8)} to={{x: 668, y: 486}} label="Alt ışınlar = ayaklar" sub="yan ışınlar kol, üst ışın baş tepesi" anchor="start" />
        <Callout from={bp(-EYE_X - 4, EYE_Y - 4)} to={{x: 236, y: 196}} label="İ noktaları = gözler" sub="lila, iki basit nokta" anchor="end" />
        <Callout from={bp(-30, 22)} to={{x: 236, y: 304}} label="Yüz = logo penceresi" sub="siyah zemin + şerit ritmi" anchor="end" />
        <Callout from={ray(4, 0.66, 0)} to={{x: 236, y: 412}} label="Sırt şeridi" sub="logodaki ince beyaz şerit" anchor="end" />
        <text x={big.x} y={604} fill={INK2} fontSize={14} fontFamily={FONT} textAnchor="middle">
          renkler logodan ölçüldü: yeşil #CAF776 · lila #DCB7FA · zemin #020202
        </text>

        {/* kaynak logo → geometri */}
        <text x={960} y={140} fill={INK} fontSize={18} fontWeight={700} fontFamily={FONT}>
          Kaynak: logo → geometri
        </text>
        <text x={960} y={162} fill={INK2} fontSize={14} fontFamily={FONT}>
          harf kopyalanmadı; yalnızca açı, renk ve şerit ritmi alındı
        </text>
        <LogoSource x={960} y={176} k={0.5} />
        <path d="M1172 258 L1210 258 M1200 248 L1212 258 L1200 268" fill="none" stroke={INK2} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        <StripeStar uid="exp" x={1380} y={338} height={140} emo={EMO.notr} frame={frame} seed={6} explode={13} shadow={false} rig tipArc />
        <text x={1380} y={362} fill={INK2} fontSize={13} fontFamily={FONT} textAnchor="middle">
          5 ışın + yüz plakası · ● tek dönme kökü: merkez
        </text>

        {/* okunurluk testi */}
        <text x={960} y={404} fill={INK} fontSize={18} fontWeight={700} fontFamily={FONT}>
          Okunurluk · 120 px
        </text>
        <rect x={1340} y={416} width={180} height={152} rx={14} fill="#F4F1EA" />
        <StripeStar uid="t1" x={1040} y={552} height={120} emo={EMO.notr} frame={frame} seed={2} />
        <StripeStar uid="t2" x={1232} y={552} height={120} emo={EMO.notr} frame={frame} seed={3} talk={0.9} />
        <StripeStar uid="t3" x={1430} y={552} height={120} emo={EMO.notr} frame={frame} seed={4} onLight />
        {[
          {x: 1040, t: 'lacivert zemin'},
          {x: 1232, t: 'konuşurken'},
          {x: 1430, t: 'açık zemin'},
        ].map((l) => (
          <text key={l.t} x={l.x} y={590} fill={INK2} fontSize={14} fontFamily={FONT} textAnchor="middle">
            {l.t}
          </text>
        ))}

        {/* duygu kartları */}
        {CARDS.map((c, i) => {
          const cx = cardX0 + i * (cardW + gap);
          return (
            <g key={c.key}>
              <rect x={cx} y={cardY} width={cardW} height={cardH} rx={18} fill={theme.bgSoft} />
              <StripeStar uid={`e${i}`} x={cx + cardW / 2} y={cardY + 252} height={168} emo={EMO[c.key]} frame={frame} seed={5 + i} />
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

// Geliştirme: ışın şerit seçenekleri karşılaştırması
export const StripeStarVariants: React.FC = () => {
  const frame = useCurrentFrame();
  const vs: {t: string; look: StripeStarLook}[] = [
    {t: 'ikiz · tuşlar (sırt + bant)', look: {facet: 'twin', rayStripes: 'keys'}},
    {t: 'ikiz · sırt şeridi', look: {facet: 'twin', rayStripes: 'ridge'}},
    {t: 'ikiz · düz', look: {facet: 'twin', rayStripes: 'none'}},
    {t: 'tek renk · tuşlar', look: {facet: 'mono', rayStripes: 'keys'}},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: theme.bg}}>
      <svg width={1600} height={1000} viewBox="0 0 1600 1000">
        {vs.map((v, i) => (
          <g key={i}>
            <StripeStar uid={`v${i}`} x={200 + i * 400} y={520} height={360} emo={EMO.notr} frame={frame} seed={i + 1} look={v.look} />
            <StripeStar uid={`vs${i}`} x={200 + i * 400} y={820} height={120} emo={EMO.notr} frame={frame} seed={i + 1} look={v.look} />
            <text x={200 + i * 400} y={880} fill={INK} fontSize={22} fontFamily={FONT} textAnchor="middle">
              {v.t}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
