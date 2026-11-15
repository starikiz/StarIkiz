// Elif — mühendis anlatıcı (32, kadın). Kişilik: güven veren, net, sıcak.
// İmza öğeler (her pozda, arkadan da): sarı baret · reflektör şeritli turuncu iş yeleği · baretin altından çıkan koyu kahve at kuyruğu.
// Sözleşme: ./contracts.ts. Çizim yerel koordinatta yapılır: ayak tabanı ortası (0,0), yukarı negatif y, scale=1 → boy ≈ 820 px.
// Bileşen bir SVG <g> döndürür; sahnede bir <svg> içine konur.
import React, {createContext, useContext, useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {Anchors, Arms, CharacterProps, Expr, MouthShape, Point} from './contracts';
import {blink, breathe, DEFAULT_RIM, seeded, shade, tint} from './shared';

/** Opsiyonel uzantılar (sözleşmeyi bozmaz). */
export type ElifProps = CharacterProps & {
  /** İfade çapraz geçişi: exprFrom → expr, exprMix 0..1 (sahne `crossfade()` ile verir). */
  exprFrom?: Expr;
  exprMix?: number;
};

export const ELIF_COLORS = {
  skin: '#C98D66',
  hair: '#3B2420',
  hat: '#F5B83D',
  vest: '#EC6A25',
  stripe: '#CCD4DB',
  shirt: '#23858B',
  pants: '#4B505A',
  boot: '#7A4B2A',
  sole: '#2E2622',
  iris: '#6B3E22',
  brow: '#2F1B16',
  lash: '#2A1612',
  lip: '#B8645A',
  mouth: '#4E1C1E',
  tongue: '#D2706A',
  teeth: '#FFFBF4',
  eyeWhite: '#FBF7F1',
  blush: '#E9846C',
  tie: '#1B5E63',
  chairWood: '#A06E40',
  chairMetal: '#8893A0',
  tabletBody: '#2A3340',
  screen: '#173447',
  screenLine: '#86DCEB',
  earring: '#F2C14E',
} as const;
const C = ELIF_COLORS;

// ───────────────────────── geometri sabitleri (yerel, ayakta) ─────────────────────────
const HEAD_Y = -688; // baş merkezi
const NECK_PIVOT = {x: 0, y: -612};
const SL = {x: -64, y: -582}; // ekranda soldaki omuz (Elif'in sağ omzu)
const SR = {x: 66, y: -582};
const SIT_DROP = 144; // oturunca üst gövde bu kadar iner
const BUST_CUT = -440; // yakın planda kesim çizgisi (taban buraya gelir)
const BASE_TURN = -0.35; // 3/4 görünüm: hafif ekranın soluna dönük

type P = Point;
const pt = (x: number, y: number): P => ({x, y});
const f = (n: number) => (Math.round(n * 100) / 100).toString();
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ───────────────────────── ışık bağlamı + 3 tonlu yüzey ─────────────────────────
type Light = {lx: number; ly: number; rim: string; rimW: number; grad: string};
const LightCtx = createContext<Light>({lx: 0.8, ly: -0.6, rim: DEFAULT_RIM.color, rimW: 3, grad: ''});
const useSid = () => 'el_' + useId().replace(/[^a-zA-Z0-9]/g, '') + '_';

/** Bir döndürme grubu: ışık yönünü yerel koordinata çevirir (maskeler doğru tarafa düşsün). */
const Rot: React.FC<{deg: number; x?: number; y?: number; children: React.ReactNode}> = ({deg, x = 0, y = 0, children}) => {
  const L = useContext(LightCtx);
  const r = (-deg * Math.PI) / 180;
  const v = {...L, lx: L.lx * Math.cos(r) - L.ly * Math.sin(r), ly: L.lx * Math.sin(r) + L.ly * Math.cos(r)};
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(deg)})`}>
      <LightCtx.Provider value={v}>{children}</LightCtx.Provider>
    </g>
  );
};

/**
 * Yüzey: ana renk + cel gölge (ışığın tersinde, keskin) + ışık bandı + çok hafif gradyan + ince rim.
 * Bölgeler, şeklin ışığa doğru/ters kaydırılmış kopyasıyla maskelenir → ek path yazmadan her silüete uyar.
 */
const Surface: React.FC<{
  d: string;
  c: string;
  a?: number; // gölge genişliği
  b?: number; // ışık bandı genişliği
  rim?: number; // rim çarpanı (0 = yok)
  noGrad?: boolean;
  children?: React.ReactNode;
}> = ({d, c, a = 8, b, rim = 1, noGrad, children}) => {
  const L = useContext(LightCtx);
  const id = useSid();
  const bb = b ?? a * 0.5;
  const rw = L.rimW * rim;
  const href = '#' + id + 'p';
  const mask = (k: string, s: number) => (
    <mask id={id + k}>
      <rect x={-6000} y={-6000} width={12000} height={12000} fill="#fff" />
      <use href={href} fill="#000" transform={`translate(${f(L.lx * s)} ${f(L.ly * s)})`} />
    </mask>
  );
  return (
    <g>
      <defs>
        <path id={id + 'p'} d={d} />
        {mask('a', a)}
        {bb > 0 ? mask('b', -bb) : null}
        {rw > 0 ? mask('r', -rw) : null}
        {children ? (
          <clipPath id={id + 'c'}>
            <use href={href} />
          </clipPath>
        ) : null}
      </defs>
      <use href={href} fill={c} />
      {children ? <g clipPath={`url(#${id}c)`}>{children}</g> : null}
      <use href={href} fill={shade(c, 0.36)} opacity={0.56} mask={`url(#${id}a)`} />
      {bb > 0 ? <use href={href} fill={tint(c, 0.32)} opacity={0.5} mask={`url(#${id}b)`} /> : null}
      {!noGrad && L.grad ? <use href={href} fill={`url(#${L.grad})`} /> : null}
      {rw > 0 ? <use href={href} fill={L.rim} opacity={0.92} mask={`url(#${id}r)`} /> : null}
    </g>
  );
};

// ───────────────────────── path yardımcıları ─────────────────────────
const norm = (x: number, y: number) => {
  const l = Math.hypot(x, y) || 1;
  return {x: x / l, y: y / l};
};
/** İki uç arasında yuvarlak uçlu, konik kapsül. */
const capsule = (p: P, q: P, r1: number, r2: number) => {
  const d = norm(q.x - p.x, q.y - p.y);
  const n = {x: -d.y, y: d.x};
  return `M${f(p.x + n.x * r1)} ${f(p.y + n.y * r1)}L${f(q.x + n.x * r2)} ${f(q.y + n.y * r2)}A${f(r2)} ${f(r2)} 0 0 0 ${f(q.x - n.x * r2)} ${f(q.y - n.y * r2)}L${f(p.x - n.x * r1)} ${f(p.y - n.y * r1)}A${f(r1)} ${f(r1)} 0 0 0 ${f(p.x + n.x * r1)} ${f(p.y + n.y * r1)}Z`;
};
/** Köşeleri hafif yuvarlatılmış bant (kıvrılmış kol manşeti). */
const band = (p: P, q: P, r: number) => {
  const d = norm(q.x - p.x, q.y - p.y);
  const n = {x: -d.y, y: d.x};
  const o = (b: P, nn: number, dd: number) => `${f(b.x + n.x * nn + d.x * dd)} ${f(b.y + n.y * nn + d.y * dd)}`;
  return `M${o(p, r, 2.5)}L${o(q, r, -2.5)}Q${o(q, r, 0)} ${o(q, r - 2.5, 0)}L${o(q, -r + 2.5, 0)}Q${o(q, -r, 0)} ${o(q, -r, -2.5)}L${o(p, -r, 2.5)}Q${o(p, -r, 0)} ${o(p, -r + 2.5, 0)}L${o(p, r - 2.5, 0)}Q${o(p, r, 0)} ${o(p, r, 2.5)}Z`;
};
/** Üç noktalı uzuv (dirsekte yumuşak büküm). */
const limb = (S: P, E: P, W: P, r0: number, r1: number, r2: number) => {
  const d1 = norm(E.x - S.x, E.y - S.y);
  const d2 = norm(W.x - E.x, W.y - E.y);
  const n1 = {x: -d1.y, y: d1.x};
  const n2 = {x: -d2.y, y: d2.x};
  const nm = norm(n1.x + n2.x, n1.y + n2.y);
  const k = r1 / Math.max(0.45, nm.x * n1.x + nm.y * n1.y);
  const o = (p: P, n: P, r: number) => `${f(p.x + n.x * r)} ${f(p.y + n.y * r)}`;
  return (
    `M${o(S, n1, r0)}L${o(E, n1, r1)}Q${o(E, nm, k)} ${o(E, n2, r1)}L${o(W, n2, r2)}` +
    `A${f(r2)} ${f(r2)} 0 0 0 ${o(W, n2, -r2)}L${o(E, n2, -r1)}Q${o(E, nm, -k)} ${o(E, n1, -r1)}L${o(S, n1, -r0)}` +
    `A${f(r0)} ${f(r0)} 0 0 0 ${o(S, n1, r0)}Z`
  );
};
/** 2 kemikli IK: omuz S, bilek hedefi T. bend=+1/-1 dirsek tarafı. */
const ik = (S: P, T: P, L1: number, L2: number, bend: number) => {
  const dx = T.x - S.x;
  const dy = T.y - S.y;
  const d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - 0.5);
  const base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const ang = base + bend * a;
  const E = pt(S.x + Math.cos(ang) * L1, S.y + Math.sin(ang) * L1);
  const w = norm(T.x - E.x, T.y - E.y);
  const W = pt(E.x + w.x * L2, E.y + w.y * L2);
  return {E, W};
};

