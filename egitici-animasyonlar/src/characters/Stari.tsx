// Stari — Star İkiz maskotu (konsept «A Çatı», jüri seçimi). Yalnızca Stari ajanı düzenler.
// Kaynak: logodaki yeşil A harfi (izlenmiş yol, IoU 0.996) = gövde/çatı · A'nın iç üçgeni = çatı penceresi
// (logo zemini + şerit motifi) · iki lila İ noktası = gözler · A'nın ince yatayı = konuşma ışığı.
// Rehber §5: parçalar yalnızca köklerinden döner/ölçeklenir, bükülmez. Parçalar:
//   baş (sivri tepe, sabit) · ince sol bacak (kök: sol dış kenar eklemi) · kalın sağ bacak (kök: sağ dış kenar
//   eklemi) · yatay (iki bacağın arasında ölçeklenir). Pencere her pozda bacakların iç kenarlarından YENİDEN
//   hesaplanır (tepe her zaman sivri; eski konseptteki basıklık yok); ışık/gölge pozlanmış uzayda tek parça
//   çizilip silüetle maskelenir (eklemde gölge kırığı yok).
// Ölçü: scale=1 -> ayakta boy 360 px (insan kadrosu 820 px; Stari ≈ insanın %44'ü). Bkz. tasarim/karakterler/stari.md
// Bileşen bir SVG <g> döndürür; sahnenin <svg>'si içinde kullanılır.
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {Anchors, CharacterProps, Expr, MouthShape, Point} from './contracts';
import {DEFAULT_RIM, blink, breathe, seeded, shade, tint} from './shared';
import {LOGO_COLORS} from './stari/logoPaths';

// ---------------------------------------------------------------------------
// Opsiyonel yerel uzantılar (sözleşmeyi değiştirmez)
// ---------------------------------------------------------------------------
/** Rehberdeki duygu tablosu (§5.5) — `expr` yerine doğrudan seçilebilir. */
export type StariFeel = 'notr' | 'merak' | 'sefkat' | 'mutluluk' | 'urkme' | 'utanma' | 'uzuntu' | 'dinleme';
export type StariEyes = 'dot' | 'happy' | 'squeeze' | 'soft' | 'wide' | 'sad' | 'teary' | 'tired' | 'worried' | 'narrow';
export type StariMark = 'none' | 'sparkle' | 'alert' | 'think' | 'listen' | 'tear' | 'sweat' | 'blush';

/** Duygu parametreleri (rehber §5.5 dili: spread · curl · droop · jitter · glow · tilt + renk). */
export type StariEmotion = {
  spread: number; // derece, iki bacak dışa (+) / içe (−) açılır
  spreadBias: number; // derece, + kalın bacak daha çok, − ince bacak daha çok
  curl: number; // derece, iki bacak aynı yöne (toplu dönüş) -> + sağa yaslanır, ayaklar yerde kalır
  droop: number; // 0..1 sarkma: ezilir, bacaklar kapanır, bakış düşer, ışık kısılır
  stretch: number; // −1..1 ezilme/uzama (sy = 1 + 0.15·s, sx = 1 − 0.08·s), tabandan
  size: number; // tekdüze ölçek (şefkat/utanmada hafif küçülme)
  tilt: number; // derece, tüm gövde; yaslandığı taraftaki ayağın üstünde döner
  lift: number; // logo birimi, havada tutulan yükseklik
  hop: number; // saniyede zıplama (0 = yok)
  hopH: number; // zıplama yüksekliği (logo birimi)
  sway: number; // derece, sallanma genliği
  swayHz: number; // sallanma hızı
  jitter: number; // titreme (logo birimi)
  glow: number; // 0..1 gövde parıltısı
  dim: number; // 0..1 ışık kısma / doygunluk düşürme
  darken: number; // 0..1 renk koyulaşması (utanma)
  warm: number; // 0..1 pencere içi lila ışık
  bar: number; // 0..1 yatay çizginin taban ışığı
  idle: number; // 0..1 nefes/salınım miktarı (dinleme: neredeyse hareketsiz)
  eyes: StariEyes;
  eyeScale: number;
  eyeAsym: number; // + sağ göz daha büyük
  lookX: number; // -1..1
  lookY: number;
  mark: StariMark;
};

export type StariProps = CharacterProps & {
  /** İfade çapraz geçişi: exprFrom → expr, exprMix 0..1 (sahne `crossfade()` ile verir, 8–16 kare). */
  exprFrom?: Expr;
  exprMix?: number;
  /** Rehber tablosundaki duyguyu doğrudan seç (expr'i geçersiz kılar). */
  feel?: StariFeel;
  /** Duygu parametrelerini tek tek ez (ince ayar). */
  emotion?: Partial<StariEmotion>;
  /** Konuşma yoğunluğu 0..1 (ses genliği). Verilirse `mouth`tan türetilen nabzın yerine geçer (büyük olan kullanılır). */
  talkLevel?: number;
  /** Zemin temas gölgesi (varsayılan true). */
  groundShadow?: boolean;
  /** QC: dönme köklerini göster. */
  showRig?: boolean;
};

// ---------------------------------------------------------------------------
// Geometri (logo birimleri — logoPaths.ts LOGO_GLYPHS.A / LOGO_GEOMETRY.A ölçümleri)
// ---------------------------------------------------------------------------
type P = Point;
type Mat = [number, number, number, number, number, number]; // SVG matrix(a b c d e f)

/** A'nın DIŞ konturu (izlenmiş yolun ilk alt yolu; iç üçgen deliği yok — pencere her pozda ayrıca kesilir). */
const A_SOLID =
  'M449.2 312.8C445.2 313.1 442 310.5 441.9 306.3C442.3 305.2 442.8 303.9 443.4 302.8L489.2 227.7L580.4 71.6L717.5 310.9L601.2 311.1L585 280.5L471.1 280.5C470.5 280.5 470.2 280.8 469.9 281.3L455.7 306.3C454.2 308.9 451.8 311.5 449.2 312.8Z';
const A_H = 241.3; // izlenmiş A yüksekliği
export const STARI_HEIGHT = 360; // px, scale=1 ayakta
const UNIT = STARI_HEIGHT / A_H; // px / logo birimi (scale=1)

