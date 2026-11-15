// Hasan Bey — apartman yöneticisi (55, erkek). Kişilik: pratik, titiz, iyi niyetli.
// İmza öğeler: kısa kır saç (hafif açılmış alın) · kalın kır bıyık · zeytin yeşili kazak-yelek
// + açık mavi yakalı gömlek · kahverengi pantolon/ayakkabı · koltuk altında mavi klasör.
// Bileşen bir SVG <g> döndürür; sahnenin <svg>'si içinde kullanılır. Bkz. STYLE.md, contracts.ts.
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {Anchors, Arms, CharacterProps, Expr, MouthShape, Point} from './contracts';
import {DEFAULT_RIM, blink, breathe, seeded, shade, tint} from './shared';

// Opsiyonel yerel uzantılar (sözleşmeyi değiştirmez)
export type HasanProps = CharacterProps & {
  groundShadow?: boolean; // ayak altı temas gölgesi (varsayılan: true)
  folder?: boolean; // klasörü göster (varsayılan: true — imza öğe)
  exprTo?: Expr; // ifade geçişi hedefi (rehber §7)
  exprMix?: number; // 0 → expr, 1 → exprTo; ör. crossfade(frame, start, 12)
  frame?: number; // yalnızca hasanAnchors için: el sallama / nefes karesi
};

// ---------------------------------------------------------------- palet
export const HASAN_PALETTE = {
  skin: '#C98B60',
  skinDeep: '#B5715A', // dudak/burun ucu
  hair: '#8C8E95', // kır saç (biber)
  hairSalt: '#C9CBD0', // tuz tonları
  hairDark: '#5F6169',
  stache: '#AEB0B6', // kır bıyık
  brow: '#5A5C63',
  iris: '#6B4527',
  pupil: '#2A1A12',
  eyeWhite: '#FBF7F0',
  lash: '#4A3428',
  mouthIn: '#5B2329',
  tongue: '#C4545C',
  teeth: '#F3EEE6',
  shirt: '#A9C8E8', // açık mavi gömlek
  vest: '#6E7F3A', // zeytin kazak-yelek (imza renk)
  trousers: '#7A5438',
  shoes: '#4F3322',
  folder: '#3D80D4', // mavi klasör
  folderIn: '#2F68B4',
  paper: '#F4F1EA',
  chair: '#9A6A3F',
  chairSeat: '#B07A4A',
} as const;
const C = HASAN_PALETTE;

// ---------------------------------------------------------------- küçük yardımcılar
type P2 = {x: number; y: number};
const r1 = (n: number) => Math.round(n * 10) / 10;
const D = (s: TemplateStringsArray, ...v: number[]) => s.reduce((a, str, i) => a + str + (i < v.length ? r1(v[i]) : ''), '');
const pt = (p: P2) => `${r1(p.x)} ${r1(p.y)}`;
const add = (a: P2, b: P2): P2 => ({x: a.x + b.x, y: a.y + b.y});
const sub = (a: P2, b: P2): P2 => ({x: a.x - b.x, y: a.y - b.y});
const mul = (a: P2, k: number): P2 => ({x: a.x * k, y: a.y * k});
const len = (a: P2) => Math.hypot(a.x, a.y) || 1;
const norm = (a: P2): P2 => mul(a, 1 / len(a));
const perp = (a: P2): P2 => ({x: -a.y, y: a.x});
const dot = (a: P2, b: P2) => a.x * b.x + a.y * b.y;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const deg = (rad: number) => (rad * 180) / Math.PI;
const rotV = (v: P2, a: number): P2 => {
  const c = Math.cos((a * Math.PI) / 180);
  const s = Math.sin((a * Math.PI) / 180);
  return {x: v.x * c - v.y * s, y: v.x * s + v.y * c};
};
const LIGHT = norm({x: 0.55, y: -0.83}); // ışık sağ üstten
const BIG = 'M-3000 -3000H3000V3000H-3000Z ';

// ---------------------------------------------------------------- çizim bağlamı
type Ctx = {
  uid: string;
  defs: React.ReactNode[];
  grads: Set<string>;
  rimColor: string;
  rimVec: P2; // yerel koordinatta rim kaydırma vektörü
  n: number;
};
const nid = (c: Ctx, k: string) => `${c.uid}${k}${c.n++}`;
const grad = (c: Ctx, base: string) => {
  const id = `${c.uid}g${base.slice(1)}`;
  if (!c.grads.has(id)) {
    c.grads.add(id);
    c.defs.push(
      <linearGradient key={id} id={id} x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0" stopColor={tint(base, 0.07)} />
        <stop offset="0.55" stopColor={base} />
        <stop offset="1" stopColor={shade(base, 0.08)} />
      </linearGradient>,
    );
  }
  return `url(#${id})`;
};

const vestGrad = (c: Ctx) => {
  const id = `${c.uid}vestG`;
  if (!c.grads.has(id)) {
    c.grads.add(id);
    c.defs.push(
      <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" x1="0" y1="-660" x2="40" y2="-360">
        <stop offset="0" stopColor={tint(C.vest, 0.08)} />
        <stop offset="0.5" stopColor={C.vest} />
        <stop offset="1" stopColor={shade(C.vest, 0.08)} />
      </linearGradient>,
    );
  }
  return `url(#${id})`;
};