// ───────────────────────── ifade parametreleri ─────────────────────────
type MouthKey = MouthShape | 'smile' | 'grin' | 'frown' | 'o' | 'flat' | 'wobble' | 'laugh' | 'worried' | 'side';
type EP = {
  open: number; // üst kapak açıklığı
  kIn: number; // üst kapak iç köşe yüksekliği
  kOut: number; // dış köşe
  lower: number; // alt kapak kalkışı (gülümseyen göz)
  iris: number;
  happyClosed: number; // ^^ göz
  bInL: number; bOutL: number; bInR: number; bOutR: number; // kaş kalkışı (px)
  arch: number;
  squeeze: number; // kaşlar ortada birleşir
  smile: number; // ağız köşeleri
  blush: number;
  tear: number;
  bags: number;
  lookX: number;
  lookY: number;
  tilt: number;
  mouth: MouthKey;
};
const EXPR: Record<Expr, EP> = {
  neutral: {open: 1, kIn: 1, kOut: 1, lower: 0.1, iris: 1, happyClosed: 0, bInL: 0, bOutL: 0, bInR: 0, bOutR: 0, arch: 4, squeeze: 0, smile: 0.45, blush: 0.3, tear: 0, bags: 0, lookX: 0, lookY: 0, tilt: 0, mouth: 'smile'},
  happy: {open: 0.92, kIn: 1, kOut: 1.05, lower: 0.42, iris: 1, happyClosed: 0, bInL: 4, bOutL: 3, bInR: 4, bOutR: 3, arch: 6, squeeze: 0, smile: 1, blush: 0.55, tear: 0, bags: 0, lookX: 0, lookY: 0, tilt: -2, mouth: 'grin'},
  sad: {open: 0.82, kIn: 1.18, kOut: 0.62, lower: 0.05, iris: 1, happyClosed: 0, bInL: 8, bOutL: -3, bInR: 8, bOutR: -3, arch: 1, squeeze: 2, smile: -0.8, blush: 0.2, tear: 0, bags: 0, lookX: 0, lookY: 0.45, tilt: 3, mouth: 'frown'},
  surprised: {open: 1.22, kIn: 1, kOut: 1, lower: 0, iris: 0.82, happyClosed: 0, bInL: 11, bOutL: 9, bInR: 11, bOutR: 9, arch: 8, squeeze: 0, smile: 0, blush: 0.25, tear: 0, bags: 0, lookX: 0, lookY: -0.1, tilt: -2, mouth: 'o'},
  tired: {open: 0.52, kIn: 0.95, kOut: 0.8, lower: 0.12, iris: 1, happyClosed: 0, bInL: -1, bOutL: -3, bInR: -1, bOutR: -3, arch: 2, squeeze: 0, smile: -0.2, blush: 0.1, tear: 0, bags: 1, lookX: 0, lookY: 0.25, tilt: 4, mouth: 'flat'},
  teary: {open: 1.02, kIn: 1.15, kOut: 0.78, lower: 0.2, iris: 1.06, happyClosed: 0, bInL: 9, bOutL: -1, bInR: 9, bOutR: -1, arch: 2, squeeze: 3, smile: -0.6, blush: 0.75, tear: 1, bags: 0, lookX: 0, lookY: 0.1, tilt: 2, mouth: 'wobble'},
  laugh: {open: 0.9, kIn: 1, kOut: 1, lower: 0.5, iris: 1, happyClosed: 1, bInL: 7, bOutL: 5, bInR: 7, bOutR: 5, arch: 7, squeeze: 0, smile: 1.2, blush: 0.8, tear: 0, bags: 0, lookX: 0, lookY: 0, tilt: -5, mouth: 'laugh'},
  worried: {open: 1.06, kIn: 1.12, kOut: 0.85, lower: 0.05, iris: 0.92, happyClosed: 0, bInL: 9, bOutL: 0, bInR: 9, bOutR: 0, arch: 1, squeeze: 4, smile: -0.4, blush: 0.25, tear: 0, bags: 0, lookX: 0.35, lookY: 0.05, tilt: 1, mouth: 'worried'},
  thinking: {open: 0.92, kIn: 0.9, kOut: 1, lower: 0.15, iris: 1, happyClosed: 0, bInL: -2, bOutL: 0, bInR: 9, bOutR: 6, arch: 5, squeeze: 0, smile: 0.1, blush: 0.25, tear: 0, bags: 0, lookX: 0.55, lookY: -0.6, tilt: -3, mouth: 'side'},
};
const mixEP = (a: EP, b: EP, t: number): EP => {
  const o = {...b};
  (Object.keys(b) as (keyof EP)[]).forEach((k) => {
    if (k !== 'mouth') (o as Record<string, number | MouthKey>)[k] = lerp(a[k] as number, b[k] as number, t);
  });
  o.mouth = t < 0.5 ? a.mouth : b.mouth;
  return o;
};

// ───────────────────────── göz, kaş, ağız ─────────────────────────
const Eye: React.FC<{x: number; y: number; sx: number; side: 1 | -1; ep: EP; bl: number; lx: number; ly: number}> = ({x, y, sx, side, ep, bl, lx, ly}) => {
  const id = useSid();
  const w = 13 * sx;
  const h = 15;
  const open = ep.open * (1 - bl);
  const I = pt(-side * w * 0.95, 2);
  const O = pt(side * w, -1.5);
  const lash = C.lash;
  if (ep.happyClosed > 0.5) {
    // ^^ gülen göz
    return (
      <g transform={`translate(${f(x)} ${f(y)})`}>
        <path d={`M${f(-w)} 3Q0 ${-13} ${f(w)} 3`} fill="none" stroke={lash} strokeWidth={3.8} strokeLinecap="round" />
        <path d={`M${f(O.x - side * 1)} 2q${f(side * 3)} -1 ${f(side * 6)} -4`} fill="none" stroke={lash} strokeWidth={2.2} strokeLinecap="round" />
      </g>
    );
  }
  if (open < 0.16) {
    // kapalı (kırpma) — yumuşak aşağı kavis + kirpik
    return (
      <g transform={`translate(${f(x)} ${f(y)})`}>
        <path d={`M${f(-w)} 0Q0 7 ${f(w)} 0`} fill="none" stroke={lash} strokeWidth={3.4} strokeLinecap="round" />
        <path d={`M${f(O.x * 0.98)} 0.5q${f(side * 4)} 0 ${f(side * 6)} -3`} fill="none" stroke={lash} strokeWidth={2.2} strokeLinecap="round" />
      </g>
    );
  }
  const top = -h * 1.3 * open;
  const bot = h * 0.95 * (1 - ep.lower * 0.7) * Math.min(1, open + 0.35);
  const topPath = `M${f(I.x)} ${f(I.y)}C${f(I.x + side * w * 0.12)} ${f(top * ep.kIn)} ${f(O.x - side * w * 0.28)} ${f(top * ep.kOut)} ${f(O.x)} ${f(O.y)}`;
  const botPath = `C${f(O.x - side * w * 0.15)} ${f(bot)} ${f(I.x + side * w * 0.22)} ${f(bot)} ${f(I.x)} ${f(I.y)}Z`;
  const eyeD = topPath + botPath;
  const ir = 9.4 * ep.iris * Math.min(1.08, sx + 0.04);
  const ix = clamp(lx, -1, 1) * w * 0.4;
  const iy = clamp(ly, -1, 1) * 4.5 + 1.5;
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <defs>
        <clipPath id={id}>
          <path d={eyeD} />
        </clipPath>
      </defs>
      <path d={eyeD} fill={C.eyeWhite} />
      <g clipPath={`url(#${id})`}>
        {/* kapak gölgesi */}
        <ellipse cx={0} cy={top * 0.7} rx={w * 1.4} ry={5.5} fill={shade(C.eyeWhite, 0.14)} />
        <circle cx={ix} cy={iy} r={ir} fill={C.iris} />
        <path d={`M${f(ix - ir)} ${f(iy)}A${f(ir)} ${f(ir)} 0 0 1 ${f(ix + ir)} ${f(iy)}Z`} fill={shade(C.iris, 0.3)} />
        <path d={`M${f(ix - ir * 0.8)} ${f(iy + ir * 0.35)}A${f(ir * 0.85)} ${f(ir * 0.85)} 0 0 0 ${f(ix + ir * 0.8)} ${f(iy + ir * 0.35)}Z`} fill={tint(C.iris, 0.3)} />
        <circle cx={ix} cy={iy} r={ir * 0.5} fill="#1D110E" />
        <circle cx={ix + ir * 0.36} cy={iy - ir * 0.42} r={ir * (ep.tear > 0.5 ? 0.42 : 0.34)} fill="#fff" />
        <circle cx={ix - ir * 0.38} cy={iy + ir * 0.42} r={ir * 0.15} fill="#fff" opacity={0.9} />
        {ep.tear > 0.01 ? <path d={`M${f(I.x)} ${f(bot * 0.62)}Q0 ${f(bot * 0.95)} ${f(O.x)} ${f(bot * 0.55)}`} fill="none" stroke="#CFEAF6" strokeWidth={2.4} opacity={0.9 * ep.tear} /> : null}
      </g>
      {/* alt kirpik çizgisi (ince) */}
      <path d={`M${f(O.x - side * 1.5)} ${f(O.y + 1)}C${f(O.x - side * w * 0.15)} ${f(bot)} ${f(I.x + side * w * 0.22)} ${f(bot)} ${f(I.x + side * 2)} ${f(I.y + 0.6)}`} fill="none" stroke={lash} strokeWidth={1.2} opacity={0.35} />
      {/* üst kirpik çizgisi + dış köşe kanadı */}
      <path d={topPath} fill="none" stroke={lash} strokeWidth={3.6} strokeLinecap="round" />
      <path d={`M${f(O.x - side * 2)} ${f(O.y - 0.5)}q${f(side * 4)} -1 ${f(side * 6.5)} -5`} fill="none" stroke={lash} strokeWidth={2.4} strokeLinecap="round" />
      {ep.bags > 0.01 ? <path d={`M${f(I.x + side * 3)} ${f(bot + 5)}Q0 ${f(bot + 9)} ${f(O.x - side * 3)} ${f(bot + 3)}`} fill="none" stroke={shade(C.skin, 0.25)} strokeWidth={2} opacity={0.6 * ep.bags} strokeLinecap="round" /> : null}
      {ep.tear > 0.01 ? (
        <path
          d={`M${f(O.x - side * 3)} ${f(bot + 3)}c${f(side * 3)} 5 ${f(side * 5)} 9 ${f(side * 5)} 12a5 5 0 0 1 -10 0c0 -3 2 -7 5 -12z`}
          transform={`translate(${f(side * 2)} 0) scale(${f(0.6 + 0.4 * ep.tear)})`}
          fill="#BFE6F7"
          opacity={0.92 * ep.tear}
        />
      ) : null}
    </g>
  );
};