const APEX: P = {x: 580.4, y: 71.6};
const GROUND = 312.4; // taban çizgisi
const BASE: P = {x: 580, y: GROUND}; // sahnedeki (x, y) bu noktaya gelir
const JOINT_Y = 182;
const L0 = (y: number) => 580.4 - (y - 71.6) * 0.5842; // sol dış kenar (düz L segmenti)
const R0 = (y: number) => 580.4 + (y - 71.6) * 0.5729; // sağ dış kenar
const C_APEX: P = {x: 529.3, y: 181.5}; // iç üçgen tepesi
const L1 = (y: number) => 529.3 - (y - 181.5) * 0.5957; // pencere sol kenarı (ince bacak iç)
const L2 = (y: number) => 529.3 + (y - 181.5) * 0.5649; // pencere sağ kenarı (kalın bacak iç)
const BAR_Y = 274.9; // yatay orta çizgi (269.3–280.5)
const BAR_HALF = 5.6;
// Kökler eklemin DIŞ köşesinde: bacak dönünce dış silüet kesintisiz kalır (yalnızca menteşe açısı)
const PIV_L: P = {x: L0(JOINT_Y), y: JOINT_Y}; // (515.9, 182)
const PIV_R: P = {x: R0(JOINT_Y), y: JOINT_Y}; // (643.6, 182)

const pts = (a: P[]) => a.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
const dirPt = (o: P, len: number, dx: number, dy: number): P => ({x: o.x + len * dx, y: o.y + len * dy});

// Parça bölgeleri (yerel koordinat). Bacak uzantıları eklemin üstüne, dış kenardan 16° içeri
// eğik bir sınırla çıkar: ±14° dönüşte dış silüetten taşmaz, eklemde boşluk açılmaz.
const REGION = {
  head: pts([{x: 380, y: 20}, {x: 800, y: 20}, {x: 800, y: JOINT_Y}, {x: 380, y: JOINT_Y}]),
  legL: pts([
    {x: 380, y: JOINT_Y},
    PIV_L,
    dirPt(PIV_L, 25, 0.719, -0.695),
    {x: L1(164.6) + 1, y: 164.6},
    {x: L1(340) + 1, y: 340},
    {x: 380, y: 340},
  ]),
  legR: pts([
    PIV_R,
    dirPt(PIV_R, 60, -0.719, -0.695),
    {x: L2(140.3) - 2, y: 140.3},
    {x: L2(340) - 2, y: 340},
    {x: 800, y: 340},
    {x: 800, y: JOINT_Y},
  ]),
  bar: pts([
    {x: L1(268.6) - 4, y: 268.6},
    {x: L2(268.6) + 4, y: 268.6},
    {x: L2(281.2) + 4, y: 281.2},
    {x: L1(281.2) - 4, y: 281.2},
  ]),
};
// Kalın bacak içe kapanırken sol dış kenar çizgisini asla geçmesin (pozlanmış uzayda yarım düzlem)
const R_CLIP = pts([{x: L0(-100), y: -100}, {x: 1000, y: -100}, {x: 1000, y: 420}, {x: L0(420), y: 420}]);

// Ayak temas noktaları (yerel)
const FOOT_L: P[] = [{x: 441.9, y: 306.3}, {x: 444.6, y: 311.4}, {x: 449.2, y: 312.8}, {x: 453.6, y: 310.6}, {x: 455.7, y: 306.3}];
const FOOT_R: P[] = [{x: 601.2, y: 311.1}, {x: 659, y: 311}, {x: 717.5, y: 310.9}];
const FOOT_L_C: P = {x: 449.2, y: GROUND}; // ince bacak temas (kıvrık ayak altı)
const FOOT_R_IN: P = {x: 601.2, y: GROUND}; // kalın ayak iç köşe
const FOOT_R_OUT: P = {x: 717.5, y: GROUND}; // kalın ayak dış köşe
const unit = (a: P, b: P): P => {
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  return {x: (b.x - a.x) / l, y: (b.y - a.y) / l};
};
const U_L = unit(PIV_L, FOOT_L_C);

// ---------------------------------------------------------------------------
// Matris yardımcıları
// ---------------------------------------------------------------------------
const I: Mat = [1, 0, 0, 1, 0, 0];
const mul = (A: Mat, B: Mat): Mat => [
  A[0] * B[0] + A[2] * B[1],
  A[1] * B[0] + A[3] * B[1],
  A[0] * B[2] + A[2] * B[3],
  A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4],
  A[1] * B[4] + A[3] * B[5] + A[5],
];
const chain = (...ms: Mat[]) => ms.reduce((a, b) => mul(a, b), I);
const T = (x: number, y: number): Mat => [1, 0, 0, 1, x, y];
const S = (sx: number, sy: number): Mat => [sx, 0, 0, sy, 0, 0];
const R = (deg: number): Mat => {
  const a = (deg * Math.PI) / 180;
  return [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0];
};
/** Kökten, u ekseni boyunca ölçek (kalınlık korunur). */
const axisScale = (u: P, k: number): Mat => [1 + (k - 1) * u.x * u.x, (k - 1) * u.x * u.y, (k - 1) * u.x * u.y, 1 + (k - 1) * u.y * u.y, 0, 0];
const about = (m: Mat, c: P) => chain(T(c.x, c.y), m, T(-c.x, -c.y));
const ap = (m: Mat, p: P): P => ({x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5]});
const svgM = (m: Mat) => `matrix(${m.map((v) => +v.toFixed(5)).join(' ')})`;
const lineX = (a: P, b: P, c: P, d: P): P => {
  const den = (a.x - b.x) * (c.y - d.y) - (a.y - b.y) * (c.x - d.x);
  if (Math.abs(den) < 1e-9) return a;
  const t = ((a.x - c.x) * (c.y - d.y) - (a.y - c.y) * (c.x - d.x)) / den;
  return {x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y)};
};
const xAtY = (a: P, b: P, y: number) => a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x);

