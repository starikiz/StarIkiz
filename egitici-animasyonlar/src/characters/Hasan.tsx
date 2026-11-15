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
  lash: '#3A2A24',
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
  mouth: MouthShape | 'smile' | 'frown' | 'wavy' | 'side' | 'laugh';
  cheek: number;
  forehead: number;
  bags: number;
  happyClosed?: boolean;
  tears?: boolean;
  look?: [number, number];
  asym?: number;
  tilt?: number;
};
const EXPR: Record<Expr, ExprSpec> = {
  neutral: {browIn: 0, browOut: 0, browY: 0, lid: 0.14, lower: 0.05, eye: 1, iris: 1, k: 1, mouth: 'X', cheek: 0, forehead: 0.2, bags: 0.45},
  happy: {browIn: 2, browOut: 3, browY: 3, lid: 0.08, lower: 0.38, eye: 1, iris: 1, k: 6, mouth: 'smile', cheek: 1, forehead: 0.2, bags: 0.4},
  sad: {browIn: 8, browOut: -6, browY: 0, lid: 0.32, lower: 0.06, eye: 1, iris: 1, k: -5, mouth: 'frown', cheek: 0, forehead: 0.6, bags: 0.6, look: [0, 0.4], tilt: -3},
  surprised: {browIn: 10, browOut: 9, browY: 10, lid: 0, lower: 0, eye: 1.1, iris: 0.86, k: 0, mouth: 'E', cheek: 0, forehead: 1, bags: 0.4},
  tired: {browIn: 0, browOut: -3, browY: -3, lid: 0.52, lower: 0.12, eye: 1, iris: 1, k: -2, mouth: 'frown', cheek: 0, forehead: 0.2, bags: 1, look: [0, 0.25], tilt: 2},
  teary: {browIn: 10, browOut: -5, browY: 1, lid: 0.26, lower: 0.18, eye: 1.02, iris: 1.04, k: -4, mouth: 'wavy', cheek: 0.6, forehead: 0.7, bags: 0.6, tears: true, look: [0, 0.15]},
  laugh: {browIn: 4, browOut: 5, browY: 5, lid: 0, lower: 0, eye: 1, iris: 1, k: 9, mouth: 'laugh', cheek: 1.3, forehead: 0.3, bags: 0.4, happyClosed: true, tilt: -3},
  worried: {browIn: 10, browOut: -2, browY: 2, lid: 0.08, lower: 0.12, eye: 1.04, iris: 0.94, k: -2, mouth: 'wavy', cheek: 0, forehead: 0.9, bags: 0.5, look: [-0.35, 0]},
  thinking: {browIn: 0, browOut: 0, browY: 0, lid: 0.2, lower: 0.06, eye: 1, iris: 1, k: -1, mouth: 'side', cheek: 0, forehead: 0.35, bags: 0.45, look: [0.65, -0.6], asym: 8, tilt: 3},
};
const EXPR_K: Record<Expr, number> = {neutral: 0.5, happy: 4, sad: -4, surprised: 0, tired: -1, teary: -3, laugh: 6, worried: -2, thinking: -1};

// ---------------------------------------------------------------- kafa (önden 3/4)
type HeadOpts = {
  t: number; // dönüş -1..1 (0.45 ≈ 3/4)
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
      return {open: true, w: 15, h: 8, tt: 4.5, tb: 2.5, tg: 0, round: 0, jaw: 1.5};
    case 'C':
      return {open: true, w: 19, h: 14, tt: 5, tb: 0, tg: 0.45, round: 0, jaw: 4};
    case 'D':
      return {open: true, w: 18, h: 30, tt: 6, tb: 0, tg: 0.62, round: 0.15, jaw: 9};
    case 'E':
      return {open: true, w: 12, h: 21, tt: 3, tb: 0, tg: 0.38, round: 1, jaw: 5};
    case 'H':
      return {open: true, w: 16, h: 19, tt: 5, tb: 0, tg: 0, round: 0.2, jaw: 4};
    case 'laugh':
      return {open: true, w: 22, h: 24, tt: 6, tb: 0, tg: 0.55, round: 0, jaw: 7};
    default:
      return {open: false, w: 16, h: 0, tt: 0, tb: 0, tg: 0, round: 0, jaw: 0};
  }
};