const Brow: React.FC<{x: number; y: number; side: 1 | -1; inner: number; outer: number; arch: number; squeeze: number; len?: number}> = ({x, y, side, inner, outer, arch, squeeze, len = 30}) => {
  const th = 7;
  const ix = x - (side * len) / 2 + side * squeeze;
  const iy = y - inner;
  const ox = x + (side * len) / 2;
  const oy = y - outer + 2.5;
  const mx = (ix + ox) / 2;
  const my = (iy + oy) / 2 - arch;
  const d = `M${f(ix)} ${f(iy - th / 2)}Q${f(mx)} ${f(my - th * 0.55)} ${f(ox)} ${f(oy)}Q${f(mx)} ${f(my + th * 0.45)} ${f(ix)} ${f(iy + th / 2)}Q${f(ix - side * 3.5)} ${f(iy)} ${f(ix)} ${f(iy - th / 2)}Z`;
  return <path d={d} fill={C.brow} />;
};

/** Ağız: yerel merkez (0,0). */
const Mouth: React.FC<{k: MouthKey; smile: number}> = ({k, smile}) => {
  const id = useSid();
  const line = '#7C3A32';
  const lipHi = (y: number, w: number) => <ellipse cx={0} cy={y} rx={w} ry={2.4} fill={tint(C.lip, 0.25)} opacity={0.55} />;
  const stroke = (d: string, wdt = 3) => <path d={d} fill="none" stroke={line} strokeWidth={wdt} strokeLinecap="round" strokeLinejoin="round" />;
  const cl = smile * 4; // köşe kalkışı
  /** Açık ağız: genişlik, üst/alt yükseklik, diş ve dil. */
  const open = (w: number, ht: number, hb: number, o: {tt?: number; tb?: number; tongue?: number; tongueUp?: boolean; c?: number; round?: boolean; lowerLip?: boolean} = {}) => {
    const c = o.c ?? cl;
    const d = o.round
      ? `M${f(-w / 2)} 0C${f(-w / 2)} ${f(-ht * 1.3)} ${f(w / 2)} ${f(-ht * 1.3)} ${f(w / 2)} 0C${f(w / 2)} ${f(hb * 1.3)} ${f(-w / 2)} ${f(hb * 1.3)} ${f(-w / 2)} 0Z`
      : `M${f(-w / 2)} ${f(-c)}C${f(-w * 0.32)} ${f(-ht * 1.25 - c * 0.3)} ${f(w * 0.32)} ${f(-ht * 1.25 - c * 0.3)} ${f(w / 2)} ${f(-c)}C${f(w * 0.42)} ${f(hb * 1.3)} ${f(-w * 0.42)} ${f(hb * 1.3)} ${f(-w / 2)} ${f(-c)}Z`;
    const te = -ht + (o.tt ?? 0);
    const be = hb - (o.tb ?? 0);
    return (
      <g>
        <defs>
          <clipPath id={id}>
            <path d={d} />
          </clipPath>
        </defs>
        <path d={d} fill={C.mouth} />
        <g clipPath={`url(#${id})`}>
          {o.tongue ? (o.tongueUp ? <ellipse cx={0} cy={-ht * 0.25} rx={w * 0.22} ry={ht * 0.95} fill={C.tongue} /> : <ellipse cx={0} cy={hb * 0.95} rx={w * 0.34} ry={hb * 0.55 * o.tongue} fill={C.tongue} />) : null}
          {o.tt ? <path d={`M${f(-w)} -60H${f(w)}V${f(te)}Q0 ${f(te + 1.5)} ${f(-w)} ${f(te)}Z`} fill={C.teeth} /> : null}
          {o.tt ? <path d={`M${f(-w)} ${f(te - 1.6)}H${f(w)}V${f(te)}Q0 ${f(te + 1.5)} ${f(-w)} ${f(te)}Z`} fill={shade(C.teeth, 0.12)} /> : null}
          {o.tb ? <path d={`M${f(-w)} 60H${f(w)}V${f(be)}Q0 ${f(be - 1.5)} ${f(-w)} ${f(be)}Z`} fill={shade(C.teeth, 0.06)} /> : null}
        </g>
        {o.lowerLip ? <path d={`M${f(-w * 0.42)} ${f(hb * 0.2)}Q0 ${f(hb * 1.6)} ${f(w * 0.42)} ${f(hb * 0.2)}Q0 ${f(hb * 0.75)} ${f(-w * 0.42)} ${f(hb * 0.2)}Z`} fill={C.lip} /> : null}
        {lipHi(hb * 1.05 + 4, w * 0.2)}
      </g>
    );
  };
  switch (k) {
    case 'X':
      return <g>{stroke(`M-10 ${f(-cl * 0.6)}Q0 ${f(2 + cl * 0.4)} 10 ${f(-cl * 0.6)}`, 2.8)}{lipHi(5.5, 5)}</g>;
    case 'A':
      return (
        <g>
          <ellipse cx={0} cy={1} rx={13} ry={4.6} fill={C.lip} opacity={0.55} />
          {stroke(`M-12 ${f(-cl * 0.5)}Q0 ${f(1 + cl * 0.2)} 12 ${f(-cl * 0.5)}`, 3.4)}
          {lipHi(6, 6)}
        </g>
      );
    case 'B':
      return open(28, 6, 6, {tt: 4.6, tb: 4.2});
    case 'C':
      return open(30, 9, 10, {tt: 6, tongue: 0.6});
    case 'D':
      return open(28, 11, 22, {tt: 6, tongue: 1});
    case 'E':
      return open(18, 11, 12, {tt: 4, tongue: 0.7, round: true});
    case 'F':
      return (
        <g>
          <ellipse cx={0} cy={1} rx={10} ry={9} fill={C.lip} />
          <ellipse cx={0} cy={1} rx={5.2} ry={5.6} fill={C.mouth} />
          <ellipse cx={-2} cy={6.5} rx={4} ry={1.6} fill={tint(C.lip, 0.3)} opacity={0.7} />
        </g>
      );
    case 'G':
      return (
        <g>
          <path d="M-13 0C-8 -3 8 -3 13 0C9 9 -9 9 -13 0Z" fill={C.lip} />
          <path d="M-12 -2.5C-6 -6 6 -6 12 -2.5L11 2Q0 3.6 -11 2Z" fill={C.teeth} />
          <path d="M-11 2Q0 3.6 11 2" fill="none" stroke={shade(C.teeth, 0.25)} strokeWidth={1} />
          <path d="M-12 -2.5C-6 -6 6 -6 12 -2.5" fill="none" stroke={line} strokeWidth={1.6} strokeLinecap="round" />
          {lipHi(6.5, 5)}
        </g>
      );
    case 'H':
      return open(26, 10, 12, {tt: 5, tongue: 1, tongueUp: true});
    case 'smile':
      return <g>{stroke(`M-12 ${f(-2 - cl * 0.8)}Q0 ${f(5 + cl * 0.4)} 12 ${f(-2 - cl * 0.8)}`, 3)}{lipHi(7.5, 5)}</g>;
    case 'grin':
      return open(31, 3, 12, {tt: 5, tongue: 0.75, c: 5});
    case 'frown':
      return <g>{stroke(`M-10 4Q0 ${f(-3)} 10 4`, 3)}{lipHi(7.5, 4)}</g>;
    case 'o':
      return open(15, 9, 10, {tt: 2.5, tongue: 0.5, round: true});
    case 'flat':
      return <g>{stroke('M-9 1.5Q0 0.5 9 2.5', 2.8)}</g>;
    case 'wobble':
      return <g>{stroke('M-11 4C-7 -1 -4 3 0 0.5C4 -2 7 2 11 4', 2.8)}{lipHi(7.5, 4)}</g>;
    case 'laugh':
      return open(38, 3, 20, {tt: 7, tongue: 1, c: 7});
    case 'worried':
      return <g>{stroke('M-9 2.5Q-4.5 -1.5 0 1Q4.5 3.5 9 0.5', 2.8)}</g>;
    case 'side':
      return <g>{stroke('M-5 1.5Q4 3 12 -2.5', 2.8)}{lipHi(6, 4)}</g>;
  }
  return null;
};