// ---------------------------------------------------------------------------
// Renk
// ---------------------------------------------------------------------------
const hex2 = (h: string) => {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: string, b: string, t: number) => {
  const A = hex2(a);
  const B = hex2(b);
  const k = Math.max(0, Math.min(1, t));
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
export const STARI_COLORS = {
  lime: LOGO_COLORS.lime, // #CAF776 STAR — gövde
  lavender: LOGO_COLORS.lavender, // #DCB7FA İKİZ — gözler, pencere ışığı, konuşma ışığı
  window: '#05070B', // logo zemini #020202, hafif kaldırılmış
  stripeDark: '#2C2C2C',
  stripeMid: '#474747',
  stripeWhite: LOGO_COLORS.white,
  rim: DEFAULT_RIM.color, // #FFD08A sıcak kenar ışığı
  talkCore: '#F7F0FF',
  dimTo: '#7F8C99',
} as const;
const C = STARI_COLORS;

// ---------------------------------------------------------------------------
// Duygu tablosu
// ---------------------------------------------------------------------------
const E0: StariEmotion = {
  spread: 3, spreadBias: 0, curl: 0, droop: 0, stretch: 0, size: 1, tilt: 0, lift: 0, hop: 0, hopH: 0,
  sway: 0, swayHz: 0.5, jitter: 0, glow: 0.22, dim: 0, darken: 0, warm: 0.35, bar: 0.12, idle: 1,
  eyes: 'dot', eyeScale: 1, eyeAsym: 0, lookX: 0.15, lookY: 0, mark: 'none',
};
const e = (o: Partial<StariEmotion>): StariEmotion => ({...E0, ...o});

/** Rehber tablosu (§5.5) + sözleşmedeki ek ifadeler. Değerler tasarim/karakterler/stari.md'de belgelenir. */
export const STARI_FEELS: Record<StariFeel | 'tired' | 'teary' | 'laugh' | 'worried', StariEmotion> = {
  notr: E0,
  // Merak: yana eğik, parçalar öne açık — bacaklar aynı yöne savrulur (ayaklar yerde), gözler yukarı
  merak: e({spread: 5, curl: -9, tilt: -4, stretch: 0.06, glow: 0.3, warm: 0.5, eyes: 'dot', eyeScale: 1.06, eyeAsym: 0.2, lookX: -0.85, lookY: -0.9, mark: 'think'}),
  // Şefkat: hafif küçülme, sıcak ışık
  sefkat: e({spread: 2, size: 0.95, stretch: -0.12, tilt: 4, glow: 0.5, warm: 1, bar: 0.3, idle: 0.7, eyes: 'soft', lookX: 0.2, lookY: 0.2, mark: 'blush'}),
  // Mutluluk: dalga gibi açılma, parlama — zıplar
  mutluluk: e({spread: 9, stretch: 0.07, hop: 1.1, hopH: 18, sway: 2, swayHz: 1.1, glow: 0.9, warm: 0.75, bar: 0.55, eyes: 'happy', eyeScale: 1.05, lookX: 0, mark: 'sparkle'}),
  // Ürkme: kirpi gibi dikilme, yukarı fırlama — korkutucu değil, "şaşırdı ve dikkat kesildi"
  urkme: e({spread: 13, stretch: 1, lift: 24, jitter: 0.25, glow: 0.55, warm: 0.65, bar: 0.2, eyes: 'wide', eyeScale: 1.06, lookX: 0, lookY: -0.3, mark: 'alert'}),
  // Utanma: renk koyulaşır, titrer, yarım döner
  utanma: e({spread: -3, curl: -6, size: 0.96, stretch: -0.15, jitter: 0.5, darken: 0.35, glow: 0.1, warm: 0.9, bar: 0, idle: 0.6, eyes: 'narrow', lookX: -0.9, lookY: 0.7, mark: 'blush'}),
  // Üzüntü/hata: parçalar sarkar, ışık kısılır
  uzuntu: e({spread: 0, droop: 1, stretch: -0.15, tilt: 4, glow: 0, dim: 0.35, warm: 0.12, bar: 0, idle: 0.6, eyes: 'sad', lookX: 0.1, lookY: 0.2, mark: 'none'}),
  // Dinleme: ışık kısık, gözler kısık, hareketsiz — sese doğru yaslanır
  dinleme: e({spread: 7, curl: 6, stretch: -0.12, glow: 0.05, dim: 0.18, warm: 0.25, bar: 0, idle: 0.25, eyes: 'narrow', lookX: 0.85, lookY: 0.1, mark: 'listen'}),
  tired: e({spread: 9, spreadBias: -3, droop: 0.45, stretch: -0.1, sway: 2.2, swayHz: 0.22, glow: 0.05, dim: 0.22, warm: 0.15, bar: 0, idle: 0.7, eyes: 'tired', lookX: 0, lookY: 0.3, mark: 'none'}),
  teary: e({spread: 2, droop: 0.55, jitter: 0.3, glow: 0.1, dim: 0.15, warm: 0.4, bar: 0, idle: 0.7, eyes: 'teary', lookX: 0, lookY: 0.1, mark: 'tear'}),
  laugh: e({spread: 13, stretch: 0.04, hop: 2.2, hopH: 11, sway: 4, swayHz: 1.6, jitter: 0.4, glow: 1, warm: 0.9, bar: 0.85, eyes: 'squeeze', lookX: 0, mark: 'sparkle'}),
  worried: e({spread: -7, curl: -3, stretch: 0.12, size: 0.97, jitter: 0.8, glow: 0.1, dim: 0.1, warm: 0.3, bar: 0, eyes: 'worried', eyeScale: 1.04, lookX: -0.7, lookY: -0.1, mark: 'sweat'}),
};

/** Sözleşme ifadesi -> duygu (rehber tablosu). thinking = merak (dinleme için feel="dinleme"). */
export const STARI_EXPR_MAP: Record<Expr, keyof typeof STARI_FEELS> = {
  neutral: 'notr',
  happy: 'mutluluk',
  sad: 'uzuntu',
  surprised: 'urkme',
  tired: 'tired',
  teary: 'teary',
  laugh: 'laugh',
  worried: 'worried',
  thinking: 'merak',
};

/** Ağız şekli -> konuşma nabzı (yatay ışığı + ölçek). Kapalı dudak (A) neredeyse sönük, D en parlak. */
export const STARI_MOUTH_TALK: Record<MouthShape, number> = {X: 0, A: 0.08, B: 0.4, C: 0.62, D: 1, E: 0.8, F: 0.5, G: 0.35, H: 0.55};

const NUM_KEYS = (Object.keys(E0) as (keyof StariEmotion)[]).filter((k) => typeof E0[k] === 'number') as (keyof StariEmotion)[];
const lerpEmo = (a: StariEmotion, b: StariEmotion, t: number): StariEmotion => {
  const o = {...b} as Record<string, unknown>;
  for (const k of NUM_KEYS) o[k] = (a[k] as number) + ((b[k] as number) - (a[k] as number)) * t;
  return o as StariEmotion;
};

// ---------------------------------------------------------------------------
// Poz çözücü (bileşen + anchor'lar aynı fonksiyonu kullanır)
// ---------------------------------------------------------------------------
type Solved = {
  emo: StariEmotion;
  emoFrom?: StariEmotion;
  mixT: number;
  rL: number;
  rR: number;
  mL: Mat;
  mR: Mat;
  mBar: Mat;
  body: Mat; // rig -> sahne gövde dönüşümü (yerleşim hariç)
  place: Mat; // yerleşim (x, y, scale, flip)
  win: {apex: P; bl: P; br: P};
  barTop: [P, P];
  lift: number;
  talk: number;
  back: boolean;
  flipEff: boolean;
  idleLook: number;
  groundY: number; // rig uzayında ayak temas çizgisi (altı kırpılır)
};

const resolveEmotion = (p: StariProps): {emo: StariEmotion; from?: StariEmotion; t: number} => {
  const key = p.feel ?? STARI_EXPR_MAP[p.expr ?? 'neutral'];
  let emo = {...STARI_FEELS[key], ...(p.emotion ?? {})};
  let from: StariEmotion | undefined;
  let t = 1;
  if (p.exprFrom && p.exprMix !== undefined && p.exprMix < 1 && !p.feel) {
    t = Math.max(0, Math.min(1, p.exprMix));
    // yumuşak giriş-çıkış
    t = t * t * (3 - 2 * t);
    from = {...STARI_FEELS[STARI_EXPR_MAP[p.exprFrom]], ...(p.emotion ?? {})};
    emo = lerpEmo(from, emo, t);
  }
  return {emo, from, t};
};

const solve = (p: StariProps, frame: number, live: boolean): Solved => {
  const seed = p.seed ?? 0;
  const pose = p.pose;
  const back = pose === 'stand-back';
  const {emo: e0, from, t: mixT} = resolveEmotion(p);
  const emo = {...e0};
  if (pose === 'sit') {
    // oturma = yerleşik, alçalmış duruş: bacaklar açılır, gövde çöker
    emo.spread += 6;
    emo.stretch -= 0.12;
    emo.hop = 0;
    emo.lift = 0;
  }
  const idle = live ? emo.idle : 0;
  const fr = live ? frame : 0;

  // konuşma nabzı
  const mouthTalk = p.mouth ? STARI_MOUTH_TALK[p.mouth] : 0;
  const talk = Math.max(0, Math.min(1, Math.max(mouthTalk, p.talkLevel ?? 0)));

  // droop türetimi
  const spread = emo.spread - 4.5 * emo.droop;
  const stretch = emo.stretch - 0.9 * emo.droop;

  // bacak açıları (SVG: + saat yönü). İnce bacak dışa = +, kalın bacak dışa = −. curl: ikisi aynı yöne.
  // Kalın bacak (gövdenin ağırlığı) açılmanın %85'ini alır.
  const sway = idle * 0.9;
  const rL = spread - emo.spreadBias * 0.5 - emo.curl + sway * seeded(fr, seed + 3, 0.7);
  const rR = -(spread * 0.85 + emo.spreadBias * 0.5) - emo.curl - sway * seeded(fr, seed + 5, 0.6);
  // Zemin teması: bacak dönünce ayak yükselir/alçalır. Gövde ortalamanın %60'ı kadar çöker (açılınca
  // alçalır, kapanınca yükselir); kalan fark bacağın KÖKTEN eksen boyunca ölçeklenmesiyle kapanır (bükme yok).
  // Kalın ayağın tabanı düz kalsın: dönünce YUKARI kalkan köşe temas noktası olur, alçalan köşe zeminin
  // altında kalır ve zemin çizgisiyle kırpılır (taban hep yere basar, "parmak ucu kalkması" olmaz).
  const yL = ap(about(R(rL), PIV_L), FOOT_L_C).y;
  const rotR = about(R(rR), PIV_R);
  const cR = ap(rotR, FOOT_R_IN).y < ap(rotR, FOOT_R_OUT).y ? FOOT_R_IN : FOOT_R_OUT;
  const yR = ap(rotR, cR).y;
  const drop = 0.6 * ((yL - FOOT_L_C.y) + (yR - cR.y)) * -0.5;
  const kL = (GROUND - drop - PIV_L.y) / (yL - PIV_L.y);
  const kR = (GROUND - drop - PIV_R.y) / (yR - PIV_R.y);
  const mL = about(chain(R(rL), axisScale(U_L, kL)), PIV_L);
  const mR = about(chain(R(rR), axisScale(unit(PIV_R, cR), kR)), PIV_R);

  // yatay: iki bacağın iç kenarları arasında ölçeklenir; konuşurken kalınlaşır (kökten ölçek)
  const b0: P = {x: L1(BAR_Y), y: BAR_Y};
  const b1: P = {x: L2(BAR_Y), y: BAR_Y};
  const p0 = ap(mL, b0);
  const p1 = ap(mR, b1);
  const k = Math.hypot(p1.x - p0.x, p1.y - p0.y) / (b1.x - b0.x);
  const ang = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;
  const ky = 1 + 0.55 * talk;
  const mBar = chain(T(p0.x, p0.y), R(ang), S(k, ky), T(-b0.x, -b0.y));
  const barTop: [P, P] = [ap(mBar, {x: b0.x, y: BAR_Y - BAR_HALF}), ap(mBar, {x: b1.x, y: BAR_Y - BAR_HALF})];

  // pencere = pozlanmış iç kenarlar + yatay üstü (her pozda yeniden; tepe hep sivri)
  const l1a = ap(mL, C_APEX);
  const l1b = ap(mL, {x: 477, y: 269.3});
  const l2a = ap(mR, C_APEX);
  const l2b = ap(mR, {x: 578.9, y: 269.3});
  const win = {
    apex: lineX(l1a, l1b, l2a, l2b),
    bl: lineX(l1a, l1b, barTop[0], barTop[1]),
    br: lineX(l2a, l2b, barTop[0], barTop[1]),
  };

  // ezilme/uzama + nefes + konuşma ölçeği
  const t = fr / 30;
  const br = breathe(fr, seed) * idle;
  let lift = emo.lift;
  let land = 0;
  if (emo.hop > 0 && live) {
    const ph = Math.abs(Math.sin(Math.PI * emo.hop * t + seed));
    lift += emo.hopH * ph;
    land = Math.pow(1 - ph, 8); // yere değdiği an kısa ezilme
  } else if (emo.lift > 0 && live) {
    lift += 3 * seeded(fr, seed + 7, 1.2); // havada hafif süzülme
  }
  const size = emo.size * (1 + 0.018 * talk);
  const sy = size * (1 + 0.15 * stretch) * (1 + 0.007 * br) * (1 - 0.07 * land);
  const sx = size * (1 - 0.08 * stretch) * (1 - 0.003 * br) * (1 + 0.05 * land) * (1 - 0.05 * Math.abs(p.headTurn ?? 0));
  const scaleM = about(S(sx, sy), BASE);
  const groundY = GROUND - drop;

  // eğim: yaslandığı taraftaki ayağın üstünde (devrilme değil, tek ayağa yüklenme)
  const swayDeg = emo.sway * Math.sin(2 * Math.PI * emo.swayHz * t + seed) * (live ? 1 : 0);
  const tilt = emo.tilt + (p.headTilt ?? 0) + swayDeg + idle * 0.5 * seeded(fr, seed + 9, 0.35);
  const pre = chain(scaleM, T(0, drop));
  const pivot = tilt >= 0 ? ap(pre, ap(mR, FOOT_R[2])) : ap(pre, ap(mL, FOOT_L[0]));
  const jx = emo.jitter * seeded(fr * 7, seed + 1, 9);
  const jy = emo.jitter * 0.6 * seeded(fr * 5, seed + 2, 11);
  const body = chain(T(jx, jy - lift), about(R(tilt), pivot), pre);

  const scale = p.scale ?? 1;
  const flipEff = !!p.flip !== back; // arkadan görünüş = ayna (A'nın arkası)
  const s = UNIT * scale;
  const place = chain(T(p.x, p.y), S(flipEff ? -s : s, s), T(-BASE.x, -BASE.y));

  const idleLook = live ? 0.25 * idle * seeded(fr, seed + 11, 0.45) : 0;
  return {emo, emoFrom: from, mixT, rL, rR, mL, mR, mBar, body, place, win, barTop, lift, talk, back, flipEff, idleLook, groundY};
};

// ---------------------------------------------------------------------------
// Gözler (İ noktaları) — pencere içinde, her pozda parlama noktası korunur
// ---------------------------------------------------------------------------
type EyeGeo = {l: P; r: P; rad: number; rl: number; rr: number};
const placeEyes = (win: Solved['win'], emo: StariEmotion, lookX: number, lookY: number): EyeGeo => {
  const base = 15.6 * emo.eyeScale; // konseptteki 12 br'nin 1.3 katı
  const bottomY = (win.bl.y + win.br.y) / 2;
  const height = bottomY - win.apex.y;
  // yarıçap pencereye sığacak kadar küçülür (dar pencerede gözler üst üste binmez)
  let rad = Math.min(base, height * 0.22);
  for (let i = 0; i < 3; i++) {
    const eyT = bottomY - 4.5 - rad * 1.02;
    const w = xAtY(win.apex, win.br, eyT) - xAtY(win.apex, win.bl, eyT);
    rad = Math.min(base, height * 0.22, Math.max(4, (w - 5) / 4.5));
  }
  const ey = bottomY - 4.5 - rad * 1.02 + Math.min(0, lookY) * 3;
  const xl = xAtY(win.apex, win.bl, ey);
  const xr = xAtY(win.apex, win.br, ey);
  const inset = rad * 1.17 + 2.5;
  const cMid = (xl + xr) / 2;
  const half = Math.max(rad * 1.06, Math.min((xr - xl) / 2 - inset, rad * 1.45));
  const slack = Math.max(0, (xr - xl) / 2 - inset - half);
  const cx = cMid + Math.max(-slack, Math.min(slack, lookX * 4.5));
  const rl = rad * (1 - emo.eyeAsym * 0.5);
  const rr = rad * (1 + emo.eyeAsym * 0.5);
  return {l: {x: cx - half, y: ey + (rad - rl) * 0.5}, r: {x: cx + half, y: ey - (rr - rad) * 0.3}, rad, rl, rr};
};

const Eye: React.FC<{c: P; r: number; side: -1 | 1; shape: StariEyes; open: number; col: string; lx: number; ly: number; uid: string; frame: number}> = ({
  c, r, side, shape, open: openIn, col, lx, ly, uid, frame,
}) => {
  let open = openIn;
  const hl = (k = 0.27, op = 0.9) => (
    <circle cx={c.x - r * 0.34 + lx * r * 0.08} cy={c.y - r * 0.4 + ly * r * 0.06} r={r * k} fill="#FFFFFF" opacity={op} />
  );
  const lidClip = (inner: number, outer: number, id: string, body: React.ReactNode) => {
    // inner/outer: göz kapağı çizgisinin iç/dış uçtaki yüksekliği (r cinsinden, + aşağı)
    const xi = c.x - side * r * 1.6;
    const xo = c.x + side * r * 1.6;
    const poly = pts([{x: xi, y: c.y + inner * r}, {x: xo, y: c.y + outer * r}, {x: xo, y: c.y + r * 2}, {x: xi, y: c.y + r * 2}]);
    return (
      <g>
        <clipPath id={id}>
          <polygon points={poly} />
        </clipPath>
        <g clipPath={`url(#${id})`}>{body}</g>
      </g>
    );
  };
  // kapalı göz kaybolmasın: en az ince bir lila çizgi kalır
  open = Math.max(open, 0.13);
  switch (shape) {
    case 'happy':
      return (
        <path d={`M ${c.x - r * 1.05} ${c.y + r * 0.4} Q ${c.x} ${c.y - r * 1.5} ${c.x + r * 1.05} ${c.y + r * 0.4}`} fill="none" stroke={col} strokeWidth={r * 0.62} strokeLinecap="round" />
      );
    case 'soft':
      return (
        <path d={`M ${c.x - r * 1.0} ${c.y + r * 0.1} Q ${c.x} ${c.y - r * 0.85} ${c.x + r * 1.0} ${c.y + r * 0.1}`} fill="none" stroke={col} strokeWidth={r * 0.5} strokeLinecap="round" />
      );
    case 'squeeze': {
      // gülme: > <
      const dx = -side * r * 0.95;
      return (
        <path d={`M ${c.x - dx} ${c.y - r * 0.75} L ${c.x + dx * 0.55} ${c.y} L ${c.x - dx} ${c.y + r * 0.75}`} fill="none" stroke={col} strokeWidth={r * 0.55} strokeLinecap="round" strokeLinejoin="round" />
      );
    }
    case 'wide':
      return (
        <g>
          <ellipse cx={c.x} cy={c.y} rx={r * 1.04} ry={r * 1.16 * open} fill={col} />
          {open > 0.5 && hl(0.36, 0.95)}
          {open > 0.5 && <circle cx={c.x + r * 0.38} cy={c.y + r * 0.42} r={r * 0.13} fill="#FFFFFF" opacity={0.8} />}
        </g>
      );
    case 'sad':
      return lidClip(-1.1, 0.0, `${uid}lid${side}`, (
        <g>
          <ellipse cx={c.x} cy={c.y} rx={r} ry={r * 1.04 * open} fill={col} />
          {open > 0.5 && <circle cx={c.x - side * r * 0.1} cy={c.y + r * 0.1} r={r * 0.22} fill="#FFFFFF" opacity={0.85} />}
        </g>
      ));
    case 'worried':
      return lidClip(-1.25, -0.55, `${uid}lid${side}`, (
        <g>
          <ellipse cx={c.x} cy={c.y} rx={r} ry={r * 1.06 * open} fill={col} />
          {open > 0.5 && hl(0.25)}
        </g>
      ));
    case 'teary': {
      const drop = (frame % 48) / 48;
      return (
        <g>
          {lidClip(-1.05, -0.35, `${uid}lid${side}`, (
            <g>
              <ellipse cx={c.x} cy={c.y} rx={r} ry={r * 1.05 * open} fill={col} />
              {open > 0.5 && hl(0.27, 0.95)}
              {open > 0.5 && <circle cx={c.x + r * 0.35} cy={c.y + r * 0.35} r={r * 0.14} fill="#FFFFFF" opacity={0.85} />}
            </g>
          ))}
          {/* gözyaşı: İ noktası biçiminde küçük damla */}
          <circle cx={c.x + side * r * 1.05} cy={c.y + r * (0.4 + drop * 0.5)} r={r * 0.36} fill={C.talkCore} opacity={0.95 * (1 - drop * 0.4)} />
        </g>
      );
    }
    case 'tired':
      return lidClip(-0.05, 0.1, `${uid}lid${side}`, (
        <g>
          <ellipse cx={c.x} cy={c.y} rx={r} ry={r * 1.04 * Math.max(open, 0.35)} fill={col} />
          <circle cx={c.x - r * 0.3} cy={c.y + r * 0.28} r={r * 0.18} fill="#FFFFFF" opacity={0.8} />
        </g>
      ));
    case 'narrow':
      return (
        <g>
          <ellipse cx={c.x} cy={c.y} rx={r * 1.06} ry={r * (0.5 * open + 0.08)} fill={col} />
          {open > 0.5 && <circle cx={c.x - r * 0.42} cy={c.y - r * 0.12} r={r * 0.16} fill="#FFFFFF" opacity={0.85} />}
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx={c.x} cy={c.y} rx={r} ry={r * 1.07 * open} fill={col} />
          {open > 0.5 && hl()}
          {open > 0.5 && <circle cx={c.x + r * 0.36} cy={c.y + r * 0.4} r={r * 0.11} fill="#FFFFFF" opacity={0.7} />}
        </g>
      );
  }
};

// ---------------------------------------------------------------------------
// Vurgu işaretleri — hepsi İ noktası (daire); logoda yıldız yok
// ---------------------------------------------------------------------------
const Marks: React.FC<{mark: StariMark; frame: number; seed: number; op: number; win: Solved['win']; eyeCol: string}> = ({mark, frame, seed, op, win, eyeCol}) => {
  if (mark === 'none' || op <= 0.01) return null;
  const tw = (i: number) => 0.75 + 0.25 * seeded(frame, seed + i * 3.1, 3);
  switch (mark) {
    case 'sparkle': {
      const dots = [
        {x: 452, y: 118, r: 8, c: C.lavender},
        {x: 706, y: 96, r: 10, c: C.lime},
        {x: 742, y: 186, r: 6.5, c: C.lavender},
        {x: 418, y: 206, r: 6, c: C.lime},
        {x: 646, y: 30, r: 7, c: C.lavender},
        {x: 500, y: 42, r: 5.5, c: C.lime},
        {x: 760, y: 262, r: 5, c: C.lime},
        {x: 404, y: 280, r: 5, c: C.lavender},
      ];
      return (
        <g opacity={op}>
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y + 3 * seeded(frame, seed + i, 2)} r={d.r * tw(i)} fill={d.c} />
          ))}
        </g>
      );
    }
    case 'alert': {
      // üç yumuşak nokta, tepenin üstünde yelpaze (korku çizgisi değil)
      const c = {x: APEX.x, y: APEX.y - 6};
      return (
        <g opacity={op}>
          {[-128, -90, -52].map((a, i) => {
            const rr = 34 + (i === 1 ? 8 : 0) + 3 * seeded(frame, seed + i, 3);
            const t = (a * Math.PI) / 180;
            return <circle key={i} cx={c.x + rr * Math.cos(t)} cy={c.y + rr * Math.sin(t)} r={i === 1 ? 8 : 6.5} fill={i === 1 ? C.lime : C.lavender} />;
          })}
        </g>
      );
    }
    case 'think': {
      const rise = (frame % 60) / 60;
      return (
        <g opacity={op}>
          {[
            {x: 520, y: 52, r: 6},
            {x: 494, y: 26, r: 8.5},
            {x: 460, y: -6, r: 11.5},
          ].map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y - 4 * Math.sin(2 * Math.PI * (rise + i * 0.2))} r={d.r} fill={i === 2 ? C.lime : C.lavender} opacity={0.6 + i * 0.2} />
          ))}
        </g>
      );
    }
    case 'listen': {
      // sağdan gelen ses yayları, noktalardan
      const src = {x: 820, y: 186};
      const arcs = [44, 68, 92];
      const ph = (frame % 45) / 45;
      return (
        <g opacity={op}>
          {arcs.map((rr, j) =>
            [-24, -8, 8, 24].map((a, i) => {
              const t = ((180 + a) * Math.PI) / 180;
              return <circle key={`${j}-${i}`} cx={src.x + rr * Math.cos(t)} cy={src.y + rr * Math.sin(t)} r={4.6 - j * 0.5} fill={eyeCol} opacity={0.35 + 0.5 * (((j / 3 + 1 - ph) % 1))} />;
            }),
          )}
        </g>
      );
    }
    case 'sweat':
      return (
        <g opacity={op}>
          <circle cx={668 + 0} cy={128 + ((frame % 40) / 40) * 10} r={7} fill={C.talkCore} opacity={0.85} />
        </g>
      );
    case 'tear':
    case 'blush': {
      // pencere içinde lila allık ışığı (pencere klibiyle çizilir — burada boş)
      void win;
      return null;
    }
    default:
      return null;
  }
};

