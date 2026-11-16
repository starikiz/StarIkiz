// Bodrum / otopark seti — rehber bölüm 8-12. Sözleşme: ./contracts.ts (SetProps / SetConstants).
// Tek nokta perspektif: dünya koordinatı metre (X sağa, Y yukarı, Z kameradan derinlik) → sahne px.
// Kaçış noktası (1200, 1400) = göz hizası 1.46 m. Z = 5 m'de 1 m ≈ 328 px → karakter ölçeği 0.66.
// Hikâye: kahraman kolonda (ve üstündeki kirişte) donatı korozyonu — `damage` 0..1 ilerledikçe pas lekesi,
// donatı boyunca çatlak, sonra kabuk atma (paspayı dökülmesi) ve kesit kaybı olan donatı + etriye görünür.
// `inspect` 0..1 → Elif'in el feneri konisi + kolondaki ışık lekesi.
// Katmanlar: <Basement layer="back"/> · karakterler · <Basement layer="front"/>.
import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import type {CameraFrame, SetConstants, SetProps, Spot, TimeOfDay} from './contracts';
import {seeded, shade, tint} from '../characters/shared';

/** Opsiyonel ek prop'lar (sözleşmeyi bozmaz). */
export type BasementProps = SetProps & {
  /** 0..1 korozyon hasarı: 0 temiz · ~0.3 pas lekeleri · ~0.5 çatlaklar · ~0.8 kabuk atma · 1 kesit kaybı + döküntü */
  damage?: number;
  /** 0..1 inceleme: el feneri konisi + kahraman kolonda ışık lekesi */
  inspect?: number;
  /** Fener konisinin çıkış noktası (sahne px). Verilmezse BASEMENT.inspectBeam.from (Elif'in inceleme noktasındaki eli). */
  inspectFrom?: {x: number; y: number};
  /** 0..1 sağdaki sıcak çalışma lambası (varsayılan 1). 0 → lamba sönük (ışık yalnız floresan). */
  workLamp?: number;
  /** Titreyen floresan (varsayılan true) */
  flicker?: boolean;
  /** inspect > 0 iken inspectFrom noktasına küçük el feneri çiz (varsayılan true; kadraj dışından ışık için false) */
  inspectTorch?: boolean;
};

// ───────────────────────── projeksiyon ─────────────────────────
const VX = 1200;
const VY = 1400;
const F = 1640;
const EYE = 1.46;
const PXM = 820 / 1.65; // karakter scale=1'de metre başına px (boy ≈ 1.65 m)
const r1 = (n: number) => Math.round(n * 10) / 10;
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

/** Dünya (m) → sahne px */
export const basementProject = (X: number, Y: number, Z: number) => ({x: VX + (X * F) / Z, y: VY - ((Y - EYE) * F) / Z});
/** Z derinliğinde (m) ayakta duran karakterin ölçeği */
export const basementScaleAt = (Z: number) => F / Z / PXM;
/** Zemindeki (X, Z) noktası için karakter yerleşimi */
export const basementSpot = (X: number, Z: number, facing: 'left' | 'right' = 'right'): Spot & {scale: number; facing: 'left' | 'right'} => ({
  x: Math.round(VX + (X * F) / Z),
  y: Math.round(VY + (EYE * F) / Z),
  scale: r3(basementScaleAt(Z)),
  facing,
});
/** Kamera çerçevesi → SVG viewBox (çıktı 1920×1080 ya da 1080×1920; zoom = çıktı px / sahne px) */
export const basementViewBox = (fr: CameraFrame, outW: number, outH: number) => {
  const w = outW / fr.zoom;
  const h = outH / fr.zoom;
  return `${r1(fr.x - w / 2)} ${r1(fr.y - h / 2)} ${r1(w)} ${r1(h)}`;
};

type V3 = readonly [number, number, number];
const P = basementProject;
const qp = (...pts: V3[]) =>
  'M' +
  pts
    .map(([X, Y, Z]) => {
      const p = P(X, Y, Z);
      return `${r1(p.x)} ${r1(p.y)}`;
    })
    .join('L') +
  'Z';
/** Sabit Z düzleminde yerel çizim: köken dünya (X0, Y0, Z), birim cm, y aşağı */
const planeT = (X0: number, Y0: number, Z: number) => {
  const p = P(X0, Y0, Z);
  return `translate(${r1(p.x)} ${r1(p.y)}) scale(${r3(F / Z / 100)})`;
};

