// Nermin Teyze — kat maliki (64). Meraklı, sıcakkanlı, biraz endişeli.
// İmza öğeler: gümüş topuz saç · zincirli yuvarlak gözlük · erik moru hırka (krem bluz, sıcak gri etek, düz ayakkabı).
// Yerel koordinat: ayak tabanı (0,0), yukarısı negatif y. scale=1 -> ayakta boy ≈ 820 px.
// 3/4 duruş: karakter ekran sağına döner. Yakın taraf = yerel -x (sol), uzak taraf = +x (sağ, daraltılmış).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {Anchors, Arms, CharacterProps, Expr, MouthShape, Point} from './contracts';
import {STAND_HEIGHT} from './contracts';
import {blink, breathe, DEFAULT_RIM, seeded, shade, tint} from './shared';

/** Nermin'e özel kol durumu: sözleşmedeki Arms + 'clasp' (eller bel önünde kavuşmuş). */
export type NerminArms = Arms | 'clasp';

/**
 * Nermin'e özel OPSİYONEL ek prop'lar. `arms` sözleşme tipinde kalır (her CharacterProps geçerli bir NerminProps'tur
 * ve `Nermin` bileşeni React.FC<CharacterProps> olarak da kullanılabilir).
 */
export type NerminProps = CharacterProps & {
  /** Sözleşme dışı kol durumu: 'clasp' (eller bel önünde kavuşmuş). Verilirse `arms`'ın yerine geçer. */
  armsExt?: 'clasp';
  /** Üst gövde ek eğimi (derece, + = baş uzak tarafa yaslanır). Kontrapostoya eklenir. */
  lean?: number;
  /** İfade geçişi: önceki ifade (exprMix 0 -> exprFrom, 1 -> expr). Yüz sayısal karışır, ağız/kapalı göz opaklıkla. */
  exprFrom?: Expr;
  exprMix?: number;
  /** Zemin gölgesi (varsayılan: ayakta/otururken açık, bust'ta kapalı) */
  shadow?: boolean;
  /** `sit` pozundaki tahta sandalye (varsayılan true). false: sandalyesiz oturur (ör. kanepe — NerminOnSofa). */
  chair?: boolean;
};

// ---------------------------------------------------------------- palet
const BASE = {
  skin: '#F1C3A2',
  blush: '#E8838A',
  lip: '#C0606C',
  mouthIn: '#5A2330',
  tongue: '#DD7880',
  teeth: '#FFFBF4',
  hair: '#C4C7D0',
  brow: '#7A6C74',
  plum: '#8E4A7A',
  cream: '#F3E7D0',
  skirt: '#7E736E',
  legs: '#E3B596',
  shoe: '#6B4347',
  sole: '#E6D6C2',
  gold: '#D2A54F',
  iris: '#5B3A2C',
  pupil: '#2A1B1B',
  lash: '#3B2A2E',
  eyeWhite: '#FBF6EF',
  wood: '#8C5B3B',
  cushion: '#D9C3A0',
  pearl: '#F7F0E6',
};
const tri = (c: string) => ({b: c, s: shade(c), t: tint(c)});
const C = {
  ...BASE,
  skinT: tri(BASE.skin),
  hairT: tri(BASE.hair),
  plumT: tri(BASE.plum),
  plumBand: shade(BASE.plum, 0.3),
  creamT: {b: BASE.cream, s: shade(BASE.cream, 0.1), t: tint(BASE.cream)},
  skirtT: tri(BASE.skirt),
  legsT: tri(BASE.legs),
  shoeT: tri(BASE.shoe),
  woodT: tri(BASE.wood),
  cushionT: tri(BASE.cushion),
  goldT: tri(BASE.gold),
  lipDark: shade(BASE.lip, 0.28),
};

// ---------------------------------------------------------------- sabitler
const BUN_TOP = 138; // baş merkezinden topuz tepesine (firkete hariç)
const HEAD_Y = -(STAND_HEIGHT - BUN_TOP); // baş merkezi (ayakta) = -682
const BUST_CUT = -470; // bust kesim çizgisi (taban buraya gelir)
const BUST_MAG = 1; // kadro ortak kuralı: bust aynı ölçekte (Elif/Hasan gibi); yakın plan kamera ile
const SIT_DY = 150; // otururken üst gövde kayması
const T0 = 0.6; // 3/4 duruş için temel baş dönüşü
const FC = 30; // gövde ön orta çizgisi (3/4)
const KR = 0.78; // 3/4: uzak (+x) taraf daralması
const KN = 1.04; // 3/4: yakın (-x) taraf genişlemesi
const SKIRT_DX = 10; // 3/4: etek merkezi kayması
const L1 = 112; // üst kol
const L2 = 104; // ön kol
const SHOULDER = {x: 70, y: -552};
const HS = 1.55; // el ölçeği
const WAIST_Y = -390;
const HIP_SHIFT = -7; // kontraposto: kalça ağırlık taşıyan yakın bacağa kayar
const CP_LEAN = 1.8; // kontraposto: üst gövde karşı eğimi (derece)
const HEM = -159; // etek ucu orta y
const NECK_K = 12; // 3/4: baş/boyun uzak tarafa kayması (turn başına)
const PINCH_TIP = {x: 3, y: 33.5}; // 'pinch' elinin parmak ucu (el yereli, ölçeksiz)

const deg = Math.PI / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const r2 = (v: number) => Math.round(v * 100) / 100;

// ---------------------------------------------------------------- ifadeler
type Closed = 'rest' | 'smile' | 'grin' | 'frown' | 'wavy' | 'o' | 'flat' | 'wobble' | 'laugh' | 'purse';
type FaceP = {
  bi: number; // kaş iç ucu y (negatif = yukarı)
  bo: number; // kaş dış ucu y
  ba: number; // kaş asimetrisi (+ yakın kaş yukarı)
  bk: number; // kaş çatma
  arch: number;
  up: number; // üst göz kapağı 0..1
  tilt: number; // kapak eğimi (derece, + dış köşe aşağı)
  lo: number; // alt kapak 0..1 (yüksek = gülen göz)
  es: number; // göz açıklığı çarpanı
  ir: number; // iris çarpanı
  blush: number;
  tears: number;
  lx: number;
  ly: number;
  bags: number;
  closed: number; // 0..1 kapalı (gülme) göz
  mside: number; // ağız yana kayması
  mrot: number; // ağız eğimi (derece)
  corner: number; // konuşurken ağız köşesi (derece, + yukarı)
  cheek: number; // yanak kalkması (allık yukarı, px)
  hd: number; // baş eğilmesi (derece, + öne/aşağı)
  mouth: Closed;
};
const F0: FaceP = {bi: -1, bo: 0, ba: 0, bk: 0, arch: 4.5, up: 0.26, tilt: 0, lo: 0.12, es: 1, ir: 1, blush: 0.4, tears: 0, lx: 0, ly: 0, bags: 0, closed: 0, mside: 0, mrot: 0, corner: 0, cheek: 0, hd: 0, mouth: 'rest'};
const FACES: Record<Expr, FaceP> = {
  neutral: F0,
  happy: {...F0, bi: -7, bo: -4, arch: 6.5, up: 0.18, lo: 0.45, blush: 0.8, cheek: 4, corner: 3, mouth: 'grin'},
  sad: {...F0, bi: -7, bo: 6, arch: 1, up: 0.42, tilt: 10, lo: 0.08, blush: 0.28, ly: 0.5, corner: -5, mouth: 'frown'},
  surprised: {...F0, bi: -13, bo: -11, arch: 7, up: 0, lo: 0, es: 1.14, ir: 0.8, blush: 0.45, hd: -2, mouth: 'o'},
  tired: {...F0, bi: 1, bo: 8, arch: 1.5, up: 0.62, tilt: 6, lo: 0.16, es: 0.96, blush: 0.18, bags: 1, ly: 0.35, corner: -2, hd: 3, mouth: 'flat'},
  teary: {...F0, bi: -10, bo: 5, arch: 1, up: 0.3, tilt: 10, lo: 0.2, blush: 0.65, tears: 1, ly: 0.15, corner: -4, mouth: 'wobble'},
  laugh: {...F0, bi: -7, bo: -5, arch: 6, lo: 0.5, blush: 0.85, cheek: 5, closed: 1, corner: 4, hd: -2, mouth: 'laugh'},
  worried: {...F0, bi: -11, bo: -1, bk: 7, arch: 2, up: 0.16, tilt: -3, lo: 0.12, es: 1.06, blush: 0.4, lx: -0.35, ly: -0.15, mside: -3, mrot: -7, corner: -3, mouth: 'wavy'},
  thinking: {...F0, ba: 5, bi: -2, up: 0.3, lo: 0.14, lx: 0.55, ly: -0.6, mside: 2, mouth: 'purse'},
};
const mixFace = (a: FaceP, b: FaceP, t: number): FaceP => {
  const o = {...b};
  (Object.keys(a) as (keyof FaceP)[]).forEach((k) => {
    const va = a[k];
    const vb = b[k];
    if (typeof va === 'number' && typeof vb === 'number') (o as Record<string, unknown>)[k] = lerp(va, vb, t);
  });
  return o;
};

// ---------------------------------------------------------------- yüz geometrisi (3/4)
type FaceGeo = {t: number; kP: number; kN: number; shift: number; exL: number; exR: number; sxL: number; sxR: number; nx: number; mX: number; bx: number; earX: (s: number) => number; glassR: number};
const faceGeo = (t: number): FaceGeo => {
  const at = Math.abs(t);
  const kP = t >= 0 ? 1 - 0.16 * at : 1 + 0.03 * at;
  const kN = t >= 0 ? 1 + 0.03 * at : 1 - 0.16 * at;
  const shift = t * 16;
  return {
    t,
    kP,
    kN,
    shift,
    exL: -29 * (1 - 0.1 * Math.max(0, -t)) + shift,
    exR: 29 * (1 - 0.1 * Math.max(0, t)) + shift,
    sxL: 1 - 0.22 * Math.max(0, -t) + 0.05 * Math.max(0, t),
    sxR: 1 - 0.22 * Math.max(0, t) + 0.05 * Math.max(0, -t),
    nx: t * 36,
    mX: t * 24,
    bx: -t * 18,
    earX: (s: number) => s * 62 * (s > 0 ? kP : kN) - (s * t > 0 ? 12 * at * s : 0),
    glassR: 23.5,
  };
};

/** Mutlak koordinatlı path'te x'leri tarafına göre ölçekler (A komutu içermeyen path'ler). */
const squash = (d: string, kr: number, kn = 1) => {
  if (kr === 1 && kn === 1) return d;
  const tok = d.trim().split(/\s+/);
  const out: string[] = [];
  let i = 0;
  while (i < tok.length) {
    const t = tok[i];
    if (/^[A-Za-z]$/.test(t)) {
      out.push(t);
      i++;
    } else {
      const x = parseFloat(t);
      out.push(String(r2(x > 0 ? x * kr : x * kn)), tok[i + 1]);
      i += 2;
    }
  }
  return out.join(' ');
};

// ---------------------------------------------------------------- kollar
type V = {x: number; y: number};
type HandKind = 'relaxed' | 'point' | 'open' | 'cover' | 'pinch';
type ArmGeo = {s: number; S: V; E: V; W: V; hand: HandKind; hdir: V; upperOnly?: boolean};
const dirA = (s: number, a: number): V => ({x: s * Math.sin(a * deg), y: Math.cos(a * deg)});
const norm = (v: V): V => {
  const l = Math.hypot(v.x, v.y) || 1;
  return {x: v.x / l, y: v.y / l};
};
const add = (a: V, b: V): V => ({x: a.x + b.x, y: a.y + b.y});
const sub = (a: V, b: V): V => ({x: a.x - b.x, y: a.y - b.y});
const mul = (a: V, k: number): V => ({x: a.x * k, y: a.y * k});
const dot = (a: V, b: V) => a.x * b.x + a.y * b.y;
const perp = (a: V): V => ({x: -a.y, y: a.x});
const P = (v: V) => `${r2(v.x)} ${r2(v.y)}`;
const rotP = (v: V, a: number, c: V): V => {
  const cs = Math.cos(a * deg);
  const sn = Math.sin(a * deg);
  return {x: c.x + (v.x - c.x) * cs - (v.y - c.y) * sn, y: c.y + (v.x - c.x) * sn + (v.y - c.y) * cs};
};

type Layout = {mag: number; upperDy: number; turn: number; bustShift: number; lean: number; dip: number; back: boolean; hip: number};
/** Baş yereli -> üst gövde yereli (baş grubunun dönüşümüyle aynı) */
const headToBody = (v: V, L: Layout, tilt: number, br: number): V => {
  const r = rotP(v, tilt, {x: 0, y: 70});
  return {x: r.x + (L.back ? 0 : L.turn * NECK_K), y: r.y + HEAD_Y - br * 0.5};
};
/** El yereli nokta -> kol uzayı */
const handPt = (s: number, W: V, hd: V, lp: V): V => {
  const side = {x: hd.y, y: -hd.x}; // el yereli +x
  return add(W, add(mul(side, -s * lp.x * HS), mul(hd, lp.y * HS)));
};