const stacheFor = (m: ExprSpec['mouth'], k: number) => {
  // mustache moves with the mouth: dy (aşağı +), dw (genişlik), curl (uç kalkışı)
  const base = {dy: 0, dw: 0, curl: k * 0.55};
  switch (m) {
    case 'A':
      return {...base, dy: 2.2, dw: 1};
    case 'B':
      return {...base, dy: -0.8, dw: 2};
    case 'C':
      return {...base, dy: -1.5, dw: 4};
    case 'D':
      return {...base, dy: -2.5, dw: 3};
    case 'E':
      return {...base, dy: 0.5, dw: -6};
    case 'F':
      return {...base, dy: 2.5, dw: -10};
    case 'G':
      return {...base, dy: 3, dw: 1};
    case 'H':
      return {...base, dy: -1.5, dw: 1};
    case 'laugh':
      return {...base, dy: -2.5, dw: 5};
    case 'smile':
      return {...base, dy: -0.5, dw: 3};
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
  if (m === 'F') {
    // u: büzük dudak
    out.push(
      <ellipse key="fo" cx={0} cy={5} rx={10.5} ry={9.5} fill={lip} />,
      <path key="fl" d={D`M -8 8 Q 0 15.5 8 8 Q 0 11.5 -8 8 Z`} fill={tint(lip, 0.25)} />,
      <ellipse key="fi" cx={0} cy={4.5} rx={4.6} ry={5.2} fill={C.mouthIn} />,
      <path key="fs" d={D`M -7 18 Q 0 21 7 18`} stroke={shade(S)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />,
    );
    return <g transform={`scale(${r1(sx)} 1)`}>{out}</g>;
  }
  if (m === 'G') {
    // f/v: üst dişler alt dudakta
    out.push(
      <path key="gl" d={D`M -17 3 Q 0 19 17 3 Q 0 9 -17 3 Z`} fill={lip} />,
      <path key="gh" d={D`M -8 11 Q 0 14 8 11`} stroke={tint(lip, 0.35)} strokeWidth={1.8} fill="none" strokeLinecap="round" />,
      <path key="gt" d={D`M -13 -2 L 13 -2 Q 12 6 0 6.5 Q -12 6 -13 -2 Z`} fill={C.teeth} />,
      <path key="gd" d={D`M -13 -2 L 13 -2 L 13 0.5 L -13 0.5 Z`} fill={shade(C.teeth, 0.12)} />,
      <path key="gc" d={D`M -16 1 L -12 3 M 16 1 L 12 3`} stroke={C.mouthIn} strokeWidth={2.4} strokeLinecap="round" />,
      <path key="gs" d={D`M -9 19 Q 0 22.5 9 19`} stroke={shade(S)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />,
    );
    return <g transform={`scale(${r1(sx)} 1)`}>{out}</g>;
  }
  if (!spec.open) {
    const w = m === 'A' ? 17 : m === 'side' ? 13 : 15.5;
    let d: string;
    if (m === 'wavy') d = D`M ${-w} ${-k + 1} C ${-w * 0.45} ${-4} ${w * 0.35} ${4} ${w} ${-k + 1}`;
    else if (m === 'side') d = D`M ${-w * 0.4} ${2} Q ${w * 0.5} ${4} ${w * 1.15} ${-3}`;
    else if (m === 'A') d = D`M ${-w} ${-k * 0.6} Q 0 ${1 + k * 0.2} ${w} ${-k * 0.6}`;
    else d = D`M ${-w} ${-k} Q 0 ${k * 0.55} ${w} ${-k}`;
    const lipY = m === 'A' ? 5.5 : 4.5;
    out.push(
      <path key="ll" d={D`M ${-w * 0.62} ${lipY - 1} Q 0 ${lipY + 7 + Math.max(0, -k) * 0.4} ${w * 0.62} ${lipY - 1} Q 0 ${lipY + 2} ${-w * 0.62} ${lipY - 1} Z`} fill={tint(lip, 0.18)} opacity={0.9} />,
      <path key="ml" d={d} stroke={line} strokeWidth={3.4} fill="none" strokeLinecap="round" />,
      <path key="us" d={D`M ${-w * 0.45} ${lipY + 10} Q 0 ${lipY + 13 + (m === 'A' ? 1.5 : 0)} ${w * 0.45} ${lipY + 10}`} stroke={shade(S)} strokeWidth={m === 'A' ? 3.2 : 2.4} fill="none" strokeLinecap="round" opacity={0.6} />,
    );
    if (m === 'A') {
      out.push(
        <path key="ap" d={D`M ${-w * 0.7} 1 Q 0 3 ${w * 0.7} 1`} stroke={shade(line, 0.1)} strokeWidth={5} fill="none" strokeLinecap="round" />,
        <path key="ac" d={D`M ${-w - 2} -3 Q ${-w - 4} 1 ${-w - 1} 5 M ${w + 2} -3 Q ${w + 4} 1 ${w + 1} 5`} stroke={shade(S, 0.2)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.8} />,
        <path key="ab" d={D`M ${-w * 0.55} 9 Q 0 15 ${w * 0.55} 9`} stroke={shade(S, 0.18)} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />,
      );
    }
    if (m === 'smile') {
      out.push(
        <path key="dl" d={D`M ${-w - 3} ${-k - 2} Q ${-w - 1} ${-k} ${-w + 1} ${-k + 2}  M ${w + 3} ${-k - 2} Q ${w + 1} ${-k} ${w - 1} ${-k + 2}`} stroke={shade(S)} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />,
      );
    }
    return <g transform={`scale(${r1(sx)} 1)`}>{out}</g>;
  }
  // açık ağız
  const {w, h, tt, tb, tg, round} = spec;
  const kk = m === 'laugh' ? 7 : k;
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
      {m === 'H' ? <path d={D`M ${-w * 0.5} ${h + 2} C ${-w * 0.5} ${h * 0.3} ${-w * 0.2} ${tt + 1} 0 ${tt + 1} C ${w * 0.2} ${tt + 1} ${w * 0.5} ${h * 0.3} ${w * 0.5} ${h + 2} Z`} fill={C.tongue} /> : null}
      {m === 'H' ? <path d={D`M ${-w * 0.12} ${tt + 4} Q 0 ${tt + 2.5} ${w * 0.14} ${tt + 4.5}`} stroke={tint(C.tongue, 0.3)} strokeWidth={1.6} fill="none" /> : null}
      <path d={D`M ${-w - 2} ${-kk - 6} L ${w + 2} ${-kk - 6} L ${w + 2} ${tt - kk * 0.4} Q 0 ${tt + 1.5} ${-w - 2} ${tt - kk * 0.4} Z`} fill={C.teeth} />
      <path d={D`M ${-w - 2} ${tt - kk * 0.4} Q 0 ${tt + 1.5} ${w + 2} ${tt - kk * 0.4} L ${w + 2} ${tt - kk * 0.4 + 1.6} Q 0 ${tt + 3} ${-w - 2} ${tt - kk * 0.4 + 1.6} Z`} fill={shade(C.mouthIn, 0.1)} opacity={0.5} />
      {tb > 0 ? <path d={D`M ${-w} ${h + 2} L ${w} ${h + 2} L ${w} ${h - tb} Q 0 ${h - tb - 1.2} ${-w} ${h - tb} Z`} fill={shade(C.teeth, 0.05)} /> : null}
    </g>,
    <path key="us" d={D`M ${-w * 0.4} ${h + 13} Q 0 ${h + 15.5} ${w * 0.4} ${h + 13}`} stroke={shade(S)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} />,
  );
  if (m === 'laugh') {
    out.push(<path key="dl" d={D`M ${-w - 3} ${-kk - 3} Q ${-w - 2} ${-kk + 1} ${-w + 1} ${-kk + 3} M ${w + 3} ${-kk - 3} Q ${w + 2} ${-kk + 1} ${w - 1} ${-kk + 3}`} stroke={shade(S)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7} />);
  }
  return <g transform={`scale(${r1(sx)} 1)`}>{out}</g>;
};

const drawEye = (c: Ctx, cx: number, cy: number, kx: number, e: ExprSpec, o: HeadOpts, far: boolean) => {
  const rx = 13.5 * e.eye * kx;
  const ry = 15.5 * e.eye;
  const S = C.skin;
  const lid = clamp(Math.max(e.lid, o.blinkAmt), 0, 1);
  const top = -ry * 1.12;
  const lidY = top + (ry * 1.12 + ry * 0.82) * lid; // 1 → tamamen kapalı (alt kirpik hattı)
  const outer = far ? 1 : -1; // dış köşe yönü
  const white = D`M ${-rx} 1 C ${-rx} ${-ry * 1.38} ${rx} ${-ry * 1.38} ${rx} 1 C ${rx} ${ry * 1.12} ${-rx} ${ry * 1.12} ${-rx} 1 Z`;
  const g: React.ReactNode[] = [];
  // yaş: göz altı torbası
  g.push(<path key="bag" d={D`M ${-rx * 0.8} ${ry + 3} Q 0 ${ry + 9 + e.bags * 2} ${rx * 0.85} ${ry + 3}`} stroke={shade(S, 0.16)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.25 + e.bags * 0.4} />);
  if (e.happyClosed && o.blinkAmt < 0.5) {
    // gülme: ^ ^ kapalı mutlu göz
    g.push(
      <path key="hc" d={D`M ${-rx * 0.95} 4 Q 0 ${-ry * 0.95} ${rx * 0.95} 4`} stroke={C.lash} strokeWidth={4.2} fill="none" strokeLinecap="round" />,
      <path key="cf" d={D`M ${outer * (rx + 3)} -2 l ${outer * 7} -4 M ${outer * (rx + 4)} 4 l ${outer * 7} 1`} stroke={shade(S, 0.2)} strokeWidth={2} strokeLinecap="round" opacity={0.7} />,
    );
    return <g transform={`translate(${r1(cx)} ${r1(cy)})`}>{g}</g>;
  }
  const id = nid(c, 'e');
  c.defs.push(
    <clipPath key={id} id={id}>
      <path d={white} />
    </clipPath>,
  );
  const ix = clamp(o.lookX, -1, 1) * 5.5 * kx;
  const iy = clamp(o.lookY, -1, 1) * 4.5 + 1.5;
  const ir = 9.6 * e.iris;
  const lowerY = ry * 1.05 - ry * 1.3 * e.lower;
  g.push(
    <path key="w" d={white} fill={C.eyeWhite} />,
    <g key="in" clipPath={`url(#${id})`}>
      <ellipse cx={ix} cy={iy} rx={ir * Math.min(1, kx + 0.1)} ry={ir} fill={C.iris} />
      <path d={D`M ${ix - ir} ${iy + 1} A ${ir} ${ir} 0 0 0 ${ix + ir} ${iy + 1} Q ${ix} ${iy + ir * 0.5} ${ix - ir} ${iy + 1} Z`} fill={tint(C.iris, 0.22)} />
      <circle cx={ix} cy={iy} r={ir * 0.47} fill={C.pupil} />
      <circle cx={ix + ir * 0.34} cy={iy - ir * 0.38} r={ir * 0.3} fill="#FFFFFF" />
      <circle cx={ix - ir * 0.36} cy={iy + ir * 0.38} r={ir * 0.13} fill="#FFFFFF" opacity={0.85} />
      {/* üst kapak gölgesi */}
      <path d={D`M ${-rx - 2} ${lidY - 1} Q 0 ${lidY - 3} ${rx + 2} ${lidY - 1} L ${rx + 2} ${lidY + 4} Q 0 ${lidY + 1.5} ${-rx - 2} ${lidY + 4} Z`} fill={shade(C.eyeWhite, 0.2)} opacity={0.45} />
      {e.tears ? <path d={D`M ${-rx} ${ry * 0.55} Q 0 ${ry * 0.95} ${rx} ${ry * 0.55} L ${rx} ${ry * 2} L ${-rx} ${ry * 2} Z`} fill="#BFE3F7" opacity={0.75} /> : null}
      {e.tears ? <circle cx={ix - ir * 0.1} cy={iy + ir * 0.62} r={ir * 0.2} fill="#FFFFFF" /> : null}
      {/* üst göz kapağı (cilt) */}
      <path d={D`M ${-rx - 4} ${-ry * 2} L ${rx + 4} ${-ry * 2} L ${rx + 4} ${lidY + 1} Q 0 ${lidY - 2.5} ${-rx - 4} ${lidY + 1} Z`} fill={S} />
      {/* alt göz kapağı (gülümseme kısığı) */}
      {e.lower > 0 ? <path d={D`M ${-rx - 4} ${ry * 2} L ${rx + 4} ${ry * 2} L ${rx + 4} ${lowerY + 2} Q 0 ${lowerY - 3} ${-rx - 4} ${lowerY + 2} Z`} fill={tint(S, 0.04)} /> : null}
    </g>,
  );
  // kirpik çizgisi (üst kapak kenarı) — kontur değil, göz kapağı detayı
  g.push(
    <path key="lash" d={D`M ${-rx - 1} ${lidY + 1.5} Q 0 ${lidY - 3.2} ${rx + 1} ${lidY + 1.5} L ${outer * (rx + 4)} ${lidY - 1.5}`} stroke={C.lash} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
    <path key="crease" d={D`M ${-rx * 0.8} ${lidY - 6 - (1 - lid) * 2} Q 0 ${lidY - 10 - (1 - lid) * 2} ${rx * 0.85} ${lidY - 6 - (1 - lid) * 2}`} stroke={shade(S, 0.14)} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.6} />,
  );
  if (e.lower > 0.2) {
    g.push(<path key="cf" d={D`M ${outer * (rx + 4)} 0 l ${outer * 6} -3 M ${outer * (rx + 4)} 5 l ${outer * 6} 1.5`} stroke={shade(S, 0.18)} strokeWidth={1.8} strokeLinecap="round" opacity={0.6} />);
  }
  return <g transform={`translate(${r1(cx)} ${r1(cy)})`}>{g}</g>;
};

const drawBrow = (c: Ctx, cx: number, cy: number, kx: number, side: -1 | 1, inn: number, out: number, y: number) => {
  // side: -1 sol kaş (iç ucu sağda), 1 sağ kaş (iç ucu solda)
  const w = 17 * kx;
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

const drawStache = (c: Ctx, cx: number, cy: number, sx: number, s: {dy: number; dw: number; curl: number}) => {
  const mw = 37 + s.dw;
  const cu = s.curl;
  const d = D`M 0 -1 C 8 -4 20 -4 28 1 C ${mw - 5} 5 ${mw} 11 ${mw + 1} ${18 - cu} C ${mw} ${22 - cu} ${mw - 6} ${23 - cu * 0.5} ${mw - 12} ${20 - cu * 0.3} C 24 17 12 19 0 16 C -12 19 -24 17 ${-mw + 12} ${20 - cu * 0.3} C ${-mw + 6} ${23 - cu * 0.5} ${-mw} ${22 - cu} ${-mw - 1} ${18 - cu} C ${-mw} 11 ${-mw + 5} 5 -28 1 C -20 -4 -8 -4 0 -1 Z`;
  const under = D`M -50 30 L 50 30 L 50 13 C 24 10 12 13 0 11 C -12 13 -24 10 -50 13 Z`;
  const hi = D`M 4 1 C 12 -1 22 0 28 4 C 22 4 12 4 4 6 Z M -6 1 C -14 -1 -22 0 -28 4 C -22 4 -14 4 -6 6 Z`;
  const strands = D`M 6 4 Q 14 8 20 14 M 16 3 Q 26 8 30 15 M -6 4 Q -14 8 -20 14 M -16 3 Q -26 8 -30 15 M 0 3 L 1 12`;
  return (
    <g transform={`translate(${r1(cx)} ${r1(cy + s.dy)}) scale(${r1(sx)} 1)`}>
      {surf(c, d, C.stache, {
        shadow: under,
        light: hi,
        rimK: 0.7,
        extra: <path d={strands} stroke={shade(C.stache, 0.12)} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.7} />,
      })}
    </g>
  );
};

/** Kafa: yerel koordinat (0,0) = baş merkezi; çene ≈ +86, saç tepesi ≈ -94 */
const drawHead = (c: Ctx, o: HeadOpts) => {
  const e = EXPR[o.expr];
  const t = clamp(o.t, -0.9, 0.9);
  const fx = t * 26; // yüz özellikleri kayması
  const sgn = t >= 0 ? 1 : -1;
  const at = Math.abs(t);
  const mouthKey: ExprSpec['mouth'] = o.mouth ?? e.mouth;
  const k = o.mouth ? EXPR_K[o.expr] : e.k;
  const spec = mouthSpec(mouthKey);
  const jd = spec.jaw;
  const S = C.skin;
  const kr = t > 0 ? 1 - t * 0.07 : 1 + -t * 0.04; // sağ yanak ölçeği
  const kl = t > 0 ? 1 + t * 0.04 : 1 - -t * 0.07;
  const X = (x: number) => (x > 0 ? x * kr : x * kl);
  const co = fx * 0.45; // çene kayması
  const skull = D`M -2 -86 C 38 -86 ${X(62)} -60 ${X(62)} -24 C ${X(63)} 4 ${X(63)} 30 ${X(59)} 50 C ${X(53)} ${70 + jd * 0.5} ${38 + co} ${84 + jd} ${co} ${86 + jd} C ${-38 + co} ${84 + jd} ${X(-53)} ${70 + jd * 0.5} ${X(-59)} 50 C ${X(-63)} 30 ${X(-63)} 4 ${X(-62)} -24 C ${X(-62)} -60 -42 -86 -2 -86 Z`;
  // yüz gölgesi (ışıktan uzak taraf) — dönüşe göre
  const shadowSide = D`M -90 -100 L ${-44 + fx * 0.3} -100 C ${-56 + fx * 0.3} -60 ${-58 + fx * 0.4} -24 ${-52 + fx * 0.5} 6 C ${-46 + fx * 0.5} 36 ${-40 + fx * 0.6} 64 ${-22 + co} ${100 + jd} L -90 ${100 + jd} Z`;
  const hairShadow = D`M -70 -60 C -50 -54 -36 -60 ${-24 + fx * 0.5} -52 C ${-8 + fx * 0.5} -48 ${12 + fx * 0.5} -50 ${30 + fx * 0.3} -54 C 44 -50 56 -40 70 -24 L 70 -70 L -70 -70 Z`;
  const lightD = D`M ${20 + fx * 0.6} -46 C ${40 + fx * 0.3} -48 ${54} -36 ${X(58)} -16 C ${X(58)} -6 ${48} -10 ${34 + fx * 0.3} -26 C ${26 + fx * 0.3} -34 ${20 + fx * 0.6} -40 ${20 + fx * 0.6} -46 Z M ${X(54)} 8 C ${X(56)} 20 ${X(50)} 34 ${X(44)} 42 C ${X(40)} 34 ${X(44)} 20 ${X(54)} 8 Z`;

  const g: React.ReactNode[] = [];
  // uzak kulak (dönüş küçükse)
  const farVis = 1 - at * 2.2;
  if (farVis > 0.05) g.push(<g key="fe">{drawEar(c, sgn * 60 * (sgn > 0 ? kr : kl), sgn, farVis)}</g>);
  g.push(<g key="sk">{surf(c, skull, S, {shadow: shadowSide, light: lightD, extra: <path d={hairShadow} fill={shade(S, 0.12)} opacity={0.4} />})}</g>);
  // yanak allığı
  const bl = 0.22 + e.cheek * 0.14;
  g.push(
    <ellipse key="ck1" cx={fx - 33 * (1 + t * 0.15)} cy={26 - e.cheek * 2} rx={13} ry={8} fill="#DA7A62" opacity={bl} />,
    <ellipse key="ck2" cx={fx + 32 * (1 - t * 0.3)} cy={26 - e.cheek * 2} rx={12 * (1 - at * 0.3)} ry={7.5} fill="#DA7A62" opacity={bl} />,
  );
  // alın kırışıkları
  g.push(
    <path key="fw" d={D`M ${fx - 24} -40 Q ${fx} ${-44 - e.browY * 0.3} ${fx + 22} -40 M ${fx - 18} -32 Q ${fx} ${-35 - e.browY * 0.3} ${fx + 16} -32`} stroke={shade(S, 0.14)} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.12 + e.forehead * 0.38} />,
  );
  // saç
  g.push(<g key="hr">{drawHairFront(c, t, fx)}</g>);
  // yakın kulak
  g.push(<g key="ne">{drawEar(c, -sgn * 61 * (sgn > 0 ? kl : kr) + sgn * at * 6, -sgn as -1 | 1, 1)}</g>);
  // gözler
  const eyeY = -3;
  const kNear = 1 + at * 0.04;
  const kFar = 1 - at * 0.3;
  const leftX = fx - 26 - (t > 0 ? t * 3 : t * 8);
  const rightX = fx + 25 - (t > 0 ? t * 8 : t * 3);
  const kL = t >= 0 ? kNear : kFar;
  const kR = t >= 0 ? kFar : kNear;
  g.push(<g key="el">{drawEye(c, leftX, eyeY, kL, e, o, false)}</g>, <g key="er">{drawEye(c, rightX, eyeY, kR, e, o, true)}</g>);
  // kaşlar
  const asym = e.asym ?? 0;
  g.push(
    drawBrow(c, leftX, eyeY - 23, kL, -1, e.browIn, e.browOut - asym * 0.4, e.browY - asym * 0.4),
    drawBrow(c, rightX, eyeY - 23, kR, 1, e.browIn + asym * 0.6, e.browOut + asym, e.browY + asym * 0.6),
  );
  // burun
  const nx = fx * 1.28;
  g.push(<g key="ns">{drawNose(c, nx, t)}</g>);
  // nazolabial kıvrımlar (yaş)
  const smileK = Math.max(0, k);
  g.push(
    <path key="nl" d={D`M ${nx - 17} 20 C ${nx - 26} 30 ${fx - 34 - smileK * 0.6} 46 ${fx - 30 - smileK * 0.4} ${62 + jd * 0.4}`} stroke={shade(S, 0.16)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.35 + smileK * 0.05} />,
    <path key="nr" d={D`M ${nx + 15} 20 C ${nx + 23} 30 ${fx + 30 + smileK * 0.5} 46 ${fx + 27 + smileK * 0.3} ${62 + jd * 0.4}`} stroke={shade(S, 0.16)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={(0.3 + smileK * 0.05) * (1 - at * 0.4)} />,
  );
  // ağız
  const mx = fx * 1.06;
  const msx = 1 - at * 0.14;
  g.push(
    <g key="mo" transform={`translate(${r1(mx + (mouthKey === 'side' ? 4 : 0))} ${r1(49)})`}>
      {drawMouth(c, mouthKey, k, msx)}
    </g>,
  );
  // çene ışığı
  g.push(<ellipse key="ch" cx={co + 8} cy={75 + jd} rx={10} ry={4} fill={tint(S, 0.14)} opacity={0.35} />);
  // bıyık
  g.push(<g key="st">{drawStache(c, fx * 1.12, 25, msx, stacheFor(mouthKey, k))}</g>);
  // gözyaşı
  if (e.tears) {
    g.push(
      <path key="tr" d={D`M ${leftX - 6} 16 C ${leftX - 9} 24 ${leftX - 9} 30 ${leftX - 6} 33 C ${leftX - 3} 30 ${leftX - 3} 24 ${leftX - 6} 16 Z`} fill="#BFE3F7" opacity={0.95} />,
      <circle key="tr2" cx={leftX - 6.5} cy={29} r={1.4} fill="#FFFFFF" />,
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

const drawHairFront = (c: Ctx, t: number, fx: number) => {
  const h = fx * 0.5;
  const outer = D`M -66 6 C -70 -20 -70 -56 -50 -78 C -34 -94 -14 -97 2 -97 C 22 -97 44 -92 58 -76 C 72 -58 71 -22 66 6 L 57 8 C 58 -6 58 -22 54 -34 C ${50 + h * 0.2} -50 ${46 + h * 0.4} -62 ${38 + h * 0.6} -70 C ${30 + h} -70 ${22 + h} -64 ${12 + h} -59 C ${4 + h} -55 ${-4 + h} -55 ${-12 + h} -59 C ${-22 + h} -64 ${-30 + h * 0.6} -70 ${-38 + h * 0.4} -70 C -48 -62 -54 -48 -57 -32 C -59 -18 -59 -4 -58 8 Z`;
  const shadow = D`M -80 -110 L -40 -110 C -54 -90 -60 -60 -56 -30 C -54 -10 -52 0 -50 20 L -80 20 Z M -80 -2 L 80 -2 L 80 30 L -80 30 Z`;
  const salt = D`M -66 6 C -68 -14 -66 -30 -60 -44 C -56 -30 -55 -12 -54 8 Z M 66 6 C 68 -14 67 -30 62 -44 C 58 -30 58 -12 57 8 Z M -40 -84 C -26 -92 -8 -94 6 -94 C -6 -90 -22 -86 -34 -78 Z`;
  const strokes = D`M -50 -70 q 8 -8 18 -10 M -24 -86 q 10 -4 20 -4 M 14 -88 q 10 0 20 6 M 38 -78 q 8 4 12 12 M -62 -30 q 2 -10 6 -18 M 60 -28 q 0 -10 -4 -18 M -8 -72 q 8 -3 16 -2 M 22 -70 q 8 1 14 6`;
  const dark = D`M -38 -78 q 10 -6 22 -8 M 2 -82 q 12 -1 22 3 M -58 -50 q 4 -10 10 -16 M 50 -60 q 6 6 8 14`;
  return (
    <g>
      {surf(c, outer, C.hair, {
        shadow,
        light: salt,
        lightColor: C.hairSalt,
        extra: (
          <>
            <path d={D`M 6 -95 C 30 -95 52 -86 62 -66 C 64 -58 60 -56 56 -62 C 46 -78 28 -86 6 -88 Z`} fill={tint(C.hair, 0.22)} opacity={0.8} />
            <path d={strokes} stroke={C.hairSalt} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.85} />
            <path d={dark} stroke={C.hairDark} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.7} />
          </>
        ),
      })}
      {/* favori */}
      <path d={D`M -60 2 C -60 8 -59 14 -57 18 L -54 18 C -55 12 -55 6 -55 2 Z M 60 2 C 60 8 59 14 57 18 L 54 18 C 55 12 55 6 55 2 Z`} fill={C.hairSalt} opacity={0.9} />
    </g>
  );
};

// ---------------------------------------------------------------- kafa (arkadan)
const drawHeadBack = (c: Ctx, t: number) => {
  // t > 0: baş hafif sağa dönük → sol yanak/bıyık ucu görünür
  const S = C.skin;
  const skull = D`M 0 -86 C 40 -86 62 -60 62 -24 C 63 4 62 26 56 46 C 48 68 30 84 0 87 C -30 84 -48 68 -56 46 C -62 26 -63 4 -62 -24 C -62 -60 -40 -86 0 -86 Z`;
  const hair = D`M -66 8 C -71 -20 -70 -58 -50 -80 C -34 -96 -14 -98 0 -98 C 16 -98 36 -96 52 -80 C 72 -58 71 -20 66 8 C 64 24 60 40 52 52 C 36 60 18 62 0 62 C -18 62 -36 60 -52 52 C -60 40 -64 24 -66 8 Z`;
  const strokes = D`M -40 -70 q 8 6 10 18 M -10 -84 q 4 10 2 22 M 20 -82 q 4 10 2 20 M 44 -64 q -2 10 -6 18 M -54 -20 q 6 8 8 20 M 52 -16 q -4 10 -8 20 M -20 -30 q 4 10 2 20 M 18 -34 q 2 10 0 20 M -2 20 q 2 8 0 16`;
  const g: React.ReactNode[] = [];
  // bıyık uçları yanaktan taşar (imza öğe arkadan da seçilsin)
  g.push(
    <path key="sl" d={D`M -50 34 C -60 36 -68 42 -70 50 C -64 50 -58 48 -52 44 Z`} fill={C.stache} />,
    <path key="sr" d={D`M 50 34 C 60 36 68 42 70 50 C 64 50 58 48 52 44 Z`} fill={shade(C.stache, 0.1)} opacity={0.9 - t * 0.5} />,
  );
  g.push(<g key="sk">{surf(c, skull, S, {shadow: D`M -90 -100 L -30 -100 C -50 -40 -40 20 -10 100 L -90 100 Z`})}</g>);
  g.push(<g key="el">{drawEar(c, -61, -1, 1)}</g>, <g key="er">{drawEar(c, 61, 1, 1)}</g>);
  g.push(
    <g key="hr">
      {surf(c, hair, C.hair, {
        shadow: D`M -90 -110 L -30 -110 C -46 -60 -44 0 -20 80 L -90 80 Z M -80 30 L 80 30 L 80 80 L -80 80 Z`,
        light: D`M -66 8 C -70 -12 -68 -30 -62 -44 C -56 -26 -56 -8 -54 12 Z M 66 8 C 70 -12 68 -30 62 -44 C 56 -26 56 -8 54 12 Z M -30 -88 C -14 -94 14 -94 30 -88 C 14 -84 -14 -84 -30 -88 Z`,
        lightColor: C.hairSalt,
        extra: <path d={strokes} stroke={C.hairSalt} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.75} />,
      })}
    </g>,
  );
  // ense saç bitimi (temiz kesim) + boyun gölgesi
  g.push(<path key="nk" d={D`M -40 58 Q 0 66 40 58`} stroke={C.hairSalt} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />);
  return g;
};

// ---------------------------------------------------------------- eller
type HandKind = 'relax' | 'open' | 'point' | 'grip' | 'palmup';
const drawHand = (c: Ctx, at: P2, rot: number, kind: HandKind, mirror: boolean) => {
  // yerel: bilek (0,0), parmaklar +y yönünde; başparmak -x tarafında (mirror ile çevrilir)
  const S = C.skin;
  let palm: string;
  let thumb: string;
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
      palm = D`M -15 0 C -17 12 -16 26 -10 33 C -2 39 10 37 14 29 C 17 20 17 10 15 0 Z M 2 26 C 2 44 3 58 6 64 C 9 69 15 67 15 61 C 15 50 14 38 14 26 Z`;
      thumb = D`M -13 8 C -22 13 -21 25 -14 28 C -8 30 -6 22 -8 16 Z`;
      lines = D`M -12 28 Q -6 32 0 30`;
      break;
    case 'grip':
      palm = D`M -15 0 C -17 12 -17 26 -12 34 C -4 41 10 39 14 30 C 17 22 17 10 15 0 Z`;
      thumb = D`M -12 6 C -18 4 -24 10 -20 18 C -16 24 -8 22 -6 14 Z`;
      lines = D`M -11 22 Q 0 27 13 22 M -12 29 Q 0 34 12 29`;
      break;
    default:
      palm = D`M -15 0 C -17 14 -16 30 -10 40 C -4 48 8 48 13 40 C 17 32 17 14 15 0 Z`;
      thumb = D`M -14 6 C -24 12 -24 26 -16 30 C -12 31 -10 24 -10 18 Z`;
      lines = D`M -8 32 Q 0 36 10 32 M -6 39 Q 2 42 9 38`;
  }
  const mir = mirror ? -1 : 1;
  const effRot = rot; // rim kompanzasyonu için
  return (
    <g key={nid(c, 'h')} transform={`translate(${r1(at.x)} ${r1(at.y)}) rotate(${r1(rot)}) scale(${mir * 1.16} 1.16)`}>
      {surf(c, palm, S, {
        shadow: D`M -30 -10 L -4 -10 C -6 10 -6 30 -2 70 L -30 70 Z`,
        rot: effRot,
        rimK: 0.75,
      })}
      {surf(c, thumb, tint(S, 0.04), {shadow: D`M -40 18 L 0 18 L 0 40 L -40 40 Z`, rot: effRot, rimK: 0.6})}
      <path d={lines} stroke={shade(S, 0.22)} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

// ---------------------------------------------------------------- kollar
type ArmDef = {s: P2; e: P2; w: P2; hand: HandKind; handRot?: number; mirror: boolean};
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
  const bu = (ws + we) / 2 + 3; // üst kol şişkinliği
  const bf = (we + ww) / 2 + 2.5; // ön kol şişkinliği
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
  const sh = `M ${pt(o1)} L ${pt(oe)} L ${pt(o2)} L ${pt(i2)} L ${pt(ie)} L ${pt(i1)} Z`;
  return {d, sh, u2, n2, ne, sd};
};

const drawArm = (c: Ctx, a: ArmDef, opt: {noHand?: boolean} = {}) => {
  const {d, sh, u2} = limbPath(a.s, a.e, a.w, 22, 19, 16);
  const cuffS = sub(a.w, mul(u2, 15));
  const cuff = limbPath(a.s, cuffS, a.w, 1, 17.5, 17.5);
  // kırışıklar (dirsek)
  const n2 = perp(u2);
  const fold1 = add(a.e, mul(u2, 14));
  const crease = `M ${pt(add(fold1, mul(n2, -10)))} Q ${pt(add(add(fold1, mul(u2, 5)), mul(n2, 0)))} ${pt(add(fold1, mul(n2, 9)))}`;
  const handAt = sub(a.w, mul(u2, 2));
  const rot = deg(Math.atan2(u2.y, u2.x)) - 90 + (a.handRot ?? 0);
  // manşet: kısa segment
  const cuffD = `M ${pt(add(cuffS, mul(n2, 17.5)))} L ${pt(add(a.w, mul(n2, 17.5)))} A 17.5 17.5 0 0 0 ${pt(sub(a.w, mul(n2, 17.5)))} L ${pt(sub(cuffS, mul(n2, 17.5)))} Z`;
  void cuff;
  return (
    <g key={nid(c, 'a')}>
      {surf(c, d, C.shirt, {
        shadow: sh,
        extra: <path d={crease} stroke={shade(C.shirt, 0.2)} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7} />,
      })}
      {surf(c, cuffD, tint(C.shirt, 0.15), {shadow: sh, rimK: 0.8})}
      {opt.noHand ? null : drawHand(c, handAt, rot, a.hand, a.mirror)}
    </g>
  );
};