// ───────────────────────── baş ─────────────────────────
type HeadP = {turn: number; ep: EP; bl: number; lx: number; ly: number; mouth: MouthKey; sway: number; layer: 'back' | 'front'; back: boolean};

const Hat: React.FC<{cx: number; t: number; back: boolean}> = ({cx, t, back}) => {
  const brim = `M${f(cx - 86)} -48C${f(cx - 88)} -36 ${f(cx - 52)} ${back ? -36 : -30} ${f(cx - 8)} ${back ? -36 : -30}C${f(cx + 40)} ${back ? -36 : -30} ${f(cx + 84)} -36 ${f(cx + 84)} -48C${f(cx + 84)} -58 ${f(cx + 50)} -63 ${f(cx)} -63C${f(cx - 50)} -63 ${f(cx - 86)} -58 ${f(cx - 86)} -48Z`;
  const dome = `M${f(cx - 66)} -52C${f(cx - 68)} -102 ${f(cx - 36)} -132 ${f(cx + 2)} -132C${f(cx + 44)} -132 ${f(cx + 70)} -102 ${f(cx + 68)} -52C${f(cx + 30)} -45 ${f(cx - 30)} -45 ${f(cx - 66)} -52Z`;
  const rx = back ? cx : cx + t * 34;
  const ridge = `M${f(rx - 9)} -49C${f(rx - 10)} -90 ${f(cx - 8)} -126 ${f(cx + 2)} -131C${f(cx + 12)} -126 ${f(rx + 10)} -90 ${f(rx + 9)} -49Z`;
  return (
    <g>
      <Surface d={brim} c={shade(C.hat, 0.06)} a={4} b={2} />
      {/* siperin alt kenarı (kalınlık) */}
      <path d={`M${f(cx - 86)} -48C${f(cx - 88)} -36 ${f(cx - 52)} ${back ? -36 : -30} ${f(cx - 8)} ${back ? -36 : -30}C${f(cx + 40)} ${back ? -36 : -30} ${f(cx + 84)} -36 ${f(cx + 84)} -48L${f(cx + 84)} -44C${f(cx + 84)} -32 ${f(cx + 40)} ${back ? -31 : -25} ${f(cx - 8)} ${back ? -31 : -25}C${f(cx - 52)} ${back ? -31 : -25} ${f(cx - 88)} -32 ${f(cx - 86)} -44Z`} fill={shade(C.hat, 0.3)} />
      <Surface d={dome} c={C.hat} a={13} b={6}>
        {/* kubbe alt gölgesi (siper hizası) */}
        <path d={`M${f(cx - 80)} -62C${f(cx - 30)} -54 ${f(cx + 30)} -54 ${f(cx + 80)} -62V-40H${f(cx - 80)}Z`} fill={shade(C.hat, 0.12)} />
      </Surface>
      <Surface d={ridge} c={tint(C.hat, 0.06)} a={4} b={2} />
      {/* parlak plastik yansıması */}
      <path d={`M${f(cx + 22)} -120C${f(cx + 42)} -116 ${f(cx + 56)} -100 ${f(cx + 58)} -82C${f(cx + 50)} -96 ${f(cx + 40)} -108 ${f(cx + 22)} -120Z`} fill="#FFF6DD" opacity={0.75} />
      <ellipse cx={cx + 14} cy={-122} rx={5} ry={2.4} fill="#FFF6DD" opacity={0.6} transform={`rotate(12 ${f(cx + 14)} -122)`} />
    </g>
  );
};

