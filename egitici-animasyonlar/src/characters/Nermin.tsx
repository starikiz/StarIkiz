// Nermin Teyze — kat maliki (64). Meraklı, sıcakkanlı, biraz endişeli.
// İmza öğeler: gümüş topuz saç · zincirli yuvarlak gözlük · erik moru hırka (krem bluz, sıcak gri etek, düz ayakkabı).
// Yerel koordinat: ayak tabanı (0,0), yukarısı negatif y. scale=1 -> ayakta boy ≈ 820 px.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {Anchors, Arms, CharacterProps, Expr, MouthShape, Point} from './contracts';
import {blink, breathe, DEFAULT_RIM, seeded, shade, tint} from './shared';

/** Nermin'e özel OPSİYONEL ek prop'lar (sözleşmeyi bozmaz). */
export type NerminProps = CharacterProps & {
  /** İfade geçişi: önceki ifade (exprMix 0 -> exprFrom, 1 -> expr). Yüz parametreleri sayısal olarak karışır. */
  exprFrom?: Expr;
  exprMix?: number;
  /** Zemin gölgesi (varsayılan: ayakta/otururken açık, bust'ta kapalı) */
  shadow?: boolean;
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
  skirt: '#8E8580',
  legs: '#E3B596',
  shoe: '#6B4347',
  sole: '#E6D6C2',
  gold: '#D2A54F',
  iris: '#6E4A38',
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
  creamT: tri(BASE.cream),
  skirtT: tri(BASE.skirt),
  legsT: tri(BASE.legs),
  shoeT: tri(BASE.shoe),
  woodT: tri(BASE.wood),
  cushionT: tri(BASE.cushion),
  goldT: tri(BASE.gold),
  lipDark: shade(BASE.lip, 0.28),
};

// ---------------------------------------------------------------- sabitler
const HEAD_Y = -682; // baş merkezi (ayakta)
const BUST_CUT = -470; // bust kesim çizgisi
const BUST_MAG = 2.3; // bust büyütmesi (bust boyu ≈ 820 px)
const SIT_DY = 150; // otururken üst gövde kayması
const T0 = 0.28; // 3/4 duruş için temel baş dönüşü
const FC = 7; // gövde ön orta çizgisi kayması (3/4)
const L1 = 112; // üst kol
const L2 = 104; // ön kol
const SHOULDER = {x: 74, y: -562};

const deg = Math.PI / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- ifadeler
type Closed = 'smile' | 'bigsmile' | 'frown' | 'wavy' | 'o' | 'flat' | 'wobble' | 'laugh' | 'purse';
type FaceP = {
  bi: number; // kaş iç ucu y (negatif = yukarı)
  bo: number; // kaş dış ucu y
  ba: number; // kaş asimetrisi
  bk: number; // kaş çatma
  arch: number;
  up: number; // üst göz kapağı 0..1
  tilt: number; // kapak eğimi (derece, + dış köşe aşağı)
  lo: number; // alt kapak 0..1
  es: number; // göz açıklığı çarpanı
  ir: number; // iris çarpanı
  blush: number;
  tears: number;
  lx: number;
  ly: number;
  bags: number;
  mouth: Closed;
  closed: boolean;
};
const F0: FaceP = {bi: -1, bo: 0, ba: 0, bk: 0, arch: 4.5, up: 0.1, tilt: 0, lo: 0.08, es: 1, ir: 1, blush: 0.38, tears: 0, lx: 0, ly: 0, bags: 0, mouth: 'smile', closed: false};
const FACES: Record<Expr, FaceP> = {
  neutral: F0,
  happy: {...F0, bi: -5, bo: -3, arch: 6, up: 0.06, lo: 0.34, blush: 0.6, mouth: 'bigsmile'},
  sad: {...F0, bi: -9, bo: 5, arch: 1, up: 0.3, tilt: 10, lo: 0.06, blush: 0.25, ly: 0.35, mouth: 'frown'},
  surprised: {...F0, bi: -13, bo: -11, arch: 7, up: 0, lo: 0, es: 1.18, ir: 0.8, blush: 0.42, mouth: 'o'},
  tired: {...F0, bi: 2, bo: 3, arch: 2, up: 0.5, tilt: 4, lo: 0.12, es: 0.96, blush: 0.2, bags: 1, ly: 0.2, mouth: 'flat'},
  teary: {...F0, bi: -10, bo: 5, arch: 1, up: 0.2, tilt: 10, lo: 0.16, blush: 0.6, tears: 1, ly: 0.15, mouth: 'wobble'},
  laugh: {...F0, bi: -7, bo: -5, arch: 6, blush: 0.68, closed: true, mouth: 'laugh'},
  worried: {...F0, bi: -10, bo: 3, bk: 2.5, arch: 2, up: 0.12, tilt: -3, lo: 0.1, blush: 0.36, ly: -0.15, mouth: 'wavy'},
  thinking: {...F0, ba: 5, bi: -2, up: 0.16, lo: 0.1, lx: 0.55, ly: -0.6, mouth: 'purse'},
};
const mixFace = (a: FaceP, b: FaceP, t: number): FaceP => {
  const o = {...b};
  (Object.keys(a) as (keyof FaceP)[]).forEach((k) => {
    const va = a[k];
    const vb = b[k];
    if (typeof va === 'number' && typeof vb === 'number') (o as Record<string, unknown>)[k] = lerp(va, vb, t);
    else (o as Record<string, unknown>)[k] = t < 0.5 ? va : vb;
  });
  return o;
};

