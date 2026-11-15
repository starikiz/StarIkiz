// Stari — Star İkiz maskotu (konsept «A Çatı», jüri seçimi). Yalnızca Stari ajanı düzenler.
// Kaynak: logodaki yeşil A harfi (izlenmiş yol, IoU 0.996) = gövde/çatı · A'nın iç üçgeni = çatı penceresi
// (logo zemini + şerit motifi) · iki lila İ noktası = gözler · A'nın ince yatayı = konuşma ışığı.
// Rehber §5: parçalar yalnızca köklerinden döner/ölçeklenir, bükülmez.
// PERGEL (compass) RİG: iki bacağın kökü A'nın sivri TEPESİNDEDİR. Glif, tepe → iç üçgen tepesi dikiş
// çizgisinden ikiye ayrılır (ince sol bacak · kalın sağ bacak+tepe). Bacaklar tepeden döner ve tepe→ayak
// ekseni boyunca ölçeklenir; dış kenarlar her pozda tepeden geçen DÜZ çizgiler olarak kalır (dirsek yok).
// Açılınca dikişte açılan kama, tepe-dikiş-pencere tepesi «kilit taşı» poligonuyla gövde renginde doldurulur.
// Yatay her pozda yatay (terazide) kalır ve pozlanmış iki iç kenar arasına poligon olarak çizilir.
// Dinlenme pozu (notr, idle=0) logodaki A ile piksel düzeyinde aynıdır (QC: IoU ≥ 0.97, StariFidelity).
// Ölçü: scale=1 -> ayakta boy 360 px (insan kadrosu 820 px; Stari ≈ insanın %44'ü). Bkz. tasarim/karakterler/stari.md
// Bileşen bir SVG <g> döndürür; sahnenin <svg>'si içinde kullanılır.
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {Anchors, CharacterProps, Expr, MouthShape, Point, Pose} from './contracts';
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
  spread: number; // derece (duygu ölçeği), iki bacak tepeden dışa (+) / içe (−) açılır
  spreadBias: number; // derece, + kalın bacak daha çok, − ince bacak daha çok
  curl: number; // derece, iki bacak aynı yöne (toplu dönüş) -> + sağa yaslanır, ayaklar yerde kalır
  droop: number; // 0..1 sarkma: ezilir, bacaklar kapanır, bakış düşer, ışık kısılır
  stretch: number; // −1..1 ezilme/uzama (sy = 1 + 0.15·s, sx = 1 − 0.08·s), tabandan
  size: number; // tekdüze ölçek (şefkat/utanmada hafif küçülme)
  tilt: number; // derece, duruş eğimi: bacakların toplu yaslanmasına çevrilir (iki ayak yerde, tepe yana kayar)
  lift: number; // logo birimi, havada tutulan yükseklik
  hop: number; // saniyede zıplama (0 = yok)
  hopH: number; // zıplama yüksekliği (logo birimi)
  sway: number; // derece, sallanma genliği
  swayHz: number; // sallanma hızı
  jitter: number; // titreme (logo birimi)
  glow: number; // 0..1 gövde parıltısı
  dim: number; // 0..1 ışık kısma / doygunluk düşürme
  darken: number; // 0..1 renk koyulaşması (utanma)
  flush: number; // 0..1 sıcak (şeftali) ton kayması (utanma: kızarma)
  warm: number; // 0..1 pencere içi lila ışık
  bar: number; // 0..1 yatay çizginin taban ışığı
  idle: number; // 0..1 nefes miktarı (dinleme: neredeyse hareketsiz)
  eyes: StariEyes;
  eyeScale: number;
  eyeAsym: number; // + sağ göz daha büyük
  lookX: number; // -1..1 (rig uzayı: flip ile birlikte aynalanır)
  lookY: number;
  mark: StariMark;
};

export type StariProps = CharacterProps & {
  /** İfade çapraz geçişi: exprFrom → expr, exprMix 0..1 (sahne `crossfade()` ile verir, 8–16 kare). */
  exprFrom?: Expr;
  exprMix?: number;
  /** Rehber tablosundaki duyguyu doğrudan seç (expr'i geçersiz kılar). */
  feel?: StariFeel;
  /** Geçişin başladığı duygu (feel için exprFrom karşılığı). exprMix ile karışır. */
  feelFrom?: StariFeel;
  /** Poz geçişi (ör. stand → sit): poseFrom → pose, poseMix 0..1. */
  poseFrom?: Pose;
  poseMix?: number;
  /** Duygu parametrelerini tek tek ez (ince ayar). */
  emotion?: Partial<StariEmotion>;
  /** Ağız karışımı (Elif ile aynı adlar): mouth → mouth2, mouthT 0..1. */
  mouth2?: MouthShape;
  mouthT?: number;
  /** Konuşma yoğunluğu 0..1 (yumuşatılmış ses genliği). Verilirse `mouth`tan türetilen nabızla büyük olan kullanılır. */
  talkLevel?: number;
  /** Zemin temas gölgesi (varsayılan: stand/sit açık, bust kapalı). */
  groundShadow?: boolean;
  /** Açık zemin için ince koyu kontur (STYLE.md: komşu rengin bir ton koyusu, ~2 px). */
  edge?: boolean;
  /** QC: dönme kökünü ve dikişi göster. */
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

const APEX: P = {x: 580.4, y: 71.6}; // sivri tepe = iki bacağın ortak kökü
const GROUND = 312.4; // yerleşim taban çizgisi (sahnedeki y buraya gelir)
const BASE: P = {x: 580, y: GROUND};
const R0 = (y: number) => 580.4 + (y - 71.6) * 0.5729; // sağ dış kenar
const C_APEX: P = {x: 529.3, y: 181.5}; // iç üçgen tepesi (dikişin alt ucu)
const L1 = (y: number) => 529.3 - (y - 181.5) * 0.5957; // pencere sol kenarı (ince bacak iç)
const L2 = (y: number) => 529.3 + (y - 181.5) * 0.5649; // pencere sağ kenarı (kalın bacak iç)
const L0 = (y: number) => 580.4 - (y - 71.6) * 0.5842; // sol dış kenar (üst düz segment)
const BAR_TOP = 269.3;
const BAR_BOT = 280.5;
const BAR_Y = (BAR_TOP + BAR_BOT) / 2; // 274.9
const BAR_HALF = (BAR_BOT - BAR_TOP) / 2; // 5.6
const IN_L_B: P = {x: L1(BAR_TOP), y: BAR_TOP}; // (477, 269.3)
const IN_R_B: P = {x: L2(BAR_TOP), y: BAR_TOP}; // (578.9, 269.3)
const OUT_L_MID: P = {x: 489.2, y: 227.7}; // sol dış kenar kırığı (logoda)
const OUT_L_LOW: P = {x: 443.4, y: 302.8};
/** bust: kesim çizgisi (rig y) — yatayın hemen altı; sahnedeki y bu çizgiye gelir. */
const BUST_Y = 292;

const pts = (a: P[]) => a.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

// Dikiş: tepe → iç üçgen tepesi, yukarı uzatılmış
const SEAM_UP: P = {x: APEX.x + (APEX.x - C_APEX.x) * ((APEX.y + 40) / (C_APEX.y - APEX.y)), y: -40};
const OV = 1.0; // parçalar arası bindirme (kenar yumuşatmasında saç teli boşluğu olmasın)
// Parça bölgeleri (yerel koordinat).
const REGION = {
  // ince bacak: dikişin solu (tepe üstü), iç üçgen tepesinin altında pencere sol kenarının solu
  legL: pts([
    {x: 380, y: -40},
    {x: SEAM_UP.x + OV, y: -40},
    {x: C_APEX.x + OV, y: C_APEX.y},
    {x: L1(340) + 0.5, y: 340},
    {x: 380, y: 340},
  ]),
  // kalın bacak + tepe: dikişin sağı; altta pencere sağ kenarı, yatayın altında gerçek iç kenar
  legR: pts([
    {x: SEAM_UP.x - OV, y: -40},
    {x: 820, y: -40},
    {x: 820, y: 340},
    {x: 600.2, y: 340},
    {x: 600.2, y: 311.1},
    {x: L2(BAR_BOT) - 0.4, y: BAR_BOT},
    {x: L2(BAR_TOP) - 0.4, y: BAR_TOP},
    {x: C_APEX.x - OV, y: C_APEX.y},
  ]),
};

// Ayak temas noktaları (yerel, izlenmiş yolun gerçek köşeleri)
const FOOT_L_C: P = {x: 449.2, y: 312.8}; // ince bacak kıvrık ayağın altı
const FOOT_L_OUT: P = {x: 441.9, y: 306.3};
const FOOT_R_IN: P = {x: 601.2, y: 311.1}; // kalın ayak iç köşe
const FOOT_R_OUT: P = {x: 717.5, y: 310.9}; // kalın ayak dış köşe
const FOOT_R_MID: P = {x: 659.35, y: 311};
const unit = (a: P, b: P): P => {
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  return {x: (b.x - a.x) / l, y: (b.y - a.y) / l};
};
const U_L = unit(APEX, FOOT_L_C);
// Kalın bacak cel gölgesi: tepeden tabana TEK düz çizgiyle ayrılan dar yüz (tabanda bacağın ~%24'ü).
// Kalın bacakla aynı afin dönüşümü alır -> her pozda düz kalır, eklem kırığı yok. Tepede şapka/leke oluşmaz.
const SHADE_STRIP: P[] = [
  {x: APEX.x, y: APEX.y - 2},
  {x: APEX.x + 40, y: APEX.y - 2},
  {x: 760, y: 340},
  {x: FOOT_R_OUT.x - 28 + (340 - FOOT_R_OUT.y) * ((FOOT_R_OUT.x - 28 - APEX.x) / (FOOT_R_OUT.y - APEX.y)), y: 340},
];

/** Pergel açısı: duygu derecesi başına bacak derecesi (tepe kökü orta eklemden ~2× uzun kol verir). */
const ANG = 0.6;
const MAX_ANG = 10; // bacak başına üst sınır (pencere tepesi tepeyi geçmez, silüet kırılmaz)
const MAX_CLOSE = 8; // iki bacağın toplam içe kapanma sınırı (derece)
const DROP_K = 0.5; // açılınca ayak yükselmesinin gövdeyi çökerten kısmı (kalanı eksen ölçeği kapatır)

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
/** Kökten, u ekseni boyunca ölçek (kalınlık korunur, kökten geçen doğrular doğru kalır). */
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
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};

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
  blush: '#FFB8E6', // parlak pembe-lila allık (keskin kenarlı, pencere içinde)
  glowLime: '#DFFF9A', // açık, doygun parıltı kaynağı (screen karışımı; lacivertte zeytin saçağı vermez)
  dimTo: '#7F8C99',
} as const;
const C = STARI_COLORS;