type SurfOpts = {
  shadow?: string;
  light?: string;
  shadowColor?: string;
  lightColor?: string;
  rim?: boolean; // iç kenar ışığı (varsayılan kapalı; dış silüet rim'i filtreyle tek seferde)
  rimK?: number; // rim kalınlık çarpanı
  rot?: number; // yerel çerçevenin dönüşü (rim yönünü sabit tutmak için)
  extra?: React.ReactNode;
  flat?: boolean;
  fill?: string;
  opacity?: number;
};
/** 3 tonlu yüzey: ana renk (hafif gradyan) + cel gölge + ışık + ince rim. Hepsi şekle kırpılır. */
const surf = (c: Ctx, d: string, base: string, o: SurfOpts = {}) => {
  const id = nid(c, 'c');
  c.defs.push(
    <clipPath key={id} id={id}>
      <path d={d} />
    </clipPath>,
  );
  const rv = rotV(mul(c.rimVec, o.rimK ?? 1), -(o.rot ?? 0));
  return (
    <g key={id} opacity={o.opacity}>
      <path d={d} fill={o.fill ?? (o.flat ? base : grad(c, base))} />
      <g clipPath={`url(#${id})`}>
        {o.shadow ? <path d={o.shadow} fill={o.shadowColor ?? shade(base)} /> : null}
        {o.light ? <path d={o.light} fill={o.lightColor ?? tint(base)} /> : null}
        {o.extra}
        {o.rim ? <path d={BIG + d} transform={`translate(${r1(rv.x)} ${r1(rv.y)})`} fillRule="evenodd" fill={c.rimColor} opacity={0.45} /> : null}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- ifadeler
type ExprSpec = {
  browIn: number;
  browOut: number;
  browY: number;
  lid: number;
  lower: number;
  eye: number;
  iris: number;
  k: number; // ağız köşesi kalkışı
  mouth: MouthShape | 'smile' | 'frown' | 'wavy' | 'side' | 'laugh' | 'grimace';
  cheek: number;
  forehead: number;
  bags: number;
  happyClosed?: boolean;
  tears?: boolean; // 0..1 opaklık olarak da kullanılır (geçişte)
  sweat?: boolean;
  look?: [number, number];
  asym?: number;
  tilt?: number;
};
const EXPR: Record<Expr, ExprSpec> = {
  neutral: {browIn: 0, browOut: 0, browY: 0, lid: 0.26, lower: 0.16, eye: 1, iris: 1, k: 1, mouth: 'X', cheek: 0, forehead: 0.2, bags: 0.45},
  happy: {browIn: 2, browOut: 3, browY: 8, lid: 0.08, lower: 0.62, eye: 1, iris: 1, k: 9, mouth: 'smile', cheek: 2, forehead: 0.2, bags: 0.4, tilt: 2},
  sad: {browIn: 12, browOut: -6, browY: 0, lid: 0.34, lower: 0.06, eye: 1, iris: 1, k: -7, mouth: 'frown', cheek: 0, forehead: 0.6, bags: 0.6, look: [0, 0.55], tilt: -5},
  surprised: {browIn: 10, browOut: 9, browY: 10, lid: 0, lower: 0, eye: 1.1, iris: 0.8, k: 0, mouth: 'E', cheek: 0, forehead: 1, bags: 0.4},
  tired: {browIn: 0, browOut: -3, browY: -3, lid: 0.52, lower: 0.12, eye: 1, iris: 1, k: -2, mouth: 'frown', cheek: 0, forehead: 0.2, bags: 1, look: [0, 0.25], tilt: 2},
  teary: {browIn: 10, browOut: -5, browY: 1, lid: 0.26, lower: 0.18, eye: 1.02, iris: 1.04, k: -4, mouth: 'wavy', cheek: 0.6, forehead: 0.7, bags: 0.6, tears: true, look: [0, 0.15]},
  laugh: {browIn: 4, browOut: 5, browY: 5, lid: 0, lower: 0, eye: 1, iris: 1, k: 9, mouth: 'laugh', cheek: 1.4, forehead: 0.3, bags: 0.4, happyClosed: true, tilt: -3},
  worried: {browIn: 12, browOut: -7, browY: 3, lid: 0.04, lower: 0.1, eye: 1.06, iris: 0.8, k: -3, mouth: 'grimace', cheek: 0, forehead: 1, bags: 0.5, look: [-0.35, 0], sweat: true},
  thinking: {browIn: 0, browOut: 0, browY: 0, lid: 0.2, lower: 0.06, eye: 1, iris: 1, k: -1, mouth: 'side', cheek: 0, forehead: 0.35, bags: 0.45, look: [0.65, -0.6], asym: 8, tilt: 3},
};
const EXPR_K: Record<Expr, number> = {neutral: 0.5, happy: 5, sad: -5, surprised: 0, tired: -1, teary: -3, laugh: 6, worried: -3, thinking: -1};

type MouthKey = ExprSpec['mouth'];
type ExprMix = ExprSpec & {
  tearO: number;
  sweatO: number;
  kLip: number; // dudak senkronunda ağız köşesi (ifadeler arası karışır)
  // geçiş (rehber §7): iki ağız / kapalı-açık göz opaklıkla üst üste
  mouthA: MouthKey;
  mouthB: MouthKey;
  mx: number; // 0 → A, 1 → B (smoothstep 0.3..0.7)
  closedA: boolean;
  closedB: boolean;
};
const NUM_KEYS = ['browIn', 'browOut', 'browY', 'lid', 'lower', 'eye', 'iris', 'k', 'cheek', 'forehead', 'bags', 'tilt', 'asym'] as const;
const smooth = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
/** İki ifade arası karışım (rehber §7: 8–16 karelik geçiş). Sayısal alanlar lerp; ağız ve kapalı göz opaklıkla çapraz geçer (pat diye değişmez). */
const blendExpr = (from: Expr, to: Expr | undefined, mix: number): ExprMix => {
  const A = EXPR[from];
  const m = to ? clamp(mix, 0, 1) : 0;
  const closedA = !!A.happyClosed;
  if (!to || m <= 0) return {...A, tearO: A.tears ? 1 : 0, sweatO: A.sweat ? 1 : 0, kLip: EXPR_K[from], mouthA: A.mouth, mouthB: A.mouth, mx: 0, closedA, closedB: closedA};
  const B = EXPR[to];
  const mx = smooth(0.3, 0.7, m);
  const out: ExprMix = {
    ...(m < 0.5 ? A : B),
    tearO: (A.tears ? 1 - m : 0) + (B.tears ? m : 0),
    sweatO: (A.sweat ? 1 - m : 0) + (B.sweat ? m : 0),
    kLip: EXPR_K[from] + (EXPR_K[to] - EXPR_K[from]) * m,
    mouthA: A.mouth,
    mouthB: B.mouth,
    mx,
    closedA,
    closedB: !!B.happyClosed,
  };
  for (const key of NUM_KEYS) {
    const va = A[key] ?? 0;
    const vb = B[key] ?? 0;
    (out as Record<string, unknown>)[key] = va + (vb - va) * m;
  }
  const la = A.look ?? [0, 0];
  const lb = B.look ?? [0, 0];
  out.look = [la[0] + (lb[0] - la[0]) * m, la[1] + (lb[1] - la[1]) * m];
  out.tears = out.tearO > 0.01;
  out.sweat = out.sweatO > 0.01;
  out.happyClosed = mx >= 0.5 ? out.closedB : out.closedA;
  return out;
};

// ---------------------------------------------------------------- kafa (önden 3/4)
type HeadOpts = {
  t: number; // dönüş (0.42 ≈ 3/4)
  e: ExprMix;
  expr: Expr;
  mouth?: MouthShape;
  lookX: number;
  lookY: number;
  blinkAmt: number;
};

const mouthSpec = (m: ExprSpec['mouth']) => {
  // w: yarı genişlik, h: açıklık, tt: üst diş, tb: alt diş, tg: dil, round, jaw: çene düşmesi
  switch (m) {
    case 'B':
      return {open: true, w: 15, h: 11.5, tt: 3.6, tb: 3.6, tg: 0, round: 0, jaw: 2.5};
    case 'C':
      return {open: true, w: 19, h: 15, tt: 5, tb: 0, tg: 0.45, round: 0, jaw: 4};
    case 'D':
      return {open: true, w: 18, h: 30, tt: 6, tb: 0, tg: 0.62, round: 0.15, jaw: 9};
    case 'E':
      return {open: true, w: 12, h: 26, tt: 2, tb: 0, tg: 0.3, round: 1, jaw: 6};
    case 'H':
      return {open: true, w: 13, h: 19, tt: 5, tb: 0, tg: 0, round: 0.2, jaw: 4};
    case 'laugh':
      return {open: true, w: 22, h: 24, tt: 6, tb: 0, tg: 0.55, round: 0, jaw: 7};
    case 'grimace':
      return {open: true, w: 19, h: 10, tt: 3.2, tb: 3.2, tg: 0, round: 0, jaw: 1.5};
    default:
      return {open: false, w: 16, h: 0, tt: 0, tb: 0, tg: 0, round: 0, jaw: 0};
  }
};

const stacheFor = (m: ExprSpec['mouth'], k: number) => {
  // bıyık ağızla hareket eder: dy (aşağı +), dw (genişlik), curl (uç kalkışı)
  const base = {dy: 0, dw: 0, curl: k * 0.95};
  switch (m) {
    case 'A':
      return {...base, dy: 2.2, dw: 1};
    case 'B':
      return {...base, dy: -1.2, dw: 2};
    case 'C':
      return {...base, dy: -1.5, dw: 4};
    case 'D':
      return {...base, dy: -2.5, dw: 3};
    case 'E':
      return {...base, dy: 0.5, dw: -6};
    case 'F':
      return {...base, dy: 2.5, dw: -10};
    case 'G':
      // f/v: bıyık hafif kalkar → üst dişler alt dudağa basarken görünür
      return {...base, dy: -2.5, dw: -2};
    case 'H':
      return {...base, dy: -1.5, dw: 1};
    case 'laugh':
      return {...base, dy: -3, dw: 6, curl: k * 1.35};
    case 'smile':
      return {...base, dy: -3, dw: 5, curl: k * 1.5};
    case 'grimace':
      return {...base, dy: -1, dw: 4, curl: -2};
    default:
      return base;
  }
};

const drawMouth = (c: Ctx, m: ExprSpec['mouth'], k: number, sx: number) => {
  const S = C.skin;
  const lip = '#B26A55';
  const line = '#6E3A2E';
  const spec = mouthSpec(m);
  const out: React.ReactNode[] = [];
  const wrap = () => <g transform={`scale(${r1(sx)} 1)`}>{out}</g>;
  if (m === 'F') {
    // u: büzük dudak
    out.push(
      <ellipse key="fo" cx={0} cy={5} rx={10.5} ry={9.5} fill={lip} />,
      <path key="fl" d={D`M -8 8 Q 0 15.5 8 8 Q 0 11.5 -8 8 Z`} fill={tint(lip, 0.25)} />,
      <ellipse key="fi" cx={0} cy={4.5} rx={4.6} ry={5.2} fill={C.mouthIn} />,
      <path key="fs" d={D`M -7 18 Q 0 21 7 18`} stroke={shade(S)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />,
    );
    return wrap();
  }
  if (m === 'E') {
    // o: yuvarlak dudak halkası, ince üst diş, alçak dil
    const id = nid(c, 'm');
    c.defs.push(
      <clipPath key={id} id={id}>
        <ellipse cx={0} cy={11} rx={10} ry={12.5} />
      </clipPath>,
    );
    out.push(
      <ellipse key="er" cx={0} cy={11} rx={13.5} ry={16} fill={lip} />,
      <path key="eh" d={D`M -9 22 Q 0 29 9 22 Q 0 26 -9 22 Z`} fill={tint(lip, 0.3)} />,
      <ellipse key="eo" cx={0} cy={11} rx={10} ry={12.5} fill={C.mouthIn} />,
      <g key="ei" clipPath={`url(#${id})`}>
        <rect x={-12} y={-4} width={24} height={4.6} fill={C.teeth} />
        <ellipse cx={0} cy={25} rx={9} ry={6} fill={C.tongue} />
      </g>,
      <path key="es" d={D`M -6 32 Q 0 34.5 6 32`} stroke={shade(S)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} />,
    );
    return wrap();
  }
  if (m === 'G') {
    // f/v: üst dişler alt dudağa basar; alt dudak dişlerin altını örter (karanlık iç yok)
    out.push(
      <path key="gl" d={D`M -16 3 Q 0 9 16 3 Q 0 21 -16 3 Z`} fill={shade(lip, 0.05)} />,
      <path key="gt" d={D`M -11 -2 L 11 -2 Q 10.5 6.5 0 7 Q -10.5 6.5 -11 -2 Z`} fill={C.teeth} />,
      <path key="gd" d={D`M -11 -2 L 11 -2 L 11 0.5 L -11 0.5 Z`} fill={shade(C.teeth, 0.12)} />,
      <path key="gc" d={D`M -0.5 0 L -0.5 6.5`} stroke={shade(C.teeth, 0.14)} strokeWidth={1.2} />,
      <path key="gh" d={D`M -6 12.5 Q 0 14.5 6 12.5`} stroke={tint(lip, 0.3)} strokeWidth={1.8} fill="none" strokeLinecap="round" />,
      <path key="gs" d={D`M -9 21 Q 0 24 9 21`} stroke={shade(S)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />,
    );
    return wrap();
  }
  if (!spec.open) {
    const w = m === 'A' ? 16 : m === 'side' ? 13 : m === 'smile' ? 19.5 : 15.5;
    let d: string;
    if (m === 'wavy') d = D`M ${-w} ${-k + 1} C ${-w * 0.45} ${-4} ${w * 0.35} ${4} ${w} ${-k + 1}`;
    else if (m === 'side') d = D`M ${-w * 0.4} ${2} Q ${w * 0.5} ${4} ${w * 1.15} ${-3}`;
    else if (m === 'A') d = D`M ${-w} ${1 - k * 0.6} Q 0 ${2.4 + k * 0.35} ${w} ${1 - k * 0.6}`;
    else if (m === 'smile') d = D`M ${-w} ${-k * 0.62} Q 0 ${k * 0.95} ${w} ${-k * 0.62}`;
    else d = D`M ${-w} ${-k} Q 0 ${k * 0.55} ${w} ${-k}`;
    const lipY = m === 'A' ? 6 : 4.5;
    if (m === 'A') {
      // m/b/p: dudaklar bastırılmış — ince çizgi, üstte ve altta hafif şişkinlik, köşeler içe gamzeli
      out.push(
        <path key="ap" d={D`M ${-w * 0.8} -2.6 Q 0 -5 ${w * 0.8} -2.6`} stroke={tint(lip, 0.15)} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.8} />,
        <path key="ll" d={D`M ${-w * 0.7} 4 Q 0 11 ${w * 0.7} 4 Q 0 6 ${-w * 0.7} 4 Z`} fill={tint(lip, 0.16)} />,
        <path key="ml" d={d} stroke={line} strokeWidth={2.6} fill="none" strokeLinecap="round" />,
        <path key="ac" d={D`M ${-w - 1} ${-2 - k * 0.6} Q ${-w + 2} ${1 - k * 0.6} ${-w - 1} ${4 - k * 0.6} M ${w + 1} ${-2 - k * 0.6} Q ${w - 2} ${1 - k * 0.6} ${w + 1} ${4 - k * 0.6}`} stroke={shade(S, 0.22)} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />,
        <path key="ab" d={D`M ${-w * 0.5} 14 Q 0 18 ${w * 0.5} 14`} stroke={shade(S, 0.18)} strokeWidth={2.8} fill="none" strokeLinecap="round" opacity={0.65} />,
      );
      return wrap();
    }
    out.push(
      <path key="ll" d={D`M ${-w * 0.62} ${lipY - 1} Q 0 ${lipY + 7 + Math.max(0, -k) * 0.4} ${w * 0.62} ${lipY - 1} Q 0 ${lipY + 2} ${-w * 0.62} ${lipY - 1} Z`} fill={tint(lip, 0.18)} opacity={0.9} />,
      <path key="ml" d={d} stroke={line} strokeWidth={3.4} fill="none" strokeLinecap="round" />,
      <path key="us" d={D`M ${-w * 0.45} ${lipY + 10} Q 0 ${lipY + 13} ${w * 0.45} ${lipY + 10}`} stroke={shade(S)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />,
    );
    if (m === 'smile') {
      out.push(
        <path key="dl" d={D`M ${-w - 3} ${-k * 0.62 - 3} Q ${-w - 1} ${-k * 0.62} ${-w + 1} ${-k * 0.62 + 2}  M ${w + 3} ${-k * 0.62 - 3} Q ${w + 1} ${-k * 0.62} ${w - 1} ${-k * 0.62 + 2}`} stroke={shade(S)} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />,
      );
    }
    return wrap();
  }
  // açık ağız
  const {w, h, tt, tb, tg, round} = spec;
  const kk = m === 'laugh' ? 7 : m === 'grimace' ? -3 : k;
  const topC = -1 - h * 0.35 * round;
  const open = D`M ${-w} ${-kk} C ${-w * 0.55} ${topC - kk * 0.25} ${w * 0.55} ${topC - kk * 0.25} ${w} ${-kk} C ${w * (1 - round * 0.08)} ${h * 0.62} ${w * 0.58} ${h} 0 ${h} C ${-w * 0.58} ${h} ${-w * (1 - round * 0.08)} ${h * 0.62} ${-w} ${-kk} Z`;
  const id = nid(c, 'm');
  c.defs.push(
    <clipPath key={id} id={id}>
      <path d={open} />
    </clipPath>,
  );
  out.push(
    <path key="lo" d={D`M ${-w * 0.75} ${h * 0.82} Q 0 ${h + 8.5} ${w * 0.75} ${h * 0.82} Q 0 ${h + 3} ${-w * 0.75} ${h * 0.82} Z`} fill={lip} />,
    <path key="lh" d={D`M ${-w * 0.4} ${h + 4.2} Q 0 ${h + 6.6} ${w * 0.4} ${h + 4.2}`} stroke={tint(lip, 0.35)} strokeWidth={1.6} fill="none" strokeLinecap="round" />,
    <path key="op" d={open} fill={C.mouthIn} />,
    <g key="in" clipPath={`url(#${id})`}>
      {tg > 0 ? <ellipse cx={0} cy={h * 1.02} rx={w * 0.72} ry={h * tg} fill={C.tongue} /> : null}
      {tg > 0 ? <ellipse cx={w * 0.12} cy={h * (1.02 - tg * 0.55)} rx={w * 0.28} ry={h * tg * 0.22} fill={tint(C.tongue, 0.25)} /> : null}
      {m === 'H' ? <path d={D`M ${-w * 0.42} ${tt + 9} C ${-w * 0.42} ${tt + 1} ${-w * 0.2} ${tt - 1} 0 ${tt - 1} C ${w * 0.2} ${tt - 1} ${w * 0.42} ${tt + 1} ${w * 0.42} ${tt + 9} Q 0 ${tt + 11} ${-w * 0.42} ${tt + 9} Z`} fill={C.tongue} /> : null}
      {m === 'H' ? <path d={D`M ${-w * 0.14} ${tt + 3.5} Q 0 ${tt + 2} ${w * 0.16} ${tt + 4}`} stroke={tint(C.tongue, 0.3)} strokeWidth={1.6} fill="none" /> : null}
      <path d={D`M ${-w - 2} ${-kk - 6} L ${w + 2} ${-kk - 6} L ${w + 2} ${tt - kk * 0.4} Q 0 ${tt + 1.5} ${-w - 2} ${tt - kk * 0.4} Z`} fill={C.teeth} />
      <path d={D`M ${-w - 2} ${tt - kk * 0.4} Q 0 ${tt + 1.5} ${w + 2} ${tt - kk * 0.4} L ${w + 2} ${tt - kk * 0.4 + 1.6} Q 0 ${tt + 3} ${-w - 2} ${tt - kk * 0.4 + 1.6} Z`} fill={shade(C.mouthIn, 0.1)} opacity={0.5} />
      {tb > 0 ? <path d={D`M ${-w} ${h + 2} L ${w} ${h + 2} L ${w} ${h - tb} Q 0 ${h - tb - 1.2} ${-w} ${h - tb} Z`} fill={shade(C.teeth, 0.05)} /> : null}
    </g>,
    <path key="us" d={D`M ${-w * 0.4} ${h + 13} Q 0 ${h + 15.5} ${w * 0.4} ${h + 13}`} stroke={shade(S)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} />,
  );
  if (m === 'laugh') {
    out.push(<path key="dl" d={D`M ${-w - 3} ${-kk - 3} Q ${-w - 2} ${-kk + 1} ${-w + 1} ${-kk + 3} M ${w + 3} ${-kk - 3} Q ${w + 2} ${-kk + 1} ${w - 1} ${-kk + 3}`} stroke={shade(S)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7} />);
  }
  if (m === 'grimace') {
    out.push(<path key="gr" d={D`M ${-w - 4} 1 Q ${-w - 2} 5 ${-w + 1} 7 M ${w + 4} 1 Q ${w + 2} 5 ${w - 1} 7`} stroke={shade(S, 0.22)} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.75} />);
  }
  return wrap();
};

const drawEye = (c: Ctx, cx: number, cy: number, kx: number, e: ExprMix, o: HeadOpts, far: boolean): React.ReactNode => {
  // geçiş: kapalı mutlu göz (^) ↔ açık göz opaklıkla çapraz geçer
  if (e.closedA !== e.closedB && e.mx > 0 && e.mx < 1) {
    const wC = e.closedB ? e.mx : 1 - e.mx;
    return (
      <g>
        <g opacity={r1(1 - wC)}>{drawEye(c, cx, cy, kx, {...e, happyClosed: false, closedA: false, closedB: false}, o, far)}</g>
        <g opacity={r1(wC)}>{drawEye(c, cx, cy, kx, {...e, happyClosed: true, closedA: true, closedB: true}, o, far)}</g>
      </g>
    );
  }
  const rx = 13.5 * e.eye * kx;
  const ry = 15.5 * e.eye;
  const S = C.skin;
  const lid = clamp(Math.max(e.lid, o.blinkAmt), 0, 1);
  const q = far ? 1 : -1; // dış köşe yönü
  const g: React.ReactNode[] = [];
  // yaş: göz altı torbası
  g.push(<path key="bag" d={D`M ${-rx * 0.8} ${ry + 3} Q 0 ${ry + 9 + e.bags * 2} ${rx * 0.85} ${ry + 3}`} stroke={shade(S, 0.16)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.15 + e.bags * 0.25} />);
  const crow = (y0: number) => <path key="cf" d={D`M ${q * (rx + 5)} ${y0} l ${q * 4} -2.5 M ${q * (rx + 5)} ${y0 + 5} l ${q * 4} 1`} stroke={shade(S, 0.2)} strokeWidth={1.4} strokeLinecap="round" opacity={0.35} />;
  if (e.happyClosed) {
    // gülme: ^ ^ kapalı mutlu göz (göz kırpmada yalnızca kavis basılır, göz asla açılmaz)
    const arc = -ry * 0.95 * (1 - o.blinkAmt * 0.35);
    g.push(<path key="hc" d={D`M ${-rx * 0.95} 4 Q 0 ${arc} ${rx * 0.95} 4`} stroke={C.lash} strokeWidth={4.2} fill="none" strokeLinecap="round" />, crow(-1));
    return <g transform={`translate(${r1(cx)} ${r1(cy)})`}>{g}</g>;
  }
  if (lid >= 0.95) {
    // tamamen kapalı: beyaz hiç çizilmez → hayalet oval kalmaz
    g.push(
      <path key="cl" d={D`M ${-rx} ${ry * 0.35} Q 0 ${ry * 0.95} ${rx} ${ry * 0.35}`} stroke={C.lash} strokeWidth={3.6} fill="none" strokeLinecap="round" />,
      <path key="cs" d={D`M ${-rx * 0.85} ${ry * 0.1} Q 0 ${ry * 0.55} ${rx * 0.85} ${ry * 0.1}`} stroke={shade(S, 0.14)} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.5} />,
    );
    return <g transform={`translate(${r1(cx)} ${r1(cy)})`}>{g}</g>;
  }
  // Badem göz: üst kapak ve alt kapak çizgileri İKİ köşeden geçer → beyaz her zaman sivri köşeli, çerçevesiz "kulakçık" kalmaz.
  const P0 = {x: -q * rx, y: 2}; // iç köşe (hafif aşağıda)
  const P2 = {x: q * rx, y: 0}; // dış köşe
  const lowerY = ry * 1.05 - ry * 1.3 * e.lower; // alt kapak tepe noktası (büyüdükçe yanak iter)
  const cLow = {x: -q * rx * 0.12, y: 2 * lowerY - 1};
  const cTop = -ry * 2.25; // kapak tam açık
  const cLid = {x: q * rx * 0.14, y: Math.min(cTop + (cLow.y - cTop) * lid, cLow.y - 1)};
  const open = `M ${pt(P0)} Q ${pt(cLid)} ${pt(P2)} Q ${pt(cLow)} ${pt(P0)} Z`;
  const idW = nid(c, 'e');
  c.defs.push(
    <clipPath key={idW} id={idW}>
      <path d={open} />
    </clipPath>,
  );
  const ix = clamp(o.lookX, -1, 1) * 5.5 * kx;
  const iy = clamp(o.lookY, -1, 1) * 4.5 + 1.5;
  const ir = 9.6 * e.iris;
  const lidLine = `M ${pt(P0)} Q ${pt(cLid)} ${pt(P2)}`;
  // kirpik hattı: iç köşede ~2, dış köşede ~6 birim dolu hilal + kısa dış kuyruk
  const flick = {x: q * (rx + 3 + 2.5 * kx), y: -4};
  const lash = `${lidLine} L ${pt(flick)} Q ${pt({x: cLid.x + q * 2, y: cLid.y - 5})} ${pt({x: -q * (rx + 0.5), y: 1})} Z`;
  const creaseY = cTop - 9 + (cLid.y - cTop) * 0.3;
  g.push(
    <path key="crease" d={D`M ${-q * rx * 0.75} ${-6} Q ${q * rx * 0.1} ${creaseY * 0.5 - 3} ${q * rx * 0.95} ${-8}`} stroke={shade(S, 0.14)} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.55} />,
    <g key="in" clipPath={`url(#${idW})`}>
      <path d={open} fill={C.eyeWhite} />
      <ellipse cx={ix} cy={iy} rx={ir * Math.min(1, kx + 0.1)} ry={ir} fill={C.iris} />
      <path d={D`M ${ix - ir} ${iy + 1} A ${ir} ${ir} 0 0 0 ${ix + ir} ${iy + 1} Q ${ix} ${iy + ir * 0.5} ${ix - ir} ${iy + 1} Z`} fill={tint(C.iris, 0.22)} />
      <circle cx={ix} cy={iy} r={ir * 0.47} fill={C.pupil} />
      <circle cx={ix + ir * 0.34} cy={iy - ir * 0.38} r={ir * 0.3} fill="#FFFFFF" />
      <circle cx={ix - ir * 0.36} cy={iy + ir * 0.38} r={ir * 0.13} fill="#FFFFFF" opacity={0.85} />
      {/* üst kapağın beyaza düşen gölgesi */}
      <path d={lidLine} stroke={shade(C.eyeWhite, 0.24)} strokeWidth={8} fill="none" opacity={0.45} />
      {e.tears ? <path d={D`M ${-rx} ${ry * 0.55} Q 0 ${ry * 0.95} ${rx} ${ry * 0.55} L ${rx} ${ry * 2} L ${-rx} ${ry * 2} Z`} fill="#BFE3F7" opacity={0.75 * e.tearO} /> : null}
      {e.tears ? <circle cx={ix - ir * 0.1} cy={iy + ir * 0.62} r={ir * 0.2} fill="#FFFFFF" opacity={e.tearO} /> : null}
    </g>,
    // alt kapak çizgisi (köşelerden geçer; kalktıkça belirginleşir)
    <path key="low" d={`M ${pt(P0)} Q ${pt(cLow)} ${pt(P2)}`} stroke={shade(S, 0.25)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.4 + e.lower * 0.6} />,
    <path key="lash" d={lash} fill={C.lash} />,
  );
  if (e.tears) {
    // ıslak alt kapak bandı
    g.push(<path key="wet" d={D`M ${-rx * 0.85} ${lowerY + 1.5} Q 0 ${lowerY + 6} ${rx * 0.85} ${lowerY + 1.5}`} stroke="#DDF1FB" strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.6 * e.tearO} />);
  }
  if (e.lower > 0.2) g.push(crow(0));
  return <g transform={`translate(${r1(cx)} ${r1(cy)})`}>{g}</g>;
};