const Head: React.FC<HeadP> = ({turn, ep, bl, lx, ly, mouth, sway, layer, back}) => {
  const fx = turn * 16;
  const cx = turn * 8;
  const skin = C.skin;
  const hair = C.hair;
  if (back) {
    // ── ARKADAN ──
    if (layer === 'back') return null;
    const pony = `M-16 -38C-30 -10 -31 30 -23 64C-17 92 -12 114 -5 136C-1 128 3 130 7 141C11 120 21 96 25 64C29 30 25 -8 16 -38Z`;
    return (
      <g>
        {[-1, 1].map((s) => (
          <Surface key={s} d={`M${s * 52} -2C${s * 64} -10 ${s * 70} 6 ${s * 66} 22C${s * 63} 32 ${s * 56} 34 ${s * 52} 30Z`} c={skin} a={3} />
        ))}
        <Surface d="M-62 -44C-66 -6 -60 30 -42 56C-28 70 28 70 42 56C60 30 66 -6 62 -44Z" c={hair} a={12} b={6}>
          <path d="M-30 -40C-26 -6 -18 30 -8 58M30 -40C26 -6 18 30 8 58" fill="none" stroke={shade(hair, 0.25)} strokeWidth={3} opacity={0.7} />
          <path d="M18 -40C30 -14 34 14 30 40" fill="none" stroke={tint(hair, 0.3)} strokeWidth={4} opacity={0.7} strokeLinecap="round" />
        </Surface>
        <Rot deg={sway} x={0} y={-36}>
          <g transform="translate(0 36)">
            <Surface d={pony} c={hair} a={7} b={4}>
              <path d="M-6 -20C-10 20 -8 70 -2 120M6 -20C8 30 8 70 4 110" fill="none" stroke={shade(hair, 0.28)} strokeWidth={2.4} opacity={0.75} />
              <path d="M8 -10C12 30 12 60 8 90" fill="none" stroke={tint(hair, 0.35)} strokeWidth={3} opacity={0.8} strokeLinecap="round" />
            </Surface>
            <Surface d="M-15 -40C-8 -36 8 -36 15 -40L16 -28C8 -24 -8 -24 -16 -28Z" c={C.tie} a={3} b={2} />
          </g>
        </Rot>
        <Hat cx={0} t={0} back />
      </g>
    );
  }
  // ── ÖNDEN (3/4) ──
  if (layer === 'back') {
    const pony = `M44 -42C68 -48 88 -28 89 2C90 36 82 70 72 96C67 110 60 120 51 127C58 108 61 84 57 60C53 34 46 8 38 -14Z`;
    return (
      <g>
        <Rot deg={sway} x={52} y={-32}>
          <g transform="translate(-52 32)">
            <Surface d={pony} c={hair} a={8} b={4}>
              <path d="M58 -30C76 -10 78 40 64 108M50 -20C64 10 66 60 56 118" fill="none" stroke={shade(hair, 0.28)} strokeWidth={2.4} opacity={0.75} />
              <path d="M66 -32C82 -14 84 20 80 50" fill="none" stroke={tint(hair, 0.35)} strokeWidth={3.5} opacity={0.8} strokeLinecap="round" />
            </Surface>
          </g>
        </Rot>
        <Surface d={`M-62 -44C-68 -20 -64 6 -56 20L-40 22L40 24C58 40 72 30 74 6C76 -16 72 -36 66 -46Z`} c={shade(hair, 0.08)} a={8} rim={0.8} />
      </g>
    );
  }
  const lk = turn < 0 ? 1 - turn * 0.12 : 1;
  const rk = turn > 0 ? 1 + turn * 0.12 : 1;
  const L = (x: number) => f(x * lk + (turn < 0 ? -turn * 4 : 0));
  const R = (x: number) => f(x * rk - (turn > 0 ? turn * 4 : 0));
  const chin = cx + turn * 4;
  const face = `M${L(-60)} -34C${L(-62)} 4 ${L(-58)} 34 ${L(-43)} 56C${L(-31)} 71 ${f(chin - 13)} 80 ${f(chin)} 80C${f(chin + 14)} 80 ${R(32)} 70 ${R(44)} 56C${R(58)} 36 ${R(62)} 4 ${R(60)} -34C${R(58)} -70 32 -92 0 -92C-32 -92 ${L(-58)} -70 ${L(-60)} -34Z`;
  const earR = turn < 0.2;
  const earL = turn > -0.2;
  const ear = (s: number) => {
    const ex = s * (57 + (s > 0 ? turn * 6 : -turn * 6));
    return (
      <g key={s}>
        <Surface d={`M${f(ex - s * 4)} -2C${f(ex + s * 8)} -12 ${f(ex + s * 14)} 4 ${f(ex + s * 11)} 18C${f(ex + s * 9)} 28 ${f(ex + s * 2)} 31 ${f(ex - s * 3)} 27Z`} c={skin} a={3} b={2} />
        <path d={`M${f(ex + s * 1)} 4C${f(ex + s * 7)} 2 ${f(ex + s * 8)} 12 ${f(ex + s * 5)} 18`} fill="none" stroke={shade(skin, 0.3)} strokeWidth={2.2} strokeLinecap="round" />
        <circle cx={ex + s * 2} cy={28} r={2.3} fill={C.earring} />
        <circle cx={ex + s * 2.6} cy={27.3} r={0.8} fill="#FFF3C4" />
      </g>
    );
  };
  const eyeY = 10;
  const eLx = fx - 25 + turn * 2;
  const eRx = fx + 25 + turn * 2;
  const sxL = 1 + turn * 0.25;
  const sxR = 1 - turn * 0.25;
  const nx = fx - 2 + turn * 8;
  const ny = 32;
  const mx = fx - 1;
  const bangs = `M${L(-64)} -44C${L(-66)} -24 ${L(-62)} -4 ${L(-55)} 10C${L(-53)} -6 ${L(-50)} -16 ${L(-43)} -22C${f(fx - 26)} -16 ${f(fx - 10)} -20 ${f(fx + 6)} -25C${f(fx + 22)} -30 ${R(36)} -32 ${R(50)} -30C${R(56)} -28 ${R(60)} -24 ${R(62)} -19C${R(65)} -30 ${R(66)} -40 ${R(63)} -48ZM${R(44)} -42C${R(54)} -28 ${R(59)} -10 ${R(57)} 8C${R(52)} -4 ${R(46)} -18 ${R(38)} -32Z`;
  return (
    <g>
      {earR ? ear(1) : null}
      {earL ? ear(-1) : null}
      <Surface d={face} c={skin} a={9} b={4}>
        {/* siper gölgesi alnın üstüne düşer */}
        <path d="M-90 -60H90V-34C50 -24 -30 -21 -90 -30Z" fill={shade(skin, 0.2)} />
      </Surface>
      {/* yanak allığı */}
      {[eLx - 4, eRx + 6].map((bx, i) => (
        <ellipse key={i} cx={bx} cy={34} rx={11 * (i ? sxR : sxL)} ry={6} fill={C.blush} opacity={0.18 + ep.blush * 0.35} />
      ))}
      {/* burun */}
      <path d={`M${f(nx - 1)} ${ny - 15}C${f(nx - 5)} ${ny - 7} ${f(nx - 7)} ${ny - 1} ${f(nx - 6)} ${ny + 3}L${f(nx - 2.5)} ${ny + 2}C${f(nx - 4)} ${ny - 3} ${f(nx - 2.5)} ${ny - 8} ${f(nx - 1)} ${ny - 15}Z`} fill={shade(skin, 0.22)} opacity={0.8} />
      <path d={`M${f(nx - 7)} ${ny + 3}C${f(nx - 4)} ${ny + 8} ${f(nx + 4)} ${ny + 8} ${f(nx + 7)} ${ny + 3}C${f(nx + 3)} ${ny + 5} ${f(nx - 3)} ${ny + 5} ${f(nx - 7)} ${ny + 3}Z`} fill={shade(skin, 0.3)} />
      <circle cx={nx + 2} cy={ny - 1} r={2.4} fill={tint(skin, 0.35)} opacity={0.85} />
      {ep.tear > 0.3 ? <circle cx={nx} cy={ny + 1} r={5} fill={C.blush} opacity={0.25 * ep.tear} /> : null}
      <Eye x={eLx} y={eyeY} sx={sxL} side={-1} ep={ep} bl={bl} lx={lx} ly={ly} />
      <Eye x={eRx} y={eyeY} sx={sxR} side={1} ep={ep} bl={bl} lx={lx} ly={ly} />
      <g transform={`translate(${f(mx)} 54)`}>
        <Mouth k={mouth} smile={ep.smile} />
      </g>
      {/* kâkül */}
      <Surface d={bangs} c={hair} a={6} b={3}>
        <path d="M-90 -70H90V-36C40 -32 -40 -32 -90 -38Z" fill={shade(hair, 0.25)} />
        <path d={`M${f(fx - 30)} -30C${f(fx - 10)} -32 ${f(fx + 14)} -36 ${R(40)} -38`} fill="none" stroke={tint(hair, 0.4)} strokeWidth={3} strokeLinecap="round" opacity={0.75} />
      </Surface>
      <Brow x={eLx - 1} y={-13} side={-1} inner={ep.bInL} outer={ep.bOutL} arch={ep.arch} squeeze={ep.squeeze} len={29 * sxL} />
      <Brow x={eRx + 1} y={-13} side={1} inner={ep.bInR} outer={ep.bOutR} arch={ep.arch} squeeze={ep.squeeze} len={30 * sxR} />
      <Hat cx={cx} t={turn} back={false} />
    </g>
  );
};

// ───────────────────────── eller ─────────────────────────
type HandKind = 'relaxed' | 'open' | 'point' | 'grip';
/** El: bilek (0,0), parmaklar +y yönünde. ts: başparmak tarafı. */
const handPath = (k: HandKind, ts: number) => {
  const palm = 'M-9 -2C-11 8 -11 18 -9 25C-7 32 5 33 9 25C11 18 11 8 9 -2Z';
  const fist = 'M-9 -2C-11 8 -11 18 -7 24C-3 28 5 28 9 22C11 15 11 6 9 -2Z';
  const thumb = (a: number, l: number) => {
    const s = pt(ts * 6, 6);
    const e = pt(ts * (6 + Math.sin(a) * l), 6 + Math.cos(a) * l);
    return capsule(s, e, 4.4, 3.4);
  };
  switch (k) {
    case 'relaxed':
      return 'M-8 -2C-10 6 -10 14 -9 20C-9 26 -7 32 -3 34C1 36 6 34 8 28C10 22 10 10 8 -2Z' + capsule(pt(ts * 6.5, 4), pt(ts * 8.5, 19), 4, 3);
    case 'grip':
      return fist + thumb(0.9, 12);
    case 'point':
      return fist + capsule(pt(-ts * 3, 18), pt(-ts * 3.5, 44), 3.6, 3.1) + thumb(0.7, 12);
    case 'open': {
      let d = 'M-10 0C-12 8 -11 16 -10 21L10 21C11 16 12 8 10 0Z';
      const xs = [-7.2, -2.4, 2.4, 7.2];
      const ls = [15, 19, 18, 14];
      const as = [-0.16, -0.05, 0.05, 0.16];
      xs.forEach((x, i) => {
        const xx = x * -ts;
        const a = as[i] * -ts;
        d += capsule(pt(xx, 18), pt(xx + Math.sin(a) * ls[i], 18 + Math.cos(a) * ls[i]), 3.2, 2.8);
      });
      return d + capsule(pt(ts * 8, 7), pt(ts * 19, 19), 4, 3.3);
    }
  }
};
const Hand: React.FC<{k: HandKind; ts: number; at: P; dir: P}> = ({k, ts, at, dir}) => {
  const deg = (Math.atan2(dir.y, dir.x) * 180) / Math.PI - 90;
  return (
    <Rot deg={deg} x={at.x} y={at.y}>
      <g transform="scale(1.3)">
      <Surface d={handPath(k, ts)} c={C.skin} a={4} b={2} rim={0.7}>
        {k === 'relaxed' ? <path d="M-3.5 20l-0.4 11M1.5 21v12M5.5 20l0.4 9" stroke={shade(C.skin, 0.28)} strokeWidth={1.2} strokeLinecap="round" opacity={0.55} /> : null}
        {k === 'grip' || k === 'point' ? <path d="M-6 20q4 3 8 1" fill="none" stroke={shade(C.skin, 0.3)} strokeWidth={1.3} opacity={0.6} /> : null}
      </Surface>
      </g>
    </Rot>
  );
};