/** Üst gövde (ayakta koordinatı) kol geometrisi. Dönüş: [yakın/sol, uzak/sağ]. */
const armGeo = (arms: NerminArms, p: NerminProps, frame: number, L: Layout, tilt: number, br: number): [ArmGeo, ArmGeo] => {
  const pose = p.pose;
  const back = pose === 'stand-back';
  const kr = back ? 1 : KR;
  const kn = back ? 1 : KN;
  const raiseAll = (arms === 'hands-mouth' ? 7 : 0) + br * 0.8;
  const pullIn = arms === 'hands-mouth' ? 2 : 0;
  const Sof = (s: number, raise = 0): V => ({x: s * (SHOULDER.x - pullIn) * (s > 0 ? kr : kn), y: SHOULDER.y - raiseAll - raise});
  const fk = (s: number, ua: number, fa: number, hand: HandKind, hdir?: V, raise = 0): ArmGeo => {
    const S = Sof(s, raise);
    const d1 = dirA(s, ua);
    const E = {x: S.x + L1 * d1.x, y: S.y + L1 * d1.y};
    const d2 = dirA(s, fa);
    const W = {x: E.x + L2 * d2.x, y: E.y + L2 * d2.y};
    return {s, S, E, W, hand, hdir: norm(hdir ?? d2)};
  };
  const ik = (s: number, T: V, hand: HandKind, hdir: V): ArmGeo => {
    const S = Sof(s);
    const dx = T.x - S.x;
    const dy = T.y - S.y;
    const d = clamp(Math.hypot(dx, dy), 20, L1 + L2 - 0.5);
    const base = Math.atan2(dy, dx);
    const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const e1 = {x: S.x + L1 * Math.cos(base + a), y: S.y + L1 * Math.sin(base + a)};
    const e2 = {x: S.x + L1 * Math.cos(base - a), y: S.y + L1 * Math.sin(base - a)};
    const E = s * e1.x > s * e2.x ? e1 : e2; // dirsek dışarı
    const W = {x: S.x + d * Math.cos(base), y: S.y + d * Math.sin(base)};
    return {s, S, E, W, hand, hdir: norm(hdir)};
  };
  const man = (s: number, E: V, W: V, hand: HandKind, hdir: V, upperOnly = false): ArmGeo => ({s, S: Sof(s), E, W, hand, hdir: norm(hdir), upperOnly});

  const sit = pose === 'sit';
  const restL = fk(-1, 9, -16, 'relaxed', {x: 0.22, y: 1});
  const restR = fk(1, 10, -12, 'relaxed', {x: -0.18, y: 1});
  const lapL = ik(-1, {x: -18, y: -268 - SIT_DY}, 'relaxed', {x: 0.95, y: 0.32});
  const lapR = ik(1, {x: 42, y: -262 - SIT_DY}, 'relaxed', {x: -0.95, y: 0.36});
  const rL = sit ? lapL : restL;
  const rR = sit ? lapR : restR;

  if (back && (arms === 'hands-mouth' || arms === 'prop')) {
    const up = (s: number) => man(s, {x: s * 114, y: -522}, {x: s * 40, y: HEAD_Y + 70}, 'cover', {x: -s * 0.3, y: -1}, true);
    return arms === 'hands-mouth' ? [up(-1), up(1)] : [rL, up(1)];
  }
  const fg = faceGeo(L.turn);
  switch (arms) {
    case 'point':
      return [rL, fk(1, 62, 76, 'point', undefined, 6)];
    case 'wave': {
      const osc = Math.sin(frame * 0.32 + (p.seed ?? 0) * 1.7) * 13;
      return [rL, fk(1, 118, 168 + osc, 'open')];
    }
    case 'explain':
      return [fk(-1, 22, 98, 'open', {x: -0.85, y: -0.5}), fk(1, 22, 98, 'open', {x: 0.85, y: -0.5})];
    case 'clasp':
      return [ik(-1, {x: FC - 14, y: -432}, 'relaxed', {x: 1, y: 0.42}), ik(1, {x: FC + 18, y: -440}, 'relaxed', {x: -1, y: 0.3})];
    case 'hands-mouth': {
      const hl = {x: 0.25, y: -1};
      const hr = {x: -0.3, y: -1};
      const WL = headToBody({x: fg.mX - 12, y: 98}, L, tilt, br);
      const WR = headToBody({x: fg.mX + 24, y: 102}, L, tilt, br);
      return [man(-1, {x: -104, y: -520}, WL, 'cover', hl), man(1, {x: 108, y: -518}, WR, 'cover', hr)];
    }
    case 'prop': {
      // Yakın el gözlüğün dış çerçevesini tutup kaldırır (gözlük de 3 px kalkar).
      const rim = rotP({x: fg.exL - fg.glassR * fg.sxL + 1, y: -6}, 3, {x: fg.shift, y: -8});
      const T = headToBody({x: rim.x, y: rim.y - 3}, L, tilt, br);
      const hd = norm({x: 0.42, y: -1});
      const W = sub(T, handPt(-1, {x: 0, y: 0}, hd, PINCH_TIP));
      return [man(-1, {x: -120, y: -536}, W, 'pinch', hd), rR];
    }
    default:
      return [rL, rR];
  }
};

// ---------------------------------------------------------------- yol sabitleri
const FACE = 'M 0 -84 C 38 -84 64 -58 65 -14 C 66 14 58 42 40 60 C 28 71 14 76 0 76 C -14 76 -28 71 -40 60 C -58 42 -66 14 -65 -14 C -64 -58 -38 -84 0 -84 Z';
const BACKHAIR = 'M -70 8 C -76 -60 -46 -106 0 -106 C 46 -106 76 -60 70 8 C 60 -20 40 -40 0 -40 C -40 -40 -60 -20 -70 8 Z';
const frontHair = (t: number) => {
  const p = -4 + t * 10;
  return `M -64 8 C -77 -30 -71 -88 -28 -101 C -8 -107 16 -107 36 -100 C 72 -87 78 -30 66 8 C 62 -4 59 -18 57 -30 C 52 -52 34 -67 ${10 + t * 6} -67 C ${p + 8} -67 ${p + 3} -64 ${p} -61 C ${p - 10} -69 -40 -69 -52 -51 C -58 -39 -60 -19 -58 2 Z`;
};
// Arkadan: saç yukarı toplanmış (topuz) — ense çizgisi yumuşak W, kulak hizasının üstünde
const HAIRBACK_FULL =
  'M 0 -106 C 46 -106 76 -66 72 -16 C 70 6 60 22 44 26 C 32 29 20 22 10 28 Q 4 32 0 34 Q -4 32 -10 28 C -20 22 -32 29 -44 26 C -60 22 -70 6 -72 -16 C -76 -66 -46 -106 0 -106 Z';
const BUN = (bx: number, r = 29) => `M ${bx - r} -112 A ${r} ${r - 1} 0 1 1 ${bx + r} -112 A ${r} ${r - 1} 0 1 1 ${bx - r} -112 Z`;
const neckPath = (x: number, top: number, w = 17, fl = 0, sp = 10) =>
  `M ${x - w} ${top} C ${x - w} ${top + 30} ${x - w - 1} ${-608 - fl} ${x - w - 2} ${-603 - fl} Q ${x - w - 3 - sp * 0.4} ${-596 - fl * 0.5} ${x - w - sp} -593 L ${x + w + sp} -593 Q ${x + w + 3 + sp * 0.4} ${-596 - fl * 0.5} ${x + w + 2} ${-603 - fl} C ${x + w + 1} ${-608 - fl} ${x + w} ${top + 30} ${x + w} ${top} Z`;
// Yumuşak gövde: eğimli dar omuz, göğüs kavisi, hafif karın, yuvarlak etek köşeleri
const TORSO =
  'M -26 -598 C -48 -596 -68 -590 -79 -579 C -88 -570 -91 -556 -91 -540 C -91 -524 -97 -514 -98 -500 C -99 -480 -105 -460 -106 -436 C -107 -414 -105 -398 -97 -390 C -40 -380 40 -380 97 -390 C 105 -398 107 -414 106 -436 C 105 -460 99 -480 98 -500 C 97 -514 91 -524 91 -540 C 91 -556 88 -570 79 -579 C 68 -590 48 -596 26 -598 Q 0 -592 -26 -598 Z';
// Arkadan: yaka enseye daha yakın oturur (boyun daha kısa görünür)
const TORSO_BACK = TORSO.replace('M -26 -598 C -48 -596', 'M -30 -608 C -50 -603').replace('C 68 -590 48 -596 26 -598 Q 0 -592 -26 -598 Z', 'C 68 -590 50 -603 30 -608 Q 0 -624 -30 -608 Z');
// Dışbükey A kesim etek, hafif dalgalı etek ucu
const SKIRT =
  'M -88 -462 C -30 -466 30 -466 88 -462 C 98 -400 106 -300 107 -214 C 108 -194 102 -182 90 -175 C 74 -168 58 -162 40 -162 C 26 -162 14 -158 0 -159 C -14 -158 -26 -162 -40 -162 C -58 -162 -74 -168 -90 -175 C -102 -182 -108 -194 -107 -214 C -106 -300 -98 -400 -88 -462 Z';
const HEM_D = 'M -94 -179 C -78 -171 -60 -164 -40 -164 C -26 -164 -14 -160 0 -161 C 14 -160 26 -164 40 -164 C 60 -164 78 -171 94 -179';
const hemY = (x: number) => HEM - 17 * Math.pow((x - SKIRT_DX) / 112, 2);
const SKIRT_SIT =
  'M -88 -318 C -100 -290 -112 -250 -116 -214 C -118 -196 -112 -182 -98 -178 C -70 -172 -50 -176 -36 -174 Q 0 -170 40 -174 C 54 -176 74 -172 100 -178 C 114 -182 120 -196 118 -214 C 114 -250 102 -290 90 -318 Z';
/** Bacak: `tx` üst ucu yatay kaydırır (ayak sabit, kalça kayması), `kb` diz kontrol noktalarını öne iter (gevşek bacak). */
const legPath = (cx: number, o: number, w: number, top: number, tx = 0, kb = 0) => {
  const X = (dx: number, y: number, knee = 0) => r2(cx + dx + tx * (y / top) + kb * knee);
  return `M ${X(o * 19 * w, top)} ${top} C ${X(o * 25 * w, -138)} -138 ${X(o * 28 * w, -106, 1)} -106 ${X(o * 20 * w, -70, 1)} -70 C ${X(o * 15 * w, -50, 0.4)} -50 ${X(o * 11 * w, -38)} -38 ${X(o * 11 * w, -24)} -24 L ${X(-o * 11 * w, -24)} -24 C ${X(-o * 11 * w, -42)} -42 ${X(-o * 13 * w, -66, 1)} -66 ${X(-o * 17 * w, -100, 1)} -100 C ${X(-o * 19 * w, -128)} -128 ${X(-o * 18 * w, -150)} -150 ${X(-o * 18 * w, top)} ${top} Z`;
};
const shoePath = (cx: number) =>
  `M ${cx - 15} -30 C ${cx - 23} -24 ${cx - 27} -11 ${cx - 25} -3 Q ${cx - 23} 1 ${cx - 12} 1 L ${cx + 21} 1 Q ${cx + 32} 0 ${cx + 31} -8 C ${cx + 29} -19 ${cx + 19} -29 ${cx + 13} -30 Z`;
const shoeBackPath = (cx: number) =>
  `M ${cx - 15} -30 C ${cx - 20} -18 ${cx - 19} -3 ${cx - 14} 1 L ${cx + 14} 1 C ${cx + 19} -3 ${cx + 20} -18 ${cx + 15} -30 Q ${cx} -23 ${cx - 15} -30 Z`;

// ---------------------------------------------------------------- küçük yardımcı bileşenler
/** Işık yönü (yerel): +1 sağdan, -1 soldan. Cel gölge katmanları buna göre aynalanır. */
const LightCtx = React.createContext(1);

const Grad: React.FC<{id: string; c: string; ls: number}> = ({id, c, ls}) => (
  <linearGradient id={id} x1={ls > 0 ? 0.8 : 0.2} y1="0" x2={ls > 0 ? 0.2 : 0.8} y2="1">
    <stop offset="0" stopColor={tint(c, 0.1)} />
    <stop offset="0.55" stopColor={c} />
    <stop offset="1" stopColor={shade(c, 0.07)} />
  </linearGradient>
);

