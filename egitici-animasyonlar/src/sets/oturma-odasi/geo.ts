// Oturma odası (Nermin'in evi) — geometri, perspektif ve renk yardımcıları.
// Sahne koordinatı 2400×2400. Kamera arka duvara dik bakar (tek kaçış noktası), göz yüksekliği ≈1.33 m.
import type {TimeOfDay} from '../contracts';
import {shade, tint} from '../../characters/shared';

export const W = 2400;
export const H = 2400;
/** ufuk çizgisi = kaçış noktası yüksekliği */
export const HZ = 1150;
export const VPX = 1200;
/** duvar–tavan çizgisi */
export const CEIL = 600;
/** duvar–zemin çizgisi (arka duvar düzleminde) */
export const BASE = 1700;
/** arka duvar düzleminde piksel/metre */
export const PXM = 415;
/** kameranın arka duvara uzaklığı (m) — düşük perspektif (animasyon arka planı gibi düz) */
export const DW = 7;

/** duvardan d metre önde duran düzlemin büyütme katsayısı */
export const sAt = (d: number) => DW / (DW - d);
/** arka duvar düzlemindeki (x,y) noktası d metre öne alındığında ekrandaki yeri */
export const P = (x: number, y: number, d: number) => ({x: VPX + (x - VPX) * sAt(d), y: HZ + (y - HZ) * sAt(d)});
export const px = (x: number, d: number) => VPX + (x - VPX) * sAt(d);
export const py = (y: number, d: number) => HZ + (y - HZ) * sAt(d);
/** duvar düzleminde yerden h metre yükseklik */
export const hY = (h: number) => BASE - h * PXM;
/** duvardan d metre öndeki zemin noktasının ekran y'si */
export const floorYAt = (d: number) => HZ + (BASE - HZ) * sAt(d);
/** ekrandaki zemin y'sinden duvara uzaklık (m) */
export const depthAtFloorY = (y: number) => DW * (1 - (BASE - HZ) / (y - HZ));

/** varsayılan durma çizgisi ve bu çizgideki karakter ölçeği */
export const FLOOR_Y = 1800;
/** 820 px × 0.97 ≈ 795 px; y=1800'de sAt≈1.19 → 1 m ≈ 495 px → Elif ≈ 1.61 m (tavan 2.65 m, vitrin 1.95 m) */
export const CHAR_SCALE = 0.97;
/** Nermin (yaşlı) Elif'ten ≈ %5 kısa — iki kişilik çekimlerde kuşak farkı okunsun */
export const NERMIN_HEIGHT = 0.95;
/** zeminde y'de duran karakterin ölçeği (perspektif) */
export const scaleAt = (y: number) => +(CHAR_SCALE * (y - HZ) / (FLOOR_Y - HZ)).toFixed(3);

// ---------------------------------------------------------------- yerleşim (arka duvar düzlemi, x_w)
export const L = {
  cabinet: {x0: 60, x1: 440, d: 0.42, h: 1.95},
  wallA: {x0: 440, x1: 1330}, // çatlak duvarı (dolgu)
  column: {x0: 1330, x1: 1500}, // kolon (5 cm çıkıntılı pilaster) — genişlik ≈ kiriş yüksekliği (170 px)
  beamBottom: hY(2.24), // kirişin alt kotu (sıvanın arkasında) — 766
  sofa: {x0: 600, x1: 1300, d: 0.88, seatH: 0.45, backH: 0.9, armH: 0.62, armW: 0.19, backD: 0.1, seatBackD: 0.3},
  sideTable: {x0: 1480, x1: 1660, d: 0.42, h: 0.58},
  window: {x0: 1760, x1: 2160, y0: hY(2.19), y1: hY(0.89)},
  radiator: {x0: 1780, x1: 2140, y0: hY(0.73), y1: hY(0.14), d: 0.07},
  photo: {x0: 1516, x1: 1626, y0: 900, y1: 1050},
  rug: {x0: 640, x1: 1540, d0: 0.95, d1: 3.0},
} as const;

// ---------------------------------------------------------------- renk
const hx = (hex: string) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => {
  const A = hx(a);
  const B = hx(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
};
export const mul = (a: string, b: string) => {
  const A = hx(a);
  const B = hx(b);
  return toHex((A[0] * B[0]) / 255, (A[1] * B[1]) / 255, (A[2] * B[2]) / 255);
};

/** Zaman dilimine göre renk derecelendirme (bütün mekân aynı mantıkla) */
export const gradeFor = (time: TimeOfDay) => (c: string): string => {
  switch (time) {
    case 'evening':
      // sıcak kahve-bej ortam; koyu köşeler (vinyet) ve sarı lamba havuzları front/WallLight'ta ayrıca eklenir
      return mix(mul(c, '#CBA27C'), '#2B1E24', 0.12);
    case 'night':
      return mix(mul(c, '#6F7499'), '#141A2E', 0.25);
    case 'morning':
      return mix(mul(c, '#F4EEE8'), '#F6C27A', 0.05);
    default:
      return c;
  }
};

export type Tone = {b: string; s: string; t: string; d: string};
/** 3 ton (+ derin gölge) */
export const tones = (c: string): Tone => ({b: c, s: shade(c), t: tint(c), d: shade(c, 0.34)});

/** Gündüz temel paleti */
export const BASEPAL = {
  wall: '#E3D2B3',
  ceiling: '#EEE6D8',
  cornice: '#F4EEE3',
  skirting: '#EDE6D9',
  floor: '#B98858',
  rugField: '#9C3030',
  rugBorder: '#2F416A',
  rugMotif: '#EADBC0',
  rugGold: '#D6A243',
  sofa: '#4F7D7B',
  pillowA: '#D49C3D',
  pillowB: '#C66B4B',
  lace: '#F7F2E7',
  walnut: '#7B4D33',
  oak: '#9A6640',
  glass: '#A9C4CB',
  plate: '#F4F1EA',
  plateRim: '#3E6FA6',
  tea: '#B5432A',
  steel: '#C9CED3',
  tabletCase: '#3B4049',
  pvc: '#F2F0EA',
  tulle: '#FFFFFF',
  drape: '#C79645',
  radiator: '#F0EDE6',
  brass: '#C9A25A',
  shade: '#EBD9B3',
  frame: '#B88B45',
  photoBg: '#CDB89C',
  leaf: '#4E8A4B',
  pot: '#B4683F',
  concrete: '#A29F98',
  brick: '#B65A3C',
  mortar: '#CFC5B5',
};
export type Pal = typeof BASEPAL;
export const paletteFor = (time: TimeOfDay): Pal => {
  const g = gradeFor(time);
  const out = {} as Pal;
  (Object.keys(BASEPAL) as (keyof Pal)[]).forEach((k) => {
    out[k] = g(BASEPAL[k]);
  });
  return out;
};

/** Deterministik sözde-rastgele (indeks → 0..1) */
export const hash = (i: number, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export const pts = (a: {x: number; y: number}[]) => a.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
export const poly = (a: {x: number; y: number}[]) => 'M ' + a.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ') + ' Z';