// ───────────────────────── kollar ─────────────────────────
type ArmSpec = {T: P; bend: number; hand: HandKind; ts: number; L1?: number; L2?: number; dir?: P};
type ArmSet = {l: ArmSpec; r: ArmSpec};
const armSet = (arms: Arms, pose: CharacterProps['pose'], frame: number, seed: number): ArmSet => {
  const restL: ArmSpec = {T: pt(-80, -368), bend: 1, hand: 'relaxed', ts: 1};
  const restR: ArmSpec = {T: pt(84, -368), bend: -1, hand: 'relaxed', ts: -1};
  if (arms === 'rest' && pose === 'sit') {
    return {
      l: {T: pt(-72, -386), bend: 1, hand: 'relaxed', ts: 1, dir: pt(-0.5, 1)},
      r: {T: pt(-10, -380), bend: -1, hand: 'relaxed', ts: -1, dir: pt(-0.7, 0.75)},
    };
  }
  switch (arms) {
    case 'point':
      return {l: restL, r: {T: pt(258, -612), bend: 1, hand: 'point', ts: -1}};
    case 'wave': {
      const w = Math.sin(frame * 0.32 + seed) * 0.32;
      return {
        l: restL,
        r: {T: pt(124 + w * 14, -756), bend: 1, hand: 'open', ts: 1, dir: pt(Math.sin(0.15 + w), -Math.cos(0.15 + w))},
      };
    }
    case 'explain':
      return {
        l: {T: pt(-122, -452), bend: -1, hand: 'open', ts: -1, L1: 112, L2: 92, dir: pt(-0.7, -0.72)},
        r: {T: pt(128, -458), bend: 1, hand: 'open', ts: 1, L1: 112, L2: 92, dir: pt(0.7, -0.72)},
      };
    case 'hands-mouth':
      return {
        l: {T: pt(-30, -594), bend: 1, hand: 'open', ts: -1, L1: 86, L2: 100, dir: pt(0.12, -1)},
        r: {T: pt(18, -596), bend: -1, hand: 'open', ts: 1, L1: 86, L2: 100, dir: pt(-0.12, -1)},
      };
    case 'prop':
      return {
        l: {T: pt(-62, -472), bend: 1, hand: 'grip', ts: 1, L1: 112, L2: 40, dir: pt(0.35, -1)},
        r: {T: pt(20, -494), bend: -1, hand: 'point', ts: 1, L1: 112, L2: 62},
      };
    default:
      return {l: restL, r: restR};
  }
};
const solveArm = (S: P, a: ArmSpec) => {
  const L1 = a.L1 ?? 120;
  const L2 = a.L2 ?? 102;
  const {E, W} = ik(S, a.T, L1, L2, a.bend);
  const dir = a.dir ? norm(a.dir.x, a.dir.y) : norm(W.x - E.x, W.y - E.y);
  return {E, W, dir};
};
const Arm: React.FC<{S: P; a: ArmSpec; back?: boolean}> = ({S, a, back}) => {
  const {E, W} = solveArm(S, a);
  const dir = a.dir ? norm(a.dir.x, a.dir.y) : norm(W.x - E.x, W.y - E.y);
  const fd = norm(W.x - E.x, W.y - E.y);
  const fl = Math.hypot(W.x - E.x, W.y - E.y);
  const cuffT = clamp(0.42, 0.2, 0.6);
  const Cp = pt(E.x + (W.x - E.x) * cuffT, E.y + (W.y - E.y) * cuffT);
  const c1 = pt(Cp.x - fd.x * 4, Cp.y - fd.y * 4);
  const c2 = pt(Cp.x + fd.x * Math.min(10, fl * 0.2), Cp.y + fd.y * Math.min(10, fl * 0.2));
  return (
    <g>
      <Surface d={limb(S, E, Cp, 17, 14.5, 13.5)} c={C.shirt} a={9} b={4}>
        <path d={`M${f(E.x - 8)} ${f(E.y - 4)}q8 6 16 0`} fill="none" stroke={shade(C.shirt, 0.3)} strokeWidth={2} opacity={0.6} />
      </Surface>
      <Surface d={capsule(Cp, W, 11.5, 10)} c={C.skin} a={4} b={2} rim={0.8} />
      <Surface d={band(c1, c2, 14.5)} c={tint(C.shirt, 0.1)} a={4} b={2} rim={0.8}>
        <path d={band(pt(c1.x + fd.x * 4.5, c1.y + fd.y * 4.5), pt(c1.x + fd.x * 6, c1.y + fd.y * 6), 16)} fill={shade(C.shirt, 0.2)} opacity={0.6} />
      </Surface>
      <Hand k={a.hand} ts={back ? -a.ts : a.ts} at={W} dir={dir} />
    </g>
  );
};

// ───────────────────────── gövde parçaları ─────────────────────────
const Stripe: React.FC<{d: string; v?: boolean}> = ({d}) => (
  <g>
    <path d={d} fill={C.stripe} />
    <path d={d} fill="none" stroke={shade(C.stripe, 0.32)} strokeWidth={1.6} />
  </g>
);
const hStripe = (y: number) => `M-110 ${y}H110V${y + 14}H-110Z`;
const hShine = (y: number) => `M-110 ${y + 5.5}H110V${y + 8.5}H-110Z`;

const Boot: React.FC<{bx: number; back?: boolean}> = ({bx, back}) => {
  const d = `M${bx - 21} -58L${bx + 20} -58C${bx + 22} -44 ${bx + 24} -32 ${bx + 28} -22C${bx + 32} -14 ${bx + 30} -9 ${bx + 24} -9L${bx - 28} -9C${bx - 36} -9 ${bx - 38} -17 ${bx - 33} -24C${bx - 28} -32 ${bx - 23} -44 ${bx - 21} -58Z`;
  const dBack = `M${bx - 21} -58L${bx + 21} -58C${bx + 23} -40 ${bx + 25} -24 ${bx + 23} -9L${bx - 23} -9C${bx - 25} -24 ${bx - 23} -40 ${bx - 21} -58Z`;
  return (
    <g>
      <Surface d={back ? dBack : d} c={C.boot} a={7} b={3}>
        {back ? (
          <path d={`M${bx - 20} -22H${bx + 20}V-9H${bx - 20}Z`} fill={shade(C.boot, 0.15)} />
        ) : (
          <>
            <path d={`M${bx - 33} -24C${bx - 26} -31 ${bx - 8} -31 ${bx + 4} -24L${bx + 6} -9L${bx - 28} -9C${bx - 36} -9 ${bx - 38} -17 ${bx - 33} -24Z`} fill={shade(C.boot, 0.12)} />
            <path d={`M${bx - 8} -44h13M${bx - 9} -37h13M${bx - 10} -30h12`} stroke={tint(C.boot, 0.5)} strokeWidth={2.2} strokeLinecap="round" />
          </>
        )}
      </Surface>
      <Surface d={back ? `M${bx - 26} -12C${bx - 28} -4 ${bx - 25} 0 ${bx - 19} 0L${bx + 19} 0C${bx + 25} 0 ${bx + 28} -4 ${bx + 26} -12Z` : `M${bx - 38} -12C${bx - 40} -4 ${bx - 36} 0 ${bx - 28} 0L${bx + 28} 0C${bx + 34} 0 ${bx + 36} -6 ${bx + 32} -12Z`} c={C.sole} a={3} b={1.5} rim={0.6}>
        <path d={`M${bx - 40} -5.5H${bx + 40}`} stroke={tint(C.sole, 0.35)} strokeWidth={1.6} />
      </Surface>
    </g>
  );
};

const PANTS_STAND = 'M-64 -382C-70 -330 -66 -230 -60 -130C-57 -96 -57 -72 -58 -50L-14 -50C-15 -110 -12 -220 -4 -300C4 -220 15 -110 16 -50L60 -50C59 -72 59 -96 62 -130C68 -230 72 -330 65 -382Z';
const SHIRT_FRONT = 'M-38 -608C-54 -606 -70 -600 -76 -584C-80 -566 -78 -540 -72 -510C-64 -476 -60 -452 -60 -430C-60 -410 -62 -392 -63 -374L63 -374C64 -392 64 -410 64 -430C64 -452 68 -476 76 -510C82 -540 84 -566 80 -584C74 -600 58 -606 40 -608L18 -608L-6 -562L-18 -608Z';
const SHIRT_BACK = 'M-38 -610C-54 -606 -70 -600 -76 -584C-80 -566 -78 -540 -72 -510C-64 -476 -60 -452 -60 -430C-60 -410 -62 -392 -63 -374L63 -374C64 -392 64 -410 64 -430C64 -452 68 -476 76 -510C82 -540 84 -566 80 -584C74 -600 58 -606 40 -610C20 -616 -18 -616 -38 -610Z';
const VEST_FRONT = 'M-36 -610C-50 -610 -62 -606 -68 -598C-60 -578 -58 -552 -70 -526C-68 -490 -66 -430 -66 -390C-66 -382 -64 -376 -58 -374C-20 -370 24 -370 62 -374C68 -376 70 -382 70 -390C70 -430 72 -490 74 -526C62 -552 62 -578 70 -598C64 -606 52 -610 38 -610C30 -588 12 -556 -6 -532C-20 -556 -30 -586 -36 -610Z';
const VEST_BACK = 'M-36 -612C-50 -612 -62 -606 -68 -598C-60 -578 -58 -552 -70 -526C-68 -490 -66 -430 -66 -390C-66 -382 -64 -376 -58 -374C-20 -370 24 -370 62 -374C68 -376 70 -382 70 -390C70 -430 72 -490 74 -526C62 -552 62 -578 70 -598C64 -606 52 -612 38 -612C20 -604 -20 -604 -36 -612Z';