/** Yüzey: degrade dolgu + kırpılmış katmanlar. `sh` ışığa bağlı gölge/ışık (mx ekseninde aynalanır), `children` sabit detay. */
const Surf: React.FC<{id: string; d: string; fill: string; sh?: React.ReactNode; mx?: number; children?: React.ReactNode}> = ({id, d, fill, sh, mx = 0, children}) => {
  const ls = React.useContext(LightCtx);
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={fill} />
      {sh || children ? (
        <g clipPath={`url(#${id})`}>
          {sh ? <g transform={ls < 0 ? `translate(${2 * mx} 0) scale(-1 1)` : undefined}>{sh}</g> : null}
          {children}
        </g>
      ) : null}
    </g>
  );
};

// ---------------------------------------------------------------- eller
const HAND_PALM: Record<HandKind, string> = {
  relaxed: 'M -10 -2 C -12.5 9 -12.5 22 -9.5 31 C -7 38 2 40.5 6.5 35 C 10 29.5 11 14 10 -2 Z',
  cover: 'M -12 -2 C -14 12 -13 30 -9 40 C -6 46 4 47 8 41 C 12 32 13 14 11 -2 Z',
  open: 'M -12 -2 C -14.5 8 -15 16 -14.5 23 C -14.5 30 -12 36 -7.8 36 C -4.4 36 -2.6 32.5 -2 28.5 C -1.4 35.5 1.4 40.5 5.4 40.5 C 9.6 40.5 12.4 35.5 12.8 29 C 13.4 20 13.6 10 12.6 -2 Z',
  point: 'M -11 -2 C -13 8 -12.5 18 -8 23 L -5.4 24 L -5.4 44 C -5.4 48.4 1.2 48.4 1.2 44 L 1.2 26.5 C 5 27 8 25 10 22 C 13 14 12 4 11 -2 Z',
  pinch: 'M -11 -2 C -13 8 -12.5 18 -8 23 C -6 27 -4.5 31 -1.5 34.5 C 0 36.5 3.5 36 3.5 33 C 2.5 30 1.5 27 1.5 25 C 5 26 8.5 24 10 21 C 13 13 12 4 11 -2 Z',
};

const Hand: React.FC<{g: ArmGeo; id: string; back?: boolean}> = ({g, id, back}) => {
  const ls = React.useContext(LightCtx);
  const ang = (Math.atan2(g.hdir.y, g.hdir.x) * 180) / Math.PI - 90;
  const sk = C.skinT;
  const k = g.hand;
  const lines: Record<HandKind, string> = {
    relaxed: 'M -3 26 L -3.5 37 M 2 26 L 2 38.5',
    cover: 'M -4 27 L -4.5 43 M 1 28 L 1 45 M 5.5 27 L 6 41',
    open: 'M -8.2 33 L -8.4 27 M 5.6 37 L 5.4 30',
    point: 'M -8 22 Q -3 25.5 1 24.5',
    pinch: 'M -8 22 Q -4 25 1 25',
  };
  const thumb: Partial<Record<HandKind, string>> = {
    relaxed: 'M 8.5 4 C 15.5 8 17 18 12 24.5 C 10 27 7.5 25 8 21 Z',
    open: 'M 11.5 5 C 17 7.5 22 12.5 24.6 18 C 26 21.6 22.6 23.8 20 21 C 17.4 18.2 14 15.6 11 14.6 Z',
    cover: 'M 9 4 C 16 8 17 18 12 24 C 10 26 7 24 8 20 Z',
    point: 'M 9 7 C 14 10 14.5 18 9.5 21.5 C 6.5 23 5 20 7 17.5 Z',
    pinch: 'M 8 6 C 14 12 12 24 5.5 32.5 C 4 34.5 1.5 33 2.5 30.5 C 6 24 8 16 5 9 Z',
  };
  const th = thumb[k];
  return (
    <g transform={`translate(${r2(g.W.x)} ${r2(g.W.y)}) rotate(${r2(ang)}) scale(${-g.s * HS} ${HS})`}>
      <LightCtx.Provider value={ls * -g.s}>
        <Surf
          id={id}
          d={HAND_PALM[k]}
          fill={sk.b}
          sh={
            <>
              <path d="M -20 -6 L -6 -6 C -8.5 8 -8.5 26 -4 52 L -20 52 Z" fill={sk.s} />
              <path d="M 5 2 C 8 10 8.5 20 6.5 30" stroke={sk.t} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.75} />
            </>
          }
        >
          <path d={lines[k]} stroke={sk.s} strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.6} />
          <path d="M -12 -2 L 12 -2 L 12 3 Q 0 6 -12 3 Z" fill={sk.s} opacity={0.6} />
        </Surf>
        {th && !back && (
          <g>
            <path d={th} fill={sk.b} />
            <path d={th} fill="none" stroke={sk.s} strokeWidth={1.1} opacity={0.55} />
          </g>
        )}
      </LightCtx.Provider>
    </g>
  );
};

// ---------------------------------------------------------------- kol (dolgu bezier kol yeni)
const sleeveGeo = (S: V, E: V, W: V) => {
  const ws = 19.5;
  const wm1 = 18.2;
  const we = 15.4;
  const wm2 = 12.6;
  const wc = 14.2; // bileğe doğru incelir, manşette hafif açılır
  const u1 = norm(sub(E, S));
  const u2 = norm(sub(W, E));
  const n1 = perp(u1);
  const n2 = perp(u2);
  const ne = norm(add(n1, n2));
  const cosh = Math.max(0.5, dot(ne, n1));
  const r = Math.min(14, Math.hypot(E.x - S.x, E.y - S.y) * 0.3, Math.hypot(W.x - E.x, W.y - E.y) * 0.3);
  const side = (sg: number) => {
    const a = add(S, mul(n1, sg * ws));
    const m1 = add(mul(add(S, sub(E, mul(u1, r))), 0.5), mul(n1, sg * wm1 * 1.06));
    const b1 = add(sub(E, mul(u1, r)), mul(n1, sg * we));
    const ec = add(E, mul(ne, (sg * we) / cosh));
    const b2 = add(add(E, mul(u2, r)), mul(n2, sg * we));
    const m2 = add(mul(add(add(E, mul(u2, r)), W), 0.5), mul(n2, sg * wm2 * 1.06));
    const c = add(W, mul(n2, sg * wc));
    return {a, m1, b1, ec, b2, m2, c};
  };
  const A = side(1);
  const B = side(-1);
  const capA = sub(A.a, mul(u1, ws * 1.33));
  const capB = sub(B.a, mul(u1, ws * 1.33));
  const d =
    `M ${P(A.a)} Q ${P(A.m1)} ${P(A.b1)} Q ${P(A.ec)} ${P(A.b2)} Q ${P(A.m2)} ${P(A.c)} L ${P(B.c)} ` +
    `Q ${P(B.m2)} ${P(B.b2)} Q ${P(B.ec)} ${P(B.b1)} Q ${P(B.m1)} ${P(B.a)} C ${P(capB)} ${P(capA)} ${P(A.a)} Z`;
  // tek kenar (gövdeye bakan iç kenar için)
  const edge = (sd: Record<string, V>) => `M ${P(sd.a)} Q ${P(sd.m1)} ${P(sd.b1)} Q ${P(sd.ec)} ${P(sd.b2)} Q ${P(sd.m2)} ${P(sd.c)}`;
  return {d, u1, u2, n1, n2, ne, cosh, ws, we, wc, edgeA: edge(A), edgeB: edge(B)};
};

