// Elif — mühendis anlatıcı (32, kadın). Kişilik: güven veren, net, sıcak.
// İmza öğeler (her pozda, arkadan da): sarı baret · reflektör şeritli turuncu iş yeleği · baretin altından çıkan koyu kahve at kuyruğu.
// Sözleşme: ./contracts.ts. Çizim yerel koordinatta yapılır: ayak tabanı ortası (0,0), yukarı negatif y, scale=1 → boy ≈ 820 px.
// Bileşen bir SVG <g> döndürür; sahnede bir <svg> içine konur.
//
// Gövde 3/4: önden (frontal) yazılan gövde path'leri `mkWarp(turn)` ile yatayda bükülür — uzak taraf sıkışır,
// orta hat (V yaka, fermuar) uzak tarafa kayar, yakın taraf hafif genişler. Kenar ışığı (rim) her parçada değil,
// karakterin tüm silüetinde TEK bir SVG filtresiyle çizilir.
import React, {createContext, useContext, useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {Anchors, Arms, CharacterProps, Expr, MouthShape, Point} from './contracts';
import {blink, breathe, DEFAULT_RIM, seeded, shade, tint} from './shared';

/** Elif'e özel kol durumu: 'hip' = yakın el belde (dirsek dışarıda), uzak el tableti yanında tutar (kahraman pozu). */
export type ElifArms = Arms | 'hip';

/** Opsiyonel uzantılar (sözleşmeyi bozmaz; her CharacterProps geçerli bir ElifProps'tur). */
export type ElifProps = Omit<CharacterProps, 'arms'> & {
  arms?: ElifArms;
  /** İfade çapraz geçişi: exprFrom → expr, exprMix 0..1 (sahne `crossfade()` ile verir). */
  exprFrom?: Expr;
  exprMix?: number;
  /** Sanal kamera yakınlaştırması dahil toplam ekran büyütmesi (rim kalınlığını sabit tutmak için). */
  pxScale?: number;
  /** Kenar ışığı modu: 'filter' (varsayılan) ya da 'off' (kalabalık/uzak çekimde hız için). */
  rimMode?: 'filter' | 'off';
};

export const ELIF_COLORS = {
  skin: '#C98D66',
  hair: '#3B2420',
  hat: '#F5B83D',
  vest: '#EC6A25',
  stripe: '#D3DAE0',
  shirt: '#23858B',
  pants: '#4B505A',
  boot: '#9A6234',
  sole: '#3B302A',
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
  tabletBody: '#5C6878',
  tabletBumper: '#F2A93B',
  screen: '#173447',
  screenLine: '#86DCEB',
  earring: '#F2C14E',
} as const;
const C = ELIF_COLORS;

/** Göz kırpma periyodu (kare). 90 kareye bölünür → ElifIdle döngüye girer. */
export const ELIF_BLINK_PERIOD = 90;
const LOOP = 90;

// ───────────────────────── geometri sabitleri (yerel, ayakta) ─────────────────────────
const HEAD_Y = -688; // baş merkezi
const NECK_PIVOT = {x: 0, y: -612};
const HIP_PIVOT = {x: 0, y: -382};
const SHOULDER = {l: -74, r: 76, y: -584}; // frontal omuz noktaları (3/4 bükmeden önce)
const SIT_DROP = 92; // oturunca üst gövde bu kadar iner (kalça eklemi oturağın hemen üstüne gelir)
const BUST_CUT = -440; // yakın planda kesim çizgisi (taban buraya gelir)
const BASE_TURN = -0.35; // 3/4 görünüm: hafif ekranın soluna dönük

type P = Point;
const pt = (x: number, y: number): P => ({x, y});
const f = (n: number) => (Math.round(n * 100) / 100).toString();
/** Ölçek/oran için hassas biçimleyici (f() 0.01'e yuvarlar → ölçekte basamaklanma olur). */
const fk = (n: number) => (Math.round(n * 1e5) / 1e5).toString();
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rotAround = (q: P, deg: number, c: P): P => {
  const r = (deg * Math.PI) / 180;
  const dx = q.x - c.x;
  const dy = q.y - c.y;
  return pt(c.x + dx * Math.cos(r) - dy * Math.sin(r), c.y + dx * Math.sin(r) + dy * Math.cos(r));
};

// ───────────────────────── 3/4 bükme ─────────────────────────
type Warp = (x: number) => number;
/** Frontal x → 3/4 x. turn<0: sol (uzak) yarı sıkışır, orta hat sola kayar, sağ yarı hafif genişler. */
const mkWarp = (turn: number, k = 1): Warp => {
  const W = 80;
  const c = turn * 26 * k;
  const eL = -W * (1 + (turn < 0 ? turn * 0.12 : turn * 0.05) * k);
  const eR = W * (1 - (turn > 0 ? turn * 0.12 : turn * 0.05) * k);
  return (x) => (x < 0 ? c + (x / W) * (c - eL) : c + (x / W) * (eR - c));
};
/** Mutlak komutlu bir path'in x koordinatlarını dönüştürür (M L H V C S Q T A Z). */
const warpPath = (d: string, X: Warp) => {
  const toks = d.match(/[MLHVCSQTAZmlhvcsqtaz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  let out = '';
  let cmd = '';
  let i = 0;
  for (const t of toks) {
    if (/^[A-Za-z]$/.test(t)) {
      cmd = t;
      i = 0;
      out += t;
      continue;
    }
    let v = parseFloat(t);
    const U = cmd.toUpperCase();
    if (cmd === U) {
      const isX = U === 'H' ? true : U === 'V' ? false : U === 'A' ? i % 7 === 5 : i % 2 === 0;
      if (isX) v = X(v);
    }
    out += f(v) + ' ';
    i++;
  }
  return out;
};

// ───────────────────────── ışık bağlamı + 3 tonlu yüzey ─────────────────────────
type Light = {lx: number; ly: number; rim: string; rimW: number; grad: string};
const LightCtx = createContext<Light>({lx: 0.8, ly: -0.6, rim: DEFAULT_RIM.color, rimW: 3, grad: ''});
const useSid = () => 'el_' + useId().replace(/[^a-zA-Z0-9]/g, '') + '_';

/** Bir döndürme grubu: ışık yönünü yerel koordinata çevirir (cel gölgeler doğru tarafa düşsün). */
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

/** Bir nokta etrafında döndür (çocuklar mutlak koordinatta kalır). */
const RotAbout: React.FC<{deg: number; x: number; y: number; children: React.ReactNode}> = ({deg, x, y, children}) => (
  <Rot deg={deg} x={x} y={y}>
    <g transform={`translate(${f(-x)} ${f(-y)})`}>{children}</g>
  </Rot>
);

/**
 * Yüzey: ana renk + (tasarlanmış cel gölgeler = children) + yedek otomatik cel gölge (a) + ışık bandı (b, büyük formlarda)
 * + çok hafif gradyan. Kenar ışığı burada YOK (silüet filtresi); `rim` yalnızca isteğe bağlı iç parıltı içindir.
 */
const Surface: React.FC<{
  d: string;
  c: string;
  a?: number; // yedek gölge genişliği
  b?: number; // ışık bandı genişliği (varsayılan: yalnız a>=8 olan büyük formlarda)
  rim?: number; // iç parıltı (0 = yok)
  noGrad?: boolean;
  children?: React.ReactNode;
}> = ({d, c, a = 8, b, rim = 0, noGrad, children}) => {
  const L = useContext(LightCtx);
  const id = useSid();
  const bb = b ?? (a >= 8 ? a * 0.45 : 0);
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
        {a > 0 ? mask('a', a) : null}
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
      {a > 0 ? <use href={href} fill={shade(c, 0.34)} opacity={0.45} mask={`url(#${id}a)`} /> : null}
      {bb > 0 ? <use href={href} fill={tint(c, 0.3)} opacity={0.42} mask={`url(#${id}b)`} /> : null}
      {!noGrad && L.grad ? <use href={href} fill={`url(#${L.grad})`} /> : null}
      {rw > 0 ? <use href={href} fill={L.rim} opacity={0.8} mask={`url(#${id}r)`} /> : null}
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
/** Döndürülmüş elips path'i. */
const ellipseD = (c: P, rx: number, ry: number, deg: number) => {
  const r = (deg * Math.PI) / 180;
  const u = pt(Math.cos(r) * rx, Math.sin(r) * rx);
  return `M${f(c.x - u.x)} ${f(c.y - u.y)}A${f(rx)} ${f(ry)} ${f(deg)} 1 0 ${f(c.x + u.x)} ${f(c.y + u.y)}A${f(rx)} ${f(ry)} ${f(deg)} 1 0 ${f(c.x - u.x)} ${f(c.y - u.y)}Z`;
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
  drop: number; // baş öne/aşağı (px)
  mouth: MouthKey;
};
const EXPR: Record<Expr, EP> = {
  neutral: {open: 0.86, kIn: 1, kOut: 1, lower: 0.1, iris: 1, happyClosed: 0, bInL: 0, bOutL: 0, bInR: 0, bOutR: 0, arch: 4, squeeze: 0, smile: 0.45, blush: 0.3, tear: 0, bags: 0, lookX: 0, lookY: 0, tilt: 0, drop: 0, mouth: 'smile'},
  happy: {open: 0.8, kIn: 1, kOut: 1.05, lower: 0.42, iris: 1, happyClosed: 0, bInL: 4, bOutL: 3, bInR: 4, bOutR: 3, arch: 6, squeeze: 0, smile: 1, blush: 0.55, tear: 0, bags: 0, lookX: 0, lookY: 0, tilt: -2, drop: 0, mouth: 'grin'},
  sad: {open: 0.7, kIn: 1.2, kOut: 0.6, lower: 0.05, iris: 1, happyClosed: 0, bInL: 9, bOutL: -4, bInR: 9, bOutR: -4, arch: 1, squeeze: 3, smile: -1, blush: 0.15, tear: 0, bags: 0, lookX: 0, lookY: 0.7, tilt: 4, drop: 4, mouth: 'frown'},
  surprised: {open: 1.22, kIn: 1, kOut: 1, lower: 0, iris: 0.82, happyClosed: 0, bInL: 11, bOutL: 9, bInR: 11, bOutR: 9, arch: 8, squeeze: 0, smile: 0, blush: 0.25, tear: 0, bags: 0, lookX: 0, lookY: -0.1, tilt: -2, drop: -1, mouth: 'o'},
  tired: {open: 0.52, kIn: 0.95, kOut: 0.8, lower: 0.12, iris: 1, happyClosed: 0, bInL: -1, bOutL: -3, bInR: -1, bOutR: -3, arch: 2, squeeze: 0, smile: -0.2, blush: 0.1, tear: 0, bags: 1, lookX: 0, lookY: 0.25, tilt: 4, drop: 2, mouth: 'flat'},
  teary: {open: 1.04, kIn: 1.08, kOut: 0.85, lower: 0.22, iris: 1.12, happyClosed: 0, bInL: 6, bOutL: 0, bInR: 6, bOutR: 0, arch: 3, squeeze: 1, smile: -0.5, blush: 0.75, tear: 1, bags: 0, lookX: 0, lookY: 0.05, tilt: 2, drop: 1, mouth: 'wobble'},
  laugh: {open: 0.9, kIn: 1, kOut: 1, lower: 0.5, iris: 1, happyClosed: 1, bInL: 7, bOutL: 5, bInR: 7, bOutR: 5, arch: 7, squeeze: 0, smile: 1.2, blush: 0.8, tear: 0, bags: 0, lookX: 0, lookY: 0, tilt: -5, drop: -1, mouth: 'laugh'},
  worried: {open: 1.06, kIn: 1.12, kOut: 0.85, lower: 0.05, iris: 0.9, happyClosed: 0, bInL: 10, bOutL: 1, bInR: 6, bOutR: -1, arch: 1, squeeze: 5, smile: -0.4, blush: 0.25, tear: 0, bags: 0, lookX: 0.6, lookY: 0.05, tilt: 1, drop: 1, mouth: 'worried'},
  thinking: {open: 0.92, kIn: 0.9, kOut: 1, lower: 0.15, iris: 1, happyClosed: 0, bInL: -2, bOutL: 0, bInR: 9, bOutR: 6, arch: 5, squeeze: 0, smile: 0.1, blush: 0.25, tear: 0, bags: 0, lookX: 0.55, lookY: -0.6, tilt: -3, drop: 0, mouth: 'side'},
};
const mixEP = (a: EP, b: EP, t: number): EP => {
  const o = {...b};
  (Object.keys(b) as (keyof EP)[]).forEach((k) => {
    if (k !== 'mouth') (o as Record<string, number | MouthKey>)[k] = lerp(a[k] as number, b[k] as number, t);
  });
  o.mouth = t < 0.5 ? a.mouth : b.mouth;
  return o;
};
/** Açık ağızlarda çene düşüşü (px). */
const JAW: Partial<Record<MouthKey, number>> = {D: 8, C: 3, E: 4, H: 2, B: 1, laugh: 6, grin: 2, o: 3};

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
  const top = -h * 1.12 * open;
  const bot = h * 0.95 * (1 - ep.lower * 0.7) * Math.min(1, open + 0.35);
  const topPath = `M${f(I.x)} ${f(I.y)}C${f(I.x + side * w * 0.12)} ${f(top * ep.kIn)} ${f(O.x - side * w * 0.28)} ${f(top * ep.kOut)} ${f(O.x)} ${f(O.y)}`;
  const botPath = `C${f(O.x - side * w * 0.15)} ${f(bot)} ${f(I.x + side * w * 0.22)} ${f(bot)} ${f(I.x)} ${f(I.y)}Z`;
  const eyeD = topPath + botPath;
  const ir = 10.2 * ep.iris * Math.min(1.08, sx + 0.04);
  const ix = clamp(lx, -1, 1) * w * 0.4;
  const iy = clamp(ly, -1, 1) * 4.5 - 1.0;
  const wet = ep.tear > 0.01;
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
        <circle cx={ix + ir * 0.36} cy={iy - ir * 0.42} r={ir * (wet ? 0.44 : 0.34)} fill="#fff" />
        <circle cx={ix - ir * 0.38} cy={iy + ir * 0.42} r={ir * (wet ? 0.24 : 0.15)} fill="#fff" opacity={0.9} />
        {wet ? (
          <>
            {/* ıslak, parlak alt kapak bandı */}
            <path d={`M${f(I.x)} ${f(bot * 0.7)}Q0 ${f(bot * 1.08)} ${f(O.x)} ${f(bot * 0.62)}L${f(O.x)} ${f(bot + 4)}L${f(I.x)} ${f(bot + 4)}Z`} fill="#D6EEF8" opacity={0.75 * ep.tear} />
            <path d={`M${f(I.x * 0.6)} ${f(bot * 0.82)}Q0 ${f(bot * 0.98)} ${f(O.x * 0.5)} ${f(bot * 0.78)}`} fill="none" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" opacity={0.9 * ep.tear} />
          </>
        ) : null}
      </g>
      {/* alt kirpik çizgisi (ince) */}
      <path d={`M${f(O.x - side * 1.5)} ${f(O.y + 1)}C${f(O.x - side * w * 0.15)} ${f(bot)} ${f(I.x + side * w * 0.22)} ${f(bot)} ${f(I.x + side * 2)} ${f(I.y + 0.6)}`} fill="none" stroke={lash} strokeWidth={1.2} opacity={0.35} />
      {/* üst kapak kıvrımı (kapak kapak gibi okunsun) */}
      <path d={`M${f(I.x + side * 3)} ${f(I.y - 4)}C${f(I.x + side * w * 0.2)} ${f(top * ep.kIn - 4.5)} ${f(O.x - side * w * 0.3)} ${f(top * ep.kOut - 4.5)} ${f(O.x - side * 2)} ${f(O.y - 4.5)}`} fill="none" stroke={shade(C.skin, 0.26)} strokeWidth={1.6} strokeLinecap="round" opacity={0.55} />
      {/* üst kirpik çizgisi + dış köşe kanadı */}
      <path d={topPath} fill="none" stroke={lash} strokeWidth={3.6} strokeLinecap="round" />
      <path d={`M${f(O.x - side * 2)} ${f(O.y - 0.5)}q${f(side * 4)} -1 ${f(side * 6.5)} -5`} fill="none" stroke={lash} strokeWidth={2.4} strokeLinecap="round" />
      {ep.bags > 0.01 ? <path d={`M${f(I.x + side * 4)} ${f(bot + 5)}Q0 ${f(bot + 8.5)} ${f(O.x - side * 4)} ${f(bot + 3.5)}`} fill="none" stroke="#8C6A8A" strokeWidth={2.2} opacity={0.35 * ep.bags} strokeLinecap="round" /> : null}
      {wet ? (
        <g opacity={ep.tear}>
          {/* gözyaşı: irisin altında, alt kapakta; yanaktan inen kısa iz */}
          <path d={`M${f(ix)} ${f(bot + 3)}Q${f(ix - side * 1.5)} ${f(bot + 15)} ${f(ix - side * 0.5)} ${f(bot + 25)}`} fill="none" stroke="#CFEAF6" strokeWidth={2.4} strokeLinecap="round" opacity={0.6} />
          <path d={`M${f(ix)} ${f(bot + 1)}c2.6 4 4.6 7 4.6 9.6a4.6 4.6 0 0 1 -9.2 0c0 -2.6 2 -5.6 4.6 -9.6z`} fill="#BFE6F7" opacity={0.95} />
          <circle cx={ix - 1.3} cy={bot + 9.5} r={1.2} fill="#fff" />
        </g>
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
  /** alt dudağın altındaki yumuşak gölge (pembe leke yerine) */
  const lipSh = (y: number, w: number) => <path d={`M${f(-w)} ${f(y)}Q0 ${f(y + 2.6)} ${f(w)} ${f(y)}`} fill="none" stroke={shade(C.skin, 0.22)} strokeWidth={2.2} strokeLinecap="round" opacity={0.45} />;
  const stroke = (d: string, wdt = 3) => <path d={d} fill="none" stroke={line} strokeWidth={wdt} strokeLinecap="round" strokeLinejoin="round" />;
  const cl = smile * 4; // köşe kalkışı
  /** Açık ağız: genişlik, üst/alt yükseklik, diş ve dil + gerçek dudaklar. */
  const open = (w: number, ht: number, hb: number, o: {tt?: number; tb?: number; tongue?: number; tongueTip?: boolean; c?: number; round?: boolean; lipK?: number} = {}) => {
    const c = o.c ?? cl;
    const top = o.round
      ? `M${f(-w / 2)} 0C${f(-w / 2)} ${f(-ht * 1.3)} ${f(w / 2)} ${f(-ht * 1.3)} ${f(w / 2)} 0`
      : `M${f(-w / 2)} ${f(-c)}C${f(-w * 0.32)} ${f(-ht * 1.25 - c * 0.3)} ${f(w * 0.32)} ${f(-ht * 1.25 - c * 0.3)} ${f(w / 2)} ${f(-c)}`;
    const bottom = o.round ? `C${f(w / 2)} ${f(hb * 1.3)} ${f(-w / 2)} ${f(hb * 1.3)} ${f(-w / 2)} 0Z` : `C${f(w * 0.42)} ${f(hb * 1.3)} ${f(-w * 0.42)} ${f(hb * 1.3)} ${f(-w / 2)} ${f(-c)}Z`;
    const d = top + bottom;
    const te = -ht + (o.tt ?? 0);
    const be = hb - (o.tb ?? 0);
    // alt dudak: ağzın alt kavsini izleyen hilal
    const ex = w * (o.round ? 0.4 : 0.37);
    const ey = o.round ? hb * 0.62 : hb * 0.62 - c * 0.5;
    const m1 = hb * 0.975 - (o.round ? 0 : c * 0.25) - 0.6;
    const m2 = m1 + clamp(w * 0.18, 4, 6.5) * (o.lipK ?? 1);
    const lip = `M${f(-ex)} ${f(ey)}Q0 ${f(2 * m2 - ey)} ${f(ex)} ${f(ey)}Q0 ${f(2 * m1 - ey)} ${f(-ex)} ${f(ey)}Z`;
    return (
      <g>
        <defs>
          <clipPath id={id}>
            <path d={d} />
          </clipPath>
        </defs>
        <path d={d} fill={C.mouth} />
        <g clipPath={`url(#${id})`}>
          {o.tongue ? <ellipse cx={0} cy={hb * 0.95} rx={w * 0.34} ry={hb * 0.55 * o.tongue} fill={C.tongue} /> : null}
          {o.tongueTip ? (
            <>
              <ellipse cx={0} cy={hb * 0.9} rx={w * 0.34} ry={hb * 0.4} fill={shade(C.tongue, 0.1)} />
              <ellipse cx={0} cy={te + ht * 0.55} rx={w * 0.27} ry={ht * 0.8} fill="#E2766E" />
              <ellipse cx={-w * 0.06} cy={te + ht * 0.4} rx={w * 0.09} ry={ht * 0.3} fill={tint('#E2766E', 0.35)} opacity={0.7} />
            </>
          ) : null}
          {o.tt ? <path d={`M${f(-w)} -60H${f(w)}V${f(te)}Q0 ${f(te + 1.5)} ${f(-w)} ${f(te)}Z`} fill={C.teeth} /> : null}
          {o.tt ? <path d={`M${f(-w)} ${f(te - 1.6)}H${f(w)}V${f(te)}Q0 ${f(te + 1.5)} ${f(-w)} ${f(te)}Z`} fill={shade(C.teeth, 0.12)} /> : null}
          {o.tb ? <path d={`M${f(-w)} 60H${f(w)}V${f(be)}Q0 ${f(be - 1.5)} ${f(-w)} ${f(be)}Z`} fill={shade(C.teeth, 0.06)} /> : null}
        </g>
        {/* üst dudak bandı */}
        <path d={top} fill="none" stroke={shade(C.lip, 0.15)} strokeWidth={2.5} strokeLinecap="round" />
        <path d={lip} fill={C.lip} />
        <path d={`M${f(-ex * 0.42)} ${f(m1 + (m2 - m1) * 0.35)}Q0 ${f(m1 + (m2 - m1) * 0.55)} ${f(ex * 0.42)} ${f(m1 + (m2 - m1) * 0.35)}`} fill="none" stroke={tint(C.lip, 0.38)} strokeWidth={1.5} strokeLinecap="round" opacity={0.85} />
        {lipSh(m2 + 2.6, ex * 0.5)}
      </g>
    );
  };
  switch (k) {
    case 'X':
      return <g>{stroke(`M-10 ${f(-cl * 0.6)}Q0 ${f(2 + cl * 0.4)} 10 ${f(-cl * 0.6)}`, 2.8)}{lipSh(6.5, 4.5)}</g>;
    case 'A':
      return (
        <g>
          {/* bastırılmış dudaklar */}
          <path d="M-13.5 0.5Q-7 -5 0 -3.4Q7 -5 13.5 0.5Q7 6.5 0 6.5Q-7 6.5 -13.5 0.5Z" fill={C.lip} />
          {stroke(`M-13.5 ${f(0.5 - cl * 0.4)}Q0 ${f(1.6 + cl * 0.2)} 13.5 ${f(0.5 - cl * 0.4)}`, 3)}
          <ellipse cx={0} cy={3.8} rx={4.6} ry={1.1} fill={tint(C.lip, 0.38)} opacity={0.85} />
          <path d="M-16.5 -2.6q-2 2.8 0.4 5.8M16.5 -2.6q2 2.8 -0.4 5.8" fill="none" stroke={shade(C.skin, 0.32)} strokeWidth={1.8} strokeLinecap="round" opacity={0.75} />
          {lipSh(9.4, 4)}
        </g>
      );
    case 'B':
      // iki diş sırası arasında net koyu aralık, ince dudak
      return open(34, 7, 7, {tt: 4.6, tb: 4, c: cl * 0.4, lipK: 0.75});
    case 'C':
      return open(30, 9, 11, {tt: 5.5, tongue: 0.6});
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
          {lipSh(12.5, 4)}
        </g>
      );
    case 'G':
      // f/v: yalnız üst dişler, alt dudak içeri kıvrılıp dişlerin altına dayanır, ağız köşeleri düz
      return (
        <g>
          <path d="M-14.5 -1.6C-13 -4 -12 -4.4 -10 -4L-11 2.4Q-13.6 1.6 -14.5 -1.6ZM14.5 -1.6C13 -4 12 -4.4 10 -4L11 2.4Q13.6 1.6 14.5 -1.6Z" fill={C.mouth} />
          <path d="M-13 -3.4C-7 -7.6 7 -7.6 13 -3.4L12.4 2.2Q0 3.6 -12.4 2.2Z" fill={C.teeth} />
          <path d="M-13 -3.4C-7 -7.6 7 -7.6 13 -3.4" fill="none" stroke={shade(C.lip, 0.15)} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M-13.4 0.4Q0 -2.8 13.4 0.4Q9.6 10.4 0 10.8Q-9.6 10.4 -13.4 0.4Z" fill={C.lip} />
          <path d="M-6 4Q0 5.4 6 4" fill="none" stroke={tint(C.lip, 0.38)} strokeWidth={1.4} strokeLinecap="round" />
          <path d="M-8.5 13.2Q0 15.8 8.5 13.2" fill="none" stroke={shade(C.skin, 0.38)} strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />
        </g>
      );
    case 'H':
      // l: dil ucu üst dişlerin arkasına değer; çene C'den az açık
      return open(20, 10, 10, {tt: 3.6, tongueTip: true});
    case 'smile':
      return <g>{stroke(`M-12 ${f(-2 - cl * 0.8)}Q0 ${f(5 + cl * 0.4)} 12 ${f(-2 - cl * 0.8)}`, 3)}{lipSh(8.2, 4.5)}</g>;
    case 'grin':
      return open(31, 3, 12, {tt: 5, tongue: 0.75, c: 5});
    case 'frown':
      return <g>{stroke('M-13 5Q0 -4.5 13 5', 3)}{lipSh(6.5, 4)}</g>;
    case 'o':
      return open(15, 9, 10, {tt: 2.5, tongue: 0.5, round: true});
    case 'flat':
      return <g>{stroke('M-9 1.5Q0 0.5 9 2.5', 2.8)}{lipSh(6.5, 4)}</g>;
    case 'wobble':
      return <g>{stroke('M-11 4C-7 -1 -4 3 0 0.5C4 -2 7 2 11 4', 2.8)}{lipSh(7.5, 4)}</g>;
    case 'laugh':
      return open(38, 3, 20, {tt: 7, tongue: 1, c: 7});
    case 'worried':
      // gergin, bir yana çekilmiş ağız
      return <g transform="translate(3 0)">{stroke('M-10 2.5Q-5 -1.5 0 1Q5 3.5 10 -0.5', 2.8)}<path d="M10.5 -2.5q2 1.8 1.2 4" fill="none" stroke={shade(C.skin, 0.3)} strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />{lipSh(6.5, 3.5)}</g>;
    case 'side':
      return <g>{stroke('M-5 1.5Q4 3 12 -2.5', 2.8)}{lipSh(6.5, 4)}</g>;
  }
  return null;
};

// ───────────────────────── baş ─────────────────────────
type HeadP = {
  turn: number;
  ep: EP;
  bl: number;
  lx: number;
  ly: number;
  mouth: MouthKey;
  mouth2?: MouthKey; // ifade geçişinde ikinci ağız (opaklıkla karışır)
  mouthT?: number;
  sway: number;
  layer: 'back' | 'front';
  back: boolean;
  /** ağız büyütmesi (uzak çekimde dudak senkronu okunsun) */
  ms?: number;
};

/** İnşaat bareti: kubbe + öne (bakış yönüne) çıkan siper + ince yan/arka kenar + orta sırt + 2 yan kaburga. */
const Hat: React.FC<{cx: number; t: number; back: boolean}> = ({cx, t, back}) => {
  const hl = '#FFF6DD';
  if (back) {
    const brim = `M${f(cx - 76)} -47C${f(cx - 77)} -39 ${f(cx - 42)} -35 ${f(cx)} -35C${f(cx + 42)} -35 ${f(cx + 77)} -39 ${f(cx + 76)} -47C${f(cx + 75)} -54 ${f(cx + 40)} -57 ${f(cx)} -57C${f(cx - 40)} -57 ${f(cx - 75)} -54 ${f(cx - 76)} -47Z`;
    const dome = `M${f(cx - 66)} -52C${f(cx - 68)} -100 ${f(cx - 36)} -134 ${f(cx)} -134C${f(cx + 36)} -134 ${f(cx + 68)} -100 ${f(cx + 66)} -52C${f(cx + 30)} -45 ${f(cx - 30)} -45 ${f(cx - 66)} -52Z`;
    const ridge = `M${f(cx - 8)} -49C${f(cx - 9)} -92 ${f(cx - 8)} -127 ${f(cx)} -133C${f(cx + 8)} -127 ${f(cx + 9)} -92 ${f(cx + 8)} -49Z`;
    return (
      <g>
        <Surface d={brim} c={shade(C.hat, 0.05)} a={4}>
          <path d={`M${f(cx - 90)} -44H${f(cx + 90)}V-30H${f(cx - 90)}Z`} fill={shade(C.hat, 0.32)} />
        </Surface>
        <Surface d={dome} c={C.hat} a={12} b={5}>
          <path d={`M${f(cx - 80)} -62C${f(cx - 30)} -54 ${f(cx + 30)} -54 ${f(cx + 80)} -62V-40H${f(cx - 80)}Z`} fill={shade(C.hat, 0.12)} />
        </Surface>
        <Surface d={ridge} c={tint(C.hat, 0.06)} a={3} />
        <path d={`M${f(cx - 34)} -54C${f(cx - 38)} -90 ${f(cx - 22)} -122 ${f(cx - 6)} -131M${f(cx + 34)} -54C${f(cx + 38)} -90 ${f(cx + 22)} -122 ${f(cx + 6)} -131`} fill="none" stroke={tint(C.hat, 0.22)} strokeWidth={3} strokeLinecap="round" />
        <path d={`M${f(cx + 20)} -122C${f(cx + 40)} -116 ${f(cx + 54)} -100 ${f(cx + 56)} -82C${f(cx + 48)} -96 ${f(cx + 38)} -108 ${f(cx + 20)} -122Z`} fill={hl} opacity={0.6} />
      </g>
    );
  }
  const dc = cx + t * 12;
  const wl = 66 * (1 + Math.min(t, 0) * 0.15);
  const wr = 66 * (1 - Math.max(t, 0) * 0.15);
  const pk = cx + t * 40; // siperin en öndeki noktası
  const lEnd = dc - wl - (t < 0 ? 16 : 6);
  const rEnd = dc + wr + (t > 0 ? 16 : 6);
  const pkY = -27;
  const botEdge = `M${f(lEnd)} -48C${f(lEnd + 2)} -36 ${f(pk - 44)} ${pkY} ${f(pk)} ${pkY}C${f(pk + 44)} ${pkY + 0.5} ${f(rEnd - 10)} -36 ${f(rEnd)} -45`;
  const brim = `${botEdge}C${f(rEnd + 1)} -51 ${f(rEnd - 6)} -55 ${f(dc + wr - 6)} -56L${f(dc - wl + 6)} -56C${f(lEnd + 6)} -56 ${f(lEnd - 1)} -53 ${f(lEnd)} -48Z`;
  // siperin alt yüzü: yakın tarafta kalınlaşan koyu hilal
  const thkL = t < 0 ? 2 : 4.5;
  const thkR = t < 0 ? 4.5 : 2;
  const under = `${botEdge}L${f(rEnd)} ${f(-45 + thkR)}C${f(rEnd - 10)} ${f(-36 + thkR)} ${f(pk + 44)} ${f(pkY + 0.5 + (thkL + thkR) / 2)} ${f(pk)} ${f(pkY + (thkL + thkR) / 2)}C${f(pk - 44)} ${f(pkY + thkL)} ${f(lEnd + 2)} ${f(-36 + thkL)} ${f(lEnd)} ${f(-48 + thkL)}Z`;
  const dome = `M${f(dc - wl)} -52C${f(dc - wl - 2)} -100 ${f(dc - wl * 0.55)} -134 ${f(dc + 2)} -134C${f(dc + wr * 0.6)} -134 ${f(dc + wr + 2)} -100 ${f(dc + wr)} -52C${f(dc + wr * 0.45)} -46 ${f(dc - wl * 0.45)} -46 ${f(dc - wl)} -52Z`;
  const rx = cx + t * 34;
  const ridge = `M${f(rx - 8)} -50C${f(rx - 9)} -92 ${f(dc - 7)} -127 ${f(dc + 2)} -133C${f(dc + 11)} -127 ${f(rx + 9)} -92 ${f(rx + 8)} -50Z`;
  const ribL = rx - 32 * (1 + Math.min(t, 0) * 0.6);
  const ribR = rx + 32 * (1 - Math.max(t, 0) * 0.6);
  const ribs = `M${f(ribL)} -53C${f(ribL - 3)} -90 ${f(dc - 16)} -121 ${f(dc - 3)} -131M${f(ribR)} -53C${f(ribR + 3)} -90 ${f(dc + 18)} -121 ${f(dc + 7)} -131`;
  return (
    <g>
      <Surface d={brim} c={shade(C.hat, 0.04)} a={4} />
      <path d={under} fill={shade(C.hat, 0.35)} />
      <Surface d={dome} c={C.hat} a={12} b={5}>
        {/* kubbe alt gölgesi (siper hizası) */}
        <path d={`M${f(dc - 80)} -62C${f(dc - 30)} -54 ${f(dc + 30)} -54 ${f(dc + 80)} -62V-40H${f(dc - 80)}Z`} fill={shade(C.hat, 0.12)} />
        {/* uzak yanak tarafında tasarlanmış cel gölge */}
        <path d={`M${f(dc - wl - 10)} -140L${f(dc - wl * 0.45)} -140C${f(dc - wl * 0.72)} -120 ${f(dc - wl * 0.8)} -86 ${f(dc - wl * 0.7)} -48L${f(dc - wl - 10)} -48Z`} fill={shade(C.hat, 0.16)} opacity={0.7} />
      </Surface>
      <path d={ribs} fill="none" stroke={shade(C.hat, 0.14)} strokeWidth={2} strokeLinecap="round" transform="translate(-1.6 0)" />
      <path d={ribs} fill="none" stroke={tint(C.hat, 0.24)} strokeWidth={2.6} strokeLinecap="round" />
      <Surface d={ridge} c={tint(C.hat, 0.06)} a={3} />
      {/* parlak plastik yansıması */}
      <path d={`M${f(dc + 22)} -122C${f(dc + 42)} -118 ${f(dc + 56)} -102 ${f(dc + 58)} -84C${f(dc + 50)} -98 ${f(dc + 40)} -110 ${f(dc + 22)} -122Z`} fill={hl} opacity={0.72} />
      <ellipse cx={dc + 14} cy={-124} rx={5} ry={2.4} fill={hl} opacity={0.55} transform={`rotate(12 ${f(dc + 14)} -124)`} />
    </g>
  );
};

const Head: React.FC<HeadP> = ({turn, ep, bl, lx, ly, mouth, mouth2, mouthT = 0, sway, layer, back, ms = 1}) => {
  const id = useSid();
  const Lc = useContext(LightCtx);
  const fx = turn * 30; // yüz öğeleri uzak tarafa belirgin kayar (gövdeyle birlikte dönsün)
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
        <Surface d="M-62 -44C-66 -6 -60 30 -42 56C-28 70 28 70 42 56C60 30 66 -6 62 -44Z" c={hair} a={9} b={5}>
          <path d="M-30 -40C-26 -6 -18 30 -8 58M30 -40C26 -6 18 30 8 58" fill="none" stroke={shade(hair, 0.25)} strokeWidth={3} opacity={0.7} />
          <path d="M18 -40C30 -14 34 14 30 40" fill="none" stroke={tint(hair, 0.3)} strokeWidth={4} opacity={0.7} strokeLinecap="round" />
          {/* baret siperinin saça düşen gölgesi */}
          <path d="M-80 -60H80V-30C40 -24 -40 -24 -80 -30Z" fill={shade(hair, 0.35)} opacity={0.8} />
        </Surface>
        <Rot deg={sway} x={0} y={-36}>
          <g transform="translate(0 36)">
            <Surface d={pony} c={hair} a={6} b={3}>
              <path d="M-6 -20C-10 20 -8 70 -2 120M6 -20C8 30 8 70 4 110" fill="none" stroke={shade(hair, 0.28)} strokeWidth={2.4} opacity={0.75} />
              <path d="M8 -10C12 30 12 60 8 90" fill="none" stroke={tint(hair, 0.35)} strokeWidth={3} opacity={0.8} strokeLinecap="round" />
            </Surface>
            <Surface d="M-15 -40C-8 -36 8 -36 15 -40L16 -28C8 -24 -8 -24 -16 -28Z" c={C.tie} a={3} />
          </g>
        </Rot>
        <Hat cx={0} t={0} back />
      </g>
    );
  }
  // ── ÖNDEN (3/4) ──
  if (layer === 'back') {
    const po = -(turn - BASE_TURN) * 60; // pozitif dönüşte at kuyruğu başın arkasına saklanır
    const pony = `M44 -42C68 -48 88 -28 89 2C90 36 82 70 72 96C67 110 60 120 51 127C58 108 61 84 57 60C53 34 46 8 38 -14Z`;
    return (
      <g>
        <g transform={`translate(${f(po)} 0)`}>
          <Rot deg={sway} x={52} y={-32}>
            <g transform="translate(-52 32)">
              <Surface d={pony} c={hair} a={6} b={3}>
                <path d="M58 -30C76 -10 78 40 64 108M50 -20C64 10 66 60 56 118" fill="none" stroke={shade(hair, 0.28)} strokeWidth={2.4} opacity={0.75} />
                <path d="M66 -32C82 -14 84 20 80 50" fill="none" stroke={tint(hair, 0.35)} strokeWidth={3.5} opacity={0.8} strokeLinecap="round" />
                {/* baret siperinin at kuyruğuna düşen gölgesi */}
                <path d="M30 -60H100V-26C80 -20 50 -22 30 -28Z" fill={shade(hair, 0.35)} opacity={0.85} />
              </Surface>
            </g>
          </Rot>
        </g>
        <Surface d={`M-62 -44C-68 -20 -64 6 -56 20L-40 22L40 24C58 40 72 30 74 6C76 -16 72 -36 66 -46Z`} c={shade(hair, 0.08)} a={6} />
      </g>
    );
  }
  const jaw = lerp(JAW[mouth] ?? 0, mouth2 ? JAW[mouth2] ?? 0 : JAW[mouth] ?? 0, mouthT);
  const lk = turn < 0 ? 1 + turn * 0.05 : 1;
  const rk = turn > 0 ? 1 - turn * 0.05 : 1;
  const L = (x: number) => f(x * lk + (turn < 0 ? -turn * 4 : 0));
  const R = (x: number) => f(x * rk - (turn > 0 ? turn * 4 : 0));
  const chin = cx + turn * 10;
  // uzak yanakta elmacık kemiği çıkıntısı (3/4 hissi)
  const bL = Math.max(0, -turn) * 9;
  const bR = Math.max(0, turn) * 9;
  const face =
    `M${L(-60)} -34C${L(-61)} -16 ${L(-61 - bL)} 0 ${L(-60 - bL)} 12C${L(-59 - bL)} 26 ${L(-56 + bL * 0.4)} 40 ${L(-43)} ${f(56 + jaw * 0.3)}` +
    `C${L(-31)} ${f(71 + jaw * 0.7)} ${f(chin - 13)} ${f(80 + jaw)} ${f(chin)} ${f(80 + jaw)}C${f(chin + 14)} ${f(80 + jaw)} ${R(32)} ${f(70 + jaw * 0.7)} ${R(44)} ${f(56 + jaw * 0.3)}` +
    `C${R(56 - bR * 0.4)} 40 ${R(59 + bR)} 26 ${R(60 + bR)} 12C${R(61 + bR)} 0 ${R(61)} -16 ${R(60)} -34C${R(58)} -70 32 -92 0 -92C-32 -92 ${L(-58)} -70 ${L(-60)} -34Z`;
  // tasarlanmış terminatör: ışığın ters yanağında hilal
  const sh = Lc.lx >= 0 ? -1 : 1;
  const S_ = (x: number) => (sh < 0 ? L(-x) : R(x));
  const farK = sh * turn > 0 ? 0.75 : 1.15; // uzak yanak ışığın tersindeyse gölge geniş
  const terminator = `M${sh * 110} -70L${S_(64)} -70L${S_(58)} -48C${S_(52 - 4 * farK)} -12 ${S_(48 - 5 * farK)} 26 ${S_(36 - 4 * farK)} ${f(58 + jaw * 0.3)}C${S_(28)} ${f(70 + jaw * 0.7)} ${f(chin + sh * 14)} ${f(78 + jaw)} ${f(chin + sh * 4)} ${f(82 + jaw)}L${f(chin + sh * 4)} 140L${sh * 110} 140Z`;
  const earR = turn < 0.2;
  const earL = turn > -0.2;
  const ear = (s: number) => {
    const ex = s * (57 + (s > 0 ? turn * 10 : -turn * 10));
    return (
      <g key={s}>
        <Surface d={`M${f(ex - s * 4)} -2C${f(ex + s * 8)} -12 ${f(ex + s * 14)} 4 ${f(ex + s * 11)} 18C${f(ex + s * 9)} 28 ${f(ex + s * 2)} 31 ${f(ex - s * 3)} 27Z`} c={skin} a={3} />
        <path d={`M${f(ex + s * 1)} 4C${f(ex + s * 7)} 2 ${f(ex + s * 8)} 12 ${f(ex + s * 5)} 18`} fill="none" stroke={shade(skin, 0.3)} strokeWidth={2.2} strokeLinecap="round" />
        <circle cx={ex + s * 2} cy={28} r={2.3} fill={C.earring} />
        <circle cx={ex + s * 2.6} cy={27.3} r={0.8} fill="#FFF3C4" />
      </g>
    );
  };
  const eyeY = 10;
  const eLx = fx - 25 + turn * 2;
  const eRx = fx + 25 + turn * 2;
  const sxL = turn < 0 ? 1 + turn * 0.42 : 1 + turn * 0.2;
  const sxR = turn < 0 ? 1 - turn * 0.2 : 1 - turn * 0.42;
  const nx = fx - 2 + turn * 14;
  const ny = 32;
  const mx = fx - 1 + turn * 3;
  const msx = 1 - Math.abs(turn) * 0.18;
  const bangs = `M${L(-64)} -44C${L(-66)} -24 ${L(-62)} -4 ${L(-55)} 10C${L(-53)} -6 ${L(-50)} -16 ${L(-43)} -22C${f(fx - 26)} -16 ${f(fx - 10)} -20 ${f(fx + 6)} -25C${f(fx + 22)} -30 ${R(36)} -32 ${R(50)} -30C${R(56)} -28 ${R(60)} -24 ${R(62)} -19C${R(65)} -30 ${R(66)} -40 ${R(63)} -48ZM${R(44)} -42C${R(54)} -28 ${R(59)} -10 ${R(57)} 8C${R(52)} -4 ${R(46)} -18 ${R(38)} -32Z`;
  const eyePair = (e: EP) => (
    <>
      <Eye x={eLx} y={eyeY} sx={sxL} side={-1} ep={e} bl={bl} lx={lx} ly={ly} />
      <Eye x={eRx} y={eyeY} sx={sxR} side={1} ep={e} bl={bl} lx={lx} ly={ly} />
    </>
  );
  const hc = ep.happyClosed;
  const mouthAt = (k: MouthKey) => (
    <g transform={`translate(${f(mx)} ${f(54 + jaw * 0.45)}) scale(${fk(msx * ms)} ${fk(ms)})`}>
      <Mouth k={k} smile={ep.smile} />
    </g>
  );
  return (
    <g>
      <defs>
        <radialGradient id={id + 'bl'}>
          <stop offset="0" stopColor={C.blush} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.blush} stopOpacity={0} />
        </radialGradient>
      </defs>
      {earR ? ear(1) : null}
      {earL ? ear(-1) : null}
      <Surface d={face} c={skin} a={3}>
        <path d={terminator} fill={shade(skin, 0.18)} opacity={0.9} />
        {/* siper gölgesi alnın üstüne düşer */}
        <path d="M-90 -60H90V-34C50 -24 -30 -21 -90 -30Z" fill={shade(skin, 0.2)} />
      </Surface>
      {/* yanak allığı (yumuşak) */}
      {[eLx - 4, eRx + 6].map((bx, i) => (
        <ellipse key={i} cx={bx} cy={35} rx={14.5 * (i ? sxR : sxL)} ry={8} fill={`url(#${id}bl)`} opacity={clamp(0.35 + ep.blush * 0.9, 0, 1)} />
      ))}
      {/* burun */}
      <path d={`M${f(nx - 1)} ${ny - 15}C${f(nx - 5)} ${ny - 7} ${f(nx - 7)} ${ny - 1} ${f(nx - 6)} ${ny + 3}L${f(nx - 2.5)} ${ny + 2}C${f(nx - 4)} ${ny - 3} ${f(nx - 2.5)} ${ny - 8} ${f(nx - 1)} ${ny - 15}Z`} fill={shade(skin, 0.22)} opacity={0.8} />
      <path d={`M${f(nx - 7)} ${ny + 3}C${f(nx - 4)} ${ny + 8} ${f(nx + 4)} ${ny + 8} ${f(nx + 7)} ${ny + 3}C${f(nx + 3)} ${ny + 5} ${f(nx - 3)} ${ny + 5} ${f(nx - 7)} ${ny + 3}Z`} fill={shade(skin, 0.3)} />
      <ellipse cx={nx + 1.5} cy={ny - 6} rx={1.4} ry={4} fill={tint(skin, 0.3)} opacity={0.45} />
      {ep.tear > 0.3 ? <circle cx={nx} cy={ny + 1} r={5} fill={C.blush} opacity={0.25 * ep.tear} /> : null}
      {hc > 0.02 && hc < 0.98 ? (
        <>
          <g opacity={1 - hc}>{eyePair({...ep, happyClosed: 0})}</g>
          <g opacity={hc}>{eyePair({...ep, happyClosed: 1})}</g>
        </>
      ) : (
        eyePair(ep)
      )}
      {mouth2 && mouthT > 0 && mouthT < 1 ? (
        <>
          <g opacity={1 - mouthT}>{mouthAt(mouth)}</g>
          <g opacity={mouthT}>{mouthAt(mouth2)}</g>
        </>
      ) : (
        mouthAt(mouth2 && mouthT >= 1 ? mouth2 : mouth)
      )}
      {/* kâkül */}
      <Surface d={bangs} c={hair} a={5}>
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
const HAND_SCALE = 1.6;
/** El: bilek (0,0), parmaklar +y yönünde. ts: başparmak tarafı. Tüm alt path'ler aynı yönde sarılır (birleşim). */
const handPath = (k: HandKind, ts: number) => {
  const fist = 'M-7.6 -2C-10.6 7 -10.8 18 -8.4 24C-5.4 28.6 4.6 28.6 8 23.6C10.6 16 10.4 6 7.6 -2Z';
  const thumb = (a: number, l: number, r1 = 4.4, r2 = 3.2) => capsule(pt(ts * 5.6, 5), pt(ts * (5.6 + Math.sin(a) * l), 5 + Math.cos(a) * l), r1, r2);
  switch (k) {
    case 'relaxed':
      // avuç + belirgin başparmak kaması + alt kenarda üç yumuşak parmak boğumu
      return 'M-7.2 -2C-9.8 6 -10.6 15 -9.8 22C-9.2 27 -8 31.2 -5.6 32.6Q-3.6 34.2 -1.6 32.8Q0.8 34.8 3.1 32.6Q5.6 33.8 7.2 30.6C9.2 26.6 9.8 14 7.2 -2Z' + thumb(0.34, 15);
    case 'grip':
      return fist + thumb(0.9, 13);
    case 'point':
      return fist + capsule(pt(ts * 4.2, 16), pt(ts * 4.8, 45), 3.6, 2.6) + thumb(0.62, 13);
    case 'open': {
      let d = 'M-8 0C-11.8 8 -12 16 -10.6 22.4Q-6 26 0 26Q6 26 10.6 22.4C12 16 11.8 8 8 0Z';
      const xs = [7.2, 2.4, -2.4, -7.2];
      const ls = [16, 19.5, 18, 13.5];
      const as = [0.13, 0.03, -0.07, -0.18];
      xs.forEach((x, i) => {
        const xx = x * ts;
        const a = as[i] * ts;
        d += capsule(pt(xx, 20), pt(xx + Math.sin(a) * ls[i], 20 + Math.cos(a) * ls[i]), 3.5, 2.4);
      });
      const ta = (40 * Math.PI) / 180;
      return d + capsule(pt(ts * 8, 7), pt(ts * (8 + Math.sin(ta) * 14), 7 + Math.cos(ta) * 14), 4.4, 3.3);
    }
  }
};
const Hand: React.FC<{k: HandKind; ts: number; at: P; dir: P}> = ({k, ts, at, dir}) => {
  const deg = (Math.atan2(dir.y, dir.x) * 180) / Math.PI - 90;
  return (
    <Rot deg={deg} x={at.x} y={at.y}>
      <g transform={`scale(${HAND_SCALE})`}>
        <Surface d={handPath(k, ts)} c={C.skin} a={3}>
          {k === 'relaxed' ? <path d="M-2.6 27.6L-2 32.6M2 27.8L2.3 32.8" stroke={shade(C.skin, 0.28)} strokeWidth={1} strokeLinecap="round" opacity={0.5} /> : null}
          {k === 'grip' || k === 'point' ? <path d={`M${-ts * 7} 21Q${-ts * 4.5} 25 ${-ts * 1.5} 22.4Q${ts * 1} 25.4 ${ts * 3} 23`} fill="none" stroke={shade(C.skin, 0.3)} strokeWidth={1.2} opacity={0.55} /> : null}
          {k === 'open' ? <path d="M-6 6Q0 9 6 6" fill="none" stroke={shade(C.skin, 0.2)} strokeWidth={1.2} opacity={0.4} /> : null}
        </Surface>
      </g>
    </Rot>
  );
};

// ───────────────────────── kollar ─────────────────────────
type ArmSpec = {T: P; bend: number; hand: HandKind; ts: number; L1?: number; L2?: number; dir?: P};
type ArmSet = {l: ArmSpec; r: ArmSpec};
const armSet = (arms: ElifArms, pose: CharacterProps['pose'], frame: number, seed: number, SL: P, SR: P): ArmSet => {
  const restL: ArmSpec = {T: pt(SL.x + 3, -378), bend: 1, hand: 'relaxed', ts: 1};
  const restR: ArmSpec = {T: pt(SR.x - 3, -380), bend: -1, hand: 'relaxed', ts: -1};
  if (pose === 'sit' && (arms === 'rest' || arms === 'hip')) {
    // eller uyluklarda, dirsekler gövdeye yakın
    return {
      l: {T: pt(-64, -386), bend: 1, hand: 'relaxed', ts: 1, dir: pt(-0.55, 0.85)},
      r: {T: pt(14, -390), bend: -1, hand: 'relaxed', ts: -1, dir: pt(-0.6, 0.8)},
    };
  }
  switch (arms) {
    case 'point':
      return {l: restL, r: {T: pt(258, -612), bend: 1, hand: 'point', ts: -1}};
    case 'wave': {
      const w = Math.sin(frame * 0.32 + seed) * 0.32;
      return {
        l: restL,
        r: {T: pt(SR.x + 46 + w * 14, -752), bend: 1, hand: 'open', ts: 1, dir: pt(Math.sin(0.15 + w), -Math.cos(0.15 + w))},
      };
    }
    case 'explain':
      return {
        l: {T: pt(-124, -452), bend: -1, hand: 'open', ts: -1, L1: 112, L2: 86, dir: pt(-0.7, -0.72)},
        r: {T: pt(130, -458), bend: 1, hand: 'open', ts: 1, L1: 112, L2: 86, dir: pt(0.7, -0.72)},
      };
    case 'hands-mouth':
      // dirsekler omuzların altında, açık avuçlar çenenin önünde, parmak uçları dudak hizasında
      // (burun açıkta kalır); yakın el uzak elin önüne ~8 px kayarak biner
      return {
        // uzak kol kısaltılmış (ön kol kameraya doğru): dirsek göğsün önünde aşağıda kalır, yana fırlamaz
        l: {T: pt(-38, -574), bend: 1, hand: 'open', ts: 1, L1: 78, L2: 84, dir: pt(0.4, -0.92)},
        r: {T: pt(8, -572), bend: -1, hand: 'open', ts: -1, L1: 84, L2: 112, dir: pt(-0.4, -0.92)},
      };
    case 'prop':
      return {
        l: {T: pt(-62, -474), bend: 1, hand: 'grip', ts: 1, L1: 112, L2: 40, dir: pt(0.35, -1)},
        r: {T: pt(18, -494), bend: -1, hand: 'point', ts: 1, L1: 112, L2: 60},
      };
    case 'hip':
      return {
        l: {T: pt(SL.x - 2, -392), bend: 1, hand: 'grip', ts: 1, dir: pt(0.06, 1)},
        r: {T: pt(SR.x + 8, -432), bend: -1, hand: 'relaxed', ts: -1, dir: pt(-0.62, 0.8)},
      };
    default:
      return {l: restL, r: restR};
  }
};
const armGeom = (S: P, a: ArmSpec) => {
  const L1 = a.L1 ?? 116;
  const L2 = a.L2 ?? 94;
  const {E, W} = ik(S, a.T, L1, L2, a.bend);
  const dir = a.dir ? norm(a.dir.x, a.dir.y) : norm(W.x - E.x, W.y - E.y);
  const fd = norm(W.x - E.x, W.y - E.y);
  const fl = Math.hypot(W.x - E.x, W.y - E.y);
  const Cp = pt(E.x + (W.x - E.x) * 0.42, E.y + (W.y - E.y) * 0.42);
  const c1 = pt(Cp.x - fd.x * 4, Cp.y - fd.y * 4);
  const c2 = pt(Cp.x + fd.x * Math.min(10, fl * 0.2), Cp.y + fd.y * Math.min(10, fl * 0.2));
  // kol ucu manşetin içinde biter; ön kol manşetin içinden başlar (manşet üstünde ten hilali kalmaz)
  const sleeve = limb(S, E, pt(Cp.x - fd.x * 3, Cp.y - fd.y * 3), 17, 14.5, 13.5);
  return {E, W, dir, fd, Cp, c1, c2, sleeve, fore: capsule(pt(Cp.x + fd.x * 7, Cp.y + fd.y * 7), W, 11, 9.8)};
};
const solveArm = (S: P, a: ArmSpec) => armGeom(S, a);

/** Kol: kol başı (deltoid) + kollu gömlek + manşet + ön kol + el. `held` el ile ön kol arasına çizilir (tutulan obje). */
const Arm: React.FC<{S: P; a: ArmSpec; back?: boolean; part?: 'all' | 'lower'; held?: (W: P, dir: P) => React.ReactNode}> = ({S, a, back, part = 'all', held}) => {
  const g = armGeom(S, a);
  const ud = norm(g.E.x - S.x, g.E.y - S.y);
  const udeg = (Math.atan2(ud.y, ud.x) * 180) / Math.PI;
  return (
    <g>
      {part === 'all' ? (
        <>
          <Surface d={ellipseD(pt(S.x + ud.x * 4, S.y + ud.y * 4), 20, 15.5, udeg)} c={C.shirt} a={6} b={0} />
          <Surface d={g.sleeve} c={C.shirt} a={8} b={0}>
            <path d={`M${f(g.E.x - 8)} ${f(g.E.y - 4)}Q${f(g.E.x)} ${f(g.E.y + 2)} ${f(g.E.x + 8)} ${f(g.E.y - 4)}`} fill="none" stroke={shade(C.shirt, 0.3)} strokeWidth={2} opacity={0.5} />
          </Surface>
        </>
      ) : null}
      <Surface d={g.fore} c={C.skin} a={4} b={0} />
      <Surface d={band(g.c1, g.c2, 14.5)} c={tint(C.shirt, 0.1)} a={4} b={0}>
        <path d={band(pt(g.c1.x + g.fd.x * 4.5, g.c1.y + g.fd.y * 4.5), pt(g.c1.x + g.fd.x * 6, g.c1.y + g.fd.y * 6), 16)} fill={shade(C.shirt, 0.2)} opacity={0.6} />
      </Surface>
      {held ? held(g.W, g.dir) : null}
      <Hand k={a.hand} ts={back ? -a.ts : a.ts} at={g.W} dir={g.dir} />
    </g>
  );
};

// ───────────────────────── gövde path'leri (frontal; mkWarp ile 3/4'e bükülür) ─────────────────────────
const SHIRT_FRONT = 'M-40 -612C-58 -610 -76 -604 -82 -588C-86 -570 -82 -544 -76 -516C-70 -490 -62 -466 -62 -446C-62 -420 -66 -396 -68 -374L68 -374C66 -396 62 -420 62 -446C62 -466 70 -490 76 -516C82 -544 86 -570 82 -588C76 -604 58 -610 40 -612L18 -612L0 -562L-18 -612Z';
const SHIRT_BACK = 'M-40 -612C-58 -610 -76 -604 -82 -588C-86 -570 -82 -544 -76 -516C-70 -490 -62 -466 -62 -446C-62 -420 -66 -396 -68 -374L68 -374C66 -396 62 -420 62 -446C62 -466 70 -490 76 -516C82 -544 86 -570 82 -588C76 -604 58 -610 40 -612C20 -618 -20 -618 -40 -612Z';
const VEST_SIDES = 'C-68 -582 -70 -552 -70 -528C-70 -502 -62 -472 -62 -448C-62 -424 -68 -400 -70 -384C-70 -378 -66 -374 -60 -372C-20 -368 20 -368 60 -372C66 -374 70 -378 70 -384C68 -400 62 -424 62 -448C62 -472 70 -502 70 -528C70 -552 68 -582 76 -598';
const VEST_FRONT = `M-38 -612C-54 -612 -68 -608 -76 -598${VEST_SIDES}C68 -608 54 -612 38 -612C30 -590 14 -558 0 -532C-14 -558 -30 -590 -38 -612Z`;
const VEST_BACK = `M-38 -612C-54 -612 -68 -608 -76 -598${VEST_SIDES}C68 -608 54 -612 38 -612C20 -604 -20 -604 -38 -612Z`;
const NECK = 'M-19 -656L19 -656L21 -600L4 -552L-8 -552L-21 -600Z';
const COLLAR_BACK = 'M-24 -616C-10 -624 10 -624 24 -616L22 -604C8 -610 -8 -610 -22 -604Z';
const COLLAR_L = 'M-22 -614C-32 -612 -42 -606 -47 -599L-29 -571C-23 -583 -16 -596 -11 -605Z';
const COLLAR_R = 'M22 -614C32 -612 42 -606 47 -599L28 -571C22 -583 15 -596 10 -605Z';
/**
 * Askı kopyası kırpması: kol köklerini yeleğin omuz/kol oyuğu bölgesinin altına alır.
 * İç kenar dikey reflektör şeridin DIŞ kenarını izler (renk zaten orada değişir → kırpma kenarı görünmez,
 * yaka hiç kesilmez); alt kenar koltuk altında kol oyuğunun dibine iner.
 */
const STRAP_L = 'M-150 -700L-59.5 -700L-58.6 -616L-52.5 -542L-80 -522L-150 -522Z';
const STRAP_R = 'M150 -700L59.5 -700L58.6 -616L52.5 -542L80 -522L150 -522Z';
const hStripe = (y: number) => `M-130 ${y}H130V${y + 14}H-130Z`;
const hShine = (y: number) => `M-130 ${y + 5.5}H130V${y + 8.5}H-130Z`;

/** Reflektör şeritler: yeleğin turuncu gölgelerinin ÜSTÜNDE, kendi nötr tonlarıyla (net ve parlak kalır). */
const VestStripes: React.FC<{X: Warp; vest: string; back: boolean}> = ({X, vest, back}) => {
  const id = useSid();
  const w = (d: string) => warpPath(d, X);
  const vert = back ? ['M-46 -616L-32 -616L-32 -490L-46 -490Z', 'M32 -616L46 -616L46 -490L32 -490Z'] : ['M-58 -616L-44 -616L-34 -490L-48 -490Z', 'M44 -616L58 -616L48 -490L34 -490Z'];
  const shine = back ? 'M-40.5 -616H-37.5V-490H-40.5ZM37.5 -616H40.5V-490H37.5Z' : 'M-52.5 -616L-49.5 -616L-39.5 -490L-42.5 -490ZM49.5 -616L52.5 -616L42.5 -490L39.5 -490Z';
  const all = w(vert[0] + vert[1] + hStripe(-490) + hStripe(-414));
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={vest} />
        </clipPath>
        <clipPath id={id + 'e'}>
          <path d={`M-140 -620H${f(X(-60))}V-380H-140Z`} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <path d={all} fill={C.stripe} />
        <path d={w(hShine(-490) + hShine(-414) + shine)} fill="#F6F9FB" opacity={0.9} />
        {/* uzak (gölge) uçta nötr gölge bandı — yalnız şeridin üstünde */}
        <g clipPath={`url(#${id}e)`}>
          <path d={all} fill={shade(C.stripe, 0.16)} />
        </g>
        <path d={all} fill="none" stroke={shade(C.stripe, 0.3)} strokeWidth={1.4} opacity={0.55} />
      </g>
    </g>
  );
};

/** Yelek (önden): turuncu yüzey + fermuar + cep + kalem + kol gölgesi + şeritler. */
const VestFront: React.FC<{X: Warp; armShadow?: string}> = ({X, armShadow}) => {
  const d = warpPath(VEST_FRONT, X);
  const w = (s: string) => warpPath(s, X);
  const zx = X(0);
  return (
    <g>
      <Surface d={d} c={C.vest} a={10} b={4}>
        {/* uzak yanda tasarlanmış cel gölge */}
        <path d={w('M-140 -620L-56 -620C-64 -560 -54 -470 -52 -360L-140 -360Z')} fill={shade(C.vest, 0.2)} opacity={0.75} />
        {/* yaka içi gölgesi (V kenarı) */}
        <path d={w('M0 -532C-14 -558 -30 -590 -38 -612L-31 -614C-24 -590 -12 -562 3 -538Z')} fill={shade(C.vest, 0.24)} opacity={0.75} />
        {armShadow ? <path d={armShadow} transform="translate(-7 6)" fill={shade(C.vest, 0.45)} opacity={0.32} /> : null}
        {/* fermuar + çekeceği */}
        <path d={`M${f(zx)} -532L${f(X(2))} -372`} stroke={shade(C.vest, 0.3)} strokeWidth={2.2} />
        <rect x={zx - 3.5} y={-534} width={7} height={11} rx={2} fill={C.stripe} />
        {/* göğüs cebi + kalem */}
        <g transform={`translate(${f(X(38) - 38)} 0)`}>
          <rect x={30} y={-470} width={8} height={30} rx={3} fill="#2E6FB0" transform="rotate(6 34 -455)" />
          <rect x={30} y={-472} width={8} height={7} rx={2} fill="#D9DEE3" transform="rotate(6 34 -455)" />
        </g>
        <path d={w('M18 -462H58V-430C58 -426 55 -424 51 -424H25C21 -424 18 -426 18 -430Z')} fill={shade(C.vest, 0.08)} />
        <path d={w('M18 -462H58V-455H18Z')} fill={shade(C.vest, 0.2)} />
        {/* etek kenarı */}
        <path d={w('M-90 -384C-40 -378 40 -378 90 -384V-360H-90Z')} fill={shade(C.vest, 0.16)} />
      </Surface>
      <VestStripes X={X} vest={d} back={false} />
    </g>
  );
};
const VestBack: React.FC<{X: Warp}> = ({X}) => {
  const d = warpPath(VEST_BACK, X);
  return (
    <g>
      <Surface d={d} c={C.vest} a={10} b={4}>
        <path d="M2 -604V-374" stroke={shade(C.vest, 0.2)} strokeWidth={2} opacity={0.6} />
        <path d="M-90 -384C-40 -378 40 -378 90 -384V-360H-90Z" fill={shade(C.vest, 0.16)} />
        {/* at kuyruğunun sırta düşen gölgesi */}
        <path d="M-18 -616C-24 -594 -20 -568 -12 -548C-4 -556 4 -584 6 -616Z" fill={shade(C.vest, 0.4)} opacity={0.4} />
      </Surface>
      <VestStripes X={X} vest={d} back />
    </g>
  );
};

/** İmza obje: tablet (önden, ekran görünür). */
const TABLET_TF = 'translate(-14 -488) rotate(-7)';
const TABLET_OUT = 'M-58 -40H58A8 8 0 0 1 66 -32V32A8 8 0 0 1 58 40H-58A8 8 0 0 1 -66 32V-32A8 8 0 0 1 -58 -40Z';
const TABLET_SCREEN = 'M-56 -33H56A3 3 0 0 1 59 -30V30A3 3 0 0 1 56 33H-56A3 3 0 0 1 -59 30V-30A3 3 0 0 1 -56 -33Z';
/** Sağlam kılıfın köşe tamponları (marka turuncusu). */
const bumpers = (x0: number, y0: number, x1: number, y1: number, r: number, k: number) =>
  `M${x0} ${y0 + k}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}H${x0 + k}V${y0 + 5}H${x0 + 9}A4 4 0 0 0 ${x0 + 5} ${y0 + 9}V${y0 + k}Z` +
  `M${x1} ${y0 + k}V${y0 + r}A${r} ${r} 0 0 0 ${x1 - r} ${y0}H${x1 - k}V${y0 + 5}H${x1 - 9}A4 4 0 0 1 ${x1 - 5} ${y0 + 9}V${y0 + k}Z` +
  `M${x0} ${y1 - k}V${y1 - r}A${r} ${r} 0 0 0 ${x0 + r} ${y1}H${x0 + k}V${y1 - 5}H${x0 + 9}A4 4 0 0 1 ${x0 + 5} ${y1 - 9}V${y1 - k}Z` +
  `M${x1} ${y1 - k}V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${x1 - k}V${y1 - 5}H${x1 - 9}A4 4 0 0 0 ${x1 - 5} ${y1 - 9}V${y1 - k}Z`;
const Tablet: React.FC = () => (
  <g transform={TABLET_TF}>
    <Surface d={TABLET_OUT} c={shade(C.tabletBody, 0.12)} a={4} noGrad>
      <path d="M-66 -40H66V-37.6H-66ZM-66 -40H-63.6V40H-66Z" fill={tint(C.tabletBody, 0.3)} />
    </Surface>
    <path d={bumpers(-66, -40, 66, 40, 8, 18)} fill={C.tabletBumper} />
    <path d={TABLET_SCREEN} fill={C.screen} />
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
/**
 * Tablet yanda sarkarken: üst kenarı avuçta, ekran hafif dışa dönük (açılı) — ekranın parlak şeridi ve
 * turuncu köşe tamponları lacivert zeminde ve gri pantolonda okunur.
 */
const TabletBack: React.FC<{at: P; dir: P}> = ({at, dir}) => {
  const deg = (Math.atan2(dir.y, dir.x) * 180) / Math.PI - 90;
  return (
    <Rot deg={deg} x={at.x} y={at.y}>
      {/* kılıf kalınlığı (uzak yan kenar) */}
      <path d="M-27 10H-21V120H-27A3 3 0 0 1 -30 117V13A3 3 0 0 1 -27 10Z" fill={shade(C.tabletBody, 0.32)} />
      <Surface d="M-21 4H21A7 7 0 0 1 28 11V117A7 7 0 0 1 21 124H-21A7 7 0 0 1 -28 117V11A7 7 0 0 1 -21 4Z" c={C.tabletBody} a={4} noGrad>
        <path d="M-28 4H28V5.8H-28ZM-28 4H-26.2V124H-28Z" fill={tint(C.tabletBody, 0.32)} />
        {/* ekran: açılı, üst köşesinde yansıyan sahne ışığı */}
        <path d="M-20 12H20A2 2 0 0 1 22 14V114A2 2 0 0 1 20 116H-20A2 2 0 0 1 -22 114V14A2 2 0 0 1 -20 12Z" fill={C.screen} />
        <path d="M-15 26H8M-15 36H14M-15 46H4" stroke={C.screenLine} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        <path d="M-15 98H12M-12 98V68L0 60L12 68V98M-12 80H12" stroke={C.screenLine} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6} />
        <path d="M6 12H22V40Z" fill="#fff" opacity={0.12} />
      </Surface>
      <path d={bumpers(-28, 4, 28, 124, 7, 15)} fill={C.tabletBumper} />
    </Rot>
  );
};

// ───────────────────────── bacaklar ─────────────────────────
type LegP = {k: number; a: number; hem: number; ky: number};
/** Frontal pantolon: bel ±62, kalça ±70, diz ±~22, bilek ±19; `tilt` = kalça eğimi (contrapposto). */
const pantsPath = (L: LegP, R: LegP, tilt: number) => {
  const wy = (x: number) => -388 - x * tilt;
  const hy = (x: number) => -330 - x * tilt * 0.8;
  return [
    `M-62 ${f(wy(-62))}`,
    `C-66 ${f(wy(-62) + 18)} -71 ${f(hy(-70) - 22)} -70 ${f(hy(-70))}`,
    `C-69 ${f(hy(-70) + 44)} ${f(L.k - 25)} ${f(L.ky - 46)} ${f(L.k - 23)} ${f(L.ky)}`,
    `C${f(L.k - 21)} ${f(L.ky + 50)} ${f(L.a - 21)} ${f(L.hem - 50)} ${f(L.a - 21.5)} ${f(L.hem - 6)}`,
    `L${f(L.a - 22.5)} ${f(L.hem)}L${f(L.a + 21.5)} ${f(L.hem)}L${f(L.a + 20.5)} ${f(L.hem - 6)}`,
    `C${f(L.a + 19)} ${f(L.hem - 50)} ${f(L.k + 20)} ${f(L.ky + 50)} ${f(L.k + 20)} ${f(L.ky)}`,
    `C${f(L.k + 19)} ${f(L.ky - 50)} -8 -276 0 -296`,
    `C8 -276 ${f(R.k - 19)} ${f(R.ky - 50)} ${f(R.k - 20)} ${f(R.ky)}`,
    `C${f(R.k - 20)} ${f(R.ky + 50)} ${f(R.a - 19)} ${f(R.hem - 50)} ${f(R.a - 20.5)} ${f(R.hem - 6)}`,
    `L${f(R.a - 21.5)} ${f(R.hem)}L${f(R.a + 22.5)} ${f(R.hem)}L${f(R.a + 21.5)} ${f(R.hem - 6)}`,
    `C${f(R.a + 21)} ${f(R.hem - 50)} ${f(R.k + 21)} ${f(R.ky + 50)} ${f(R.k + 23)} ${f(R.ky)}`,
    `C${f(R.k + 25)} ${f(R.ky - 46)} 69 ${f(hy(70) + 44)} 70 ${f(hy(70))}`,
    `C71 ${f(hy(70) - 22)} 66 ${f(wy(62) + 18)} 62 ${f(wy(62))}Z`,
  ].join('');
};

/**
 * Sağlam iş botu (3/4): yüksek konç, yuvarlak çelik burun kapağı, tabanla aynı hizada biten burun,
 * kalın (16 birim) tırtıklı taban + üstünde açık renkli taban dikişi (welt).
 */
const Boot: React.FC<{bx: number; dir: number; ang?: number; lift?: number; back?: boolean}> = ({bx, dir, ang = 1, lift = 0, back}) => {
  const X = (x: number) => bx + (back ? x : -dir * x); // yazım: burun solda (−x)
  const w = (d: string) => warpPath(d, X);
  const SOLE = 16;
  /** tırtık oyukları: taban alt kenarına açılan koyu çentikler */
  const tread = (x0: number, x1: number) => {
    const n = Math.max(3, Math.round((x1 - x0) / 10));
    const st = (x1 - x0) / n;
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = x0 + i * st + st * 0.6;
      d += `M${f(a)} 0.5V-3.2Q${f(a + st * 0.2)} -4.4 ${f(a + st * 0.4)} -3.2V0.5Z`;
    }
    return d;
  };
  if (back) {
    return (
      <g transform={lift ? `translate(0 ${-lift})` : undefined}>
        <Surface d={w('M-19 -70L19 -70C24 -52 28 -34 26 -15L-26 -15C-28 -34 -24 -52 -19 -70Z')} c={C.boot} a={6}>
          <path d={w('M-26 -34C-10 -29 10 -29 26 -34V-14H-26Z')} fill={shade(C.boot, 0.2)} />
          {/* topuk çekme kulağı + saya dikişi */}
          <path d={w('M-5 -70H5V-58Q0 -55 -5 -58Z')} fill={shade(C.boot, 0.28)} />
          <path d={w('M-19 -33C-8 -29 8 -29 19 -33')} fill="none" stroke={tint(C.boot, 0.35)} strokeWidth={1.4} strokeDasharray="3 3" />
        </Surface>
        <Surface d={w(`M-28 ${-SOLE}L28 ${-SOLE}L28 -2Q28 0 26 0L-26 0Q-28 0 -28 -2Z`)} c={C.sole} a={3}>
          <path d={w('M-30 -6H30V0H-30Z')} fill={shade(C.sole, 0.18)} />
          <path d={w(tread(-26, 26))} fill={shade(C.sole, 0.55)} />
          <path d={w(`M-28 ${-SOLE + 0.5}H28`)} stroke={tint(C.sole, 0.28)} strokeWidth={2} />
        </Surface>
      </g>
    );
  }
  const hx = 24 + 3 * (1 - ang);
  const tx = -(36 + 14 * ang);
  const upper =
    `M-18.5 -70L18.5 -70C21 -56 ${f(hx - 1)} -38 ${f(hx)} -22L${f(hx)} ${-SOLE + 1}L${f(tx + 6)} ${-SOLE + 1}` +
    `C${f(tx - 1)} ${-SOLE + 1} ${f(tx - 3)} -20 ${f(tx - 3)} -25C${f(tx - 3)} -34 ${f(tx * 0.72)} -40 ${f(tx * 0.5)} -42` +
    `C-22 -44 -21 -54 -18.5 -70Z`;
  const sole = `M${f(hx + 2)} ${-SOLE}L${f(hx + 2)} -2Q${f(hx + 2)} 0 ${f(hx)} 0L${f(tx + 3)} 0Q${f(tx - 3)} 0 ${f(tx - 3.5)} -5L${f(tx - 3.5)} ${-SOLE + 3}Q${f(tx - 3.5)} ${-SOLE} ${f(tx)} ${-SOLE}Z`;
  const cap = `M${f(tx - 3)} -25C${f(tx - 3)} -34 ${f(tx * 0.72)} -40 ${f(tx * 0.5)} -42C${f(tx * 0.42)} -34 ${f(tx * 0.42)} -24 ${f(tx * 0.46)} ${-SOLE + 1}L${f(tx + 6)} ${-SOLE + 1}C${f(tx - 1)} ${-SOLE + 1} ${f(tx - 3)} -20 ${f(tx - 3)} -25Z`;
  return (
    <g transform={lift ? `translate(0 ${-lift})` : undefined}>
      <Surface d={w(upper)} c={C.boot} a={6}>
        {/* çelik burun kapağı: açık ton + dikiş + parlama */}
        <path d={w(cap)} fill={tint(C.boot, 0.12)} />
        <path d={w(`M${f(tx * 0.5)} -42C${f(tx * 0.42)} -34 ${f(tx * 0.42)} -24 ${f(tx * 0.46)} ${-SOLE + 1}`)} fill="none" stroke={shade(C.boot, 0.3)} strokeWidth={1.6} />
        <path d={w(`M${f(tx + 1)} -27C${f(tx + 2)} -33 ${f(tx * 0.76)} -37 ${f(tx * 0.6)} -38.5`)} fill="none" stroke={tint(C.boot, 0.45)} strokeWidth={2.8} strokeLinecap="round" opacity={0.8} />
        {/* bağcıklar + kancalar */}
        <path d={w('M-17 -66H-4M-18 -59H-5M-19 -52H-6M-20 -45H-8')} stroke={tint(C.boot, 0.5)} strokeWidth={2.4} strokeLinecap="round" />
        {/* konç üst yastığı + topuk sayası */}
        <path d={w('M-22 -70H22V-64H-22Z')} fill={shade(C.boot, 0.22)} />
        <path d={w(`M${f(hx - 7)} -48C${f(hx - 5)} -36 ${f(hx - 4)} -26 ${f(hx - 4)} ${-SOLE}`)} fill="none" stroke={shade(C.boot, 0.24)} strokeWidth={1.6} opacity={0.75} />
      </Surface>
      <Surface d={w(sole)} c={C.sole} a={3}>
        <path d={w(`M${f(tx - 6)} -6H${f(hx + 6)}V1H${f(tx - 6)}Z`)} fill={shade(C.sole, 0.18)} />
        <path d={w(tread(tx + 1, hx))} fill={shade(C.sole, 0.55)} />
        {/* taban dikişi (welt) */}
        <path d={w(`M${f(tx - 2)} ${-SOLE + 1}H${f(hx + 2)}`)} stroke={tint(C.sole, 0.28)} strokeWidth={2} />
        <path d={w(`M${f(tx + 4)} ${-SOLE + 4.5}H${f(hx - 2)}`)} stroke={tint(C.sole, 0.2)} strokeWidth={1} strokeDasharray="2.5 2.5" opacity={0.8} />
      </Surface>
    </g>
  );
};

// ───────────────────────── sandalye (oturma pozunun parçası) ─────────────────────────
const SEAT_Y = -226; // oturak üstü (yerel, taban 0)
const ChairBack: React.FC<{so: number}> = ({so}) => {
  const X = (x: number) => x + so;
  return (
    <g>
      {/* arka ayaklar (perspektifte daha içeride ve yüksekte) */}
      <Surface d={capsule(pt(X(-52), SEAT_Y + 20), pt(X(-48), -22), 4.5, 4.5)} c={shade(C.chairMetal, 0.22)} a={2} />
      <Surface d={capsule(pt(X(56), SEAT_Y + 20), pt(X(52), -22), 4.5, 4.5)} c={shade(C.chairMetal, 0.22)} a={2} />
      {/* sırt dikmeleri: oturaktan sırt panelinin altına kadar; gövdenin yanında görünür */}
      <Surface d={capsule(pt(X(-78), SEAT_Y), pt(X(-76), -374), 5, 5)} c={C.chairMetal} a={3} />
      <Surface d={capsule(pt(X(82), SEAT_Y), pt(X(80), -374), 5, 5)} c={C.chairMetal} a={3} />
      <Surface d={warpPath('M-88 -446C-88 -456 -80 -460 -70 -460H72C82 -460 90 -456 90 -446V-382C90 -374 84 -370 76 -370H-74C-82 -370 -88 -374 -88 -382Z', X)} c={C.chairWood} a={7} />
    </g>
  );
};
const ChairSeat: React.FC<{so: number}> = ({so}) => {
  const X = (x: number) => x + so;
  return (
    <g>
      <Surface d={capsule(pt(X(-70), SEAT_Y + 26), pt(X(-74), 0), 5, 5)} c={C.chairMetal} a={3} />
      <Surface d={capsule(pt(X(74), SEAT_Y + 26), pt(X(78), 0), 5, 5)} c={C.chairMetal} a={3} />
      <Surface d={warpPath(`M-86 ${SEAT_Y + 10}C-86 ${SEAT_Y + 2} -80 ${SEAT_Y - 2} -72 ${SEAT_Y - 2}H72C80 ${SEAT_Y - 2} 86 ${SEAT_Y + 2} 86 ${SEAT_Y + 10}V${SEAT_Y + 24}C86 ${SEAT_Y + 30} 82 ${SEAT_Y + 32} 76 ${SEAT_Y + 32}H-76C-82 ${SEAT_Y + 32} -86 ${SEAT_Y + 30} -86 ${SEAT_Y + 24}Z`, X)} c={C.chairWood} a={6}>
        <path d={warpPath(`M-90 ${SEAT_Y + 14}H90V${SEAT_Y + 40}H-90Z`, X)} fill={shade(C.chairWood, 0.18)} />
      </Surface>
    </g>
  );
};
/**
 * Oturma: pelvis oturakta; uyluklar gövdenin baktığı yöne (3/4'te ekranın soluna-öne) uzanır,
 * dizlerden baldırlar yere iner. Uzak bacak önce, yakın bacak üstte.
 */
const SitLegs: React.FC<{turn: number; Xp: Warp}> = ({turn, Xp}) => {
  const fx = clamp(turn * 200, -100, 100);
  const hipY = SEAT_Y - 24;
  const kneeY = SEAT_Y - 14;
  const dir = turn < 0 ? -1 : 1;
  const legs = [
    {h: pt(Xp(-34), hipY), far: turn <= 0},
    {h: pt(Xp(34), hipY), far: turn > 0},
  ]
    .map((l) => ({...l, k: pt(l.h.x + fx, kneeY)}))
    .sort((a, b) => Number(b.far) - Number(a.far));
  const shin = (kx: number, ax: number, lift: number) => `M${f(kx - 21)} ${kneeY}L${f(ax - 22.5)} ${f(-52 - lift)}Q${f(ax)} ${f(-48 - lift)} ${f(ax + 22.5)} ${f(-52 - lift)}L${f(kx + 21)} ${kneeY}Z`;
  return (
    <g>
      <Surface d={warpPath(`M-70 -300C-76 -270 -70 ${SEAT_Y - 6} -44 ${SEAT_Y + 2}H44C70 ${SEAT_Y - 6} 76 -270 72 -300Z`, Xp)} c={shade(C.pants, 0.08)} a={6} />
      {legs.map((l, i) => {
        const lift = l.far ? 4 : 0;
        const ax = l.k.x - turn * 16;
        const col = l.far ? shade(C.pants, 0.07) : C.pants;
        return (
          <g key={i}>
            <Boot bx={ax} dir={dir} ang={l.far ? 0.95 : 0.7} lift={lift} />
            <Surface d={shin(l.k.x, ax, lift)} c={col} a={7}>
              <path d={`M${f(ax - 30)} ${f(-62 - lift)}H${f(ax + 30)}V${f(-40 - lift)}H${f(ax - 30)}Z`} fill={shade(C.pants, 0.18)} />
              {/* uyluğun baldıra düşen gölgesi */}
              <path d={`M${f(l.k.x - 30)} ${kneeY}H${f(l.k.x + 30)}V${kneeY + 30}C${f(l.k.x + 10)} ${kneeY + 40} ${f(l.k.x - 10)} ${kneeY + 40} ${f(l.k.x - 30)} ${kneeY + 30}Z`} fill={shade(C.pants, 0.3)} opacity={0.7} />
            </Surface>
            <Surface d={capsule(l.h, l.k, 27, 25)} c={col} a={6}>
              {/* uyluğun alt yüzü gölgede, üst yüzü ışıkta; diz kapağı */}
              <path d={`M${f(Math.min(l.h.x, l.k.x) - 40)} ${kneeY + 8}H${f(Math.max(l.h.x, l.k.x) + 40)}V${kneeY + 40}H${f(Math.min(l.h.x, l.k.x) - 40)}Z`} fill={shade(C.pants, 0.2)} opacity={0.6} />
              <path d={`M${f(Math.min(l.h.x, l.k.x) - 40)} ${kneeY - 34}H${f(Math.max(l.h.x, l.k.x) + 40)}V${kneeY - 26}H${f(Math.min(l.h.x, l.k.x) - 40)}Z`} fill={tint(C.pants, 0.18)} opacity={0.6} />
              <ellipse cx={l.k.x - dir * 4} cy={l.k.y - 9} rx={13} ry={8} fill={tint(C.pants, 0.28)} opacity={0.6} />
            </Surface>
          </g>
        );
      })}
    </g>
  );
};

// ───────────────────────── yerleşim / çapalar ─────────────────────────
const upperDy = (pose: CharacterProps['pose']) => (pose === 'sit' ? SIT_DROP : pose === 'bust' ? -BUST_CUT : 0);
const toScene = (p: ElifProps, q: P): P => {
  const s = p.scale ?? 1;
  const fl = p.flip ? -1 : 1;
  return {x: p.x + q.x * s * fl, y: p.y + q.y * s};
};
/** headTurn −1..1 → gövde+baş dönüşü; dinlenme 3/4'ünün iki yanında simetrik aralık. */
const turnOf = (p: ElifProps) => {
  if (p.pose === 'stand-back') return 0;
  const h = p.headTurn ?? 0;
  return clamp(BASE_TURN + h * (h > 0 ? 0.95 : 0.6), -0.95, 0.6);
};
const layoutOf = (p: ElifProps) => {
  const turn = turnOf(p);
  const Xt = mkWarp(turn, 1);
  const Xp = mkWarp(turn, 0.75);
  const SL = pt(Xt(SHOULDER.l), SHOULDER.y);
  const SR = pt(Xt(SHOULDER.r), SHOULDER.y);
  // contrapposto: omuz hattı kalçanın tersine eğilir (ayakta)
  const upperDeg = p.pose === 'stand' ? 1.5 : p.pose === 'stand-back' ? -1.5 : 0;
  return {turn, Xt, Xp, SL, SR, upperDeg, headX: turn * 14, dy: upperDy(p.pose)};
};
// Nefes genlikleri (yerel px): omuz toplamı ≈ ±1.1, baş ≈ ±1.4, göğüs ölçeği ±0.003 (≈ ±0.7 px yelek üstünde).
const BR_RISE = 0.8;
const BR_UPPER = 0.3;
const BR_HEAD = 0.3;
const BR_CHEST = 0.003;
const breathOf = (frame: number, seed: number) => breathe(frame * ((22 * 2 * Math.PI) / LOOP), seed); // 90 karelik döngü
const idleOf = (frame: number, seed: number) => seeded(frame, seed + 3, (2 * Math.PI) / (0.05 * LOOP));
const headTiltOf = (p: ElifProps, frame?: number) => {
  const e = EXPR[p.expr ?? 'neutral'];
  return (p.headTilt ?? 0) + e.tilt + (frame !== undefined ? idleOf(frame, p.seed ?? 0) * 0.9 : 0) + (p.arms === 'prop' ? 4 : 0);
};
/** Arkadan görünüşte kol düzeni aynalanır. */
const mirrorSpec = (a: ArmSpec): ArmSpec => ({...a, T: pt(-a.T.x, a.T.y), bend: -a.bend, dir: a.dir ? pt(-a.dir.x, a.dir.y) : undefined});

type ElifAnchors = {
  head: (p: ElifProps, frame?: number) => Point;
  /** left/right = çizimin (flip'ten önceki) sol/sağ eli; flip=true iken ekran tarafları yer değiştirir. */
  hands: (p: ElifProps, frame?: number) => {left: Point; right: Point};
};
export const elifAnchors: ElifAnchors = {
  head: (p, frame) => {
    const lay = layoutOf(p);
    const e = EXPR[p.expr ?? 'neutral'];
    const br = frame !== undefined ? breathOf(frame, p.seed ?? 0) : 0;
    const t = (headTiltOf(p, frame) * Math.PI) / 180;
    const ox = lay.headX;
    const oy = HEAD_Y - NECK_PIVOT.y + e.drop - br * BR_HEAD;
    let q = pt(NECK_PIVOT.x + ox * Math.cos(t) - oy * Math.sin(t), NECK_PIVOT.y + ox * Math.sin(t) + oy * Math.cos(t) - br * (BR_RISE + BR_UPPER));
    q = rotAround(q, lay.upperDeg, HIP_PIVOT);
    return toScene(p, pt(q.x, q.y + lay.dy));
  },
  hands: (p, frame = 0) => {
    const lay = layoutOf(p);
    const back = p.pose === 'stand-back';
    const set = armSet(p.arms ?? 'rest', p.pose, frame, p.seed ?? 0, lay.SL, lay.SR);
    const br = breathOf(frame, p.seed ?? 0);
    const g = (S: P, a: ArmSpec) => {
      const {W, dir} = armGeom(S, a);
      const q = rotAround(pt(W.x + dir.x * 16 * HAND_SCALE, W.y + dir.y * 16 * HAND_SCALE - br * (BR_RISE + BR_UPPER)), lay.upperDeg, HIP_PIVOT);
      return pt(q.x, q.y + lay.dy);
    };
    const l = back ? g(lay.SL, mirrorSpec(set.r)) : g(lay.SL, set.l);
    const r = back ? g(lay.SR, mirrorSpec(set.l)) : g(lay.SR, set.r);
    return {left: toScene(p, l), right: toScene(p, r)};
  },
};
// Sözleşme kontrolü: ElifAnchors, Anchors'a atanabilir olmalı.
const _contractCheck: Anchors = elifAnchors;
void _contractCheck;
export const characterHead = elifAnchors.head;
export const characterHands = elifAnchors.hands;

// ───────────────────────── ana bileşen ─────────────────────────
export const Elif: React.FC<ElifProps> = (p) => {
  const frame = useCurrentFrame();
  const gid = useSid();
  const clipId = gid + 'bust';
  const {pose, expr = 'neutral', arms = 'rest', seed = 0, flip = false} = p;
  const s = p.scale ?? 1;
  const lay = layoutOf(p);
  const {turn, Xt, Xp, SL, SR, upperDeg, headX, dy} = lay;
  const rimSide = p.rim?.side ?? DEFAULT_RIM.side;
  const rimColor = p.rim?.color ?? DEFAULT_RIM.color;
  const sideSign = (rimSide === 'right' ? 1 : -1) * (flip ? -1 : 1);
  const rimW = clamp(3.4 / Math.max(s * (p.pxScale ?? 1), 0.5), 0.6, 5);
  const light: Light = {lx: 0.8 * sideSign, ly: -0.6, rim: rimColor, rimW, grad: gid + 'g'};

  const back = pose === 'stand-back';
  // ifade + çapraz geçiş
  const to = EXPR[expr];
  const mix = p.exprFrom && p.exprMix !== undefined && p.exprMix < 1 ? clamp(p.exprMix, 0, 1) : 1;
  const from = p.exprFrom ? EXPR[p.exprFrom] : to;
  const ep = mix < 1 ? mixEP(from, to, mix) : to;
  let mouth: MouthKey = p.mouth ?? ep.mouth;
  let mouth2: MouthKey | undefined;
  let mouthT = 0;
  if (!p.mouth && mix < 1 && from.mouth !== to.mouth) {
    mouth = from.mouth;
    mouth2 = to.mouth;
    mouthT = mix;
  }
  const prop = arms === 'prop';
  const lookX = p.lookX ?? (prop ? -0.45 : ep.lookX);
  const lookY = p.lookY ?? (prop ? 0.75 : ep.lookY);
  const bl = blink(frame, seed, ELIF_BLINK_PERIOD);
  const br = breathOf(frame, seed);
  const idle = idleOf(frame, seed);
  const tilt = (p.headTilt ?? 0) + (mix < 1 ? lerp(from.tilt, to.tilt, mix) : to.tilt) + idle * 0.9 + (prop ? 4 : 0);
  const sway = Math.sin((frame * 4 * Math.PI) / LOOP + seed * 2) * 2.2 + idle * 1.2;
  const breathY = -br; // ±1 yerel
  const rise = -br * BR_RISE; // göğüs genişleyince omuzlar yükselir
  const chestTf = `translate(0 -374) scale(1 ${fk(1 + br * BR_CHEST)}) translate(0 374)`;

  const set = armSet(arms, pose, frame, seed, SL, SR);
  const L = back ? mirrorSpec(set.r) : set.l;
  const R = back ? mirrorSpec(set.l) : set.r;
  const farIsL = turn <= 0;
  const farFront = arms === 'hands-mouth' || prop || pose === 'sit';
  const farS = farIsL ? SL : SR;
  const nearS = farIsL ? SR : SL;
  const farA0 = farIsL ? L : R;
  const nearA = farIsL ? R : L;
  const farA: ArmSpec = farFront ? farA0 : {...farA0, L1: (farA0.L1 ?? 116) * 0.92};
  const nearG = armGeom(nearS, nearA);

  // uzak çekimde (ekranda küçük yüz) ağız şekilleri hafif büyür → dudak senkronu okunur
  const scr = s * (p.pxScale ?? 1);
  const ms = scr < 0.8 ? 1.15 : scr < 1 ? 1.15 - (scr - 0.8) * 0.75 : 1;
  const headProps = {turn, ep, bl, lx: lookX, ly: lookY, mouth, mouth2, mouthT, sway, back, ms};
  const headEl = (layer: 'back' | 'front') => (
    <Rot deg={tilt} x={NECK_PIVOT.x} y={NECK_PIVOT.y + rise}>
      <g transform={`translate(${f(headX)} ${f(HEAD_Y - NECK_PIVOT.y + ep.drop + breathY * BR_HEAD)})`}>
        <Head {...headProps} layer={layer} />
      </g>
    </Rot>
  );
  const strapClip = gid + 'strap';
  const neck = (
    <Surface d={warpPath(NECK, Xt)} c={C.skin} a={5}>
      <path d={back ? 'M-40 -700H40V-640H-40Z' : `M-40 -700H40V-614C14 -600 -14 -600 -40 -616Z`} transform={`translate(${f(headX)} 0)`} fill={shade(C.skin, 0.22)} />
    </Surface>
  );
  const vestD = warpPath(VEST_FRONT, Xt);

  // ── ÜST GÖVDE ──
  let upper: React.ReactNode;
  if (back) {
    const flared = arms === 'hands-mouth' || prop;
    const flaredArm = (S: P, side: number) => {
      const E = pt(S.x + side * 30, -500);
      const W = pt(S.x - side * 40, -560);
      return <Surface key={side} d={limb(S, E, W, 17, 14.5, 13)} c={C.shirt} a={8} b={0} />;
    };
    upper = (
      <g transform={`translate(0 ${f(breathY * BR_UPPER)})`}>
        <RotAbout deg={upperDeg} x={HIP_PIVOT.x} y={HIP_PIVOT.y}>
          <g transform={`translate(0 ${f(rise)})`}>
            {flared ? (
              <>
                {flaredArm(SL, -1)}
                {flaredArm(SR, 1)}
                {prop ? <path d="M64 -536H84A4 4 0 0 1 88 -532V-456A4 4 0 0 1 84 -452H64Z" fill={C.tabletBody} /> : null}
              </>
            ) : (
              <>
                {/* arkadan: kollar gövdenin arkasında başlar */}
                <Arm S={SL} a={L} back />
                <Arm S={SR} a={R} back />
              </>
            )}
          </g>
          <g transform={chestTf}>
            <Surface d={SHIRT_BACK} c={C.shirt} a={10} />
            <VestBack X={Xt} />
          </g>
          <g transform={`translate(0 ${f(rise)})`}>
            {neck}
            <Surface d="M-26 -618C-12 -626 12 -626 26 -618L25 -606C10 -612 -10 -612 -25 -606Z" c={C.shirt} a={3} />
          </g>
          {headEl('front')}
        </RotAbout>
      </g>
    );
  } else {
    const strapSides = farFront ? 'both' : farIsL ? 'r' : 'l';
    const tabletThumb = (() => {
      if (!prop) return null;
      const g = armGeom(farS, farA);
      const t0 = pt(g.W.x + 4, g.W.y + 6);
      return (
        <g clipPath={`url(#${gid}bezel)`}>
          <Surface d={capsule(t0, pt(t0.x + 11, t0.y - 7), 4.6, 3.6)} c={C.skin} a={2} />
        </g>
      );
    })();
    const hipTablet = arms === 'hip' ? (W: P, d: P) => <TabletBack at={pt(W.x + d.x * 10, W.y + d.y * 10)} dir={d} /> : undefined;
    upper = (
      <g transform={`translate(0 ${f(breathY * BR_UPPER)})`}>
        <RotAbout deg={upperDeg} x={HIP_PIVOT.x} y={HIP_PIVOT.y}>
          {headEl('back')}
          <g transform={`translate(0 ${f(rise)})`}>
            {!farFront ? <Arm S={farS} a={farA} held={hipTablet} /> : null}
            <Surface d={warpPath(COLLAR_BACK, Xt)} c={shade(C.shirt, 0.1)} a={3} />
            {neck}
          </g>
          <g transform={chestTf}>
            <Surface d={warpPath(SHIRT_FRONT, Xt)} c={C.shirt} a={10}>
              <path d="M-90 -384H90V-372H-90Z" fill={shade(C.shirt, 0.2)} />
            </Surface>
            <VestFront X={Xt} armShadow={nearG.sleeve + nearG.fore} />
          </g>
          <g transform={`translate(0 ${f(rise)})`}>
            <Surface d={warpPath(COLLAR_L, Xt)} c={tint(C.shirt, 0.05)} a={4} />
            <Surface d={warpPath(COLLAR_R, Xt)} c={tint(C.shirt, 0.05)} a={4} />
          </g>
          {headEl('front')}
          <g transform={`translate(0 ${f(rise)})`}>
            {farFront ? <Arm S={farS} a={farA} /> : null}
            <Arm S={nearS} a={nearA} />
          </g>
          {/* yelek askısı / kol oyuğu kol köklerinin önünde */}
          <g transform={chestTf}>
            <g clipPath={`url(#${strapClip}${strapSides})`}>
              <VestFront X={Xt} armShadow={nearG.sleeve + nearG.fore} />
            </g>
          </g>
          <g transform={`translate(0 ${f(rise)})`}>
            {prop ? (
              <>
                <Tablet />
                {tabletThumb}
                <Arm S={nearS} a={nearA} part="lower" />
              </>
            ) : null}
            {arms === 'hands-mouth' ? (
              <>
                {/* önce uzak el, sonra yakın el (üste biner) */}
                {[
                  {S: farS, a: farA},
                  {S: nearS, a: nearA},
                ].map(({S, a}, i) => {
                  const g = armGeom(S, a);
                  return <Hand key={i} k={a.hand} ts={a.ts} at={g.W} dir={g.dir} />;
                })}
              </>
            ) : null}
          </g>
        </RotAbout>
      </g>
    );
  }

  // ── BACAKLAR (ayakta) ──
  const legsStand = (() => {
    const def: [LegP, LegP] = back
      ? [{k: -31, a: -26, hem: -50, ky: -202}, {k: 32, a: 44, hem: -55, ky: -198}]
      : [{k: -33, a: -48, hem: -55, ky: -198}, {k: 32, a: 28, hem: -50, ky: -202}];
    // pozitif dönüşte rahat bacak sağa geçer
    const [Lg, Rg] = !back && turn > 0 ? [{...def[1], k: -def[1].k, a: -def[1].a}, {...def[0], k: -def[0].k, a: -def[0].a}] : def;
    const tilt = back ? -0.04 : turn > 0 ? -0.04 : 0.04;
    const X = back ? (x: number) => x : Xp;
    const pd = warpPath(pantsPath(Lg, Rg, tilt), X);
    const w = (d: string) => warpPath(d, X);
    const dir = turn > 0 ? 1 : -1;
    const boots = [
      {bx: X(Lg.a), lift: -50 - Lg.hem, far: Lg.hem < -50},
      {bx: X(Rg.a), lift: -50 - Rg.hem, far: Rg.hem < -50},
    ].sort((a, b) => Number(b.far) - Number(a.far));
    return (
      <g>
        {boots.map((b, i) => (
          <Boot key={i} bx={b.bx} dir={dir} ang={b.far ? 1 : 0.62} lift={b.lift} back={back} />
        ))}
        <Surface d={pd} c={C.pants} a={6}>
          {/* yelek eteğinin pantolona düşen gölgesi */}
          <path d={w('M-90 -400H90V-360C30 -352 -30 -352 -90 -360Z')} fill={shade(C.pants, 0.25)} />
          {back ? (
            <>
              <path d={w('M-50 -350H-20V-326Q-35 -320 -50 -326ZM20 -350H50V-326Q35 -320 20 -326Z')} fill="none" stroke={shade(C.pants, 0.3)} strokeWidth={2} />
              <path d={w('M0 -384V-300')} stroke={shade(C.pants, 0.3)} strokeWidth={2} />
            </>
          ) : (
            <>
              {/* uzak bacağın iç yüzü gölgede */}
              <path d={w(`M0 -296C${f(Lg.k + 19)} ${f(Lg.ky - 50)} ${f(Lg.k + 20)} ${f(Lg.ky)} ${f(Lg.k + 20)} ${f(Lg.ky)}C${f(Lg.k + 20)} ${f(Lg.ky + 50)} ${f(Lg.a + 18)} ${f(Lg.hem - 50)} ${f(Lg.a + 18)} ${f(Lg.hem)}L${f(Lg.a + 8)} ${f(Lg.hem)}C${f(Lg.a + 8)} ${f(Lg.hem - 60)} ${f(Lg.k + 8)} ${f(Lg.ky + 40)} ${f(Lg.k + 6)} ${f(Lg.ky)}C${f(Lg.k + 4)} ${f(Lg.ky - 50)} -14 -280 0 -296Z`)} fill={shade(C.pants, 0.2)} opacity={0.6} />
              <path d={w(`M${f(Lg.k - 12)} ${f(Lg.ky - 4)}Q${f(Lg.k)} ${f(Lg.ky + 3)} ${f(Lg.k + 12)} ${f(Lg.ky - 4)}M${f(Rg.k - 12)} ${f(Rg.ky - 4)}Q${f(Rg.k)} ${f(Rg.ky + 3)} ${f(Rg.k + 12)} ${f(Rg.ky - 4)}`)} fill="none" stroke={shade(C.pants, 0.3)} strokeWidth={2} strokeLinecap="round" opacity={0.6} />
              <path d={w(`M${f(Rg.k + 6)} -330C${f(Rg.k + 6)} -260 ${f(Rg.a + 6)} -170 ${f(Rg.a + 5)} -60`)} fill="none" stroke={tint(C.pants, 0.22)} strokeWidth={1.6} opacity={0.5} />
            </>
          )}
          {/* paça */}
          <path d={w(`M-120 ${f(Lg.hem - 12)}H0V${f(Lg.hem)}H-120Z M0 ${f(Rg.hem - 12)}H120V${f(Rg.hem)}H0Z`)} fill={shade(C.pants, 0.18)} />
        </Surface>
      </g>
    );
  })();

  const so = turn * 20;
  const groundX = pose === 'sit' ? turn * 80 : back ? 0 : Xp(-8);
  const rimOn = (p.rimMode ?? 'filter') !== 'off';
  // Filtre bölgesi: pozun bilinen yerel sınırları (userSpaceOnUse) → filtre yalnız gereken alanda çalışır.
  const pointL = arms === 'point' && back;
  const pointR = arms === 'point' && !back;
  const bx0 = pointL ? -350 : -215;
  const bx1 = pointR ? 350 : 215;
  const upTop = pose === 'bust' ? BUST_CUT - 4 : -880 + dy;
  const lowTop = pose === 'sit' ? -480 : -420;
  /**
   * Kenar ışığı: silüetin ışığa bakan kenarında yumuşatılmış bir bant; renk ÜSTÜNE BİNMEZ, alttaki yüzeyi
   * aydınlatır (arithmetic: kaynak + k3·rim) → teal'de açık teal, turuncuda sıcak açık turuncu olur.
   * `k` gücü: gövde/baş 0.75, bacaklar 0.32 (ışık aşağı doğru söner).
   */
  const rimFilter = (id: string, k: number, y0: number, y1: number) => (
    <filter id={id} filterUnits="userSpaceOnUse" x={bx0} y={y0} width={bx1 - bx0} height={y1 - y0} colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={f(-light.lx * rimW)} dy={f(-light.ly * rimW)} result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="edge" />
      <feGaussianBlur in="edge" stdDeviation={f(rimW * 0.3)} result="edgeS" />
      <feComposite in="edgeS" in2="SourceAlpha" operator="in" result="edgeIn" />
      <feFlood floodColor={rimColor} floodOpacity={0.95} />
      <feComposite in2="edgeIn" operator="in" result="rim" />
      <feComposite in="SourceGraphic" in2="rim" operator="arithmetic" k1={0} k2={1} k3={k} k4={0} />
    </filter>
  );
  const upperRim = gid + 'rim';
  const lowerRim = gid + 'rimL';
  const fil = (id: string) => (rimOn ? `url(#${id})` : undefined);
  return (
    <g transform={`translate(${f(p.x)} ${f(p.y)}) scale(${fk(s * (flip ? -1 : 1))} ${fk(s)})`}>
      <defs>
        <linearGradient id={gid + 'g'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.1} />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="1" stopColor="#0B1424" stopOpacity={0.22} />
        </linearGradient>
        <clipPath id={strapClip + 'l'}>
          <path d={warpPath(STRAP_L, Xt)} />
        </clipPath>
        <clipPath id={strapClip + 'r'}>
          <path d={warpPath(STRAP_R, Xt)} />
        </clipPath>
        <clipPath id={strapClip + 'both'}>
          <path d={warpPath(STRAP_L + STRAP_R, Xt)} />
        </clipPath>
        <clipPath id={gid + 'bezel'}>
          <path d={TABLET_OUT + TABLET_SCREEN} transform={TABLET_TF} clipRule="evenodd" />
        </clipPath>
        <clipPath id={clipId}>
          <rect x={-400} y={-1200} width={800} height={1200} />
        </clipPath>
        {rimOn ? rimFilter(upperRim, 0.75, upTop, pose === 'bust' ? 4 : 24) : null}
        {rimOn && pose !== 'bust' ? rimFilter(lowerRim, 0.32, lowTop, 24) : null}
      </defs>
      <LightCtx.Provider value={light}>
        {pose !== 'bust' ? <ellipse cx={groundX} cy={0} rx={pose === 'sit' ? 112 : 96} ry={11} fill="#000" opacity={0.28} /> : null}
        {pose === 'sit' ? (
          <>
            <g filter={fil(lowerRim)}>
              <ChairBack so={so} />
              <ChairSeat so={so} />
              <SitLegs turn={turn} Xp={Xp} />
            </g>
            <g filter={fil(upperRim)}>
              <g transform={`translate(0 ${dy})`}>{upper}</g>
            </g>
          </>
        ) : (
          <>
            {pose !== 'bust' ? <g filter={fil(lowerRim)}>{legsStand}</g> : null}
            <g filter={fil(upperRim)}>
              <g clipPath={pose === 'bust' ? `url(#${clipId})` : undefined}>
                <g transform={dy ? `translate(0 ${dy})` : undefined}>{upper}</g>
              </g>
            </g>
          </>
        )}
      </LightCtx.Provider>
    </g>
  );
};

export default Elif;