const drawBrow = (c: Ctx, cx: number, cy: number, kx: number, side: -1 | 1, inn: number, out: number, y: number, lenK = 1) => {
  // side: -1 sol kaş (iç ucu sağda), 1 sağ kaş (iç ucu solda); lenK: uzak kaş kısalır (3/4)
  const w = 17 * kx * lenK;
  const I = {x: -side * w, y: -inn - y};
  const O = {x: side * w, y: -out - y + 2};
  const M = {x: (I.x + O.x) / 2, y: (I.y + O.y) / 2 - 5};
  const th1 = 11.5; // iç kalınlık
  const th2 = 6.5;
  const d = D`M ${I.x} ${I.y + th1 * 0.5} Q ${M.x} ${M.y + 3} ${O.x} ${O.y + th2 * 0.4} Q ${O.x + side * 2} ${O.y - th2 * 0.3} ${O.x - side * 1} ${O.y - th2 * 0.6} Q ${M.x} ${M.y - th1 * 0.9} ${I.x} ${I.y - th1 * 0.55} Q ${I.x - side * 3.5} ${I.y} ${I.x} ${I.y + th1 * 0.5} Z`;
  return (
    <g key={nid(c, 'b')} transform={`translate(${r1(cx)} ${r1(cy)})`}>
      <path d={d} fill={C.brow} />
      <path d={D`M ${I.x + side * 3} ${I.y - th1 * 0.2} Q ${M.x} ${M.y - th1 * 0.45} ${O.x - side * 3} ${O.y - th2 * 0.2}`} stroke={tint(C.brow, 0.35)} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

const drawStache = (c: Ctx, cx: number, cy: number, sL: number, sR: number, s: {dy: number; dw: number; curl: number}) => {
  // sL/sR: yakın ve uzak yarının yatay ölçeği (3/4'te uzak yarı kısalır)
  const mw = 37 + s.dw;
  const cu = s.curl;
  const R = (x: number) => x * sR;
  const L = (x: number) => -x * sL;
  const d = D`M 0 -1 C ${R(8)} -4 ${R(20)} -4 ${R(28)} 1 C ${R(mw - 5)} 5 ${R(mw)} 11 ${R(mw + 1)} ${18 - cu} C ${R(mw)} ${22 - cu} ${R(mw - 6)} ${23 - cu * 0.5} ${R(mw - 12)} ${20 - cu * 0.3} C ${R(24)} 17 ${R(12)} 19 0 16 C ${L(12)} 19 ${L(24)} 17 ${L(mw - 12)} ${20 - cu * 0.3} C ${L(mw - 6)} ${23 - cu * 0.5} ${L(mw)} ${22 - cu} ${L(mw + 1)} ${18 - cu} C ${L(mw)} 11 ${L(mw - 5)} 5 ${L(28)} 1 C ${L(20)} -4 ${L(8)} -4 0 -1 Z`;
  const under = D`M ${L(52)} 30 L ${R(52)} 30 L ${R(52)} 13 C ${R(24)} 10 ${R(12)} 13 0 11 C ${L(12)} 13 ${L(24)} 10 ${L(52)} 13 Z`;
  const hi = D`M ${R(4)} 1 C ${R(12)} -1 ${R(22)} 0 ${R(28)} 4 C ${R(22)} 4 ${R(12)} 4 ${R(4)} 6 Z M ${L(6)} 1 C ${L(14)} -1 ${L(22)} 0 ${L(28)} 4 C ${L(22)} 4 ${L(14)} 4 ${L(6)} 6 Z`;
  const strands = D`M ${R(6)} 4 Q ${R(14)} 8 ${R(20)} 14 M ${R(16)} 3 Q ${R(26)} 8 ${R(30)} 15 M ${L(6)} 4 Q ${L(14)} 8 ${L(20)} 14 M ${L(16)} 3 Q ${L(26)} 8 ${L(30)} 15 M 0 3 L 1 12`;
  return (
    <g transform={`translate(${r1(cx)} ${r1(cy + s.dy)})`}>
      {surf(c, d, C.stache, {
        shadow: under,
        light: hi,
        rimK: 0.7,
        extra: <path d={strands} stroke={shade(C.stache, 0.12)} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />,
      })}
    </g>
  );
};

type Seg = [P2, P2, P2]; // kübik: c1, c2, bitiş
const segD = (start: P2, segs: Seg[]) => `M ${pt(start)} ` + segs.map((q) => `C ${pt(q[0])} ${pt(q[1])} ${pt(q[2])}`).join(' ');
const reverseSegs = (start: P2, segs: Seg[]): {start: P2; segs: Seg[]} => {
  const out: Seg[] = [];
  for (let i = segs.length - 1; i >= 0; i--) out.push([segs[i][1], segs[i][0], i > 0 ? segs[i - 1][2] : start]);
  return {start: segs[segs.length - 1][2], segs: out};
};

/** Kafa: yerel koordinat (0,0) = baş merkezi; çene ≈ +86, saç tepesi ≈ -97 */
const drawHead = (c: Ctx, o: HeadOpts) => {
  const e = o.e;
  const t = o.t;
  const fx = t * 40; // yüz özellikleri kayması (gövdenin 3/4'üyle eşleşir)
  const sgn = t >= 0 ? 1 : -1;
  const at = Math.abs(t);
  // ağız: dudak senkronu verilmişse o; yoksa ifadenin ağzı (geçişte iki ağız opaklıkla üst üste)
  const lip = !!o.mouth;
  const mA: MouthKey = o.mouth ?? e.mouthA;
  const mB: MouthKey = o.mouth ?? e.mouthB;
  const mxM = mA === mB ? 0 : e.mx;
  const mouthKey: MouthKey = mxM >= 0.5 ? mB : mA;
  const k = lip ? e.kLip : e.k;
  const jd = mouthSpec(mA).jaw + (mouthSpec(mB).jaw - mouthSpec(mA).jaw) * mxM;
  const S = C.skin;
  const kr = t > 0 ? 1 - t * 0.18 : 1 + -t * 0.06; // sağ yarı ölçeği (uzak taraf sıkışır)
  const kl = t > 0 ? 1 + t * 0.06 : 1 - -t * 0.18;
  const X = (x: number) => (x > 0 ? x * kr : x * kl);
  const co = fx * 0.65; // çene kayması
  // kafatası: iki yanda aynı yumuşak elmacık-çene eğrisi (uzak şakakta çentik yok → arka plan sızmaz)
  const half = (s: 1 | -1): Seg[] => {
    const Xs = (x: number) => X(s * x);
    return [
      [{x: s * 40 - 2, y: -86}, {x: Xs(62), y: -60}, {x: Xs(62), y: -24}],
      [{x: Xs(63), y: 0}, {x: Xs(61), y: 22}, {x: Xs(56), y: 42}],
      [{x: Xs(50), y: 64 + jd * 0.5}, {x: s * 30 + co, y: 82 + jd}, {x: co, y: 86 + jd}],
    ];
  };
  const top = {x: -2, y: -86};
  const L = reverseSegs(top, half(-1));
  const skull = segD(top, half(1)) + ' ' + L.segs.map((q) => `C ${pt(q[0])} ${pt(q[1])} ${pt(q[2])}`).join(' ') + ' Z';
  // yüz gölgesi (ışıktan uzak taraf) — dönüşe göre
  const shadowSide = D`M -90 -100 L ${-44 + fx * 0.3} -100 C ${-56 + fx * 0.3} -60 ${-58 + fx * 0.4} -24 ${-52 + fx * 0.5} 6 C ${-46 + fx * 0.5} 36 ${-40 + fx * 0.6} 64 ${-22 + co} ${100 + jd} L -90 ${100 + jd} Z`;
  const hairShadow = D`M -70 -60 C -50 -54 -36 -60 ${-24 + fx * 0.5} -52 C ${-8 + fx * 0.5} -48 ${12 + fx * 0.5} -50 ${30 + fx * 0.3} -54 C 44 -50 56 -40 70 -24 L 70 -70 L -70 -70 Z`;
  // ışık: alın kenarında ince hilal + elmacık kemiğinde küçük oval
  const lightD = D`M ${X(40)} -56 C ${X(54)} -48 ${X(60)} -32 ${X(60)} -16 C ${X(56)} -26 ${X(50)} -40 ${X(40)} -56 Z M ${X(52)} 8 C ${X(56)} 14 ${X(55)} 24 ${X(50)} 30 C ${X(46)} 24 ${X(47)} 14 ${X(52)} 8 Z`;
  const skId = nid(c, 'sk');
  c.defs.push(
    <clipPath key={skId} id={skId}>
      <path d={skull} />
    </clipPath>,
  );

  const g: React.ReactNode[] = [];
  // uzak kulak: yalnızca neredeyse önden bakışta (3/4'te kafanın arkasında kalır)
  const farVis = 1 - at * 2.2;
  if (farVis > 0.3) g.push(<g key="fe">{drawEar(c, sgn * 60 * (sgn > 0 ? kr : kl), sgn, farVis)}</g>);
  g.push(<g key="sk">{surf(c, skull, S, {shadow: shadowSide, light: lightD, extra: <path d={hairShadow} fill={shade(S, 0.12)} opacity={0.4} />})}</g>);
  // gözler (konumlar önce: yanak kabarıklığı göz altına oturur)
  const eyeY = -3;
  const kNear = 1 + at * 0.04;
  const kFar = 1 - at * 0.55;
  const leftX = fx - 26 - (t > 0 ? t * 3 : t * 12);
  const rightX = fx + 25 - (t > 0 ? t * 12 : t * 3);
  const kL = t >= 0 ? kNear : kFar;
  const kR = t >= 0 ? kFar : kNear;
  // yanak allığı + gülümsemede yükselen elmacık kabarıklığı
  const bl = 0.22 + e.cheek * 0.12;
  const cheekUp = clamp(e.cheek / 2, 0, 1);
  g.push(
    <ellipse key="cb1" cx={leftX - 2} cy={22 - e.cheek * 3} rx={15 * kL} ry={8} fill={tint(S, 0.07)} opacity={0.25 + cheekUp * 0.5} />,
    <ellipse key="cb2" cx={rightX + 1} cy={22 - e.cheek * 3} rx={13 * kR} ry={7.5} fill={tint(S, 0.07)} opacity={0.25 + cheekUp * 0.5} />,
    <ellipse key="ck1" cx={leftX - 6} cy={28 - e.cheek * 2.5} rx={13} ry={8} fill="#DA7A62" opacity={bl} />,
    <ellipse key="ck2" cx={rightX + 5} cy={28 - e.cheek * 2.5} rx={12 * kR} ry={7.5} fill="#DA7A62" opacity={bl} />,
  );
  // alın kırışıkları
  g.push(
    <path key="fw" d={D`M ${fx - 24} -40 Q ${fx} ${-44 - e.browY * 0.3} ${fx + 20} -40 M ${fx - 18} -32 Q ${fx} ${-35 - e.browY * 0.3} ${fx + 14} -32`} stroke={shade(S, 0.14)} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.12 + e.forehead * 0.38} />,
  );
  // saç
  g.push(<g key="hr">{drawHairFront(c, fx, X)}</g>);
  // yakın kulak (3/4'te kafanın ortasına doğru kayar)
  g.push(<g key="ne">{drawEar(c, -sgn * 61 * (sgn > 0 ? kl : kr) + sgn * at * 8, -sgn as -1 | 1, 1)}</g>);
  g.push(<g key="el">{drawEye(c, leftX, eyeY, kL, e, o, false)}</g>, <g key="er">{drawEye(c, rightX, eyeY, kR, e, o, true)}</g>);
  // kaşlar (uzak kaş kısalır)
  const asym = e.asym ?? 0;
  g.push(
    drawBrow(c, leftX, eyeY - 23, kL, -1, e.browIn, e.browOut - asym * 0.4, e.browY - asym * 0.4, t < 0 ? 0.9 : 1),
    drawBrow(c, rightX, eyeY - 23, kR, 1, e.browIn + asym * 0.6, e.browOut + asym, e.browY + asym * 0.6, t > 0 ? 0.9 : 1),
  );
  // burun (uzak yanak hattına yaklaşır)
  const nx = fx * 1.45;
  g.push(<g key="ns">{drawNose(c, nx, t)}</g>);
  // nazolabial kıvrımlar (yaş)
  const smileK = Math.max(0, k);
  g.push(
    <path key="nl" d={D`M ${nx - 17} 20 C ${nx - 26} 30 ${fx - 34 - smileK * 0.6} 46 ${fx - 30 - smileK * 0.4} ${62 + jd * 0.4}`} stroke={shade(S, 0.16)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.35 + smileK * 0.05} />,
    <path key="nr" d={D`M ${nx + 13} 20 C ${nx + 19} 30 ${fx + 28 + smileK * 0.4} 46 ${fx + 25 + smileK * 0.3} ${62 + jd * 0.4}`} stroke={shade(S, 0.16)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={(0.3 + smileK * 0.05) * (1 - at * 0.4)} />,
  );
  // ağız
  const mx = fx * 1.18;
  const msx = 1 - at * 0.14;
  const mouthAt = (m: MouthKey, op: number, key: string) => (
    <g key={key} opacity={op < 1 ? r1(op) : undefined} transform={`translate(${r1(mx + (m === 'side' ? 4 : 0))} ${r1(49)})`}>
      {drawMouth(c, m, k, msx)}
    </g>
  );
  if (mxM > 0 && mxM < 1) g.push(mouthAt(mA, 1 - mxM, 'moA'), mouthAt(mB, mxM, 'moB'));
  else g.push(mouthAt(mouthKey, 1, 'mo'));
  // bıyık — ağızla hareket eder (geçişte iki ağzın değerleri karışır); yüz silüetine kırpılır
  const sA = stacheFor(mA, k);
  const sB = stacheFor(mB, k);
  const st = {dy: sA.dy + (sB.dy - sA.dy) * mxM, dw: sA.dw + (sB.dw - sA.dw) * mxM, curl: sA.curl + (sB.curl - sA.curl) * mxM};
  const stX = fx * 1.24;
  const sL = (t >= 0 ? 1 + at * 0.06 : 1 - at * 0.42) * msx;
  const sR = (t >= 0 ? 1 - at * 0.42 : 1 + at * 0.06) * msx;
  // gülümseme kıvrımları: bıyık uçlarının hemen dışında
  const crease = clamp((Math.max(e.k, lip ? e.kLip : 0) - 3) / 6, 0, 1);
  let creaseNode: React.ReactNode = null;
  if (crease > 0) {
    const mw = 37 + st.dw;
    const yA = 25 + st.dy + 15 - st.curl * 0.55;
    const cxL = stX - (mw + 4) * sL;
    const cxR = stX + (mw + 4) * sR;
    creaseNode = (
      <path key="sc" d={D`M ${cxL + 1} ${yA} Q ${cxL - 3.5} ${yA + 7} ${cxL + 1} ${yA + 14} M ${cxR - 1} ${yA} Q ${cxR + 3} ${yA + 7} ${cxR - 1} ${yA + 13}`} stroke={shade(S, 0.2)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7 * crease} />
    );
  }
  g.push(
    <g key="st" clipPath={`url(#${skId})`}>
      {creaseNode}
      {drawStache(c, stX, 25, sL, sR, st)}
    </g>,
  );
  // gözyaşı: kapaktan yanağa iz + damla
  if (e.tears) {
    const tx = leftX - 4;
    g.push(
      <g key="tr" opacity={e.tearO}>
        <path d={D`M ${tx + 2} 12 C ${tx - 1} 18 ${tx - 3} 24 ${tx - 4} 30`} stroke="#CDEBFA" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55} />
        <path d={D`M ${tx - 4} 24 C ${tx - 8} 32 ${tx - 8} 38 ${tx - 4} 41 C ${tx} 38 ${tx} 32 ${tx - 4} 24 Z`} fill="#BFE3F7" opacity={0.95} />
        <circle cx={tx - 4.8} cy={37} r={1.4} fill="#FFFFFF" />
      </g>,
    );
  }
  // ter damlası (endişe): uzak şakakta
  if (e.sweat) {
    const sx = X(sgn * 40);
    g.push(
      <g key="sw" opacity={e.sweatO} transform={`translate(${r1(sx)} -52)`}>
        <path d={D`M 0 -11 C -6 -2 -8 4 -6 8 C -4 12 4 12 6 8 C 8 4 6 -2 0 -11 Z`} fill="#BFE3F7" />
        <path d={D`M 2 -1 C 4 2 4 5 3 7`} stroke="#FFFFFF" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.9} />
      </g>,
    );
  }
  return g;
};