// ---------------------------------------------------------------------------
// Duygu tablosu
// ---------------------------------------------------------------------------
const E0: StariEmotion = {
  spread: 0, spreadBias: 0, curl: 0, droop: 0, stretch: 0, size: 1, tilt: 0, lift: 0, hop: 0, hopH: 0,
  sway: 0, swayHz: 0.5, jitter: 0, glow: 0, dim: 0, darken: 0, flush: 0, warm: 0.35, bar: 0.12, idle: 1,
  eyes: 'dot', eyeScale: 1, eyeAsym: 0, lookX: 0.15, lookY: 0, mark: 'none',
};
const e = (o: Partial<StariEmotion>): StariEmotion => ({...E0, ...o});

/** Rehber tablosu (§5.5) + sözleşmedeki ek ifadeler. Değerler tasarim/karakterler/stari.md'de belgelenir. */
export const STARI_FEELS: Record<StariFeel | 'tired' | 'teary' | 'laugh' | 'worried', StariEmotion> = {
  notr: E0,
  // Merak: yana eğik, parçalar öne açık — gövde sola yaslanır (ayaklar yerde), gözler yukarı
  merak: e({spread: 5, curl: -9, tilt: -3, stretch: 0.06, glow: 0.3, warm: 0.5, eyes: 'dot', eyeScale: 1.06, eyeAsym: 0.2, lookX: -0.85, lookY: -0.9, mark: 'think'}),
  // Şefkat: hafif küçülme, sıcak ışık, pencerede allık
  sefkat: e({spread: 2, size: 0.95, stretch: -0.12, tilt: 3, glow: 0.5, warm: 1, bar: 0.3, idle: 0.7, eyes: 'soft', lookX: 0.2, lookY: 0.2, mark: 'blush'}),
  // Mutluluk: dalga gibi açılma, parlama — zıplar
  mutluluk: e({spread: 9, stretch: 0.07, hop: 1.1, hopH: 18, sway: 2, swayHz: 1.1, glow: 0.9, warm: 0.75, bar: 0.55, eyes: 'happy', eyeScale: 1.05, lookX: 0, mark: 'sparkle'}),
  // Ürkme: kirpi gibi dikilme, yukarı fırlama — korkutucu değil, "şaşırdı ve dikkat kesildi"
  urkme: e({spread: 13, stretch: 1, lift: 24, jitter: 0.25, glow: 0.55, warm: 0.65, bar: 0.2, eyes: 'wide', eyeScale: 1.06, lookX: 0, lookY: -0.3, mark: 'alert'}),
  // Utanma: hafif koyulaşma + sıcak kızarma, titrer, yana döner; pencerede allık
  utanma: e({spread: -3, curl: -6, size: 0.96, stretch: -0.15, jitter: 0.5, darken: 0.12, flush: 1, glow: 0.1, warm: 0.9, bar: 0, idle: 0.6, eyes: 'narrow', lookX: -0.9, lookY: 0.7, mark: 'blush'}),
  // Üzüntü/hata: parçalar sarkar, ışık kısılır
  uzuntu: e({spread: 0, droop: 1, stretch: -0.15, tilt: 3, glow: 0, dim: 0.35, warm: 0.12, bar: 0, idle: 0.6, eyes: 'sad', lookX: 0.1, lookY: 0.2, mark: 'none'}),
  // Dinleme: ışık kısık, gözler kısık, hareketsiz — sese (sağa) doğru yaslanır
  dinleme: e({spread: 7, curl: 6, stretch: -0.12, glow: 0.05, dim: 0.18, warm: 0.25, bar: 0, idle: 0.25, eyes: 'narrow', lookX: 0.85, lookY: 0.1, mark: 'listen'}),
  // Yorgun: ince bacağa yaslanır, yayvan ve basık, yavaş sallanır (üzgünden ayrı: sarkma değil yüklenme)
  tired: e({spread: 9, spreadBias: -6, droop: 0.45, stretch: -0.2, sway: 2.2, swayHz: 0.22, glow: 0.05, dim: 0.22, warm: 0.15, bar: 0, idle: 0.7, eyes: 'tired', lookX: 0, lookY: 0.3, mark: 'none'}),
  // Gözü dolu: üzgünden hafif (droop .3, az kısık), pencere sıcak; dış kenardan süzülen gözyaşı damlası
  teary: e({spread: 2, droop: 0.3, jitter: 0.15, glow: 0.1, dim: 0.08, warm: 0.6, bar: 0, idle: 0.7, eyes: 'teary', lookX: 0, lookY: 0.1, mark: 'tear'}),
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

/** Ağız şekli -> konuşma nabzı. level: yatay ışığı/kalınlığı/boy nabzı · width: lila-beyaz çekirdeğin eni
 *  (geniş C/D tam en, yuvarlak E/F merkeze büzülür). A = dudak kapanması: yatay söner, incelir, gövde %1 basılır. */
export const STARI_MOUTH_TALK: Record<MouthShape, {level: number; width: number}> = {
  X: {level: 0, width: 1},
  A: {level: 0, width: 1},
  B: {level: 0.4, width: 1},
  C: {level: 0.62, width: 1},
  D: {level: 1, width: 1},
  E: {level: 0.8, width: 0.55},
  F: {level: 0.5, width: 0.4},
  G: {level: 0.35, width: 0.75},
  H: {level: 0.55, width: 0.85},
};

// Salınım frekansları ASLA karıştırılmaz (geç karelerde faz sıçraması olur): her duygunun salınım çıktısı
// kendi sabit frekansıyla hesaplanır, sonra çıktılar karıştırılır.
const OSC_KEYS = new Set<keyof StariEmotion>(['hop', 'hopH', 'sway', 'swayHz']);
const NUM_KEYS = (Object.keys(E0) as (keyof StariEmotion)[]).filter((k) => typeof E0[k] === 'number' && !OSC_KEYS.has(k));
const lerpEmo = (a: StariEmotion, b: StariEmotion, t: number): StariEmotion => {
  const o = {...b} as Record<string, unknown>;
  for (const k of NUM_KEYS) o[k] = lerp(a[k] as number, b[k] as number, t);
  return o as StariEmotion;
};

type Osc = {lift: number; land: number; swayDeg: number};
const osc = (emo: StariEmotion, fr: number, seed: number, live: boolean): Osc => {
  if (!live) return {lift: emo.lift, land: 0, swayDeg: 0};
  const t = fr / 30;
  let lift = emo.lift;
  let land = 0;
  if (emo.hop > 0) {
    const ph = Math.abs(Math.sin(Math.PI * emo.hop * t + seed));
    lift += emo.hopH * ph;
    land = Math.pow(1 - ph, 8); // yere değdiği an kısa ezilme
  } else if (emo.lift > 0) {
    lift += 3 * seeded(fr, seed + 7, 1.2); // havada hafif süzülme
  }
  const swayDeg = emo.sway * Math.sin(2 * Math.PI * emo.swayHz * t + seed);
  return {lift, land, swayDeg};
};

// ---------------------------------------------------------------------------
// Poz çözücü (bileşen + anchor'lar aynı fonksiyonu kullanır)
// ---------------------------------------------------------------------------
type Win = {apex: P; bl: P; br: P};
type Solved = {
  emo: StariEmotion;
  emoFrom?: StariEmotion;
  mixT: number;
  rL: number;
  rR: number;
  mL: Mat;
  mR: Mat;
  body: Mat; // rig -> sahne gövde dönüşümü (yerleşim hariç)
  place: Mat; // yerleşim (x, y, scale, flip, bust)
  win: Win; // göz yerleşimi için (kalınlaşmamış yatay)
  winDraw: Win; // çizim/kesim için (konuşurken yatay pencereye doğru kalınlaşır)
  keystone: P[] | null;
  envelope: P[]; // pozlanmış iki dış kenarın arasındaki kama (kilit taşı konturu silüeti aşmasın)
  barPoly: P[];
  barBot: [number, number]; // yatay alt çizgisinde iç kenarlar (hale klibi)
  barX: [number, number]; // yatay ortasında iç kenarlar
  yBar: number;
  barHalf: number;
  rClip: P[];
  groundR: number; // kalın bacağın zemin kırpma çizgisi (rig)
  leftEdge: [P, P];
  rightEdge: [P, P];
  shadeStrip: P[];
  lift: number;
  talk: number;
  talkW: number; // çekirdek eni (ağız şekli)
  closeA: number; // dudak kapanması ağırlığı (A)
  bw: number; // arkaya dönüş ağırlığı 0..1 (stand ↔ stand-back geçişi)
  back: boolean;
  bust: boolean;
  flipEff: boolean;
  idleLook: number;
};

const sitW = (pose?: Pose) => (pose === 'sit' ? 1 : 0);

const resolveEmotion = (p: StariProps): {emo: StariEmotion; from?: StariEmotion; target: StariEmotion; t: number} => {
  const key = p.feel ?? STARI_EXPR_MAP[p.expr ?? 'neutral'];
  const target = {...STARI_FEELS[key], ...(p.emotion ?? {})};
  const fromKey = p.feelFrom ?? (p.exprFrom ? STARI_EXPR_MAP[p.exprFrom] : undefined);
  if (fromKey && p.exprMix !== undefined && p.exprMix < 1) {
    const t = smooth(p.exprMix);
    const from = {...STARI_FEELS[fromKey], ...(p.emotion ?? {})};
    return {emo: lerpEmo(from, target, t), from, target, t};
  }
  return {emo: target, target, t: 1};
};

const solve = (p: StariProps, frame: number, live: boolean): Solved => {
  const seed = p.seed ?? 0;
  const pose = p.pose;
  // arkaya dönüş ağırlığı: stand ↔ stand-back geçişi poseMix ile yatayda basılarak döner (tek karede sıçramaz)
  const backNow = pose === 'stand-back' ? 1 : 0;
  const bw =
    p.poseFrom !== undefined && p.poseMix !== undefined && p.poseMix < 1 ? lerp(p.poseFrom === 'stand-back' ? 1 : 0, backNow, smooth(p.poseMix)) : backNow;
  const back = bw > 0.5;
  const bust = pose === 'bust';
  const {emo: e0, from, target, t: mixT} = resolveEmotion(p);
  const emo = {...e0};
  // oturma = yerleşik, alçalmış duruş (poz geçişi poseMix ile yumuşar)
  const sitAmt =
    p.poseFrom !== undefined && p.poseMix !== undefined && p.poseMix < 1 ? lerp(sitW(p.poseFrom), sitW(pose), smooth(p.poseMix)) : sitW(pose);
  emo.spread += 6 * sitAmt;
  emo.stretch -= 0.3 * sitAmt;
  // Duruş eğimi (emo.tilt) ve headTilt: bacakların toplu yaslanmasına çevrilir (tepe yana kayar, iki ayak
  // yerde kalır; devrilme yok). Tüm gövdenin tek ayak üstünde dönmesi yalnızca sallanmada + headTilt'in %15'i.
  const headTilt = p.headTilt ?? 0;
  emo.curl += (emo.tilt + headTilt * 0.8) / ANG;
  const idle = live ? emo.idle : 0;
  const fr = live ? frame : 0;

  // konuşma nabzı (ağız şekli -> seviye + çekirdek eni + dudak kapanması)
  const mT = clamp(p.mouthT ?? 0, 0, 1);
  const mA = p.mouth ? STARI_MOUTH_TALK[p.mouth] : undefined;
  const mB = p.mouth ? STARI_MOUTH_TALK[p.mouth2 ?? p.mouth] : undefined;
  const mouthTalk = mA && mB ? lerp(mA.level, mB.level, mT) : 0;
  const tl = p.talkLevel ?? 0;
  const talk = clamp(Math.max(mouthTalk, tl), 0, 1);
  const talkW = mA && mB && mouthTalk >= tl ? lerp(mA.width, mB.width, mT) : 1;
  const closeA = p.mouth ? (1 - tl) * lerp(+(p.mouth === 'A'), +((p.mouth2 ?? p.mouth) === 'A'), mT) : 0;

  // droop türetimi
  const spread = emo.spread - 4.5 * emo.droop;
  const stretch = emo.stretch - 0.9 * emo.droop;

  // Pergel açıları (SVG: + saat yönü). İnce bacak dışa = +, kalın bacak dışa = −. curl: ikisi aynı yöne (+ sağa yaslanma).
  // Toplam açıklık (rL − rR) −MAX_CLOSE..2·MAX_ANG arasında tutulur: pencere kapanıp çizgiye dönmez.
  let rL = clamp(ANG * (spread - emo.spreadBias * 0.5 + emo.curl), -MAX_ANG, MAX_ANG);
  let rR = clamp(ANG * (-(spread * 0.85 + emo.spreadBias * 0.5) + emo.curl), -MAX_ANG, MAX_ANG);
  const open0 = rL - rR;
  if (open0 < -MAX_CLOSE) {
    const fix = (-MAX_CLOSE - open0) / 2;
    rL += fix;
    rR -= fix;
  }

  // Zemin teması: tepe kökünden dönen ayak yükselir/alçalır. Gövde ortalama farkın DROP_K kadarı çöker;
  // kalan fark bacağın TEPEDEN eksen boyunca ölçeklenmesiyle kapanır (bükme yok). Kalın ayakta yukarı
  // kalkan köşe temas noktası olur, alçalan köşe zeminin altında kalır ve yalnızca o bacakta kırpılır.
  const rotL = about(R(rL), APEX);
  const yL = ap(rotL, FOOT_L_C).y;
  const rotR = about(R(rR), APEX);
  const cR = ap(rotR, FOOT_R_IN).y < ap(rotR, FOOT_R_OUT).y ? FOOT_R_IN : FOOT_R_OUT;
  const yR = ap(rotR, cR).y;
  const drop = DROP_K * ((FOOT_L_C.y - yL) + (cR.y - yR)) * 0.5;
  const kL = (FOOT_L_C.y - drop - APEX.y) / (yL - APEX.y);
  const kR = (cR.y - drop - APEX.y) / (yR - APEX.y);
  const mL = about(chain(R(rL), axisScale(U_L, kL)), APEX);
  const mR = about(chain(R(rR), axisScale(unit(APEX, cR), kR)), APEX);
  // ayaklar yerinde kalsın: toplu dönüşte tepe kayar, ayak ortası sabit
  const shiftX = ((ap(mL, FOOT_L_C).x - FOOT_L_C.x) + (ap(mR, FOOT_R_MID).x - FOOT_R_MID.x)) / 2;

  // pozlanmış iç kenarlar (pencere + yatay bunlardan)
  const liA = ap(mL, C_APEX);
  const liB = ap(mL, IN_L_B);
  const riA = ap(mR, C_APEX);
  const riB = ap(mR, IN_R_B);
  const xl = (y: number) => xAtY(liA, liB, y);
  const xr = (y: number) => xAtY(riA, riB, y);
  const apexW = lineX(liA, liB, riA, riB);

  // yatay: her pozda terazide; iki iç kenar arasında poligon. Konuşurken kalınlaşır (göz yerleşimi sabit kalır).
  const yBar = (ap(mL, {x: L1(BAR_Y), y: BAR_Y}).y + ap(mR, {x: L2(BAR_Y), y: BAR_Y}).y) / 2;
  const ky = 1 + 0.55 * talk - 0.25 * closeA; // kapanmada yatay incelir (dudak basılır)
  const ovB = Math.max(OV, 1.6 / (UNIT * (p.scale ?? 1))); // küçük ölçekte de dikiş görünmesin
  const barHalf = BAR_HALF * ky;
  const yT = yBar - barHalf;
  const yB = yBar + barHalf;
  const barPoly: P[] = [
    {x: xl(yT) - ovB, y: yT},
    {x: xr(yT) + ovB, y: yT},
    {x: xr(yB) + ovB, y: yB},
    {x: xl(yB) - ovB, y: yB},
  ];
  const y0 = yBar - BAR_HALF;
  const win: Win = {apex: apexW, bl: {x: xl(y0), y: y0}, br: {x: xr(y0), y: y0}};
  const winDraw: Win = {apex: apexW, bl: {x: xl(yT), y: yT}, br: {x: xr(yT), y: yT}};
  // kilit taşı: açılınca dikişte açılan kama (tepe · iki dikiş ucu · pencere tepesi)
  // Her pozda çizilir: bacaklar farklı eksenlerde ölçeklendiği için toplu yaslanmada (rL ≈ rR) da dikiş kaması açılabilir.
  // Kapanırken bacakların örtüştüğü alanda kalır; zarf klibi + pencere kesimi silüeti korur.
  const keystone: P[] | null = Math.hypot(liA.x - riA.x, liA.y - riA.y) > 0.01 || Math.abs(rL - rR) > 0.02 ? [APEX, liA, apexW, riA] : null;
  const eL = unit(APEX, ap(mL, OUT_L_MID));
  const eR = unit(APEX, ap(mR, FOOT_R_OUT));
  const envelope: P[] = [APEX, {x: APEX.x + eL.x * 400, y: APEX.y + eL.y * 400}, {x: APEX.x + eR.x * 400, y: APEX.y + eR.y * 400}];

  // kalın bacak sol dış kenarı aşmasın (içe kapanırken)
  const qL = ap(mL, OUT_L_MID);
  const dL = unit(APEX, qL);
  const rClip: P[] = [
    {x: APEX.x - dL.x * 400, y: APEX.y - dL.y * 400},
    {x: APEX.x + dL.x * 400, y: APEX.y + dL.y * 400},
    {x: 1400, y: APEX.y + dL.y * 400},
    {x: 1400, y: APEX.y - dL.y * 400},
  ];

  // salınımlar: kaynak ve hedef duygu kendi frekanslarıyla, çıktılar karışır
  const oB = osc(target, fr, seed, live);
  const oA = from ? osc(from, fr, seed, live) : oB;
  const still = 1 - sitAmt;
  const lift = lerp(oA.lift, oB.lift, mixT) * still;
  const land = lerp(oA.land, oB.land, mixT) * still;
  const swayDeg = lerp(oA.swayDeg, oB.swayDeg, mixT);

  // ezilme/uzama + nefes + konuşma ölçeği (tabandan)
  const br = breathe(fr, seed) * idle;
  const size = emo.size;
  // konuşma: yalnızca dikeyde %3.5 uzama (soluk alma), dudak kapanmasında %1 basılma
  const sy = size * (1 + 0.15 * stretch) * (1 + 0.007 * br) * (1 - 0.07 * land) * (1 + 0.035 * talk) * (1 - 0.01 * closeA);
  const turn = Math.max(0.12, Math.abs(Math.cos(Math.PI * bw))); // arkaya dönüş: yatayda basılıp aynalanır
  const sx = size * (1 - 0.08 * stretch) * (1 - 0.003 * br) * (1 + 0.05 * land) * (1 - 0.05 * Math.abs(p.headTurn ?? 0)) * turn;
  const scaleM = about(S(sx, sy), BASE);

  // eğim: yaslandığı taraftaki ayağın üstünde (devrilme değil, tek ayağa yüklenme)
  const tilt = clamp(headTilt * 0.15 + swayDeg, -6, 6);
  const pre = chain(scaleM, T(-shiftX, drop));
  const pivot = tilt >= 0 ? ap(pre, ap(mR, FOOT_R_OUT)) : ap(pre, ap(mL, FOOT_L_OUT));
  // titreme: ölçüşemez düşük frekanslı sinüsler (~6–14 Hz), zarf sabit (mutlak kareden bağımsız)
  const jx = emo.jitter * (0.6 * Math.sin(fr * 1.31 + seed * 7.1) + 0.4 * Math.sin(fr * 2.07 + seed * 3.3));
  const jy = emo.jitter * 0.6 * (0.6 * Math.sin(fr * 1.73 + seed * 5.7) + 0.4 * Math.sin(fr * 2.91 + seed * 1.9));
  const body = chain(T(jx, jy - lift), about(R(tilt), pivot), pre);

  const scale = p.scale ?? 1;
  const flipEff = !!p.flip !== back; // arkadan görünüş = ayna (A'nın arkası); bw 0.5'te (en ince anda) döner
  const s = UNIT * scale;
  const place = chain(T(p.x, p.y), S(flipEff ? -s : s, s), T(-BASE.x, bust ? -BUST_Y : -BASE.y));

  const idleLook = live ? 0.25 * idle * seeded(fr, seed + 11, 0.45) : 0;
  return {
    emo, emoFrom: from, mixT, rL, rR, mL, mR, body, place, win, winDraw, keystone, envelope, barPoly,
    barBot: [xl(yB), xr(yB)], barX: [xl(yBar), xr(yBar)], yBar, barHalf, rClip, groundR: 311.0 - drop + 0.3,
    leftEdge: [APEX, ap(mL, OUT_L_LOW)], rightEdge: [APEX, ap(mR, FOOT_R_OUT)],
    shadeStrip: SHADE_STRIP.map((q) => ap(mR, q)),
    lift, talk, talkW, closeA, bw, back, bust, flipEff, idleLook,
  };
};

// ---------------------------------------------------------------------------
// Gözler (İ noktaları) — pencere içinde, her pozda parlama noktası korunur
// ---------------------------------------------------------------------------
type EyeGeo = {l: P; r: P; rad: number; rl: number; rr: number};
const placeEyes = (win: Win, emo: StariEmotion, lookX: number, lookY: number): EyeGeo => {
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
  const inset = rad * (1 + Math.abs(emo.eyeAsym) * 0.5) * 1.17 + 2.5; // büyük göz de pencereye sığsın
  const cMid = (xl + xr) / 2;
  const half = Math.max(rad * 1.06, Math.min((xr - xl) / 2 - inset, rad * 1.45));
  const slack = Math.max(0, (xr - xl) / 2 - inset - half);
  const cx = cMid + Math.max(-slack, Math.min(slack, lookX * 4.5));
  const rl = rad * (1 - emo.eyeAsym * 0.5);
  const rr = rad * (1 + emo.eyeAsym * 0.5);
  return {l: {x: cx - half, y: ey + (rad - rl) * 0.5}, r: {x: cx + half, y: ey - (rr - rad) * 0.3}, rad, rl, rr};
};

const Eye: React.FC<{c: P; r: number; side: -1 | 1; shape: StariEyes; open: number; squash: number; col: string; lx: number; ly: number; uid: string; frame: number}> = ({
  c, r, side, shape, open: openIn, squash: sqIn, col, lx, ly, uid, frame,
}) => {
  // kapalı göz kaybolmasın: en az ince bir lila çizgi kalır
  const open = Math.max(openIn, 0.13);
  const sq = Math.max(sqIn, 0.15); // yay gözler (happy/soft/squeeze) yalnızca geçişte basılır
  const hl = (k = 0.27, op = 0.9) => (
    <circle cx={c.x - r * 0.34 + lx * r * 0.08} cy={c.y - r * 0.4 * open + ly * r * 0.06} r={r * k} fill="#FFFFFF" opacity={op} />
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
  switch (shape) {
    case 'happy':
      return (
        <path d={`M ${c.x - r * 1.05} ${c.y + r * 0.4 * sq} Q ${c.x} ${c.y - r * 1.5 * sq} ${c.x + r * 1.05} ${c.y + r * 0.4 * sq}`} fill="none" stroke={col} strokeWidth={r * 0.62} strokeLinecap="round" />
      );
    case 'soft':
      return (
        <path d={`M ${c.x - r * 1.0} ${c.y + r * 0.1 * sq} Q ${c.x} ${c.y - r * 0.85 * sq} ${c.x + r * 1.0} ${c.y + r * 0.1 * sq}`} fill="none" stroke={col} strokeWidth={r * 0.5} strokeLinecap="round" />
      );
    case 'squeeze': {
      // gülme: > <
      const dx = -side * r * 0.95;
      return (
        <path d={`M ${c.x - dx} ${c.y - r * 0.75 * sq} L ${c.x + dx * 0.55} ${c.y} L ${c.x - dx} ${c.y + r * 0.75 * sq}`} fill="none" stroke={col} strokeWidth={r * 0.55} strokeLinecap="round" strokeLinejoin="round" />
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
      // gözü dolu: alt kirpik hizasında parlak lila-beyaz su çizgisi + titreşen büyük parlama
      const shimmer = r * 0.32 + 0.04 * r * Math.sin(frame / 3);
      return lidClip(-1.05, -0.35, `${uid}lid${side}`, (
        <g>
          <ellipse cx={c.x} cy={c.y} rx={r} ry={r * 1.05 * open} fill={col} />
          {open > 0.5 && (
            <>
              <path d={`M ${c.x - r * 0.8} ${c.y + r * 0.55} Q ${c.x} ${c.y + r * 0.9} ${c.x + r * 0.8} ${c.y + r * 0.55}`} fill="none" stroke={C.talkCore} strokeWidth={r * 0.28} strokeLinecap="round" />
              <circle cx={c.x - r * 0.3 + lx * r * 0.08} cy={c.y - r * 0.28} r={shimmer} fill="#FFFFFF" opacity={0.95} />
              <circle cx={c.x + r * 0.36} cy={c.y + r * 0.12} r={r * 0.13} fill="#FFFFFF" opacity={0.85} />
            </>
          )}
        </g>
      ));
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
// Vurgu işaretleri — hepsi İ noktası (daire); logoda yıldız yok.
// Geçişte opaklıkla değil ÖLÇEKLE solar (k = 0..1): renk hep doygun kalır, lacivertte gri lekeye dönmez.
// ---------------------------------------------------------------------------
const Marks: React.FC<{mark: StariMark; frame: number; seed: number; k: number; eyeCol: string; tear?: {a: P; b: P; n: P}}> = ({mark, frame, seed, k, eyeCol, tear}) => {
  if (mark === 'none' || k <= 0.01) return null;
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
        <g>
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y + 3 * seeded(frame, seed + i, 2)} r={d.r * tw(i) * k} fill={d.c} />
          ))}
        </g>
      );
    }
    case 'alert': {
      // üç yumuşak nokta, tepenin üstünde yelpaze (korku çizgisi değil)
      const c = {x: APEX.x, y: APEX.y - 6};
      return (
        <g>
          {[-128, -90, -52].map((a, i) => {
            const rr = 34 + (i === 1 ? 8 : 0) + 3 * seeded(frame, seed + i, 3);
            const t = (a * Math.PI) / 180;
            return <circle key={i} cx={c.x + rr * Math.cos(t)} cy={c.y + rr * Math.sin(t)} r={(i === 1 ? 8 : 6.5) * k} fill={i === 1 ? C.lime : C.lavender} />;
          })}
        </g>
      );
    }
    case 'think': {
      const rise = (frame % 60) / 60;
      return (
        <g>
          {[
            {x: 520, y: 52, r: 6},
            {x: 494, y: 26, r: 8.5},
            {x: 460, y: -6, r: 11.5},
          ].map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y - 4 * Math.sin(2 * Math.PI * (rise + i * 0.2))} r={d.r * k} fill={i === 2 ? C.lime : C.lavender} />
          ))}
        </g>
      );
    }
    case 'listen': {
      // sağdan gelen ses yayları, noktalardan (nabız boyutla)
      const src = {x: 820, y: 186};
      const arcs = [44, 68, 92];
      const ph = (frame % 45) / 45;
      return (
        <g>
          {arcs.map((rr, j) =>
            [-24, -8, 8, 24].map((a, i) => {
              const t = ((180 + a) * Math.PI) / 180;
              const pulse = ((j / 3 + 1 - ph) % 1);
              return <circle key={`${j}-${i}`} cx={src.x + rr * Math.cos(t)} cy={src.y + rr * Math.sin(t)} r={(4.6 - j * 0.5) * (0.5 + 0.5 * pulse) * k} fill={eyeCol} />;
            }),
          )}
        </g>
      );
    }
    case 'sweat':
      return <circle cx={668} cy={128 + ((frame % 40) / 40) * 10} r={7 * k} fill={C.talkCore} />;
    case 'tear': {
      // pencerenin dış-alt köşesi hizasından ince bacağın dış kenarı boyunca süzülen damla (30 kare döngü)
      if (!tear) return null;
      const t = ((frame + seed * 11) % 30) / 30;
      const u = 0.5 - 0.5 * Math.cos(Math.PI * t); // yumuşak hızlanma/yavaşlama
      const s = Math.sin(Math.PI * t); // iki uçta ölçekle solar
      const r = 8 * k * Math.min(1, s * 1.6);
      if (r < 0.3) return null;
      const off = 7.5; // kenardan dışarı (lacivert zemin üstünde okunur)
      const cx = lerp(tear.a.x, tear.b.x, u) + tear.n.x * off;
      const cy = lerp(tear.a.y, tear.b.y, u) + tear.n.y * off;
      return (
        <path
          d={`M ${cx} ${cy - 2.1 * r} Q ${cx + 1.05 * r} ${cy - 0.6 * r} ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} Q ${cx - 1.05 * r} ${cy - 0.6 * r} ${cx} ${cy - 2.1 * r} Z`}
          fill={C.talkCore}
        />
      );
    }
    default:
      return null; // blush: pencere klibi içinde çizilir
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
  const {emo, back, win, winDraw, talk} = sv;
  // arkaya dönerken gözler ve pencere ışığı ilk yarıda söner
  const frontK = 1 - smooth(sv.bw * 2);

  // renkler (ölçülen logo renkleri)
  const baseC = mix(mix(mix(C.lime, C.dimTo, emo.dim * 0.55), shade(C.lime, 0.45), emo.darken), C.rim, 0.12 * emo.flush);
  const shadeC = shade(baseC, 0.16);
  const lightC = tint(baseC, 0.4);
  const eyeC = mix(mix(C.lavender, '#8A86A0', emo.dim * 0.5), '#FFFFFF', talk * 0.15);
  const talkCurve = Math.pow(talk, 0.8);
  // Yatay ışığı: konuşma dinlenme seviyesinin YERİNE geçer (üstüne eklenmez). Dinlenme seviyesi 0.45'te tavanlanır,
  // nefes nabzı ±%5 ve konuşurken susar (hece gibi okunmasın). Dudak kapanması (A) o karede yatayı söndürür.
  const idleBar = emo.bar * (1 + 0.05 * emo.idle * (1 - talk) * Math.sin(frame / 17 + seed));
  const barLight = (back ? talkCurve * 0.3 : lerp(Math.min(idleBar, 0.45), 1, talkCurve)) * (1 - sv.closeA);
  // duygu ışığı yatayı beyaza değil lilaya çeker (logo yatayı korunur); kapanmada bir ton koyulaşır
  const barFill = mix(mix(baseC, C.lavender, 0.35 * Math.min(1, emo.bar) * (1 - sv.closeA)), shade(baseC, 0.22), sv.closeA);
  const coreOp = talkCurve * 0.85 * (back ? 0.3 : 1); // lila-beyaz çekirdek YALNIZCA konuşurken
  const warm = Math.min(1, emo.warm + talkCurve * 0.45) * frontK;

  const rim = {...DEFAULT_RIM, ...(p.rim ?? {})};
  const rimOnRight = (rim.side === 'right') !== sv.flipEff;
  const pxPerUnit = UNIT * scale;
  // ince sıcak bant: ekranda ~2 px kalır (kontur maskede yarıya kesilir)
  const rimW = Math.max(1.2, Math.min(9, 4.4 / Math.max(pxPerUnit, 0.05)));
  // kilit taşı konturu: ölçekten bağımsız ≥ ~1.2 px bindirme (dikiş saç teli kalmasın); zarf klibiyle silüeti aşmaz
  const ksW = Math.max(1.4, 2.4 / Math.max(pxPerUnit, 0.05));
  const edgeLine = (a: [P, P]) => `M ${a[0].x} ${a[0].y} L ${a[1].x} ${a[1].y}`;
  const leftEdge = edgeLine(sv.leftEdge);
  const rightEdge = edgeLine(sv.rightEdge);

  // gözler — p.lookX ekran uzayında (Hasan gibi flip'te çevrilir), duygunun bakışı rig uzayında (gövdeyle aynalanır)
  const fs = sv.flipEff ? -1 : 1;
  const baseLook = p.lookX !== undefined ? p.lookX * fs : emo.lookX;
  const lookX = clamp(baseLook + (p.headTurn ?? 0) * 0.6 * fs + sv.idleLook, -1, 1);
  const lookY = clamp((p.lookY ?? emo.lookY) + emo.droop * 0.8, -1, 1);
  const eg0 = placeEyes(win, emo, lookX, lookY);
  // açık ünlülerde gözler hafifçe kalkar (soluk alma)
  const eUp = -1.5 * talk;
  const eg = {...eg0, l: {x: eg0.l.x, y: eg0.l.y + eUp}, r: {x: eg0.r.x, y: eg0.r.y + eUp}};
  const blinkOpen = 1 - blink(frame, seed);
  const fromShape = sv.emoFrom?.eyes;
  const crossEyes = !!fromShape && fromShape !== emo.eyes && sv.mixT < 1;
  // göz biçimi değişimi = göz kırparak takas (gözler kapalıyken biçim değişir; hayalet üst üste binme yok)
  const dip = crossEyes ? Math.abs(1 - 2 * sv.mixT) : 1;
  const eyeShape: StariEyes = crossEyes && sv.mixT < 0.5 ? fromShape! : emo.eyes;
  const eyeOpen = Math.min(blinkOpen, dip);

  const markKs: {mark: StariMark; k: number}[] = [];
  if (frontK > 0.01) {
    if (sv.emoFrom && sv.emoFrom.mark !== emo.mark && sv.mixT < 1) {
      markKs.push({mark: sv.emoFrom.mark, k: (1 - sv.mixT) * frontK});
      markKs.push({mark: emo.mark, k: sv.mixT * frontK});
    } else markKs.push({mark: emo.mark, k: frontK});
  }
  const mk = (m: StariMark) => markKs.filter((o) => o.mark === m).reduce((a, o) => a + o.k, 0);

  // parçalar (fill verilerek tekrar kullanılır: renk, silüet maskesi, parıltı, kontur)
  const parts = (fill: string, barF: string = fill) => (
    <>
      {sv.keystone && (
        <g clipPath={`url(#${id('env')})`}>
          <polygon points={pts(sv.keystone)} fill={fill} stroke={fill} strokeWidth={ksW} strokeLinejoin="round" />
        </g>
      )}
      <polygon points={pts(sv.barPoly)} fill={barF} />
      <g transform={svgM(sv.mL)}>
        <g mask={`url(#${id('m-legL')})`}>
          <path d={A_SOLID} fill={fill} />
        </g>
      </g>
      <g clipPath={`url(#${id('groundR')})`}>
        <g clipPath={`url(#${id('rclip')})`}>
          <g transform={svgM(sv.mR)}>
            <g mask={`url(#${id('m-legR')})`}>
              <path d={A_SOLID} fill={fill} />
            </g>
          </g>
        </g>
      </g>
    </>
  );

  const W = [winDraw.apex, winDraw.br, winDraw.bl];
  const wMidX = (win.bl.x + win.br.x) / 2;
  const wW = win.br.x - win.bl.x;
  const wcx = (eg.l.x + eg.r.x) / 2;
  const wcy = (eg.l.y + eg.r.y) / 2;
  const shadowK = Math.max(0.4, 1 - sv.lift / 70);
  const groundAt = ap(sv.place, BASE);
  const showShadow = p.groundShadow ?? !sv.bust;
  const blushK = mk('blush');
  const edgeR = 1.4 / Math.max(pxPerUnit, 0.05);
  const [bx0, bx1] = sv.barX;
  const yBot = sv.yBar + sv.barHalf;
  // hale klibi: pencere + yatay (yatayın altındaki açık lacivert bacak arasına lila sızmaz)
  const haloClip = [winDraw.apex, {x: sv.barBot[1] + OV, y: yBot}, {x: sv.barBot[0] - OV, y: yBot}];
  // çekirdek: eni ağız şekline göre (yuvarlak ünlüler merkeze büzülür)
  const coreW = Math.max(sv.barHalf * 1.44, (bx1 - bx0 - 6) * sv.talkW);
  const coreX = (bx0 + bx1) / 2 - coreW / 2;
  // gözyaşı yolu: pencere alt hizasından ince bacağın (pozlanmış) dış kenarı boyunca aşağı
  const oL = sv.leftEdge[1];
  const tearY0 = (winDraw.bl.y + winDraw.apex.y) / 2 + 10;
  const tearY1 = Math.min(oL.y - 8, yBot + 18);
  const outN = (() => {
    const d = unit(APEX, oL);
    return {x: d.y, y: -d.x}; // kenarın dış normali (sola)
  })();
  const tear = {a: {x: xAtY(APEX, oL, tearY0), y: tearY0}, b: {x: xAtY(APEX, oL, tearY1), y: tearY1}, n: outN.x < 0 ? outN : {x: -outN.x, y: -outN.y}};

  const bodyLayers = (
    <g transform={svgM(sv.body)}>
      <defs>
        {(['legL', 'legR'] as const).map((k) => (
          <mask key={k} id={id(`m-${k}`)} maskUnits="userSpaceOnUse" x={300} y={-60} width={600} height={440}>
            <polygon points={REGION[k]} fill="#FFFFFF" />
          </mask>
        ))}
        <clipPath id={id('groundR')}>
          <rect x={300} y={-200} width={600} height={sv.groundR + 200} />
        </clipPath>
        <clipPath id={id('rclip')}>
          <polygon points={pts(sv.rClip)} />
        </clipPath>
        <clipPath id={id('env')}>
          <polygon points={pts(sv.envelope)} />
        </clipPath>
        <clipPath id={id('halo')}>
          <polygon points={pts(haloClip)} />
        </clipPath>
        <mask id={id('cut')} maskUnits="userSpaceOnUse" x={300} y={-60} width={600} height={440}>
          <rect x={300} y={-60} width={600} height={440} fill="#FFFFFF" />
          <polygon points={pts(W)} fill="#000000" />
        </mask>
        <mask id={id('sil')} maskUnits="userSpaceOnUse" x={300} y={-60} width={600} height={440}>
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
          <stop offset="1" stopColor={shadeC} stopOpacity={0.3} />
        </linearGradient>
        <radialGradient id={id('winG')} gradientUnits="userSpaceOnUse" cx={wcx} cy={wcy} r={wW * 0.62}>
          <stop offset="0" stopColor={C.lavender} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.lavender} stopOpacity={0} />
        </radialGradient>
        <filter id={id('glowW')} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <filter id={id('barGlow')} x="-30%" y="-400%" width="160%" height="900%">
          <feGaussianBlur stdDeviation={4.5 + 2.5 * talk} />
        </filter>
        <filter id={id('soft')} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={2.5} />
        </filter>
        <filter id={id('blushF')} x="-50%" y="-80%" width="200%" height="260%">
          <feGaussianBlur stdDeviation={0.7} />
        </filter>
        {p.edge && (
          <filter id={id('edgeF')} x="-10%" y="-10%" width="120%" height="120%">
            <feMorphology operator="dilate" radius={edgeR} />
          </filter>
        )}
      </defs>

      {/* parıltı: tek geniş hale, screen karışımı (lacivertte zeytin saçağı yok); nötrde kapalı — logo gibi keskin */}
      {emo.glow > 0.02 && (
        <g filter={`url(#${id('glowW')})`} opacity={Math.min(0.35, 0.35 * emo.glow)} style={{mixBlendMode: 'screen'}}>
          {parts(C.glowLime)}
        </g>
      )}

      {mk('sparkle') > 0 && <Marks mark="sparkle" frame={frame} seed={seed} k={mk('sparkle')} eyeCol={eyeC} />}
      {mk('listen') > 0 && <Marks mark="listen" frame={frame} seed={seed} k={mk('listen')} eyeCol={eyeC} />}

      {/* açık zemin konturu */}
      {p.edge && <g filter={`url(#${id('edgeF')})`}>{parts(shade(C.lime, 0.35))}</g>}

      {/* PENCERE: logo zemini + şerit motifi + lila iç ışık + allık + gözler */}
      <polygon points={pts(W)} fill={C.window} stroke={C.window} strokeWidth={1.2} strokeLinejoin="round" />
      <g clipPath={`url(#${id('win')})`}>
        <g opacity={back ? 0.45 : 0.9 - emo.dim * 0.4}>
          <rect x={wMidX - wW * 0.36} y={win.apex.y - 5} width={wW * 0.12} height={140} fill={C.stripeDark} />
          <rect x={wMidX + wW * 0.25} y={win.apex.y - 5} width={wW * 0.1} height={140} fill={C.stripeMid} />
          {/* logodaki ince beyaz şerit: önden gözlerin arasından geçip "kukla ipi" gibi okunmasın diye yalnızca arkadan */}
          {back && <rect x={wMidX + wW * 0.12} y={win.apex.y - 5} width={3} height={140} fill={C.stripeWhite} opacity={0.3} />}
        </g>
        {warm > 0.01 && <rect x={win.bl.x - 10} y={win.apex.y - 10} width={wW + 20} height={140} fill={`url(#${id('winG')})`} opacity={warm * 0.8} />}
        {frontK > 0.01 && (
          <g opacity={frontK}>
            {blushK > 0.01 && (
              <g filter={`url(#${id('blushF')})`} opacity={0.85}>
                <ellipse cx={eg.l.x - eg.rl * 0.2} cy={eg.l.y + eg.rl * 0.75} rx={eg.rl * 0.78 * blushK} ry={eg.rl * 0.3 * blushK} fill={C.blush} />
                <ellipse cx={eg.r.x + eg.rr * 0.2} cy={eg.r.y + eg.rr * 0.75} rx={eg.rr * 0.78 * blushK} ry={eg.rr * 0.3 * blushK} fill={C.blush} />
              </g>
            )}
            <Eye c={eg.l} r={eg.rl} side={-1} shape={eyeShape} open={eyeOpen} squash={dip} col={eyeC} lx={lookX} ly={lookY} uid={id('eL')} frame={frame} />
            <Eye c={eg.r} r={eg.rr} side={1} shape={eyeShape} open={eyeOpen} squash={dip} col={eyeC} lx={lookX} ly={lookY} uid={id('eR')} frame={frame} />
          </g>
        )}
      </g>

      {/* yatay halesi: gövdenin altında, pencere+yatay üçgenine kırpılı -> yalnızca pencerenin alt kısmı lila aydınlanır */}
      {barLight > 0.01 && (
        <g clipPath={`url(#${id('halo')})`}>
          <rect x={coreX - 2} y={sv.yBar - sv.barHalf - 2} width={coreW + 4} height={sv.barHalf * 2 + 4} rx={sv.barHalf + 2} fill={C.lavender} filter={`url(#${id('barGlow')})`} opacity={barLight} />
        </g>
      )}

      {/* GÖVDE: parçalar + pozlanmış uzayda ışık/gölge; pencere her pozda kesilir */}
      <g mask={`url(#${id('cut')})`}>
        {parts(baseC, barFill)}
        <g mask={`url(#${id('sil')})`}>
          <polygon points={pts(sv.shadeStrip)} fill={shadeC} />
          <rect x={400} y={50} width={340} height={280} fill={`url(#${id('softG')})`} />
          <g filter={`url(#${id('soft')})`}>
            <path d={leftEdge} fill="none" stroke={`url(#${id('lightG')})`} strokeWidth={8} opacity={0.5} />
          </g>
          {/* sıcak kenar ışığı (rim) — ince bant */}
          <path d={rimOnRight ? rightEdge : leftEdge} fill="none" stroke={rim.color} strokeWidth={rimW} opacity={0.85 * (1 - emo.dim * 0.7)} />
        </g>
      </g>

      {/* yatay = konuşma ışığı (ses nabzı): lila-beyaz çekirdek yalnızca konuşurken, eni ağız şekline göre */}
      {coreOp > 0.01 && (
        <rect x={coreX} y={sv.yBar - sv.barHalf * 0.72} width={coreW} height={sv.barHalf * 1.44} rx={sv.barHalf * 0.72} fill={C.talkCore} opacity={coreOp} />
      )}

      {(['alert', 'think', 'sweat', 'tear'] as StariMark[]).map((m) => (mk(m) > 0 ? <Marks key={m} mark={m} frame={frame} seed={seed} k={mk(m)} eyeCol={eyeC} tear={tear} /> : null))}

      {p.showRig && (
        <g>
          <line x1={sv.leftEdge[0].x} y1={sv.leftEdge[0].y} x2={ap(sv.mL, C_APEX).x} y2={ap(sv.mL, C_APEX).y} stroke="#F2A93B" strokeWidth={1.4} strokeDasharray="4 3" />
          {[APEX, BASE].map((q, i) => (
            <g key={i}>
              <circle cx={q.x} cy={q.y} r={6} fill="none" stroke="#F2A93B" strokeWidth={2.2} />
              <circle cx={q.x} cy={q.y} r={1.8} fill="#F2A93B" />
            </g>
          ))}
        </g>
      )}
    </g>
  );

  return (
    <g>
      {showShadow && (
        <ellipse cx={groundAt.x} cy={groundAt.y + 4 * pxPerUnit} rx={150 * pxPerUnit * shadowK * emo.size} ry={11 * pxPerUnit * shadowK} fill="#000814" opacity={0.4 * (0.55 + 0.45 * shadowK)} />
      )}
      <g transform={svgM(sv.place)}>
        {sv.bust ? (
          <>
            <defs>
              <clipPath id={id('bust')}>
                <rect x={200} y={-400} width={800} height={400 + BUST_Y} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${id('bust')})`}>{bodyLayers}</g>
          </>
        ) : (
          bodyLayers
        )}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// Anchor'lar (deterministik, idle hariç)
// ---------------------------------------------------------------------------
const toScene = (sv: Solved, q: P): P => ap(chain(sv.place, sv.body), q);

export const stariAnchors: Anchors = {
  /** Baş = pencerenin (yüzün) merkezi — gözlerin arası. */
  head: (p) => {
    const sv = solve(p as StariProps, 0, false);
    const eg = placeEyes(sv.win, sv.emo, 0, 0);
    return toScene(sv, {x: (eg.l.x + eg.r.x) / 2, y: (eg.l.y + eg.r.y) / 2});
  },
  /** Kolu yok: "eller" = A'nın iki dış kenarının orta noktası (obje yaslama/yerleştirme için). */
  hands: (p) => {
    const sv = solve(p as StariProps, 0, false);
    const a = toScene(sv, ap(sv.mL, {x: L0(232), y: 232}));
    const b = toScene(sv, ap(sv.mR, {x: R0(232), y: 232}));
    return a.x <= b.x ? {left: a, right: b} : {left: b, right: a};
  },
};

/** Sahne yerleşimi için ölçüler (scale=1, px). */
export const STARI_METRICS = {
  standHeight: STARI_HEIGHT,
  width: 275.6 * UNIT,
  pxPerLogoUnit: UNIT,
  /** bust: sahnedeki y = yatayın hemen altındaki kesim çizgisi; görünen boy (px, scale=1) */
  bustHeight: (BUST_Y - APEX.y) * UNIT,
  /** İnsan kadrosuna (820 px) oran */
  vsHuman: STARI_HEIGHT / 820,
} as const;