// ---------------------------------------------------------------------------
// Bileşen
// ---------------------------------------------------------------------------
export const Stari: React.FC<StariProps> = (p) => {
  const frame = useCurrentFrame();
  const rawId = useId();
  const uid = 'st' + rawId.replace(/[^a-zA-Z0-9]/g, '');
  const id = (k: string) => `${uid}-${k}`;
  const seed = p.seed ?? 0;
  const scale = p.scale ?? 1;
  const sv = solve(p, frame, true);
  const {emo, back, win, talk} = sv;

  // renkler (ölçülen logo renkleri)
  const baseC = mix(mix(C.lime, C.dimTo, emo.dim * 0.55), shade(C.lime, 0.45), emo.darken);
  const shadeC = shade(baseC, 0.2);
  const lightC = tint(baseC, 0.4);
  const eyeC = mix(mix(C.lavender, '#8A86A0', emo.dim * 0.5), '#FFFFFF', talk * 0.15);
  const barLight = back ? talk * 0.3 : Math.min(1, emo.bar * (1 + 0.45 * emo.idle * Math.sin(frame / 17 + seed)) + talk);
  const warm = back ? 0 : Math.min(1, emo.warm + talk * 0.45);

  // ışık/gölge — pozlanmış rig uzayında (tek parça, silüetle maskelenir)
  const footLo = ap(sv.mL, {x: 443.4, y: 302.8});
  const footRo = ap(sv.mR, {x: 717.5, y: 310.9});
  const J = ap(sv.mR, {x: 623.6, y: 182});
  const shadePoly = pts([{x: 586, y: 82}, J, ap(sv.mR, {x: 679.5, y: 330}), ap(sv.mR, {x: 820, y: 340}), ap(sv.mR, {x: 820, y: 150}), {x: 820, y: 60}]);
  const leftEdge = `M ${APEX.x} ${APEX.y} L ${PIV_L.x} ${PIV_L.y} L ${footLo.x} ${footLo.y}`;
  const rightEdge = `M ${APEX.x} ${APEX.y} L ${PIV_R.x} ${PIV_R.y} L ${footRo.x} ${footRo.y}`;
  const rim = {...DEFAULT_RIM, ...(p.rim ?? {})};
  const rimOnRight = (rim.side === 'right') !== sv.flipEff;
  const pxPerUnit = UNIT * scale;
  const rimW = Math.max(2.4, Math.min(9, 7 / Math.sqrt(Math.max(pxPerUnit, 0.05))));

  // gözler
  const lookX = Math.max(-1, Math.min(1, (p.lookX ?? emo.lookX) + (p.headTurn ?? 0) * 0.6 + sv.idleLook)) * (sv.flipEff ? -1 : 1);
  const lookY = Math.max(-1, Math.min(1, (p.lookY ?? emo.lookY) + emo.droop * 0.8));
  const eg = placeEyes(win, emo, lookX, lookY);
  const bl = blink(frame, seed);
  const open = 1 - bl;
  const eyeSet = (shape: StariEyes, op: number, key: string) =>
    op > 0.01 ? (
      <g key={key} opacity={op}>
        <Eye c={eg.l} r={eg.rl} side={-1} shape={shape} open={open} col={eyeC} lx={lookX} ly={lookY} uid={id(key + 'L')} frame={frame} />
        <Eye c={eg.r} r={eg.rr} side={1} shape={shape} open={open} col={eyeC} lx={lookX} ly={lookY} uid={id(key + 'R')} frame={frame} />
      </g>
    ) : null;
  const fromShape = sv.emoFrom?.eyes;
  const crossEyes = fromShape && fromShape !== emo.eyes && sv.mixT < 1;

  const markOps: {mark: StariMark; op: number}[] = [];
  if (!back) {
    if (sv.emoFrom && sv.emoFrom.mark !== emo.mark && sv.mixT < 1) {
      markOps.push({mark: sv.emoFrom.mark, op: 1 - sv.mixT});
      markOps.push({mark: emo.mark, op: sv.mixT});
    } else markOps.push({mark: emo.mark, op: 1});
  }
  const markOp = (m: StariMark) => markOps.filter((o) => o.mark === m).reduce((a, o) => a + o.op, 0);

  // parçalar (fill verilerek üç kez kullanılır: renk, silüet maskesi, parıltı)
  const parts = (fill: string) => (
    <>
      <g transform={svgM(sv.mBar)}>
        <g mask={`url(#${id('m-bar')})`}>
          <path d={A_SOLID} fill={fill} />
        </g>
      </g>
      <g transform={svgM(sv.mL)}>
        <g mask={`url(#${id('m-legL')})`}>
          <path d={A_SOLID} fill={fill} />
        </g>
      </g>
      <g clipPath={`url(#${id('rclip')})`}>
        <g transform={svgM(sv.mR)}>
          <g mask={`url(#${id('m-legR')})`}>
            <path d={A_SOLID} fill={fill} />
          </g>
        </g>
      </g>
      <g mask={`url(#${id('m-head')})`}>
        <path d={A_SOLID} fill={fill} />
      </g>
    </>
  );

  const W = [win.apex, win.br, win.bl];
  const wMidX = (win.bl.x + win.br.x) / 2;
  const wW = win.br.x - win.bl.x;
  const eyeTop = Math.min(eg.l.y - eg.rl, eg.r.y - eg.rr);
  const wcx = (eg.l.x + eg.r.x) / 2;
  const wcy = (eg.l.y + eg.r.y) / 2;
  const shadowK = Math.max(0.4, 1 - sv.lift / 70);
  const groundAt = ap(sv.place, BASE);
  const sMark = (m: StariMark) => markOp(m);

  return (
    <g>
      {p.groundShadow !== false && (
        <ellipse cx={groundAt.x} cy={groundAt.y + 4 * pxPerUnit} rx={150 * pxPerUnit * shadowK * emo.size} ry={11 * pxPerUnit * shadowK} fill="#000814" opacity={0.4 * (0.55 + 0.45 * shadowK)} />
      )}
      <g transform={svgM(sv.place)}>
        <g transform={svgM(sv.body)}>
          <defs>
            {(Object.keys(REGION) as (keyof typeof REGION)[]).map((k) => (
              <mask key={k} id={id(`m-${k}`)} maskUnits="userSpaceOnUse" x={300} y={-40} width={600} height={420}>
                <polygon points={REGION[k]} fill="#FFFFFF" />
              </mask>
            ))}
            <clipPath id={id('ground')}>
              <rect x={300} y={-200} width={600} height={sv.groundY + 200.6} />
            </clipPath>
            <clipPath id={id('rclip')}>
              <polygon points={R_CLIP} />
            </clipPath>
            <mask id={id('cut')} maskUnits="userSpaceOnUse" x={300} y={-40} width={600} height={420}>
              <rect x={300} y={-40} width={600} height={420} fill="#FFFFFF" />
              <polygon points={pts(W)} fill="#000000" />
            </mask>
            <mask id={id('sil')} maskUnits="userSpaceOnUse" x={300} y={-40} width={600} height={420}>
              {parts('#FFFFFF')}
            </mask>
            <clipPath id={id('win')}>
              <polygon points={pts(W)} />
            </clipPath>
            <linearGradient id={id('lightG')} gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="260">
              <stop offset="0" stopColor={lightC} stopOpacity={1} />
              <stop offset="1" stopColor={lightC} stopOpacity={0} />
            </linearGradient>
            <linearGradient id={id('softG')} gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="318">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.1} />
              <stop offset="0.55" stopColor="#FFFFFF" stopOpacity={0} />
              <stop offset="1" stopColor={shadeC} stopOpacity={0.35} />
            </linearGradient>
            <radialGradient id={id('winG')} gradientUnits="userSpaceOnUse" cx={wcx} cy={wcy} r={wW * 0.62}>
              <stop offset="0" stopColor={C.lavender} stopOpacity={0.55} />
              <stop offset="1" stopColor={C.lavender} stopOpacity={0} />
            </radialGradient>
            <filter id={id('glow')} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={14} />
            </filter>
            <filter id={id('barGlow')} x="-30%" y="-400%" width="160%" height="900%">
              <feGaussianBlur stdDeviation={4.5 + 2.5 * talk} />
            </filter>
          </defs>

          {/* parıltı (gövde silüeti, bulanık) */}
          {emo.glow > 0.02 && (
            <g><g filter={`url(#${id('glow')})`} opacity={emo.glow * 0.55} style={{mixBlendMode: 'screen'}}>
              {parts(tint(baseC, 0.2))}
            </g></g>
          )}

          {sMark('sparkle') > 0 && <Marks mark="sparkle" frame={frame} seed={seed} op={sMark('sparkle')} win={win} eyeCol={eyeC} />}
          {sMark('listen') > 0 && <Marks mark="listen" frame={frame} seed={seed} op={sMark('listen')} win={win} eyeCol={eyeC} />}

          {/* PENCERE: logo zemini + şerit motifi + lila iç ışık + gözler */}
          <polygon points={pts(W)} fill={C.window} stroke={C.window} strokeWidth={2} strokeLinejoin="round" />
          <g clipPath={`url(#${id('win')})`}>
            <g opacity={back ? 0.45 : 0.9 - emo.dim * 0.4}>
              <rect x={wMidX - wW * 0.36} y={win.apex.y - 5} width={wW * 0.12} height={120} fill={C.stripeDark} />
              <rect x={wMidX + wW * 0.25} y={win.apex.y - 5} width={wW * 0.1} height={120} fill={C.stripeMid} />
              {/* logodaki ince beyaz şerit */}
              {/* (önden görünüşte gözlerin arasından geçip "kukla ipi" gibi okunmasın diye yalnızca arkadan) */}
              {back && <rect x={wMidX + wW * 0.12} y={win.apex.y - 5} width={3} height={120} fill={C.stripeWhite} opacity={0.3} />}
            </g>
            {warm > 0.01 && <rect x={win.bl.x - 10} y={win.apex.y - 10} width={wW + 20} height={120} fill={`url(#${id('winG')})`} opacity={warm * (sMark('blush') > 0 ? 1.25 : 0.8)} />}
            {!back && (
              <g>
                {crossEyes ? (
                  <>
                    {eyeSet(fromShape!, 1 - sv.mixT, 'ea')}
                    {eyeSet(emo.eyes, sv.mixT, 'eb')}
                  </>
                ) : (
                  eyeSet(emo.eyes, 1, 'eb')
                )}
              </g>
            )}
          </g>

          {/* GÖVDE: parçalar + pozlanmış uzayda ışık/gölge; pencere her pozda kesilir */}
          <g clipPath={`url(#${id('ground')})`}>
          <g mask={`url(#${id('cut')})`}>
            {parts(baseC)}
            <g mask={`url(#${id('sil')})`}>
              <polygon points={shadePoly} fill={shadeC} />
              <rect x={400} y={50} width={340} height={280} fill={`url(#${id('softG')})`} />
              <path d={leftEdge} fill="none" stroke={`url(#${id('lightG')})`} strokeWidth={13} strokeLinejoin="miter" opacity={0.85} />
              {/* sıcak kenar ışığı (rim) + karşı kenarda lila (İKİZ) ince ışık */}
              <path d={rimOnRight ? rightEdge : leftEdge} fill="none" stroke={rim.color} strokeWidth={rimW} strokeLinejoin="miter" opacity={0.85 * (1 - emo.dim * 0.7)} />
              <path d={rimOnRight ? leftEdge : rightEdge} fill="none" stroke={C.lavender} strokeWidth={rimW * 0.7} strokeLinejoin="miter" opacity={0.45 * (1 - emo.dim * 0.6)} />
              {/* pencere çerçevesine vuran lila iç ışık */}
              {warm > 0.01 && <polygon points={pts(W)} fill="none" stroke={C.lavender} strokeWidth={4} strokeLinejoin="round" opacity={0.12 + 0.3 * warm} />}
            </g>
          </g>
          </g>

          {/* yatay = konuşma ışığı (ses nabzı): çekirdek yalnızca pencere altı boyunca, hale lila */}
          {barLight > 0.01 && (
            <g transform={svgM(sv.mBar)}>
              <rect x={L1(BAR_Y) - 2} y={BAR_Y - BAR_HALF - 2} width={L2(BAR_Y) - L1(BAR_Y) + 4} height={BAR_HALF * 2 + 4} rx={BAR_HALF + 2} fill={C.lavender} filter={`url(#${id('barGlow')})`} opacity={barLight} />
              <rect x={L1(BAR_Y) + 3} y={BAR_Y - BAR_HALF * 0.72} width={L2(BAR_Y) - L1(BAR_Y) - 6} height={BAR_HALF * 1.44} rx={BAR_HALF * 0.72} fill={C.talkCore} opacity={barLight * 0.85} />
            </g>
          )}

          {(['alert', 'think', 'sweat'] as StariMark[]).map((m) =>
            sMark(m) > 0 ? <Marks key={m} mark={m} frame={frame} seed={seed} op={sMark(m)} win={win} eyeCol={eyeC} /> : null,
          )}

          {p.showRig && (
            <g>
              {[PIV_L, PIV_R, BASE].map((q, i) => (
                <g key={i}>
                  <circle cx={q.x} cy={q.y} r={6} fill="none" stroke="#F2A93B" strokeWidth={2.2} />
                  <circle cx={q.x} cy={q.y} r={1.8} fill="#F2A93B" />
                </g>
              ))}
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// Anchor'lar (deterministik, idle hariç)
// ---------------------------------------------------------------------------
const toScene = (p: CharacterProps, q: P): P => {
  const sv = solve(p as StariProps, 0, false);
  return ap(chain(sv.place, sv.body), q);
};

export const stariAnchors: Anchors = {
  /** Baş = pencerenin (yüzün) merkezi — gözlerin arası. */
  head: (p) => {
    const sv = solve(p as StariProps, 0, false);
    const eg = placeEyes(sv.win, sv.emo, 0, 0);
    return ap(chain(sv.place, sv.body), {x: (eg.l.x + eg.r.x) / 2, y: (eg.l.y + eg.r.y) / 2});
  },
  /** Kolu yok: "eller" = A'nın iki dış kenarının orta noktası (obje yaslama/yerleştirme için). */
  hands: (p) => {
    const sv = solve(p as StariProps, 0, false);
    const a = toScene(p, ap(sv.mL, {x: L0(232), y: 232}));
    const b = toScene(p, ap(sv.mR, {x: R0(232), y: 232}));
    return a.x <= b.x ? {left: a, right: b} : {left: b, right: a};
  },
};

/** Sahne yerleşimi için ölçüler (scale=1, px). */
export const STARI_METRICS = {
  standHeight: STARI_HEIGHT,
  width: 275.6 * UNIT,
  pxPerLogoUnit: UNIT,
  /** İnsan kadrosuna (820 px) oran */
  vsHuman: STARI_HEIGHT / 820,
} as const;