// ---------------------------------------------------------------- kollar
type V = {x: number; y: number};
type HandKind = 'relaxed' | 'point' | 'open' | 'cover' | 'pinch';
type ArmGeo = {s: number; S: V; E: V; W: V; hand: HandKind; hdir: V};
const dirA = (s: number, a: number): V => ({x: s * Math.sin(a * deg), y: Math.cos(a * deg)});
const norm = (v: V): V => {
  const l = Math.hypot(v.x, v.y) || 1;
  return {x: v.x / l, y: v.y / l};
};
const KR = 0.92; // 3/4: uzak (sağ) taraf daralması
const shX = (s: number, kr: number) => s * SHOULDER.x * (s > 0 ? kr : 1);
const fkRaw = (s: number, ua: number, fa: number, hand: HandKind, hdir?: V, kr = 1): ArmGeo => {
  const S = {x: shX(s, kr), y: SHOULDER.y};
  const d1 = dirA(s, ua);
  const E = {x: S.x + L1 * d1.x, y: S.y + L1 * d1.y};
  const d2 = dirA(s, fa);
  const W = {x: E.x + L2 * d2.x, y: E.y + L2 * d2.y};
  return {s, S, E, W, hand, hdir: hdir ?? d2};
};
const ikRaw = (s: number, T: V, hand: HandKind, hdir: V, kr = 1): ArmGeo => {
  const S = {x: shX(s, kr), y: SHOULDER.y};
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

/** Elle dirsek konumu (kısaltılmış/perspektifli kol pozları için) */
const manRaw = (s: number, E: V, W: V, hand: HandKind, hdir: V, kr = 1): ArmGeo => ({s, S: {x: shX(s, kr), y: SHOULDER.y}, E, W, hand, hdir: norm(hdir)});

/** Üst gövde (ayakta koordinatı) kol geometrisi. */
const armGeo = (arms: Arms, pose: CharacterProps['pose'], frame: number, turn: number): [ArmGeo, ArmGeo] => {
  const kr = pose === 'stand-back' ? 1 : KR;
  const fk = (s: number, ua: number, fa: number, hand: HandKind, hdir?: V) => fkRaw(s, ua, fa, hand, hdir, kr);
  const ik = (s: number, T: V, hand: HandKind, hdir: V) => ikRaw(s, T, hand, hdir, kr);
  const man = (s: number, E: V, W: V, hand: HandKind, hdir: V) => manRaw(s, E, W, hand, hdir, kr);
  const restL = fk(-1, 15, 6, 'relaxed');
  const restR = fk(1, 15, 6, 'relaxed');
  const lapL = ik(-1, {x: -24, y: -272 - SIT_DY}, 'relaxed', {x: 0.95, y: 0.32});
  const lapR = ik(1, {x: 30, y: -266 - SIT_DY}, 'relaxed', {x: -0.95, y: 0.36});
  const sit = pose === 'sit';
  const rL = sit ? lapL : restL;
  const rR = sit ? lapR : restR;
  const mx = turn * 15 + turn * 8;
  const my = HEAD_Y + 46;
  switch (arms) {
    case 'point':
      return [rL, fk(1, 70, 84, 'point')];
    case 'wave': {
      const osc = Math.sin(frame * 0.32) * 13;
      return [rL, fk(1, 55, 165 + osc, 'open')];
    }
    case 'explain':
      return [fk(-1, 16, 112, 'open'), fk(1, 16, 112, 'open')];
    case 'hands-mouth':
      return [
        man(-1, {x: -50, y: -500}, {x: mx - 12, y: my + 44}, 'cover', {x: 0.3, y: -1}),
        man(1, {x: 58, y: -498}, {x: mx + 14, y: my + 46}, 'cover', {x: -0.3, y: -1}),
      ];
    case 'prop': {
      const gx = 27 + turn * 12 + 21 * (1 - 0.22 * turn) + turn * 8;
      return [rL, man(1, {x: 124, y: -520}, {x: gx + 12, y: HEAD_Y + 40}, 'pinch', {x: -0.3, y: -1})];
    }
    default:
      return [rL, rR];
  }
};

// ---------------------------------------------------------------- yol sabitleri
/** 3/4 için: mutlak koordinatlı path'te pozitif x'leri kr ile daraltır (A komutu içermeyen path'ler). */
const squashR = (d: string, kr: number) => {
  if (kr === 1) return d;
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
      out.push(String(x > 0 ? x * kr : x), tok[i + 1]);
      i += 2;
    }
  }
  return out.join(' ');
};
const FACE = 'M 0 -84 C 38 -84 64 -58 65 -14 C 66 14 58 42 40 60 C 28 71 14 76 0 76 C -14 76 -28 71 -40 60 C -58 42 -66 14 -65 -14 C -64 -58 -38 -84 0 -84 Z';
const BACKHAIR = 'M -70 8 C -76 -60 -46 -106 0 -106 C 46 -106 76 -60 70 8 C 60 -20 40 -40 0 -40 C -40 -40 -60 -20 -70 8 Z';
const frontHair = (t: number) => {
  const p = -4 + t * 10;
  return `M -64 8 C -77 -30 -71 -88 -28 -101 C -8 -107 16 -107 36 -100 C 72 -87 78 -30 66 8 C 62 -4 59 -18 57 -30 C 52 -52 34 -67 ${10 + t * 6} -67 C ${p + 8} -67 ${p + 3} -64 ${p} -61 C ${p - 10} -69 -40 -69 -52 -51 C -58 -39 -60 -19 -58 2 Z`;
};
const HAIRBACK_FULL = 'M 0 -106 C 46 -106 78 -66 73 -12 C 71 26 58 54 38 66 Q 0 79 -38 66 C -58 54 -71 26 -73 -12 C -78 -66 -46 -106 0 -106 Z';
const NECK = 'M -17 -642 L -18 -602 Q -19 -596 -26 -593 L 26 -593 Q 19 -596 18 -602 L 17 -642 Z';
const TORSO =
  'M -26 -598 C -44 -596 -62 -592 -74 -584 C -86 -576 -92 -560 -92 -542 C -92 -520 -96 -500 -96 -482 C -96 -458 -102 -430 -104 -408 C -105 -396 -103 -386 -98 -383 C -40 -376 40 -376 98 -383 C 103 -386 105 -396 104 -408 C 102 -430 96 -458 96 -482 C 96 -500 92 -520 92 -542 C 92 -560 86 -576 74 -584 C 62 -592 44 -596 26 -598 Q 0 -592 -26 -598 Z';
const SKIRT =
  'M -86 -462 C -30 -466 30 -466 86 -462 C 94 -390 104 -270 110 -180 Q 112 -170 102 -168 C 62 -163 30 -167 0 -164 C -30 -167 -62 -163 -102 -168 Q -112 -170 -110 -180 C -104 -270 -94 -390 -86 -462 Z';
const SKIRT_SIT =
  'M -88 -318 C -100 -290 -112 -250 -116 -214 C -118 -196 -112 -182 -98 -178 C -70 -172 -50 -176 -36 -174 Q 0 -170 40 -174 C 54 -176 74 -172 100 -178 C 114 -182 120 -196 118 -214 C 114 -250 102 -290 90 -318 Z';
const legPath = (cx: number, o: number, top = -180) =>
  `M ${cx + o * 18} ${top} C ${cx + o * 21} -140 ${cx + o * 24} -110 ${cx + o * 18} -72 C ${cx + o * 14} -50 ${cx + o * 11} -38 ${cx + o * 11} -24 L ${cx - o * 11} -24 C ${cx - o * 11} -44 ${cx - o * 13} -76 ${cx - o * 15} -110 C ${cx - o * 17} -140 ${cx - o * 18} -160 ${cx - o * 18} ${top} Z`;
const shoePath = (cx: number) =>
  `M ${cx - 15} -30 C ${cx - 23} -24 ${cx - 27} -11 ${cx - 25} -3 Q ${cx - 23} 1 ${cx - 12} 1 L ${cx + 21} 1 Q ${cx + 32} 0 ${cx + 31} -8 C ${cx + 29} -19 ${cx + 19} -29 ${cx + 13} -30 Z`;
const shoeBackPath = (cx: number) =>
  `M ${cx - 15} -30 C ${cx - 20} -18 ${cx - 19} -3 ${cx - 14} 1 L ${cx + 14} 1 C ${cx + 19} -3 ${cx + 20} -18 ${cx + 15} -30 Q ${cx} -23 ${cx - 15} -30 Z`;

// ---------------------------------------------------------------- küçük yardımcı bileşenler
type Ids = {u: string};
const Grad: React.FC<{id: string; c: string}> = ({id, c}) => (
  <linearGradient id={id} x1="0.8" y1="0" x2="0.2" y2="1">
    <stop offset="0" stopColor={tint(c, 0.1)} />
    <stop offset="0.55" stopColor={c} />
    <stop offset="1" stopColor={shade(c, 0.07)} />
  </linearGradient>
);

/** Yüzey: degrade dolgu + kırpılmış cel gölge/ışık katmanları */
const Surf: React.FC<{id: string; d: string; fill: string; children?: React.ReactNode}> = ({id, d, fill, children}) => (
  <g>
    <clipPath id={id}>
      <path d={d} />
    </clipPath>
    <path d={d} fill={fill} />
    {children ? <g clipPath={`url(#${id})`}>{children}</g> : null}
  </g>
);