const VestFront: React.FC = () => (
  <Surface d={VEST_FRONT} c={C.vest} a={16} b={6}>
    {/* fermuar + çekeceği */}
    <path d="M-6 -532L-4 -372" stroke={shade(C.vest, 0.3)} strokeWidth={2.2} />
    <rect x={-9} y={-534} width={7} height={11} rx={2} fill={C.stripe} />
    {/* göğüs cebi + kalem */}
    <rect x={30} y={-470} width={8} height={30} rx={3} fill="#2E6FB0" transform="rotate(6 34 -455)" />
    <rect x={30} y={-472} width={8} height={7} rx={2} fill="#D9DEE3" transform="rotate(6 34 -455)" />
    <path d="M18 -462H58V-430C58 -426 55 -424 51 -424H25C21 -424 18 -426 18 -430Z" fill={shade(C.vest, 0.08)} />
    <path d="M18 -462H58V-454H18Z" fill={shade(C.vest, 0.2)} />
    {/* reflektör şeritler */}
    <Stripe d="M-57 -616L-43 -616L-31 -490L-45 -490Z" />
    <Stripe d="M47 -616L61 -616L51 -490L37 -490Z" />
    <Stripe d={hStripe(-490)} />
    <Stripe d={hStripe(-414)} />
    <path d={`${hShine(-490)}${hShine(-414)}M-51.5 -616L-48.5 -616L-36.5 -490L-39.5 -490ZM52.5 -616L55.5 -616L45.5 -490L42.5 -490Z`} fill="#F4F7FA" opacity={0.85} />
    {/* yan dikiş gölgesi */}
    <path d="M-6 -532C-20 -556 -30 -586 -36 -610L-30 -612C-24 -588 -14 -560 -2 -538Z" fill={shade(C.vest, 0.22)} opacity={0.7} />
  </Surface>
);
const VestBack: React.FC = () => (
  <Surface d={VEST_BACK} c={C.vest} a={16} b={6}>
    <Stripe d="M-44 -616L-30 -616L-30 -490L-44 -490Z" />
    <Stripe d="M30 -616L44 -616L44 -490L30 -490Z" />
    <Stripe d={hStripe(-490)} />
    <Stripe d={hStripe(-414)} />
    <path d={`${hShine(-490)}${hShine(-414)}M-38.5 -616H-35.5V-490H-38.5ZM35.5 -616H38.5V-490H35.5Z`} fill="#F4F7FA" opacity={0.85} />
    <path d="M2 -600V-374" stroke={shade(C.vest, 0.2)} strokeWidth={2} opacity={0.6} />
  </Surface>
);

const Tablet: React.FC = () => (
  <g transform="translate(-14 -488) rotate(-7)">
    <Surface d="M-58 -40H58A8 8 0 0 1 66 -32V32A8 8 0 0 1 58 40H-58A8 8 0 0 1 -66 32V-32A8 8 0 0 1 -58 -40Z" c={C.tabletBody} a={4} b={2} noGrad />
    <rect x={-59} y={-33} width={118} height={66} rx={3} fill={C.screen} />
    {/* genel bir yapı kesiti + kontrol listesi (marka yok) */}
    <g stroke={C.screenLine} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-50 24H0M-46 24V-14L-25 -26L-4 -14V24M-46 -2H-4M-46 10H-4M-25 -26V24" />
    </g>
    <circle cx={22} cy={-16} r={6} fill="#4CC38A" />
    <path d="M19 -16l2.4 2.6 4-5" stroke="#0E2A1E" strokeWidth={2} fill="none" strokeLinecap="round" />
    <path d="M32 -16H50M14 0H50M14 12H42M14 24H46" stroke={C.screenLine} strokeWidth={3} strokeLinecap="round" opacity={0.75} />
    <path d="M-59 -33L-10 -33L-44 33L-59 33Z" fill="#fff" opacity={0.06} />
    <circle cx={62} cy={0} r={1.6} fill="#55606E" />
  </g>
);

// ───────────────────────── sandalye (oturma pozunun parçası) ─────────────────────────
const ChairBack: React.FC = () => (
  <g>
    <Surface d={capsule(pt(-50, -226), pt(-46, -16), 4.5, 4.5)} c={shade(C.chairMetal, 0.2)} a={2} b={1} rim={0.5} />
    <Surface d={capsule(pt(54, -226), pt(50, -16), 4.5, 4.5)} c={shade(C.chairMetal, 0.2)} a={2} b={1} rim={0.5} />
    <Surface d={capsule(pt(-74, -232), pt(-72, -470), 5, 5)} c={C.chairMetal} a={3} b={1.5} />
    <Surface d={capsule(pt(78, -232), pt(76, -470), 5, 5)} c={C.chairMetal} a={3} b={1.5} />
    <Surface d="M-88 -486C-88 -496 -80 -500 -70 -500H72C82 -500 90 -496 90 -486V-426C90 -418 84 -414 76 -414H-74C-82 -414 -88 -418 -88 -426Z" c={C.chairWood} a={8} b={4} />
  </g>
);
const ChairFront: React.FC = () => (
  <g>
    <Surface d="M-78 -238C-78 -246 -72 -250 -64 -250H70C78 -250 84 -246 84 -238V-222C84 -216 80 -212 74 -212H-68C-74 -212 -78 -216 -78 -222Z" c={C.chairWood} a={6} b={3}>
      <path d="M-90 -224H90V-200H-90Z" fill={shade(C.chairWood, 0.18)} />
    </Surface>
    <Surface d={capsule(pt(-66, -214), pt(-70, 0), 5, 5)} c={C.chairMetal} a={3} b={1.5} />
    <Surface d={capsule(pt(72, -214), pt(76, 0), 5, 5)} c={C.chairMetal} a={3} b={1.5} />
  </g>
);

// ───────────────────────── yerleşim / çapalar ─────────────────────────
const upperDy = (pose: CharacterProps['pose']) => (pose === 'sit' ? SIT_DROP : pose === 'bust' ? -BUST_CUT : 0);
const toScene = (p: CharacterProps, q: P): P => {
  const s = p.scale ?? 1;
  const fl = p.flip ? -1 : 1;
  return {x: p.x + q.x * s * fl, y: p.y + q.y * s};
};
const turnOf = (p: CharacterProps) => (p.pose === 'stand-back' ? 0 : clamp(BASE_TURN + (p.headTurn ?? 0) * 0.6, -0.95, 0.95));
export const elifAnchors: Anchors = {
  head: (p) => toScene(p, pt(turnOf(p) * 10, HEAD_Y + upperDy(p.pose))),
  hands: (p) => {
    const set = armSet(p.arms ?? 'rest', p.pose, 0, p.seed ?? 0);
    const dy = upperDy(p.pose);
    const back = p.pose === 'stand-back';
    const g = (S: P, a: ArmSpec) => {
      const {W, dir} = solveArm(S, a);
      return pt(W.x + dir.x * 16, W.y + dir.y * 16 + dy);
    };
    let l = g(SL, set.l);
    let r = g(SR, set.r);
    if (back) {
      // arkadan: kol düzeni aynalanır
      l = pt(-r.x, r.y);
      r = pt(-g(SL, set.l).x, g(SL, set.l).y);
    }
    return {left: toScene(p, l), right: toScene(p, r)};
  },
};
export const characterHead = elifAnchors.head;
export const characterHands = elifAnchors.hands;