const hash = (a: number, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
type Pt = {x: number; y: number};
const smooth = (pts: Pt[]) => {
  const n = pts.length;
  let d = `M${r1(pts[0].x)} ${r1(pts[0].y)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += `C${r1(p1.x + (p2.x - p0.x) / 6)} ${r1(p1.y + (p2.y - p0.y) / 6)} ${r1(p2.x - (p3.x - p1.x) / 6)} ${r1(p2.y - (p3.y - p1.y) / 6)} ${r1(p2.x)} ${r1(p2.y)}`;
  }
  return d + 'Z';
};
const blobPts = (cx: number, cy: number, rx: number, ry: number, seed: number, n = 10, jag = 0.3): Pt[] =>
  Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + jag * (hash(i + 1, seed) * 2 - 1);
    return {x: cx + Math.cos(a) * rx * k, y: cy + Math.sin(a) * ry * k};
  });
const blob = (cx: number, cy: number, rx: number, ry: number, seed: number, n = 10, jag = 0.3) => smooth(blobPts(cx, cy, rx, ry, seed, n, jag));
/** Sol duvarda (X sabit) leke: merkez (Z, Y) m, yarıçaplar m */
const wallBlob = (X: number, cz: number, cy: number, rz: number, ry: number, seed: number, jag = 0.3) =>
  smooth(blobPts(cz, cy, rz, ry, seed, 12, jag).map((p) => P(X, p.y, p.x)));
/** Aşağı akan pas/nem izi (yerel birim) */
const streak = (x: number, y: number, w: number, L: number, sd: number) => {
  const wb = (t: number) => Math.sin(t * 4 + sd * 5) * w * 0.3;
  return `M${r1(x - w / 2)} ${r1(y)}C${r1(x - w * 0.65 + wb(0.3))} ${r1(y + L * 0.35)} ${r1(x - w * 0.25 + wb(0.6))} ${r1(y + L * 0.75)} ${r1(x + wb(1))} ${r1(y + L)}C${r1(x + w * 0.25 + wb(0.8))} ${r1(y + L * 0.7)} ${r1(x + w * 0.6 + wb(0.4))} ${r1(y + L * 0.3)} ${r1(x + w / 2)} ${r1(y)}Z`;
};
/** Kırık çatlak çizgisi (yerel birim) */
const crack = (x0: number, y0: number, x1: number, y1: number, sd: number, amp = 1, step = 3) => {
  const L = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(2, Math.round(L / step));
  const nx = -(y1 - y0) / L;
  const ny = (x1 - x0) / L;
  let d = `M${r1(x0)} ${r1(y0)}`;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const o = i === n ? 0 : (hash(i, sd) * 2 - 1) * amp;
    d += `L${r1(x0 + (x1 - x0) * t + nx * o)} ${r1(y0 + (y1 - y0) * t + ny * o)}`;
  }
  return d;
};
const crackPts = (x0: number, y0: number, x1: number, y1: number, sd: number, amp = 1, step = 3): Pt[] => {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1;
  const n = Math.max(2, Math.round(L / step));
  const nx = -(y1 - y0) / L;
  const ny = (x1 - x0) / L;
  return Array.from({length: n + 1}, (_, i) => {
    const t = i / n;
    const o = i === 0 || i === n ? 0 : (hash(i, sd) * 2 - 1) * amp;
    return {x: x0 + (x1 - x0) * t + nx * o, y: y0 + (y1 - y0) * t + ny * o};
  });
};
const polyD = (pts: Pt[]) => 'M' + pts.map((p) => `${r1(p.x)} ${r1(p.y)}`).join('L');
/** Aşağı akan, tek parça, sivrilen pas izi (yerel birim): kaynakta geniş, aşağıda incelip söner */
const taperStreak = (x: number, y: number, w: number, L: number, sd: number) => {
  const n = 9;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const half = (w / 2) * Math.pow(1 - t * 0.92, 0.8) * (1 + 0.18 * Math.sin(t * 9 + sd * 3.1));
    const cx = x + Math.sin(t * 5.5 + sd * 7) * w * 0.22 * t + (hash(sd, 3) - 0.5) * w * 0.3 * t;
    const yy = y + L * t;
    left.push(`${r1(cx - half)} ${r1(yy)}`);
    right.unshift(`${r1(cx + half)} ${r1(yy)}`);
  }
  return 'M' + left.join('L') + 'L' + right.join('L') + 'Z';
};
const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return '#' + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('');
};

// ───────────────────────── geometri (m) ─────────────────────────
const CEIL = 2.7;
const BEAM_BOT = 2.15;
const BACK_Z = 11.5;
const LEFT_X = -4.6;
const COL_A = -1.6; // kolon aksı A (kahraman kolon bu aksta)
const COL_B = 3.6;
const ROW_Z = [4.2, 9.4];
const HERO = {X0: -1.9, X1: -1.3, Z0: 4.1, Z1: 4.4};
const TUBE_Y = 2.1;
const LAMP = {X: 1.35, Z: 4.8, Y: 1.62};
const TUBES: {X: number; Z: number; flick?: boolean}[] = [
  {X: -2.6, Z: 10.8},
  {X: 0.25, Z: 10.8},
  {X: 2.9, Z: 10.8},
  {X: -2.6, Z: 6.8},
  {X: 0.25, Z: 6.8, flick: true},
  {X: 2.9, Z: 6.8},
];
const NEAR_TUBE = {X: 0.25, Z: 2.8};
const WIN = {z0: 7.1, z1: 9.05, y0: 1.72, y1: 2.55};
const FAN = {X: 0.3, Y: 2.4, Z0: 1.95, Z1: 2.75, R: 0.22};
/** Kameraya çok yakın düşey pis su borusu (ön katman, bulanık) — 16:9 ikili / 9:16 inceleme kadrajlarının sol kenarı */
const FG_PIPE = {X0: -0.82, X1: -0.71, Z: 1.55};
/** Tali kirişler (ana kirişlerden sığ) */
const SEC_BEAMS = [3.2, 6.0];
const SEC_BOT = 2.36;

// ───────────────────────── palet ─────────────────────────
const C = {
  slab: '#434D5E',
  beam: '#636E7E',
  col: '#808B9A',
  wallUp: '#8592A3',
  dado: '#45626A',
  skirt: '#2E3B48',
  floor: '#3F4A59',
  line: '#D3D9DF',
  yellow: '#E0AE3A',
  black: '#20262E',
  tube: '#F2FBFF',
  cool: '#A9DDF2',
  warm: '#FFD08A',
  warmHot: '#FFEBC4',
  rust: '#8A4B25',
  rustDark: '#55290F',
  rustLight: '#C2763A',
  door: '#4F6982',
  fire: '#B5423A',
  exit: '#2FA36B',
  car: '#5A6A82',
  ink: '#141A2E',
};

type TimeLook = {win0: string; win1: string; ground: string; spill: string; spillOp: number; fog: string; fogAmt: number; amb: string; ambOp: number; ramp: string; tubeK: number};
const TIMES: Record<TimeOfDay, TimeLook> = {
  night: {win0: '#121A30', win1: '#25335A', ground: '#0D1220', spill: '#7F95D6', spillOp: 0.0, fog: '#10162A', fogAmt: 0.62, amb: '#141B33', ambOp: 0.22, ramp: '#3A3445', tubeK: 1},
  evening: {win0: '#4A3A63', win1: '#E9A066', ground: '#2A2230', spill: '#F2A262', spillOp: 0.85, fog: '#1F1828', fogAmt: 0.5, amb: '#6A3A22', ambOp: 0.2, ramp: '#B07A55', tubeK: 0.88},
  morning: {win0: '#9BBDE0', win1: '#F6C27A', ground: '#56604E', spill: '#FFD08A', spillOp: 0.9, fog: '#1E2436', fogAmt: 0.42, amb: '#7A6236', ambOp: 0.12, ramp: '#D8BC8E', tubeK: 0.85},
  day: {win0: '#BFD9F2', win1: '#EAF3FA', ground: '#5E6B57', spill: '#EAF4FF', spillOp: 0.9, fog: '#26304A', fogAmt: 0.3, amb: '#A8C0D8', ambOp: 0.14, ramp: '#C6D2DA', tubeK: 0.78},
};
export const BASEMENT_TIMES = TIMES;

// ───────────────────────── sabitler ─────────────────────────
const heroTL = P(HERO.X0, BEAM_BOT, HERO.Z0);
const heroBR = P(HERO.X1, 0, HERO.Z0);
const heroK = F / HERO.Z0 / 100; // px/cm kolon yüzünde
const DMG = {x: 50, y: 92}; // kabuk atma merkezi (kolon yüzü yerel cm)
const beamO = {X: -1.3, Y: CEIL, Z: 4.0};
const beamK = F / beamO.Z / 100;
const beamP = P(beamO.X, beamO.Y, beamO.Z);
/** kiriş kabuk atma merkezi (kiriş ön yüzü yerel cm; x=0 kolonun sağ yüzü hizası, kolon köşe donatısı x≈-6) */
const BEAM_DMG = {x: 8, y: 51};

const SPOTS = {
  /** Elif kolonu inceliyor (kolona dönük, kolonun sağında) */
  elifInspect: basementSpot(-0.75, 4.7, 'left'),
  /** Hasan Bey (Elif'in sağında, kolona bakar) — 16:9 ve 9:16 ikili kadrajlarına sığar */
  hasan: basementSpot(0.4, 5.0, 'left'),
  /** Nermin Teyze (biraz geride, sağda; çalışma lambası tripodu önünden geçer → ön katman örneği) */
  nermin: basementSpot(1.05, 5.5, 'left'),
  /** Stari (Elif ile Hasan arasında, öne yakın) */
  stari: basementSpot(-0.25, 4.4, 'left'),
  /** Anlatıcı: koridor ortası, kameraya */
  narrator: basementSpot(0.2, 5.0, 'right'),
  /** Kolonun solunda (ters taraftan bakış) */
  columnLeft: basementSpot(-3.0, 5.2, 'right'),
  /** Derinden geliş (koridorun sonu, rampa tarafı) */
  arriveFar: basementSpot(0.6, 9.6, 'left'),
} satisfies Record<string, Spot>;

export const BASEMENT = {
  size: {w: 2400, h: 2400},
  /** Ana karakter düzlemi Z = 5 m'de zemin çizgisi */
  floorY: Math.round(VY + (EYE * F) / 5),
  characterScale: r3(basementScaleAt(5)),
  mainTime: 'night' as TimeOfDay,
  spots: SPOTS,
  /** Perspektif: kaçış noktası + odak; sahne kodu ek nokta hesaplarken basementProject/basementSpot kullanır */
  perspective: {vanishing: {x: VX, y: VY}, focal: F, eyeHeight: EYE, pxPerMeterAtScale1: r1(PXM)},
  /** Kahraman kolon: ön yüz dikdörtgeni (sahne px), kabuk atma merkezi, rim tarafı */
  heroColumn: {
    x: Math.round(heroTL.x),
    y: Math.round(heroTL.y),
    w: Math.round(heroBR.x - heroTL.x),
    h: Math.round(heroBR.y - heroTL.y),
    centerX: Math.round((heroTL.x + heroBR.x) / 2),
    baseY: Math.round(heroBR.y),
    /** hasarın kalbi: merkez (x, y) + kabuk atma boyutu (w, h) — sahne px */
    damage: {x: Math.round(heroTL.x + DMG.x * heroK), y: Math.round(heroTL.y + DMG.y * heroK), w: Math.round(26 * heroK), h: Math.round(78 * heroK)},
    pxPerCm: r3(heroK),
  },
  /** Kahraman kolonun üstündeki kiriş — alt donatı boyunca pas + kabuk atma */
  heroBeam: {x: Math.round(beamP.x), y: Math.round(beamP.y), w: Math.round(48 * beamK), h: Math.round(55 * beamK), damage: {x: Math.round(beamP.x + BEAM_DMG.x * beamK), y: Math.round(beamP.y + BEAM_DMG.y * beamK)}},
  /** El feneri konisi: Elif'in elinden (elifInspect noktasında, kol 'point') kabuk atma bölgesine */
  inspectBeam: {from: {x: 739, y: 1472}, to: {x: Math.round(heroTL.x + DMG.x * heroK), y: Math.round(heroTL.y + (DMG.y - 21) * heroK)}},
  /** Sıcak çalışma lambası kafası (karakter rim'i sağdan bu ışıktan gelir) */
  workLamp: {x: Math.round(P(LAMP.X, LAMP.Y, LAMP.Z).x), y: Math.round(P(LAMP.X, LAMP.Y, LAMP.Z).y), color: C.warm},
  rim: {color: '#FFD08A', side: 'right' as const},
  car: {x: Math.round(P(2.25, 0, 7.4).x), y: Math.round(P(2.25, 0, 7.4).y)},
  exitSign: {x: Math.round(P(4.75, 2.0, BACK_Z).x), y: Math.round(P(4.75, 2.0, BACK_Z).y)},
  frames: {
    horizontal: {
      wide: {x: 1200, y: 1440, zoom: 0.95},
      twoShot: {x: 1060, y: 1600, zoom: 1.38},
      inspect: {x: 760, y: 1500, zoom: 1.9},
      closeUp: {x: 640, y: 1450, zoom: 3.0},
      beamCloseUp: {x: 712, y: 1108, zoom: 3.0},
    },
    vertical: {
      wide: {x: 990, y: 1350, zoom: 0.92},
      twoShot: {x: 1000, y: 1560, zoom: 1.15},
      group: {x: 1110, y: 1480, zoom: 1.05},
      inspect: {x: 760, y: 1540, zoom: 1.5},
      closeUp: {x: 625, y: 1450, zoom: 2.4},
      beamCloseUp: {x: 700, y: 1200, zoom: 2.0},
    },
  },
} satisfies SetConstants;

// ───────────────────────── bileşen ─────────────────────────
export const Basement: React.FC<BasementProps> = (props) => {
  const {layer, time = 'day', width = 2400, height = 2400, glow = 1, focus = 0, seed = 0, damage = 0, inspect = 0, workLamp = 1, flicker = true} = props;
  const frame = useCurrentFrame();
  const uid = 'bs' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (n: string) => `${uid}${n}`;
  const url = (n: string) => `url(#${id(n)})`;
  const T = TIMES[time] ?? TIMES.day;
  const g = clamp01(glow);
  const lamp = clamp01(workLamp) * g;
  const d = clamp01(damage);
  const ins = clamp01(inspect);
  const fogc = (c: string, Z: number) => mixHex(c, T.fog, clamp01((Z - 4.5) / 7) * T.fogAmt);
  const sx = width / 2400;
  const sy = height / 2400;
  const wrap = (el: React.ReactNode) => (sx === 1 && sy === 1 ? <g>{el}</g> : <g transform={`scale(${r3(sx)} ${r3(sy)})`}>{el}</g>);

  // Titreşim: çoğunlukla açık, ara sıra 2-3 karelik düşüşler (deterministik)
  const flick = (() => {
    if (!flicker) return 1;
    const t = frame + seed * 31;
    const k = Math.floor(t / 2);
    const h = hash(k, 7.3 + seed);
    const burst = Math.floor(t / 64) % 3 === 1 && t % 64 < 14;
    if (burst && h > 0.45) return 0.18 + 0.25 * hash(k, 2);
    if (h > 0.93) return 0.45;
    return 0.96 + 0.04 * Math.sin(t * 1.7);
  })();

  if (layer === 'front') return wrap(<Front {...{id, url, frame, seed, g, lamp, ins, props, T, flick}} />);

  // ───────── arka katman ─────────
  const sx0 = -400;
  const sx1 = 2800;
  const lampP = P(LAMP.X, LAMP.Y, LAMP.Z);
  const lampPF = P(LAMP.X, 0, LAMP.Z);
  const insTo = BASEMENT.inspectBeam.to;
  const gt = g * T.tubeK;

  const far = (
    <g>
      {/* arka duvar */}
      <path d={qp([LEFT_X, CEIL, BACK_Z], [12, CEIL, BACK_Z], [12, 0, BACK_Z], [LEFT_X, 0, BACK_Z])} fill={url('wallBack')} />
      <path d={qp([LEFT_X, 1.15, BACK_Z], [12, 1.15, BACK_Z], [12, 0, BACK_Z], [LEFT_X, 0, BACK_Z])} fill={fogc(C.dado, 11)} />
      <path d={qp([LEFT_X, 1.19, BACK_Z], [12, 1.19, BACK_Z], [12, 1.15, BACK_Z], [LEFT_X, 1.15, BACK_Z])} fill={fogc(tint(C.dado, 0.3), 11)} />
      <path d={qp([LEFT_X, 0.12, BACK_Z], [12, 0.12, BACK_Z], [12, 0, BACK_Z], [LEFT_X, 0, BACK_Z])} fill={fogc(C.skirt, 11)} />
      {/* arka duvarda yükselen nem */}
      <path d={smooth(blobPts(0, 0, 1.05, 0.55, 3.1, 12, 0.35).map((p) => P(-2.4 + p.x, 0.25 + Math.abs(p.y) * 0.9 + p.y * 0.2, BACK_Z)))} fill={fogc('#2C3B40', 11)} opacity={0.55} />
      <path d={smooth(blobPts(0, 0, 0.7, 0.4, 5.7, 12, 0.35).map((p) => P(3.2 + p.x, 0.2 + Math.abs(p.y) * 0.8, BACK_Z)))} fill={fogc('#2C3B40', 11)} opacity={0.5} />
      {/* depo kapıları */}
      {[-3.85, -2.95, -2.05].map((X0, i) => (
        <StorageDoor key={i} X0={X0} n={i + 1} fogc={fogc} />
      ))}
      {/* yangın dolabı */}
      <g transform={planeT(-0.95, 1.75, BACK_Z)}>
        <rect x={-3} y={-3} width={61} height={84} rx={3} fill={fogc('#2A3340', 11)} opacity={0.6} />
        <rect x={0} y={0} width={55} height={78} rx={3} fill={fogc(C.fire, 11)} />
        <rect x={0} y={0} width={55} height={10} rx={3} fill={fogc(tint(C.fire, 0.25), 11)} />
        <rect x={6} y={16} width={43} height={46} rx={2} fill={fogc('#2A3340', 11)} />
        <path d="M8 18 L22 18 L10 44Z" fill="#DDE8F0" opacity={0.18} />
        <circle cx={27.5} cy={39} r={15} fill="none" stroke={fogc('#C9483C', 11)} strokeWidth={4} />
        <circle cx={27.5} cy={39} r={10.5} fill="none" stroke={fogc('#A63A30', 11)} strokeWidth={3} />
        <circle cx={27.5} cy={39} r={8} fill="none" stroke={fogc(shade(C.fire), 11)} strokeWidth={4} />
        <rect x={0} y={68} width={55} height={10} fill={fogc(shade(C.fire, 0.25), 11)} />
      </g>
      {/* elektrik panosu + kanal */}
      <g transform={planeT(0.35, 1.85, BACK_Z)}>
        <rect x={0} y={0} width={52} height={72} rx={3} fill={fogc('#8B96A3', 11)} />
        <rect x={0} y={60} width={52} height={12} rx={2} fill={fogc(shade('#8B96A3', 0.3), 11)} />
        <rect x={46} y={6} width={6} height={54} fill={fogc(tint('#8B96A3', 0.3), 11)} />
        <path d="M18 16 L28 16 L22 30 L32 30 L16 50 L21 34 L13 34Z" fill={fogc('#E0AE3A', 11)} opacity={0.85} />
        <rect x={22} y={-80} width={8} height={80} fill={fogc('#7A8592', 11)} />
      </g>
      {/* çıkış rampası açıklığı */}
      <path d={qp([4.3, 1.95, BACK_Z], [6.7, 1.95, BACK_Z], [6.7, 0, BACK_Z], [4.3, 0, BACK_Z])} fill={fogc('#1A2030', 11)} />
      <path d={qp([4.45, 1.95, BACK_Z + 4], [6.55, 1.95, BACK_Z + 4], [6.55, 0.9, BACK_Z + 4], [4.45, 0.9, BACK_Z + 4])} fill={T.ramp} opacity={0.75} />
      <path d={qp([4.3, 0, BACK_Z], [6.7, 0, BACK_Z], [6.55, 0.9, BACK_Z + 4], [4.45, 0.9, BACK_Z + 4])} fill={mixHex(T.ramp, '#2A3040', 0.45)} />
      <path d={qp([4.3, 1.95, BACK_Z], [4.45, 1.95, BACK_Z + 4], [4.45, 0.9, BACK_Z + 4], [4.3, 0, BACK_Z])} fill={fogc('#2B3444', 11)} />
      {[0.25, 0.55, 0.85].map((t, i) => (
        <path key={i} d={qp([4.4 + 0.05 * t, t * 0.9 + 0.02, BACK_Z + 4 * t], [6.6 - 0.05 * t, t * 0.9 + 0.02, BACK_Z + 4 * t], [6.6 - 0.05 * t, t * 0.9 - 0.02, BACK_Z + 4 * t], [4.4 + 0.05 * t, t * 0.9 - 0.02, BACK_Z + 4 * t])} fill={C.yellow} opacity={0.35} />
      ))}
      {/* ÇIKIŞ levhası */}
      <g transform={planeT(4.45, 2.12, BACK_Z)}>
        <rect x={0} y={0} width={60} height={22} rx={2} fill="#E9FFF2" />
        <rect x={2} y={2} width={56} height={18} rx={1.5} fill={C.exit} />
        <text x={36} y={15.4} fill="#F4FFF8" fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize={10.5} fontWeight={800} textAnchor="middle" letterSpacing={0.4}>
          ÇIKIŞ
        </text>
        <path d="M5 11 L11 6 L11 9 L17 9 L17 13 L11 13 L11 16Z" fill="#F4FFF8" />
      </g>
      <ellipse cx={P(4.75, 2.0, BACK_Z).x} cy={P(4.75, 2.0, BACK_Z).y} rx={80} ry={50} fill={url('exitGlow')} opacity={g} style={{mixBlendMode: 'screen'}} />

      {/* sol duvar */}
      <path d={qp([LEFT_X, CEIL, 1.0], [LEFT_X, CEIL, BACK_Z], [LEFT_X, 0, BACK_Z], [LEFT_X, 0, 1.0])} fill={url('wallLeft')} />
      <path d={qp([LEFT_X, 1.15, 1.0], [LEFT_X, 1.15, BACK_Z], [LEFT_X, 0, BACK_Z], [LEFT_X, 0, 1.0])} fill={url('dadoLeft')} />
      <path d={qp([LEFT_X, 1.19, 1.0], [LEFT_X, 1.19, BACK_Z], [LEFT_X, 1.15, BACK_Z], [LEFT_X, 1.15, 1.0])} fill={tint(C.dado, 0.3)} opacity={0.8} />
      <path d={qp([LEFT_X, 0.12, 1.0], [LEFT_X, 0.12, BACK_Z], [LEFT_X, 0, BACK_Z], [LEFT_X, 0, 1.0])} fill={C.skirt} />
      {/* bant pencere (bodrum) */}
      <BandWindow T={T} id={id} url={url} />
      {/* sol duvar nem lekeleri + çiçeklenme */}
      <path d={wallBlob(LEFT_X, 6.4, 0.55, 1.1, 0.75, 1.3, 0.38)} fill="#25343A" opacity={0.55} />
      <path d={wallBlob(LEFT_X, 6.4, 0.5, 1.0, 0.62, 1.3, 0.38)} fill="#1F2C31" opacity={0.45} />
      <path d={wallBlob(LEFT_X, 6.5, 1.32, 0.5, 0.1, 2.2, 0.4)} fill="none" stroke="#C9D2D6" strokeWidth={3} opacity={0.35} strokeDasharray="9 6" />
      <path d={wallBlob(LEFT_X, 9.6, 0.4, 0.6, 0.45, 4.4, 0.35)} fill="#25343A" opacity={0.5} />
      <path d={wallBlob(LEFT_X, 8.3, 2.35, 0.45, 0.22, 8.8, 0.3)} fill="#2E3A44" opacity={0.4} />
      {/* sol duvarda iniş borusu + kablo kanalı */}
      <path d={qp([LEFT_X + 0.12, 2.7, 8.35], [LEFT_X + 0.12, 2.7, 8.5], [LEFT_X + 0.12, 0, 8.5], [LEFT_X + 0.12, 0, 8.35])} fill="#6E7A86" />
      <path d={qp([LEFT_X + 0.12, 2.7, 8.35], [LEFT_X + 0.12, 2.7, 8.39], [LEFT_X + 0.12, 0, 8.39], [LEFT_X + 0.12, 0, 8.35])} fill="#9AA6B2" />
      <path d={qp([LEFT_X + 0.03, 2.25, 1.0], [LEFT_X + 0.03, 2.25, BACK_Z], [LEFT_X + 0.03, 2.2, BACK_Z], [LEFT_X + 0.03, 2.2, 1.0])} fill="#7D8995" />

      {/* zemin */}
      <path d={qp([LEFT_X, 0, BACK_Z], [12, 0, BACK_Z], [12, 0, 1.2], [LEFT_X, 0, 1.2])} fill={url('floor')} />
      <Floor T={T} g={gt} lamp={lamp} url={url} d={d} flick={flick} />
      <BandWindow T={T} id={id} url={url} part="spill" />

      {/* tavan döşemesi */}
      <path d={qp([LEFT_X, CEIL, 1.0], [12, CEIL, 1.0], [12, CEIL, BACK_Z], [LEFT_X, CEIL, BACK_Z])} fill={url('slab')} />
      {[1.45, 2.1, 2.8, 3.5, 5.1, 5.9, 6.7, 7.5, 8.3, 10.2, 10.9].map((z) => (
        <path key={z} d={qp([LEFT_X, CEIL, z], [12, CEIL, z], [12, CEIL, z + 0.012 * z], [LEFT_X, CEIL, z + 0.012 * z])} fill="#1E2534" opacity={0.35} />
      ))}
      {TUBES.map((t, i) => {
        const c = P(t.X, CEIL, t.Z);
        const s = F / t.Z;
        return <ellipse key={i} cx={c.x} cy={c.y} rx={s * 1.3} ry={s * 0.35} fill={url('coolGlow')} opacity={0.5 * gt * (t.flick ? flick : 1)} style={{mixBlendMode: 'screen'}} />;
      })}

      {/* uzak kiriş parçaları + kiriş 9.4 */}
      <LongBeams z0={9.6} z1={BACK_Z} fogc={fogc} />
      <CrossBeam Z={9.4} fogc={fogc} />
      {/* uzak kolonlar */}
      <Column X0={COL_A - 0.3} Z0={9.25} fogc={fogc} />
      <Column X0={COL_B - 0.3} Z0={9.25} fogc={fogc} />
      {TUBES.filter((t) => t.Z > 9).map((t, i) => (
        <Tube key={i} X={t.X} Z={t.Z} on={1} g={gt} url={url} fogc={fogc} />
      ))}
      {/* lastik + kutular (sol park yeri) */}
      <Clutter fogc={fogc} />
      {/* araba */}
      <Car fogc={fogc} T={T} />
    </g>
  );

  return wrap(
    <g>
      <Defs id={id} T={T} />
      <rect x={sx0} y={-200} width={sx1 - sx0} height={2900} fill={T.fog} />
      {focus > 0.01 ? <g filter={url('focusBlur')}>{far}</g> : far}

      {/* orta derinlik tavan: kiriş parçaları, tali kirişler, sprinkler, lambalar */}
      <LongBeams z0={6.2} z1={9.2} fogc={fogc} />
      <Sprinkler Z={7.6} fogc={fogc} />
      <SprinklerRun z0={4.5} z1={9.2} fogc={fogc} />
      {TUBES.filter((t) => t.Z < 9).map((t, i) => (
        <Tube key={i} X={t.X} Z={t.Z} on={t.flick ? flick : 1} g={gt} url={url} fogc={fogc} dead={t.flick} />
      ))}
      <SecondaryBeam Z={SEC_BEAMS[1]} fogc={fogc} />
      <LongBeams z0={4.4} z1={5.8} fogc={fogc} />
      <JunctionBox X={-1.15} Y={CEIL} Z={5.2} fogc={fogc} />
      <CrossBeam Z={4.2} fogc={fogc} hero d={d} url={url} />
      <LongBeams z0={3.4} z1={4.0} fogc={fogc} />
      <SecondaryBeam Z={SEC_BEAMS[0]} fogc={fogc} />
      <LongBeams z0={1.0} z1={3.0} fogc={fogc} />
      {/* tesisat: PVC boru + kablo tavası (kirişlerin altından) */}
      <Services fogc={fogc} />
      <JunctionBox X={1.42} Y={2.08} Z={3.6} fogc={fogc} side />
      <Tube X={NEAR_TUBE.X} Z={NEAR_TUBE.Z} on={1} g={gt} url={url} fogc={fogc} />
      <JetFan frame={frame} seed={seed} T={T} />
      {/* alçak tavan hissi: üst köşeler kararır */}
      <rect x={sx0} y={-200} width={sx1 - sx0} height={2900} fill={url('ceilVig')} />

      {/* ortam rengi (zaman) */}
      <rect x={sx0} y={-200} width={sx1 - sx0} height={2900} fill={T.amb} opacity={T.ambOp} />

      {/* kolon B (yakın, sağ kenar dışı) */}
      <Column X0={COL_B - 0.3} Z0={4.05} fogc={fogc} />
      {/* çalışma lambasının zemindeki sıcak ışığı (lamba gövdesi ön katmanda) */}
      <g style={{mixBlendMode: 'screen'}}>
        <ellipse cx={lampP.x + 40} cy={lampP.y - 40} rx={1050} ry={700} fill={url('warmSpill')} opacity={0.9 * lamp} />
        <ellipse cx={lampPF.x - 40} cy={lampPF.y + 6} rx={520} ry={115} fill={C.warm} opacity={0.22 * lamp} filter={url('soft')} />
        <ellipse cx={lampPF.x - 520} cy={P(0.3, 0, 5.0).y + 10} rx={760} ry={150} fill={url('warmPool')} opacity={0.85 * lamp} />
      </g>
      <ellipse cx={lampPF.x - 420} cy={P(0.3, 0, 5.0).y + 10} rx={700} ry={130} fill={url('warmTint')} opacity={lamp} />
      {/* kahraman kolon */}
      <HeroColumn d={d} ins={ins} lamp={lamp} id={id} url={url} frame={frame} />
      {ins > 0 ? <ellipse cx={insTo.x - 10} cy={insTo.y + 45} rx={120 * (0.7 + 0.3 * ins)} ry={190 * (0.7 + 0.3 * ins)} fill={url('torchSpot')} opacity={0.55 * ins} style={{mixBlendMode: 'screen'}} clipPath={url('heroClip')} /> : null}
    </g>,
  );
};

// ───────────────────────── tanımlar ─────────────────────────
const Defs: React.FC<{id: (n: string) => string; T: TimeLook}> = ({id, T}) => {
  const heroClipPts = [P(HERO.X0, BEAM_BOT, HERO.Z0), P(HERO.X1, BEAM_BOT, HERO.Z0), P(HERO.X1, BEAM_BOT, HERO.Z1), P(HERO.X1, 0, HERO.Z1), P(HERO.X1, 0, HERO.Z0), P(HERO.X0, 0, HERO.Z0)];
  return (
    <defs>
      <linearGradient id={id('wallBack')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mixHex(C.wallUp, T.fog, 0.62)} />
        <stop offset="1" stopColor={mixHex(C.wallUp, T.fog, 0.42)} />
      </linearGradient>
      <linearGradient id={id('wallLeft')} gradientUnits="userSpaceOnUse" x1="-200" y1="0" x2="620" y2="0">
        <stop offset="0" stopColor={mixHex(C.wallUp, T.fog, 0.15)} />
        <stop offset="0.6" stopColor={mixHex(C.wallUp, T.fog, 0.3)} />
        <stop offset="1" stopColor={mixHex(C.wallUp, T.fog, 0.55)} />
      </linearGradient>
      <linearGradient id={id('dadoLeft')} gradientUnits="userSpaceOnUse" x1="-200" y1="0" x2="620" y2="0">
        <stop offset="0" stopColor={mixHex(C.dado, T.fog, 0.1)} />
        <stop offset="1" stopColor={mixHex(C.dado, T.fog, 0.5)} />
      </linearGradient>
      <linearGradient id={id('floor')} gradientUnits="userSpaceOnUse" x1="0" y1="1600" x2="0" y2="2500">
        <stop offset="0" stopColor={mixHex(C.floor, T.fog, 0.45)} />
        <stop offset="0.35" stopColor={mixHex(C.floor, T.fog, 0.18)} />
        <stop offset="1" stopColor={shade(C.floor, 0.12)} />
      </linearGradient>
      <linearGradient id={id('slab')} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1250">
        <stop offset="0" stopColor={shade(C.slab, 0.08)} />
        <stop offset="0.7" stopColor={mixHex(C.slab, T.fog, 0.35)} />
        <stop offset="1" stopColor={mixHex(C.slab, T.fog, 0.6)} />
      </linearGradient>
      <radialGradient id={id('coolGlow')}>
        <stop offset="0" stopColor={C.cool} stopOpacity={0.75} />
        <stop offset="0.45" stopColor={C.cool} stopOpacity={0.22} />
        <stop offset="1" stopColor={C.cool} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={id('coolPool')}>
        <stop offset="0" stopColor="#BFE6F5" stopOpacity={0.42} />
        <stop offset="0.5" stopColor="#9FCFE4" stopOpacity={0.14} />
        <stop offset="1" stopColor="#9FCFE4" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={id('warmGlow')}>
        <stop offset="0" stopColor={C.warmHot} stopOpacity={0.95} />
        <stop offset="0.2" stopColor={C.warm} stopOpacity={0.5} />
        <stop offset="1" stopColor={C.warm} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={id('warmPool')}>
        <stop offset="0" stopColor={C.warm} stopOpacity={0.5} />
        <stop offset="0.55" stopColor={C.warm} stopOpacity={0.16} />
        <stop offset="1" stopColor={C.warm} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={id('torchSpot')}>
        <stop offset="0" stopColor="#FFF6E2" stopOpacity={0.85} />
        <stop offset="0.45" stopColor="#FFE9BE" stopOpacity={0.35} />
        <stop offset="1" stopColor="#FFE9BE" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={id('exitGlow')}>
        <stop offset="0" stopColor="#6EF0A8" stopOpacity={0.55} />
        <stop offset="1" stopColor="#6EF0A8" stopOpacity={0} />
      </radialGradient>
      <linearGradient id={id('rustStreak')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7A3D1C" stopOpacity={0.85} />
        <stop offset="0.5" stopColor="#8E5128" stopOpacity={0.5} />
        <stop offset="1" stopColor="#8E5128" stopOpacity={0} />
      </linearGradient>
      <linearGradient id={id('dampStreak')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2A3438" stopOpacity={0.6} />
        <stop offset="1" stopColor="#2A3438" stopOpacity={0} />
      </linearGradient>
      <linearGradient id={id('heroFace')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={shade(C.col, 0.2)} />
        <stop offset="0.55" stopColor={shade(C.col, 0.08)} />
        <stop offset="1" stopColor={tint(C.col, 0.05)} />
      </linearGradient>
      {/* düşey ışık düşümü: en yakın tüpün altında açık, zemine doğru koyu */}
      <linearGradient id={id('heroFall')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0E1422" stopOpacity={0.05} />
        <stop offset="0.3" stopColor="#0E1422" stopOpacity={0} />
        <stop offset="0.8" stopColor="#0E1422" stopOpacity={0.28} />
        <stop offset="1" stopColor="#0E1422" stopOpacity={0.3} />
      </linearGradient>
      <linearGradient id={id('rustRun')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.rustDark} stopOpacity={0.9} />
        <stop offset="0.35" stopColor={C.rust} stopOpacity={0.7} />
        <stop offset="0.75" stopColor={C.rust} stopOpacity={0.28} />
        <stop offset="1" stopColor={C.rust} stopOpacity={0} />
      </linearGradient>
      <radialGradient id={id('warmSpill')}>
        <stop offset="0" stopColor={C.warm} stopOpacity={0.35} />
        <stop offset="0.45" stopColor={C.warm} stopOpacity={0.12} />
        <stop offset="1" stopColor={C.warm} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={id('warmTint')}>
        <stop offset="0" stopColor="#C9853F" stopOpacity={0.2} />
        <stop offset="0.6" stopColor="#C9853F" stopOpacity={0.07} />
        <stop offset="1" stopColor="#C9853F" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={id('ceilVig')} gradientUnits="userSpaceOnUse" cx={1200} cy={1750} r={1900} gradientTransform="translate(1200 1750) scale(1 0.8) translate(-1200 -1750)">
        <stop offset="0.5" stopColor="#060A14" stopOpacity={0} />
        <stop offset="0.85" stopColor="#060A14" stopOpacity={0.32} />
        <stop offset="1" stopColor="#060A14" stopOpacity={0.5} />
      </radialGradient>
      <linearGradient id={id('tubeRefl')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.cool} stopOpacity={0} />
        <stop offset="0.5" stopColor={C.cool} stopOpacity={1} />
        <stop offset="1" stopColor={C.cool} stopOpacity={0} />
      </linearGradient>
      <linearGradient id={id('heroAO')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1A2030" stopOpacity={0.45} />
        <stop offset="0.07" stopColor="#1A2030" stopOpacity={0} />
        <stop offset="0.85" stopColor="#1A2030" stopOpacity={0} />
        <stop offset="1" stopColor="#1A2030" stopOpacity={0.4} />
      </linearGradient>
      <linearGradient id={id('warmEdge')} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0.45" stopColor={C.warm} stopOpacity={0} />
        <stop offset="1" stopColor={C.warm} stopOpacity={0.4} />
      </linearGradient>
      <linearGradient id={id('winBeam')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={T.spill} stopOpacity={0.9} />
        <stop offset="1" stopColor={T.spill} stopOpacity={0} />
      </linearGradient>
      <linearGradient id={id('winSky')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={T.win0} />
        <stop offset="1" stopColor={T.win1} />
      </linearGradient>
      <clipPath id={id('heroClip')}>
        <path d={'M' + heroClipPts.map((p) => `${r1(p.x)} ${r1(p.y)}`).join('L') + 'Z'} />
      </clipPath>
      <filter id={id('soft')} x="-0.3" y="-0.3" width="1.6" height="1.6">
        <feGaussianBlur stdDeviation={10} />
      </filter>
      <filter id={id('stainBlur')} x="-0.3" y="-0.3" width="1.6" height="1.6">
        <feGaussianBlur stdDeviation={0.55} />
      </filter>
      <filter id={id('soft3')} x="-0.3" y="-0.3" width="1.6" height="1.6">
        <feGaussianBlur stdDeviation={3} />
      </filter>
      <filter id={id('focusBlur')} x="-0.05" y="-0.05" width="1.1" height="1.1">
        <feGaussianBlur stdDeviation={6} />
      </filter>
    </defs>
  );
};

// ───────────────────────── parçalar ─────────────────────────
type Fogc = (c: string, Z: number) => string;

const StorageDoor: React.FC<{X0: number; n: number; fogc: Fogc}> = ({X0, n, fogc}) => {
  const c = fogc(C.door, 11);
  return (
    <g transform={planeT(X0, 2.15, BACK_Z)}>
      <rect x={-6} y={-6} width={92} height={221} fill={fogc('#3A4656', 11)} />
      <rect x={0} y={0} width={80} height={215} fill={c} />
      <rect x={0} y={0} width={6} height={215} fill={shade(c, 0.25)} />
      <rect x={74} y={0} width={6} height={215} fill={tint(c, 0.15)} />
      {[16, 26, 36, 46].map((y) => (
        <rect key={y} x={14} y={y} width={52} height={4} rx={1.5} fill={shade(c, 0.3)} />
      ))}
      {[176, 186, 196].map((y) => (
        <rect key={y} x={14} y={y} width={52} height={4} rx={1.5} fill={shade(c, 0.3)} />
      ))}
      <rect x={60} y={104} width={12} height={5} rx={2} fill={fogc('#C8CED6', 11)} />
      <rect x={63} y={112} width={7} height={9} rx={2} fill={fogc('#B88A3A', 11)} />
      <text x={40} y={84} fill={fogc('#DDE3E8', 11)} fontFamily="Inter, 'DejaVu Sans', sans-serif" fontSize={22} fontWeight={800} textAnchor="middle" opacity={0.6}>
        {n}
      </text>
      <path d={streak(20 + n * 9, 150, 18, 60, n)} fill="#2A3438" opacity={0.35} />
    </g>
  );
};

const BandWindow: React.FC<{T: TimeLook; id: (n: string) => string; url: (n: string) => string; part?: 'window' | 'spill'}> = ({T, url, part = 'window'}) => {
  const z0 = WIN.z0;
  const z1 = WIN.z1;
  const y0 = WIN.y0;
  const y1 = WIN.y1;
  const pts = (zz0: number, zz1: number, yy0: number, yy1: number) => qp([LEFT_X, yy1, zz0], [LEFT_X, yy1, zz1], [LEFT_X, yy0, zz1], [LEFT_X, yy0, zz0]);
  const ground = y0 + (y1 - y0) * 0.42;
  const bars = [0.2, 0.4, 0.6, 0.8];
  // güneş: pencereden içeri, aşağı-sağa (yerde parlak leke)
  const W3 = (z: number, y: number): V3 => [LEFT_X, y, z];
  const F3 = (z: number, y: number): V3 => [LEFT_X + y * 1.9, 0, z - y * 0.4];
  const sweep = (a: V3, b: V3, c: V3, d: V3) => qp(a, b, c, d);
  if (part === 'spill') {
    // içeri düşen ışık hüzmesi + yerdeki leke (zeminden sonra çizilir)
    return T.spillOp > 0 ? (
      <g style={{mixBlendMode: 'screen'}}>
        <g opacity={T.spillOp * 0.32} filter={url('soft')}>
          <path d={sweep(W3(z0, y1), W3(z1, y1), F3(z1, y1), F3(z0, y1))} fill={T.spill} />
          <path d={sweep(W3(z0, y0), W3(z1, y0), F3(z1, y0), F3(z0, y0))} fill={T.spill} />
          <path d={sweep(W3(z0, y1), W3(z0, y0), F3(z0, y0), F3(z0, y1))} fill={T.spill} />
          <path d={sweep(W3(z1, y1), W3(z1, y0), F3(z1, y0), F3(z1, y1))} fill={T.spill} />
        </g>
        <path d={sweep(F3(z0, y1), F3(z1, y1), F3(z1, y0), F3(z0, y0))} fill={T.spill} opacity={T.spillOp * 0.75} filter={url('soft')} />
      </g>
    ) : null;
  }
  return (
    <g>
      <path d={pts(z0 - 0.08, z1 + 0.08, y0 - 0.1, y1 + 0.06)} fill="#3A4554" />
      <path d={pts(z0 - 0.08, z1 + 0.08, y0 - 0.1, y0 - 0.04)} fill="#AEB8C2" opacity={0.6} />
      <path d={pts(z0, z1, y0, y1)} fill={url('winSky')} />
      <path d={pts(z0, z1, y0, ground)} fill={T.ground} />
      <path d={pts(z0, z1, ground, ground + 0.04)} fill={mixHex(T.ground, '#000000', 0.3)} />
      {/* ot silüeti */}
      {Array.from({length: 11}, (_, i) => {
        const z = z0 + ((i + 0.5) / 11) * (z1 - z0);
        const h = 0.06 + 0.07 * hash(i, 3);
        return <path key={i} d={qp([LEFT_X, ground, z - 0.06], [LEFT_X, ground + h, z + 0.01], [LEFT_X, ground, z + 0.06])} fill={mixHex(T.ground, '#1E2A1C', 0.35)} />;
      })}
      {/* güvenlik ızgarası */}
      {bars.map((t, i) => {
        const z = z0 + t * (z1 - z0);
        return <path key={i} d={qp([LEFT_X, y1, z - 0.02], [LEFT_X, y1, z + 0.02], [LEFT_X, y0, z + 0.02], [LEFT_X, y0, z - 0.02])} fill="#232A36" />;
      })}
      <path d={pts(z0, z1, (y0 + y1) / 2 - 0.015, (y0 + y1) / 2 + 0.015)} fill="#232A36" />
      {/* pencere camı parlaması (hüzme ve yerdeki leke zeminden sonra: part="spill") */}
      {T.spillOp > 0 ? (
        <path d={pts(z0, z1, y0, y1)} fill={T.spill} opacity={T.spillOp * 0.4} style={{mixBlendMode: 'screen'}} />
      ) : (
        <path d={pts(z0, z1, y0, y1)} fill="#FFB867" opacity={0.08} />
      )}
    </g>
  );
};

const Floor: React.FC<{T: TimeLook; g: number; lamp: number; url: (n: string) => string; d: number; flick: number}> = ({g, url, d, flick}) => {
  const line = (X: number, z0: number, z1: number, w = 0.12, col = C.line, op = 0.75) => <path d={qp([X - w / 2, 0, z0], [X + w / 2, 0, z0], [X + w / 2, 0, z1], [X - w / 2, 0, z1])} fill={col} opacity={op} />;
  const heroBase = P(-1.6, 0, 4.0);
  return (
    <g>
      {/* lekeler / yama farkları */}
      <path d={smooth(blobPts(0, 0, 1.4, 0.9, 6.1, 12, 0.3).map((p) => P(-0.4 + p.x, 0, 8.4 + p.y)))} fill="#2F3946" opacity={0.35} />
      <path d={smooth(blobPts(0, 0, 0.9, 0.7, 2.6, 12, 0.35).map((p) => P(2.3 + p.x, 0, 9.0 + p.y)))} fill="#1A1F28" opacity={0.55} />
      <path d={smooth(blobPts(0, 0, 1.2, 0.5, 9.2, 12, 0.3).map((p) => P(-3.3 + p.x, 0, 6.2 + p.y)))} fill="#2B3540" opacity={0.4} />
      {/* park çizgileri */}
      {line(1.0, 5.6, 11.3)}
      {line(3.45, 5.6, 9.0)}
      {line(3.45, 9.8, 11.3)}
      {line(6.2, 5.6, 11.3)}
      <path d={qp([1.0, 0, 11.0], [6.2, 0, 11.0], [6.2, 0, 11.12], [1.0, 0, 11.12])} fill={C.line} opacity={0.6} />
      {line(-2.15, 5.0, 9.0)}
      {line(-2.15, 9.8, 11.3)}
      {/* koridor kenar çizgisi (sarı) + ok */}
      {line(-1.0, 4.9, 11.3, 0.1, C.yellow, 0.55)}
      <path d={qp([0.0, 0, 6.2], [0.24, 0, 6.2], [0.24, 0, 7.4], [0.55, 0, 7.4], [0.12, 0, 8.3], [-0.31, 0, 7.4], [0.0, 0, 7.4])} fill={C.line} opacity={0.5} />
      {/* çatlak/aşınmış çizgi parçaları */}
      {[5.9, 7.1, 8.8].map((z, i) => (
        <path key={i} d={qp([0.94, 0, z], [1.06, 0, z], [1.06, 0, z + 0.25], [0.94, 0, z + 0.25])} fill="#3A4452" opacity={0.7} />
      ))}
      {/* ızgara (yer süzgeci) */}
      <path d={qp([-0.45, 0, 5.5], [0.25, 0, 5.5], [0.25, 0, 5.75], [-0.45, 0, 5.75])} fill="#262D38" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const X = -0.4 + i * 0.12;
        return <path key={i} d={qp([X, 0, 5.53], [X + 0.05, 0, 5.53], [X + 0.05, 0, 5.72], [X, 0, 5.72])} fill="#5B6573" />;
      })}
      {/* yakın zemin: lastik izleri, yama, yağ damlaları */}
      {[
        [0.55, 2.4, 6.5, 0.18],
        [1.25, 2.6, 6.8, 0.14],
        [-0.3, 3.0, 5.4, 0.1],
      ].map(([X, z0, z1, w], i) => (
        <path key={i} d={`M${r1(P(X, 0, z0).x)} ${r1(P(X, 0, z0).y)}Q${r1(P(X + 0.5, 0, (z0 + z1) / 2).x)} ${r1(P(X + 0.5, 0, (z0 + z1) / 2).y)} ${r1(P(X + 0.15, 0, z1).x)} ${r1(P(X + 0.15, 0, z1).y)}`} fill="none" stroke="#141A24" strokeWidth={(w * F) / ((z0 + z1) / 2)} strokeLinecap="round" opacity={0.2} />
      ))}
      {/* park yerlerinde yağ lekeleri (araç motoru altı) */}
      {[
        [2.3, 6.4, 0.38, 0.22, 1.1],
        [4.75, 7.2, 0.3, 0.2, 2.7],
        [-3.3, 7.9, 0.34, 0.2, 4.2],
      ].map(([X, Z, rx, rz, sd], i) => (
        <g key={'oil' + i}>
          <path d={smooth(blobPts(0, 0, rx, rz, sd, 12, 0.4).map((p) => P(X + p.x, 0, Z + p.y)))} fill={shade(C.floor, 0.35)} opacity={0.35} />
          <path d={smooth(blobPts(0, 0, rx * 0.45, rz * 0.4, sd + 1, 9, 0.35).map((p) => P(X - rx * 0.2 + p.x, 0, Z - rz * 0.2 + p.y)))} fill="#7E8CA8" opacity={0.12} />
        </g>
      ))}
      <path d={smooth(blobPts(0, 0, 0.9, 0.35, 12.4, 12, 0.25).map((p) => P(0.9 + p.x, 0, 2.9 + p.y)))} fill="#4A5563" opacity={0.35} />
      <CrackPair x0={P(-0.6, 0, 2.5).x} y0={P(-0.6, 0, 2.5).y} x1={P(0.4, 0, 3.4).x} y1={P(0.4, 0, 3.4).y} sd={13} amp={6} step={30} w={4} base={C.floor} hl={2} />
      {[
        [1.9, 5.3, 0.1],
        [2.05, 5.5, 0.06],
        [0.8, 3.6, 0.08],
      ].map(([X, Z, r], i) => {
        const c = P(X, 0, Z);
        const k = F / Z;
        return <ellipse key={i} cx={c.x} cy={c.y} rx={r * k} ry={(r * k * EYE) / Z} fill="#11151D" opacity={0.4} />;
      })}
      {/* floresan ışık havuzları + parlak zemin yansımaları */}
      {[...TUBES, NEAR_TUBE].map((t, i) => {
        const c = P(t.X, 0, t.Z);
        const s = F / t.Z;
        const rf = P(t.X, -TUBE_Y, t.Z);
        const on = 'flick' in t && t.flick ? flick : 1;
        const near = t.Z < 7;
        return (
          <g key={i} style={{mixBlendMode: 'screen'}} opacity={on}>
            <ellipse cx={c.x} cy={c.y} rx={s * 2.0} ry={(s * 2.0 * EYE) / t.Z} fill={url('coolPool')} opacity={0.8 * g} />
            {/* tüp boyunca uzamış havuz (boyalı zeminde) */}
            <ellipse cx={c.x} cy={c.y} rx={s * 1.0} ry={(s * 0.3 * EYE) / t.Z + 4} fill={url('coolPool')} opacity={0.55 * g} />
            <ellipse cx={rf.x} cy={rf.y} rx={s * 0.55} ry={s * 0.2} fill={url('coolGlow')} opacity={0.22 * g} />
            {near ? <rect x={rf.x - s * 0.05} y={rf.y - s * 0.55} width={s * 0.1} height={s * 0.9} fill={url('tubeRefl')} opacity={0.08 * g} filter={url('soft3')} /> : null}
          </g>
        );
      })}
      {/* kolon dibinden yere yayılan paslı su izi */}
      <path d={smooth(blobPts(0, 0, 0.42, 0.22, 4.4, 11, 0.35).map((p) => P(-1.45 + p.x, 0, 3.86 + p.y * 0.5)))} fill="#2D3644" opacity={0.25 + 0.4 * ramp(d, 0.1, 0.6)} />
      <path d={smooth(blobPts(0, 0, 0.3, 0.16, 5.2, 11, 0.35).map((p) => P(-1.38 + p.x, 0, 3.9 + p.y * 0.5)))} fill="#6E3D1F" opacity={0.45 * ramp(d, 0.2, 0.8)} />
      <ellipse cx={heroBase.x + 30} cy={heroBase.y - 2} rx={70} ry={5} fill="#BFE6F5" opacity={0.18 * ramp(d, 0.1, 0.6)} />
    </g>
  );
};

/** Z yönünde uzanan kirişler (A ve B aksları) — yan yüz + alt yüz */
const LongBeams: React.FC<{z0: number; z1: number; fogc: Fogc}> = ({z0, z1, fogc}) => {
  const zm = (z0 + z1) / 2;
  const els: React.ReactNode[] = [];
  // A aksı: sol tarafta → sağ yan yüz görünür
  const aR = COL_A + 0.15;
  const aL = COL_A - 0.15;
  els.push(<path key="as" d={qp([aR, CEIL, z0], [aR, CEIL, z1], [aR, BEAM_BOT, z1], [aR, BEAM_BOT, z0])} fill={fogc(tint(C.beam, 0.04), zm)} />);
  els.push(<path key="ab" d={qp([aL, BEAM_BOT, z0], [aR, BEAM_BOT, z0], [aR, BEAM_BOT, z1], [aL, BEAM_BOT, z1])} fill={fogc(tint(C.beam, 0.18), zm)} />);
  // B aksı: sağda → sol yan yüz
  const bL = COL_B - 0.15;
  const bR = COL_B + 0.15;
  els.push(<path key="bs" d={qp([bL, CEIL, z0], [bL, CEIL, z1], [bL, BEAM_BOT, z1], [bL, BEAM_BOT, z0])} fill={fogc(shade(C.beam, 0.06), zm)} />);
  els.push(<path key="bb" d={qp([bL, BEAM_BOT, z0], [bR, BEAM_BOT, z0], [bR, BEAM_BOT, z1], [bL, BEAM_BOT, z1])} fill={fogc(tint(C.beam, 0.14), zm)} />);
  return <g>{els}</g>;
};

/** X yönünde enine kiriş (ön yüz + alt yüz). hero → hasar katmanı */
const CrossBeam: React.FC<{Z: number; fogc: Fogc; hero?: boolean; d?: number; url?: (n: string) => string}> = ({Z, fogc, hero, d = 0, url}) => {
  const zf = Z - 0.2;
  const zb = Z + 0.2;
  const c = fogc(C.beam, zf);
  const top = P(0, CEIL, zf).y;
  const bot = P(0, BEAM_BOT, zf).y;
  return (
    <g>
      <path d={qp([LEFT_X, BEAM_BOT, zf], [12, BEAM_BOT, zf], [12, BEAM_BOT, zb], [LEFT_X, BEAM_BOT, zb])} fill={fogc(tint(C.beam, 0.2), zf)} />
      <path d={qp([LEFT_X, CEIL, zf], [12, CEIL, zf], [12, BEAM_BOT, zf], [LEFT_X, BEAM_BOT, zf])} fill={c} />
      {/* 3 ton: üstte döşeme gölgesi, altta ışık alan kenar */}
      <rect x={-600} y={top} width={3800} height={(bot - top) * 0.3} fill={shade(c, 0.16)} opacity={0.6} />
      <rect x={-600} y={bot - (bot - top) * 0.08} width={3800} height={(bot - top) * 0.08} fill={tint(c, 0.18)} />
      {/* kalıp izi */}
      <rect x={-600} y={top + (bot - top) * 0.55} width={3800} height={1.5} fill={shade(c, 0.2)} opacity={0.4} />
      {hero && url ? <HeroBeamDamage d={d} url={url} /> : null}
    </g>
  );
};

const Column: React.FC<{X0: number; Z0: number; fogc: Fogc}> = ({X0, Z0, fogc}) => {
  const X1 = X0 + 0.6;
  const Z1 = Z0 + 0.3;
  const c = fogc(C.col, Z0);
  const side = X1 < 0 ? X1 : X0 > 0 ? X0 : null;
  const tl = P(X0, BEAM_BOT, Z0);
  const br = P(X1, 0, Z0);
  const w = br.x - tl.x;
  const h = br.y - tl.y;
  return (
    <g>
      {side !== null ? <path d={qp([side, BEAM_BOT, Z0], [side, BEAM_BOT, Z1], [side, 0, Z1], [side, 0, Z0])} fill={X0 > 0 ? shade(c, 0.22) : tint(c, 0.12)} /> : null}
      <rect x={tl.x} y={tl.y} width={w} height={h} fill={c} />
      <rect x={tl.x} y={tl.y} width={w * 0.2} height={h} fill={shade(c, 0.12)} />
      <rect x={br.x - w * 0.05} y={tl.y} width={w * 0.05} height={h} fill={tint(c, 0.16)} />
      {/* sarı-siyah tampon boyası */}
      <rect x={tl.x} y={br.y - h * 0.28} width={w} height={h * 0.28} fill={fogc(C.black, Z0)} />
      <svg x={tl.x} y={br.y - h * 0.28} width={w} height={h * 0.28} viewBox={`0 0 ${r1(w)} ${r1(h * 0.28)}`} overflow="hidden">
        {[0, 1, 2, 3, 4].map((i) => {
          const bh = h * 0.28;
          const st = w * 0.42;
          const x0 = -bh + i * st * 1.6 - st;
          return <path key={i} d={`M${r1(x0)} ${r1(bh)}L${r1(x0 + bh)} 0L${r1(x0 + bh + st * 0.75)} 0L${r1(x0 + st * 0.75)} ${r1(bh)}Z`} fill={fogc(C.yellow, Z0)} />;
        })}
      </svg>
      <rect x={tl.x} y={br.y - h * 0.28 - 3} width={w} height={3} fill={fogc(C.black, Z0)} />
      <rect x={tl.x} y={br.y - h * 0.06} width={w} height={h * 0.06} fill="#11161F" opacity={0.35} />
      {/* çizgileri kolonda tut: dışarı taşan şeritleri arka plan rengiyle değil, maske yerine kısa kes */}
    </g>
  );
};

/** Tali kiriş (X yönünde, ana kirişlerden sığ): ön yüz + alt yüz, 3 ton */
const SecondaryBeam: React.FC<{Z: number; fogc: Fogc}> = ({Z, fogc}) => {
  const zf = Z - 0.125;
  const zb = Z + 0.125;
  const c = fogc(shade(C.beam, 0.04), zf);
  const top = P(0, CEIL, zf).y;
  const bot = P(0, SEC_BOT, zf).y;
  return (
    <g>
      <path d={qp([LEFT_X, SEC_BOT, zf], [12, SEC_BOT, zf], [12, SEC_BOT, zb], [LEFT_X, SEC_BOT, zb])} fill={fogc(tint(C.beam, 0.16), zf)} />
      <path d={qp([LEFT_X, CEIL, zf], [12, CEIL, zf], [12, SEC_BOT, zf], [LEFT_X, SEC_BOT, zf])} fill={c} />
      <rect x={-600} y={top} width={3800} height={(bot - top) * 0.35} fill={shade(c, 0.18)} opacity={0.55} />
      <rect x={-600} y={bot - (bot - top) * 0.1} width={3800} height={(bot - top) * 0.1} fill={tint(c, 0.14)} />
    </g>
  );
};

/** Boyuna sprinkler hattı (Z yönünde): kırmızı boru + ~1.2 m'de bir kırmızı kapaklı başlık */
const SprinklerRun: React.FC<{z0: number; z1: number; fogc: Fogc}> = ({z0, z1, fogc}) => {
  const X = -0.55;
  const Y = 2.56;
  const r = 0.03;
  const zm = (z0 + z1) / 2;
  const heads: number[] = [];
  for (let z = Math.ceil(z0 / 1.2) * 1.2; z < z1; z += 1.2) heads.push(z);
  return (
    <g>
      <path d={qp([X - r, Y, z0], [X - r, Y, z1], [X + r, Y - r, z1], [X + r, Y - r, z0])} fill={fogc('#9E3E36', zm)} />
      <path d={qp([X - r, Y + r * 0.6, z0], [X - r, Y + r * 0.6, z1], [X - r, Y, z1], [X - r, Y, z0])} fill={fogc('#C86056', zm)} />
      {heads.map((z, i) => {
        const p = P(X, Y - r, z);
        const s = F / z;
        return (
          <g key={i}>
            <rect x={p.x - s * 0.01} y={p.y} width={s * 0.02} height={s * 0.05} fill={fogc('#B9A26A', z)} />
            <ellipse cx={p.x} cy={p.y + s * 0.055} rx={s * 0.03} ry={s * 0.012} fill={fogc('#C9B47A', z)} />
            <circle cx={p.x} cy={p.y + s * 0.07} r={Math.max(1.2, s * 0.012)} fill={fogc('#D2493E', z)} />
          </g>
        );
      })}
    </g>
  );
};

/** Elektrik buat kutusu (tavanda ya da kiriş yanında) + çıkan kablo */
const JunctionBox: React.FC<{X: number; Y: number; Z: number; fogc: Fogc; side?: boolean}> = ({X, Y, Z, fogc, side}) => {
  const k = F / Z / 100;
  const p = P(X, Y, Z);
  const c = fogc('#9AA4B0', Z);
  const w = 16 * k;
  const h = 10 * k;
  return (
    <g>
      <rect x={p.x - w / 2} y={p.y} width={w} height={h} rx={1.5 * k} fill={c} />
      <rect x={p.x - w / 2} y={p.y + h * 0.7} width={w} height={h * 0.3} fill={shade(c, 0.22)} />
      <rect x={p.x + w * 0.3} y={p.y} width={w * 0.2} height={h * 0.7} fill={tint(c, 0.2)} />
      <path d={side ? `M${r1(p.x - w / 2)} ${r1(p.y + h * 0.5)} q${r1(-30 * k)} ${r1(14 * k)} ${r1(-70 * k)} ${r1(6 * k)}` : `M${r1(p.x)} ${r1(p.y + h)} q${r1(8 * k)} ${r1(16 * k)} ${r1(36 * k)} ${r1(14 * k)}`} fill="none" stroke={fogc('#2B303A', Z)} strokeWidth={Math.max(1.5, 1.1 * k)} />
    </g>
  );
};

const Tube: React.FC<{X: number; Z: number; on: number; g: number; url: (n: string) => string; fogc: Fogc; dead?: boolean}> = ({X, Z, on, g, url, fogc, dead}) => {
  const s = F / Z;
  const a = P(X - 0.62, TUBE_Y, Z);
  const b = P(X + 0.62, TUBE_Y, Z);
  const hz = P(X, CEIL, Z).y;
  const w = b.x - a.x;
  const th = Math.max(3, s * 0.07);
  const housing = fogc('#C5CDD6', Z);
  return (
    <g>
      {/* askı çubukları */}
      <rect x={a.x + w * 0.12} y={hz} width={Math.max(1.5, s * 0.01)} height={a.y - hz} fill={fogc('#56606C', Z)} />
      <rect x={b.x - w * 0.12} y={hz} width={Math.max(1.5, s * 0.01)} height={a.y - hz} fill={fogc('#56606C', Z)} />
      {/* armatür gövdesi (3 ton) */}
      <rect x={a.x - 2} y={a.y - th * 0.9} width={w + 4} height={th * 0.9} rx={th * 0.3} fill={shade(housing, 0.2)} />
      <rect x={a.x} y={a.y - 1} width={w} height={th * 1.3} rx={th * 0.5} fill={housing} />
      {/* tüp */}
      <rect x={a.x + w * 0.03} y={a.y + th * 0.15} width={w * 0.94} height={th * 0.9} rx={th * 0.45} fill={mixHex('#5E6B78', C.tube, on)} />
      {dead ? <rect x={a.x + w * 0.03} y={a.y + th * 0.15} width={w * 0.09} height={th * 0.9} rx={th * 0.45} fill="#4C5560" opacity={0.85} /> : null}
      <ellipse cx={(a.x + b.x) / 2} cy={a.y + th * 0.6} rx={w * 0.75} ry={s * 0.32} fill={url('coolGlow')} opacity={0.75 * g * on} style={{mixBlendMode: 'screen'}} />
    </g>
  );
};

const Sprinkler: React.FC<{Z: number; fogc: Fogc}> = ({Z, fogc}) => {
  const Y = 2.5;
  const c = fogc('#A8443A', Z);
  const heads = [-3.4, -1.0, 1.6, 4.4];
  return (
    <g>
      <path d={qp([LEFT_X, Y + 0.035, Z], [12, Y + 0.035, Z], [12, Y - 0.035, Z], [LEFT_X, Y - 0.035, Z])} fill={c} />
      <path d={qp([LEFT_X, Y + 0.035, Z], [12, Y + 0.035, Z], [12, Y + 0.015, Z], [LEFT_X, Y + 0.015, Z])} fill={tint(c, 0.25)} />
      {heads.map((X, i) => {
        const p = P(X, Y - 0.035, Z);
        const s = F / Z;
        return (
          <g key={i}>
            <rect x={p.x - s * 0.012} y={p.y} width={s * 0.024} height={s * 0.06} fill={fogc('#B9A26A', Z)} />
            <ellipse cx={p.x} cy={p.y + s * 0.07} rx={s * 0.035} ry={s * 0.01} fill={fogc('#C9B47A', Z)} />
          </g>
        );
      })}
    </g>
  );
};

/** Z yönünde tesisat: gri PVC atık su borusu (askılı) + kablo tavası (sol duvar dibinde) */
const Services: React.FC<{fogc: Fogc}> = ({fogc}) => {
  const pX = 1.15;
  const pY = 2.0;
  const pr = 0.08;
  const z0 = 1.0;
  const z1 = BACK_Z;
  const pipe = '#8E99A4';
  const segs = [
    [z0, 4.0],
    [4.0, 9.2],
    [9.2, z1],
  ];
  return (
    <g>
      {/* boru: alt (gölge), orta, üst (ışık) şeritleri */}
      {segs.map(([a, b], i) => {
        const zm = (a + b) / 2;
        return (
          <g key={i}>
            <path d={qp([pX - pr, pY, a], [pX - pr, pY, b], [pX, pY - pr, b], [pX, pY - pr, a])} fill={fogc(tint(pipe, 0.1), zm)} />
            <path d={qp([pX, pY - pr, a], [pX, pY - pr, b], [pX + pr, pY, b], [pX + pr, pY, a])} fill={fogc(shade(pipe, 0.15), zm)} />
            <path d={qp([pX - pr * 0.7, pY - pr * 0.6, a], [pX - pr * 0.7, pY - pr * 0.6, b], [pX - pr * 0.3, pY - pr * 0.9, b], [pX - pr * 0.3, pY - pr * 0.9, a])} fill={fogc(tint(pipe, 0.35), zm)} opacity={0.8} />
          </g>
        );
      })}
      {/* boru askıları + muf */}
      {[2.2, 3.4, 5.6, 7.0, 8.3, 10.4].map((z, i) => (
        <g key={i}>
          <path d={qp([pX - 0.01, CEIL, z], [pX + 0.01, CEIL, z], [pX + 0.01, pY, z], [pX - 0.01, pY, z])} fill={fogc('#4A5360', z)} />
          <path d={qp([pX - pr - 0.01, pY + 0.01, z - 0.04], [pX + pr + 0.01, pY + 0.01, z - 0.04], [pX + pr + 0.01, pY - pr - 0.01, z + 0.04], [pX - pr - 0.01, pY - pr - 0.01, z + 0.04])} fill={fogc('#6C7783', z)} />
        </g>
      ))}
      {/* kablo tavası (sol duvar boyunca) */}
      {segs.map(([a, b], i) => {
        const zm = (a + b) / 2;
        const tX0 = -4.25;
        const tX1 = -3.95;
        const tY = 2.3;
        return (
          <g key={'t' + i}>
            <path d={qp([tX0, tY, a], [tX1, tY, a], [tX1, tY, b], [tX0, tY, b])} fill={fogc('#7E8A97', zm)} />
            <path d={qp([tX1, tY + 0.06, a], [tX1, tY + 0.06, b], [tX1, tY, b], [tX1, tY, a])} fill={fogc('#A4AFBA', zm)} />
            <path d={qp([tX0 + 0.05, tY + 0.002, a], [tX0 + 0.12, tY + 0.002, a], [tX0 + 0.12, tY + 0.002, b], [tX0 + 0.05, tY + 0.002, b])} fill={fogc('#2E3440', zm)} opacity={0.6} />
          </g>
        );
      })}
      {/* sarkan kablo */}
      {(() => {
        const a = P(-3.95, 2.3, 6.0);
        const b = P(-3.95, 2.3, 7.3);
        return <path d={`M${r1(a.x)} ${r1(a.y)}Q${r1((a.x + b.x) / 2)} ${r1(a.y + 70)} ${r1(b.x)} ${r1(b.y)}`} fill="none" stroke={fogc('#2B303A', 6.6)} strokeWidth={3} />;
      })()}
    </g>
  );
};

/** Otopark havalandırma jet fanı (eksen koridor boyunca, kameraya dönük; pervane döner) */
const JetFan: React.FC<{frame: number; seed: number; T: TimeLook}> = ({frame, seed, T}) => {
  const f = P(FAN.X, FAN.Y, FAN.Z0);
  const b = P(FAN.X, FAN.Y, FAN.Z1);
  const rf = (FAN.R * F) / FAN.Z0;
  const rb = (FAN.R * F) / FAN.Z1;
  // iki daireye teğet gövde (yaklaşık: dik doğrultuda ofset)
  const ang = Math.atan2(b.y - f.y, b.x - f.x);
  const nx = -Math.sin(ang);
  const ny = Math.cos(ang);
  const body = `M${r1(f.x + nx * rf)} ${r1(f.y + ny * rf)}L${r1(b.x + nx * rb)} ${r1(b.y + ny * rb)}A${r1(rb)} ${r1(rb)} 0 0 1 ${r1(b.x - nx * rb)} ${r1(b.y - ny * rb)}L${r1(f.x - nx * rf)} ${r1(f.y - ny * rf)}Z`;
  const hz = (z: number) => P(FAN.X, CEIL, z).y;
  const rot = (frame * 9 + seed * 40) % 360;
  const metal = '#8C97A3';
  return (
    <g>
      {[FAN.Z0 + 0.15, FAN.Z1 - 0.1].map((z, i) => {
        const p = P(FAN.X, FAN.Y + FAN.R, z);
        const s = F / z;
        return <rect key={i} x={p.x - s * 0.02} y={hz(z)} width={s * 0.04} height={p.y - hz(z)} fill="#3E4652" />;
      })}
      <path d={body} fill={shade(metal, 0.12)} />
      <path d={`M${r1(f.x - nx * rf * 0.55)} ${r1(f.y - ny * rf * 0.55)}L${r1(b.x - nx * rb * 0.55)} ${r1(b.y - ny * rb * 0.55)}`} stroke={tint(metal, 0.3)} strokeWidth={rb * 0.12} opacity={0.6} />
      <circle cx={f.x} cy={f.y} r={rf * 1.06} fill={metal} />
      <circle cx={f.x} cy={f.y} r={rf * 1.06} fill="none" stroke={tint(metal, 0.25)} strokeWidth={rf * 0.05} strokeDasharray={`${r1(rf * 1.6)} ${r1(rf * 5)}`} transform={`rotate(-150 ${r1(f.x)} ${r1(f.y)})`} />
      <circle cx={f.x} cy={f.y} r={rf * 0.92} fill={shade(C.slab, 0.25)} />
      <g transform={`translate(${r1(f.x)} ${r1(f.y)}) rotate(${r1(rot)})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={`M0 0 C ${r1(rf * 0.25)} ${r1(-rf * 0.2)}, ${r1(rf * 0.7)} ${r1(-rf * 0.35)}, ${r1(rf * 0.82)} ${r1(-rf * 0.08)} C ${r1(rf * 0.6)} ${r1(rf * 0.12)}, ${r1(rf * 0.2)} ${r1(rf * 0.1)}, 0 0Z`} fill="#4D5664" transform={`rotate(${a})`} />
        ))}
        <circle r={rf * 0.16} fill="#6B7583" />
      </g>
      {/* ızgara */}
      {[-0.6, -0.3, 0, 0.3, 0.6].map((k) => (
        <rect key={k} x={f.x + k * rf - rf * 0.012} y={f.y - rf * 0.92 * Math.sqrt(1 - k * k)} width={rf * 0.024} height={rf * 1.84 * Math.sqrt(1 - k * k)} fill="#9AA4AE" opacity={0.3} />
      ))}
      <circle cx={f.x} cy={f.y} r={rf * 0.92} fill="none" stroke={tint(metal, 0.1)} strokeWidth={rf * 0.03} />
      <path d={`M${r1(f.x - rf * 0.75)} ${r1(f.y + rf * 0.62)}A${r1(rf)} ${r1(rf)} 0 0 0 ${r1(f.x + rf * 0.75)} ${r1(f.y + rf * 0.62)}`} fill="none" stroke="#C9E6F2" strokeWidth={rf * 0.05} opacity={0.35} />
      {/* orta derinlik: atmosfer sisi */}
      <path d={body} fill={T.fog} opacity={0.25} />
      <circle cx={f.x} cy={f.y} r={rf * 1.06} fill={T.fog} opacity={0.25} />
    </g>
  );
};

const Clutter: React.FC<{fogc: Fogc}> = ({fogc}) => {
  const Z = 7.6;
  const tyre = fogc('#2A2F38', Z);
  const box = fogc('#9C7A55', Z);
  return (
    <g>
      {/* lastik yığını (yatık, üst üste) */}
      <g transform={planeT(-4.0, 0, Z)}>
        <ellipse cx={0} cy={3} rx={46} ry={8} fill="#0C1018" opacity={0.45} />
        {[0, 1, 2].map((i) => {
          const y = -20 * (i + 1);
          const dx = (i === 1 ? 3 : i === 2 ? -2 : 0);
          return (
            <g key={i} transform={`translate(${dx} 0)`}>
              <path d={`M-34 ${y + 6} L-34 ${y + 16} Q-34 ${y + 24} 0 ${y + 24} Q34 ${y + 24} 34 ${y + 16} L34 ${y + 6}Z`} fill={tyre} />
              <path d={`M-34 ${y + 12} Q-34 ${y + 20} 0 ${y + 20} Q34 ${y + 20} 34 ${y + 12}`} fill="none" stroke={shade(tyre, 0.35)} strokeWidth={2} />
              <path d={`M24 ${y + 8} L24 ${y + 21}`} stroke={tint(tyre, 0.25)} strokeWidth={3} opacity={0.6} />
              <ellipse cx={0} cy={y + 6} rx={34} ry={8} fill={tint(tyre, 0.14)} />
              <ellipse cx={0} cy={y + 6} rx={17} ry={4} fill={shade(tyre, 0.4)} />
            </g>
          );
        })}
      </g>
      {/* koli kutular */}
      <g transform={planeT(-3.6, 0, Z + 0.4)}>
        <rect x={0} y={-48} width={56} height={48} fill={box} />
        <rect x={0} y={-48} width={56} height={8} fill={tint(box, 0.2)} />
        <rect x={38} y={-48} width={18} height={48} fill={shade(box, 0.18)} />
        <rect x={22} y={-48} width={8} height={30} fill={tint(box, 0.35)} opacity={0.6} />
        <rect x={8} y={-86} width={40} height={38} fill={tint(box, 0.06)} />
        <rect x={8} y={-86} width={40} height={6} fill={tint(box, 0.25)} />
        <rect x={34} y={-86} width={14} height={38} fill={shade(box, 0.15)} />
      </g>
    </g>
  );
};

const Car: React.FC<{fogc: Fogc; T: TimeLook}> = ({fogc}) => {
  const Z = 7.4;
  const body = fogc(C.car, Z);
  const dark = shade(body, 0.3);
  const glass = fogc('#1D2635', Z);
  const sX = 1.35;
  return (
    <g>
      {/* yan yüz (koridora bakan) */}
      <path d={qp([sX, 0.32, Z], [sX, 0.32, 11.1], [sX, 0.95, 11.1], [sX, 0.98, Z])} fill={shade(body, 0.12)} />
      <path d={qp([sX + 0.08, 0.98, Z + 0.25], [sX + 0.12, 0.98, 10.4], [sX + 0.18, 1.38, 10.0], [sX + 0.16, 1.42, Z + 0.6])} fill={glass} />
      <path d={qp([sX + 0.1, 1.0, 9.0], [sX + 0.1, 1.0, 9.08], [sX + 0.14, 1.4, 9.08], [sX + 0.14, 1.4, 9.0])} fill={shade(body, 0.2)} />
      {[8.0, 10.3].map((z, i) => {
        const c = P(sX, 0.3, z);
        const s = F / z;
        return <ellipse key={i} cx={c.x} cy={c.y} rx={s * 0.12} ry={s * 0.3} fill="#141820" />;
      })}
      {/* arka yüz */}
      <g transform={planeT(2.25, 0, Z)}>
        <ellipse cx={0} cy={2} rx={110} ry={9} fill="#0A0D14" opacity={0.6} />
        <rect x={-84} y={-34} width={24} height={34} rx={5} fill="#12161E" />
        <rect x={60} y={-34} width={24} height={34} rx={5} fill="#12161E" />
        <path d="M-90 -34 L-90 -88 Q-90 -98 -80 -100 L80 -100 Q90 -98 90 -88 L90 -34 Q90 -26 82 -26 L-82 -26 Q-90 -26 -90 -34Z" fill={body} />
        <path d="M-90 -60 L90 -60 L90 -34 Q90 -26 82 -26 L-82 -26 Q-90 -26 -90 -34Z" fill={shade(body, 0.12)} />
        <path d="M-88 -92 Q-88 -99 -80 -100 L80 -100 Q88 -99 88 -92 L88 -88 L-88 -88Z" fill={tint(body, 0.18)} />
        {/* arka cam */}
        <path d="M-70 -100 L-58 -140 Q-56 -145 -50 -145 L50 -145 Q56 -145 58 -140 L70 -100Z" fill={glass} />
        <path d="M-54 -143 L54 -143 L56 -138 L-56 -138Z" fill={tint(body, 0.1)} opacity={0.6} />
        <path d="M-40 -104 L-22 -136 L-10 -136 L-28 -104Z" fill="#CFE8F5" opacity={0.18} />
        <path d="M14 -104 L26 -136 L32 -136 L20 -104Z" fill="#CFE8F5" opacity={0.12} />
        {/* stop lambaları */}
        <path d="M-88 -90 L-62 -90 L-62 -74 Q-62 -70 -66 -70 L-88 -70Z" fill="#7A2630" />
        <path d="M88 -90 L62 -90 L62 -74 Q62 -70 66 -70 L88 -70Z" fill="#7A2630" />
        <rect x={-86} y={-88} width={22} height={4} fill="#C0545A" opacity={0.6} />
        <rect x={64} y={-88} width={22} height={4} fill="#C0545A" opacity={0.6} />
        {/* plaka (boş) */}
        <rect x={-28} y={-58} width={56} height={14} rx={1.5} fill={fogc('#D9DEE4', Z)} />
        <rect x={-28} y={-58} width={7} height={14} rx={1.5} fill={fogc('#2D4F9A', Z)} />
        {/* tampon */}
        <rect x={-90} y={-40} width={180} height={8} rx={3} fill={dark} />
        <rect x={-30} y={-96} width={60} height={4} rx={2} fill={shade(body, 0.2)} />
        {/* toz */}
        <rect x={-90} y={-100} width={180} height={74} fill="#C8B9A0" opacity={0.06} />
      </g>
    </g>
  );
};

const WorkLamp: React.FC<{lamp: number; url: (n: string) => string}> = ({lamp, url}) => {
  const metal = '#3B4350';
  const yel = '#E3A93A';
  const head = P(LAMP.X, LAMP.Y, LAMP.Z);
  return (
    <g>
      <ellipse cx={head.x - 110} cy={head.y - 8} rx={190} ry={160} fill={url('lampHalo')} opacity={0.45 * lamp} style={{mixBlendMode: 'screen'}} />
      <g transform={planeT(LAMP.X, 0, LAMP.Z)}>
        <ellipse cx={0} cy={3} rx={58} ry={7} fill="#090C12" opacity={0.45} />
        {/* tripod */}
        <path d="M-1 -70 L-48 0 L-42 0 L1 -64Z" fill={metal} />
        <path d="M1 -70 L46 0 L52 0 L3 -64Z" fill={shade(metal, 0.2)} />
        <path d="M0 -70 L10 4 L15 4 L3 -70Z" fill={tint(metal, 0.12)} />
        <rect x={-2.5} y={-152} width={5} height={88} fill={tint(metal, 0.1)} />
        <rect x={-4} y={-74} width={8} height={10} rx={2} fill={shade(metal, 0.2)} />
        {/* boyunduruk + kafa (sola bakar) */}
        <path d="M-2 -150 L-14 -150 L-14 -170 L-10 -170 L-10 -154 L-2 -154Z" fill={metal} />
        <g transform="translate(-10 -162) rotate(-8)">
          <rect x={-6} y={-16} width={30} height={32} rx={4} fill={yel} />
          <rect x={-6} y={-16} width={30} height={7} rx={3} fill={tint(yel, 0.3)} />
          <rect x={14} y={-16} width={10} height={32} rx={3} fill={shade(yel, 0.2)} />
          {[0, 5, 10, 15].map((x) => (
            <rect key={x} x={x - 2} y={-12} width={2} height={24} fill={shade(yel, 0.35)} opacity={0.8} />
          ))}
          <rect x={-10} y={-17} width={6} height={34} rx={2} fill="#FFF3D6" />
        </g>
        {/* kablo */}
        <path d="M2 -66 C8 -40 30 -8 70 -2 C120 4 170 0 260 6" fill="none" stroke="#1C2028" strokeWidth={3} />
      </g>
      {/* lens önünde küçük parlama (kafa net kalsın diye yalnız lens tarafında) */}
      <ellipse cx={head.x - 70} cy={head.y - 6} rx={40} ry={66} fill={url('lampHalo')} opacity={0.75 * lamp} style={{mixBlendMode: 'screen'}} />
    </g>
  );
};

/** Çatlak: malzemenin kendi renginde koyu yarık + hafif ofsetli açık dudak; ortası kalın, uçları ince; isteğe bağlı pas sızıntısı. */
const CrackPair: React.FC<{x0: number; y0: number; x1: number; y1: number; sd: number; amp?: number; step?: number; w: number; base: string; hl?: number; rust?: number; rustUrl?: string}> = ({x0, y0, x1, y1, sd, amp = 1, step = 3, w, base, hl = 0.6, rust = 0, rustUrl}) => {
  const pts = crackPts(x0, y0, x1, y1, sd, amp, step);
  const n = pts.length;
  const mid = pts.slice(Math.floor(n * 0.22), Math.ceil(n * 0.78) + 1);
  const dark = shade(base, 0.45);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {rust > 0 && rustUrl
        ? [0.3, 0.62].map((t, i) => {
            const p = pts[Math.min(n - 1, Math.round(t * (n - 1)))];
            return <path key={i} d={taperStreak(p.x, p.y, w * 3.2, w * (10 + 8 * i), sd + i)} fill={rustUrl} stroke="none" opacity={0.55 * rust} />;
          })
        : null}
      <path d={polyD(pts)} stroke={tint(base, 0.3)} strokeWidth={w * 0.45} opacity={0.5} transform={`translate(${hl} ${r3(hl * 0.35)})`} />
      <path d={polyD(pts)} stroke={dark} strokeWidth={w * 0.5} opacity={0.75} />
      {mid.length > 1 ? <path d={polyD(mid)} stroke={dark} strokeWidth={w} opacity={0.75} /> : null}
    </g>
  );
};

// ───────────────────────── kahraman kolon + hasar ─────────────────────────
/** Kırık beton kenarı: köşeli, düzensiz kapalı çokgen (yerel birim) */
const jagged = (cx: number, cy: number, rx: number, ry: number, sd: number, n = 22, jag = 0.22) =>
  'M' +
  Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 - jag + jag * 2 * hash(i + 3, sd) - (i % 2 ? jag * 0.6 : 0);
    return `${r1(cx + Math.cos(a) * rx * k)} ${r1(cy + Math.sin(a) * ry * k)}`;
  }).join('L') +
  'Z';

const HeroColumn: React.FC<{d: number; ins: number; lamp: number; id: (n: string) => string; url: (n: string) => string; frame: number}> = ({d, lamp, id, url}) => {
  const W = 60;
  const H = 215;
  const sStain = ramp(d, 0.02, 0.45);
  const sCrack = ramp(d, 0.2, 0.55);
  const sSpall = ramp(d, 0.5, 0.82);
  const sLoss = ramp(d, 0.75, 1);
  const sBeam = ramp(d, 0.15, 0.6);
  const c = C.col;
  const side = qp([HERO.X1, BEAM_BOT, HERO.Z0], [HERO.X1, BEAM_BOT, HERO.Z1], [HERO.X1, 0, HERO.Z1], [HERO.X1, 0, HERO.Z0]);
  const sh = [P(HERO.X0, 0, HERO.Z0), P(HERO.X1, 0, HERO.Z1), P(HERO.X1 - 2.6, 0, HERO.Z1 + 0.55), P(HERO.X0 - 2.4, 0, HERO.Z0 + 0.4)];
  const cx = DMG.x + 1;
  const cy = DMG.y;
  const ss = 0.4 + 0.6 * sSpall; // kabuk atma büyür
  const SP: [number, number][] = [
    [48, 57], [52, 54.5], [55, 56.5], [58, 55], [62, 58], [62, 129], [58.5, 127], [55, 131], [51, 127.5], [47.5, 123], [43, 119.5], [40, 112], [40.5, 104], [37.5, 97], [39, 89], [37.5, 81], [41, 74], [43, 67], [45.5, 62],
  ];
  const ox = 50;
  const oy = 92;
  const toD = (k: number, dy: number) => 'M' + SP.map(([x, y]) => `${r1(ox + (x - ox) * ss * k)} ${r1(oy + (y - oy) * ss * k + dy)}`).join('L') + 'Z';
  const rimD = toD(1, 0);
  const innerD = toD(0.84, 1);
  const barW = 1.5 * (1 - 0.4 * sLoss); // yarı genişlik (cm), kesit kaybıyla incelir
  const barX = 54;
  const by0 = oy - 40 * ss;
  const by1 = oy + 40 * ss;
  const stY = [oy - 22 * ss, oy + 3 * ss, oy + 28 * ss]; // etriyeler ~25 cm arayla
  const spallOp = ramp(d, 0.5, 0.56);
  // pas akıntıları: [x, başlangıç y, genişlik, uzunluk]
  const streaks: [number, number, number, number][] = [
    [54, 30, 3.2, 30],
    [55.5, 40, 2, 22],
    [53, oy + 38 * ss, 5.5, 58],
    [57, oy + 36 * ss, 2.6, 44],
    [48.5, oy + 31 * ss, 2.2, 32],
    [30, 56, 2.4, 34],
    [30.5, 92, 3, 50],
    [29, 120, 1.6, 26],
    [42, 47, 1.8, 16],
    [6, 78, 1.8, 22],
  ];
  return (
    <g>
      <path d={'M' + sh.map((p) => `${r1(p.x)} ${r1(p.y)}`).join('L') + 'Z'} fill="#0B0F18" opacity={0.42 * lamp} filter={url('soft')} />
      <ellipse cx={(heroTL.x + heroBR.x) / 2} cy={heroBR.y + 4} rx={170} ry={16} fill="#0A0E16" opacity={0.45} filter={url('soft3')} />
      <path d={side} fill={tint(c, 0.12)} />
      <path d={side} fill={C.warm} opacity={0.22 * lamp} />
      <path d={qp([HERO.X1, 0.43, HERO.Z0], [HERO.X1, 0.43, HERO.Z1], [HERO.X1, 0, HERO.Z1], [HERO.X1, 0, HERO.Z0])} fill={shade('#C99A35', 0.05)} />
      <g transform={planeT(HERO.X0, BEAM_BOT, HERO.Z0)}>
        <defs>
          <clipPath id={id('face')}>
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
          <clipPath id={id('crater')}>
            <path d={innerD} />
          </clipPath>
        </defs>
        <g clipPath={url('face')}>
          <rect x={0} y={0} width={W} height={H} fill={url('heroFace')} />
          {/* geniş ölçekli beton benekleri (düz kart gibi okunmasın) */}
          <g opacity={0.14} filter={url('stainBlur')}>
            {Array.from({length: 8}, (_, i) => (
              <path key={i} d={blob(6 + hash(i, 61) * 48, 10 + hash(i, 62) * 150, 6 + hash(i, 63) * 9, 9 + hash(i, 64) * 16, i + 40, 10, 0.35)} fill={i % 2 ? tint(c, 0.06) : shade(c, 0.08)} />
            ))}
          </g>
          {/* kalıp derzleri + hava boşlukları */}
          {[55, 110].map((y) => (
            <rect key={y} x={0} y={y} width={W} height={0.5} fill={shade(c, 0.25)} opacity={0.45} />
          ))}
          {Array.from({length: 18}, (_, i) => (
            <ellipse key={i} cx={3 + hash(i, 1) * 54} cy={6 + hash(i, 2) * 160} rx={0.6} ry={0.45} fill={shade(c, 0.35)} opacity={0.55} />
          ))}
          {/* döşeme–kiriş birleşiminden sızan nem */}
          <path d={blob(24, 1, 30, 9, 6.6, 12, 0.3)} fill="#3C4A52" opacity={0.12 + 0.1 * sStain} filter={url('stainBlur')} />
          {[6, 17, 36].map((x, i) => (
            <path key={i} d={streak(x, 6, 2 + i * 0.6, 12 + i * 6, i + 2)} fill={url('dampStreak')} opacity={0.3} filter={url('stainBlur')} />
          ))}
          {/* sarı-siyah tampon boyası (0–0.43 m) */}
          <rect x={0} y={172} width={W} height={43} fill="#262B33" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${-16 + i * 18} 215 L${-16 + i * 18 + 43} 172 L${-7 + i * 18 + 43} 172 L${-7 + i * 18} 215Z`} fill="#C99A35" />
          ))}
          <rect x={0} y={170.8} width={W} height={1.2} fill="#1C2028" />
          <rect x={0} y={172} width={W} height={3} fill="#FFFFFF" opacity={0.07} />
          <rect x={0} y={205} width={W} height={10} fill="#0E1219" opacity={0.35} />
          {Array.from({length: 6}, (_, i) => (
            <rect key={i} x={4 + i * 9.5} y={175 + hash(i, 9) * 26} width={2 + hash(i, 4) * 3} height={1} fill={shade(c, 0.05)} opacity={0.6} />
          ))}
          {/* 3 ton: AO + düşey ışık düşümü + lamba tarafı sıcak kenar */}
          <rect x={0} y={0} width={W} height={172} fill={url('heroFall')} />
          <rect x={0} y={0} width={W} height={H} fill={url('heroAO')} />
          <rect x={0} y={0} width={W} height={H} fill={url('warmEdge')} opacity={0.55 * lamp} />

          {/* ── pas lekeleri: donatı hatları boyunca, çatlaklardan aşağı akar ── */}
          <g opacity={sStain} filter={url('stainBlur')}>
            <path d={blob(cx, cy, 15 + 6 * sStain, 30 + 10 * sStain, 8.1, 14, 0.25)} fill={C.rust} opacity={0.16} />
            <path d={blob(barX, 52, 2.4, 22, 1.7, 10, 0.3)} fill={C.rust} opacity={0.22} />
            <path d={blob(30, 82, 2.2, 32, 1.1, 10, 0.35)} fill={C.rust} opacity={0.16} />
            {streaks.map(([x, y, w, L], i) => {
              const LL = L * (0.4 + 0.6 * sStain);
              const tipX = x + Math.sin(0.85 * 5.5 + i * 7) * w * 1.6 * 0.22 * 0.85 + (hash(i, 3) - 0.5) * w * 1.6 * 0.3 * 0.85;
              return (
                <g key={i}>
                  <path d={taperStreak(x, y, w * 1.6, LL, i)} fill={url('rustRun')} opacity={0.75} />
                  <path d={taperStreak(x, y, w * 0.6, LL * 0.7, i + 0.5)} fill={url('rustRun')} opacity={0.55} />
                  <ellipse cx={x} cy={y + 0.4} rx={w * 0.55} ry={w * 0.3} fill={C.rustDark} opacity={0.4} />
                  {i % 3 === 0 ? <ellipse cx={tipX} cy={y + LL * 0.82} rx={w * 0.22} ry={w * 0.32} fill={C.rustDark} opacity={0.3} /> : null}
                </g>
              );
            })}
          </g>
          {/* kirişteki hasardan köşe donatısı hattına inen pas izi (süreklilik) */}
          <path d={taperStreak(55.5, 0, 3.2, 26 * sBeam, 9)} fill={url('rustRun')} opacity={0.7 * sBeam} filter={url('stainBlur')} />
          {/* ── çatlaklar: donatıya paralel (düşey) + etriye boyunca (yatay) ── */}
          {sCrack > 0 ? (
            <g opacity={Math.min(1, sCrack * 1.6)}>
              <CrackPair x0={54} y0={24} x1={54.5} y1={24 + 40 * (0.3 + 0.7 * sCrack)} sd={1} amp={0.45} step={2.2} w={0.42 + 0.3 * sCrack} base={c} rust={sCrack} rustUrl={url('rustRun')} />
              <CrackPair x0={54} y0={oy + 38 * ss} x1={53.5} y1={oy + 38 * ss + 34 * sCrack} sd={2} amp={0.4} step={2.2} w={0.4 + 0.28 * sCrack} base={c} rust={sCrack} rustUrl={url('rustRun')} />
              <CrackPair x0={30} y0={56} x1={30.5} y1={56 + 76 * sCrack} sd={3} amp={0.4} step={2.2} w={0.38 + 0.26 * sCrack} base={c} rust={sCrack * 0.8} rustUrl={url('rustRun')} />
              {/* etriye hizasında kısa yatay çatlak — düşey çatlaklara değmez */}
              <CrackPair x0={51.2} y0={45.6} x1={51.2 - 15 * sCrack} y1={45.2} sd={4} amp={0.3} step={2.2} w={0.22 + 0.12 * sCrack} base={tint(c, 0.12)} rust={sCrack * 0.5} rustUrl={url('rustRun')} />
            </g>
          ) : null}
          {/* ── kabuk atma: paspayı dökülmüş, boyuna donatı + etriyeler açıkta ── */}
          {sSpall > 0 ? (
            <g opacity={spallOp}>
              {/* kırık yüzey (taze beton, biraz açık) */}
              <path d={rimD} fill="#6E7680" />
              <path d={rimD} fill={C.rust} opacity={0.14} />
              <path d={innerD} fill="#575D66" />
              <g clipPath={url('crater')}>
                {/* agrega: köşeli, kraterle aynı ton ailesinde */}
                {Array.from({length: 14}, (_, i) => {
                  const a = hash(i, 11) * Math.PI * 2;
                  const rr = Math.sqrt(hash(i, 12));
                  const agg = '#575D66';
                  return (
                    <path
                      key={i}
                      d={jagged(cx + Math.cos(a) * rr * 11 * ss, cy + Math.sin(a) * rr * 25 * ss, 1.0 + hash(i, 13) * 1.3, 0.8 + hash(i, 14) * 0.9, i + 5, 6, 0.28)}
                      fill={[tint(agg, 0.12), shade(agg, 0.1), tint(agg, 0.06), mixHex(agg, '#7A6A58', 0.25)][i % 4]}
                    />
                  );
                })}
                {/* krater duvarı: üst ve sol iç kenar koyu (ışık yukarı-sağdan) */}
                <path d={jagged(ox + 2, oy - 30 * ss, 14 * ss, 8 * ss, 7.7, 16, 0.2)} fill="#2C3037" opacity={0.75} />
                <path d={toD(0.84, 1)} fill="none" stroke="#262A31" strokeWidth={2.2} opacity={0.45} transform="translate(0.9 0.9)" />
                <rect x={ox - 14 * ss} y={by0} width={4} height={by1 - by0} fill="#30343B" opacity={0.4} />
                {/* donatı çevresi pas halesi */}
                <rect x={barX - 4.5} y={by0} width={9} height={by1 - by0} rx={4} fill={C.rust} opacity={0.5} />
                {/* boyuna donatı (nervürlü, kesit kayıplı) */}
                <path
                  d={`M${r1(barX - barW)} ${r1(by0)}${Array.from({length: 12}, (_, i) => {
                    const y = by0 + ((i + 1) / 12) * (by1 - by0);
                    const bite = (hash(i, 21) > 0.5 ? 0.85 : 0.15) * sLoss * barW;
                    return `L${r1(barX - barW + bite)} ${r1(y)}`;
                  }).join('')}L${r1(barX + barW)} ${r1(by1)}${Array.from({length: 12}, (_, i) => {
                    const y = by1 - ((i + 1) / 12) * (by1 - by0);
                    const bite = (hash(i, 22) > 0.5 ? 0.75 : 0.1) * sLoss * barW;
                    return `L${r1(barX + barW - bite)} ${r1(y)}`;
                  }).join('')}Z`}
                  fill="#6E3518"
                />
                <rect x={barX - barW * 0.15} y={by0} width={barW * 0.55} height={by1 - by0} fill="#B9682F" opacity={0.8} />
                <rect x={barX - barW} y={by0} width={barW * 0.4} height={by1 - by0} fill="#3E1C0B" opacity={0.6} />
                {Array.from({length: 14}, (_, i) => (
                  <path key={i} d={`M${r1(barX - barW)} ${r1(by0 + 2 + i * ((by1 - by0 - 4) / 14))} l${r1(barW * 2)} -1.3`} stroke="#4A220E" strokeWidth={0.45} opacity={0.75} />
                ))}
                {/* etriyeler: donatının önünden geçer, köşede kıvrılır; ortadaki kesit kaybından kopmuş */}
                {stY.map((yy, i) => {
                  const sw = 0.85 * (1 - 0.35 * sLoss);
                  const broken = i === 1 && sLoss > 0.35;
                  const x0 = ox - 13 * ss;
                  return (
                    <g key={i}>
                      {broken ? (
                        <>
                          <rect x={x0} y={yy - sw} width={barX - 5 - x0} height={sw * 2} rx={sw} fill="#7E3F1D" />
                          <rect x={barX + 1.5} y={yy - sw * 0.6} width={8} height={sw * 1.2} rx={sw} fill="#7E3F1D" />
                          <ellipse cx={barX - 2} cy={yy + 0.8} rx={1.4} ry={0.8} fill="#C27A3A" opacity={0.85} />
                        </>
                      ) : (
                        <rect x={x0} y={yy - sw} width={62 - x0} height={sw * 2} rx={sw} fill="#7E3F1D" />
                      )}
                      <rect x={x0 + 1} y={yy - sw * 0.75} width={62 - x0} height={sw * 0.55} fill="#C47A3C" opacity={0.7} />
                    </g>
                  );
                })}
                {/* pas pulları */}
                {Array.from({length: 9}, (_, i) => (
                  <path key={i} d={blob(barX - 5 + hash(i, 31) * 10, by0 + 4 + hash(i, 32) * (by1 - by0 - 8), 1.1, 0.8, i, 6, 0.5)} fill={i % 2 ? '#C9803F' : '#5E2D12'} opacity={0.35 + 0.65 * sLoss} />
                ))}
              </g>
              {/* alt kırık dudak ışık alır, üst kenar gölgeli */}
              <path d={jagged(ox + 5, oy + 33.5 * ss, 6 * ss, 0.9, 9.3, 14, 0.3)} fill={tint(c, 0.3)} opacity={0.6} />
              <path d={jagged(ox + 1, oy + 30 * ss, 3 * ss, 0.7, 4.4, 8, 0.3)} fill={tint(c, 0.4)} opacity={0.55} />
              <path d={jagged(ox + 3, oy - 35.5 * ss, 9 * ss, 1.1, 3.9, 14, 0.3)} fill="#3A3F47" opacity={0.6} />
            </g>
          ) : null}
        </g>
      </g>
      {/* yan yüzde (köşenin arkası) kabuk atmanın devamı */}
      {sSpall > 0
        ? (() => {
            const a = P(HERO.X1, BEAM_BOT - (oy - 34 * ss) / 100, HERO.Z0);
            const b = P(HERO.X1, BEAM_BOT - (oy + 34 * ss) / 100, HERO.Z0);
            const a2 = P(HERO.X1, BEAM_BOT - (oy - 18 * ss) / 100, HERO.Z0 + 0.09);
            const b2 = P(HERO.X1, BEAM_BOT - (oy + 16 * ss) / 100, HERO.Z0 + 0.11);
            return (
              <g opacity={spallOp}>
                <path d={`M${r1(a.x)} ${r1(a.y)}L${r1(a2.x)} ${r1(a2.y)}L${r1(a2.x + 1)} ${r1((a2.y + b2.y) / 2)}L${r1(b2.x)} ${r1(b2.y)}L${r1(b.x)} ${r1(b.y)}Z`} fill="#5D636C" />
                <path d={`M${r1(a.x + 1)} ${r1(a.y + 8)}L${r1(a2.x - 4)} ${r1(a2.y + 10)}`} stroke="#7E3F1D" strokeWidth={3} />
                <path d={`M${r1(a.x + 1)} ${r1((a.y + b.y) / 2 + 4)}L${r1(a2.x - 4)} ${r1((a2.y + b2.y) / 2 + 2)}`} stroke="#7E3F1D" strokeWidth={3} />
              </g>
            );
          })()
        : null}
      {/* döküntü: yere düşen beton parçaları */}
      {sSpall > 0.2
        ? Array.from({length: 9}, (_, i) => {
            const X = -1.42 + hash(i, 41) * 0.5;
            const Z = 3.82 + hash(i, 42) * 0.2;
            const p = P(X, 0, Z);
            const s = (F / Z / 100) * (1.2 + hash(i, 43) * 2.4) * ramp(sSpall, 0.2, 1);
            const col = i % 3 === 0 ? '#9AA3AE' : i % 3 === 1 ? '#7E8792' : '#A8ADB2';
            return (
              <g key={i}>
                <ellipse cx={p.x} cy={p.y + 1} rx={s * 1.3} ry={s * 0.35} fill="#0B0F18" opacity={0.4} />
                <path d={jagged(p.x, p.y - s * 0.35, s, s * 0.6, i + 3, 7, 0.3)} fill={col} />
                <path d={jagged(p.x - s * 0.2, p.y - s * 0.6, s * 0.55, s * 0.22, i + 9, 6, 0.3)} fill={tint(col, 0.25)} />
              </g>
            );
          })
        : null}
    </g>
  );
};

const HeroBeamDamage: React.FC<{d: number; url: (n: string) => string}> = ({d, url}) => {
  const sStain = ramp(d, 0.1, 0.55);
  const sCrack = ramp(d, 0.25, 0.6);
  const sSpall = ramp(d, 0.6, 0.9);
  const sLoss = ramp(d, 0.8, 1);
  const c = C.beam;
  const cx = BEAM_DMG.x;
  const barY = 50.6; // alt donatı ekseni (paspayı ~4 cm)
  const Lh = 16 + 16 * sSpall; // mercek yarı boyu (d>0.8'de ~1.5x)
  const top = 55 - (5.5 + 2.5 * sSpall);
  // mercek biçimli kabuk atma: alt kenar boyunca uzanır, kenarı ısırır
  const lens = (k: number, dy: number) => {
    const n = 14;
    const up: string[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = cx - Lh * k + 2 * Lh * k * t;
      const y = 55 - (55 - top) * k * Math.pow(Math.sin(Math.PI * t), 0.9) + (hash(i, 51) - 0.5) * 1.8 * Math.sin(Math.PI * t) + dy;
      up.push(`${r1(x)} ${r1(y)}`);
    }
    const lo: string[] = [];
    for (let i = n - 1; i >= 1; i--) {
      const t = i / n;
      const x = cx - Lh * k + 2 * Lh * k * t;
      lo.push(`${r1(x)} ${r1(55.3 + 2.4 * k * Math.sin(Math.PI * t) + 0.9 * hash(i, 52))}`);
    }
    return 'M' + up.join('L') + 'L' + lo.join('L') + 'Z';
  };
  const stirX = [-12, 8, 28].filter((x) => Math.abs(x - cx) < Lh * 0.8);
  const crackL = 40 * sCrack;
  return (
    <g transform={planeT(beamO.X, beamO.Y, beamO.Z)}>
      <defs>
        <clipPath id={url('bcr').slice(5, -1)}>
          <path d={lens(0.84, 0.8)} />
        </clipPath>
      </defs>
      {/* birleşimden nem + beyaz çiçeklenme (kireç) */}
      {[-4, 18].map((x, i) => (
        <path key={i} d={taperStreak(x, 30 + i * 5, 1.4, 9 + i * 4, i + 3)} fill="#DDE5E8" opacity={0.12 * sStain} filter={url('stainBlur')} />
      ))}
      {/* alt donatı hattı boyunca pas bandı + kısa akıntılar */}
      <g opacity={sStain}>
        <path d={blob(cx, barY, 30 + 14 * sStain, 3.6, 3.3, 16, 0.25)} fill={C.rust} opacity={0.38} filter={url('stainBlur')} />
        {[-22, -14, -3, 15, 24, 33].map((x, i) => (
          <path key={i} d={taperStreak(cx + x, barY + 0.5, 2.2, 4.2 + hash(i, 5) * 1.5, i)} fill={url('rustRun')} opacity={0.7} />
        ))}
      </g>
      {/* donatıya paralel çatlaklar (kabuk atmanın iki ucundan ±40 cm) */}
      {sCrack > 0 ? (
        <g>
          <CrackPair x0={cx - Lh * 0.6} y0={barY - 0.3} x1={cx - Lh * 0.6 - crackL} y1={barY + 0.2} sd={7} amp={0.35} step={2.2} w={0.5} base={c} rust={sCrack * 0.6} rustUrl={url('rustRun')} />
          <CrackPair x0={cx + Lh * 0.6} y0={barY - 0.3} x1={cx + Lh * 0.6 + crackL} y1={barY - 0.1} sd={8} amp={0.35} step={2.2} w={0.5} base={c} rust={sCrack * 0.6} rustUrl={url('rustRun')} />
        </g>
      ) : null}
      {sSpall > 0 ? (
        <g opacity={ramp(d, 0.6, 0.66)}>
          <path d={lens(1, 0)} fill={shade(c, 0.04)} />
          <path d={lens(1, 0)} fill={C.rust} opacity={0.12} />
          <path d={lens(0.84, 0.8)} fill="#575D66" />
          <g clipPath={url('bcr')}>
            {Array.from({length: 9}, (_, i) => (
              <path key={i} d={jagged(cx - Lh * 0.7 + hash(i, 71) * Lh * 1.4, 49 + hash(i, 72) * 6, 0.9 + hash(i, 73), 0.6 + hash(i, 74) * 0.5, i + 20, 6, 0.28)} fill={[tint('#575D66', 0.1), shade('#575D66', 0.1), tint('#575D66', 0.05)][i % 3]} />
            ))}
            {/* üst krater duvarı gölgede */}
            <path d={lens(0.84, 0.8)} fill="none" stroke="#2A2E35" strokeWidth={2} opacity={0.55} transform="translate(0 1.1)" />
            {/* pas halesi + etriyeler + alt donatı */}
            <rect x={cx - Lh} y={barY - 2.4} width={Lh * 2} height={4.8} rx={2} fill={C.rust} opacity={0.45} />
            {stirX.map((x) => (
              <g key={x}>
                <rect x={x - 0.6} y={44} width={1.2} height={12} fill="#7E3F1D" />
                <rect x={x - 0.2} y={44} width={0.4} height={12} fill="#C47A3C" opacity={0.6} />
              </g>
            ))}
            <rect x={cx - Lh} y={barY - 1.25 * (1 - 0.35 * sLoss)} width={Lh * 2} height={2.5 * (1 - 0.35 * sLoss)} rx={1.1} fill="#6E3518" />
            <rect x={cx - Lh} y={barY - 0.9} width={Lh * 2} height={0.7} fill="#C27A3A" opacity={0.75} />
            {Array.from({length: Math.round(Lh / 1.6)}, (_, i) => (
              <path key={i} d={`M${r1(cx - Lh + 1 + i * 3.2)} ${r1(barY + 1.2)} l1 -2.4`} stroke="#4A220E" strokeWidth={0.35} />
            ))}
            {sLoss > 0
              ? Array.from({length: 6}, (_, i) => <path key={'f' + i} d={blob(cx - Lh * 0.6 + hash(i, 75) * Lh * 1.2, barY + (hash(i, 76) - 0.5) * 2, 0.9, 0.6, i, 6, 0.5)} fill={i % 2 ? '#C9803F' : '#5E2D12'} opacity={0.4 + 0.6 * sLoss} />)
              : null}
          </g>
          {/* üst kırık kenar: ince açık dudak (yüz tarafı) */}
          <path d={lens(1, 0).split('L').slice(0, 15).join('L')} fill="none" stroke={tint(c, 0.28)} strokeWidth={0.45} opacity={0.7} />
        </g>
      ) : null}
    </g>
  );
};

// ───────────────────────── ön katman ─────────────────────────
/** Fener: tutamak avuçta (el noktası), gövde işaret parmağı boyunca uzanıp onu örter; lens parmak ucunun önünde (px) */
const TORCH_LENS = 49;

const Front: React.FC<{
  id: (n: string) => string;
  url: (n: string) => string;
  frame: number;
  seed: number;
  g: number;
  lamp: number;
  ins: number;
  props: BasementProps;
  T: TimeLook;
  flick: number;
}> = ({id, url, frame, seed, g, lamp, ins, props, T, flick}) => {
  const lampP = P(LAMP.X, LAMP.Y, LAMP.Z);
  const hand = props.inspectFrom ?? BASEMENT.inspectBeam.from;
  const to = BASEMENT.inspectBeam.to;
  const ang = Math.atan2(to.y - hand.y, to.x - hand.x);
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const drawTorch = props.inspectTorch !== false;
  // fener ışığı lensten çıkar (fener çizilmiyorsa doğrudan verilen noktadan)
  const from = drawTorch ? {x: hand.x + ux * TORCH_LENS, y: hand.y + uy * TORCH_LENS} : hand;
  const nx = -uy;
  const ny = ux;
  const R = 95;
  const r0 = 6;
  const cone = `M${r1(from.x + nx * r0)} ${r1(from.y + ny * r0)}L${r1(to.x + nx * R)} ${r1(to.y + ny * R)}L${r1(to.x - nx * R)} ${r1(to.y - ny * R)}L${r1(from.x - nx * r0)} ${r1(from.y - ny * r0)}Z`;
  // lamba hüzmesi kolona doğru
  const lb0 = {x: lampP.x - 40, y0: lampP.y - 18, y1: lampP.y + 22};
  const lb1 = {x: heroBR.x + 10, y0: heroTL.y + 140, y1: heroBR.y - 40};
  const lb = `M${r1(lb0.x)} ${r1(lb0.y0)}L${r1(lb1.x)} ${r1(lb1.y0)}L${r1(lb1.x)} ${r1(lb1.y1)}L${r1(lb0.x)} ${r1(lb0.y1)}Z`;

  // ── toz zerreleri: yalnız ışık hacimlerinde (fener konisi, lamba hüzmesi, tüplerin altı) ──
  type Mote = {x: number; y: number; axis: number; warm: boolean; k: number};
  const motes: Mote[] = [];
  if (ins > 0) {
    for (let i = 0; i < 12; i++) {
      const t = 0.12 + 0.88 * hash(i, 101);
      const sv = hash(i, 102) * 2 - 1;
      const hw = (r0 + (R - r0) * t) * 0.85;
      motes.push({x: from.x + (to.x - from.x) * t + nx * hw * sv, y: from.y + (to.y - from.y) * t + ny * hw * sv, axis: (1 - Math.abs(sv)) * ins, warm: true, k: 1});
    }
  }
  if (lamp > 0.02) {
    for (let i = 0; i < 14; i++) {
      const t = hash(i, 111);
      const sv = hash(i, 112) * 2 - 1;
      const yc0 = lb0.y0 + (lb1.y0 - lb0.y0) * t;
      const yc1 = lb0.y1 + (lb1.y1 - lb0.y1) * t;
      motes.push({x: lb0.x + (lb1.x - lb0.x) * t, y: (yc0 + yc1) / 2 + ((yc1 - yc0) / 2) * sv, axis: (1 - Math.abs(sv) * 0.8) * lamp * (1 - 0.5 * t), warm: true, k: 1});
    }
  }
  const tubeVols = [...TUBES.filter((t) => t.Z < 9 && t.Z > 6), NEAR_TUBE];
  tubeVols.forEach((t, j) => {
    const top = P(t.X, TUBE_Y, t.Z);
    const bot = P(t.X, 0, t.Z);
    const half = (0.62 * F) / t.Z;
    const n = t.Z < 4 ? 10 : 6;
    const on = 'flick' in t && t.flick ? flick : 1;
    for (let i = 0; i < n; i++) {
      const v = 0.06 + 0.8 * hash(i, 121 + j);
      const u = hash(i, 122 + j) * 2 - 1;
      const hw = half * (1 + 0.5 * v);
      motes.push({x: top.x + u * hw, y: top.y + (bot.y - top.y) * v, axis: (1 - u * u) * (1 - 0.6 * v) * on, warm: false, k: t.Z < 4 ? 1 : 0.6});
    }
  });
  const moteEls = motes.map((m, i) => {
    const x = m.x + 22 * m.k * seeded(frame, i * 1.7 + seed, 0.5) + 10 * m.k * seeded(frame, i * 0.37 + seed + 3, 0.23);
    const y = m.y + 16 * m.k * seeded(frame, i * 2.3 + seed + 5, 0.4) - ((frame * 0.15 * (0.5 + hash(i, 3))) % 40) * m.k;
    const r = (0.8 + hash(i, 4) * 1.8) * (0.6 + 0.4 * m.k) * 1.4;
    const op = (0.08 + 0.22 * m.axis) * (0.65 + 0.35 * seeded(frame, i * 3.1 + seed, 0.9)) * g;
    return <circle key={i} cx={r1(x)} cy={r1(y)} r={r1(r)} fill={m.warm ? '#FFE2B0' : '#E4F3FF'} opacity={r3(Math.max(0, op))} filter={r > 2.6 ? url('mblur') : undefined} />;
  });
  // kameraya çok yakın, odak dışı iri zerreler (ön plan)
  const nearMotes = [0, 1, 2, 3].map((i) => {
    const x = 520 + hash(i, 131) * 1150 + 30 * seeded(frame, i * 2.1 + seed, 0.3);
    const y = 1260 + hash(i, 132) * 600 + 20 * seeded(frame, i * 1.3 + seed + 2, 0.25);
    return <circle key={'n' + i} cx={r1(x)} cy={r1(y)} r={8 + hash(i, 133) * 6} fill={i % 2 ? '#FFE6BE' : '#E4F3FF'} opacity={0.07 * g} filter={url('cblur')} />;
  });

  // yakın plan bulanık objeler
  const nfX0 = 0.95;
  const nfZ = 2.0;
  const nf = [P(nfX0, 2.6, nfZ), P(nfX0 + 0.6, 0, nfZ)];
  const nfW = nf[1].x - nf[0].x;
  const nfBand = (0.43 * F) / nfZ;
  const pa = P(FG_PIPE.X0, 0, FG_PIPE.Z);
  const pb = P(FG_PIPE.X1, 0, FG_PIPE.Z);
  const pw = pb.x - pa.x;
  const fixtureZ = 1.65;
  const fa = P(-1.7, 2.2, fixtureZ);
  const fb = P(-0.5, 2.2, fixtureZ);
  return (
    <g>
      <defs>
        <filter id={id('fblur')} x="-0.2" y="-0.2" width="1.4" height="1.4">
          <feGaussianBlur stdDeviation={14} />
        </filter>
        <filter id={id('cblur')} x="-0.2" y="-0.2" width="1.4" height="1.4">
          <feGaussianBlur stdDeviation={8} />
        </filter>
        <filter id={id('mblur')} x="-1" y="-1" width="3" height="3">
          <feGaussianBlur stdDeviation={1.2} />
        </filter>
        <linearGradient id={id('coneG')} gradientUnits="userSpaceOnUse" x1={from.x} y1={from.y} x2={to.x} y2={to.y}>
          <stop offset="0" stopColor="#FFF6E2" stopOpacity={0.7} />
          <stop offset="1" stopColor="#FFE9BE" stopOpacity={0.2} />
        </linearGradient>
        <linearGradient id={id('lampBeam')} gradientUnits="userSpaceOnUse" x1={lampP.x} y1={0} x2={heroBR.x} y2={0}>
          <stop offset="0" stopColor={C.warm} stopOpacity={0.4} />
          <stop offset="0.6" stopColor={C.warm} stopOpacity={0.12} />
          <stop offset="1" stopColor={C.warm} stopOpacity={0.05} />
        </linearGradient>
        <radialGradient id={id('nearGlow')}>
          <stop offset="0" stopColor={C.cool} stopOpacity={0.5} />
          <stop offset="1" stopColor={C.cool} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={id('lampHalo')}>
          <stop offset="0" stopColor={C.warmHot} stopOpacity={0.95} />
          <stop offset="0.2" stopColor={C.warm} stopOpacity={0.5} />
          <stop offset="1" stopColor={C.warm} stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={lb} fill={url('lampBeam')} opacity={lamp} filter={url('cblur')} style={{mixBlendMode: 'screen'}} />
      {ins > 0 ? <path d={cone} fill={url('coneG')} opacity={ins} filter={url('cblur')} style={{mixBlendMode: 'screen'}} /> : null}
      {ins > 0 && drawTorch ? (
        <g transform={`translate(${r1(hand.x)} ${r1(hand.y)}) rotate(${r1((ang * 180) / Math.PI)}) translate(0 -3)`}>
          <rect x={-14} y={-8} width={50} height={16} rx={5} fill="#2B313B" />
          <rect x={-14} y={-8} width={50} height={5} rx={3} fill="#59626F" />
          <rect x={-14} y={4} width={50} height={4} rx={2} fill="#1E232B" />
          <path d="M34 -8.5 L47 -12 L47 12 L34 8.5Z" fill="#3A424E" />
          <path d="M34 -8.5 L47 -12 L47 -7 L34 -4Z" fill="#5A6370" />
          <rect x={46} y={-12} width={3} height={24} rx={1.2} fill="#FFF6E0" />
          <rect x={18} y={-8.5} width={6} height={17} fill="#F2A93B" />
          {/* tutan parmaklar + başparmak */}
          {[-6, 0, 6].map((x) => (
            <ellipse key={x} cx={x} cy={7} rx={3.4} ry={3} fill="#B87D58" />
          ))}
          <ellipse cx={4} cy={-7.6} rx={7} ry={3.4} fill="#C98D66" />
          <ellipse cx={6} cy={-8.6} rx={3.6} ry={1.4} fill="#DDA27C" opacity={0.8} />
        </g>
      ) : null}
      {ins > 0 ? <circle cx={from.x} cy={from.y} r={9 + 6 * ins} fill="#FFF8EA" opacity={0.55 * ins} filter={url('cblur')} style={{mixBlendMode: 'screen'}} /> : null}
      {/* çalışma lambası: tripod + kafa + kablo (ön katman: arkadaki karakterlerin önünden geçer) */}
      <WorkLamp lamp={lamp} url={url} />
      <g style={{mixBlendMode: 'screen'}}>
        {moteEls}
        {nearMotes}
      </g>
      {/* yakın kolon (sağ kenar, bulanık): kolon dili + tampon boyası */}
      <g filter={url('fblur')}>
        <rect x={nf[0].x} y={nf[0].y} width={nfW} height={nf[1].y - nf[0].y} fill="#1A2130" />
        <rect x={nf[0].x} y={nf[0].y} width={nfW * 0.1} height={nf[1].y - nf[0].y} fill={mixHex('#1A2130', C.cool, 0.28)} />
        <rect x={nf[1].x - nfW * 0.05} y={nf[0].y} width={nfW * 0.05} height={nf[1].y - nf[0].y} fill={mixHex('#1A2130', C.warm, 0.22)} opacity={0.6 + 0.4 * lamp} />
        <rect x={nf[0].x} y={nf[1].y - nfBand} width={nfW} height={nfBand} fill="#14171D" />
        <svg x={nf[0].x} y={nf[1].y - nfBand} width={nfW} height={nfBand} viewBox={`0 0 ${r1(nfW)} ${r1(nfBand)}`} overflow="hidden">
          {[0, 1, 2, 3].map((i) => {
            const st = nfW * 0.3;
            const x0 = -nfBand + i * st * 1.9;
            return <path key={i} d={`M${r1(x0)} ${r1(nfBand)}L${r1(x0 + nfBand)} 0L${r1(x0 + nfBand + st)} 0L${r1(x0 + st)} ${r1(nfBand)}Z`} fill={shade(C.yellow, 0.55)} />;
          })}
        </svg>
      </g>
      {/* yakın düşey pis su borusu (sol kenar, bulanık) — ön plan derinlik düzlemi */}
      <g filter={url('fblur')}>
        <rect x={pa.x} y={-200} width={pw} height={2900} fill="#1A2130" />
        <rect x={pa.x + pw * 0.58} y={-200} width={pw * 0.12} height={2900} fill={mixHex('#1A2130', C.cool, 0.32)} />
        <rect x={pb.x - pw * 0.07} y={-200} width={pw * 0.07} height={2900} fill={mixHex('#1A2130', C.warm, 0.3)} opacity={0.5 + 0.5 * lamp} />
        {[640, 1720].map((y) => (
          <rect key={y} x={pa.x - pw * 0.08} y={y} width={pw * 1.16} height={pw * 0.5} rx={pw * 0.1} fill="#232B3B" />
        ))}
      </g>
      {/* yakın floresan armatür (üstte, bulanık) */}
      <g filter={url('fblur')}>
        <rect x={fa.x - 10} y={fa.y - 40} width={fb.x - fa.x + 20} height={40} rx={12} fill="#7C8794" />
        <rect x={fa.x} y={fa.y - 6} width={fb.x - fa.x} height={34} rx={14} fill="#EAF7FF" opacity={g * T.tubeK} />
        <rect x={(fa.x + fb.x) / 2 - 3} y={-200} width={6} height={fa.y - 40 + 200} fill="#4A5360" />
      </g>
      <ellipse cx={(fa.x + fb.x) / 2} cy={fa.y + 10} rx={800} ry={260} fill={url('nearGlow')} opacity={0.5 * g * T.tubeK} style={{mixBlendMode: 'screen'}} />
    </g>
  );
};

export default Basement;