// ---------------------------------------------------------------- eller
const Hand: React.FC<{g: ArmGeo; back?: boolean}> = ({g, back}) => {
  const ang = (Math.atan2(g.hdir.y, g.hdir.x) * 180) / Math.PI - 90;
  const sk = C.skinT;
  let body: React.ReactNode;
  if (g.hand === 'open') {
    const fingers = [
      {x: -7, a: 14, l: 17},
      {x: -2.5, a: 4, l: 20},
      {x: 2.5, a: -4, l: 19},
      {x: 7, a: -13, l: 15},
    ];
    body = (
      <>
        {fingers.map((f, i) => {
          const ex = f.x + Math.sin(-f.a * deg) * f.l;
          const ey = 20 + Math.cos(f.a * deg) * f.l;
          return (
            <g key={i}>
              <path d={`M ${f.x} 18 L ${ex} ${ey}`} stroke={sk.s} strokeWidth={6.6} strokeLinecap="round" />
              <path d={`M ${f.x + 0.8} 18 L ${ex + 0.8} ${ey - 0.6}`} stroke={sk.b} strokeWidth={5} strokeLinecap="round" />
            </g>
          );
        })}
        <path d="M -11 -2 C -14 8 -13 18 -10 24 L 10 24 C 13 16 13 6 11 -2 Z" fill={sk.b} />
        <path d="M -11 -2 C -14 8 -13 18 -10 24 L -6 24 C -8 16 -8 6 -6 -2 Z" fill={sk.s} />
        {!back && <path d="M 10 6 L 20 16" stroke={sk.s} strokeWidth={7} strokeLinecap="round" />}
        {!back && <path d="M 10.5 5.5 L 20 15.5" stroke={sk.b} strokeWidth={5.2} strokeLinecap="round" />}
      </>
    );
  } else if (g.hand === 'point' || g.hand === 'pinch') {
    const L = g.hand === 'point' ? 46 : 36;
    body = (
      <>
        <path d={`M -3 18 L -3 ${L}`} stroke={sk.s} strokeWidth={8} strokeLinecap="round" />
        <path d={`M -2.2 18 L -2.2 ${L - 0.6}`} stroke={sk.b} strokeWidth={6.2} strokeLinecap="round" />
        <path d="M -11 -2 C -13 8 -12 20 -8 24 C -2 28 6 28 10 22 C 13 14 12 4 11 -2 Z" fill={sk.b} />
        <path d="M -11 -2 C -13 8 -12 20 -8 24 C -6 25 -5 25 -4 25 C -6 18 -7 8 -6 -2 Z" fill={sk.s} />
        <path d="M 1 24 Q 5 22 8 18" stroke={sk.s} strokeWidth={1.4} fill="none" opacity={0.7} />
        {!back &&
          (g.hand === 'pinch' ? (
            <path d="M 9 8 C 14 16 10 28 3 34" stroke={sk.b} strokeWidth={6} strokeLinecap="round" fill="none" />
          ) : (
            <ellipse cx={9} cy={13} rx={4.5} ry={6.5} fill={sk.t} />
          ))}
      </>
    );
  } else if (g.hand === 'cover') {
    body = (
      <>
        <path d="M -12 -2 C -14 12 -13 30 -9 40 C -6 46 4 47 8 41 C 12 32 13 14 11 -2 Z" fill={sk.b} />
        <path d="M -12 -2 C -14 12 -13 30 -9 40 C -8 42 -6 44 -5 44 C -7 34 -8 14 -7 -2 Z" fill={sk.s} />
        <path d="M -3 26 L -3.5 42 M 2 27 L 2 44 M 6.5 26 L 7 39" stroke={sk.s} strokeWidth={1.3} opacity={0.75} />
        <path d="M 6 4 Q 10 2 11 6" stroke={sk.t} strokeWidth={2} fill="none" opacity={0.8} />
        {!back && <path d="M 9 4 C 15 8 16 18 12 23 Z" fill={sk.s} />}
      </>
    );
  } else {
    body = (
      <>
        <path d="M -11 -2 C -13 10 -13 24 -9 33 C -6 40 3 42 7 36 C 11 29 12 14 11 -2 Z" fill={sk.b} />
        <path d="M -11 -2 C -13 10 -13 24 -9 33 C -8 35 -6 37 -5 38 C -7 28 -7 10 -6 -2 Z" fill={sk.s} />
        <path d="M -2 24 L -2.5 37 M 3 24 L 3 37" stroke={sk.s} strokeWidth={1.2} opacity={0.6} />
        {!back && <path d="M 8 6 C 15 9 17 18 13 24 C 11 27 8 25 8 21 Z" fill={sk.t} />}
      </>
    );
  }
  return <g transform={`translate(${g.W.x} ${g.W.y}) rotate(${ang}) scale(${-g.s * 1.2} 1.2)`}>{body}</g>;
};