// ---------------------------------------------------------------- klasör
const drawFolderClosed = (c: Ctx, cx: number, cy: number, rot: number, w = 112, h = 150) => {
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
          </>
        ),
      })}
      <path d={D`M ${-hw + 30} ${-hh + 26} H ${hw - 18} V ${-hh + 52} H ${-hw + 30} Z`} fill={C.paper} />
      <path d={D`M ${-hw + 36} ${-hh + 34} H ${hw - 26} M ${-hw + 36} ${-hh + 44} H ${hw - 40}`} stroke="#8D96A3" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
};

const drawFolderOpen = (c: Ctx, cx: number, cy: number, rot: number) => {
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
    </g>
  );
};

// ---------------------------------------------------------------- kol durumları (ayakta, yerel)
const CX = 12; // 3/4 gövde orta çizgi kayması
const BODY_SX = 1.07; // tıknaz gövde: yatay genişletme (baş hariç)
const LEG_SY = 0.93; // kısa bacak
const SHOE_S = 1.13;
const SH_L: P2 = {x: -94, y: -606};
const SH_R: P2 = {x: 85, y: -606};
type ArmSet = {a: ArmDef; b: ArmDef; folder: 'tuck' | 'open' | 'none'; handsFront?: boolean};
const armSet = (arms: Arms, back: boolean, frame: number, seed: number): ArmSet => {
  const sway = Math.sin((frame + seed * 7) / 26) * 1.2;
  const restA: ArmDef = {s: SH_L, e: {x: -114, y: -474}, w: {x: -100 + sway * 0.3, y: -350}, hand: 'relax', mirror: true, handRot: -6};
  const restB: ArmDef = {s: SH_R, e: {x: 112, y: -474}, w: {x: 108 - sway * 0.3, y: -348}, hand: 'relax', mirror: false, handRot: 4};
  if (back) {
    // arkadan: a = izleyicinin solu (Hasan'ın sol kolu), klasör sağ kolun altında
    const bA: ArmDef = {...restB, s: {x: -SH_R.x, y: SH_R.y}, e: {x: -112, y: -474}, w: {x: -106, y: -348}, mirror: false};
    const bB: ArmDef = {...restA, s: {x: -SH_L.x, y: SH_L.y}, e: {x: 116, y: -478}, w: {x: 100, y: -352}, mirror: true};
    if (arms === 'point') return {a: {s: bA.s, e: {x: -196, y: -566}, w: {x: -306, y: -618}, hand: 'point', mirror: true, handRot: 0}, b: bB, folder: 'tuck'};
    if (arms === 'wave') {
      const wv = Math.sin(frame * 0.32) * 14;
      const e = {x: -188, y: -556};
      const w = add(e, rotV({x: -20, y: -128}, wv));
      return {a: {s: bA.s, e, w, hand: 'open', mirror: false, handRot: -4}, b: bB, folder: 'tuck'};
    }
    if (arms === 'rest') return {a: bA, b: bB, folder: 'tuck'};
    // önde yapılan hareketler: dirsekler bükük, eller gövdenin önünde (görünmez)
    return {
      a: {s: bA.s, e: {x: -122, y: -486}, w: {x: -62, y: -452}, hand: 'relax', mirror: false},
      b: {s: bB.s, e: {x: 122, y: -486}, w: {x: 62, y: -452}, hand: 'relax', mirror: true},
      folder: arms === 'prop' ? 'open' : arms === 'hands-mouth' || arms === 'explain' ? 'tuck' : 'none',
      handsFront: true,
    };
  }
  switch (arms) {
    case 'point':
      return {a: restA, b: {s: SH_R, e: {x: 204, y: -556}, w: {x: 318, y: -610}, hand: 'point', mirror: false, handRot: 0}, folder: 'tuck'};
    case 'wave': {
      const wv = Math.sin(frame * 0.32) * 14;
      const e = {x: 196, y: -552};
      const w = add(e, rotV({x: 22, y: -128}, wv));
      return {a: restA, b: {s: SH_R, e, w, hand: 'open', mirror: true, handRot: 4}, folder: 'tuck'};
    }
    case 'explain':
      return {
        a: {s: SH_L, e: {x: -116, y: -476}, w: {x: -50, y: -428}, hand: 'palmup', mirror: true, handRot: -40},
        b: {s: SH_R, e: {x: 120, y: -478}, w: {x: 196, y: -432}, hand: 'palmup', mirror: false, handRot: -40},
        folder: 'tuck',
      };
    case 'hands-mouth':
      return {
        a: {s: SH_L, e: {x: -100, y: -496}, w: {x: 4, y: -650}, hand: 'open', mirror: true, handRot: -6},
        b: {s: SH_R, e: {x: 112, y: -498}, w: {x: 60, y: -648}, hand: 'open', mirror: false, handRot: 6},
        folder: 'tuck',
        handsFront: true,
      };
    case 'prop':
      return {
        a: {s: SH_L, e: {x: -110, y: -476}, w: {x: -50, y: -452}, hand: 'grip', mirror: true, handRot: -40},
        b: {s: SH_R, e: {x: 128, y: -480}, w: {x: 134, y: -470}, hand: 'grip', mirror: false, handRot: 40},
        folder: 'open',
        handsFront: true,
      };
    default:
      return {a: restA, b: restB, folder: 'tuck'};
  }
};
const FOLDER_OPEN = {x: 44, y: -532, rot: -5};
const FOLDER_TUCK = {x: -82, y: -496, rot: -9};