// ───────────────────────── ana bileşen ─────────────────────────
export const Elif: React.FC<ElifProps> = (p) => {
  const frame = useCurrentFrame();
  const gid = useSid();
  const clipId = gid + 'bust';
  const {pose, expr = 'neutral', arms = 'rest', seed = 0, flip = false} = p;
  const s = p.scale ?? 1;
  const rimSide = p.rim?.side ?? DEFAULT_RIM.side;
  const rimColor = p.rim?.color ?? DEFAULT_RIM.color;
  const sideSign = (rimSide === 'right' ? 1 : -1) * (flip ? -1 : 1);
  const rimW = clamp(3.4 / Math.max(s, 0.5), 1.1, 5);
  const light: Light = {lx: 0.8 * sideSign, ly: -0.6, rim: rimColor, rimW, grad: gid + 'g'};

  const back = pose === 'stand-back';
  let ep = EXPR[expr];
  if (p.exprFrom && p.exprMix !== undefined && p.exprMix < 1) ep = mixEP(EXPR[p.exprFrom], ep, clamp(p.exprMix, 0, 1));
  const prop = arms === 'prop';
  const lookX = p.lookX ?? (prop ? -0.45 : ep.lookX);
  const lookY = p.lookY ?? (prop ? 0.75 : ep.lookY);
  const mouth: MouthKey = p.mouth ?? ep.mouth;
  const bl = blink(frame, seed);
  const br = breathe(frame, seed);
  const idle = seeded(frame, seed + 3, 0.45);
  const tilt = (p.headTilt ?? 0) + ep.tilt + idle * 0.9 + (prop ? 4 : 0);
  const turn = turnOf(p);
  const sway = Math.sin(frame / 17 + seed * 2) * 2.2 + idle * 1.2;
  const breathY = -br * 1.4;
  const dy = upperDy(pose);
  const set = armSet(arms, pose, frame, seed);
  const L = back ? {...set.r, T: pt(-set.r.T.x, set.r.T.y), bend: -set.r.bend, dir: set.r.dir ? pt(-set.r.dir.x, set.r.dir.y) : undefined} : set.l;
  const R = back ? {...set.l, T: pt(-set.l.T.x, set.l.T.y), bend: -set.l.bend, dir: set.l.dir ? pt(-set.l.dir.x, set.l.dir.y) : undefined} : set.r;

  const headProps = {turn, ep, bl, lx: lookX, ly: lookY, mouth, sway, back};
  const headTf = `translate(0 ${f(breathY * 0.6)}) rotate(${f(tilt)} ${NECK_PIVOT.x} ${NECK_PIVOT.y}) translate(0 ${HEAD_Y})`;
  const strapClip = gid + 'strap';

  const neck = (
    <Surface d="M-19 -656L19 -656L21 -600L4 -552L-8 -552L-21 -600Z" c={C.skin} a={6} b={2}>
      <path d={back ? 'M-40 -700H40V-640H-40Z' : 'M-40 -700H40V-614C14 -600 -14 -600 -40 -616Z'} fill={shade(C.skin, 0.22)} />
    </Surface>
  );
  const collarBack = <Surface d="M-24 -616C-10 -624 10 -624 24 -616L22 -604C8 -610 -8 -610 -22 -604Z" c={shade(C.shirt, 0.1)} a={3} b={1} />;
  const collarFront = (
    <g>
      <Surface d="M-22 -614C-32 -612 -40 -606 -45 -599L-28 -572C-22 -584 -16 -596 -11 -605Z" c={tint(C.shirt, 0.05)} a={4} b={2} />
      <Surface d="M22 -614C32 -612 40 -606 45 -599L27 -572C21 -584 15 -596 10 -605Z" c={tint(C.shirt, 0.05)} a={4} b={2} />
    </g>
  );

  const upper = (
    <g transform={`translate(0 ${f(breathY)})`}>
      {back ? (
        <>
          {/* arkadan: kollar gövdenin arkasında başlar */}
          <Arm S={SL} a={L} back />
          <Arm S={SR} a={R} back />
          <Surface d={SHIRT_BACK} c={C.shirt} a={14} b={6} />
          <VestBack />
          <g clipPath={`url(#${strapClip})`}>
            <VestBack />
          </g>
          {neck}
          <Surface d="M-26 -618C-12 -626 12 -626 26 -618L25 -606C10 -612 -10 -612 -25 -606Z" c={C.shirt} a={3} b={1} />
          <g transform={headTf}>
            <Head {...headProps} layer="front" />
          </g>
        </>
      ) : (
        <>
          <g transform={headTf}>
            <Head {...headProps} layer="back" />
          </g>
          {collarBack}
          {neck}
          <Surface d={SHIRT_FRONT} c={C.shirt} a={14} b={6}>
            <path d="M-40 -380H70V-372H-40Z" fill={shade(C.shirt, 0.2)} />
          </Surface>
          <VestFront />
          {collarFront}
          <g transform={headTf}>
            <Head {...headProps} layer="front" />
          </g>
          {prop ? (
            <>
              <Arm S={SL} a={L} />
              <Tablet />
              {/* başparmak tabletin önünde */}
              <Surface d={capsule(pt(-68, -506), pt(-58, -494), 4.4, 3.6)} c={C.skin} a={2} b={1} rim={0.6} />
              <Arm S={SR} a={R} />
            </>
          ) : (
            <>
              <Arm S={SL} a={L} />
              <Arm S={SR} a={R} />
            </>
          )}
          {/* yelek askısı omzun üstünde kalır */}
          <g clipPath={`url(#${strapClip})`}>
            <VestFront />
          </g>
          {arms === 'hands-mouth' || arms === 'wave' ? (
            <>
              {/* el yüzün/askının önünde kalsın */}
              {arms === 'wave' ? <Hand k={R.hand} ts={R.ts} at={solveArm(SR, R).W} dir={solveArm(SR, R).dir} /> : null}
              {arms === 'hands-mouth' ? (
                <>
                  <Hand k={L.hand} ts={L.ts} at={solveArm(SL, L).W} dir={solveArm(SL, L).dir} />
                  <Hand k={R.hand} ts={R.ts} at={solveArm(SR, R).W} dir={solveArm(SR, R).dir} />
                </>
              ) : null}
            </>
          ) : null}
        </>
      )}
    </g>
  );

  const legsStand = (
    <g>
      <Boot bx={-35} back={back} />
      <Boot bx={37} back={back} />
      <Surface d={PANTS_STAND} c={C.pants} a={11} b={5}>
        {back ? (
          <>
            <path d="M-50 -350h30v26q-15 6 -30 0zM20 -350h30v26q-15 6 -30 0z" fill="none" stroke={shade(C.pants, 0.3)} strokeWidth={2} />
            <path d="M0 -380V-300" stroke={shade(C.pants, 0.3)} strokeWidth={2} />
          </>
        ) : (
          <>
            <path d="M-50 -206q12 7 26 0M22 -206q13 7 26 0" fill="none" stroke={shade(C.pants, 0.3)} strokeWidth={2} strokeLinecap="round" opacity={0.7} />
            <path d="M-40 -330C-40 -260 -36 -180 -34 -60M38 -330C38 -260 36 -180 36 -60" fill="none" stroke={tint(C.pants, 0.2)} strokeWidth={1.5} opacity={0.5} />
          </>
        )}
        <path d="M-80 -62H80V-50H-80Z" fill={shade(C.pants, 0.18)} />
      </Surface>
    </g>
  );

  const knee = (x: number, y: number) => <ellipse cx={x} cy={y} rx={13} ry={9} fill={tint(C.pants, 0.3)} opacity={0.55} />;
  const hem = <path d="M-140 -62H140V-50H-140Z" fill={shade(C.pants, 0.18)} />;
  const legsSit = (
    <g>
      <ChairFront />
      <Boot bx={-82} />
      <Surface d={capsule(pt(-78, -214), pt(-82, -50), 21, 19)} c={shade(C.pants, 0.06)} a={9} b={4}>
        {hem}
        <path d="M-120 -214H-40V-196C-60 -188 -90 -188 -120 -196Z" fill={shade(C.pants, 0.3)} opacity={0.8} />
      </Surface>
      <Boot bx={-22} />
      <Surface d={capsule(pt(-18, -206), pt(-22, -50), 22, 19)} c={C.pants} a={9} b={4}>
        {hem}
        <path d="M-60 -206H20V-186C0 -178 -30 -178 -60 -186Z" fill={shade(C.pants, 0.3)} opacity={0.8} />
      </Surface>
      <Surface d={capsule(pt(-24, -240), pt(-76, -224), 26, 24)} c={shade(C.pants, 0.06)} a={9} b={4}>
        {knee(-86, -234)}
      </Surface>
      <Surface d={capsule(pt(30, -238), pt(-16, -216), 28, 26)} c={C.pants} a={10} b={4}>
        {knee(-26, -228)}
      </Surface>
    </g>
  );

  const legs = pose === 'sit' ? legsSit : pose === 'bust' ? null : legsStand;
  return (
    <g transform={`translate(${f(p.x)} ${f(p.y)}) scale(${f(s * (flip ? -1 : 1))} ${f(s)})`}>
      <defs>
        <linearGradient id={gid + 'g'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.1} />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="1" stopColor="#0B1424" stopOpacity={0.16} />
        </linearGradient>
        <clipPath id={strapClip}>
          <path d="M-96 -664H-48V-592H-96ZM48 -664H96V-592H48Z" />
        </clipPath>
        <clipPath id={clipId}>
          <rect x={-400} y={-1200} width={800} height={1200} />
        </clipPath>
      </defs>
      <LightCtx.Provider value={light}>
        {pose !== 'bust' ? <ellipse cx={pose === 'sit' ? -20 : 2} cy={0} rx={pose === 'sit' ? 112 : 92} ry={11} fill="#000" opacity={0.28} /> : null}
        <g clipPath={pose === 'bust' ? `url(#${clipId})` : undefined}>
          <g transform={dy ? `translate(0 ${dy})` : undefined}>
            {pose === 'sit' ? (
              <g transform={`translate(0 ${-dy})`}>
                <ChairBack />
              </g>
            ) : null}
            {pose === 'sit' ? (
              <>
                <g transform={`translate(0 ${-dy})`}>{legs}</g>
                {upper}
              </>
            ) : (
              <>
                {pose !== 'bust' ? legs : null}
                {upper}
              </>
            )}
          </g>
        </g>
      </LightCtx.Provider>
    </g>
  );
};

export default Elif;