const Arm: React.FC<{g: ArmGeo; back?: boolean}> = ({g, back}) => {
  const {S, E, W} = g;
  const fd = norm({x: W.x - E.x, y: W.y - E.y});
  const c0 = {x: W.x - fd.x * 15, y: W.y - fd.y * 15};
  const seg = (a: V, b: V) => `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  const p = C.plumT;
  const segs: [V, V, number][] = [
    [S, E, 33],
    [E, W, 29],
  ];
  return (
    <g>
      {segs.map(([a, b, w], i) => (
        <path key={`s${i}`} d={seg(a, b)} stroke={p.s} strokeWidth={w} strokeLinecap="round" fill="none" />
      ))}
      {segs.map(([a, b, w], i) => (
        <path key={`b${i}`} d={seg(a, b)} transform="translate(2.8 -1.8)" stroke={p.b} strokeWidth={w - 6} strokeLinecap="round" fill="none" />
      ))}
      <path d={seg(S, E)} transform="translate(7.5 -4)" stroke={p.t} strokeWidth={4} strokeLinecap="round" opacity={0.55} fill="none" />
      <path d={`M ${E.x - fd.x * 3} ${E.y - fd.y * 3} q ${-6 * g.s} 4 ${-2 * g.s} 10`} stroke={p.s} strokeWidth={2} fill="none" opacity={0.6} />
      <path d={seg(c0, W)} stroke={C.plumBand} strokeWidth={29} strokeLinecap="butt" fill="none" />
      <path d={seg({x: c0.x + fd.x * 4, y: c0.y + fd.y * 4}, {x: c0.x + fd.x * 4.5, y: c0.y + fd.y * 4.5})} stroke={p.s} strokeWidth={29} fill="none" opacity={0.6} />
      <Hand g={g} back={back} />
    </g>
  );
};

// ---------------------------------------------------------------- ağız
const Mouth: React.FC<{id: string; kind: MouthShape | Closed}> = ({id, kind}) => {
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
      return open('M -15 -1 Q 0 -3.5 15 -1 Q 10 7.5 0 8 Q -10 7.5 -15 -1 Z', 2.2, undefined, 4.6);
    case 'C':
      return open('M -16 -2 Q 0 -6 16 -2 Q 12 12 0 13 Q -12 12 -16 -2 Z', 1.8, <ellipse cx={0} cy={13} rx={9} ry={5} fill={C.tongue} />);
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
      return (
        <g>
          <path d="M -12 -3 Q -6 -6 0 -4.5 Q 6 -6 12 -3 Q 6 -2 0 -2 Q -6 -2 -12 -3 Z" fill={C.lipDark} />
          <path d="M -11 -2.5 Q 0 -1.5 11 -2.5 L 10 3.5 Q 0 4.5 -10 3.5 Z" fill={C.teeth} />
          <path d="M -3.5 -2 L -3.5 3.8 M 3.5 -2 L 3.5 3.8" stroke={shade(C.teeth, 0.12)} strokeWidth={0.9} />
          <path d="M -13 4 Q -6 1.5 0 2.5 Q 6 1.5 13 4 Q 9 11.5 0 12 Q -9 11.5 -13 4 Z" fill={C.lip} />
          <path d="M -4 8.5 Q 0 9.5 4 8.5" stroke={tint(C.lip, 0.3)} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'H':
      return open('M -16 -2 Q 0 -6 16 -2 Q 12 12 0 13 Q -12 12 -16 -2 Z', 0.5, <path d="M -8 14 Q -7 1 0 0 Q 7 1 8 14 Z" fill={C.tongue} />);
    case 'smile':
    case 'X':
      return (
        <g>
          {line('M -14 -1 Q 0 8 14 -1')}
          {lowerLip}
          <path d="M -15.5 -2.5 Q -14 0 -15 1.5 M 15.5 -2.5 Q 14 0 15 1.5" stroke={C.lipDark} strokeWidth={1.4} fill="none" opacity={0.6} />
        </g>
      );
    case 'bigsmile':
      return open('M -17 -3 Q 0 1 17 -3 Q 13 13 0 14 Q -13 13 -17 -3 Z', 3, <ellipse cx={0} cy={14} rx={8} ry={4} fill={C.tongue} />);
    case 'frown':
      return (
        <g>
          {line('M -12 5 Q 0 -3 12 5')}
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

// ---------------------------------------------------------------- göz
const Eye: React.FC<{id: string; cx: number; sx: number; s: number; f: FaceP; look: V; bl: number}> = ({id, cx, sx, s, f, look, bl}) => {
  const cy = -6;
  if (f.closed) {
    return (
      <g transform={`translate(${cx} ${cy}) scale(${sx} 1)`}>
        <path d="M -12 4 Q 0 -11 12 4" stroke={C.lash} strokeWidth={3.6} fill="none" strokeLinecap="round" />
        <path d="M -7 9 Q 0 6 7 9" stroke={C.skinT.s} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.7} />
      </g>
    );
  }
  const rx = 13.5;
  const ry = 15.5 * f.es;
  const up = f.up + (1 - f.up) * bl;
  const cu = lerp(-2 * ry, 0.6 * ry, up);
  const cl = lerp(lerp(2 * ry, -0.1 * ry, f.lo), 0.62 * ry, bl); // kırpışta alt kapak üst kapağa kavuşur
  const ix = look.x * 5.5;
  const iy = look.y * 5 + 1;
  const ir = 9.8 * f.ir;
  const lidTop = `L ${rx + 3} ${-ry - 30} L ${-rx - 3} ${-ry - 30} Z`;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${sx} 1)`}>
      <clipPath id={id}>
        <ellipse rx={rx} ry={ry} />
      </clipPath>
      <ellipse rx={rx} ry={ry} fill={C.eyeWhite} />
      <g clipPath={`url(#${id})`}>
        <circle cx={ix} cy={iy} r={ir} fill={C.iris} />
        <circle cx={ix} cy={iy + ir * 0.38} r={ir * 0.62} fill={tint(C.iris, 0.25)} opacity={0.55} />
        <circle cx={ix} cy={iy} r={ir * 0.48} fill={C.pupil} />
        <circle cx={ix + 3.3} cy={iy - 3.8} r={3.2} fill="#fff" />
        <circle cx={ix - 2.8} cy={iy + 3.2} r={1.4} fill="#fff" opacity={0.85} />
        {f.tears > 0 && (
          <g opacity={f.tears}>
            <path d={`M ${-rx} ${ry * 0.35} Q 0 ${ry * 0.95} ${rx} ${ry * 0.35} L ${rx} ${ry + 2} L ${-rx} ${ry + 2} Z`} fill="#BFE4F6" opacity={0.75} />
            <circle cx={-5} cy={ry * 0.62} r={2} fill="#fff" />
          </g>
        )}
        <g transform={`rotate(${s * f.tilt})`}>
          <path d={`M ${-rx - 3} 0 Q 0 ${cu + 4} ${rx + 3} 0 ${lidTop}`} fill={shade(C.eyeWhite, 0.22)} opacity={0.55} />
          <path d={`M ${-rx - 3} 0 Q 0 ${cu} ${rx + 3} 0 ${lidTop}`} fill={C.skinT.t} />
          <path d={`M ${-rx - 3} 0 Q 0 ${cl} ${rx + 3} 0 L ${rx + 3} ${ry + 30} L ${-rx - 3} ${ry + 30} Z`} fill={C.skin} />
        </g>
      </g>
      <g transform={`rotate(${s * f.tilt})`}>
        <path d={`M ${-rx - 1} 0.5 Q 0 ${cu} ${rx + 1} 0.5`} stroke={C.lash} strokeWidth={3.3} fill="none" strokeLinecap="round" />
        <path d={`M ${s * (rx + 0.5)} 0 q ${s * 3.5} -1.5 ${s * 5.5} -4.5`} stroke={C.lash} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        {up < 0.85 && <path d={`M ${-rx + 3} 1 Q 0 ${cl} ${rx - 3} 1`} stroke={C.skinT.s} strokeWidth={1.3} fill="none" opacity={0.55} />}
      </g>
      {f.bags > 0 && <path d={`M -11 ${ry + 4} Q 0 ${ry + 9} 11 ${ry + 4}`} stroke={C.skinT.s} strokeWidth={1.6} fill="none" opacity={0.6 * f.bags} />}
    </g>
  );
};

const browPath = (s: number, ex: number, f: FaceP, sx: number) => {
  const by = -40;
  const ix = ex - s * (16 + f.bk) * sx;
  const ox = ex + s * 20 * sx;
  const iy = by + f.bi + s * f.ba;
  const oy = by + 2 + f.bo + s * f.ba;
  const mx = (ix + ox) / 2;
  const my = (iy + oy) / 2 - f.arch;
  return `M ${ix} ${iy - 3.9} Q ${mx} ${my - 3.7} ${ox} ${oy - 1.2} Q ${ox + s * 2.4} ${oy + 0.6} ${ox - s * 0.4} ${oy + 1.7} Q ${mx} ${my + 3.3} ${ix} ${iy + 3.9} Q ${ix - s * 4.6} ${iy} ${ix} ${iy - 3.9} Z`;
};