const drawEar = (c: Ctx, ex: number, side: -1 | 1, vis: number) => {
  // side: -1 sol kulak (başın solunda), 1 sağ
  const s = side;
  const w = 15 * vis;
  const d = D`M ${ex - s * 4} -14 C ${ex + s * w * 0.6} -22 ${ex + s * w * 1.15} -6 ${ex + s * w} 10 C ${ex + s * w * 0.9} 24 ${ex + s * w * 0.3} 30 ${ex - s * 4} 24 Z`;
  return (
    <g>
      {surf(c, d, C.skin, {
        shadow: D`M ${ex - s * 4} -8 C ${ex + s * w * 0.5} -12 ${ex + s * w * 0.75} 0 ${ex + s * w * 0.6} 12 C ${ex + s * w * 0.4} 20 ${ex} 20 ${ex - s * 4} 16 Z`,
        rimK: 0.8,
      })}
      <path d={D`M ${ex + s * w * 0.25} -4 C ${ex + s * w * 0.7} -6 ${ex + s * w * 0.7} 8 ${ex + s * w * 0.35} 12`} stroke={shade(C.skin, 0.26)} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

const drawNose = (c: Ctx, nx: number, t: number) => {
  const S = C.skin;
  const at = Math.abs(t);
  const sg = t >= 0 ? 1 : -1;
  // köprü gölgesi (sol taraf)
  const bridge = D`M ${nx - 4 - t * 4} -14 C ${nx - 7 - t * 4} -2 ${nx - 11} 8 ${nx - 13} 16 L ${nx - 6} 14 C ${nx - 4} 6 ${nx - 2 - t * 3} -4 ${nx - 1 - t * 3} -14 Z`;
  const ball = D`M ${nx - 13} 17 C ${nx - 16} 6 ${nx - 6} 0 ${nx + 2 + sg * at * 4} 2 C ${nx + 12 + sg * at * 6} 4 ${nx + 16 + sg * at * 5} 14 ${nx + 12 + sg * at * 3} 22 C ${nx + 8} 28 ${nx - 8} 28 ${nx - 13} 17 Z`;
  return (
    <g>
      <path d={bridge} fill={shade(S, 0.2)} opacity={0.8} />
      <path d={D`M ${nx - 16} 24 C ${nx - 8} 32 ${nx + 10} 32 ${nx + 16} 24 L ${nx + 14} 30 C ${nx + 4} 36 ${nx - 8} 36 ${nx - 16} 30 Z`} fill={shade(S, 0.22)} opacity={0.6} />
      <path d={D`M ${nx + 1 - t * 2} -12 C ${nx + 2} -4 ${nx + 4} 2 ${nx + 5} 6`} stroke={tint(S, 0.25)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.7} />
      {surf(c, ball, '#C27A56', {
        shadow: D`M ${nx - 20} 16 C ${nx - 12} 22 ${nx + 6} 26 ${nx + 20} 18 L ${nx + 20} 34 L ${nx - 20} 34 Z`,
        light: D`M ${nx + 2} 6 C ${nx + 8} 5 ${nx + 11} 9 ${nx + 10} 12 C ${nx + 6} 12 ${nx + 2} 10 ${nx + 2} 6 Z`,
        lightColor: tint(S, 0.32),
        rimK: 0.6,
      })}
      <path d={D`M ${nx - 9} 21 Q ${nx - 6} 18 ${nx - 2} 21 M ${nx + 4} 21 Q ${nx + 7} 18.5 ${nx + 10} 21`} stroke={shade(S, 0.32)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

/** Sivrilen saç tutamı: ortada w genişlik, uçlarda 0 (iki kuadratik yaprak) */
const strand = (x: number, y: number, ln: number, ang: number, w: number) => {
  const u = rotV({x: 1, y: 0}, ang);
  const n = perp(u);
  const e = add({x, y}, mul(u, ln));
  const m = add({x, y}, mul(u, ln * 0.45));
  return `M ${pt({x, y})} Q ${pt(add(m, mul(n, w)))} ${pt(e)} Q ${pt(sub(m, mul(n, w * 0.6)))} ${pt({x, y})} Z `;
};

const drawHairFront = (c: Ctx, fx: number, X: (x: number) => number) => {
  const h = fx * 0.5;
  // dış silüet: tepede tutam kıvrımları, şakaklarda birer tutam çentiği; favoriler kafatası kenarına yapışarak sivrilir
  const outer = D`M ${X(-65)} 10 C ${X(-69)} -8 ${X(-70)} -28 ${X(-68)} -40 Q ${X(-72)} -54 ${X(-62)} -62 Q ${X(-62)} -72 ${X(-50)} -79 C ${X(-44)} -86 ${X(-38)} -91 ${X(-31)} -94 Q ${X(-24)} -99 ${X(-16)} -96 Q ${X(-8)} -103 ${X(1)} -97 Q ${X(10)} -103 ${X(19)} -96 Q ${X(27)} -100 ${X(32)} -94 C ${X(44)} -90 ${X(52)} -84 ${X(58)} -76 Q ${X(67)} -71 ${X(64)} -62 Q ${X(72)} -52 ${X(69)} -40 C ${X(70)} -22 ${X(68)} -4 ${X(65)} 10 C ${X(65)} 15 ${X(61.5)} 16 ${X(60)} 11 C ${X(60.5)} -4 ${X(59.5)} -22 ${X(55)} -34 C ${X(50 + h * 0.2)} -50 ${X(46 + h * 0.4)} -62 ${X(38 + h * 0.6)} -70 C ${30 + h} -70 ${22 + h} -64 ${12 + h} -59 C ${4 + h} -55 ${-4 + h} -55 ${-12 + h} -59 C ${-22 + h} -64 ${X(-30 + h * 0.6)} -70 ${X(-38 + h * 0.4)} -70 C ${X(-48)} -62 ${X(-54)} -48 ${X(-57)} -32 C ${X(-59.5)} -18 ${X(-60.5)} -4 ${X(-60)} 11 C ${X(-61.5)} 16 ${X(-65)} 15 ${X(-65)} 10 Z`;
  const shadow = D`M -80 -110 L ${X(-40)} -110 C ${X(-54)} -90 ${X(-60)} -60 ${X(-56)} -30 C ${X(-54)} -10 ${X(-52)} 0 ${X(-50)} 20 L -80 20 Z M -80 -2 L 80 -2 L 80 30 L -80 30 Z`;
  // tuz kilidi yalnızca ışık (sağ) tarafında
  // 3/4'te sağ taraf uzak yanaksa kilit kısalır (göz hizasına inmez)
  const farR = fx > 4;
  const saltEnd = farR ? -18 : 6;
  const salt = D`M ${X(67)} ${saltEnd} C ${X(70)} ${saltEnd - 14} ${X(68)} -32 ${X(63)} -46 C ${X(60)} -32 ${X(60)} ${saltEnd - 10} ${X(61)} ${saltEnd + 2} Z`;
  // biber alt katı: arka/alt kenar boyunca koyu
  const pepper = D`M -90 18 L -90 -60 L ${X(-66)} -60 C ${X(-62)} -40 ${X(-58)} -18 ${X(-56)} 18 Z M ${X(52)} 2 C ${X(60)} 4 ${X(68)} 2 ${X(74)} -2 L ${X(74)} 22 L ${X(52)} 22 Z`;
  // tuz tutamları ışık (sağ/üst) tarafında kümelenir; koyu teller gölge tarafında
  const saltStrands =
    strand(X(6), -93, 24, -4, 3.2) + strand(X(16), -89, 18, 10, 2.8) + strand(X(30), -89, 20, 32, 3) + strand(X(44), -81, 16, 52, 2.6) + strand(X(-12), -92, 14, -14, 2.4) + strand(X(56), -56, 22, 82, 2.8) + strand(X(62), -36, 18, 94, 2.4) + strand(X(-4), -84, 16, 8, 2.2);
  const darkStrands = strand(X(-48), -72, 22, -62, 2.8) + strand(X(-62), -38, 18, -96, 2.6) + strand(X(-34), -86, 12, -30, 2.4) + strand(X(-22), -80, 14, -20, 2.2) + strand(X(22), -78, 12, 24, 1.8);
  return (
    <g>
      {surf(c, outer, C.hair, {
        shadow,
        light: salt,
        lightColor: C.hairSalt,
        extra: (
          <>
            <path d={pepper} fill={C.hairDark} opacity={0.35} />
            <path d={D`M ${X(6)} -96 C ${X(30)} -96 ${X(52)} -87 ${X(62)} -67 C ${X(64)} -59 ${X(60)} -57 ${X(56)} -63 C ${X(46)} -79 ${X(28)} -87 ${X(6)} -89 Z`} fill={tint(C.hair, 0.22)} opacity={0.8} />
            <path d={saltStrands} fill={C.hairSalt} opacity={0.85} />
            <path d={darkStrands} fill={C.hairDark} opacity={0.6} />
          </>
        ),
      })}
      {/* favori (yalnızca yakın yanakta; uzak yanakta göz köşesine yapışık açık leke yapmasın) */}
      {fx >= -4 ? <path d={D`M ${X(-61)} 0 C ${X(-61)} 6 ${X(-61)} 12 ${X(-60)} 16 C ${X(-59)} 18 ${X(-57)} 17 ${X(-57.5)} 14 C ${X(-58)} 10 ${X(-58)} 5 ${X(-58)} 0 Z`} fill={C.hairSalt} opacity={0.75} /> : null}
      {fx <= 4 ? <path d={D`M ${X(61)} 0 C ${X(61)} 6 ${X(61)} 12 ${X(60)} 16 C ${X(59)} 18 ${X(57)} 17 ${X(57.5)} 14 C ${X(58)} 10 ${X(58)} 5 ${X(58)} 0 Z`} fill={C.hairSalt} opacity={0.75} /> : null}
    </g>
  );
};

// ---------------------------------------------------------------- kafa (arkadan)
/** Arkadan kulak: kepçenin arka yüzü (iç kıvrım yok), bağlantı tarafı koyu */
const drawEarBack = (c: Ctx, ex: number, side: -1 | 1) => {
  const s = side;
  const w = 15;
  const d = D`M ${ex - s * 4} -14 C ${ex + s * w * 0.6} -22 ${ex + s * w * 1.15} -6 ${ex + s * w} 10 C ${ex + s * w * 0.9} 24 ${ex + s * w * 0.3} 30 ${ex - s * 4} 24 Z`;
  return surf(c, d, shade(C.skin, 0.1), {
    shadow: D`M ${ex - s * 10} -30 L ${ex + s * w * 0.35} -30 C ${ex + s * w * 0.5} -10 ${ex + s * w * 0.5} 12 ${ex + s * w * 0.3} 34 L ${ex - s * 10} 34 Z`,
    shadowColor: shade(C.skin, 0.26),
    light: D`M ${ex + s * w * 0.55} -16 C ${ex + s * w * 1.2} -8 ${ex + s * w * 1.1} 12 ${ex + s * w * 0.8} 22 C ${ex + s * w * 0.95} 10 ${ex + s * w * 0.95} -6 ${ex + s * w * 0.55} -16 Z`,
    lightColor: C.skin,
    rimK: 0.8,
  });
};

const drawHeadBack = (c: Ctx, t: number) => {
  // t > 0: baş hafif sağa dönük. Kısa saç ensede yumuşak bir uçla biter; altta ense derisi → boyna geçiş (yakanın altına girer).
  const S = C.skin;
  const skull = D`M 0 -86 C 40 -86 62 -60 62 -24 C 63 4 61 24 58 40 C 54 62 46 78 38 98 L -38 98 C -46 78 -54 62 -58 40 C -61 24 -63 4 -62 -24 C -62 -60 -40 -86 0 -86 Z`;
  const hair = D`M -66 8 C -70 -10 -71 -30 -69 -44 Q -73 -58 -60 -66 Q -60 -76 -48 -82 C -42 -88 -36 -92 -30 -95 Q -22 -100 -14 -98 Q -6 -104 2 -98 Q 10 -103 18 -97 Q 26 -99 32 -94 C 40 -90 46 -86 50 -82 Q 62 -76 61 -66 Q 72 -58 69 -44 C 71 -30 70 -10 66 8 C 64 26 60 38 54 46 Q 48 52 42 49 Q 36 56 28 53 Q 20 60 12 57 Q 6 64 0 62 Q -6 64 -12 57 Q -20 60 -28 53 Q -36 56 -42 49 Q -48 52 -54 46 C -60 38 -64 26 -66 8 Z`;
  const g: React.ReactNode[] = [];
  // kır bıyığın uçları: her iki yanda yanakların arkasından taşar (stilize "cheat"); dönük taraftaki uç daha büyük
  const sTurn = t > 0 ? -1 : 1;
  [-1, 1].forEach((s) => {
    const kk = s === sTurn ? 1 + Math.abs(t) : 1;
    const tip = D`M ${s * 52} 26 C ${s * 64} 25 ${s * 75} 31 ${s * 78} 42 C ${s * 70} 45 ${s * 60} 41 ${s * 52} 36 Z`;
    g.push(
      <g key={'tip' + s} transform={`translate(${s * 52} 31) scale(${r1(kk)}) translate(${-s * 52} -31)`}>
        {surf(c, tip, C.stache, {shadow: D`M ${s * 40} 38 L ${s * 95} 37 L ${s * 95} 55 L ${s * 40} 55 Z`, light: D`M ${s * 58} 27 C ${s * 66} 27 ${s * 72} 30 ${s * 75} 35 C ${s * 68} 32 ${s * 62} 31 ${s * 58} 30 Z`, rimK: 0.7})}
      </g>,
    );
  });
  g.push(
    <g key="sk">
      {surf(c, skull, S, {
        shadow: D`M -90 -100 L -30 -100 C -50 -40 -40 20 -16 110 L -90 110 Z`,
        extra: <path d={D`M -60 40 Q 0 74 60 40 L 60 58 Q 0 90 -60 58 Z`} fill={shade(S, 0.14)} opacity={0.55} />,
      })}
    </g>,
  );
  g.push(<g key="el">{drawEarBack(c, -61, -1)}</g>, <g key="er">{drawEarBack(c, 61, 1)}</g>);
  const saltStrands = strand(-18, -89, 22, 70, 3) + strand(14, -87, 24, 100, 3.2) + strand(34, -71, 20, 112, 2.8) + strand(48, -40, 22, 98, 2.6) + strand(-2, -60, 20, 92, 2.6) + strand(26, -30, 18, 96, 2.4) + strand(10, 0, 18, 96, 2.4) + strand(40, 8, 16, 100, 2.2);
  const darkStrands = strand(-44, -60, 22, 80, 2.8) + strand(-52, -20, 20, 88, 2.6) + strand(-26, -26, 16, 90, 2.4) + strand(-12, 10, 18, 92, 2.4) + strand(-36, 14, 16, 86, 2.2);
  g.push(
    <g key="hr">
      {surf(c, hair, C.hair, {
        shadow: D`M -90 -110 L -30 -110 C -46 -60 -44 0 -20 80 L -90 80 Z`,
        light: D`M -30 -89 C -14 -96 14 -96 30 -89 C 14 -85 -14 -85 -30 -89 Z`,
        lightColor: C.hairSalt,
        extra: (
          <>
            {/* biber alt katı: ense ve alt kenar koyu */}
            <path d={D`M -70 10 Q 0 34 70 10 L 70 70 L -70 70 Z`} fill={C.hairDark} opacity={0.35} />
            <path d={strand(-62, -12, 26, 88, 2.8) + strand(-58, 2, 18, 80, 2.4) + strand(62, -16, 28, 92, 3) + strand(57, 0, 20, 100, 2.4)} fill={C.hairSalt} opacity={0.75} />
            <path d={saltStrands} fill={C.hairSalt} opacity={0.85} />
            <path d={darkStrands} fill={C.hairDark} opacity={0.55} />
          </>
        ),
      })}
    </g>,
  );
  return g;
};

// ---------------------------------------------------------------- eller
type HandKind = 'relax' | 'open' | 'point' | 'grip' | 'palmup';
type HandPart = 'all' | 'body' | 'thumb'; // klasörü kavrarken başparmak ile parmaklar arasına kapak girer
const HAND_S = 1.36; // açıklayıcı karakter: eller hafif iri
const drawHand = (c: Ctx, at: P2, rot: number, kind: HandKind, mirror: boolean, part: HandPart = 'all') => {
  // yerel: bilek (0,0), parmaklar +y yönünde; başparmak -x tarafında (mirror ile çevrilir)
  const S = C.skin;
  let palm: string;
  let thumb: string;
  let index = ''; // ayrı işaret parmağı (relax/grip)
  let knuckle = '';
  let lines = '';
  switch (kind) {
    case 'open':
      palm = D`M -16 0 C -18 18 -18 40 -14 52 C -10 61 6 63 12 55 C 18 45 18 18 16 0 Z`;
      thumb = D`M -14 6 C -28 12 -34 24 -31 31 C -27 36 -19 30 -12 23 Z`;
      lines = D`M -6 40 L -7 58 M 2 41 L 2 60 M 9 40 L 10 56`;
      break;
    case 'palmup':
      palm = D`M -16 0 C -18 16 -18 34 -14 46 C -10 55 6 57 12 49 C 18 40 18 16 16 0 Z`;
      thumb = D`M -14 6 C -26 10 -32 20 -30 27 C -26 32 -18 26 -12 20 Z`;
      lines = D`M -8 36 L -8 50 M 1 37 L 1 53 M 9 36 L 9 48 M -8 18 Q 0 24 10 18`;
      break;
    case 'point':
      palm = D`M -15 0 C -17 12 -16 26 -10 33 C -2 39 10 37 14 29 C 17 20 17 10 15 0 Z M 2 26 C 2 46 3 64 6 71 C 9 76 15 74 15 68 C 15 54 14 40 14 26 Z`;
      thumb = D`M -13 8 C -22 13 -21 25 -14 28 C -8 30 -6 22 -8 16 Z`;
      lines = D`M -12 28 Q -6 32 0 30`;
      break;
    case 'grip':
      // tek parça organik siluet: el sırtı + uçta dört parmak boğumu (kapağın önünde); başparmak ayrı, kapağın arkasında
      palm = D`M -14 0 C -16 10 -16 21 -15 29 Q -15.5 36 -11.5 36.5 Q -8 37 -7.5 33 Q -7 38.5 -3.5 38.5 Q 0 38.5 0 34 Q 0.5 38.5 4 38 Q 7.5 37.5 7.5 33 Q 8.5 36.5 11.5 35.5 Q 15 34 15 28 C 16.5 19 16.5 9 15 0 Z`;
      thumb = D`M -9 2 C -16 2 -20 8 -21 16 C -22 23 -21 29 -17 30 C -13 31 -12 25 -11 19 C -10 13 -7 8 -9 2 Z`;
      knuckle = D`M -3 24.5 Q 4 22 12 24.5 Q 4 25.6 -3 24.5 Z`;
      lines = D`M -12 24 Q 0 20.5 14 23.5 M -7.5 29 L -7.5 33 M 0 30 L 0 34 M 7.5 29 L 7.5 33`;
      break;
    default:
      // dinlenme: eklem tümsekli yumruk sırtı + ayrı işaret parmağı + başparmak işaret parmağına biner
      palm = D`M -13 0 C -15 14 -15 28 -11 38 C -9 44 -5 46 -2 44 Q 2 48 6 44 Q 11 45 13 38 C 17 30 17 14 15 0 Z`;
      index = D`M -17 24 C -20 34 -17 45 -10 47 C -5 48 -4 41 -6 34 C -7 29 -11 24 -17 24 Z`;
      knuckle = D`M -16 30 Q -13 27 -9 30 Q -13 29 -16 30 Z`;
      thumb = D`M -14 6 C -24 12 -25 26 -18 33 C -14 36 -10 33 -10 27 C -10 20 -11 14 -10 10 Z`;
      lines = D`M -1 34 Q 0 40 -2 44 M 6 33 Q 8 39 6 44`;
  }
  const mir = mirror ? -1 : 1;
  const effRot = rot; // rim kompanzasyonu için
  const showBody = part !== 'thumb';
  const showThumb = part !== 'body';
  const thumbNode = () =>
    surf(c, thumb, S, {
      shadow: index ? D`M -40 20 C -30 28 -20 30 -8 26 L -8 44 L -40 44 Z` : D`M -40 18 L 0 18 L 0 40 L -40 40 Z`,
      light: D`M -24 6 C -20 3 -14 3 -12 5 C -16 6 -20 8 -24 12 Z`,
      lightColor: tint(S, 0.08),
      rot: effRot,
      rimK: 0.6,
    });
  return (
    <g key={nid(c, 'h')} transform={`translate(${r1(at.x)} ${r1(at.y)}) rotate(${r1(rot)}) scale(${mir * HAND_S} ${HAND_S})`}>
      {showThumb && kind === 'grip' ? thumbNode() : null}
      {showBody
        ? surf(c, palm, S, {
            shadow: kind === 'grip' ? D`M -30 -10 L -6 -10 C -9 8 -9 22 -7 30 C -6 36 -2 40 2 46 L -30 46 Z` : D`M -30 -10 L -4 -10 C -6 10 -6 30 -2 70 L -30 70 Z`,
            rot: effRot,
            rimK: 0.75,
          })
        : null}
      {showBody && kind === 'grip' && knuckle ? <path d={knuckle} fill={tint(S, 0.1)} opacity={0.9} /> : null}
      {showBody ? <path d={lines} stroke={shade(S, 0.22)} strokeWidth={1.7} fill="none" strokeLinecap="round" opacity={0.75} /> : null}
      {showBody && index
        ? surf(c, index, S, {
            // işaret parmağı ten renginde; yalnızca alt yüzü gölgeli
            shadow: kind === 'grip' ? D`M -30 30 C -20 34 -10 36 0 31 L 0 60 L -30 60 Z` : D`M -30 34 C -20 40 -10 42 0 36 L 0 60 L -30 60 Z`,
            rot: effRot,
            rimK: 0.6,
            extra: knuckle ? <path d={knuckle} fill={tint(S, 0.06)} /> : undefined,
          })
        : null}
      {showThumb && kind !== 'grip' ? thumbNode() : null}
    </g>
  );
};

// ---------------------------------------------------------------- kollar
type ArmDef = {s: P2; e: P2; w: P2; hand: HandKind; handRot?: number; mirror: boolean; k?: number /* kalınlık çarpanı (uzak kol 0.9) */};
const limbPath = (s: P2, e: P2, w: P2, ws: number, we: number, ww: number) => {
  const u1 = norm(sub(e, s));
  const u2 = norm(sub(w, e));
  const n1 = perp(u1);
  const n2 = perp(u2);
  const ne = norm(add(n1, n2));
  const cosh = Math.max(0.55, dot(ne, n1));
  const weA = we / cosh;
  const a1 = add(s, mul(n1, ws));
  const b1 = add(e, mul(ne, weA));
  const c1 = add(w, mul(n2, ww));
  const a2 = sub(s, mul(n1, ws));
  const b2 = sub(e, mul(ne, weA));
  const c2 = sub(w, mul(n2, ww));
  const r = Math.min(20, len(sub(e, s)) * 0.3, len(sub(w, e)) * 0.3);
  const m1 = mul(add(s, e), 0.5);
  const m2 = mul(add(e, w), 0.5);
  const bu = (ws + we) / 2 + 5; // üst kol (pazı) şişkinliği
  const bf = (we + ww) / 2 + 1.5; // ön kol manşete doğru incelir
  const d = `M ${pt(a1)} Q ${pt(add(m1, mul(n1, bu)))} ${pt(sub(b1, mul(u1, r)))} Q ${pt(b1)} ${pt(add(b1, mul(u2, r)))} Q ${pt(add(m2, mul(n2, bf)))} ${pt(c1)} A ${r1(ww)} ${r1(ww)} 0 0 0 ${pt(c2)} Q ${pt(sub(m2, mul(n2, bf)))} ${pt(add(b2, mul(u2, r)))} Q ${pt(b2)} ${pt(sub(b2, mul(u1, r)))} Q ${pt(sub(m1, mul(n1, bu)))} ${pt(a2)} A ${r1(ws)} ${r1(ws)} 0 0 0 ${pt(a1)} Z`;
  // cel gölge şeridi (ışıktan uzak taraf)
  const sd = dot(n1, LIGHT) < 0 ? 1 : -1;
  const sd2 = dot(n2, LIGHT) < 0 ? 1 : -1;
  const o1 = add(sub(s, mul(u1, 40)), mul(n1, sd * (ws + 8)));
  const oe = add(e, mul(ne, sd * (weA + 8)));
  const o2 = add(add(w, mul(u2, ww + 6)), mul(n2, sd2 * (ww + 8)));
  const i2 = add(add(w, mul(u2, ww + 6)), mul(n2, sd2 * ww * 0.15));
  const ie = add(e, mul(ne, sd * weA * 0.15));
  const i1 = add(sub(s, mul(u1, 40)), mul(n1, sd * ws * 0.15));
  // terminatör (iç kenar) eğri: pazı şişkinliğini izler, dirsekte yuvarlanır → düz poligon kenarı yok
  const rr = Math.min(16, len(sub(e, s)) * 0.3, len(sub(w, e)) * 0.3);
  const ieA = add(ie, mul(u2, rr));
  const ieB = sub(ie, mul(u1, rr));
  const tc2 = add(mul(add(i2, ieA), 0.5), mul(n2, sd2 * 3));
  const tc1 = add(mul(add(ieB, i1), 0.5), mul(n1, sd * 4));
  const oc1 = add(mul(add(o1, oe), 0.5), mul(n1, sd * 4));
  const oc2 = add(mul(add(oe, o2), 0.5), mul(n2, sd2 * 3));
  const sh = `M ${pt(o1)} Q ${pt(oc1)} ${pt(oe)} Q ${pt(oc2)} ${pt(o2)} L ${pt(i2)} Q ${pt(tc2)} ${pt(ieA)} Q ${pt(ie)} ${pt(ieB)} Q ${pt(tc1)} ${pt(i1)} Z`;
  return {d, sh, u2, n2, ne, sd};
};

const ARM_W = [26, 22, 18] as const; // omuz · dirsek · bilek yarı genişliği (uzak kol ×0.9)
const armOutline = (a: ArmDef) => limbPath(a.s, a.e, a.w, ARM_W[0] * (a.k ?? 1), ARM_W[1] * (a.k ?? 1), ARM_W[2] * (a.k ?? 1)).d;
const handPose = (a: ArmDef) => {
  const u2 = norm(sub(a.w, a.e));
  return {at: sub(a.w, mul(u2, 2)), rot: deg(Math.atan2(u2.y, u2.x)) - 90 + (a.handRot ?? 0)};
};
const drawArm = (c: Ctx, a: ArmDef, opt: {noHand?: boolean; handPart?: HandPart} = {}) => {
  const k = a.k ?? 1;
  const {d, sh, u2} = limbPath(a.s, a.e, a.w, ARM_W[0] * k, ARM_W[1] * k, ARM_W[2] * k);
  const n2 = perp(u2);
  // kırışıklar (dirsek)
  const fold1 = add(a.e, mul(u2, 14));
  const crease = `M ${pt(add(fold1, mul(n2, -10)))} Q ${pt(add(add(fold1, mul(u2, 5)), mul(n2, 0)))} ${pt(add(fold1, mul(n2, 9)))}`;
  const hp = handPose(a);
  // manşet: elin bilek kısmını örter (el önce çizilir), en az el genişliğinde → basamak kalmaz
  const cr = Math.max(20.5, ARM_W[2] + 2.5) * k;
  const cuffS = sub(a.w, mul(u2, 16));
  const cuffE = add(hp.at, mul(u2, 4));
  const cuffD = `M ${pt(add(cuffS, mul(n2, cr - 1)))} L ${pt(add(cuffE, mul(n2, cr)))} A ${r1(cr)} ${r1(6)} ${r1(deg(Math.atan2(n2.y, n2.x)))} 0 0 ${pt(sub(cuffE, mul(n2, cr)))} L ${pt(sub(cuffS, mul(n2, cr - 1)))} Z`;
  return (
    <g key={nid(c, 'a')}>
      {surf(c, d, C.shirt, {
        shadow: sh,
        extra: <path d={crease} stroke={shade(C.shirt, 0.2)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7} />,
      })}
      {opt.noHand ? null : drawHand(c, hp.at, hp.rot, a.hand, a.mirror, opt.handPart ?? 'all')}
      {surf(c, cuffD, tint(C.shirt, 0.15), {shadow: sh, rimK: 0.8, extra: <path d={`M ${pt(add(cuffE, mul(n2, cr - 2)))} L ${pt(sub(cuffE, mul(n2, cr - 2)))}`} stroke={shade(C.shirt, 0.1)} strokeWidth={2} opacity={0.6} />})}
    </g>
  );
};

// ---------------------------------------------------------------- klasör
const drawFolderClosed = (c: Ctx, cx: number, cy: number, rot: number, w = 112, h = 150, armShadow?: {d: string; dx: number; dy: number}) => {
  const hw = w / 2;
  const hh = h / 2;
  const cover = D`M ${-hw + 7} ${-hh} H ${hw - 7} Q ${hw} ${-hh} ${hw} ${-hh + 7} V ${hh - 7} Q ${hw} ${hh} ${hw - 7} ${hh} H ${-hw + 7} Q ${-hw} ${hh} ${-hw} ${hh - 7} V ${-hh + 7} Q ${-hw} ${-hh} ${-hw + 7} ${-hh} Z`;
  return (
    <g key={nid(c, 'f')} transform={`translate(${r1(cx)} ${r1(cy)}) rotate(${r1(rot)})`}>
      <path d={D`M ${-hw + 8} ${-hh + 4} H ${hw + 3} V ${hh - 5} H ${-hw + 8} Z`} fill={C.paper} />
      <path d={D`M ${hw - 2} ${-hh + 10} H ${hw + 3} M ${hw - 2} ${-hh + 22} H ${hw + 3}`} stroke={shade(C.paper, 0.15)} strokeWidth={1.5} />
      {surf(c, cover, C.folder, {
        shadow: D`M ${-hw - 4} ${-hh - 4} H ${-hw + 14} V ${hh + 4} H ${-hw - 4} Z M ${-hw} ${hh - 14} H ${hw + 4} V ${hh + 4} H ${-hw} Z`,
        light: D`M ${-hw + 22} ${-hh} H ${hw} V ${-hh + 10} Q ${0} ${-hh + 16} ${-hw + 22} ${-hh + 10} Z`,
        rot,
        extra: (
          <>
            <path d={D`M ${-hw + 14} ${-hh} V ${hh}`} stroke={shade(C.folder, 0.3)} strokeWidth={2} />
            <path d={D`M ${hw - 20} ${-hh} L ${hw} ${-hh + 20} M ${hw - 20} ${hh} L ${hw} ${hh - 20}`} stroke={shade(C.folder, 0.35)} strokeWidth={6} strokeLinecap="round" />
            {armShadow ? (
              // kolun klasöre düşen gölgesi (ebeveyn koordinatında verilir → ters dönüşüm)
              <g transform={`rotate(${r1(-rot)}) translate(${r1(armShadow.dx - cx)} ${r1(armShadow.dy - cy)})`}>
                <path d={armShadow.d} fill={shade(C.folder, 0.25)} />
              </g>
            ) : null}
          </>
        ),
      })}
      <path d={D`M ${-hw + 30} ${-hh + 26} H ${hw - 18} V ${-hh + 52} H ${-hw + 30} Z`} fill={C.paper} />
      <path d={D`M ${-hw + 36} ${-hh + 34} H ${hw - 26} M ${-hw + 36} ${-hh + 44} H ${hw - 40}`} stroke="#8D96A3" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
};

/** Sayfa kenarını önden kavrayan başparmak (klasör koordinatında; dir: +1 sağa, -1 sola uzanır) */
const drawThumbOver = (c: Ctx, x: number, y: number, dir: 1 | -1, ang: number) => {
  const S = C.skin;
  const d = D`M -4 -9 C 8 -11 20 -9 27 -4 C 31 -1 31 5 27 7 C 20 10 8 10 -4 10 Z`;
  return (
    <g key={nid(c, 'tb')} transform={`translate(${r1(x)} ${r1(y)}) scale(${dir} 1) rotate(${r1(ang)})`}>
      <path d={D`M -2 10 C 8 12 20 12 28 9 L 28 13 C 18 15 6 15 -2 14 Z`} fill={shade(C.paper, 0.25)} opacity={0.5} />
      {surf(c, d, S, {
        shadow: D`M -10 3 C 6 5 18 5 34 2 L 34 20 L -10 20 Z`,
        light: D`M 17 -6 C 22 -6 26 -4 27 -1 C 23 -2 20 -2 17 -3 Z`,
        lightColor: tint(S, 0.18),
        rimK: 0.6,
      })}
      <path d={D`M 6 -1 Q 9 1 6 4`} stroke={shade(S, 0.24)} strokeWidth={1.5} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

const drawFolderOpen = (c: Ctx, cx: number, cy: number, rot: number, thumbs?: {l: number; r: number}) => {
  const W = 104; // tek panel genişliği
  const H = 140;
  const back = D`M ${-W - 4} ${-H / 2 - 2} Q ${0} ${-H / 2 + 6} ${W + 4} ${-H / 2 - 2} L ${W + 6} ${H / 2 + 4} Q 0 ${H / 2 + 10} ${-W - 6} ${H / 2 + 4} Z`;
  const pageL = D`M ${-W} ${-H / 2 + 4} Q ${-W / 2} ${-H / 2 - 2} -2 ${-H / 2 + 8} L -2 ${H / 2 + 4} Q ${-W / 2} ${H / 2 - 4} ${-W} ${H / 2} Z`;
  const pageR = D`M 2 ${-H / 2 + 8} Q ${W / 2} ${-H / 2 - 2} ${W} ${-H / 2 + 4} L ${W} ${H / 2} Q ${W / 2} ${H / 2 - 4} 2 ${H / 2 + 4} Z`;
  const linesL = D`M ${-W + 14} ${-H / 2 + 22} H -22 M ${-W + 14} ${-H / 2 + 38} H -14 M ${-W + 14} ${-H / 2 + 52} H -18 M ${-W + 14} ${-H / 2 + 66} H -30 M ${-W + 14} ${-H / 2 + 80} H -16 M ${-W + 14} ${-H / 2 + 94} H -26`;
  const linesR = D`M 30 ${-H / 2 + 26} H ${W - 14} M 30 ${-H / 2 + 50} H ${W - 22} M 30 ${-H / 2 + 74} H ${W - 16}`;
  const checks = D`M 14 ${-H / 2 + 24} l 4 4 l 7 -9 M 14 ${-H / 2 + 48} l 4 4 l 7 -9 M 14 ${-H / 2 + 72} l 4 4 l 7 -9`;
  return (
    <g key={nid(c, 'fo')} transform={`translate(${r1(cx)} ${r1(cy)}) rotate(${r1(rot)})`}>
      {surf(c, back, C.folder, {shadow: D`M -200 ${H / 2 - 4} H 200 V 200 H -200 Z`, rot})}
      {surf(c, pageL, C.paper, {shadow: D`M -18 -100 H 0 V 100 H -18 Z`, shadowColor: shade(C.paper, 0.1), rot, rimK: 0.6, extra: <path d={linesL} stroke="#9AA3AF" strokeWidth={3} strokeLinecap="round" />})}
      {surf(c, pageR, C.paper, {shadow: D`M 0 -100 H 14 V 100 H 0 Z`, shadowColor: shade(C.paper, 0.08), rot, rimK: 0.6, extra: <path d={linesR} stroke="#9AA3AF" strokeWidth={3} strokeLinecap="round" />})}
      <path d={checks} stroke="#4CC38A" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={W - 30} cy={H / 2 - 26} r={14} fill="none" stroke="#E5534B" strokeWidth={3} opacity={0.8} />
      <path d={D`M ${W - 38} ${H / 2 - 26} H ${W - 22}`} stroke="#E5534B" strokeWidth={3} opacity={0.8} strokeLinecap="round" />
      {thumbs ? drawThumbOver(c, -W - 6, thumbs.l, 1, -12) : null}
      {thumbs ? drawThumbOver(c, W + 6, thumbs.r, -1, -14) : null}
    </g>
  );
};

/** Açık klasörün arkadan görünüşü: yalnızca mavi dış kapak (ortada sırt kıvrımı) */
const drawFolderBack = (c: Ctx, cx: number, cy: number, rot: number) => {
  const W = 128;
  const H = 146;
  const back = D`M ${-W} ${-H / 2 + 2} Q 0 ${-H / 2 - 6} ${W} ${-H / 2 + 2} L ${W + 2} ${H / 2 - 2} Q 0 ${H / 2 - 10} ${-W - 2} ${H / 2 - 2} Z`;
  return (
    <g key={nid(c, 'fk')} transform={`translate(${r1(cx)} ${r1(cy)}) rotate(${r1(rot)})`}>
      {surf(c, back, C.folder, {
        shadow: D`M -200 -100 L ${-W + 18} -100 L ${-W + 18} 100 L -200 100 Z M -200 ${H / 2 - 16} H 200 V 200 H -200 Z`,
        light: D`M 4 ${-H / 2} H ${W} V ${-H / 2 + 8} Q ${W / 2} ${-H / 2 + 12} 4 ${-H / 2 + 8} Z`,
        rot,
        extra: <path d={D`M 0 ${-H / 2 - 4} L 0 ${H / 2}`} stroke={shade(C.folder, 0.25)} strokeWidth={4} />,
      })}
    </g>
  );
};

// ---------------------------------------------------------------- kol durumları (ayakta, yerel)
const CX = 22; // 3/4 gövde orta çizgi kayması (V yaka, pat, yaka uzak tarafa)
const BODY_SX = 1.07; // tıknaz gövde: yatay genişletme (baş hariç)
const LEG_SY = 0.93; // kısa bacak
const SHOE_S = 1.13;
const SH_L: P2 = {x: -94, y: -606};
const SH_R: P2 = {x: 66, y: -604}; // uzak omuz içeride (3/4)
const SH_BACK = 92; // arkadan simetrik omuzlar
type FolderState = 'tuck' | 'open' | 'none' | 'hug';
type ArmSet = {a: ArmDef; b: ArmDef; folder: FolderState; handsFront?: boolean; farBehind?: boolean};
const waveAngle = (frame: number, seed: number) => Math.sin((frame + seed * 5) * 0.32) * 14;
const armSet = (arms: Arms, back: boolean, frame: number, seed: number): ArmSet => {
  const sway = Math.sin((frame + seed * 7) / 26) * 1.2;
  // yakın kol: ön kol öne açılır, el klasörün alt kenarını kavrar
  const restA: ArmDef = {s: SH_L, e: {x: -124, y: -484}, w: {x: -72 + sway * 0.3, y: -414}, hand: 'grip', mirror: true, handRot: -50};
  // uzak kol: gövdenin arkasında, biraz ince; el yakın elle paralel değil
  const restB: ArmDef = {s: SH_R, e: {x: 104, y: -480}, w: {x: 100 - sway * 0.3, y: -362}, hand: 'relax', mirror: false, handRot: 12, k: 0.9};
  if (back) {
    // arkadan: a = izleyicinin solu (Hasan'ın sol kolu), klasör sağ kolun altında
    const sA = {x: -SH_BACK, y: -606};
    const sB = {x: SH_BACK, y: -606};
    const bA: ArmDef = {s: sA, e: {x: -116, y: -476}, w: {x: -108 + sway * 0.3, y: -350}, hand: 'relax', mirror: false, handRot: 4};
    const bB: ArmDef = {s: sB, e: {x: 118, y: -478}, w: {x: 102, y: -352}, hand: 'relax', mirror: true, handRot: -6};
    if (arms === 'point') return {a: {s: sA, e: {x: -196, y: -566}, w: {x: -306, y: -618}, hand: 'point', mirror: true, handRot: 0}, b: bB, folder: 'tuck'};
    if (arms === 'wave') {
      const e = {x: -188, y: -556};
      const w = add(e, rotV({x: -20, y: -128}, waveAngle(frame, seed)));
      return {a: {s: sA, e, w, hand: 'open', mirror: false, handRot: -4}, b: bB, folder: 'tuck'};
    }
    if (arms === 'rest') return {a: bA, b: bB, folder: 'tuck'};
    // önde yapılan hareketler: eller gövdenin önünde (görünmez), pozu dirsekler anlatır
    const ey = arms === 'hands-mouth' ? -560 : -505;
    const ex = arms === 'hands-mouth' ? 118 : 132;
    const wy = arms === 'hands-mouth' ? -640 : -470;
    return {
      a: {s: sA, e: {x: -ex, y: ey}, w: {x: -66, y: wy}, hand: 'relax', mirror: false},
      b: {s: sB, e: {x: ex, y: ey}, w: {x: 66, y: wy}, hand: 'relax', mirror: true},
      folder: arms === 'hands-mouth' || arms === 'explain' ? 'tuck' : 'none',
      handsFront: true,
    };
  }
  switch (arms) {
    case 'point':
      return {a: restA, b: {s: SH_R, e: {x: 196, y: -556}, w: {x: 310, y: -610}, hand: 'point', mirror: false, handRot: 0}, folder: 'tuck'};
    case 'wave': {
      const e = {x: 186, y: -552};
      const w = add(e, rotV({x: 22, y: -128}, waveAngle(frame, seed)));
      return {a: restA, b: {s: SH_R, e, w, hand: 'open', mirror: true, handRot: 4}, folder: 'tuck'};
    }
    case 'explain':
      return {
        a: {s: SH_L, e: {x: -122, y: -478}, w: {x: -54, y: -428}, hand: 'palmup', mirror: true, handRot: -40},
        b: {s: SH_R, e: {x: 108, y: -480}, w: {x: 186, y: -434}, hand: 'palmup', mirror: false, handRot: -40},
        folder: 'tuck',
      };
    case 'hands-mouth':
      // yakın ön kol klasörü göğse bastırır; iki el ağızda
      return {
        a: {s: SH_L, e: {x: -104, y: -494}, w: {x: 4, y: -650}, hand: 'open', mirror: true, handRot: -6},
        b: {s: SH_R, e: {x: 100, y: -500}, w: {x: 58, y: -648}, hand: 'open', mirror: false, handRot: 6},
        folder: 'hug',
        handsFront: true,
      };
    case 'prop':
      return {
        a: {s: SH_L, e: {x: -124, y: -470}, w: {x: -72, y: -500}, hand: 'grip', mirror: true, handRot: 28},
        b: {s: SH_R, e: {x: 128, y: -476}, w: {x: 148, y: -516}, hand: 'grip', mirror: false, handRot: -122},
        folder: 'open',
        handsFront: true,
      };
    default:
      return {a: restA, b: restB, folder: 'tuck', farBehind: true};
  }
};
const FOLDER_OPEN = {x: 40, y: -532, rot: -5};
const FOLDER_TUCK = {x: -94, y: -492, rot: -13};
const FOLDER_HUG = {x: -16, y: -560, rot: -28};
// oturma: dirsekler bükük, eller kucaktaki klasörün üstünde buluşur
const SIT_REST_A: Pick<ArmDef, 'e' | 'w' | 'hand' | 'handRot'> = {e: {x: -134, y: -472}, w: {x: -46, y: -404}, hand: 'relax', handRot: -60};
const SIT_REST_B: Pick<ArmDef, 'e' | 'w' | 'hand' | 'handRot'> = {e: {x: 110, y: -478}, w: {x: 58, y: -400}, hand: 'relax', handRot: 40};

// ---------------------------------------------------------------- gövde (ayakta, önden 3/4)
const bez = (a: P2, b: P2, cc: P2, d: P2, t: number): P2 => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * cc.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * cc.y + t * t * t * d.y,
  };
};
const HEM_Y = -352; // ayakta yelek alt bandı (köşe)
const hemPts = (hemY: number): [P2, P2, P2, P2] => [
  {x: -108, y: hemY},
  {x: -40, y: hemY + 28},
  {x: 54, y: hemY + 32},
  {x: 104, y: hemY + 2},
];
/** Yelek ön silüeti: tıknaz — göbek hizasında şişkin, alt bant göbeğin altında hafif sarkık. Uzak kenar içeride (3/4). */
const vestFront = (hemY: number) => {
  const [h0, h1, h2, h3] = hemPts(hemY);
  const dn = (v: number) => -450 + (hemY + 450) * v; // yakın kenar: -450 → hem
  const dy = -488 - hemY; // uzak kenar: hem → -488
  return D`M ${CX - 40} -648 C ${CX - 70} -646 -100 -640 -112 -620 C -117 -606 -117 -590 -112 -572 C -109 -540 -113 -490 -113 -450 C -113 ${dn(0.35)} -110 ${dn(0.75)} ${h0.x} ${h0.y} C ${h1.x} ${h1.y} ${h2.x} ${h2.y} ${h3.x} ${h3.y} C 112 ${hemY + dy * 0.3} 114 ${hemY + dy * 0.72} 106 -488 C 100 -520 86 -552 82 -566 C 86 -584 86 -604 78 -622 C 72 -638 ${CX + 58} -650 ${CX + 40} -650 Z`;
};
const vestShadow = (hemY: number) =>
  D`M -140 -680 L ${CX - 52} -680 C ${CX - 66} -620 -70 -530 -68 -470 C -66 -430 -70 -380 -72 -300 L -140 -300 Z M -30 ${hemY - 10} C 30 ${hemY - 6} 84 ${hemY - 34} 116 ${hemY - 96} L 130 -300 L -30 -300 Z`;
const VEST_SH = vestShadow(HEM_Y);
const VEST_LI = D`M ${CX + 40} -646 C 62 -642 80 -626 82 -596 C 76 -612 64 -634 ${CX + 40} -646 Z`;
const VEST_BACK_SH = D`M -140 -680 L -60 -680 C -70 -580 -72 -480 -70 -320 L -140 -320 Z`;
const VEST_BACK_LI = D`M 20 -644 C 60 -644 100 -624 108 -584 C 82 -584 40 -604 20 -644 Z`;
const drawLegsFront = (c: Ctx) => {
  const T = C.trousers;
  // uzak bacak dış kenarı 8 px dar (perspektif)
  const trousers = D`M -98 -394 C -103 -320 -99 -250 -93 -180 C -89 -120 -88 -80 -88 -40 Q -55 -30 -20 -40 C -20 -100 -16 -200 ${CX - 4} -280 C 20 -200 22 -110 24 -40 Q 53 -31 80 -40 C 81 -90 84 -150 88 -220 C 92 -290 95 -350 93 -394 Z`;
  const sh = D`M -130 -420 L -74 -420 C -73 -300 -72 -160 -70 -10 L -130 -10 Z M ${CX - 30} -420 C ${CX - 14} -350 ${CX - 6} -310 ${CX - 4} -280 C -8 -200 -14 -100 -18 -10 L -32 -10 C -30 -120 -24 -220 ${CX - 8} -290 Z M ${CX + 2} -282 C 14 -200 20 -100 24 -10 L 36 -10 C 32 -120 28 -220 ${CX + 6} -290 Z M -130 -420 L 130 -420 L 130 -360 Q ${CX} -326 -130 -350 Z`;
  // geniş, yumuşak ışık düzlemleri (çizgi değil): uzak bacakta tam boy, yakın bacakta yalnızca uyluk
  const li = D`M 40 -360 C 46 -260 50 -150 52 -40 L 70 -40 C 70 -150 68 -260 64 -360 Z M -48 -362 C -44 -310 -40 -260 -36 -214 C -30 -250 -28 -300 -30 -362 Z`;
  // diz kırığı (cel kıvrım gölgesi) + paça kırığı (ayakkabı üstü)
  const folds = D`M -88 -198 Q -62 -184 -34 -196 Q -62 -178 -88 -198 Z M 26 -204 Q 50 -190 78 -202 Q 50 -184 26 -204 Z M -88 -54 Q -70 -46 -52 -52 Q -66 -42 -88 -46 Z M -48 -56 Q -34 -48 -21 -54 L -20 -46 Q -34 -42 -48 -50 Z M 24 -56 Q 40 -48 54 -54 Q 40 -42 24 -48 Z M 56 -56 Q 68 -50 80 -54 L 80 -46 Q 68 -42 56 -50 Z`;
  const shoeN = D`M -92 -36 C -99 -14 -90 4 -62 4 L -32 4 C -8 4 -3 -10 -12 -25 C -20 -36 -48 -40 -92 -36 Z`;
  const shoeF = D`M 22 -36 C 17 -14 22 4 40 4 L 82 4 C 104 4 107 -12 92 -22 C 80 -30 66 -34 48 -38 Z`;
  return (
    <g>
      <g transform={`scale(${SHOE_S} ${SHOE_S})`}>
        <g transform="translate(0 -6) rotate(-10 24 0)">
          {surf(c, shoeF, C.shoes, {
            shadow: D`M 0 -6 H 110 V 10 H 0 Z M 0 -40 L 30 -40 C 24 -24 26 -12 30 0 L 0 0 Z`,
            light: D`M 62 -22 C 74 -22 82 -18 86 -14 C 78 -14 70 -16 62 -22 Z`,
            lightColor: tint(C.shoes, 0.35),
            rot: -10,
          })}
        </g>
        <g transform="rotate(5 -48 4)">
          {surf(c, shoeN, C.shoes, {
            shadow: D`M -100 -10 H 0 V 10 H -100 Z M -100 -40 L -66 -40 C -72 -24 -70 -10 -64 0 L -100 0 Z`,
            light: D`M -40 -26 C -30 -28 -20 -24 -18 -18 C -26 -20 -34 -20 -40 -26 Z`,
            lightColor: tint(C.shoes, 0.35),
            rot: 5,
          })}
        </g>
      </g>
      <g transform={`scale(${BODY_SX} ${LEG_SY})`}>
        {surf(c, trousers, T, {
          shadow: sh,
          light: li,
          lightColor: tint(T, 0.07),
          extra: <path d={folds} fill={shade(T, 0.12)} />,
        })}
      </g>
    </g>
  );
};

const drawTorsoFront = (c: Ctx, o: {hemY?: number} = {}) => {
  const V = C.vest;
  const hemY = o.hemY ?? HEM_Y;
  const vest = vestFront(hemY);
  const vsh = hemY === HEM_Y ? VEST_SH : vestShadow(hemY);
  const vli = VEST_LI;
  const [h0, h1, h2, h3] = hemPts(hemY);
  const hem = D`M ${h0.x} ${h0.y} C ${h1.x} ${h1.y} ${h2.x} ${h2.y} ${h3.x} ${h3.y} L ${h3.x + 2} ${h3.y - 20} C ${h2.x} ${h2.y - 20} ${h1.x} ${h1.y - 20} ${h0.x - 1} ${h0.y - 20} Z`;
  let ribs = '';
  for (let i = 1; i < 30; i++) {
    const q = bez(h0, h1, h2, h3, i / 30);
    ribs += D`M ${q.x} ${q.y - 19} L ${q.x} ${q.y - 1} `;
  }
  // gömlek V bölgesi
  const vShirt = D`M ${CX - 42} -648 L ${CX} -532 L ${CX + 42} -650 Q ${CX} -664 ${CX - 42} -648 Z`;
  const neck = D`M ${CX - 33} -690 L ${CX - 35} -630 Q ${CX} -618 ${CX + 35} -630 L ${CX + 33} -690 Z`;
  const collarL = D`M ${CX - 30} -664 C ${CX - 40} -652 ${CX - 50} -636 ${CX - 52} -624 L ${CX - 38} -598 C ${CX - 26} -612 ${CX - 14} -626 ${CX - 4} -634 C ${CX - 12} -644 ${CX - 22} -654 ${CX - 30} -664 Z`;
  const collarR = D`M ${CX + 30} -666 C ${CX + 38} -654 ${CX + 46} -640 ${CX + 47} -628 L ${CX + 37} -604 C ${CX + 26} -616 ${CX + 14} -628 ${CX + 4} -634 C ${CX + 12} -646 ${CX + 22} -656 ${CX + 30} -666 Z`;
  return (
    <g>
      {surf(c, neck, C.skin, {
        shadow: D`M ${CX - 40} -700 L ${CX + 40} -700 L ${CX + 40} -662 Q ${CX} -650 ${CX - 40} -662 Z M ${CX - 40} -700 L ${CX - 14} -700 L ${CX - 16} -620 L ${CX - 40} -620 Z`,
        rimK: 0.8,
        // çene altı düşen gölge (çeneyi takip eden hilal)
        extra: <path d={D`M ${CX - 40} -664 Q ${CX + 6} -648 ${CX + 44} -666 L ${CX + 44} -652 Q ${CX + 6} -636 ${CX - 40} -650 Z`} fill={shade(C.skin, 0.3)} opacity={0.75} />,
      })}
      {surf(c, vest, V, {
        shadow: vsh,
        light: vli,
        fill: vestGrad(c),
        extra: (
          <>
            <path d={hem} fill={shade(V, 0.07)} />
            <path d={ribs} stroke={shade(V, 0.22)} strokeWidth={2} opacity={0.6} />
            {/* göbek hilali (tıknaz kütle) */}
            <path d={D`M -40 ${hemY - 26} C 0 ${hemY - 6} 60 ${hemY - 8} 104 ${hemY - 40} C 70 ${hemY - 20} 10 ${hemY - 18} -40 ${hemY - 26} Z`} fill={shade(V, 0.1)} />
            <path d={D`M ${CX - 50} -560 q 12 6 26 4 M ${CX + 26} -478 q 14 8 32 4 M -84 -470 q 10 6 22 6`} stroke={shade(V, 0.15)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} />
          </>
        ),
      })}
      {surf(c, vShirt, C.shirt, {
        shadow: D`M ${CX - 60} -680 L ${CX + 60} -680 L ${CX + 60} -632 Q ${CX} -620 ${CX - 60} -632 Z`,
        rim: false,
        extra: (
          <>
            <path d={D`M ${CX + 2} -634 L ${CX + 2} -530`} stroke={shade(C.shirt, 0.14)} strokeWidth={2} />
            <circle cx={CX + 6} cy={-604} r={3} fill={tint(C.shirt, 0.5)} />
            <circle cx={CX + 6} cy={-570} r={3} fill={tint(C.shirt, 0.5)} />
          </>
        ),
      })}
      <path d={D`M ${CX - 9} -648 L ${CX} -626 L ${CX + 9} -648 Z`} fill={shade(C.skin, 0.1)} />
      {/* V yaka rib bandı */}
      <path d={D`M ${CX - 44} -650 L ${CX} -536 L ${CX + 44} -652`} stroke={shade(V, 0.14)} strokeWidth={10} fill="none" strokeLinejoin="round" />
      <path d={D`M ${CX - 40} -646 L ${CX} -544 L ${CX + 40} -648`} stroke={tint(V, 0.1)} strokeWidth={2} fill="none" strokeLinejoin="round" opacity={0.6} />
      {surf(c, collarL, tint(C.shirt, 0.06), {shadow: D`M ${CX - 60} -640 L ${CX - 30} -610 L ${CX - 40} -590 L ${CX - 70} -620 Z`, rimK: 0.7})}
      {surf(c, collarR, tint(C.shirt, 0.1), {shadow: D`M ${CX + 4} -640 L ${CX + 40} -604 L ${CX + 30} -596 L ${CX} -630 Z`, rimK: 0.7})}
    </g>
  );
};

// yelek kol oyuğu kapakları (kolun üstüne biner; yelekle aynı gradyan ve gölge → dikişsiz)
const capPath = (xn: number, xo: number, yTop = -648) => {
  const g = Math.sign(xo);
  return D`M ${xn} ${yTop} C ${xn + g * 30} ${yTop + 2} ${xo - g * 8} ${yTop + 8} ${xo - g * 2} ${yTop + 28} C ${xo + g * 1} ${yTop + 40} ${xo + g * 1} ${yTop + 50} ${xo} ${yTop + 58} C ${xo - g * 12} ${yTop + 63} ${xo - g * 24} ${yTop + 72} ${xo - g * 32} ${yTop + 86} C ${xo - g * 40} ${yTop + 60} ${xo - g * 50} ${yTop + 26} ${xn} ${yTop} Z`;
};
/** Kol oyuğu ribanası: dolu, uçları sivrilen bant (yuvarlak uç noktası bırakmaz) */
const capTrim = (xo: number, yTop = -648) => {
  const g = Math.sign(xo);
  return D`M ${xo + g * 1} ${yTop + 53} C ${xo - g * 12} ${yTop + 59} ${xo - g * 26} ${yTop + 68} ${xo - g * 34} ${yTop + 84} C ${xo - g * 24} ${yTop + 74} ${xo - g * 12} ${yTop + 66} ${xo + g * 1} ${yTop + 61} Z`;
};
const drawVestCaps = (c: Ctx, back: boolean, which: 'both' | 'near' = 'both') => {
  const V = C.vest;
  const L = back ? {xn: -42, xo: -114} : {xn: CX - 40, xo: -112};
  const R = back ? {xn: 42, xo: 114} : {xn: CX + 40, xo: 82};
  const sh = back ? VEST_BACK_SH : VEST_SH;
  const li = back ? VEST_BACK_LI : VEST_LI;
  const yR = back ? -648 : -650;
  const both = which === 'both';
  return (
    <g>
      {surf(c, capPath(L.xn, L.xo), V, {shadow: sh, light: li, fill: vestGrad(c)})}
      {both ? surf(c, capPath(R.xn, R.xo, yR), V, {shadow: sh, light: li, fill: vestGrad(c)}) : null}
      <path d={capTrim(L.xo) + (both ? ' ' + capTrim(R.xo, yR) : '')} fill={shade(V, 0.26)} />
    </g>
  );
};

// ---------------------------------------------------------------- gövde (arkadan)
const drawLegsBack = (c: Ctx) => {
  const T = C.trousers;
  const trousers = D`M -100 -404 C -103 -320 -97 -240 -92 -160 C -88 -100 -86 -70 -86 -36 Q -52 -28 -18 -36 C -16 -100 -10 -200 0 -292 C 10 -200 16 -110 18 -36 Q 52 -28 86 -36 C 86 -70 88 -100 92 -160 C 97 -240 103 -320 100 -404 Z`;
  const sh = D`M -130 -420 L -76 -420 C -74 -300 -72 -160 -70 -10 L -130 -10 Z M -130 -420 L 130 -420 L 130 -360 Q 0 -340 -130 -360 Z M -14 -300 C -8 -200 -14 -100 -16 -10 L -26 -10 C -24 -120 -18 -220 -6 -300 Z`;
  const pockets = D`M -78 -356 L -26 -356 L -28 -316 Q -52 -308 -76 -316 Z M 26 -356 L 78 -356 L 76 -316 Q 52 -308 28 -316 Z`;
  const shoeL = D`M -84 -34 C -92 -18 -88 3 -64 3 L -26 3 C -14 3 -12 -12 -20 -26 C -30 -36 -54 -38 -84 -34 Z`;
  const shoeR = D`M 84 -34 C 92 -18 88 3 64 3 L 26 3 C 14 3 12 -12 20 -26 C 30 -36 54 -38 84 -34 Z`;
  return (
    <g>
      <g transform={`scale(${SHOE_S} ${SHOE_S})`}>
      {surf(c, shoeL, C.shoes, {shadow: D`M -100 -8 H 0 V 10 H -100 Z`, light: D`M -70 -30 C -56 -32 -40 -30 -30 -26 C -44 -26 -58 -26 -70 -30 Z`, lightColor: tint(C.shoes, 0.3)})}
      {surf(c, shoeR, C.shoes, {shadow: D`M 0 -8 H 100 V 10 H 0 Z`, light: D`M 70 -30 C 56 -32 40 -30 30 -26 C 44 -26 58 -26 70 -30 Z`, lightColor: tint(C.shoes, 0.3)})}
      </g>
      <g transform={`scale(${BODY_SX} ${LEG_SY})`}>
      {surf(c, trousers, T, {
        shadow: sh,
        extra: (
          <>
            <path d={pockets} fill={shade(T, 0.1)} />
            <path d={D`M -52 -342 L -52 -340 M 52 -342 L 52 -340`} stroke={tint(T, 0.3)} strokeWidth={5} strokeLinecap="round" />
            <path d={D`M 0 -400 L 0 -296`} stroke={shade(T, 0.2)} strokeWidth={2.4} />
            <path d={D`M -80 -200 q 14 8 28 4 M 80 -200 q -14 8 -28 4 M -70 -90 q 12 6 22 2 M 70 -90 q -12 6 -22 2`} stroke={shade(T, 0.2)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />
          </>
        ),
      })}
      </g>
    </g>
  );
};

const drawNeckBack = (c: Ctx) => surf(c, D`M -40 -700 L -41 -640 Q 0 -630 41 -640 L 40 -700 Z`, C.skin, {shadow: D`M -50 -700 L -14 -700 L -18 -620 L -50 -620 Z`, rimK: 0.8});
const drawTorsoBack = (c: Ctx) => {
  const V = C.vest;
  const vest = D`M -42 -652 C -72 -648 -102 -638 -110 -616 C -116 -598 -112 -576 -106 -558 C -104 -520 -106 -470 -104 -432 C -103 -400 -103 -376 -102 -352 Q 0 -340 102 -352 C 103 -376 103 -400 104 -432 C 106 -470 104 -520 106 -558 C 112 -576 116 -598 110 -616 C 102 -638 72 -648 42 -652 Q 0 -642 -42 -652 Z`;
  const collar = D`M -47 -652 C -46 -668 -44 -680 -42 -689 Q 0 -679 42 -689 C 44 -680 46 -668 47 -652 Q 0 -642 -47 -652 Z`;
  let ribs = '';
  for (let x = -96; x <= 96; x += 7) {
    const yb = -352 + 12 * (1 - Math.pow(x / 110, 2));
    ribs += D`M ${x} ${yb - 19} L ${x} ${yb - 1} `;
  }
  return (
    <g>
      {surf(c, vest, V, {
        shadow: VEST_BACK_SH,
        light: VEST_BACK_LI,
        fill: vestGrad(c),
        extra: (
          <>
            <path d={D`M -102 -352 Q 0 -340 102 -352 L 103 -372 Q 0 -360 -103 -372 Z`} fill={shade(V, 0.07)} />
            <path d={ribs} stroke={shade(V, 0.22)} strokeWidth={2} opacity={0.6} />
            <path d={D`M -40 -652 Q 0 -642 40 -652`} stroke={shade(V, 0.18)} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d={D`M -60 -520 q 30 10 60 8 M -20 -460 q 40 10 80 0`} stroke={shade(V, 0.14)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.5} />
          </>
        ),
      })}
      {surf(c, collar, C.shirt, {shadow: D`M -50 -700 L -20 -700 L -24 -640 L -50 -640 Z`, rimK: 0.7})}
    </g>
  );
};

// ---------------------------------------------------------------- oturma (sandalye karakterin parçası)
// sandalye 3/4: arka dikmeler ve sırt +CX kayar (uzakta), oturağın uzak yarısı %15 dar
const CH_FAR = 0.85;
const chX = (x: number) => (x > 0 ? x * CH_FAR : x);
const drawChairBack = (c: Ctx) => {
  const W = C.chair;
  const o = CX + 6;
  const postL = D`M ${-124 + o} -470 C ${-126 + o} -400 ${-124 + o} -300 ${-120 + o} -220 L ${-104 + o} -220 C ${-106 + o} -300 ${-108 + o} -400 ${-106 + o} -470 Z`;
  const postR = D`M ${chX(108) + o} -472 C ${chX(106) + o} -400 ${chX(104) + o} -300 ${chX(104) + o} -222 L ${chX(118) + o} -222 C ${chX(122) + o} -300 ${chX(124) + o} -400 ${chX(124) + o} -472 Z`;
  const rail = D`M ${-134 + o} -486 C ${-60 + o} -500 ${chX(60) + o} -501 ${chX(136) + o} -490 C ${chX(140) + o} -476 ${chX(138) + o} -456 ${chX(134) + o} -446 C ${chX(60) + o} -456 ${-60 + o} -454 ${-132 + o} -442 C ${-138 + o} -454 ${-138 + o} -474 ${-134 + o} -486 Z`;
  const rail2 = D`M ${-116 + o} -392 C ${-50 + o} -400 ${chX(50) + o} -400 ${chX(116) + o} -393 L ${chX(116) + o} -375 C ${chX(50) + o} -382 ${-50 + o} -382 ${-116 + o} -374 Z`;
  const legBL = D`M ${-98 + o} -210 L ${-90 + o} -40 L ${-80 + o} -40 L ${-84 + o} -210 Z`;
  const legBR = D`M ${chX(84) + o} -210 L ${chX(82) + o} -44 L ${chX(92) + o} -44 L ${chX(98) + o} -210 Z`;
  return (
    <g>
      {surf(c, legBL, shade(W, 0.15), {rim: false})}
      {surf(c, legBR, shade(W, 0.15), {rimK: 0.7})}
      {surf(c, postL, W, {shadow: D`M -140 -600 L ${-114 + o} -600 L ${-114 + o} -200 L -140 -200 Z`})}
      {surf(c, postR, W, {shadow: D`M 60 -600 L ${chX(112) + o} -600 L ${chX(112) + o} -200 L 60 -200 Z`})}
      {surf(c, rail2, W, {shadow: D`M -130 -384 H 160 V -360 H -130 Z`})}
      {surf(c, rail, W, {shadow: D`M -140 -460 Q 0 -470 170 -460 L 170 -420 L -140 -420 Z`, light: D`M ${-100 + o} -492 Q ${o} -502 ${chX(100) + o} -494 L ${chX(100) + o} -488 Q ${o} -496 ${-100 + o} -486 Z`, lightColor: tint(W, 0.3)})}
    </g>
  );
};
const drawChairFront = (c: Ctx) => {
  const W = C.chair;
  // oturak: yakın kenar önde ve geniş, uzak kenar dar; ön yüz (kalınlık) görünür
  const seat = D`M -136 -230 C -100 -250 ${chX(100) + 14} -252 ${chX(138) + 14} -238 L ${chX(134) + 6} -212 C ${chX(100)} -200 -100 -196 -132 -204 Z`;
  const legFL = D`M -126 -204 L -122 -6 L -106 -6 L -108 -202 Z`;
  const legFR = D`M ${chX(110)} -206 L ${chX(108)} -10 L ${chX(122)} -10 L ${chX(126)} -208 Z`;
  return (
    <g>
      {surf(c, legFL, W, {shadow: D`M -140 -220 L -118 -220 L -118 0 L -140 0 Z`})}
      {surf(c, legFR, W, {shadow: D`M 80 -220 L ${chX(114)} -220 L ${chX(114)} 0 L 80 0 Z`})}
      {surf(c, seat, C.chairSeat, {shadow: D`M -160 -214 Q 0 -206 180 -222 L 180 -190 L -160 -190 Z`, light: D`M -110 -238 Q 0 -250 ${chX(110) + 14} -242 L ${chX(110) + 14} -238 Q 0 -246 -110 -234 Z`, lightColor: tint(C.chairSeat, 0.3)})}
    </g>
  );
};
const drawLegsSit = (c: Ctx) => {
  const T = C.trousers;
  // uyluklar öne doğru (kısalmış), dizler, baldırlar
  const shinL = D`M -94 -196 C -96 -140 -92 -80 -88 -30 Q -56 -20 -26 -30 C -26 -90 -30 -150 -36 -192 Z`;
  const shinR = D`M 34 -190 C 30 -150 26 -90 26 -30 Q 58 -20 90 -30 C 92 -80 96 -140 98 -194 Z`;
  const shoeL = D`M -92 -34 C -98 -12 -90 4 -62 4 L -34 4 C -12 4 -8 -10 -18 -24 C -26 -34 -50 -38 -92 -34 Z`;
  const shoeR = D`M 22 -34 C 16 -14 22 4 44 4 L 88 4 C 106 4 108 -12 96 -22 C 84 -30 66 -34 48 -37 Z`;
  return (
    <g>
      {surf(c, shoeL, C.shoes, {shadow: D`M -110 -8 H 0 V 10 H -110 Z`, light: D`M -44 -26 C -34 -28 -24 -24 -22 -18 C -30 -20 -38 -20 -44 -26 Z`, lightColor: tint(C.shoes, 0.35)})}
      {surf(c, shoeR, C.shoes, {shadow: D`M 0 -8 H 110 V 10 H 0 Z`, light: D`M 72 -22 C 84 -22 94 -18 98 -14 C 90 -14 80 -16 72 -22 Z`, lightColor: tint(C.shoes, 0.35)})}
      {surf(c, shinL, T, {shadow: D`M -110 -200 L -76 -200 C -74 -140 -72 -80 -70 -20 L -110 -20 Z M -110 -200 L 0 -200 L 0 -176 Q -60 -168 -110 -180 Z`, light: D`M -62 -172 C -58 -130 -56 -80 -54 -40 L -40 -40 C -42 -80 -44 -130 -48 -172 Z`, lightColor: tint(T, 0.07)})}
      {surf(c, shinR, T, {shadow: D`M 20 -200 L 46 -200 C 42 -140 40 -80 40 -20 L 20 -20 Z M 0 -200 L 110 -200 L 110 -176 Q 60 -168 0 -180 Z`, light: D`M 58 -170 C 60 -130 62 -80 62 -40 L 78 -40 C 78 -80 76 -130 74 -170 Z`, lightColor: tint(T, 0.07)})}
    </g>
  );
};
const drawThighs = (c: Ctx) => {
  const T = C.trousers;
  // kısalmış uyluk tüpleri: kalçadan izleyiciye doğru gelir; yakın diz daha aşağıda ve büyük (3/4)
  const slab = D`M -106 -262 C -110 -240 -106 -222 -98 -210 L 100 -214 C 106 -226 106 -246 102 -262 C 40 -270 -40 -270 -106 -262 Z`;
  const farT = D`M 0 -262 C 4 -240 8 -222 14 -208 C 22 -190 40 -182 62 -182 C 86 -182 102 -192 106 -208 C 110 -226 108 -246 104 -262 Z`;
  const nearT = D`M -112 -262 C -114 -236 -112 -214 -106 -198 C -98 -176 -80 -166 -56 -166 C -30 -166 -10 -176 -4 -196 C 0 -214 4 -240 8 -262 Z`;
  return (
    <g>
      {surf(c, slab, shade(T, 0.1), {flat: true, rim: false})}
      {surf(c, farT, T, {
        shadow: D`M -20 -280 L 26 -280 C 18 -240 22 -210 36 -186 C 50 -176 80 -176 110 -196 L 120 -160 L -20 -160 Z`,
        light: D`M 50 -206 C 66 -212 86 -210 98 -200 C 86 -204 68 -205 50 -206 Z`,
        lightColor: tint(T, 0.16),
      })}
      {surf(c, nearT, T, {
        shadow: D`M -140 -280 L -92 -280 C -100 -240 -96 -210 -84 -188 C -72 -176 -40 -174 -2 -190 L 10 -150 L -140 -150 Z`,
        light: D`M -66 -200 C -48 -208 -26 -206 -14 -196 C -28 -200 -46 -202 -66 -200 Z`,
        lightColor: tint(T, 0.16),
        extra: <path d={D`M -86 -230 Q -60 -222 -30 -232`} stroke={shade(T, 0.14)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />,
      })}
    </g>
  );
};

// ---------------------------------------------------------------- ana bileşen
const BASE_T: Record<string, number> = {stand: 0.42, sit: 0.42, bust: 0.36, 'stand-back': 0.3};
const headT = (p: CharacterProps) => clamp((BASE_T[p.pose] ?? 0.4) + (p.headTurn ?? 0) * 0.3, -0.25, 0.65);
const HEAD_Y = -738;
const headX = (back: boolean) => (back ? 0 : CX + 6);
/** Yerel çizim birimi → px: hesaplanan ayakta boy (saç tepesi 835 birim) sözleşmedeki 820 px'e indirgenir. */
const NORM = 820 / 835;
const BUST_CUT = 460; // bust: ayakta y=-460 hattından kırpılır
const SIT_DY = 168; // oturma: üst gövde aşağı kayması
const SIT_HEM = -410; // oturma: yelek kucağın üstünde biter
const headTiltOf = (p: HasanProps, frame: number, e: ExprSpec) => (p.headTilt ?? 0) + (e.tilt ?? 0) + seeded(frame, p.seed ?? 0, 0.55) * 0.8 + ((p.arms ?? 'rest') === 'prop' ? 4 : 0);
const sitAdjust = (set: ArmSet) => {
  set.a = {...set.a, ...SIT_REST_A, s: SH_L, mirror: true};
  set.b = {...set.b, ...SIT_REST_B, s: SH_R, mirror: false, k: 0.9};
  set.farBehind = false;
};
/** Poza özel kol ayarı (bileşen ve çapalar aynı sonucu kullanır).
 *  bust + explain: bilekler göğüs hizasına (y ≈ -520) kalkar → avuçlar yakın plan kadrajına girer. */
const poseArms = (pose: CharacterProps['pose'], arms: Arms, frame: number, seed: number): ArmSet => {
  const set = armSet(arms, pose === 'stand-back', frame, seed);
  if (pose === 'sit' && arms === 'rest') sitAdjust(set);
  if (pose === 'bust' && arms === 'explain') {
    set.a = {s: SH_L, e: {x: -132, y: -466}, w: {x: -66, y: -520}, hand: 'palmup', mirror: true, handRot: -30};
    set.b = {s: SH_R, e: {x: 116, y: -470}, w: {x: 178, y: -522}, hand: 'palmup', mirror: false, handRot: -30};
  }
  return set;
};

export const Hasan: React.FC<HasanProps> = (p) => {
  const frame = useCurrentFrame();
  const rawId = useId();
  const uid = 'h' + rawId.replace(/[^a-zA-Z0-9]/g, '');
  const scale = p.scale ?? 1;
  const seed = p.seed ?? 0;
  const expr: Expr = p.expr ?? 'neutral';
  const arms: Arms = p.arms ?? 'rest';
  const e = blendExpr(expr, p.exprTo, p.exprMix ?? 0);
  const flip = !!p.flip;
  const rim = {...DEFAULT_RIM, ...(p.rim ?? {})};
  const sc = scale * NORM;
  const rimW = clamp(2.6 / Math.pow(Math.max(sc, 0.05), 0.5), 1.4, 6);
  const rimDir = (rim.side === 'right' ? -1 : 1) * (flip ? -1 : 1);
  const c: Ctx = {uid, defs: [], grads: new Set(), rimColor: rim.color, rimVec: {x: rimDir * rimW, y: rimW * 0.75}, n: 0};

  const pose = p.pose;
  const back = pose === 'stand-back';
  const br = breathe(frame, seed);
  const bl = blink(frame, seed);
  const look = e.look ?? [0, 0];
  // lookX karakter yönündedir (Elif/Nermin ile aynı): flip'te ayna ile birlikte döner
  const lookX = p.lookX ?? (arms === 'prop' ? 0.25 : look[0]);
  const lookY = p.lookY ?? (arms === 'prop' ? 0.7 : look[1]);
  const t = headT(p);
  const tilt = headTiltOf(p, frame, e);
  const set = poseArms(pose, arms, frame, seed);
  const showFolder = p.folder !== false;

  // nefes: omuz/üst gövde 1.5 px
  const upY = -br * 1.5;
  const head = (
    <g transform={`translate(${r1(headX(back))} ${r1(HEAD_Y + upY * 1.2)}) rotate(${r1(tilt)} 0 70)`}>
      {back ? drawHeadBack(c, t) : drawHead(c, {t, e, expr, mouth: p.mouth, lookX, lookY, blinkAmt: bl})}
    </g>
  );

  // üst gövde (gövde + baş + kollar), ayakta koordinatında
  const upper = (sitting: boolean) => {
    const parts: React.ReactNode[] = [];
    const B = (k: string, n: React.ReactNode) => (
      <g key={k} transform={`scale(${BODY_SX} 1)`}>
        {n}
      </g>
    );
    if (back) {
      // arkadan: klasör ve öndeki kollar gövdenin arkasında
      if (showFolder && set.folder === 'tuck') parts.push(B('fb', drawFolderClosed(c, 118, -500, 12, 104, 144)));
      // prop: açık klasörün mavi arka kapağı sırtın iki yanından taşar
      if (showFolder && arms === 'prop') parts.push(B('fob', drawFolderBack(c, -18, -548, 5)));
      if (set.handsFront) parts.push(B('af', <>{drawArm(c, set.a, {noHand: true})}{drawArm(c, set.b, {noHand: true})}</>));
      // ense: boyun → baş → yelek + yaka (yaka ensenin önünde kalır)
      parts.push(B('nb', drawNeckBack(c)));
      parts.push(<g key="hd">{head}</g>);
      parts.push(B('tb', drawTorsoBack(c)));
      if (!set.handsFront) parts.push(B('ar', <>{drawArm(c, set.a)}{drawArm(c, set.b)}</>));
      parts.push(B('cap', drawVestCaps(c, true)));
      return parts;
    }
    const lap = sitting && set.folder === 'tuck';
    const openF = set.folder === 'open';
    if (sitting) parts.push(<g key="th" transform={`translate(0 ${-SIT_DY})`}>{B('thw', drawThighs(c))}</g>);
    if (set.farBehind) parts.push(B('ab', drawArm(c, set.b)));
    parts.push(B('tf', drawTorsoFront(c, {hemY: sitting ? SIT_HEM : HEM_Y})));
    parts.push(<g key="hd">{head}</g>);
    const tuck = showFolder && set.folder === 'tuck' && !lap;
    const gripA = tuck && set.a.hand === 'grip';
    if (gripA) {
      // başparmak kapağın arkasında, parmak boğumları önünde
      const hp = handPose(set.a);
      parts.push(B('tha', drawHand(c, hp.at, hp.rot, 'grip', set.a.mirror, 'thumb')));
    }
    if (tuck) {
      // kolun klasöre düşen gölgesi: ışık sağ üstten → gölge sol alta (≈12 px bant)
      parts.push(B('ft', drawFolderClosed(c, FOLDER_TUCK.x, FOLDER_TUCK.y, FOLDER_TUCK.rot, 112, 150, {d: armOutline(set.a), dx: -12, dy: 8})));
    }
    if (lap && showFolder) parts.push(B('fl', drawFolderClosed(c, -6, -392, -82, 96, 146)));
    if (showFolder && set.folder === 'hug') parts.push(B('fh', drawFolderClosed(c, FOLDER_HUG.x, FOLDER_HUG.y, FOLDER_HUG.rot, 104, 140)));
    // prop: avuç + parmaklar klasörün ARKASINDA (kollarla birlikte), başparmaklar sayfaların önünde
    parts.push(B('aa', drawArm(c, set.a, {handPart: gripA ? 'body' : openF ? 'body' : 'all'})));
    if (!set.farBehind) parts.push(B('ab', drawArm(c, set.b, {handPart: openF ? 'body' : 'all'})));
    parts.push(B('cap', drawVestCaps(c, false, set.farBehind ? 'near' : 'both')));
    if (openF && showFolder) {
      // başparmaklar bilek hizasında sayfaların önünde (klasör koordinatına çevrilir)
      const ty = (a: ArmDef) => rotV(sub(a.w, FOLDER_OPEN), -FOLDER_OPEN.rot).y + 4;
      parts.push(B('fo', drawFolderOpen(c, FOLDER_OPEN.x, FOLDER_OPEN.y, FOLDER_OPEN.rot, {l: ty(set.a), r: ty(set.b)})));
    }
    if (openF && !showFolder) {
      [set.a, set.b].forEach((a, i) => {
        const hp = handPose(a);
        parts.push(B('ph' + i, drawHand(c, hp.at, hp.rot, a.hand, a.mirror, 'thumb')));
      });
    }
    return parts;
  };

  let body: React.ReactNode;
  let shadowRx = 120;
  if (pose === 'sit') {
    shadowRx = 150;
    body = (
      <g>
        {drawChairBack(c)}
        <g transform={`scale(${BODY_SX} 1)`}>{drawLegsSit(c)}</g>
        {drawChairFront(c)}
        <g transform={`translate(0 ${r1(SIT_DY + upY)})`}>{upper(true)}</g>
      </g>
    );
  } else {
    body = (
      <g>
        {back ? drawLegsBack(c) : drawLegsFront(c)}
        <g transform={`translate(0 ${r1(upY)})`}>{upper(false)}</g>
      </g>
    );
  }

  let inner: React.ReactNode = body;
  let ground = p.groundShadow !== false;
  if (pose === 'bust') {
    // yakın plan: göğüs hattından kırp; (x,y) = kırpma çizgisinin ortası
    const cid = `${uid}bust`;
    c.defs.push(
      <clipPath key={cid} id={cid}>
        <rect x={-400} y={-1000} width={800} height={1000 - BUST_CUT} />
      </clipPath>,
    );
    inner = (
      <g transform={`translate(0 ${BUST_CUT})`}>
        <g clipPath={`url(#${cid})`}>{body}</g>
      </g>
    );
    ground = false;
  }
  const sx = flip ? -sc : sc;
  const fid = `${uid}rim`;
  return (
    <g transform={`translate(${r1(p.x)} ${r1(p.y)}) scale(${r1(sx * 1000) / 1000} ${r1(sc * 1000) / 1000})`}>
      <defs>
        {c.defs}
        {/* silüet kenar ışığı: kaynağın yönünden ince bant (yalnızca dış kenarda) */}
        <filter id={fid} x="-8%" y="-6%" width="116%" height="112%" colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dx={r1(c.rimVec.x)} dy={r1(c.rimVec.y)} result="off" />
          <feComposite in="SourceAlpha" in2="off" operator="out" result="edge" />
          <feFlood floodColor={rim.color} floodOpacity={0.92} />
          <feComposite in2="edge" operator="in" result="rimc" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="rimc" />
          </feMerge>
        </filter>
      </defs>
      {ground ? <ellipse cx={0} cy={2} rx={shadowRx} ry={15} fill="#050B14" opacity={0.35} /> : null}
      <g filter={`url(#${fid})`}>{inner}</g>
    </g>
  );
};

// ---------------------------------------------------------------- çapa noktaları
const toScene = (p: CharacterProps, l: P2): Point => {
  const s = (p.scale ?? 1) * NORM;
  const fx = p.flip ? -1 : 1;
  return {x: p.x + l.x * s * fx, y: p.y + l.y * s};
};
const poseDy = (pose: CharacterProps['pose']) => (pose === 'sit' ? SIT_DY : pose === 'bust' ? BUST_CUT : 0);
const anchorFrame = (p: CharacterProps) => (p as HasanProps).frame ?? 0;

/** Çapalar: kare (frame) ikinci argüman olarak ya da p.frame ile verilebilir (Elif ile aynı imza). Sallanan el / nefes için kareyi verin. */
export type HasanAnchors = {
  head: (p: CharacterProps, frame?: number) => Point;
  hands: (p: CharacterProps, frame?: number) => {left: Point; right: Point};
};
export const hasanAnchors: HasanAnchors = {
  head: (p, frame) => {
    // baş (0,70) etrafında döner: eğimi ve nefesi hesaba kat
    const f = frame ?? anchorFrame(p);
    const seed = p.seed ?? 0;
    const e = blendExpr(p.expr ?? 'neutral', (p as HasanProps).exprTo, (p as HasanProps).exprMix ?? 0);
    const tilt = headTiltOf(p as HasanProps, f, e);
    const off = add(rotV({x: 0, y: -70}, tilt), {x: 0, y: 70});
    const upY = -breathe(f, seed) * 1.5;
    return toScene(p, {x: headX(p.pose === 'stand-back') + off.x, y: HEAD_Y + off.y + upY * 1.2 + poseDy(p.pose)});
  },
  hands: (p, frame) => {
    const f = frame ?? anchorFrame(p);
    const seed = p.seed ?? 0;
    const arms = p.arms ?? 'rest';
    const set = poseArms(p.pose, arms, f, seed);
    const dy = poseDy(p.pose) - breathe(f, seed) * 1.5;
    const handPt = (a: ArmDef) => {
      const u = norm(sub(a.w, a.e));
      const rotd = rotV(u, a.handRot ?? 0);
      const q = add(a.w, mul(rotd, 18 * HAND_S));
      // bust: kadraj dışında kalan el kırpma çizgisine sıkıştırılır (nokta her zaman görüntüde)
      const y = p.pose === 'bust' ? Math.min(q.y, -BUST_CUT - 6) : q.y;
      return {x: q.x * BODY_SX, y: y + dy};
    };
    const A = toScene(p, handPt(set.a));
    const B = toScene(p, handPt(set.b));
    return A.x <= B.x ? {left: A, right: B} : {left: B, right: A};
  },
};
// sözleşmeye uygunluk denetimi (ek opsiyonel argüman Anchors'a atanabilir)
const _anchorsContract: Anchors = hasanAnchors;
void _anchorsContract;

/** Sahne yerleşimi için (scale=1, px): ayakta boy, oturma boyu, yakın plan yüksekliği */
export const HASAN_METRICS = {standHeight: 820, sitHeight: Math.round(668 * NORM), bustHeight: Math.round((835 - BUST_CUT) * NORM), bustCut: BUST_CUT, unit: NORM} as const;