/** Gövdenin önünden geçen ön kol: tam kol gövdenin arkasında çizilir, dirsekten sonrası burada yeniden çizilir. */
const ForeArm: React.FC<{g: ArmGeo; id: string}> = ({g, id}) => {
  const u2 = norm(sub(g.W, g.E));
  const n2 = perp(u2);
  const a = sub(g.E, mul(u2, 1));
  const d = `M ${P(add(a, mul(n2, 200)))} L ${P(add(add(a, mul(n2, 200)), mul(u2, 400)))} L ${P(sub(add(a, mul(u2, 400)), mul(n2, 200)))} L ${P(sub(a, mul(n2, 200)))} Z`;
  return (
    <g>
      <clipPath id={`${id}fc`}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id}fc)`}>
        <Arm g={g} id={`${id}f`} />
      </g>
    </g>
  );
};

const Arm: React.FC<{g: ArmGeo; id: string; back?: boolean}> = ({g, id, back}) => {
  const ls = React.useContext(LightCtx);
  const {S, E, W} = g;
  const p = C.plumT;
  const Lv = norm({x: ls * 0.55, y: -0.85});
  if (g.upperOnly) {
    // Arkadan, eller yüzdeyken: yalnızca üst kol (dirsek dışarıda) görünür.
    const u = norm(sub(E, S));
    const n = perp(u);
    const d = `M ${P(add(S, mul(n, 18)))} L ${P(add(E, mul(n, 16)))} A 16 16 0 0 0 ${P(sub(E, mul(n, 16)))} L ${P(sub(S, mul(n, 18)))} A 18 18 0 0 0 ${P(add(S, mul(n, 18)))} Z`;
    const sd = dot(n, Lv) < 0 ? 1 : -1;
    return (
      <Surf id={id} d={d} fill={p.b}>
        <path d={`M ${P(sub(S, mul(u, 30)))} L ${P(add(E, mul(u, 30)))} L ${P(add(add(E, mul(u, 30)), mul(n, sd * 40)))} L ${P(add(sub(S, mul(u, 30)), mul(n, sd * 40)))} Z`} fill={p.s} />
        <path d={`M ${P(add(S, mul(n, -sd * 9)))} L ${P(add(E, mul(n, -sd * 8)))}`} stroke={p.t} strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />
      </Surf>
    );
  }
  const sg = sleeveGeo(S, E, W);
  const {u1, u2, n1, n2, ne, cosh} = sg;
  const sd1 = dot(n1, Lv) < 0 ? 1 : -1;
  const sd2 = dot(n2, Lv) < 0 ? 1 : -1;
  const s0 = sub(S, mul(u1, 40));
  const w1 = add(W, mul(u2, 12));
  const shUp = `M ${P(add(s0, mul(n1, sd1 * 2)))} L ${P(add(E, mul(ne, (sd1 * 2) / cosh)))} L ${P(add(E, mul(ne, (sd1 * 40) / cosh)))} L ${P(add(s0, mul(n1, sd1 * 40)))} Z`;
  const shLo = `M ${P(add(E, mul(n2, sd2 * 2)))} L ${P(add(w1, mul(n2, sd2 * 2)))} L ${P(add(w1, mul(n2, sd2 * 40)))} L ${P(add(sub(E, mul(u2, 20)), mul(n2, sd2 * 40)))} Z`;
  const cr = u1.x * u2.y - u1.y * u2.x;
  const ins = mul(ne, cr >= 0 ? 1 : -1);
  const bandA = sub(W, mul(u2, 13));
  const band = `M ${P(add(bandA, mul(n2, 22)))} L ${P(add(W, mul(n2, 22)))} L ${P(sub(W, mul(n2, 22)))} L ${P(sub(bandA, mul(n2, 22)))} Z`;
  return (
    <g>
      <Hand g={g} id={`${id}h`} back={back} />
      <Surf id={id} d={sg.d} fill={p.b}>
        <path d={shUp} fill={p.s} />
        <path d={shLo} fill={p.s} />
        <path d={`M ${P(add(S, mul(n1, -sd1 * 9)))} Q ${P(add(mul(add(S, E), 0.5), mul(n1, -sd1 * 11)))} ${P(add(E, mul(n1, -sd1 * 8)))}`} stroke={p.t} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.55} />
        <path d={`M ${P(add(E, mul(n2, -sd2 * 8)))} L ${P(add(sub(W, mul(u2, 18)), mul(n2, -sd2 * 8)))}`} stroke={p.t} strokeWidth={2.6} strokeLinecap="round" opacity={0.35} />
        <path d={`M ${P(sub(add(E, mul(ins, sg.we * 0.85)), mul(u1, 5)))} Q ${P(add(E, mul(ins, sg.we * 0.45)))} ${P(add(add(E, mul(ins, sg.we * 0.2)), mul(u2, 6)))}`} stroke={p.s} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.75} />
        {/* gövdeye bakan iç kenarda okluzyon şeridi: kol gövdeden ayrılır (dirsek çok katlıysa çizilmez) */}
        {dot(u1, u2) > -0.1 && <path d={g.s > 0 ? sg.edgeA : sg.edgeB} stroke={shade(C.plum, 0.32)} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />}
        <path d={band} fill={C.plumBand} />
        <path d={`M ${P(add(bandA, mul(n2, 20)))} L ${P(sub(bandA, mul(n2, 20)))}`} stroke={shade(C.plumBand, 0.2)} strokeWidth={1.4} />
      </Surf>
    </g>
  );
};

// ---------------------------------------------------------------- ağız
type MouthKind = MouthShape | Closed;
const VISEMES: MouthKind[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const Mouth: React.FC<{id: string; kind: MouthKind}> = ({id, kind}) => {
  const open = (d: string, teethTop: number | null, tongue?: React.ReactNode, teethBottom?: number) => (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={C.mouthIn} />
      <g clipPath={`url(#${id})`}>
        {tongue}
        {teethTop !== null && <rect x={-30} y={-30} width={60} height={30 + teethTop} fill={C.teeth} />}
        {teethBottom !== undefined && <rect x={-30} y={teethBottom} width={60} height={30} fill={shade(C.teeth, 0.06)} />}
      </g>
      <path d={d} fill="none" stroke={C.lip} strokeWidth={2.6} strokeLinejoin="round" />
    </g>
  );
  const line = (d: string, w = 3.2) => <path d={d} fill="none" stroke={C.lipDark} strokeWidth={w} strokeLinecap="round" />;
  const lowerLip = <path d="M -6 7 Q 0 9.5 6 7" fill="none" stroke={C.lip} strokeWidth={2.6} strokeLinecap="round" opacity={0.75} />;
  switch (kind) {
    case 'A':
      return (
        <g>
          <path d="M -14 0 Q -7 -4.5 0 -2.5 Q 7 -4.5 14 0 Q 7 1.5 0 1.5 Q -7 1.5 -14 0 Z" fill={C.lipDark} />
          <path d="M -12 1 Q 0 2 12 1 Q 8 8 0 8.5 Q -8 8 -12 1 Z" fill={C.lip} />
          <path d="M -14 0.5 Q 0 2.5 14 0.5" stroke={shade(C.lipDark, 0.2)} strokeWidth={1.6} fill="none" strokeLinecap="round" />
          <path d="M -3 4.5 Q 0 5.5 3 4.5" stroke={tint(C.lip, 0.3)} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'B':
      // dişler kenetli: ince yatay şerit, iki diş sırası arasında ince koyu çizgi
      return open('M -16 -1 Q 0 -3 16 -1 Q 11 5 0 5.5 Q -11 5 -16 -1 Z', 0.6, undefined, 1.6);
    case 'C':
      // belirgin açık ve köşeli (e/i): üst dişler, dil, alt dişler
      return open('M -17 -3 Q 0 -6.5 17 -3 Q 15 13 0 14.5 Q -15 13 -17 -3 Z', 0.5, <ellipse cx={0} cy={11} rx={9} ry={4} fill={C.tongue} />, 10);
    case 'D':
      return open('M -15 -5 Q 0 -9.5 15 -5 Q 14 18 0 22 Q -14 18 -15 -5 Z', -0.5, <ellipse cx={0} cy={21} rx={10} ry={7} fill={C.tongue} />);
    case 'E':
      return open('M -9 4 A 9 10.5 0 1 0 9 4 A 9 10.5 0 1 0 -9 4 Z', -3.5, <ellipse cx={0} cy={13} rx={6} ry={4} fill={C.tongue} />);
    case 'F':
      return (
        <g>
          <ellipse cx={0} cy={3} rx={7.5} ry={7.5} fill={C.lip} />
          <ellipse cx={0} cy={3.2} rx={3.4} ry={3.6} fill={C.mouthIn} />
          <path d="M -4 8.5 Q 0 10 4 8.5" stroke={tint(C.lip, 0.35)} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'G':
      // üst dişler alt dudağın üstünde, alt dudak içe kıvrık
      return (
        <g>
          <path d="M -11 -3 Q 0 -4.5 11 -3 L 10 5 Q 0 6 -10 5 Z" fill={C.teeth} />
          <path d="M -4 -3.5 L -4 5.6 M 4 -3.5 L 4 5.6" stroke={shade(C.teeth, 0.12)} strokeWidth={0.9} />
          <path d="M -12 5 Q 0 3 12 5 Q 8 11 0 11.5 Q -8 11 -12 5 Z" fill={shade(C.lip, 0.12)} />
          <path d="M -12.5 -3 Q -6 -6.5 0 -5 Q 6 -6.5 12.5 -3 Q 0 -2 -12.5 -3 Z" fill={C.lip} />
          <path d="M -4 8.5 Q 0 9.5 4 8.5" stroke={tint(C.lip, 0.3)} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'H':
      // dar ve uzun açıklık, sivri dil ucu üst dişlere değer
      return open('M -11 -2 Q 0 -5 11 -2 Q 9 14 0 15 Q -9 14 -11 -2 Z', 1.2, <path d="M -8 17 Q -7 6 0 2.4 Q 7 6 8 17 Z" fill={tint(C.tongue, 0.15)} />);
    case 'rest':
    case 'X':
      // rahat kapalı ağız (nötr): hafif yukarı kıvrık tek çizgi + alt dudak
      return (
        <g>
          {line('M -11 1 Q 0 4.5 11 1', 3)}
          <path d="M -5 6.5 Q 0 8.5 5 6.5" fill="none" stroke={C.lip} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
          <path d="M -12.5 -0.5 Q -11.5 1.2 -12.2 2.6 M 12.5 -0.5 Q 11.5 1.2 12.2 2.6" stroke={C.lipDark} strokeWidth={1.2} fill="none" opacity={0.5} />
        </g>
      );
    case 'smile':
      return (
        <g>
          {line('M -14 -1 Q 0 8 14 -1')}
          {lowerLip}
          <path d="M -15.5 -2.5 Q -14 0 -15 1.5 M 15.5 -2.5 Q 14 0 15 1.5" stroke={C.lipDark} strokeWidth={1.4} fill="none" opacity={0.6} />
        </g>
      );
    case 'grin':
      // açık gülüş: üst dişler görünür, köşelerde gamze
      return (
        <g>
          {open('M -17 -3 Q 0 -1 17 -3 Q 12 12 0 13 Q -12 12 -17 -3 Z', 3, <ellipse cx={0} cy={12.5} rx={8} ry={3.6} fill={C.tongue} />)}
          <path d="M -19.5 -6 Q -17.5 -3 -19 0 M 19.5 -6 Q 17.5 -3 19 0" stroke={C.lipDark} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.65} />
        </g>
      );
    case 'frown':
      return (
        <g>
          {line('M -13 6 Q 0 -5 13 6')}
          <path d="M -5 8 Q 0 9 5 8" fill="none" stroke={C.lip} strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case 'wavy':
      return (
        <g>
          {line('M -13 2 Q -6.5 -2.5 0 1.5 Q 6.5 5.5 13 0.5', 3)}
          <path d="M -4 7.5 Q 0 8.5 4 7.5" fill="none" stroke={C.lip} strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case 'o':
      return open('M -6.5 3 A 6.5 8 0 1 0 6.5 3 A 6.5 8 0 1 0 -6.5 3 Z', null, <ellipse cx={0} cy={9} rx={4} ry={2.6} fill={C.tongue} />);
    case 'flat':
      return line('M -11 2 Q 0 3.5 11 2', 3);
    case 'wobble':
      return (
        <g>
          {line('M -13 5 Q -8 0 -3 3 Q 2 6 6 2.5 Q 10 0.5 13 5', 3)}
          <path d="M -4 8.5 Q 0 9.5 4 8.5" fill="none" stroke={C.lip} strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case 'laugh':
      return open('M -19 -4 Q 0 0 19 -4 Q 16 19 0 22 Q -16 19 -19 -4 Z', 2, <ellipse cx={0} cy={20} rx={11} ry={7} fill={C.tongue} />);
    case 'purse':
      return (
        <g>
          <path d="M -9 1 Q -3 2.5 1 1" stroke={C.lipDark} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <ellipse cx={6} cy={1.5} rx={6.5} ry={4.6} fill={C.lip} />
          <path d="M 2 1.6 Q 6 0.6 10 1.6" stroke={C.lipDark} strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
};

/** Konuşurken ifadeye göre ağız köşesi: iki yarım ayrı döndürülür (+ yukarı). */
const MouthC: React.FC<{id: string; kind: MouthKind; corner: number; kr?: number}> = ({id, kind, corner, kr = 1}) => {
  const cn = VISEMES.includes(kind) ? corner : 0;
  if (!cn && kr === 1) return <Mouth id={id} kind={kind} />;
  return (
    <g>
      <clipPath id={`${id}l`}>
        <rect x={-40} y={-40} width={41} height={80} />
      </clipPath>
      <clipPath id={`${id}r`}>
        <rect x={-1} y={-40} width={41} height={80} />
      </clipPath>
      <g clipPath={`url(#${id}l)`}>
        <g transform={cn ? `rotate(${cn})` : undefined}>
          <Mouth id={`${id}a`} kind={kind} />
        </g>
      </g>
      {/* 3/4: uzak yarım daraltılır */}
      <g transform={kr !== 1 ? `scale(${r2(kr)} 1)` : undefined}>
        <g clipPath={`url(#${id}r)`}>
          <g transform={cn ? `rotate(${-cn})` : undefined}>
            <Mouth id={`${id}b`} kind={kind} />
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- göz
const Eye: React.FC<{id: string; cx: number; sx: number; s: number; f: FaceP; look: V; bl: number}> = ({id, cx, sx, s, f, look, bl}) => {
  const cy = -6;
  const closedArc = (
    <g>
      <path d="M -14 4 C -9 -9 9 -9 14 4" stroke={C.lash} strokeWidth={3.8} fill="none" strokeLinecap="round" />
      <path d={`M ${s * 14} 4 q ${s * 3} -0.5 ${s * 5} -3.5`} stroke={C.lash} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d="M -7 9.5 Q 0 6.5 7 9.5" stroke={C.skinT.s} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  );
  if (f.closed >= 0.999) {
    return <g transform={`translate(${cx} ${cy}) scale(${sx} 1)`}>{closedArc}</g>;
  }
  const rx = 15.5;
  const ry = 17.5 * f.es;
  const up0 = Math.max(f.up, f.closed);
  const up = up0 + (1 - up0) * bl;
  const cu = lerp(-2 * ry, 0.6 * ry, up);
  const cl = lerp(lerp(2 * ry, -0.9 * ry, f.lo), 0.62 * ry, bl); // kırpışta alt kapak üst kapağa kavuşur
  const ix = look.x * 5.5;
  const iy = look.y * 5 + 1;
  const ir = 11 * f.ir;
  const lid = (c: number, ext = 3) => `M ${-rx - ext} 0 C ${-rx * 0.75} ${c * 0.72} ${rx * 0.75} ${c * 0.72} ${rx + ext} 0`;
  const lidTop = `L ${rx + 3} ${-ry - 30} L ${-rx - 3} ${-ry - 30} Z`;
  const openEye = (
    <g>
      <clipPath id={id}>
        <ellipse rx={rx} ry={ry} />
      </clipPath>
      <ellipse rx={rx} ry={ry} fill={C.eyeWhite} />
      <g clipPath={`url(#${id})`}>
        <circle cx={ix} cy={iy} r={ir} fill={C.iris} />
        <circle cx={ix} cy={iy + ir * 0.38} r={ir * 0.62} fill={tint(C.iris, 0.25)} opacity={0.55} />
        <circle cx={ix} cy={iy} r={ir * 0.48} fill={C.pupil} />
        <circle cx={ix + ir * 0.34} cy={iy - ir * 0.38} r={ir * 0.33} fill="#fff" />
        <circle cx={ix - ir * 0.3} cy={iy + ir * 0.32} r={ir * 0.14} fill="#fff" opacity={0.85} />
        {f.tears > 0 && (
          <g opacity={f.tears}>
            <ellipse cx={ix - 3} cy={iy + 2.5} rx={5.2} ry={3.6} fill="#fff" opacity={0.55} />
            <path d={`M ${-rx} ${ry * 0.35} Q 0 ${ry * 0.95} ${rx} ${ry * 0.35} L ${rx} ${ry + 2} L ${-rx} ${ry + 2} Z`} fill="#BFE4F6" opacity={0.7} />
            <circle cx={-5} cy={ry * 0.62} r={2} fill="#fff" />
          </g>
        )}
        <g transform={`rotate(${s * f.tilt})`}>
          <path d={`${lid(cu + 4)} ${lidTop}`} fill={shade(C.eyeWhite, 0.22)} opacity={0.55} />
          <path d={`${lid(cu)} ${lidTop}`} fill={C.skinT.t} />
          <path d={`M ${-rx - 3} 0 Q 0 ${cl} ${rx + 3} 0 L ${rx + 3} ${ry + 30} L ${-rx - 3} ${ry + 30} Z`} fill={C.skin} />
        </g>
      </g>
      <g transform={`rotate(${s * f.tilt})`}>
        <path d={lid(cu, 1)} stroke={C.lash} strokeWidth={3.8} fill="none" strokeLinecap="round" />
        <path d={`M ${s * (rx + 0.5)} 0 q ${s * 3.5} -1.5 ${s * 5.5} -4.5`} stroke={C.lash} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        {up < 0.85 && <path d={`M ${-rx + 3} 1 Q 0 ${cl} ${rx - 3} 1`} stroke={f.tears > 0 ? '#9FD3EE' : C.skinT.s} strokeWidth={f.tears > 0 ? 1.8 : 1.3} fill="none" opacity={0.7} />}
      </g>
      {f.bags > 0 && <path d={`M -11 ${ry + 4} Q 0 ${ry + 9} 11 ${ry + 4}`} stroke={C.skinT.s} strokeWidth={1.6} fill="none" opacity={0.6 * f.bags} />}
    </g>
  );
  return (
    <g transform={`translate(${cx} ${cy}) scale(${sx} 1)`}>
      {f.closed > 0 ? <g opacity={1 - f.closed}>{openEye}</g> : openEye}
      {f.closed > 0 && <g opacity={f.closed}>{closedArc}</g>}
    </g>
  );
};

const browPath = (s: number, ex: number, f: FaceP, sx: number) => {
  const by = -40;
  const ix = ex - s * (16 + f.bk) * sx;
  const ox = ex + s * 20 * sx;
  const iy = by + f.bi - s * f.ba;
  const oy = by + 2 + f.bo - s * f.ba;
  const mx = (ix + ox) / 2;
  const my = (iy + oy) / 2 - f.arch;
  return `M ${ix} ${iy - 3.9} Q ${mx} ${my - 3.7} ${ox} ${oy - 1.2} Q ${ox + s * 2.4} ${oy + 0.6} ${ox - s * 0.4} ${oy + 1.7} Q ${mx} ${my + 3.3} ${ix} ${iy + 3.9} Q ${ix - s * 4.6} ${iy} ${ix} ${iy - 3.9} Z`;
};

// ---------------------------------------------------------------- baş (ön / 3/4)
const beads = {stroke: C.gold, strokeWidth: 2.8, strokeDasharray: '0.1 5', strokeLinecap: 'round' as const, fill: 'none'};
const thinCh = {stroke: C.goldT.s, strokeWidth: 1, fill: 'none', opacity: 0.9};
const ChainPath: React.FC<{d: string}> = ({d}) => (
  <g>
    <path d={d} {...thinCh} />
    <path d={d} {...beads} />
  </g>
);
/** Zincirin baş yereli parçası: gözlük sapının kulaktaki ucundan çene hizasına. */
const chainHead = (g: FaceGeo, s: number) => {
  const x = g.earX(s);
  const st = {x: x + s * 1, y: -9};
  const en = {x: x + s * 5, y: 52};
  return {st, en, d: `M ${P(st)} C ${P({x: x + s * 9, y: 10})} ${P({x: x + s * 9, y: 34})} ${P(en)}`};
};

type MouthLayer = {kind: MouthKind; op: number};
const HeadFront: React.FC<{u: string; t: number; f: FaceP; look: V; bl: number; mouths: MouthLayer[]; lift: boolean}> = ({u, t, f, look, bl, mouths, lift}) => {
  const g = faceGeo(t);
  const {exL, exR, sxL, sxR, nx, mX, bx, shift, glassR} = g;
  const hair = squash(frontHair(t), g.kP, g.kN);
  const face = squash(FACE, g.kP, g.kN);
  const sk = C.skinT;
  const h = C.hairT;
  const gd = C.goldT;
  const far = t >= 0 ? 1 : -1;
  const by = 26 - f.lo * 4 - f.cheek;
  const glasses = (
    <g transform={lift ? `translate(0 -3) rotate(3 ${shift} -8)` : undefined}>
      <path d={`M ${exL - glassR * sxL} -8 L ${g.earX(-1) + 1} -10`} stroke={gd.s} strokeWidth={2.6} strokeLinecap="round" />
      <path d={`M ${exR + glassR * sxR} -8 L ${g.earX(1) - 2} -10`} stroke={gd.s} strokeWidth={2.6} strokeLinecap="round" />
      {[
        {cx: exL, sx: sxL},
        {cx: exR, sx: sxR},
      ].map((e, i) => (
        <g key={i}>
          <ellipse cx={e.cx} cy={-6} rx={glassR * e.sx} ry={glassR} fill="#ffffff" opacity={0.05} />
          {/* cam parlaması: üst-sol kenarda, irisin dışında */}
          <path d={`M ${e.cx - 17 * e.sx} -2 L ${e.cx - 11 * e.sx} -20 L ${e.cx - 7 * e.sx} -20 L ${e.cx - 13 * e.sx} 0 Z`} fill="#fff" opacity={0.14} />
          <ellipse cx={e.cx} cy={-6} rx={glassR * e.sx} ry={glassR} fill="none" stroke={gd.b} strokeWidth={3} />
          <path d={`M ${e.cx - 13 * e.sx} -25.6 A ${glassR * e.sx} ${glassR} 0 0 1 ${e.cx + 16.5 * e.sx} -22.6`} fill="none" stroke={gd.t} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      ))}
      <path d={`M ${exL + glassR * sxL - 1} -11 Q ${(exL + exR) / 2} -18 ${exR - glassR * sxR + 1} -11`} stroke={gd.b} strokeWidth={2.8} fill="none" strokeLinecap="round" />
    </g>
  );
  const chainNear = chainHead(g, -far);
  const chainFar = chainHead(g, far);
  return (
    <g>
      {/* arka saç + topuz */}
      <path d={squash(BACKHAIR, g.kP, g.kN)} fill={h.s} />
      <Surf
        id={`${u}bun`}
        d={BUN(bx)}
        fill={`url(#${u}gh)`}
        mx={bx}
        sh={<path d={`M ${bx - 40} -150 L ${bx - 12} -150 C ${bx - 22} -130 ${bx - 22} -100 ${bx - 8} -80 L ${bx - 40} -80 Z`} fill={h.s} />}
      >
        <path d={`M ${bx - 16} -110 A 16 15 0 1 1 ${bx + 10} -98`} stroke={h.s} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d={`M ${bx - 6} -112 A 7 7 0 1 1 ${bx + 5} -106`} stroke={h.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <path d={`M ${bx + 4} -134 A 22 20 0 0 1 ${bx + 24} -116`} stroke={h.t} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
      </Surf>
      {/* firkete */}
      <path d={`M ${bx + 14} -128 L ${bx + 34} -142`} stroke={C.plumT.s} strokeWidth={3} strokeLinecap="round" />
      <circle cx={bx + 35} cy={-143} r={4.2} fill={C.plum} />
      <circle cx={bx + 36.2} cy={-144.4} r={1.4} fill={C.plumT.t} />
      {/* kulaklar + küçük inci küpe */}
      {[-1, 1].map((s) => {
        const x = g.earX(s);
        return (
          <g key={s}>
            <path d={`M ${x - s * 4} -14 C ${x + s * 10} -20 ${x + s * 15} 0 ${x + s * 10} 14 C ${x + s * 7} 24 ${x} 26 ${x - s * 5} 18 Z`} fill={sk.b} />
            <path d={`M ${x + s * 1} -6 C ${x + s * 8} -8 ${x + s * 9} 4 ${x + s * 5} 12`} stroke={sk.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
            <circle cx={x + s * 3.5} cy={21} r={2.8} fill={C.pearl} />
            <circle cx={x + s * 3.5 + 0.9} cy={20.1} r={1} fill="#fff" />
          </g>
        );
      })}
      {/* uzak zincir (yüzün arkasında) */}
      <ChainPath d={chainFar.d} />
      {/* yüz */}
      <Surf
        id={`${u}face`}
        d={face}
        fill={`url(#${u}gs)`}
        sh={
          <>
            <path d="M -72 -90 L -42 -90 C -57 -50 -61 4 -47 44 C -37 66 -17 80 8 92 L -72 92 Z" fill={sk.s} />
            <ellipse cx={34 + shift} cy={-56} rx={18} ry={7} fill={sk.t} opacity={0.7} />
          </>
        }
      >
        <path d={hair} transform="translate(-2 7)" fill={sk.s} opacity={0.7} />
        <path d={`M ${30 + shift} 62 Q ${10 + shift} 74 ${-12 + shift} 70`} stroke={sk.s} strokeWidth={3} fill="none" opacity={0.35} />
      </Surf>
      {/* yanak allığı (yumuşak) */}
      <ellipse cx={exL - 5} cy={by} rx={15 * sxL} ry={10} fill={`url(#${u}bl)`} opacity={Math.min(1, f.blush * 1.25)} />
      <ellipse cx={exR + 5 * sxR} cy={by} rx={15 * sxR} ry={10} fill={`url(#${u}bl)`} opacity={Math.min(1, f.blush * 1.25)} />
      {/* gülme çizgileri */}
      <path d={`M ${mX - 21} 30 Q ${mX - 27} 40 ${mX - 22} 51`} stroke={sk.s} strokeWidth={1.7} fill="none" strokeLinecap="round" opacity={0.5} />
      <path d={`M ${mX + 20} 30 Q ${mX + 25} 40 ${mX + 21} 50`} stroke={sk.s} strokeWidth={1.7} fill="none" strokeLinecap="round" opacity={0.4} />
      <path d={`M ${exL - 25 * sxL} -3 l -5 -3 M ${exL - 25 * sxL} 2 l -5 3`} stroke={sk.s} strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
      {/* gözler */}
      <Eye id={`${u}eL`} cx={exL} sx={sxL} s={-1} f={f} look={look} bl={bl} />
      <Eye id={`${u}eR`} cx={exR} sx={sxR} s={1} f={f} look={look} bl={bl} />
      {f.tears > 0 && (
        <g opacity={f.tears}>
          <path d={`M ${exR + 3} 20 C ${exR + 6} 25 ${exR + 8} 29 ${exR + 8} 32 A 5 5 0 0 1 ${exR - 2} 32 C ${exR - 2} 29 ${exR} 25 ${exR + 3} 20 Z`} fill="#CFEBF8" />
          <circle cx={exR + 5} cy={31} r={1.4} fill="#fff" />
        </g>
      )}
      {/* kaşlar */}
      <path d={browPath(-1, exL, f, sxL)} fill={C.brow} />
      <path d={browPath(1, exR, f, sxR)} fill={C.brow} />
      {f.bk > 4 && (
        <path
          d={`M ${(exL + exR) / 2 - 4} ${-40 + f.bi + 2} q -1.5 4 -0.5 8 M ${(exL + exR) / 2 + 3} ${-40 + f.bi + 2} q 1.5 4 0.5 8`}
          stroke={sk.s}
          strokeWidth={1.4}
          fill="none"
          strokeLinecap="round"
          opacity={clamp((f.bk - 4) / 3, 0, 1) * 0.85}
        />
      )}
      {/* burun (3/4: uç uzak tarafa bakar) */}
      <path d={`M ${nx - 1} 2 C ${nx - 7} 12 ${nx - 9} 20 ${nx - 6} 25`} stroke={sk.s} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.75} />
      <path d={`M ${nx - 9} 25 Q ${nx + 1} 33 ${nx + 10} 24 Q ${nx + 1} 28 ${nx - 9} 25 Z`} fill={sk.s} />
      <circle cx={nx + 3} cy={20} r={3.6} fill={sk.t} opacity={0.85} />
      {/* ağız */}
      <g transform={`translate(${r2(mX + f.mside)} 46) rotate(${r2(f.mrot)})`}>
        {mouths.map((m, i) =>
          m.op >= 0.999 ? (
            <MouthC key={i} id={`${u}m${i}`} kind={m.kind} corner={f.corner} kr={g.kP} />
          ) : (
            <g key={i} opacity={m.op}>
              <MouthC id={`${u}m${i}`} kind={m.kind} corner={f.corner} kr={g.kP} />
            </g>
          )
        )}
      </g>
      {/* ön saç */}
      <Surf
        id={`${u}hair`}
        d={hair}
        fill={`url(#${u}gh)`}
        sh={
          <>
            <path d="M -80 -110 L -34 -110 C -54 -80 -62 -40 -56 10 L -80 10 Z" fill={h.s} />
            <path d="M 14 -94 C 38 -92 56 -80 64 -58" stroke={h.t} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
          </>
        }
      >
        <path d="M -48 -50 C -42 -76 -22 -92 2 -100" stroke={h.s} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d="M -22 -64 C -14 -82 0 -94 20 -101" stroke={h.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <path d={`M ${16 + t * 6} -66 C 34 -76 46 -84 58 -76`} stroke={h.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <path d="M 44 -58 C 54 -66 62 -66 66 -56" stroke={h.s} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M -40 -84 C -30 -94 -18 -98 -6 -100" stroke={h.t} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
        {/* şakak tutamı (saç içinde, incelen) */}
        <path d="M -55 -34 C -61 -22 -61 -12 -57 -3 C -58.5 -13 -57.5 -23 -52 -32 Z" fill={h.t} opacity={0.9} />
      </Surf>
      {/* gözlük + yakın zincir */}
      {glasses}
      <g transform={lift ? `translate(0 -3) rotate(3 ${shift} -8)` : undefined}>
        <ChainPath d={chainNear.d} />
        <circle cx={chainNear.st.x} cy={chainNear.st.y} r={2.6} fill="none" stroke={C.gold} strokeWidth={1.4} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- baş (arka)
const HeadBack: React.FC<{u: string}> = ({u}) => {
  const h = C.hairT;
  const sk = C.skinT;
  return (
    <g>
      {/* kulaklar (arkadan) */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 64} -16 C ${s * 78} -20 ${s * 82} 2 ${s * 76} 14 C ${s * 73} 22 ${s * 68} 24 ${s * 62} 18 Z`} fill={sk.b} />
          <path d={`M ${s * 64} -16 C ${s * 78} -20 ${s * 82} 2 ${s * 76} 14 C ${s * 74} 6 ${s * 72} -6 ${s * 66} -12 Z`} fill={sk.s} />
        </g>
      ))}
      <Surf
        id={`${u}hb`}
        d={HAIRBACK_FULL}
        fill={`url(#${u}gh)`}
        sh={
          <>
            <path d="M -90 -120 L -40 -120 C -60 -80 -64 -20 -50 40 L -90 40 Z" fill={h.s} />
            {/* ense: saç yukarı taranmış, alt kenarda koyu bant */}
            <path d="M -80 10 C -50 24 -30 18 0 28 C 30 18 50 24 80 10 L 80 44 L -80 44 Z" fill={h.s} opacity={0.55} />
            <path d="M 22 -98 C 46 -92 64 -72 70 -44" stroke={h.t} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
          </>
        }
      >
        {/* tutamlar enseden topuza toplanır */}
        {[
          'M -40 24 C -46 -16 -30 -60 -7 -98',
          'M -20 24 C -24 -18 -14 -62 -2 -100',
          'M 20 24 C 24 -18 14 -62 2 -100',
          'M 40 24 C 46 -16 30 -60 7 -98',
          'M -60 6 C -66 -40 -42 -82 -12 -100',
          'M 60 6 C 66 -40 42 -82 12 -100',
        ].map((d, i) => (
          <path key={i} d={d} stroke={h.s} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.85} />
        ))}
        <path d="M 30 14 C 34 -14 24 -50 8 -86" stroke={h.t} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
      </Surf>
      {/* ense tüyleri (2-3 küçük tutam) */}
      <path d="M -24 25 C -23 31 -21 34 -18 35 M -3 33 C -2 38 0 40 3 41 M 26 25 C 26 30 24 33 21 34" stroke={h.b} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      {/* topuz: önden olduğu gibi tepede, siluetten taşar */}
      <Surf id={`${u}bunb`} d={BUN(0, 30)} fill={`url(#${u}gh)`} sh={<path d="M -46 -150 L -14 -150 C -24 -130 -24 -100 -10 -80 L -46 -80 Z" fill={h.s} />}>
        <path d="M -17 -110 A 17 16 0 1 1 11 -98" stroke={h.s} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d="M -6 -112 A 7 7 0 1 1 5 -106" stroke={h.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <path d="M -24 -94 C -12 -86 12 -86 24 -94" stroke={h.s} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M 4 -136 A 22 20 0 0 1 25 -116" stroke={h.t} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
      </Surf>
      {/* firkete (arkadan ekran solunda) */}
      <path d="M -12 -128 L -38 -142" stroke={C.plumT.s} strokeWidth={3} strokeLinecap="round" />
      <circle cx={-39} cy={-143} r={4.4} fill={C.plum} />
      <circle cx={-37.8} cy={-144.4} r={1.4} fill={C.plumT.t} />
      {/* gözlük sapları kulak üstünde */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${s * 60} -15 C ${s * 70} -18 ${s * 80} -14 ${s * 79} -4 Q ${s * 78} 4 ${s * 74} 9`} stroke={C.gold} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- gövde parçaları
type LegDef = {cx: number; o: number; w: number; dy: number; kb?: number; rot?: number};
const LEGS_STAND: LegDef[] = [
  {cx: 38, o: 1, w: 0.88, dy: -9, kb: 6, rot: 7}, // uzak: gevşek, dizi bükük, topuk hafif kalkık (önce çizilir)
  {cx: -22, o: -1, w: 1, dy: 3}, // yakın: düz, ağırlığı taşır
];
const LEGS_BACK: LegDef[] = [
  {cx: -30, o: -1, w: 1, dy: 0},
  {cx: 30, o: 1, w: 1, dy: 0},
];
const LEGS_SIT: LegDef[] = [
  {cx: 42, o: 1, w: 0.9, dy: -3},
  {cx: -30, o: -1, w: 1, dy: 2},
];
const Legs: React.FC<{u: string; back?: boolean; sit?: boolean; hip?: number}> = ({u, back, sit, hip = 0}) => {
  const top = sit ? -186 : -176;
  const legs = sit ? LEGS_SIT : back ? LEGS_BACK : LEGS_STAND;
  const l = C.legsT;
  return (
    <g>
      {legs.map((g, i) => {
        const hy = (sit ? -176 : back ? HEM - 17 * Math.pow(g.cx / 112, 2) : hemY(g.cx - hip)) - g.dy;
        const shoeT = g.rot ? `rotate(${g.rot} ${g.cx + 28} 0)` : undefined;
        return (
          <g key={i} transform={g.dy ? `translate(0 ${g.dy})` : undefined}>
            <Surf
              id={`${u}leg${i}`}
              d={legPath(g.cx, g.o, g.w, top, hip, g.kb ?? 0)}
              fill={l.b}
              mx={g.cx}
              sh={
                <>
                  <path d={`M ${g.cx - 36} ${top - 6} L ${g.cx - 7} ${top - 6} C ${g.cx - 12} -140 ${g.cx - 12} -80 ${g.cx - 5} -20 L ${g.cx - 36} -20 Z`} fill={l.s} />
                  <path d={`M ${g.cx + 10} ${hy + 14} C ${g.cx + 14} -110 ${g.cx + 14} -90 ${g.cx + 8} -60`} stroke={l.t} strokeWidth={4} fill="none" opacity={0.8} />
                </>
              }
            >
              {/* etek ucunun düşen gölgesi */}
              <path d={`M ${g.cx - 34} ${hy - 6} L ${g.cx + 34} ${hy - 6} L ${g.cx + 34} ${hy + 12} Q ${g.cx} ${hy + 19} ${g.cx - 34} ${hy + 12} Z`} fill={l.s} opacity={0.9} />
              {back && <path d={`M ${g.cx - 8} -96 Q ${g.cx} -92 ${g.cx + 8} -96`} stroke={l.s} strokeWidth={1.6} fill="none" opacity={0.7} />}
            </Surf>
            {back ? (
              <Surf id={`${u}sh${i}`} d={shoeBackPath(g.cx)} fill={C.shoe} mx={g.cx} sh={<path d={`M ${g.cx - 30} -40 L ${g.cx - 4} -40 C ${g.cx - 8} -24 ${g.cx - 8} -10 ${g.cx - 6} 4 L ${g.cx - 30} 4 Z`} fill={C.shoeT.s} />}>
                <path d={`M ${g.cx - 18} -5 L ${g.cx + 18} -5 L ${g.cx + 18} 4 L ${g.cx - 18} 4 Z`} fill={C.sole} />
                <path d={`M ${g.cx - 9} -24 Q ${g.cx} -20 ${g.cx + 9} -24`} stroke={C.shoeT.t} strokeWidth={2} fill="none" />
              </Surf>
            ) : (
              <g transform={shoeT}>
                <Surf
                  id={`${u}sh${i}`}
                  d={shoePath(g.cx)}
                  fill={C.shoe}
                  mx={g.cx + 3}
                  sh={
                    <>
                      <path d={`M ${g.cx - 34} -40 L ${g.cx - 8} -40 C ${g.cx - 14} -26 ${g.cx - 14} -10 ${g.cx - 10} 4 L ${g.cx - 34} 4 Z`} fill={C.shoeT.s} />
                      <ellipse cx={g.cx + 16} cy={-14} rx={8} ry={4.5} fill={C.shoeT.t} opacity={0.9} />
                    </>
                  }
                >
                  <path d={`M ${g.cx - 28} -2.5 L ${g.cx + 34} -2.5 L ${g.cx + 34} 4 L ${g.cx - 28} 4 Z`} fill={C.sole} />
                  <path d={`M ${g.cx - 13} -30 Q ${g.cx} -16 ${g.cx + 12} -30 Z`} fill={l.s} />
                </Surf>
                <path d={`M ${g.cx - 11} -22 Q ${g.cx + 1} -17 ${g.cx + 13} -22`} stroke={C.plumBand} strokeWidth={3} fill="none" strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

const Skirt: React.FC<{u: string; back?: boolean; hip?: number}> = ({u, back, hip = 0}) => {
  const k = C.skirtT;
  const kr = back ? 1 : KR;
  const kn = back ? 1 : KN;
  const sq = (d: string) => squash(d, kr, kn);
  const notch = (x: number, s: number) => {
    const y = HEM - 1 - 17 * Math.pow(x / 112, 2);
    return sq(`M ${x - 6} ${y - 1} L ${x + s * 1} ${y - 16} L ${x + 5} ${y} Z`);
  };
  return (
    <g transform={back ? (hip ? `translate(${hip} 0)` : undefined) : `translate(${SKIRT_DX + hip} 0)`}>
      <Surf
        id={`${u}sk`}
        d={sq(SKIRT)}
        fill={`url(#${u}gk)`}
        sh={
          <>
            <path d="M -140 -470 L -68 -470 C -74 -380 -80 -270 -72 -120 L -140 -120 Z" fill={k.s} />
            <path d="M 70 -380 C 84 -310 92 -250 96 -186" stroke={k.t} strokeWidth={5} fill="none" opacity={0.55} />
          </>
        }
      >
        {/* hırka eteğinin düşen gölgesi */}
        <path d="M -140 -386 L 140 -386 L 140 -368 Q 0 -360 -140 -368 Z" fill={k.s} opacity={0.85} />
        <path d="M -30 -350 C -32 -290 -38 -230 -41 -166" stroke={k.s} strokeWidth={3} fill="none" opacity={0.6} />
        <path d="M 34 -330 C 38 -270 42 -220 44 -168" stroke={k.s} strokeWidth={3} fill="none" opacity={0.5} />
        <path d={sq(HEM_D)} stroke={k.s} strokeWidth={3} fill="none" opacity={0.6} />
        <path d={notch(-44, -1)} fill={k.s} opacity={0.8} />
        <path d={notch(40, 1)} fill={k.s} opacity={0.7} />
        <path d={notch(-90, -1)} fill={k.s} opacity={0.6} />
        {back && (
          <>
            <path d="M 0 -316 L 0 -250" stroke={k.s} strokeWidth={1.6} />
            <path d={`M 0 -250 L 8 ${HEM} L -8 ${HEM} Z`} fill={k.s} opacity={0.75} />
          </>
        )}
      </Surf>
    </g>
  );
};

const SkirtSit: React.FC<{u: string}> = ({u}) => {
  const k = C.skirtT;
  return (
    <Surf
      id={`${u}sks`}
      d={squash(SKIRT_SIT, KR, KN)}
      fill={`url(#${u}gk)`}
      sh={
        <>
          <path d="M -130 -330 L -76 -330 C -86 -290 -96 -240 -90 -170 L -130 -170 Z" fill={k.s} />
          <path d="M 32 -214 Q 60 -228 88 -214" stroke={k.t} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
        </>
      }
    >
      <path d="M -130 -322 L 130 -322 L 130 -306 Q 0 -300 -130 -306 Z" fill={k.s} opacity={0.8} />
      <path d={`M ${FC - 8} -268 C ${FC - 12} -230 ${FC - 14} -200 ${FC - 10} -170 L ${FC - 2} -170 C ${FC} -200 ${FC - 2} -230 ${FC - 8} -268 Z`} fill={k.s} opacity={0.85} />
      <path d="M -76 -214 Q -50 -226 -24 -214" stroke={k.t} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
      <path d={squash('M -98 -182 C -70 -176 -50 -180 -36 -178 Q 0 -174 40 -178 C 54 -180 74 -176 100 -182', KR, KN)} stroke={k.s} strokeWidth={3} fill="none" opacity={0.6} />
    </Surf>
  );
};

const CK = {kr: 0.88, kn: 1, dx: 4}; // sandalye 3/4 eğrilmesi
const cx3 = (x: number) => (x > 0 ? x * CK.kr : x * CK.kn) + CK.dx;
const Chair: React.FC<{u: string; part: 'back' | 'seat' | 'front'}> = ({u, part}) => {
  const w = C.woodT;
  const sq = (d: string) => squash(d, CK.kr, CK.kn);
  if (part === 'back') {
    return (
      <g transform={`translate(${CK.dx} 0)`}>
        {[-96, 96].map((x0) => {
          const x = x0 > 0 ? x0 * CK.kr : x0;
          const far = x0 > 0;
          return (
            <g key={x0}>
              <path d={`M ${x - 8} -452 Q ${x} -462 ${x + 8} -452 L ${x + 7} -18 L ${x - 7} -18 Z`} fill={far ? shade(C.wood, 0.3) : w.s} />
              {!far && <path d={`M ${x + 1} -456 Q ${x + 5} -456 ${x + 8} -452 L ${x + 7} -18 L ${x + 1} -18 Z`} fill={shade(C.wood, 0.08)} />}
            </g>
          );
        })}
        <Surf id={`${u}crail`} d={sq('M -110 -440 Q 0 -458 110 -440 L 110 -414 Q 0 -430 -110 -414 Z')} fill={w.b} sh={<path d="M -120 -460 L -44 -460 L -44 -400 L -120 -400 Z" fill={w.s} />}>
          <path d="M -60 -449 Q 0 -456 96 -441" stroke={w.t} strokeWidth={3} fill="none" />
        </Surf>
        <path d={sq('M -100 -360 Q 0 -372 100 -360 L 100 -348 Q 0 -360 -100 -348 Z')} fill={w.s} />
      </g>
    );
  }
  if (part === 'seat') {
    return (
      <g transform={`translate(${CK.dx} 0)`}>
        <Surf
          id={`${u}cseat`}
          d={sq('M -122 -246 Q -122 -256 -110 -258 L 110 -258 Q 122 -256 122 -246 L 120 -216 Q 119 -208 110 -208 L -110 -208 Q -119 -208 -120 -216 Z')}
          fill={w.b}
          sh={<path d="M -130 -262 L -80 -262 L -86 -200 L -130 -200 Z" fill={w.s} />}
        >
          <path d="M -130 -262 L 130 -262 L 130 -240 L -130 -240 Z" fill={w.t} />
        </Surf>
        <Surf id={`${u}ccush`} d={sq('M -112 -262 Q -116 -278 -100 -282 L 100 -282 Q 116 -278 112 -262 Q 110 -248 96 -247 L -96 -247 Q -110 -248 -112 -262 Z')} fill={C.cushion}>
          <path d="M -130 -256 L 130 -256 L 130 -240 L -130 -240 Z" fill={C.cushionT.s} />
        </Surf>
      </g>
    );
  }
  return (
    <g>
      <path d={`M ${cx3(-106)} -76 L ${cx3(106)} -76 L ${cx3(106)} -64 L ${cx3(-106)} -64 Z`} fill={w.s} />
      <path d={`M ${cx3(-106)} -76 L ${cx3(106)} -76 L ${cx3(106)} -72 L ${cx3(-106)} -72 Z`} fill={w.b} />
      {[-106, 106].map((x0) => {
        const x = cx3(x0);
        return (
          <g key={x0}>
            <path d={`M ${x - 9.5} -212 L ${x + 9.5} -212 L ${x + 7.5} 0 L ${x - 7.5} 0 Z`} fill={w.b} />
            <path d={`M ${x - 9.5} -212 L ${x - 1.5} -212 L ${x - 1.5} 0 L ${x - 7.5} 0 Z`} fill={w.s} />
            <path d={`M ${x + 4} -206 L ${x + 3.5} -6`} stroke={w.t} strokeWidth={2.4} />
            <path d={`M ${x - 7.5} -6 L ${x + 7.5} -6 L ${x + 7.5} 0 L ${x - 7.5} 0 Z`} fill={shade(C.wood, 0.35)} />
          </g>
        );
      })}
    </g>
  );
};

const NeckAndTorso: React.FC<{u: string; back?: boolean; br: number; nx: number; hanky: boolean; cast?: ArmGeo}> = ({u, back, br, nx, hanky, cast}) => {
  const p = C.plumT;
  const sk = C.skinT;
  const cr = C.creamT;
  const xc = back ? 0 : nx + 1;
  const sq = (d: string) => (back ? d : squash(d, KR, KN));
  return (
    <g>
      {/* arka yaka bandı */}
      {!back && <path d={`M ${xc - 20} -598 Q ${xc} -608 ${xc + 20} -598 L ${xc + 18} -594 Q ${xc} -602 ${xc - 18} -594 Z`} fill={C.plumBand} />}
      <Surf
        id={`${u}neck`}
        d={back ? neckPath(nx, -672, 27, 15, 16) : neckPath(nx, -646, 17)}
        fill={sk.b}
        mx={nx}
        sh={<path d={`M ${nx - 40} -670 L ${nx - (back ? 14 : 8)} -670 C ${nx - 14} -640 ${nx - 12} -610 ${nx - 6} -590 L ${nx - 40} -590 Z`} fill={sk.s} />}
      >
        {/* çene gölgesi boyunda */}
        {!back && <ellipse cx={nx + 2} cy={-606} rx={22} ry={9} fill={sk.s} opacity={0.9} />}
        {/* arkadan: saçın enseye düşen yumuşak gölgesi */}
        {back && <ellipse cx={nx} cy={-650} rx={24} ry={9} fill={sk.s} opacity={0.6} />}
      </Surf>
      <g transform={`translate(0 ${WAIST_Y}) scale(1 ${(1 + 0.0035 * br).toFixed(5)}) translate(0 ${-WAIST_Y})`}>
        {/* arkadan: bluz yakası hırkanın üstünden görünür (boyun kısalır) */}
        {back && <path d="M -33 -609 Q 0 -632 33 -609 L 33 -602 Q 0 -618 -33 -602 Z" fill={cr.b} />}
        <Surf
          id={`${u}torso`}
          d={back ? TORSO_BACK : sq(TORSO)}
          fill={`url(#${u}gp)`}
          sh={
            <>
              <path d="M -130 -610 L -70 -610 C -84 -560 -86 -470 -76 -370 L -130 -370 Z" fill={p.s} />
              <path d="M 40 -595 C 60 -592 74 -585 82 -571 C 68 -575 54 -580 40 -584 Z" fill={p.t} />
            </>
          }
        >
          <path d="M -130 -402 C -40 -396 40 -396 130 -402 L 130 -370 L -130 -370 Z" fill={C.plumBand} />
          {[-90, -70, -50, -30, -10, 10, 30, 50, 70, 90].map((x) => (
            <path key={x} d={`M ${x} -397 L ${x} -385`} stroke={shade(C.plumBand, 0.15)} strokeWidth={1.5} opacity={0.6} />
          ))}
          {back ? (
            <>
              <path d="M -31 -608 Q 0 -626 31 -608" stroke={C.plumBand} strokeWidth={9} fill="none" strokeLinecap="round" />
              <path d="M 0 -590 L 0 -398" stroke={p.s} strokeWidth={1.8} opacity={0.45} />
              {/* kürek kemiği kıvrımları */}
              <path d="M -52 -548 Q -32 -532 -14 -542 M 52 -548 Q 32 -532 14 -542" stroke={p.s} strokeWidth={2.2} fill="none" opacity={0.5} />
              <path d="M -70 -584 Q -52 -562 -56 -532 M 70 -584 Q 52 -562 56 -532" stroke={p.s} strokeWidth={1.8} fill="none" opacity={0.35} />
            </>
          ) : (
            <>
              {/* yakın kolun gövdeye düşen yumuşak gölgesi */}
              {cast && <path d={sleeveGeo(cast.S, cast.E, cast.W).d} transform={`translate(${-cast.s * 5} 4)`} fill={p.s} opacity={0.55} />}
              {/* göğüs kıvrımları */}
              <path d="M -66 -500 Q -44 -486 -24 -492" stroke={p.s} strokeWidth={2.5} fill="none" opacity={0.55} />
              <path d="M 38 -494 Q 54 -488 70 -497" stroke={p.s} strokeWidth={2.2} fill="none" opacity={0.35} />
              {/* bluz V */}
              <Surf id={`${u}blouse`} d={`M ${xc - 26} -597 C ${xc - 20} -572 ${FC - 8} -540 ${FC} -516 C ${FC + 5} -540 ${xc + 17} -572 ${xc + 21} -597 Q ${xc} -590 ${xc - 26} -597 Z`} fill={cr.b} mx={xc}>
                <path d={`M ${xc - 32} -600 L ${xc - 12} -600 C ${xc - 14} -570 ${xc - 6} -540 ${FC + 2} -510 L ${xc - 32} -510 Z`} fill={cr.s} />
              </Surf>
              {/* alt açıklık: bluz + etek */}
              <Surf id={`${u}gap`} d={`M ${FC} -484 C ${FC - 4} -452 ${FC - 10} -412 ${FC - 15} -380 L ${FC + 17} -380 C ${FC + 11} -412 ${FC + 4} -452 ${FC} -484 Z`} fill={C.skirt}>
                <path d={`M ${FC - 30} -490 L ${FC + 30} -490 L ${FC + 30} -458 L ${FC - 30} -458 Z`} fill={cr.b} />
                <path d={`M ${FC - 30} -460 L ${FC + 30} -460 L ${FC + 30} -455 L ${FC - 30} -455 Z`} fill={C.skirtT.s} />
              </Surf>
              {/* pat */}
              <path d={`M ${xc - 26} -597 C ${xc - 20} -572 ${FC - 8} -540 ${FC} -516 L ${FC} -484 C ${FC - 4} -452 ${FC - 10} -412 ${FC - 15} -380`} stroke={C.plumBand} strokeWidth={6} fill="none" />
              <path d={`M ${xc + 21} -597 C ${xc + 17} -572 ${FC + 5} -540 ${FC} -516 M ${FC} -484 C ${FC + 4} -452 ${FC + 11} -412 ${FC + 17} -380`} stroke={C.plumBand} strokeWidth={6} fill="none" />
              <path d={`M ${FC + 3} -516 L ${FC + 3} -484`} stroke={p.t} strokeWidth={1.5} opacity={0.7} />
              {/* düğmeler */}
              {[-507, -491].map((y) => (
                <g key={y}>
                  <circle cx={FC} cy={y} r={4.6} fill={shade(C.plum, 0.42)} />
                  <circle cx={FC + 1.4} cy={y - 1.4} r={1.6} fill={p.t} />
                </g>
              ))}
              {/* cep + yumuşak lila mendil (kol cebi örttüğünde gizlenir) */}
              {hanky && (
                <g>
                  <path d="M -77 -442 C -77 -452 -69 -456 -64 -450 C -60 -457 -50 -454 -49 -444 Z" fill={tint('#DCB7FA', 0.1)} />
                  <path d="M -77 -442 C -74 -447 -68 -448 -64 -446 C -60 -448 -53 -448 -49 -444 Z" fill={shade('#DCB7FA', 0.14)} />
                  <path d="M -71 -451 Q -68 -453 -66 -451" stroke="#fff" strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.7} />
                </g>
              )}
              <path d="M -82 -443 L -44 -445 L -44 -415 Q -44 -405 -54 -405 L -73 -404 Q -82 -404 -82 -413 Z" fill={p.b} />
              <path d="M -82 -443 L -44 -445 L -44 -438 L -82 -436 Z" fill={C.plumBand} />
              <path d="M -82 -432 L -82 -413 Q -82 -404 -73 -404" stroke={p.s} strokeWidth={2} fill="none" />
              {/* yuvarlak bluz yakası */}
              <ellipse cx={xc} cy={-596} rx={5} ry={3.5} fill={cr.s} />
              <path d={`M ${xc + 2} -597 C ${xc - 9} -601 ${xc - 26} -604 ${xc - 33} -598 C ${xc - 37} -590 ${xc - 29} -579 ${xc - 16} -578 C ${xc - 8} -578 ${xc - 1} -587 ${xc + 2} -597 Z`} fill={cr.b} />
              <path d={`M ${xc - 33} -596 C ${xc - 35} -588 ${xc - 27} -580 ${xc - 16} -579 C ${xc - 26} -583 ${xc - 31} -589 ${xc - 33} -596 Z`} fill={cr.s} />
              <path d={`M ${xc - 2} -597 C ${xc + 8} -601 ${xc + 22} -603 ${xc + 28} -598 C ${xc + 31} -590 ${xc + 24} -580 ${xc + 13} -579 C ${xc + 6} -579 ${xc - 1} -587 ${xc - 2} -597 Z`} fill={cr.b} />
              <path d={`M ${xc + 28} -596 C ${xc + 29} -589 ${xc + 23} -581 ${xc + 13} -580 C ${xc + 21} -583 ${xc + 26} -589 ${xc + 28} -596 Z`} fill={cr.s} />
              <path d={`M ${xc + 6} -600 C ${xc + 14} -602 ${xc + 22} -601 ${xc + 26} -598`} stroke={cr.t} strokeWidth={1.6} fill="none" strokeLinecap="round" />
            </>
          )}
        </Surf>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- ana bileşen
/** Etkin kol durumu: sözleşme dışı `armsExt` verilmişse o, yoksa `arms`. */
const armsOf = (p: NerminProps): NerminArms => p.armsExt ?? p.arms ?? 'rest';

const layoutOf = (p: NerminProps): Layout => {
  const back = p.pose === 'stand-back';
  const stand = p.pose === 'stand';
  const ht = clamp(p.headTurn ?? 0, -1, 1);
  const turn = back ? 0 : clamp(T0 + ht * (ht > 0 ? 0.25 : 0.9), -0.75, 0.75);
  const arms = armsOf(p);
  const f = FACES[p.expr ?? 'neutral'];
  return {
    mag: p.pose === 'bust' ? BUST_MAG : 1,
    upperDy: p.pose === 'sit' ? SIT_DY : 0,
    turn,
    bustShift: p.pose === 'bust' ? -BUST_CUT : 0,
    // kontraposto (ayakta): kalça yakın bacağa kayar, üst gövde karşı yöne yaslanır
    lean: (stand ? CP_LEAN : 0) + (p.lean ?? 0) + (!back && arms === 'point' ? 2 : 0),
    dip: back ? 0 : (arms === 'hands-mouth' ? 4 : 0) + f.hd,
    back,
    hip: stand ? HIP_SHIFT : 0,
  };
};

export const Nermin: React.FC<NerminProps> = (p) => {
  const frame = useCurrentFrame();
  const u = 'nm' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const {pose} = p;
  const back = pose === 'stand-back';
  const sit = pose === 'sit';
  const bust = pose === 'bust';
  const L = layoutOf(p);
  const k = (p.scale ?? 1) * L.mag;
  const fx = p.flip ? -1 : 1;
  const seed = p.seed ?? 0;
  const arms = armsOf(p);
  const expr = p.expr ?? 'neutral';
  const mixT = p.exprFrom ? clamp(p.exprMix ?? 1, 0, 1) : 1;
  const fA = p.exprFrom ? FACES[p.exprFrom] : FACES[expr];
  const fB = FACES[expr];
  let f = mixT < 1 ? mixFace(fA, fB, mixT) : fB;
  if (arms === 'prop') f = {...f, ba: f.ba - 3};
  const bl = blink(frame, seed);
  const br = breathe(frame, seed);
  // lookX ekran yönündedir: +1 her zaman ekranın sağına bakar (flip dahil). İfadenin kendi bakışı (f.lx) yereldir.
  const lx0 = (p.lookX ?? 0) * (p.flip ? -1 : 1);
  const look = {x: clamp(lx0 + f.lx, -1, 1), y: clamp((p.lookY ?? 0) + f.ly, -1, 1)};
  const tilt = (p.headTilt ?? 0) + L.dip + seeded(frame, seed, 0.55) * 0.9;
  const [aL, aR] = armGeo(arms, p, frame, L, tilt, br);
  const hanky = !back && !sit && arms !== 'clasp';
  const rim = {...DEFAULT_RIM, ...(p.rim ?? {})};
  const lightRight = (rim.side === 'right') !== !!p.flip;
  const ls = lightRight ? 1 : -1;
  // Kenar ışığı ekranda ~3 px kalsın (yakın planda kalın hale olmasın)
  const rw = clamp(3.2 / k, 0.9, 6);
  const shadowOn = p.shadow ?? !bust;
  const fg = faceGeo(L.turn);

  // ağız katmanları (ifade geçişinde iki ağız opaklıkla karışır)
  const mouthOf = (fp: FaceP): MouthKind => (p.mouth && p.mouth !== 'X' ? p.mouth : fp.mouth);
  const mA = mouthOf(fA);
  const mB = mouthOf(fB);
  const mouths: MouthLayer[] = mixT < 1 && mA !== mB ? [{kind: mA, op: 1 - mixT}, {kind: mB, op: mixT}] : [{kind: mB, op: 1}];

  const head = back ? <HeadBack u={u} /> : <HeadFront u={u} t={L.turn} f={f} look={look} bl={bl} mouths={mouths} lift={arms === 'prop'} />;

  // kol çizim sırası
  const behind: (ArmGeo & {fore?: boolean})[] = [];
  const front: (ArmGeo & {fore?: boolean})[] = [];
  if (back) front.push(aL, aR);
  else if (sit) {
    if (arms === 'point' || arms === 'wave' || arms === 'explain') behind.push(aR);
    else front.push(aR);
    front.push(aL);
  } else if (arms === 'hands-mouth') front.push(aR, aL);
  else if (arms === 'clasp') {
    behind.push(aR);
    front.push({...aR, fore: true}, aL);
  } else {
    behind.push(aR);
    front.push(aL);
  }
  const armEl = (g: ArmGeo & {fore?: boolean}) =>
    g.fore ? <ForeArm key={`f${g.s}`} g={g} id={`${u}af`} /> : <Arm key={g.s} g={g} id={`${u}a${g.s > 0 ? 'r' : 'l'}`} back={back} />;

  // zincirin gövde parçası (baş dönüşüyle eşlenir)
  const chainBody = () => {
    if (back) {
      const a = headToBody({x: -74, y: 9}, L, tilt, br);
      const b = headToBody({x: 74, y: 9}, L, tilt, br);
      return <ChainPath d={`M ${P(a)} C ${P({x: a.x - 2, y: a.y + 54})} -38 -582 0 -575 C 38 -582 ${P({x: b.x + 2, y: b.y + 54})} ${P(b)}`} />;
    }
    const lift = arms === 'prop';
    return (
      <g>
        {[-1, 1].map((s) => {
          let en = chainHead(fg, s).en;
          if (lift) en = rotP({x: en.x, y: en.y}, 3, {x: fg.shift, y: -8});
          if (lift) en = {x: en.x, y: en.y - 3};
          const a = headToBody(en, L, tilt, br);
          const endX = L.turn * NECK_K + 1 + s * 27 * (s > 0 ? 0.92 : 1);
          const d = `M ${P(a)} C ${P({x: a.x + s * 4, y: a.y + 22})} ${P({x: endX + s * 18, y: -604})} ${P({x: endX, y: -598})}`;
          return <ChainPath key={s} d={d} />;
        })}
      </g>
    );
  };

  const upper = (
    <g transform={`translate(0 ${r2(L.upperDy - br * 0.6)})${L.lean ? ` rotate(${L.lean} 0 ${WAIST_Y})` : ''}`}>
      {behind.map(armEl)}
      <NeckAndTorso u={u} back={back} br={br} nx={back ? 0 : r2(L.turn * NECK_K)} hanky={hanky} cast={!back && front.includes(aL) ? aL : undefined} />
      {!back && chainBody()}
      <g transform={`translate(${back ? 0 : r2(L.turn * NECK_K)} ${r2(HEAD_Y - br * 0.5)}) rotate(${r2(tilt)} 0 70)`}>{head}</g>
      {back && chainBody()}
      {front.map(armEl)}
    </g>
  );

  return (
    <LightCtx.Provider value={ls}>
      <g transform={`translate(${p.x} ${p.y}) scale(${fx * k} ${k})`}>
        <defs>
          <Grad id={`${u}gs`} c={C.skin} ls={ls} />
          <Grad id={`${u}gh`} c={C.hair} ls={ls} />
          <Grad id={`${u}gp`} c={C.plum} ls={ls} />
          <Grad id={`${u}gk`} c={C.skirt} ls={ls} />
          <radialGradient id={`${u}bl`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={C.blush} stopOpacity={0.9} />
            <stop offset="0.6" stopColor={C.blush} stopOpacity={0.55} />
            <stop offset="1" stopColor={C.blush} stopOpacity={0} />
          </radialGradient>
          <filter id={`${u}rim`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feOffset in="SourceAlpha" dx={lightRight ? -rw : rw} dy={rw * 0.8} result="off" />
            <feComposite in="SourceAlpha" in2="off" operator="out" result="edge" />
            <feGaussianBlur in="edge" stdDeviation={rw * 0.35} result="edgeB" />
            <feFlood floodColor={rim.color ?? DEFAULT_RIM.color} floodOpacity={0.95} />
            <feComposite in2="edgeB" operator="in" result="rimC" />
            {/* dikey sönüm: üstte (baş/omuz) güçlü, ayakkabıda ~%50 — nokta ışıkla yatay düzlem aydınlatması */}
            <feDiffuseLighting in="SourceAlpha" surfaceScale={0} diffuseConstant={1} lightingColor="#fff" result="vlit">
              <fePointLight x={lightRight ? 200 : -200} y={-1000} z={700} />
            </feDiffuseLighting>
            <feColorMatrix in="vlit" type="luminanceToAlpha" result="vgrad" />
            <feComposite in="rimC" in2="vgrad" operator="in" result="rimV" />
            <feComposite in="rimV" in2="SourceAlpha" operator="in" result="rimIn" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="rimIn" />
            </feMerge>
          </filter>
          {bust && (
            <clipPath id={`${u}bust`}>
              <rect x={-500} y={-1000} width={1000} height={1000 + BUST_CUT} />
            </clipPath>
          )}
        </defs>
        {shadowOn && <ellipse cx={sit ? 4 : back ? 0 : 8} cy={2} rx={sit ? 150 : 120} ry={sit ? 16 : 14} fill="#000" opacity={0.24} />}
        <g transform={bust ? `translate(0 ${L.bustShift})` : undefined}>
          <g clipPath={bust ? `url(#${u}bust)` : undefined}>
            <g filter={`url(#${u}rim)`}>
              {sit && p.chair !== false && <Chair u={u} part="back" />}
              {sit && p.chair !== false && <Chair u={u} part="seat" />}
              {sit && p.chair !== false && <Chair u={u} part="front" />}
              {!bust && <Legs u={u} back={back} sit={sit} hip={L.hip} />}
              {!bust && !sit && <Skirt u={u} back={back} hip={L.hip} />}
              {sit && <SkirtSit u={u} />}
              {upper}
            </g>
          </g>
        </g>
      </g>
    </LightCtx.Provider>
  );
};

// ---------------------------------------------------------------- çapa noktaları
/** Üst gövde yereli -> sahne */
const toScene = (p: NerminProps, L: Layout, v: V): Point => {
  const k = (p.scale ?? 1) * L.mag;
  const fx = p.flip ? -1 : 1;
  const w = L.lean ? rotP(v, L.lean, {x: 0, y: WAIST_Y}) : v;
  return {x: p.x + fx * k * w.x, y: p.y + k * (w.y + L.upperDy + L.bustShift)};
};

/**
 * El merkezleri, belirli bir karede (el sallama gibi hareketli kollar için).
 * left/right EKRAN uzayındadır (flip dahil): left her zaman ekranda soldaki el.
 */
export const nerminHandsAt = (p: NerminProps, frame: number): {left: Point; right: Point} => {
  const L = layoutOf(p);
  const tilt = (p.headTilt ?? 0) + L.dip + seeded(frame, p.seed ?? 0, 0.55) * 0.9;
  const br = breathe(frame, p.seed ?? 0);
  const [a, b] = armGeo(armsOf(p), p, frame, L, tilt, br);
  const c = (g: ArmGeo) => toScene(p, L, {x: g.W.x + g.hdir.x * 18 * HS, y: g.W.y + g.hdir.y * 18 * HS - br * 0.6});
  const l = c(a);
  const r = c(b);
  return p.flip ? {left: r, right: l} : {left: l, right: r};
};

/** Çapa noktaları sahne (ekran) uzayında döner; hands.left/right ekran solu/sağıdır (çizim tarafı değil). */
type NerminAnchors = {head: (p: NerminProps) => Point; hands: (p: NerminProps) => {left: Point; right: Point}};
export const nerminAnchors: NerminAnchors = {
  head: (p) => {
    const L = layoutOf(p);
    return toScene(p, L, headToBody({x: 0, y: 0}, L, (p.headTilt ?? 0) + L.dip, 0));
  },
  hands: (p) => nerminHandsAt(p, 0),
};
/** Sözleşme uyumu (derleme zamanı kontrolü) */
export const nerminContractAnchors: Anchors = nerminAnchors;
// Rehber §3 takma adları
export const characterHead = nerminAnchors.head;
export const characterHands = nerminAnchors.hands;

export const NERMIN_PALETTE = BASE;

/** Sözleşme tipinde takma ad (kadro dizileri / jenerik kayıtlar için). */
export const NerminC: React.FC<CharacterProps> = Nermin;