// ---------------------------------------------------------------- baş (ön / 3/4)
const HeadFront: React.FC<{u: string; t: number; f: FaceP; look: V; bl: number; mouth?: MouthShape}> = ({u, t, f, look, bl, mouth}) => {
  const shift = t * 12;
  const exL = -27 + shift;
  const exR = 27 + shift;
  const sxFor = (s: number) => 1 - 0.22 * Math.max(0, s * t) + 0.05 * Math.max(0, -s * t);
  const sxL = sxFor(-1);
  const sxR = sxFor(1);
  const nx = t * 20;
  const mX = t * 15;
  const bx = 6 - t * 14;
  const hair = frontHair(t);
  const sk = C.skinT;
  const h = C.hairT;
  const g = C.goldT;
  const earX = (s: number) => s * 62 - (s * t > 0 ? 9 * t * s : 0);
  const glassR = 21;
  return (
    <g>
      {/* arka saç + topuz */}
      <path d={BACKHAIR} fill={h.s} />
      <Surf id={`${u}bun`} d={`M ${bx - 29} -112 A 29 28 0 1 1 ${bx + 29} -112 A 29 28 0 1 1 ${bx - 29} -112 Z`} fill={`url(#${u}gh)`}>
        <path d={`M ${bx - 40} -150 L ${bx - 12} -150 C ${bx - 22} -130 ${bx - 22} -100 ${bx - 8} -80 L ${bx - 40} -80 Z`} fill={h.s} />
        <path d={`M ${bx - 16} -110 A 16 15 0 1 1 ${bx + 10} -98`} stroke={h.s} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d={`M ${bx - 6} -112 A 7 7 0 1 1 ${bx + 5} -106`} stroke={h.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <path d={`M ${bx + 4} -134 A 22 20 0 0 1 ${bx + 24} -116`} stroke={h.t} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
      </Surf>
      {/* firkete */}
      <path d={`M ${bx + 14} -128 L ${bx + 34} -142`} stroke={C.plumT.s} strokeWidth={3} strokeLinecap="round" />
      <circle cx={bx + 35} cy={-143} r={4.2} fill={C.plum} />
      <circle cx={bx + 36.2} cy={-144.4} r={1.4} fill={C.plumT.t} />
      {/* kulaklar */}
      {[-1, 1].map((s) => {
        const x = earX(s);
        return (
          <g key={s}>
            <path d={`M ${x - s * 4} -14 C ${x + s * 10} -20 ${x + s * 15} 0 ${x + s * 10} 14 C ${x + s * 7} 24 ${x} 26 ${x - s * 5} 18 Z`} fill={sk.b} />
            <path d={`M ${x + s * 1} -6 C ${x + s * 8} -8 ${x + s * 9} 4 ${x + s * 5} 12`} stroke={sk.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
            <circle cx={x + s * 4} cy={25} r={4.4} fill={C.pearl} />
            <circle cx={x + s * 4 + 1.3} cy={23.6} r={1.5} fill="#fff" />
          </g>
        );
      })}
      {/* yüz */}
      <Surf id={`${u}face`} d={FACE} fill={`url(#${u}gs)`}>
        <path d="M -72 -90 L -40 -90 C -56 -50 -60 4 -46 44 C -36 66 -16 80 8 92 L -72 92 Z" fill={sk.s} />
        <path d={hair} transform="translate(-2 7)" fill={sk.s} opacity={0.7} />
        <ellipse cx={34 + shift} cy={-56} rx={18} ry={7} fill={sk.t} opacity={0.7} />
        <path d="M 30 62 Q 10 74 -12 70" stroke={sk.s} strokeWidth={3} fill="none" opacity={0.35} />
      </Surf>
      {/* yanak allığı */}
      <ellipse cx={exL - 5} cy={24} rx={13 * sxL} ry={8} fill={C.blush} opacity={f.blush} />
      <ellipse cx={exR + 5 * sxR} cy={24} rx={13 * sxR} ry={8} fill={C.blush} opacity={f.blush} />
      {/* gülme çizgileri */}
      <path d={`M ${mX - 21} 30 Q ${mX - 27} 40 ${mX - 22} 51`} stroke={sk.s} strokeWidth={1.7} fill="none" strokeLinecap="round" opacity={0.5} />
      <path d={`M ${mX + 21} 30 Q ${mX + 27} 40 ${mX + 22} 51`} stroke={sk.s} strokeWidth={1.7} fill="none" strokeLinecap="round" opacity={0.4} />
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
      {/* burun */}
      <path d={`M ${nx - 1} 2 C ${nx - 7} 12 ${nx - 9} 20 ${nx - 6} 25`} stroke={sk.s} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.75} />
      <path d={`M ${nx - 9} 25 Q ${nx} 32 ${nx + 9} 25 Q ${nx} 28 ${nx - 9} 25 Z`} fill={sk.s} />
      <circle cx={nx + 3} cy={20} r={3.6} fill={sk.t} opacity={0.85} />
      {/* ağız */}
      <g transform={`translate(${mX} 46)`}>
        <Mouth id={`${u}m`} kind={mouth && mouth !== 'X' ? mouth : f.mouth} />
      </g>
      {/* ön saç */}
      <Surf id={`${u}hair`} d={hair} fill={`url(#${u}gh)`}>
        <path d="M -80 -110 L -34 -110 C -54 -80 -62 -40 -56 10 L -80 10 Z" fill={h.s} />
        <path d="M -48 -50 C -42 -76 -22 -92 2 -100" stroke={h.s} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d="M -22 -64 C -14 -82 0 -94 20 -101" stroke={h.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <path d={`M ${16 + t * 6} -66 C 34 -76 46 -84 58 -76`} stroke={h.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <path d="M 44 -58 C 54 -66 62 -66 66 -56" stroke={h.s} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M 14 -94 C 38 -92 56 -80 64 -58" stroke={h.t} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
        <path d="M -40 -84 C -30 -94 -18 -98 -6 -100" stroke={h.t} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
      </Surf>
      {/* tutam */}
      <path d="M -60 -6 C -66 6 -64 16 -58 22" stroke={h.b} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {/* gözlük */}
      <path d={`M ${exL - glassR * sxL} -8 L ${earX(-1) + 1} -10`} stroke={g.s} strokeWidth={2.6} strokeLinecap="round" />
      <path d={`M ${exR + glassR * sxR} -8 L ${earX(1) - 2} -10`} stroke={g.s} strokeWidth={2.6} strokeLinecap="round" />
      {[
        {cx: exL, sx: sxL},
        {cx: exR, sx: sxR},
      ].map((e, i) => (
        <g key={i}>
          <ellipse cx={e.cx} cy={-6} rx={glassR * e.sx} ry={glassR} fill="#ffffff" opacity={0.1} />
          <path d={`M ${e.cx - 13 * e.sx} 4 L ${e.cx - 2 * e.sx} -17 L ${e.cx + 4 * e.sx} -17 L ${e.cx - 7 * e.sx} 6 Z`} fill="#fff" opacity={0.28} />
          <ellipse cx={e.cx} cy={-6} rx={glassR * e.sx} ry={glassR} fill="none" stroke={g.b} strokeWidth={3} />
          <path d={`M ${e.cx - 12 * e.sx} -23.5 A ${glassR * e.sx} ${glassR} 0 0 1 ${e.cx + 15 * e.sx} -20.5`} fill="none" stroke={g.t} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      ))}
      <path d={`M ${exL + glassR * sxL - 1} -11 Q ${shift} -18 ${exR - glassR * sxR + 1} -11`} stroke={g.b} strokeWidth={2.8} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------------------------------------------------------------- baş (arka)
const HeadBack: React.FC<{u: string}> = ({u}) => {
  const h = C.hairT;
  const sk = C.skinT;
  return (
    <g>
      <Surf id={`${u}hb`} d={HAIRBACK_FULL} fill={`url(#${u}gh)`}>
        <path d="M -90 -120 L -40 -120 C -60 -80 -66 -20 -50 40 C -44 60 -30 74 -20 90 L -90 90 Z" fill={h.s} />
        <path d="M -66 -24 C -50 -44 -32 -56 -16 -60" stroke={h.s} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d="M 66 -24 C 50 -44 32 -56 16 -60" stroke={h.s} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d="M -44 52 C -34 14 -22 -16 -10 -34" stroke={h.s} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d="M 44 52 C 34 14 22 -16 10 -34" stroke={h.s} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d="M 0 70 L 0 -30" stroke={h.s} strokeWidth={2} strokeLinecap="round" opacity={0.7} />
        <path d="M 22 -98 C 46 -92 64 -72 70 -44" stroke={h.t} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
      </Surf>
      {/* ense tutamları */}
      <path d="M -16 70 C -14 78 -10 82 -6 84 M 12 70 C 12 77 9 81 6 84" stroke={h.b} strokeWidth={2} fill="none" strokeLinecap="round" />
      {/* topuz (arkadan tam görünür) */}
      <Surf id={`${u}bunb`} d="M -33 -62 A 33 31 0 1 1 33 -62 A 33 31 0 1 1 -33 -62 Z" fill={`url(#${u}gh)`}>
        <path d="M -50 -100 L -16 -100 C -26 -80 -26 -50 -10 -28 L -50 -28 Z" fill={h.s} />
        <path d="M -18 -60 A 18 17 0 1 1 12 -46" stroke={h.s} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        <path d="M -7 -62 A 8 8 0 1 1 6 -55" stroke={h.s} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <path d="M 0 -88 A 26 24 0 0 1 26 -68" stroke={h.t} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      </Surf>
      <path d="M 12 -84 L 38 -100" stroke={C.plumT.s} strokeWidth={3} strokeLinecap="round" />
      <circle cx={39} cy={-101} r={4.4} fill={C.plum} />
      <circle cx={40.2} cy={-102.4} r={1.4} fill={C.plumT.t} />
      {/* kulaklar (arkadan) */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 66} -16 C ${s * 78} -20 ${s * 82} 2 ${s * 76} 14 C ${s * 73} 22 ${s * 68} 24 ${s * 64} 18 Z`} fill={sk.b} />
          <path d={`M ${s * 66} -16 C ${s * 78} -20 ${s * 82} 2 ${s * 76} 14 C ${s * 74} 6 ${s * 72} -6 ${s * 66} -12 Z`} fill={sk.s} />
          <circle cx={s * 69} cy={24} r={4.2} fill={C.pearl} />
          {/* gözlük sapı kulak üstünde */}
          <path d={`M ${s * 62} -15 C ${s * 70} -18 ${s * 80} -14 ${s * 79} -4 Q ${s * 78} 4 ${s * 73} 9`} stroke={C.gold} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- gövde parçaları
const Legs: React.FC<{u: string; back?: boolean; sit?: boolean}> = ({u, back, sit}) => {
  const top = sit ? -186 : -180;
  const legs = sit
    ? [
        {cx: -36, o: -1},
        {cx: 38, o: 1},
      ]
    : [
        {cx: -32, o: -1},
        {cx: 32, o: 1},
      ];
  const l = C.legsT;
  return (
    <g>
      {legs.map((g, i) => (
        <Surf key={i} id={`${u}leg${i}`} d={legPath(g.cx, g.o, top)} fill={l.b}>
          <path d={`M ${g.cx - 36} ${top - 6} L ${g.cx - 7} ${top - 6} C ${g.cx - 12} -140 ${g.cx - 12} -80 ${g.cx - 5} -20 L ${g.cx - 36} -20 Z`} fill={l.s} />
          <path d={`M ${g.cx + 10} ${top} C ${g.cx + 13} -150 ${g.cx + 14} -110 ${g.cx + 8} -60`} stroke={l.t} strokeWidth={4} fill="none" opacity={0.8} />
          {back && <path d={`M ${g.cx - 8} ${top + 8} Q ${g.cx} ${top + 12} ${g.cx + 8} ${top + 8}`} stroke={l.s} strokeWidth={1.6} fill="none" />}
        </Surf>
      ))}
      {legs.map((g, i) =>
        back ? (
          <Surf key={`s${i}`} id={`${u}sh${i}`} d={shoeBackPath(g.cx)} fill={C.shoe}>
            <path d={`M ${g.cx - 30} -40 L ${g.cx - 4} -40 C ${g.cx - 8} -24 ${g.cx - 8} -10 ${g.cx - 6} 4 L ${g.cx - 30} 4 Z`} fill={C.shoeT.s} />
            <path d={`M ${g.cx - 18} -5 L ${g.cx + 18} -5 L ${g.cx + 18} 4 L ${g.cx - 18} 4 Z`} fill={C.sole} />
            <path d={`M ${g.cx - 9} -24 Q ${g.cx} -20 ${g.cx + 9} -24`} stroke={C.shoeT.t} strokeWidth={2} fill="none" />
          </Surf>
        ) : (
          <g key={`s${i}`}>
            <Surf id={`${u}sh${i}`} d={shoePath(g.cx)} fill={C.shoe}>
              <path d={`M ${g.cx - 34} -40 L ${g.cx - 8} -40 C ${g.cx - 14} -26 ${g.cx - 14} -10 ${g.cx - 10} 4 L ${g.cx - 34} 4 Z`} fill={C.shoeT.s} />
              <path d={`M ${g.cx - 28} -2.5 L ${g.cx + 34} -2.5 L ${g.cx + 34} 4 L ${g.cx - 28} 4 Z`} fill={C.sole} />
              <ellipse cx={g.cx + 16} cy={-14} rx={8} ry={4.5} fill={C.shoeT.t} opacity={0.9} />
              <path d={`M ${g.cx - 13} -30 Q ${g.cx} -16 ${g.cx + 12} -30 Z`} fill={l.s} />
            </Surf>
            <path d={`M ${g.cx - 11} -22 Q ${g.cx + 1} -17 ${g.cx + 13} -22`} stroke={C.plumBand} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        )
      )}
    </g>
  );
};

const Skirt: React.FC<{u: string; back?: boolean}> = ({u, back}) => {
  const k = C.skirtT;
  return (
    <Surf id={`${u}sk`} d={squashR(SKIRT, back ? 1 : KR)} fill={`url(#${u}gk)`}>
      <path d="M -124 -470 L -62 -470 C -66 -380 -72 -270 -66 -150 L -124 -150 Z" fill={k.s} />
      <path d="M -30 -350 C -32 -290 -38 -220 -42 -165" stroke={k.s} strokeWidth={3} fill="none" opacity={0.7} />
      <path d="M 36 -330 C 40 -270 48 -210 54 -166" stroke={k.s} strokeWidth={3} fill="none" opacity={0.6} />
      <path d="M 72 -380 C 82 -310 90 -240 96 -174" stroke={k.t} strokeWidth={5} fill="none" opacity={0.7} />
      <path d="M -102 -173 C -62 -168 -30 -172 0 -169 C 30 -172 62 -168 102 -173" stroke={k.s} strokeWidth={3} fill="none" opacity={0.6} />
      {back && <path d="M 0 -250 L 0 -165 M -5 -180 L 0 -165 L 5 -180" stroke={k.s} strokeWidth={2.4} fill="none" />}
    </Surf>
  );
};

const SkirtSit: React.FC<{u: string}> = ({u}) => {
  const k = C.skirtT;
  return (
    <Surf id={`${u}sks`} d={squashR(SKIRT_SIT, KR)} fill={`url(#${u}gk)`}>
      <path d="M -130 -330 L -76 -330 C -86 -290 -96 -240 -90 -170 L -130 -170 Z" fill={k.s} />
      <path d="M 0 -268 C -4 -230 -6 -200 -2 -170 L 6 -170 C 8 -200 6 -230 0 -268 Z" fill={k.s} opacity={0.85} />
      <path d="M -76 -214 Q -50 -226 -24 -214" stroke={k.t} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
      <path d="M 32 -214 Q 60 -228 88 -214" stroke={k.t} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M -98 -182 C -70 -176 -50 -180 -36 -178 Q 0 -174 40 -178 C 54 -180 74 -176 100 -182" stroke={k.s} strokeWidth={3} fill="none" opacity={0.6} />
    </Surf>
  );
};

const Chair: React.FC<{u: string; part: 'back' | 'seat' | 'front'}> = ({u, part}) => {
  const w = C.woodT;
  if (part === 'back') {
    return (
      <g>
        {[-92, 92].map((x) => (
          <g key={x}>
            <path d={`M ${x - 9} -490 Q ${x} -500 ${x + 9} -490 L ${x + 8} -18 L ${x - 8} -18 Z`} fill={w.s} />
            <path d={`M ${x + 1} -494 Q ${x + 6} -494 ${x + 9} -490 L ${x + 8} -18 L ${x + 1} -18 Z`} fill={shade(C.wood, 0.08)} />
          </g>
        ))}
        <Surf id={`${u}crail`} d="M -106 -480 Q 0 -500 106 -480 L 106 -452 Q 0 -470 -106 -452 Z" fill={w.b}>
          <path d="M -120 -500 L -40 -500 L -40 -440 L -120 -440 Z" fill={w.s} />
          <path d="M -60 -489 Q 0 -497 100 -481" stroke={w.t} strokeWidth={3} fill="none" />
        </Surf>
        <path d="M -98 -390 Q 0 -404 98 -390 L 98 -376 Q 0 -390 -98 -376 Z" fill={w.s} />
      </g>
    );
  }
  if (part === 'seat') {
    return (
      <g>
        <Surf id={`${u}cseat`} d="M -122 -246 Q -122 -256 -110 -258 L 110 -258 Q 122 -256 122 -246 L 120 -216 Q 119 -208 110 -208 L -110 -208 Q -119 -208 -120 -216 Z" fill={w.b}>
          <path d="M -130 -262 L 130 -262 L 130 -240 L -130 -240 Z" fill={w.t} />
          <path d="M -130 -262 L -80 -262 L -86 -200 L -130 -200 Z" fill={w.s} />
        </Surf>
        <Surf id={`${u}ccush`} d="M -112 -262 Q -116 -278 -100 -282 L 100 -282 Q 116 -278 112 -262 Q 110 -248 96 -247 L -96 -247 Q -110 -248 -112 -262 Z" fill={C.cushion}>
          <path d="M -130 -256 L 130 -256 L 130 -240 L -130 -240 Z" fill={C.cushionT.s} />
        </Surf>
      </g>
    );
  }
  return (
    <g>
      <path d="M -104 -76 L 104 -76 L 104 -64 L -104 -64 Z" fill={w.s} />
      <path d="M -104 -76 L 104 -76 L 104 -72 L -104 -72 Z" fill={w.b} />
      {[-106, 106].map((x) => (
        <g key={x}>
          <path d={`M ${x - 9.5} -212 L ${x + 9.5} -212 L ${x + 7.5} 0 L ${x - 7.5} 0 Z`} fill={w.b} />
          <path d={`M ${x - 9.5} -212 L ${x - 1.5} -212 L ${x - 1.5} 0 L ${x - 7.5} 0 Z`} fill={w.s} />
          <path d={`M ${x + 4} -206 L ${x + 3.5} -6`} stroke={w.t} strokeWidth={2.4} />
          <path d={`M ${x - 7.5} -6 L ${x + 7.5} -6 L ${x + 7.5} 0 L ${x - 7.5} 0 Z`} fill={shade(C.wood, 0.35)} />
        </g>
      ))}
    </g>
  );
};

const NeckAndTorso: React.FC<{u: string; back?: boolean}> = ({u, back}) => {
  const p = C.plumT;
  const sk = C.skinT;
  const xc = FC * 0.5;
  const cr = C.creamT;
  return (
    <g>
      {/* arka yaka bandı */}
      {!back && <path d="M -29 -598 Q 0 -610 29 -598 L 27 -593 Q 0 -603 -27 -593 Z" fill={C.plumBand} />}
      <Surf id={`${u}neck`} d={NECK} fill={sk.b}>
        <path d="M -30 -650 L -8 -650 C -10 -630 -10 -610 -6 -590 L -30 -590 Z" fill={sk.s} />
        {!back && <ellipse cx={0} cy={-626} rx={24} ry={14} fill={sk.s} opacity={0.85} />}
      </Surf>
      <Surf id={`${u}torso`} d={squashR(TORSO, back ? 1 : KR)} fill={`url(#${u}gp)`}>
        <path d="M -120 -610 L -66 -610 C -80 -560 -82 -470 -72 -370 L -120 -370 Z" fill={p.s} />
        <path d="M 46 -596 C 66 -593 82 -586 90 -572 C 76 -576 60 -581 44 -585 Z" fill={p.t} />
        <path d="M -60 -500 Q -40 -486 -22 -492" stroke={p.s} strokeWidth={2.5} fill="none" opacity={0.6} />
        <path d="M 34 -494 Q 52 -488 70 -498" stroke={p.s} strokeWidth={2.5} fill="none" opacity={0.4} />
        <path d="M -110 -398 C -40 -392 40 -392 110 -398 L 110 -370 L -110 -370 Z" fill={C.plumBand} />
        {[-80, -60, -40, -20, 0, 20, 40, 60, 80].map((x) => (
          <path key={x} d={`M ${x} -393 L ${x} -381`} stroke={shade(C.plumBand, 0.15)} strokeWidth={1.5} opacity={0.6} />
        ))}
        {back ? (
          <>
            <path d="M -29 -599 Q 0 -606 29 -599" stroke={C.plumBand} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M 0 -590 L 0 -398" stroke={p.s} strokeWidth={1.8} opacity={0.5} />
            <path d="M -70 -584 Q -50 -560 -54 -530 M 70 -584 Q 50 -560 54 -530" stroke={p.s} strokeWidth={1.8} fill="none" opacity={0.4} />
          </>
        ) : (
          <>
            {/* bluz V */}
            <Surf id={`${u}blouse`} d={`M -25 -597 C -19 -572 ${FC - 8} -540 ${FC} -516 C ${FC + 8} -540 19 -572 25 -597 Q ${xc} -590 -25 -597 Z`} fill={cr.b}>
              <path d="M -30 -600 L -10 -600 C -12 -570 -6 -540 4 -510 L -30 -510 Z" fill={cr.s} />
            </Surf>
            {/* alt açıklık: bluz + etek */}
            <Surf id={`${u}gap`} d={`M ${FC} -484 C ${FC - 4} -452 ${FC - 10} -412 ${FC - 15} -380 L ${FC + 19} -380 C ${FC + 13} -412 ${FC + 4} -452 ${FC} -484 Z`} fill={C.skirt}>
              <path d={`M ${FC - 30} -490 L ${FC + 30} -490 L ${FC + 30} -458 L ${FC - 30} -458 Z`} fill={cr.b} />
              <path d={`M ${FC - 30} -460 L ${FC + 30} -460 L ${FC + 30} -455 L ${FC - 30} -455 Z`} fill={C.skirtT.s} />
            </Surf>
            {/* pat (kenar bandı) */}
            <path
              d={`M -25 -597 C -19 -572 ${FC - 8} -540 ${FC} -516 L ${FC} -484 C ${FC - 4} -452 ${FC - 10} -412 ${FC - 15} -380`}
              stroke={C.plumBand}
              strokeWidth={6}
              fill="none"
            />
            <path d={`M 25 -597 C 19 -572 ${FC + 8} -540 ${FC} -516 M ${FC} -484 C ${FC + 4} -452 ${FC + 13} -412 ${FC + 19} -380`} stroke={C.plumBand} strokeWidth={6} fill="none" />
            <path d={`M ${FC + 3} -516 L ${FC + 3} -484`} stroke={p.t} strokeWidth={1.5} opacity={0.7} />
            {/* düğmeler */}
            {[-507, -491].map((y) => (
              <g key={y}>
                <circle cx={FC} cy={y} r={4.6} fill={shade(C.plum, 0.42)} />
                <circle cx={FC + 1.4} cy={y - 1.4} r={1.6} fill={p.t} />
              </g>
            ))}
            {/* cep + mendil */}
            <path d="M -73 -441 Q -71 -453 -63 -450 Q -57 -458 -50 -447 L -50 -440 Z" fill="#F7F3EE" />
            <path d="M -63 -450 Q -60 -446 -58 -441" stroke="#DCD5CC" strokeWidth={1.3} fill="none" />
            <path d="M -79 -441 L -42 -443 L -42 -413 Q -42 -403 -52 -403 L -70 -402 Q -79 -402 -79 -411 Z" fill={p.b} />
            <path d="M -79 -441 L -42 -443 L -42 -436 L -79 -434 Z" fill={C.plumBand} />
            <path d="M -79 -430 L -79 -411 Q -79 -402 -70 -402" stroke={p.s} strokeWidth={2} fill="none" />
            {/* yaka (bluz) */}
            <path d={`M ${xc - 1} -597 C ${xc - 9} -601 ${xc - 24} -604 ${xc - 31} -598 C ${xc - 35} -590 ${xc - 27} -579 ${xc - 15} -578 C ${xc - 7} -578 ${xc - 2} -587 ${xc - 1} -597 Z`} fill={cr.s} />
            <path d={`M ${xc + 1} -597 C ${xc + 9} -601 ${xc + 24} -604 ${xc + 31} -598 C ${xc + 35} -590 ${xc + 27} -579 ${xc + 15} -578 C ${xc + 7} -578 ${xc + 2} -587 ${xc + 1} -597 Z`} fill={cr.t} />
            <path d={`M ${xc - 31} -596 C ${xc - 33} -588 ${xc - 26} -580 ${xc - 15} -579`} stroke={shade(C.cream, 0.3)} strokeWidth={1.6} fill="none" opacity={0.7} />
            <ellipse cx={xc - 3} cy={-596} rx={30} ry={7} fill="#3a1f3a" opacity={0.14} />
          </>
        )}
      </Surf>
    </g>
  );
};

/** Gözlük zinciri: önden kulaktan omuza; arkadan ense üzerinden U. */
const Chain: React.FC<{back?: boolean; t: number}> = ({back, t}) => {
  const beads = {stroke: C.gold, strokeWidth: 2.8, strokeDasharray: '0.1 5', strokeLinecap: 'round' as const, fill: 'none'};
  const thin = {stroke: C.goldT.s, strokeWidth: 1, fill: 'none', opacity: 0.9};
  if (back) {
    const d = `M -73 ${HEAD_Y + 10} C -70 -620 -36 -574 0 -568 C 36 -574 70 -620 73 ${HEAD_Y + 10}`;
    return (
      <g>
        <path d={d} {...thin} />
        <path d={d} {...beads} />
      </g>
    );
  }
  const ex = (s: number) => s * 62 - (s * t > 0 ? 9 * t * s : 0);
  return (
    <g>
      {[-1, 1].map((s) => {
        const x = ex(s);
        const d = `M ${x + s * 3} ${HEAD_Y + 6} C ${x + s * 8} ${HEAD_Y + 56} ${s * 50} -604 ${s * 31} -596`;
        return (
          <g key={s}>
            <path d={d} {...thin} />
            <path d={d} {...beads} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- ana bileşen
type Layout = {mag: number; upperDy: number; turn: number; bustShift: number};
const layoutOf = (p: CharacterProps): Layout => {
  const turn = p.pose === 'stand-back' ? 0 : clamp(T0 + (p.headTurn ?? 0) * 0.5, -0.6, 0.6);
  return {
    mag: p.pose === 'bust' ? BUST_MAG : 1,
    upperDy: p.pose === 'sit' ? SIT_DY : 0,
    turn,
    bustShift: p.pose === 'bust' ? -BUST_CUT : 0,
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
  const arms = p.arms ?? 'rest';
  const expr = p.expr ?? 'neutral';
  const f = p.exprFrom ? mixFace(FACES[p.exprFrom], FACES[expr], clamp(p.exprMix ?? 1, 0, 1)) : FACES[expr];
  const bl = blink(frame, seed);
  const br = breathe(frame, seed);
  const look = {x: clamp((p.lookX ?? 0) + f.lx, -1, 1), y: clamp((p.lookY ?? 0) + f.ly, -1, 1)};
  const tilt = (p.headTilt ?? 0) + seeded(frame, seed, 0.55) * 0.9;
  const [aL, aR] = armGeo(arms, pose, frame, L.turn);
  const rim = {...DEFAULT_RIM, ...(p.rim ?? {})};
  const lightRight = (rim.side === 'right') !== !!p.flip;
  // Kenar ışığı ekranda ~3 px kalsın (yakın planda kalın hale olmasın)
  const rw = clamp(3.2 / k, 0.9, 6);
  const shadowOn = p.shadow ?? !bust;
  const armsBehind = back && (arms === 'hands-mouth' || arms === 'prop');
  const farBehind = !back && !sit && (arms === 'rest' || arms === 'point' || arms === 'wave' || arms === 'explain');
  const neckY = HEAD_Y + 70;

  const head = back ? (
    <HeadBack u={u} />
  ) : (
    <HeadFront u={u} t={L.turn} f={f} look={look} bl={bl} mouth={p.mouth} />
  );

  const upper = (
    <g transform={`translate(0 ${L.upperDy - br * 1.3})`}>
      {armsBehind && (
        <>
          <Arm g={aL} back />
          <Arm g={aR} back />
        </>
      )}
      {farBehind && <Arm g={aR} />}
      <NeckAndTorso u={u} back={back} />
      {!back && <Chain t={L.turn} />}
      <g transform={`translate(${back ? 0 : L.turn * 8} ${HEAD_Y - br * 0.5}) rotate(${tilt} 0 70)`}>{head}</g>
      {back && <Chain back t={0} />}
      {!armsBehind && (
        <>
          <Arm g={aL} back={back} />
          {!farBehind && <Arm g={aR} back={back} />}
        </>
      )}
    </g>
  );
  void neckY;

  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${fx * k} ${k})`}>
      <defs>
        <Grad id={`${u}gs`} c={C.skin} />
        <Grad id={`${u}gh`} c={C.hair} />
        <Grad id={`${u}gp`} c={C.plum} />
        <Grad id={`${u}gk`} c={C.skirt} />
        <filter id={`${u}rim`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dx={lightRight ? -rw : rw} dy={rw * 0.8} result="off" />
          <feComposite in="SourceAlpha" in2="off" operator="out" result="edge" />
          <feGaussianBlur in="edge" stdDeviation={rw * 0.22} result="edgeB" />
          <feFlood floodColor={rim.color ?? DEFAULT_RIM.color} floodOpacity={0.92} />
          <feComposite in2="edgeB" operator="in" result="rimC" />
          <feComposite in="rimC" in2="SourceAlpha" operator="in" result="rimIn" />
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
      {shadowOn && <ellipse cx={0} cy={2} rx={sit ? 150 : 118} ry={sit ? 16 : 14} fill="#000" opacity={0.24} />}
      <g transform={bust ? `translate(0 ${L.bustShift})` : undefined}>
        <g clipPath={bust ? `url(#${u}bust)` : undefined}>
          <g filter={`url(#${u}rim)`}>
            {sit && <Chair u={u} part="back" />}
            {sit && <Chair u={u} part="seat" />}
            {!bust && <Legs u={u} back={back} sit={sit} />}
            {sit && <Chair u={u} part="front" />}
            {!bust && !sit && <Skirt u={u} back={back} />}
            {sit && <SkirtSit u={u} />}
            {upper}
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- çapa noktaları
const toScene = (p: CharacterProps, L: Layout, v: V): Point => {
  const k = (p.scale ?? 1) * L.mag;
  const fx = p.flip ? -1 : 1;
  return {x: p.x + fx * k * v.x, y: p.y + k * (v.y + L.upperDy + L.bustShift)};
};

export const nerminAnchors: Anchors = {
  head: (p) => {
    const L = layoutOf(p);
    return toScene(p, L, {x: L.turn * 8, y: HEAD_Y});
  },
  hands: (p) => {
    const L = layoutOf(p);
    const [a, b] = armGeo(p.arms ?? 'rest', p.pose, 0, L.turn);
    const c = (g: ArmGeo) => toScene(p, L, {x: g.W.x + g.hdir.x * 20, y: g.W.y + g.hdir.y * 20});
    const l = c(a);
    const r = c(b);
    // left/right = ekran solu/sağı (flip uygulanmış)
    return p.flip ? {left: r, right: l} : {left: l, right: r};
  },
};

export const NERMIN_PALETTE = BASE;