// ---------------------------------------------------------------- gövde (ayakta, önden 3/4)
const bez = (a: P2, b: P2, cc: P2, d: P2, t: number): P2 => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * cc.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * cc.y + t * t * t * d.y,
  };
};
const VEST_FRONT = D`M ${CX - 40} -648 C ${CX - 70} -646 -96 -640 -110 -620 C -116 -606 -116 -590 -110 -572 C -106 -540 -108 -490 -106 -450 C -105 -420 -105 -380 -103 -350 C -40 -332 50 -330 106 -352 C 114 -390 120 -440 117 -478 C 115 -512 104 -548 100 -566 C 105 -584 108 -604 100 -622 C 88 -640 ${CX + 64} -650 ${CX + 40} -650 Z`;
const VEST_SH = D`M -140 -680 L ${CX - 52} -680 C ${CX - 66} -620 -70 -530 -68 -470 C -66 -430 -70 -380 -72 -320 L -140 -320 Z M -10 -364 C 40 -366 92 -390 120 -440 L 130 -320 L -10 -320 Z`;
const VEST_LI = D`M ${CX + 26} -630 C ${CX + 62} -634 98 -610 102 -570 C 94 -552 ${CX + 54} -548 ${CX + 30} -568 Z`;
const VEST_BACK_SH = D`M -140 -680 L -60 -680 C -70 -580 -72 -480 -70 -320 L -140 -320 Z`;
const VEST_BACK_LI = D`M 20 -644 C 60 -644 100 -624 108 -584 C 82 -584 40 -604 20 -644 Z`;
const drawLegsFront = (c: Ctx) => {
  const T = C.trousers;
  const trousers = D`M -98 -394 C -103 -320 -99 -250 -93 -180 C -89 -120 -88 -80 -88 -40 Q -55 -30 -20 -40 C -20 -100 -16 -200 ${CX - 4} -280 C 20 -200 22 -110 24 -40 Q 57 -30 88 -40 C 89 -90 92 -150 96 -220 C 100 -290 103 -350 101 -394 Z`;
  const sh = D`M -130 -420 L -74 -420 C -73 -300 -72 -160 -70 -10 L -130 -10 Z M ${CX - 30} -420 C ${CX - 14} -350 ${CX - 6} -310 ${CX - 4} -280 C -8 -200 -14 -100 -18 -10 L -32 -10 C -30 -120 -24 -220 ${CX - 8} -290 Z M ${CX + 2} -282 C 14 -200 20 -100 24 -10 L 38 -10 C 34 -120 28 -220 ${CX + 6} -290 Z M -130 -420 L 130 -420 L 130 -360 Q ${CX} -326 -130 -350 Z`;
  const li = D`M -54 -360 C -53 -260 -51 -150 -49 -40 L -44 -40 C -46 -150 -48 -260 -48 -360 Z M 52 -350 C 52 -250 51 -150 50 -40 L 55 -40 C 56 -150 57 -250 57 -350 Z`;
  const folds = D`M -84 -180 q 14 6 24 2 M -20 -170 q -10 6 -20 4 M 26 -176 q 10 6 22 2 M 84 -186 q -10 6 -20 2`;
  const shoeN = D`M -92 -36 C -99 -14 -90 4 -62 4 L -32 4 C -8 4 -3 -10 -12 -25 C -20 -36 -48 -40 -92 -36 Z`;
  const shoeF = D`M 20 -36 C 15 -14 22 4 42 4 L 90 4 C 112 4 115 -12 100 -22 C 86 -30 70 -34 50 -38 Z`;
  return (
    <g>
      <g transform={`scale(${SHOE_S} ${SHOE_S})`}>
      {surf(c, shoeN, C.shoes, {
        shadow: D`M -100 -10 H 0 V 10 H -100 Z M -100 -40 L -66 -40 C -72 -24 -70 -10 -64 0 L -100 0 Z`,
        light: D`M -40 -26 C -30 -28 -20 -24 -18 -18 C -26 -20 -34 -20 -40 -26 Z`,
        lightColor: tint(C.shoes, 0.35),
      })}
      {surf(c, shoeF, C.shoes, {
        shadow: D`M 0 -6 H 110 V 10 H 0 Z M 0 -40 L 30 -40 C 24 -24 26 -12 30 0 L 0 0 Z`,
        light: D`M 66 -22 C 78 -22 88 -18 92 -14 C 84 -14 74 -16 66 -22 Z`,
        lightColor: tint(C.shoes, 0.35),
      })}
      </g>
      <g transform={`scale(${BODY_SX} ${LEG_SY})`}>
      {surf(c, trousers, T, {
        shadow: sh,
        light: li,
        extra: <path d={folds} stroke={shade(T, 0.2)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />,
      })}
      </g>
    </g>
  );
};

const drawTorsoFront = (c: Ctx) => {
  const V = C.vest;
  const vest = VEST_FRONT;
  const vsh = VEST_SH;
  const vli = VEST_LI;
  const hem = D`M -103 -350 C -40 -332 50 -330 106 -352 L 108 -372 C 50 -350 -40 -352 -104 -370 Z`;
  let ribs = '';
  for (let i = 1; i < 30; i++) {
    const q = bez({x: -103, y: -350}, {x: -40, y: -332}, {x: 50, y: -330}, {x: 106, y: -352}, i / 30);
    ribs += D`M ${q.x} ${q.y - 19} L ${q.x} ${q.y - 1} `;
  }
  // gömlek V bölgesi
  const vShirt = D`M ${CX - 42} -648 L ${CX} -532 L ${CX + 42} -650 Q ${CX} -664 ${CX - 42} -648 Z`;
  const neck = D`M ${CX - 33} -690 L ${CX - 35} -630 Q ${CX} -618 ${CX + 35} -630 L ${CX + 33} -690 Z`;
  const collarL = D`M ${CX - 30} -664 C ${CX - 40} -652 ${CX - 50} -636 ${CX - 52} -624 L ${CX - 38} -598 C ${CX - 26} -612 ${CX - 14} -626 ${CX - 4} -634 C ${CX - 12} -644 ${CX - 22} -654 ${CX - 30} -664 Z`;
  const collarR = D`M ${CX + 30} -666 C ${CX + 40} -654 ${CX + 50} -638 ${CX + 52} -626 L ${CX + 40} -600 C ${CX + 28} -614 ${CX + 14} -628 ${CX + 4} -634 C ${CX + 12} -646 ${CX + 22} -656 ${CX + 30} -666 Z`;
  return (
    <g>
      {surf(c, neck, C.skin, {shadow: D`M ${CX - 40} -700 L ${CX + 40} -700 L ${CX + 40} -662 Q ${CX} -650 ${CX - 40} -662 Z M ${CX - 40} -700 L ${CX - 14} -700 L ${CX - 16} -620 L ${CX - 40} -620 Z`, rimK: 0.8})}
      {surf(c, vest, V, {
        shadow: vsh,
        light: vli,
        fill: vestGrad(c),
        extra: (
          <>
            <path d={hem} fill={shade(V, 0.07)} />
            <path d={ribs} stroke={shade(V, 0.22)} strokeWidth={2} opacity={0.6} />
            <path d={D`M ${CX - 50} -560 q 12 6 26 4 M ${CX + 30} -470 q 14 8 32 4 M -80 -470 q 10 6 22 6`} stroke={shade(V, 0.15)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} />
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
  return D`M ${xn} ${yTop} C ${xn + g * 30} ${yTop + 2} ${xo - g * 8} ${yTop + 8} ${xo - g * 2} ${yTop + 28} C ${xo + g * 1} ${yTop + 40} ${xo + g * 1} ${yTop + 50} ${xo} ${yTop + 58} C ${xo - g * 12} ${yTop + 64} ${xo - g * 28} ${yTop + 76} ${xo - g * 38} ${yTop + 96} C ${xo - g * 44} ${yTop + 66} ${xo - g * 52} ${yTop + 28} ${xn} ${yTop} Z`;
};
const capTrim = (xo: number, yTop = -648) => {
  const g = Math.sign(xo);
  return D`M ${xo + g * 1} ${yTop + 56} C ${xo - g * 12} ${yTop + 63} ${xo - g * 28} ${yTop + 75} ${xo - g * 37} ${yTop + 94}`;
};
const drawVestCaps = (c: Ctx, back: boolean) => {
  const V = C.vest;
  const L = back ? {xn: -42, xo: -114} : {xn: CX - 40, xo: -116};
  const R = back ? {xn: 42, xo: 114} : {xn: CX + 40, xo: 106};
  const sh = back ? VEST_BACK_SH : VEST_SH;
  const li = back ? VEST_BACK_LI : VEST_LI;
  return (
    <g>
      {surf(c, capPath(L.xn, L.xo), V, {shadow: sh, light: li, fill: vestGrad(c)})}
      {surf(c, capPath(R.xn, R.xo, back ? -648 : -650), V, {shadow: sh, light: li, fill: vestGrad(c)})}
      <path d={capTrim(L.xo) + ' ' + capTrim(R.xo, back ? -648 : -650)} stroke={shade(V, 0.16)} strokeWidth={6} fill="none" strokeLinecap="round" />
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

const drawTorsoBack = (c: Ctx) => {
  const V = C.vest;
  const vest = D`M -42 -652 C -72 -648 -102 -638 -110 -616 C -116 -598 -112 -576 -106 -558 C -104 -520 -106 -470 -104 -432 C -103 -400 -103 -376 -102 -352 Q 0 -340 102 -352 C 103 -376 103 -400 104 -432 C 106 -470 104 -520 106 -558 C 112 -576 116 -598 110 -616 C 102 -638 72 -648 42 -652 Q 0 -642 -42 -652 Z`;
  const neck = D`M -30 -700 L -32 -640 Q 0 -630 32 -640 L 30 -700 Z`;
  const collar = D`M -40 -654 C -38 -670 -34 -680 -30 -684 Q 0 -676 30 -684 C 34 -680 38 -670 40 -654 Q 0 -644 -40 -654 Z`;
  let ribs = '';
  for (let x = -96; x <= 96; x += 7) {
    const yb = -352 + 12 * (1 - Math.pow(x / 110, 2));
    ribs += D`M ${x} ${yb - 19} L ${x} ${yb - 1} `;
  }
  return (
    <g>
      {surf(c, neck, C.skin, {shadow: D`M -40 -700 L -10 -700 L -14 -620 L -40 -620 Z`, rimK: 0.8})}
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
const SIT_DY = 168; // üst gövde aşağı kayması
const drawChairBack = (c: Ctx) => {
  const W = C.chair;
  const postL = D`M -124 -470 C -126 -400 -124 -300 -120 -220 L -104 -220 C -106 -300 -108 -400 -106 -470 Z`;
  const postR = D`M 108 -472 C 106 -400 104 -300 104 -222 L 120 -222 C 124 -300 126 -400 126 -472 Z`;
  const rail = D`M -134 -486 C -60 -500 60 -502 136 -488 C 140 -474 138 -454 134 -444 C 60 -456 -60 -454 -132 -442 C -138 -454 -138 -474 -134 -486 Z`;
  const rail2 = D`M -116 -392 C -50 -400 50 -400 116 -392 L 116 -374 C 50 -382 -50 -382 -116 -374 Z`;
  const legBL = D`M -98 -210 L -90 -32 L -80 -32 L -84 -210 Z`;
  const legBR = D`M 84 -210 L 82 -32 L 92 -32 L 98 -210 Z`;
  return (
    <g>
      {surf(c, legBL, shade(W, 0.15), {rim: false})}
      {surf(c, legBR, shade(W, 0.15), {rimK: 0.7})}
      {surf(c, postL, W, {shadow: D`M -140 -600 L -114 -600 L -114 -200 L -140 -200 Z`})}
      {surf(c, postR, W, {shadow: D`M 100 -600 L 112 -600 L 112 -200 L 100 -200 Z`})}
      {surf(c, rail2, W, {shadow: D`M -130 -384 H 130 V -360 H -130 Z`})}
      {surf(c, rail, W, {shadow: D`M -140 -460 Q 0 -470 140 -460 L 140 -420 L -140 -420 Z`, light: D`M -100 -492 Q 0 -502 100 -492 L 100 -486 Q 0 -494 -100 -486 Z`, lightColor: tint(W, 0.3)})}
    </g>
  );
};
const drawChairFront = (c: Ctx) => {
  const W = C.chair;
  const seat = D`M -136 -232 C -100 -248 100 -248 138 -232 L 134 -206 C 100 -196 -100 -196 -132 -206 Z`;
  const legFL = D`M -126 -206 L -122 -6 L -106 -6 L -108 -204 Z`;
  const legFR = D`M 110 -204 L 108 -6 L 124 -6 L 128 -206 Z`;
  return (
    <g>
      {surf(c, legFL, W, {shadow: D`M -140 -220 L -118 -220 L -118 0 L -140 0 Z`})}
      {surf(c, legFR, W, {shadow: D`M 100 -220 L 114 -220 L 114 0 L 100 0 Z`})}
      {surf(c, seat, C.chairSeat, {shadow: D`M -160 -216 Q 0 -206 160 -216 L 160 -190 L -160 -190 Z`, light: D`M -110 -240 Q 0 -250 110 -240 L 110 -236 Q 0 -244 -110 -236 Z`, lightColor: tint(C.chairSeat, 0.3)})}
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
      {surf(c, shinL, T, {shadow: D`M -110 -200 L -76 -200 C -74 -140 -72 -80 -70 -20 L -110 -20 Z M -110 -200 L 0 -200 L 0 -176 Q -60 -168 -110 -180 Z`, light: D`M -58 -170 L -54 -40 L -50 -40 L -52 -170 Z`})}
      {surf(c, shinR, T, {shadow: D`M 20 -200 L 46 -200 C 42 -140 40 -80 40 -20 L 20 -20 Z M 0 -200 L 110 -200 L 110 -176 Q 60 -168 0 -180 Z`, light: D`M 62 -168 L 60 -40 L 64 -40 L 66 -168 Z`})}
    </g>
  );
};
const drawThighs = (c: Ctx) => {
  const T = C.trousers;
  const thighs = D`M -106 -262 C -112 -232 -106 -204 -96 -190 C -86 -176 -60 -172 -40 -176 C -24 -180 -8 -183 ${CX} -184 C 24 -180 40 -176 62 -174 C 86 -174 104 -186 106 -206 C 108 -226 106 -248 102 -262 C 40 -270 -40 -270 -106 -262 Z`;
  return (
    <g>
      {surf(c, thighs, T, {
        shadow: D`M -130 -270 L -80 -270 C -84 -230 -80 -200 -70 -170 L -130 -170 Z M -130 -280 L 130 -280 L 130 -250 Q 0 -240 -130 -252 Z M ${CX - 14} -240 C ${CX - 8} -220 ${CX - 2} -200 ${CX} -186 L ${CX + 6} -186 C ${CX + 4} -206 ${CX} -224 ${CX - 4} -240 Z`,
        light: D`M -70 -214 C -50 -220 -30 -218 -20 -210 C -36 -206 -54 -206 -70 -214 Z M 30 -212 C 50 -218 70 -216 84 -208 C 66 -204 46 -204 30 -212 Z`,
      })}
    </g>
  );
};

// ---------------------------------------------------------------- ana bileşen
const BASE_T: Record<string, number> = {stand: 0.42, sit: 0.42, bust: 0.36, 'stand-back': 0.3};

export const Hasan: React.FC<HasanProps> = (p) => {
  const frame = useCurrentFrame();
  const rawId = useId();
  const uid = 'h' + rawId.replace(/[^a-zA-Z0-9]/g, '');
  const scale = p.scale ?? 1;
  const seed = p.seed ?? 0;
  const expr: Expr = p.expr ?? 'neutral';
  const arms: Arms = p.arms ?? 'rest';
  const e = EXPR[expr];
  const flip = !!p.flip;
  const rim = {...DEFAULT_RIM, ...(p.rim ?? {})};
  const rimW = clamp(2.6 / Math.pow(Math.max(scale, 0.05), 0.5), 1.4, 6);
  const rimDir = (rim.side === 'right' ? -1 : 1) * (flip ? -1 : 1);
  const c: Ctx = {uid, defs: [], grads: new Set(), rimColor: rim.color, rimVec: {x: rimDir * rimW, y: rimW * 0.75}, n: 0};

  const pose = p.pose;
  const back = pose === 'stand-back';
  const br = breathe(frame, seed);
  const bob = seeded(frame, seed, 0.55);
  const bl = blink(frame, seed);
  const look = e.look ?? [0, 0];
  const lookX = p.lookX ?? (arms === 'prop' ? 0.25 : look[0]);
  const lookY = p.lookY ?? (arms === 'prop' ? 0.7 : look[1]);
  const t = (BASE_T[pose] ?? 0.4) + (p.headTurn ?? 0) * 0.5;
  const tilt = (p.headTilt ?? 0) + (e.tilt ?? 0) + bob * 0.8 + (arms === 'prop' ? 4 : 0);
  const set = armSet(arms, back, frame, seed);
  const showFolder = p.folder !== false;

  // nefes: omuz/üst gövde 1.5 px
  const upY = -br * 1.5;
  const headPos = back ? {x: 0, y: -738} : {x: CX + 6, y: -738};

  const head = (
    <g transform={`translate(${r1(headPos.x)} ${r1(headPos.y + upY * 1.2)}) rotate(${r1(tilt)} 0 70)`}>
      {back ? drawHeadBack(c, t) : drawHead(c, {t, expr, mouth: p.mouth, lookX, lookY, blinkAmt: bl})}
    </g>
  );

  const folderTuck = (bk: boolean) =>
    bk
      ? drawFolderClosed(c, 120, -500, 12, 104, 144)
      : drawFolderClosed(c, FOLDER_TUCK.x, FOLDER_TUCK.y, FOLDER_TUCK.rot);

  // üst gövde (gövde + baş + kollar), ayakta koordinatında
  const upper = (sitting: boolean) => {
    const parts: React.ReactNode[] = [];
    const lap = sitting && set.folder === 'tuck' && !back;
    if (back) {
      // arkadan: klasör ve öndeki kollar gövdenin arkasında
      const B = (k: string, n: React.ReactNode) => (
        <g key={k} transform={`scale(${BODY_SX} 1)`}>
          {n}
        </g>
      );
      if (showFolder && set.folder === 'tuck') parts.push(B('fb', folderTuck(true)));
      if (set.handsFront) parts.push(B('af', <>{drawArm(c, set.a)}{drawArm(c, set.b)}</>));
      if (showFolder && set.folder === 'open') parts.push(B('fob', <path d={D`M -150 -470 L 150 -470 L 146 -440 L -146 -440 Z`} fill={C.folder} />));
      parts.push(B('tb', drawTorsoBack(c)));
      parts.push(<g key="hd">{head}</g>);
      if (!set.handsFront) parts.push(B('ar', <>{drawArm(c, set.a)}{drawArm(c, set.b)}</>));
      parts.push(B('cap', drawVestCaps(c, true)));
      return parts;
    }
    const W = (k: string, n: React.ReactNode) => (
      <g key={k} transform={`scale(${BODY_SX} 1)`}>
        {n}
      </g>
    );
    parts.push(W('tf', drawTorsoFront(c)));
    parts.push(<g key="hd">{head}</g>);
    if (sitting) parts.push(<g key="th" transform={`translate(0 ${-SIT_DY})`}>{W('thw', drawThighs(c))}</g>);
    if (showFolder && set.folder === 'tuck' && !lap) parts.push(W('ft', folderTuck(false)));
    if (lap && showFolder) parts.push(W('fl', drawFolderClosed(c, -6, -392, -82, 96, 146)));
    parts.push(W('aa', drawArm(c, set.a, {noHand: set.folder === 'open'})));
    parts.push(W('ab', drawArm(c, set.b, {noHand: set.folder === 'open'})));
    parts.push(W('cap', drawVestCaps(c, false)));
    if (set.folder === 'open' && showFolder) {
      parts.push(W('fo', drawFolderOpen(c, FOLDER_OPEN.x, FOLDER_OPEN.y, FOLDER_OPEN.rot)));
    }
    if (set.folder === 'open') {
      [set.a, set.b].forEach((a, i) => {
        const u2 = norm(sub(a.w, a.e));
        parts.push(W('ph' + i, drawHand(c, sub(a.w, mul(u2, 2)), deg(Math.atan2(u2.y, u2.x)) - 90 + (a.handRot ?? 0), a.hand, a.mirror)));
      });
    }
    return parts;
  };

  let body: React.ReactNode;
  let shadowRx = 120;
  if (pose === 'sit') {
    // oturma: rest kollarında eller kucakta
    const sitSet = arms === 'rest';
    if (sitSet) {
      set.a = {s: SH_L, e: {x: -116, y: -476}, w: {x: -74, y: -398}, hand: 'relax', mirror: true, handRot: -50};
      set.b = {s: SH_R, e: {x: 114, y: -478}, w: {x: 88, y: -394}, hand: 'relax', mirror: false, handRot: 30};
    }
    shadowRx = 150;
    body = (
      <g>
        {drawChairBack(c)}
        <g transform={`scale(${BODY_SX} 1)`}>{drawLegsSit(c)}</g>
        {drawChairFront(c)}
        <g transform={`translate(0 ${SIT_DY + upY})`}>{upper(true)}</g>
      </g>
    );
  } else if (back) {
    body = (
      <g>
        {drawLegsBack(c)}
        <g transform={`translate(0 ${r1(upY)})`}>{upper(false)}</g>
      </g>
    );
  } else {
    body = (
      <g>
        {drawLegsFront(c)}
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
  const sx = flip ? -scale : scale;
  const fid = `${uid}rim`;
  return (
    <g transform={`translate(${r1(p.x)} ${r1(p.y)}) scale(${r1(sx * 1000) / 1000} ${r1(scale * 1000) / 1000})`}>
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
const BUST_CUT = 460; // bust: ayakta y=-460 hattından kırpılır → bust yüksekliği ≈ 360 px (scale=1)

// ---------------------------------------------------------------- çapa noktaları
const toScene = (p: CharacterProps, l: P2): Point => {
  const s = p.scale ?? 1;
  const fx = p.flip ? -1 : 1;
  return {x: p.x + l.x * s * fx, y: p.y + l.y * s};
};
const poseDy = (pose: CharacterProps['pose']) => (pose === 'sit' ? SIT_DY : pose === 'bust' ? BUST_CUT : 0);

export const hasanAnchors: Anchors = {
  head: (p) => {
    const back = p.pose === 'stand-back';
    return toScene(p, {x: back ? 0 : CX + 6, y: -738 + poseDy(p.pose)});
  },
  hands: (p) => {
    const set = armSet(p.arms ?? 'rest', p.pose === 'stand-back', 0, 0);
    if (p.pose === 'sit' && (p.arms ?? 'rest') === 'rest') {
      set.a = {...set.a, e: {x: -116, y: -476}, w: {x: -74, y: -398}};
      set.b = {...set.b, e: {x: 114, y: -478}, w: {x: 88, y: -394}};
    }
    const dy = poseDy(p.pose);
    const handPt = (a: ArmDef) => {
      const u = norm(sub(a.w, a.e));
      const rotd = rotV(u, a.handRot ?? 0);
      const q = add(a.w, mul(rotd, 24));
      return {x: q.x * BODY_SX, y: q.y + dy};
    };
    const A = toScene(p, handPt(set.a));
    const B = toScene(p, handPt(set.b));
    return A.x <= B.x ? {left: A, right: B} : {left: B, right: A};
  },
};

/** Sahne yerleşimi için: ayakta boy ve yakın plan yüksekliği (scale=1) */
export const HASAN_METRICS = {standHeight: 820, sitHeight: 655, bustHeight: 820 - BUST_CUT, bustCut: BUST_CUT} as const;
